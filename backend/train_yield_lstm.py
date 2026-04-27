import pandas as pd
import numpy as np
import os
import joblib

from sklearn.preprocessing import LabelEncoder, MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense
from tensorflow.keras.callbacks import EarlyStopping

# ============================
# PATHS
# ============================
DATA_PATH = "data/crop_yield_cleaned.csv"
MODEL_DIR = "models"
os.makedirs(MODEL_DIR, exist_ok=True)

# ============================
# LOAD DATA
# ============================
df = pd.read_csv(DATA_PATH)
print("✅ Dataset loaded successfully!")
print("Columns:", df.columns)

# ============================
# ENCODE CATEGORICAL FEATURES
# ============================
le_crop = LabelEncoder()
df["crop_encoded"] = le_crop.fit_transform(df["Crop"].astype(str))

le_state = LabelEncoder()
df["state_encoded"] = le_state.fit_transform(df["State"].astype(str))

# ============================
# FEATURES & TARGET
# ============================
features = ["crop_encoded", "state_encoded", "Crop_Year", "Area"]
target = "Yield"

X = df[features].values
y = df[target].values

# ============================
# SCALING
# ============================
scaler_X = MinMaxScaler()
X_scaled = scaler_X.fit_transform(X)

scaler_y = MinMaxScaler()
y_scaled = scaler_y.fit_transform(y.reshape(-1, 1))

# ============================
# TRAIN-TEST SPLIT
# ============================
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y_scaled, test_size=0.2, random_state=42
)

# ============================
# RESHAPE FOR LSTM
# ============================
X_train = X_train.reshape((X_train.shape[0], 1, X_train.shape[1]))
X_test = X_test.reshape((X_test.shape[0], 1, X_test.shape[1]))

# ============================
# BUILD MODEL
# ============================
model = Sequential()
model.add(LSTM(32, activation='relu', input_shape=(1, X_train.shape[2])))
model.add(Dense(1))

model.compile(optimizer='adam', loss='mse')

print("🚀 Training LSTM model...")

early_stop = EarlyStopping(monitor='loss', patience=5, restore_best_weights=True)

# ============================
# TRAIN MODEL
# ============================
model.fit(
    X_train,
    y_train,
    epochs=50,
    batch_size=16,
    verbose=1,
    callbacks=[early_stop]
)

# ============================
# EVALUATION
# ============================
y_pred_scaled = model.predict(X_test)

# Convert back to original values
y_pred = scaler_y.inverse_transform(y_pred_scaled)
y_actual = scaler_y.inverse_transform(y_test)

# Metrics
mae = mean_absolute_error(y_actual, y_pred)
rmse = np.sqrt(np.mean((y_actual - y_pred) ** 2))
r2 = r2_score(y_actual, y_pred)

print("\n📊 Model Evaluation:")
print(f"MAE: {mae:.2f}")
print(f"RMSE: {rmse:.2f}")
print(f"R2 Score: {r2:.4f}")

# ============================
# SAVE MODEL & ENCODERS
# ============================
model.save(os.path.join(MODEL_DIR, "lstm_yield_model.keras"))

joblib.dump(le_crop, os.path.join(MODEL_DIR, "le_crop_yield.joblib"))
joblib.dump(le_state, os.path.join(MODEL_DIR, "le_state_yield.joblib"))
joblib.dump(scaler_X, os.path.join(MODEL_DIR, "scaler_X_yield.joblib"))
joblib.dump(scaler_y, os.path.join(MODEL_DIR, "scaler_y_yield.joblib"))

print("\n✅ Training completed successfully!")
print("Saved files:")
print(" - lstm_yield_model.keras")
print(" - le_crop_yield.joblib")
print(" - le_state_yield.joblib")
print(" - scaler_X_yield.joblib")
print(" - scaler_y_yield.joblib")