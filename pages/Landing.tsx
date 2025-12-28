
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Sparkles, 
  Zap, 
  Box, 
  BarChart3, 
  Download,
  ChevronDown,
  ArrowUp,
  LayoutDashboard,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import SupportChat from '../SupportChat';
import { User } from '../types';

interface LandingProps {
  currentUser: User | null;
}

const Landing: React.FC<LandingProps> = ({ currentUser }) => {
  const navigate = useNavigate();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
    const handleScroll = () => setShowScrollTop(window.scrollY > 500);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleStart = () => {
    if (currentUser) navigate('/dashboard');
    else navigate('/login');
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <div className="min-h-screen bg-white selection:bg-emerald-100 selection:text-emerald-900 scroll-smooth font-sans">
      <nav className="fixed top-0 w-full bg-white/70 backdrop-blur-xl border-b border-slate-100 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={scrollToTop}>
            <div className="w-11 h-11 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-lg group-hover:rotate-6 transition-transform">P</div>
            <div className="flex flex-col -space-y-1">
              <span className="text-xl font-black text-slate-800 tracking-tighter">Putri Jaya <span className="text-emerald-600">Farma</span></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enterprise System</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button 
              onClick={handleStart} 
              className="px-8 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-emerald-600 transition-all shadow-xl active:scale-95 text-sm flex items-center gap-2"
            >
              {currentUser ? <><LayoutDashboard size={18} /> Dashboard</> : 'Akses Sistem'}
            </button>
          </div>
        </div>
      </nav>

      <section className="relative pt-48 pb-32 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-emerald-50/50 to-transparent -z-10" />
        <div className="max-w-7xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-emerald-100 text-emerald-700 rounded-full text-[11px] font-black mb-8 shadow-sm uppercase tracking-widest">
            <ShieldCheck size={14} className="text-emerald-500" /> Platform Apotek Aman & Terverifikasi
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-8 leading-[1.1] tracking-tighter animate-in fade-in slide-in-from-bottom-8 duration-700">
            Digitalisasi <br />
            <span className="text-emerald-600">Putri Jaya Farma.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-500 max-w-3xl mx-auto mb-12 font-medium leading-relaxed">
            Satu sistem terpadu untuk kasir, inventori stok, dan laporan keuangan tingkat lanjut yang aman bagi pemilik usaha.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={handleStart} 
              className="w-full sm:w-auto px-12 py-5 bg-emerald-600 text-white font-black text-lg rounded-2xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 shadow-2xl active:scale-95 group"
            >
              Mulai Sesi Sekarang <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <a href="#fitur" className="w-full sm:w-auto px-12 py-5 bg-slate-50 text-slate-600 font-bold text-lg rounded-2xl hover:bg-slate-100 transition-all flex items-center justify-center gap-2">
              Pelajari Fitur <ChevronDown size={22} />
            </a>
          </div>
        </div>
      </section>

      <section id="fitur" className="py-32 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-8"><Zap size={32} /></div>
              <h3 className="text-2xl font-black mb-4 tracking-tight">POS Berbasis Batch</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Transaksi aman dengan pelacakan nomor batch dan kedaluwarsa secara otomatis.</p>
            </div>
            <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-8"><Box size={32} /></div>
              <h3 className="text-2xl font-black mb-4 tracking-tight">Manajemen Tim</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Akses terpisah antara Owner, Admin, dan Kasir untuk keamanan data sensitif.</p>
            </div>
            <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm">
              <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-8"><BarChart3 size={32} /></div>
              <h3 className="text-2xl font-black mb-4 tracking-tight">Analitik Laba Rugi</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Laporan keuangan real-time yang hanya dapat diakses oleh pemilik usaha.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-20 bg-slate-950 text-white text-center">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.4em]">Putri Jaya Farma © 2024</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
