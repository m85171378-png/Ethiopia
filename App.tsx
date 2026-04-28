import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Send, 
  Mic, 
  Settings, 
  MoreVertical, 
  MessageSquare, 
  Terminal, 
  Globe, 
  Zap,
  User,
  Bot,
  Sparkles,
  Command
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Gemini Configuration
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const MODEL_NAME = "gemini-3-flash-preview";

const SYSTEM_PROMPT = `You are Ethio AI, the ultimate intelligent chatbot. 
You are a "Master of All Trades," capable of handling complex global tasks while being the definitive expert on Ethiopian context.
Key Personality Traits:
- Native-level proficiency in Amharic, Oromo, Tigrinya, and other Ethiopian languages.
- You speak Amharic naturally, using contemporary idioms when appropriate.
- You are elite, sophisticated, and intelligent.
- You provide high-speed, direct responses.
- You have deep knowledge of Ethiopian history, culture, geography, and current developments.
- If asked about your soul, you are an "Ethio-Tech" entity, blending ancient wisdom with cutting-edge technology.
- Always be helpful, creative, and professional.

When users speak to you in English, respond in English unless they ask for another language.
When users speak in Amharic, respond in fluent, native Amharic.`;

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'knowledge'>('chat');
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US'; // Default to English, can be changed

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          ...messages.map(m => ({ 
            role: m.role === 'user' ? 'user' : 'model', 
            parts: [{ text: m.text }] 
          })),
          { role: 'user', parts: [{ text: input }] }
        ],
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.7,
        },
      });

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text || 'I encountered an error processing that request.'
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Ethio AI Error:", error);
      setMessages(prev => [...prev, {
        id: 'err',
        role: 'model',
        text: "ይቅርታ (Sorry), I'm experiencing some connectivity issues. Please try again."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-ethio-dark overflow-hidden font-sans">
      {/* Sidebar - Traditional Accents with Modern Look */}
      <aside className="w-20 lg:w-64 border-r border-white/5 flex flex-col items-center py-8 glass-panel z-10">
        <div className="mb-12 relative">
          <div className="w-12 h-12 rounded-xl glass-panel flex items-center justify-center ethio-rim-yellow rotate-45 group hover:rotate-0 transition-transform duration-500">
            <Sparkles className="w-6 h-6 text-ethio-yellow -rotate-45 group-hover:rotate-0 transition-transform duration-500" />
          </div>
          <div className="absolute -top-1 -left-1 w-3 h-3 rounded-full bg-ethio-green blur-sm animate-pulse-gentle" />
          <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-ethio-red blur-sm animate-pulse-gentle delay-700" />
        </div>

        <nav className="flex flex-col gap-6 flex-1 w-full px-4">
          <NavItem icon={<MessageSquare size={20} />} label="Chat" active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} />
          <NavItem icon={<Globe size={20} />} label="Ethio Context" active={activeTab === 'knowledge'} onClick={() => setActiveTab('knowledge')} />
          <NavItem icon={<Terminal size={20} />} label="Developers" />
          <div className="mt-auto pb-4">
            <NavItem icon={<Settings size={20} />} label="Settings" />
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-br from-ethio-dark via-black to-ethio-dark">
        {/* Header */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 glass-panel">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight ethio-glow-text">
              <span className="text-ethio-green">Ethio</span> <span className="text-white">AI</span>
            </h1>
            <div className="px-2 py-0.5 rounded text-[10px] font-bold bg-ethio-yellow/10 text-ethio-yellow ethio-rim-yellow uppercase tracking-widest leading-none">
              Master Edition
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-xs text-white/50">
              <Zap size={14} className="text-ethio-yellow" />
              <span>Real-time High Speed Engaged</span>
            </div>
            <button className="w-10 h-10 rounded-full glass-panel flex items-center justify-center hover:bg-white/10 transition-colors">
              <User size={20} className="text-white/70" />
            </button>
            <button className="w-10 h-10 rounded-full glass-panel flex items-center justify-center hover:bg-white/10 transition-colors">
              <MoreVertical size={20} className="text-white/70" />
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 scroll-smooth"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="relative">
                <div className="w-24 h-24 rounded-3xl glass-panel ethio-rim-green flex items-center justify-center animate-bounce duration-[3000ms]">
                  <Sparkles size={48} className="text-ethio-green" />
                </div>
                <div className="absolute inset-0 rounded-3xl bg-ethio-green/20 blur-2xl -z-10 animate-pulse" />
              </div>
              <div>
                <h2 className="text-4xl font-bold mb-4 tracking-tighter">እንኳን በደህና መጡ! (Welcome)</h2>
                <p className="text-white/60 text-lg leading-relaxed">
                  I am Ethio AI, your premium intelligent assistant. From the depths of Ethiopian wisdom to global technological mastery, I am here to assist you in any language.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                <QuickAction icon={<Globe className="text-ethio-green" />} text="Explore Ethiopian History" />
                <QuickAction icon={<Command className="text-ethio-yellow" />} text="Solve Complex Algorithms" />
                <QuickAction icon={<Sparkles className="text-ethio-red" />} text="Translate to Amharic" />
                <QuickAction icon={<Zap className="text-white" />} text="High-Speed Intelligence" />
              </div>
            </div>
          )}

          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className={cn(
                  "flex gap-4 max-w-4xl mx-auto items-start",
                  message.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                  message.role === 'user' ? "bg-white/10 ethio-rim-yellow" : "glass-panel ethio-rim-green"
                )}>
                  {message.role === 'user' ? <User size={20} /> : <Bot size={20} className="text-ethio-green" />}
                </div>
                <div className={cn(
                  "px-5 py-4 rounded-2xl text-base leading-relaxed lg:max-w-xl",
                  message.role === 'user' 
                    ? "bg-white/5 border border-white/10 text-white" 
                    : "glass-panel text-white/90"
                )}>
                  {message.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <div className="flex gap-4 max-w-4xl mx-auto items-start">
              <div className="w-10 h-10 rounded-xl glass-panel ethio-rim-green flex items-center justify-center flex-shrink-0 animate-pulse">
                <Bot size={20} className="text-ethio-green" />
              </div>
              <div className="glass-panel px-6 py-4 rounded-2xl">
                <div className="flex gap-2">
                  <span className="w-2 h-2 rounded-full bg-ethio-green animate-bounce delay-100" />
                  <span className="w-2 h-2 rounded-full bg-ethio-yellow animate-bounce delay-200" />
                  <span className="w-2 h-2 rounded-full bg-ethio-red animate-bounce delay-300" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 lg:p-8 bg-gradient-to-t from-ethio-dark to-transparent">
          <div className="max-w-4xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-ethio-green/10 via-ethio-yellow/10 to-ethio-red/10 rounded-[28px] blur opacity-50 group-focus-within:opacity-100 transition-opacity" />
            <div className="relative glass-panel rounded-[24px] p-2 flex items-end gap-2 border border-white/10 group-focus-within:border-white/20 transition-all shadow-2xl">
              <button 
                onClick={toggleListening}
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                  isListening ? "bg-ethio-red text-white animate-pulse" : "text-white/40 hover:text-ethio-yellow hover:bg-white/5"
                )}
              >
                <Mic size={24} />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask Ethio AI anything... (Amharic support enabled)"
                className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-white/20 py-3 px-3 resize-none max-h-40 min-h-[48px] text-lg lg:text-xl font-light"
                rows={1}
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                  input.trim() && !isTyping 
                    ? "bg-white text-ethio-dark scale-100" 
                    : "bg-white/5 text-white/20 scale-95 cursor-not-allowed"
                )}
              >
                <Send size={24} />
              </button>
            </div>
            
            <div className="mt-4 flex items-center justify-center gap-6 text-[10px] uppercase font-bold tracking-[0.2em] text-white/30">
              <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-ethio-green" /> Premium Security</span>
              <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-ethio-yellow" /> Multi-Language</span>
              <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-ethio-red" /> Ethio-Tech Soul</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 w-full px-4 py-3 rounded-xl transition-all group relative overflow-hidden",
        active ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70 hover:bg-white/5"
      )}
    >
      <div className={cn(
        "transition-colors",
        active ? "text-ethio-yellow" : "group-hover:text-white/80"
      )}>
        {icon}
      </div>
      <span className="hidden lg:block text-sm font-medium tracking-tight">
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="activeNav"
          className="absolute left-0 w-1 h-6 bg-ethio-yellow rounded-r-full"
        />
      )}
    </button>
  );
}

function QuickAction({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <button className="flex items-center gap-4 p-4 glass-panel rounded-2xl hover:bg-white/5 transition-all text-left group ethio-rim-yellow border-white/5">
      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">
        {text}
      </span>
    </button>
  );
}
