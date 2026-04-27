import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import TestimonialSection from "./components/TestimonialSection";
import ProductionDashboard from "./components/ProductionDashboard";
import VoiceAssistant from "./components/VoiceAssistant";
import CropPrediction from "./pages/CropPrediction";
import CropDiseases from "./pages/CropDiseases";
import YieldPrediction from "./pages/YieldPrediction";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ChatPage from "./pages/ChatPage"

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogout = () => {
    setIsLoggedIn(false);
    // Optional: localStorage.removeItem("token");
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navbar */}
        <Navbar isLoggedIn={isLoggedIn} onLogout={handleLogout} />

        <main className="pt-16">
          <Routes>
            {/* Home Page */}
            <Route path="/chat" element={<ChatPage />} />

            <Route
              path="/"
              element={
                <>
                  <HeroSection onNavigate={() => {}} />
                  <TestimonialSection />
                </>

              }
            />

            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                  <ProductionDashboard />
                </div>
              }
            />

            {/* Crop Prediction */}
            <Route path="/crop-prediction" element={<CropPrediction />} />

            {/* Crop Diseases */}
            <Route path="/crop-diseases" element={<CropDiseases />} />

            {/* Yield Prediction */}
            <Route path="/yield-prediction" element={<YieldPrediction />} />

            {/* Login Page */}
            <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />

            {/* Signup Page */}
            <Route path="/signup" element={<SignupPage />} />

            {/* Fallback */}
            <Route
              path="*"
              element={
                <>
                  <HeroSection onNavigate={() => {}} />
                  <TestimonialSection />
                </>
              }
            />
          </Routes>
        </main>

        {/* Floating Voice Assistant */}
        <VoiceAssistant />
      </div>
    </Router>
  );
}

export default App;
