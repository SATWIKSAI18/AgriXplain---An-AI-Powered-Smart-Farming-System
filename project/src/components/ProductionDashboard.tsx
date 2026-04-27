import { TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface CropData {
  name: string;
  production: number;
  consumption: number;
  ratio: number;
}

export default function ProductionDashboard() {
  const cropData: CropData[] = [
    { name: "Wheat", production: 850, consumption: 720, ratio: 1.18 },
    { name: "Rice", production: 920, consumption: 980, ratio: 0.94 },
    { name: "Corn", production: 650, consumption: 590, ratio: 1.10 },
    { name: "Soybeans", production: 480, consumption: 520, ratio: 0.92 },
    { name: "Cotton", production: 320, consumption: 280, ratio: 1.14 },
  ];

  const COLORS = ["#16a34a", "#3b82f6"]; // green for production, blue for consumption

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center space-x-3 mb-8">
        <BarChart3 className="w-8 h-8 text-green-600" />
        <h2 className="text-2xl font-bold text-gray-800">
          Production vs Consumption Dashboard
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {cropData.map((crop) => {
          const chartData = [
            { name: "Production", value: crop.production },
            { name: "Consumption", value: crop.consumption },
          ];

          return (
            <div
              key={crop.name}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  {crop.name}
                </h3>
                <div
                  className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${
                    crop.ratio >= 1
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {crop.ratio >= 1 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span>{crop.ratio.toFixed(2)}x</span>
                </div>
              </div>

              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      label
                    >
                      {chartData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
