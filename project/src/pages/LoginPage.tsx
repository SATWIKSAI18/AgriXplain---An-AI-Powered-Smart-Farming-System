import React, { useState } from "react";

interface LoginPageProps {
  onLogin: () => void;
  onNavigateHome: () => void;
}

export default function LoginPage({ onLogin, onNavigateHome }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // For now, simulate login success
    if (email && password) {
      onLogin();
    } else {
      alert("Please enter email and password.");
    }
  };

  return (
    <section className="flex items-center justify-center min-h-screen bg-green-50">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-green-700 text-center mb-6">
          Welcome Back 🌱
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-gray-700 font-medium mb-1">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white font-semibold py-2 rounded-lg hover:bg-green-700 transition"
          >
            Login
          </button>
        </form>

        <p className="text-center mt-4 text-gray-600 text-sm">
          Don’t have an account?{" "}
          <button
            onClick={onNavigateHome}
            className="text-green-700 font-semibold hover:underline"
          >
            Go Back
          </button>
        </p>
      </div>
    </section>
  );
}
