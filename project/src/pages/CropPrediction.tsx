import { useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function CropPrediction() {
  const [location, setLocation] = useState("");
  const [soilType, setSoilType] = useState("Loamy");
  const [season, setSeason] = useState("rainy");
  const [avgTemp, setAvgTemp] = useState<number | "">("");

  const [prediction, setPrediction] = useState<string>("");
  const [explanationText, setExplanationText] = useState<string>("");

  const [shapData, setShapData] = useState<any>(null);
  const [details, setDetails] = useState<any>(null);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();

    setPrediction("");
    setExplanationText("");
    setShapData(null);
    setDetails(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location,
          soil_type: soilType,
          temperature: avgTemp,
          season,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setPrediction("❌ " + data.error);
        return;
      }

      setPrediction(data.predicted_crop);

      if (data.explanation) {
        const entries = Object.entries(data.explanation);

        const sorted = entries.sort(
          (a: any, b: any) => Math.abs(b[1]) - Math.abs(a[1])
        );

        const topFeatures = sorted.slice(0, 3);

        const readableNames: any = {
          temperature: "temperature",
          humidity: "humidity",
          ph: "soil pH",
          "water availability": "water availability",
          season_encoded: "season",
          soil_encoded: "soil type",
          loc_encoded: "location",
        };

        const reasons = topFeatures.map(([key, value]: any) => {
          const name = readableNames[key] || key;

          if (value > 0) {
            return `${name} is favorable`;
          } else {
            return `${name} has less influence`;
          }
        });

        const paragraph = `🌾 ${data.predicted_crop} is recommended mainly because ${reasons.join(
          ", "
        )}. In ${location}, during ${season} season, with ${soilType} soil and ${avgTemp}°C temperature, conditions are suitable for good crop growth.`;

        setExplanationText(paragraph);
      }

      setDetails({ location, soilType, temperature: avgTemp, season });

      if (data.explanation) {
        const labels = Object.keys(data.explanation);
        const values = Object.values(data.explanation);

        setShapData({
          labels,
          datasets: [
            {
              label: "Feature Impact",
              data: values,
              backgroundColor: values.map((v: number) =>
                v >= 0 ? "rgba(34,197,94,0.7)" : "rgba(239,68,68,0.7)"
              ),
              borderRadius: 6,
            },
          ],
        });
      }
    } catch (error) {
      console.error(error);
      setPrediction("❌ Error while fetching prediction.");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Glass Card */}
      <div className="w-full max-w-3xl backdrop-blur-xl bg-white/30 border border-white/20 shadow-2xl rounded-3xl p-8 transition-all duration-500">

        <h1 className="text-3xl font-bold mb-6 text-white text-center drop-shadow-lg">
          🌾 Smart Crop Prediction
        </h1>

        <form onSubmit={handlePredict} className="space-y-4">

          <input
            type="text"
            placeholder="📍 Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/80 focus:ring-2 focus:ring-green-400 outline-none transition"
            required
          />

          <select
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/80"
          >
            <option value="Loamy">Loamy</option>
            <option value="Sandy">Sandy</option>
            <option value="Clay">Clay</option>
            <option value="Silty">Silty</option>
          </select>

          <select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/80"
          >
            <option value="rainy">Rainy</option>
            <option value="summer">Summer</option>
            <option value="winter">Winter</option>
          </select>

          <input
            type="number"
            placeholder="🌡 Temperature (°C)"
            value={avgTemp}
            onChange={(e) => setAvgTemp(Number(e.target.value))}
            className="w-full p-3 rounded-xl bg-white/80"
            required
          />

          <button className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 hover:scale-[1.03] transition-all shadow-lg">
            🚀 Predict Crop
          </button>
        </form>

        {/* Prediction */}
        {prediction && (
          <div className="mt-6 p-5 bg-white/80 backdrop-blur rounded-xl shadow-md animate-fadeIn">
            <h2 className="text-lg font-bold text-green-700">
              🌟 Recommended Crop
            </h2>
            <p className="text-gray-800 mt-1">{prediction}</p>
          </div>
        )}

        {/* Explanation */}
        {explanationText && (
          <div className="mt-4 p-5 bg-yellow-100/90 rounded-xl shadow-md">
            <h2 className="font-bold text-yellow-700">📋 Explanation</h2>
            <p className="text-gray-800 mt-1">{explanationText}</p>
          </div>
        )}

        {/* SHAP Chart */}
        {shapData && (
          <div className="mt-6 bg-white/90 p-4 rounded-xl shadow-md">
            <h2 className="text-lg font-bold mb-2 text-green-700">
              📊 Feature Impact (SHAP)
            </h2>
            <Bar data={shapData} />
          </div>
        )}
      </div>
    </div>
  );
}