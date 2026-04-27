import pandas as pd
import os
import joblib
import numpy as np

from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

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

X = df[features]
y = df[target]

# ============================
# TRAIN-TEST SPLIT
# ============================
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# ============================
# BUILD MODEL (TUNED 🔥)
# ============================
model = RandomForestRegressor(
    n_estimators=500,      # more trees = better accuracy
    max_depth=25,          # deeper trees
    min_samples_split=2,
    min_samples_leaf=1,
    random_state=42,
    n_jobs=-1
)

print("🚀 Training Random Forest Regressor...")
model.fit(X_train, y_train)

# ============================
# PREDICTION
# ============================
y_pred = model.predict(X_test)

# ============================
# EVALUATION
# ============================
mae = mean_absolute_error(y_test, y_pred)
rmse = np.sqrt(np.mean((y_test - y_pred) ** 2))
r2 = r2_score(y_test, y_pred)

print("\n📊 Model Evaluation:")
print(f"MAE: {mae:.2f}")
print(f"RMSE: {rmse:.2f}")
print(f"R2 Score: {r2:.4f}")

# ============================
# FEATURE IMPORTANCE (🔥 bonus)
# ============================
print("\n📌 Feature Importance:")
for name, importance in zip(features, model.feature_importances_):
    print(f"{name}: {importance:.4f}")

# ============================
# SAVE MODEL
# ============================
joblib.dump(model, os.path.join(MODEL_DIR, "rf_yield_model.joblib"))
joblib.dump(le_crop, os.path.join(MODEL_DIR, "le_crop_yield.joblib"))
joblib.dump(le_state, os.path.join(MODEL_DIR, "le_state_yield.joblib"))

print("\n🎉 Yield RF Model saved successfully!")