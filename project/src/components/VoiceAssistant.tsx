
import { useState } from "react";
import { Bot } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const navigate = useNavigate();

  const handleClick = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    // If not supported → just go to chat
    if (!SpeechRecognition) {
      navigate("/chat");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.start();
    setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;

      // ✅ Navigate with spoken text
      navigate("/chat", {
        state: { message: transcript }
      });
    };

    recognition.onerror = () => {
      setIsListening(false);
      navigate("/chat");
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  return (
    <div className="fixed bottom-8 right-8 z-[9999] group">
      
      {/* Tooltip */}
      <div className="absolute bottom-20 right-1/2 translate-x-1/2 
        bg-black text-white text-sm px-3 py-1 rounded-md opacity-0 
        group-hover:opacity-100 transition duration-300 whitespace-nowrap">
        {isListening ? "Listening..." : "Ask AI"}
      </div>

      {/* Button */}
      <button
        onClick={handleClick}
        className={`
          w-16 h-16 rounded-full shadow-xl 
          flex items-center justify-center
          bg-gradient-to-r from-blue-500 to-purple-600
          hover:scale-110 transition-transform duration-300
          ${isListening ? "animate-pulse bg-red-500" : ""}
        `}
      >
        <Bot className="text-white w-8 h-8" />
      </button>
    </div>
  );
}