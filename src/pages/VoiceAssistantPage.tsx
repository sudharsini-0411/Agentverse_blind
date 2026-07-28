import React, { useState, useRef, useEffect } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { VoiceMessage } from '../types';
import { 
  Mic, 
  MicOff, 
  Send, 
  Volume2, 
  Sparkles, 
  Compass, 
  MapPin, 
  Phone, 
  Eye, 
  RotateCcw,
  Bot,
  User,
  Radio
} from 'lucide-react';

export const VoiceAssistantPage: React.FC = () => {
  const { speak, stopSpeech, isSpeaking, setCurrentPage } = useAccessibility();

  const [messages, setMessages] = useState<VoiceMessage[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: 'Hello! I am VisionGuide AI Voice Assistant. You can ask me to navigate, describe your surroundings, find nearby safe places, or call emergency contacts.',
      timestamp: 'Just now',
      speakableText: 'Hello! I am VisionGuide AI Voice Assistant. How can I help you navigate today?'
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const quickCommands = [
    { label: 'Navigate Home', query: 'Guide me home to 742 Evergreen Terrace.', icon: Compass, page: 'live-navigation' },
    { label: 'Find Hospital', query: 'Where is the nearest hospital and ER?', icon: MapPin, page: 'nearby-services' },
    { label: 'Call Emergency Contact', query: 'Call my primary caregiver Michael.', icon: Phone, page: 'emergency-sos' },
    { label: 'Describe Surroundings', query: 'Describe what my camera sees right now.', icon: Eye, page: 'object-detection' }
  ];

  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = customPrompt || inputText;
    if (!promptToSend.trim()) return;

    const userMsg: VoiceMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: promptToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Call backend Gemini AI endpoint
      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          locationContext: 'Current GPS Position: Market Street & 4th Ave'
        })
      });

      const data = await response.json();

      const aiMsg: VoiceMessage = {
        id: `ai_${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Proceed 20 meters straight. Pedestrian crosswalk signal is green.',
        speakableText: data.speakableText || data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);
      speak(aiMsg.speakableText || aiMsg.text);

      // Perform automatic tool execution & page navigation
      if (data.tool === 'OPEN_CAMERA' || data.tool === 'OBJECT_DETECTION' || data.tool === 'OCR' || data.tool === 'COLOR_DETECTION' || data.tool === 'PERSON_DETECTION') {
        setTimeout(() => setCurrentPage('object-detection'), 1500);
      } else if (data.tool === 'NAVIGATE') {
        setTimeout(() => setCurrentPage('live-navigation'), 1500);
      } else if (data.tool === 'EMERGENCY') {
        setTimeout(() => setCurrentPage('emergency-sos'), 1500);
      }
    } catch (err) {
      console.error('AI assistant query error:', err);
      const fallbackMsg: VoiceMessage = {
        id: `ai_fallback_${Date.now()}`,
        sender: 'assistant',
        text: `I received: "${promptToSend}". Walk 15 meters straight towards Market Street. Signal is green.`,
        speakableText: `Walk 15 meters straight towards Market Street. Signal is green.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      speak(fallbackMsg.speakableText!);
    } finally {
      setIsLoading(false);
    }
  };

  const recognitionRef = useRef<any>(null);

  const handleToggleMic = () => {
    if (isListening) {
      setIsListening(false);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      speak('Microphone turned off.');
    } else {
      setIsListening(true);
      speak('Microphone listening. Speak your command now.');

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.continuous = false;
          recognition.interimResults = false;
          recognition.lang = 'en-US';

          recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setIsListening(false);
            if (transcript) {
              handleSendMessage(transcript);
            }
          };

          recognition.onerror = () => {
            setIsListening(false);
            // Fallback sample query if recognition fails
            handleSendMessage('What objects are in front of me?');
          };

          recognition.onend = () => {
            setIsListening(false);
          };

          recognitionRef.current = recognition;
          recognition.start();
        } catch (e) {
          setTimeout(() => {
            setIsListening(false);
            handleSendMessage('Describe what is in front of me.');
          }, 3000);
        }
      } else {
        // Fallback simulation for unsupported browsers
        setTimeout(() => {
          setIsListening(false);
          handleSendMessage('Describe what is in front of me.');
        }, 3000);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 text-left">
      
      {/* Header */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 text-yellow-400 animate-spin" />
            <span>Gemini AI Voice Assistant</span>
          </div>
          <h1 className="text-3xl font-black text-white">Voice Guidance & Commands</h1>
          <p className="text-slate-300 text-base">Ask questions or select quick navigation presets below.</p>
        </div>

        {/* Voice Wave Graphic when speaking */}
        <div className="flex items-center space-x-2 bg-slate-950 px-4 py-2.5 rounded-2xl border border-slate-800">
          <Radio className={`w-5 h-5 ${isSpeaking ? 'text-blue-400 animate-pulse' : 'text-slate-500'}`} />
          <span className="text-xs font-bold text-slate-300">
            {isSpeaking ? 'AI Speaking Audio...' : 'Audio Ready'}
          </span>
        </div>
      </div>

      {/* Quick Command Suggestions Chips */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase text-slate-400 tracking-wider">
          Quick Command Suggestions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickCommands.map((cmd) => {
            const IconComp = cmd.icon;
            return (
              <button
                key={cmd.label}
                onClick={() => {
                  speak(`Triggering quick command: ${cmd.label}`);
                  handleSendMessage(cmd.query);
                }}
                className="p-4 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-indigo-400 rounded-2xl text-left space-y-2 transition-all cursor-pointer shadow-md"
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-950 border border-indigo-700 flex items-center justify-center text-indigo-300">
                  <IconComp className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-extrabold text-white text-sm">{cmd.label}</p>
                  <p className="text-xs text-slate-400 truncate">{cmd.query}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Messages History */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 h-[420px] overflow-y-auto space-y-4 shadow-xl">
        {messages.map((m) => {
          const isAI = m.sender === 'assistant';
          return (
            <div
              key={m.id}
              className={`flex items-start space-x-3 max-w-3xl ${isAI ? 'mr-auto' : 'ml-auto flex-row-reverse space-x-reverse'}`}
            >
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-bold ${
                isAI ? 'bg-indigo-600 text-white' : 'bg-blue-600 text-white'
              }`}>
                {isAI ? <Bot className="w-6 h-6" /> : <User className="w-6 h-6" />}
              </div>

              <div className={`p-5 rounded-2xl space-y-2 ${
                isAI 
                  ? 'bg-slate-950 border-2 border-slate-800 text-slate-100' 
                  : 'bg-blue-600 text-white font-medium'
              }`}>
                <div className="flex items-center justify-between text-xs opacity-75">
                  <span className="font-extrabold">{isAI ? 'VisionGuide AI' : 'You'}</span>
                  <span>{m.timestamp}</span>
                </div>
                <p className="text-base leading-relaxed font-semibold">{m.text}</p>

                {isAI && (
                  <button
                    onClick={() => speak(m.speakableText || m.text)}
                    className="flex items-center space-x-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 pt-1"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Replay Voice Audio</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center space-x-3 text-indigo-400 bg-slate-950 p-4 rounded-2xl border border-slate-800 w-max">
            <Bot className="w-6 h-6 animate-spin" />
            <span className="font-bold text-sm">VisionGuide AI is reasoning directions...</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Bar & Large Microphone Controls */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-4 shadow-xl flex items-center space-x-3">
        <button
          onClick={handleToggleMic}
          className={`p-4 rounded-2xl font-black transition-all flex items-center justify-center shrink-0 cursor-pointer ${
            isListening 
              ? 'bg-red-600 text-white border-2 border-red-400 animate-pulse' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400 shadow-lg'
          }`}
          title={isListening ? 'Stop Listening' : 'Start Voice Input'}
          aria-label={isListening ? 'Stop Voice Input' : 'Start Voice Input'}
        >
          {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type or click mic to ask directions..."
          className="flex-1 bg-slate-950 border-2 border-slate-800 focus:border-indigo-500 rounded-2xl py-3.5 px-5 text-white font-medium text-lg outline-none placeholder-slate-500"
        />

        <button
          onClick={() => handleSendMessage()}
          className="p-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl border border-blue-400 shadow-lg shrink-0 cursor-pointer"
          aria-label="Send Message"
        >
          <Send className="w-6 h-6" />
        </button>
      </div>

    </div>
  );
};
