import React, { useState } from "react";

export default function CropDiseases() {
  const [crop, setCrop] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<{
    disease?: string;
    explanation?: string;
    severity?: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);

  // Handle image upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // Send image to backend
  const handleCheckDisease = async () => {
    if (!crop || !image) {
      alert("Please enter crop name and upload an image.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("crop", crop);

      const response = await fetch("http://127.0.0.1:5000/predict_disease", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      setResult({
        disease: data.disease,
        explanation: data.explanation,
        severity: data.severity,
      });
    } catch (error) {
      console.error("Error:", error);
      alert("Prediction failed. Please check backend server.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to-green-50 flex items-center justify-center p-6">

      <div className="w-full max-w-3xl bg-white shadow-2xl rounded-3xl p-8 transition-all duration-500">

        <h1 className="text-3xl font-bold text-center text-green-700 mb-6">
          🌿 Crop Disease Detection
        </h1>

        {/* Crop Input */}
        <input
          type="text"
          placeholder="Enter crop name..."
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
          className="w-full p-3 mb-4 border rounded-xl focus:ring-2 focus:ring-green-400 outline-none transition"
        />

        {/* Upload */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full mb-4"
        />

        {/* Image Preview */}
        {preview && (
          <div className="flex justify-center mb-4">
            <img
              src={preview}
              alt="Preview"
              className="w-48 h-48 object-cover rounded-xl shadow-md transition-transform hover:scale-105"
            />
          </div>
        )}

        {/* Button */}
        <button
          onClick={handleCheckDisease}
          disabled={loading}
          className={`w-full py-3 rounded-xl text-white font-semibold transition-all duration-300 ${
            loading
              ? "bg-gray-400"
              : "bg-green-600 hover:bg-green-700 hover:shadow-lg"
          }`}
        >
          {loading ? "🔍 Analyzing..." : "Detect Disease"}
        </button>

        {/* Result */}
        {result && (
          <div className="mt-6 p-6 rounded-2xl bg-green-50 border border-green-200 shadow-inner animate-fadeIn">

            <h2 className="text-xl font-semibold text-green-800 mb-4">
              🌾 Prediction Result
            </h2>

            <p className="mb-2">
              <span className="font-semibold text-green-700">Disease:</span>{" "}
              {result.disease}
            </p>

            <p className="mb-2">
              <span className="font-semibold text-red-500">Severity:</span>{" "}
              {result.severity}
            </p>

            <p className="mt-3 text-gray-700 leading-relaxed">
              <span className="font-semibold text-green-700">
                Explanation:
              </span>{" "}
              {result.explanation}
            </p>
          </div>
        )}

      </div>
    </div>
  );
}