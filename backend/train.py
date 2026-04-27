import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib
import os

# === Paths ===
DATA_PATH = os.path.join("data", "Crop_recommendation_updated.csv")  # your updated CSV file
MODEL_DIR = "models"
os.makedirs(MODEL_DIR, exist_ok=True)

# === Load Dataset ===
df = pd.read_csv(DATA_PATH)
print("✅ Dataset loaded successfully! Columns found:", list(df.columns))

# === Check required columns ===
required_columns = ["temperature", "humidity", "ph", "water availability", "season", "soil_type", "location"]
for col in required_columns:
    if col not in df.columns:
        raise ValueError(f"❌ Missing required column: {col}")

# === Identify target column ===
label_col = None
for possible in ["label", "crop", "Crop", "target"]:
    if possible in df.columns:
        label_col = possible
        break

if not label_col:
    raise ValueError("❌ No target column found. Please rename your crop label column to 'label' or 'crop'.")

print(f"🎯 Target column detected: {label_col}")

# === Encode categorical features ===
le_soil = LabelEncoder()
df["soil_encoded"] = le_soil.fit_transform(df["soil_type"].astype(str))

le_loc = LabelEncoder()
df["loc_encoded"] = le_loc.fit_transform(df["location"].astype(str))

le_season = LabelEncoder()
df["season_encoded"] = le_season.fit_transform(df["season"].astype(str))

le_crop = LabelEncoder()
df["crop_encoded"] = le_crop.fit_transform(df[label_col].astype(str))

# === Feature selection ===
features = ["temperature", "humidity", "ph", "water availability", "season_encoded", "soil_encoded", "loc_encoded"]
X = df[features]
y = df["crop_encoded"]

# === Train-test split ===
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# === Train Model ===
print("🚀 Training Random Forest model...")
model = RandomForestClassifier(
    n_estimators=150,
    max_depth=10,
    random_state=42,
    n_jobs=-1
)
model.fit(X_train, y_train)

# === Evaluate ===
accuracy = model.score(X_test, y_test)
print(f"✅ Model trained successfully! Accuracy: {accuracy*100:.2f}%")

# === Save model and encoders ===
joblib.dump(model, os.path.join(MODEL_DIR, "rf_crop_model.joblib"))
joblib.dump(le_crop, os.path.join(MODEL_DIR, "le_crop.joblib"))
joblib.dump(le_soil, os.path.join(MODEL_DIR, "le_soil.joblib"))
joblib.dump(le_loc, os.path.join(MODEL_DIR, "le_loc.joblib"))
joblib.dump(le_season, os.path.join(MODEL_DIR, "le_season.joblib"))

print("\n🎉 Training completed! Files saved in 'models/' folder:")
print(" - rf_crop_model.joblib")
print(" - le_crop.joblib")
print(" - le_soil.joblib")
print(" - le_loc.joblib")
print(" - le_season.joblib")
