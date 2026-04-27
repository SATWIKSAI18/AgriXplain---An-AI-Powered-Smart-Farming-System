import { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff } from "lucide-react";
import { useLocation } from "react-router-dom";

export default function ChatPage() {
  const [messages, setMessages] = useState<
    { sender: string; text: string }[]
  >([]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState("en");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // 🌍 TRANSLATION
  const translateText = async (text: string, lang: string) => {
    if (lang === "en") return text;

    try {
      const res = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(
          text
        )}`
      );
      const data = await res.json();
      return data[0][0][0];
    } catch {
      return text;
    }
  };

  // 🔊 TEXT TO SPEECH
  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang =
      language === "te"
        ? "te-IN"
        : language === "hi"
        ? "hi-IN"
        : language === "ta"
        ? "ta-IN"
        : "en-IN";

    speechSynthesis.speak(utterance);
  };

  const addMessage = (sender: string, text: string) => {
    setMessages((prev) => [...prev, { sender, text }]);
  };

  // 🤖 BACKEND
  const getBotResponse = async (message: string) => {
    try {
      const res = await fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      return data.response || "⚠️ No response";
    } catch {
      return "❌ Server error";
    }
  };

  // 📩 SEND MESSAGE (WITH SMOOTH FLOW)
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;

    addMessage("user", userMessage);
    setInput("");
    setIsTyping(true);

    // small delay for realism
    await new Promise((res) => setTimeout(res, 800));

    const botResponse = await getBotResponse(userMessage);
    const translated = await translateText(botResponse, language);

    setIsTyping(false);
    addMessage("bot", translated);
    speak(translated);
  };

  // 🎤 VOICE INPUT
  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Use Google Chrome for voice input");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.start();
    setIsListening(true);

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

  // RECEIVE MESSAGE FROM VOICE ASSISTANT
  useEffect(() => {
    if (location.state?.message) {
      setInput(location.state.message);
    }
  }, [location.state]);

  // AUTO SCROLL
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-green-100 via-white to-green-50">
      
      {/* HEADER */}
      <div className="bg-gradient-to-r from-green-600 to-green-500 text-white px-6 py-4 flex justify-between items-center shadow">
        <h1 className="text-xl font-semibold tracking-wide">
          🌾 Agro AI Assistant
        </h1>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="text-black text-sm px-2 py-1 rounded"
        >
          <option value="en">English</option>
          <option value="te">Telugu</option>
          <option value="hi">Hindi</option>
          <option value="ta">Tamil</option>
        </select>
      </div>

      {/* CHAT */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-20 animate-fadeIn">
            <p className="text-lg font-medium">👋 Welcome to Agro AI</p>
            <p className="text-sm mt-2">Ask anything about crops 🚜</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            } animate-slideUp`}
          >
            <div
              className={`px-4 py-3 rounded-2xl shadow-lg max-w-[70%] text-sm break-words transition-all duration-300 ${
                msg.sender === "user"
                  ? "bg-green-600 text-white rounded-br-none"
                  : "bg-white text-gray-800 border rounded-bl-none"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* 🤖 Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start animate-slideUp">
            <div className="bg-white px-4 py-3 rounded-2xl shadow-md text-gray-500 text-sm">
              <span className="animate-pulse">Typing...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT */}
      <div className="p-4 bg-white border-t">
        <div className="flex items-center bg-gray-100 rounded-full px-3 py-2 shadow-sm">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-transparent outline-none px-2 text-sm"
            placeholder="Ask about farming..."
          />

          <button
            onClick={handleSend}
            className="bg-green-600 text-white p-2 rounded-full ml-2 hover:scale-110 transition"
          >
            <Send size={18} />
          </button>

          <button
            onClick={startListening}
            className={`ml-2 p-2 rounded-full text-white transition ${
              isListening
                ? "bg-red-500 animate-pulse"
                : "bg-green-500 hover:scale-110"
            }`}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
        </div>
      </div>

      {/* ✨ ANIMATIONS */}
      <style>
        {`
          .animate-slideUp {
            animation: slideUp 0.3s ease;
          }

          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .animate-fadeIn {
            animation: fadeIn 0.5s ease;
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
        `}
      </style>
    </div>
  );
}