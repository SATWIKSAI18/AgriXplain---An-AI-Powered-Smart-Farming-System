import shap
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import os
from datetime import datetime
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import requests

app = Flask(__name__)
CORS(app)

# ============================
# LOAD MODELS
# ============================

# 🌳 Crop Model
rf_model = joblib.load("models/rf_crop_model.joblib")
le_crop_rf = joblib.load("models/le_crop.joblib")
le_soil = joblib.load("models/le_soil.joblib")
le_loc = joblib.load("models/le_loc.joblib")
le_season = joblib.load("models/le_season.joblib")

explainer = shap.TreeExplainer(rf_model)

feature_names = [
    "temperature",
    "humidity",
    "ph",
    "water availability",
    "season_encoded",
    "soil_encoded",
    "loc_encoded"
]

# 🌾 Yield Model
yield_model = joblib.load("models/rf_yield_model.joblib")
le_crop_yield = joblib.load("models/le_crop_yield.joblib")
le_state_yield = joblib.load("models/le_state_yield.joblib")

# 🌿 Disease Model
disease_model = load_model("models/plant_disease_model.h5")

DATASET_PATH = "data/Plant_leaf_diseases_dataset_with_augmentation/Plant_leave_diseases_dataset_with_augmentation"

CLASS_NAMES = sorted(os.listdir(DATASET_PATH))

IMG_SIZE = 224
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ============================
# HOME
# ============================

@app.route("/")
def home():
    return jsonify({"message": "🌱 AgroXplain API running"})

# ============================
# 🌳 CROP PREDICTION
# ============================

@app.route("/predict", methods=["POST"])
def predict_crop():

    try:
        data = request.get_json()

        location = data.get("location")
        soil_type = data.get("soil_type")
        temperature = data.get("temperature")
        season = data.get("season")

        if not location or not soil_type or temperature is None or not season:
            return jsonify({"error": "Missing fields"}), 400

        soil_encoded = le_soil.transform([soil_type])[0]
        season_encoded = le_season.transform([season])[0]

        if location in le_loc.classes_:
            loc_encoded = le_loc.transform([location])[0]
        else:
            loc_encoded = le_loc.transform([le_loc.classes_[0]])[0]

        features = pd.DataFrame([[
            float(temperature), 70, 6.5, 300,
            season_encoded, soil_encoded, loc_encoded
        ]], columns=feature_names)

        pred = rf_model.predict(features)[0]
        crop_name = le_crop_rf.inverse_transform([pred])[0]

        # SHAP
        shap_values = explainer.shap_values(features)

        if isinstance(shap_values, list):
            shap_for_class = shap_values[pred][0]
        else:
            shap_for_class = shap_values[0]

        explanation = {}
        for name, value in zip(feature_names, shap_for_class):
            if isinstance(value, (list, np.ndarray)):
                value = value[0]
            explanation[name] = round(float(value), 4)

        return jsonify({
            "predicted_crop": crop_name,
            "explanation": explanation
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ============================
# 🌾 YIELD PREDICTION
# ============================

@app.route("/predict_yield", methods=["POST"])
def predict_yield():

    try:
        data = request.get_json()

        crop = data.get("crop")
        state = data.get("state")
        area = data.get("area")

        if not crop or not state or area is None:
            return jsonify({"error": "Missing fields"}), 400

        if crop in le_crop_yield.classes_:
            crop_encoded = le_crop_yield.transform([crop])[0]
        else:
            crop_encoded = le_crop_yield.transform([le_crop_yield.classes_[0]])[0]

        if state in le_state_yield.classes_:
            state_encoded = le_state_yield.transform([state])[0]
        else:
            state_encoded = le_state_yield.transform([le_state_yield.classes_[0]])[0]

        year = datetime.now().year
        area = float(area)

        X_input = [[crop_encoded, state_encoded, year, area]]

        yield_per_acre = yield_model.predict(X_input)[0]
        total_production = yield_per_acre * area

        return jsonify({
            "year_used": year,
            "yield_per_acre": round(float(yield_per_acre), 2),
            "total_production": round(float(total_production), 2)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ============================
# 🌿 DISEASE PREDICTION
# ============================

@app.route("/predict_disease", methods=["POST"])
def predict_disease():
    try:
        if "image" not in request.files:
            return jsonify({"error": "No image uploaded"}), 400

        file = request.files["image"]
        filepath = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(filepath)

        # Preprocess
        img = image.load_img(filepath, target_size=(IMG_SIZE, IMG_SIZE))
        img_array = image.img_to_array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        # Prediction
        prediction = disease_model.predict(img_array)
        idx = np.argmax(prediction)
        confidence = float(np.max(prediction)) * 100

        # Disease name
        if idx < len(CLASS_NAMES):
            disease_name = CLASS_NAMES[idx]
        else:
            disease_name = "Unknown"

        disease_name = disease_name.replace("___", " - ").replace("_", " ")

        # ============================
        # 🔥 SEVERITY
        # ============================

        if confidence > 90:
            severity = "High"
        elif confidence > 70:
            severity = "Medium"
        else:
            severity = "Low"

        # ============================
        # 🤖 AI RESPONSE (STRICT FORMAT)
        # ============================

        ai_prompt = f"""
        Disease detected: {disease_name}.

        Respond STRICTLY in this format:
        Pesticide: <name>
        Explanation: <2 lines>
        """

        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": "meta-llama/llama-3-8b-instruct",
                "messages": [
                    {"role": "system", "content": "You are an agriculture expert."},
                    {"role": "user", "content": ai_prompt}
                ]
            }
        )

        result = response.json()
        ai_text = result.get("choices", [{}])[0].get("message", {}).get("content", "")

        print("AI RESPONSE:", ai_text)  # 🔥 Debug

        # ============================
        # 🔥 SPLIT PESTICIDE & EXPLANATION
        # ============================

        pesticide = "Not available"
        explanation = ai_text.strip()

        try:
    # Case 1: Proper format
            if "Pesticide:" in ai_text and "Explanation:" in ai_text:
                parts = ai_text.split("Explanation:")
                pesticide = parts[0].replace("Pesticide:", "").strip()
                explanation = parts[1].strip()

    # Case 2: AI gives messy response → detect pesticide keywords
            else:
                lines = ai_text.split("\n")

                for line in lines:
                    lower = line.lower()

                    if "fungicide" in lower or "spray" in lower:
            # Extract clean pesticide name
                        if " is " in line:
                            pesticide = line.split(" is ")[0].strip()
                        else:
                            pesticide = line.strip()
                        break

        except Exception as e:
            print("Parsing error:", e)

        # ============================
        # ✅ FINAL RESPONSE
        # ============================

        return jsonify({
            "disease": disease_name,
            "confidence": round(confidence, 2),
            "severity": severity,
            "pesticide": pesticide,
            "explanation": explanation
        })

    except Exception as e:
        print("ERROR:", str(e))
        return jsonify({"error": str(e)}), 500

# ============================
# CHATBOT (🔥 FIXED)
# ============================

OPENROUTER_API_KEY = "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"

@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        user_message = data.get("message", "")

        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "Agro Chat App"
            },
            json={
                "model": "meta-llama/llama-3-8b-instruct",   # ✅ FIXED MODEL
                "messages": [
                    {
                        "role": "system",
                        "content": "You are an expert agricultural assistant helping Indian farmers."
                    },
                    {"role": "user", "content": user_message}
                ]
            }
        )

        result = response.json()
        print("FULL AI RESPONSE:", result)

        bot_reply = result.get("choices", [{}])[0].get("message", {}).get("content")

        if not bot_reply:
            return jsonify({"response": "⚠️ AI error", "debug": result})

        return jsonify({"response": bot_reply})

    except Exception as e:
        print("ERROR:", str(e))
        return jsonify({"error": str(e)}), 500


# ============================
# RUN SERVER
# ============================

if __name__ == "__main__":
    app.run(debug=True, port=5000)