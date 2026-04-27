import tensorflow as tf
import os
import matplotlib.pyplot as plt

from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping

# =============================
# PATHS
# =============================

DATASET_PATH = "data/Plant_leaf_diseases_dataset_with_augmentation/Plant_leave_diseases_dataset_with_augmentation"
MODEL_PATH = "models/plant_disease_model.h5"

IMG_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 7   # 🔥 Increased epochs

print("📂 Dataset folders:")
print(os.listdir(DATASET_PATH))

# =============================
# DATA GENERATOR (WITH AUGMENTATION)
# =============================

train_datagen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2,

    rotation_range=25,
    width_shift_range=0.1,
    height_shift_range=0.1,
    zoom_range=0.2,
    horizontal_flip=True
)

train_data = train_datagen.flow_from_directory(
    DATASET_PATH,
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    subset="training"
)

val_data = train_datagen.flow_from_directory(
    DATASET_PATH,
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    subset="validation"
)

NUM_CLASSES = train_data.num_classes
print("✅ Detected classes:", train_data.class_indices)

# =============================
# LOAD MOBILENETV2
# =============================

base_model = MobileNetV2(
    weights="imagenet",
    include_top=False,
    input_shape=(IMG_SIZE, IMG_SIZE, 3)
)

# 🔥 Fine-tuning (partial unfreeze)
for layer in base_model.layers[:100]:
    layer.trainable = False

for layer in base_model.layers[100:]:
    layer.trainable = True

# =============================
# CUSTOM CLASSIFIER
# =============================

x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dense(256, activation="relu")(x)
x = Dropout(0.5)(x)   # 🔥 Prevent overfitting
predictions = Dense(NUM_CLASSES, activation="softmax")(x)

model = Model(inputs=base_model.input, outputs=predictions)

model.compile(
    optimizer=Adam(learning_rate=0.00005),  # 🔥 lower LR for fine-tuning
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

model.summary()

# =============================
# CALLBACKS
# =============================

early_stop = EarlyStopping(
    monitor='val_loss',
    patience=3,
    restore_best_weights=True
)

# =============================
# TRAIN MODEL
# =============================

print("\n🚀 Training model...")

history = model.fit(
    train_data,
    validation_data=val_data,
    epochs=EPOCHS,
    callbacks=[early_stop]
)

# =============================
# FINAL ACCURACY
# =============================

train_acc = history.history['accuracy'][-1]
val_acc = history.history['val_accuracy'][-1]

print(f"\n📊 Final Training Accuracy: {train_acc*100:.2f}%")
print(f"📊 Final Validation Accuracy: {val_acc*100:.2f}%")

# =============================
# EVALUATION
# =============================

val_loss, val_acc = model.evaluate(val_data)

print(f"\n✅ Evaluation Accuracy: {val_acc*100:.2f}%")

# =============================
# PLOT ACCURACY GRAPH
# =============================

plt.plot(history.history['accuracy'], label='Train Accuracy')
plt.plot(history.history['val_accuracy'], label='Validation Accuracy')
plt.legend()
plt.title("Accuracy Graph")
plt.xlabel("Epochs")
plt.ylabel("Accuracy")
plt.show()

# =============================
# SAVE MODEL
# =============================

os.makedirs("models", exist_ok=True)
model.save(MODEL_PATH)

print("\n🎉 Model saved at:", MODEL_PATH)