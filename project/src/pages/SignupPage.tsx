import React, { useState } from "react";

interface SignupPageProps {
  onSignup: () => void;
  onNavigateHome: () => void;
  onNavigateLogin: () => void;
}

export default function SignupPage({ onSignup, onNavigateHome, onNavigateLogin }: SignupPageProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Simulate signup success
    if (name && email && password) {
      onSignup();
    } else {
      alert("Please fill all fields.");
    }
  };

  return (
    <section className="flex items-center justify-center min-h-screen bg-green-50">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-green-700 text-center mb-6">
          Create Account 🌱
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-gray-700 font-medium mb-1">Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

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
            Sign Up
          </button>
        </form>

        <p className="text-center mt-4 text-gray-600 text-sm">
          Already have an account?{" "}
          <button
            onClick={onNavigateLogin}
            className="text-green-700 font-semibold hover:underline"
          >
            Login
          </button>
        </p>

        <p className="text-center mt-2 text-gray-500 text-sm">
          <button
            onClick={onNavigateHome}
            className="hover:underline"
          >
            Go Back Home
          </button>
        </p>
      </div>
    </section>
  );
}
