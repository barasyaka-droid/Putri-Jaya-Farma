
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Phone, Bot, User, Sparkles, ExternalLink, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

const SUPPORT_NUMBER = "085762760198";

const SupportChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'assistant',
      text: 'Halo! Saya asisten digital Putri Jaya Farma. Ada yang bisa saya bantu terkait penggunaan sistem atau kendala lainnya?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: input,
        config: {
          systemInstruction: `You are the AI Support Assistant for "Putri Jaya Farma", a Pharmacy Management System. 
          Your goal is to help users navigate the app (Dashboard, POS, Inventory, Reports, Settings).
          If the user has a technical issue you can't solve, or if they ask to talk to a human, 
          direct them to our WhatsApp support at ${SUPPORT_NUMBER}.
          Keep responses concise, professional, and friendly. Use Indonesian language.`,
        },
      });

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: response.text || 'Maaf, saya sedang mengalami kendala teknis. Silakan hubungi admin via WhatsApp.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, {
        id: 'err',
        role: 'assistant',
        text: 'Maaf, terjadi kesalahan koneksi. Silakan hubungi nomor WhatsApp admin langsung.',
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const openWhatsApp = () => {
    const text = encodeURIComponent("Halo Admin Putri Jaya Farma, saya butuh bantuan terkait kendala sistem.");
    window.open(`https://wa.me/62${SUPPORT_NUMBER.substring(1)}?text=${text}`, '_blank');
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] font-sans">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/40 transition-all hover:scale-110 active:scale-95 group relative"
        >
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-white rounded-full animate-bounce" />
          <MessageCircle size={28} className="group-hover:rotate-12 transition-transform" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-[380px] h-[600px] bg-white rounded-[32px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] flex flex-col overflow-hidden animate-in slide-in-from-bottom-12 fade-in duration-300 border border-slate-100">
          {/* Header */}
          <div className="p-6 bg-emerald-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/20">
                <Bot size={22} />
              </div>
              <div>
                <h3 className="font-bold text-sm">P Jaya Farma Support</h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-pulse" />
                  <span className="text-[10px] font-bold text-emerald-100 uppercase tracking-widest">Online Assistant</span>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                  msg.role === 'user' 
                  ? 'bg-emerald-600 text-white rounded-tr-none' 
                  : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 mb-1 opacity-60">
                    {msg.role === 'assistant' ? <Bot size={12} /> : <User size={12} />}
                    <span className="text-[10px] font-bold uppercase tracking-widest">
                      {msg.role === 'assistant' ? 'AI Assistant' : 'Anda'}
                    </span>
                  </div>
                  <p className="leading-relaxed font-medium">{msg.text}</p>
                  <span className="text-[9px] mt-2 block opacity-40 font-bold">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-white border border-slate-100 p-3 rounded-2xl flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-emerald-600" />
                  <span className="text-xs font-bold text-slate-400">Mengetik...</span>
                </div>
              </div>
            )}
          </div>

          {/* Action Links */}
          <div className="px-6 py-3 border-t border-slate-100 bg-white">
            <button 
              onClick={openWhatsApp}
              className="w-full py-3 bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-bold uppercase tracking-[0.15em] rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-100 transition-all group"
            >
              <Phone size={14} className="group-hover:animate-bounce" /> Kendala Serius? Hubungi Admin WhatsApp <ExternalLink size={12} />
            </button>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="p-6 bg-white flex gap-2">
            <input
              type="text"
              placeholder="Tulis pesan Anda..."
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isTyping}
              className="w-12 h-12 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-50 transition-all active:scale-90"
            >
              <Send size={18} />
            </button>
          </form>

          {/* Footer Branding */}
          <div className="px-6 pb-4 bg-white text-center">
            <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest flex items-center justify-center gap-1">
              Powered by <Sparkles size={8} /> Gemini AI Technology
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportChat;
