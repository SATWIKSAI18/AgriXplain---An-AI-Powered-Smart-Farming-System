import { Leaf, CloudRain, TrendingUp } from 'lucide-react';

interface HeroSectionProps {
  onNavigate: (section: string) => void;
}

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-100 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Smart Agriculture Solutions
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Empowering farmers with AI-driven insights for crop prediction,
            disease detection, and yield optimization
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <button
            onClick={() => onNavigate('crop-prediction')}
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all transform hover:-translate-y-1 text-left"
          >
            <div className="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Leaf className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Crop Prediction
            </h3>
            <p className="text-gray-600">
              Get intelligent recommendations on which crops to grow based on soil
              and climate conditions
            </p>
          </button>

          <button
            onClick={() => onNavigate('crop-diseases')}
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all transform hover:-translate-y-1 text-left"
          >
            <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <CloudRain className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Disease Detection
            </h3>
            <p className="text-gray-600">
              Identify crop diseases early with AI-powered image analysis and get
              treatment recommendations
            </p>
          </button>

          <button
            onClick={() => onNavigate('yield-prediction')}
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all transform hover:-translate-y-1 text-left"
          >
            <div className="w-14 h-14 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Yield Prediction
            </h3>
            <p className="text-gray-600">
              Forecast your harvest yields accurately to plan better and maximize
              profits
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
