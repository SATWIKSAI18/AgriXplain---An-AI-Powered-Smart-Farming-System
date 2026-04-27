import React, { useState } from "react";

export default function YieldPrediction() {
  const [crop, setCrop] = useState("");
  const [area, setArea] = useState<number | "">("");
  const [stateName, setStateName] = useState("");
  const [yieldResult, setYieldResult] = useState<number | null>(null);
  const [explanation, setExplanation] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handlePredictYield = async () => {
    if (!crop.trim() || !area || !stateName.trim()) {
      alert("Please enter all fields!");
      return;
    }

    setLoading(true);

    try {
      const fixedYear = 2026; // Used internally only

      const response = await fetch("http://localhost:5000/predict_yield", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          crop: crop.trim(),
          state: stateName.trim(),
          area: area,
          year: fixedYear,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        const totalProduction = Math.max(0, data.total_production);
        setYieldResult(totalProduction);
        setExplanation(data.explanation);
      } else {
        alert(data.error || "Error predicting yield");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to the server");
    } finally {
      setLoading(false);
    }
  };

  return (
  <div
    className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
    style={{
      backgroundImage:
        "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef')",
    }}
  >
    {/* 🌈 Gradient Overlay */}
    <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30"></div>

    {/* 💎 Card */}
    <div className="relative max-w-3xl w-full mx-4 p-8 bg-white/90 backdrop-blur-md shadow-2xl rounded-xl 
                    transition transform hover:scale-105 duration-300">

      <h1 className="text-3xl font-bold mb-6 text-green-700 text-center">
        🌾 Yield Prediction
      </h1>

      {/* Crop */}
      <input
        type="text"
        placeholder="Enter crop name (e.g., Rice)"
        value={crop}
        onChange={(e) => setCrop(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-400"
      />

      {/* Area */}
      <input
        type="number"
        placeholder="Enter area (in acres)"
        value={area}
        onChange={(e) => setArea(e.target.value ? Number(e.target.value) : "")}
        className="w-full p-3 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-400"
      />

      {/* State */}
      <input
        type="text"
        placeholder="Enter state (e.g., Assam)"
        value={stateName}
        onChange={(e) => setStateName(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-400"
      />

      {/* Button */}
      <button
        onClick={handlePredictYield}
        className="w-full px-6 py-3 bg-green-600 text-white rounded-lg 
                   hover:bg-green-700 hover:shadow-lg transition duration-300"
        disabled={loading}
      >
        {loading ? "Predicting..." : "Predict Yield"}
      </button>

      {/* Result */}
      {yieldResult !== null && (
        <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200 
                        transition duration-300 hover:shadow-md">
          <p className="text-lg text-gray-800 font-medium">
            Estimated yield for <strong>{crop}</strong> in{" "}
            <strong>{stateName}</strong> over{" "}
            <strong>{area} acres</strong>:
          </p>

          <p className="text-2xl font-bold text-green-700 mt-2">
            {yieldResult.toFixed(2)} kg
          </p>

          <p className="mt-3 text-sm text-gray-600">{explanation}</p>
        </div>
      )}
    </div>
  </div>
);
}
