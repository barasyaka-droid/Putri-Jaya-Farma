
import React, { useState, useMemo } from 'react';
import { User, Role } from '../types';
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight,
  ShieldAlert,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  Fingerprint,
  ChevronRight,
  ShieldAlert as AlertIcon,
  ShoppingCart,
  Package,
  KeyRound,
  Shield,
  Trash2,
  Info,
  HelpCircle
} from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  users: User[];
  onHardReset?: () => void;
}

type ViewState = 'role-picker' | 'staff-selector' | 'manual-form' | 'authenticating' | 'register' | 'success';

const Login: React.FC<LoginProps> = ({ onLogin, onRegister, users, onHardReset }) => {
  const [view, setView] = useState<ViewState>('role-picker');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showHelper, setShowHelper] = useState(false);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authProgress, setAuthProgress] = useState(0);

  const filteredUsers = useMemo(() => {
    return selectedRole ? users.filter(u => u.role === selectedRole) : [];
  }, [users, selectedRole]);

  const simulateAuth = (user: User) => {
    setError(null);
    setView('authenticating');
    setAuthProgress(0);
    
    // Safety check: ensure user exists
    if (!user) {
      setError("User tidak valid.");
      setView('role-picker');
      return;
    }

    const interval = setInterval(() => {
      setAuthProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          onLogin(user);
          return 100;
        }
        return prev + 10;
      });
    }, 50);
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
      simulateAuth(user);
    } else {
      setError('Kredensial salah. Gunakan Info Bantuan di bawah jika lupa.');
    }
  };

  const renderRoleCard = (role: Role, title: string, subtitle: string, icon: React.ReactNode, color: string) => (
    <button 
      onClick={() => { setSelectedRole(role); setView('staff-selector'); }}
      className={`group relative p-8 bg-white/5 border border-white/10 rounded-[40px] text-left hover:bg-white/10 hover:border-${color}-500/50 transition-all active:scale-95 overflow-hidden`}
    >
      <div className={`absolute -right-8 -bottom-8 w-40 h-40 bg-${color}-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity`} />
      <div className={`p-4 bg-${color}-500/10 text-${color}-500 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform`}>{icon}</div>
      <h3 className="text-xl font-black text-white mb-2 tracking-tight">{title}</h3>
      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{subtitle}</p>
      
      {role === Role.OWNER && (
        <div className="absolute top-6 right-6 p-1.5 bg-red-500/20 text-red-500 rounded-lg">
          <Shield size={14} />
        </div>
      )}

      <div className="mt-8 flex items-center gap-2 text-white/40 group-hover:text-white transition-colors">
        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Pilih Personil</span>
        <ChevronRight size={14} />
      </div>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/10 blur-[120px] rounded-full -mr-32 -mt-32" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/10 blur-[120px] rounded-full -ml-32 -mb-32" />

      {view === 'authenticating' ? (
        <div className="w-full max-w-md text-center space-y-8 animate-in zoom-in duration-500">
          <div className="relative inline-block">
             <div className="w-32 h-32 rounded-full border-4 border-white/5 flex items-center justify-center">
                <Fingerprint size={64} className="text-emerald-500 animate-pulse" />
             </div>
             <svg className="absolute top-0 left-0 w-32 h-32 -rotate-90">
                <circle 
                  cx="64" cy="64" r="60" 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  className="text-emerald-500"
                  strokeDasharray={377}
                  strokeDashoffset={377 - (377 * authProgress) / 100}
                />
             </svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">Menverifikasi Akses</h2>
            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.4em]">Keamanan data sedang diperiksa...</p>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-6xl relative z-10">
          {view === 'role-picker' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="text-center space-y-4">
                 <div className="w-16 h-16 bg-emerald-600 rounded-3xl flex items-center justify-center text-white font-black text-3xl mx-auto shadow-2xl shadow-emerald-600/30">P</div>
                 <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter">Putri Jaya Farma Access</h1>
                 <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.3em]">Silakan pilih pintu masuk sesuai tanggung jawab Anda</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {renderRoleCard(Role.CASHIER, 'Akses Kasir', 'Penjualan & POS', <ShoppingCart size={32} />, 'blue')}
                {renderRoleCard(Role.ADMIN, 'Manajer Stok', 'Inventori & Gudang', <Package size={32} />, 'amber')}
                {renderRoleCard(Role.OWNER, 'Pintu Owner', 'Data & Keuangan (Privat)', <ShieldCheck size={32} />, 'red')}
              </div>

              <div className="flex flex-col items-center gap-6 pt-8">
                <div className="flex flex-wrap items-center justify-center gap-4">
                   <button 
                    onClick={() => setView('manual-form')} 
                    className="text-slate-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors flex items-center gap-2 px-6 py-3 border border-white/5 rounded-full hover:bg-white/5"
                  >
                     <KeyRound size={14} /> Login Manual
                   </button>

                   <button 
                    onClick={() => setShowHelper(!showHelper)}
                    className={`text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 px-6 py-3 rounded-full border ${showHelper ? 'bg-emerald-600 border-emerald-500 text-white' : 'text-slate-400 border-white/5 hover:bg-white/5'}`}
                   >
                     <HelpCircle size={14} /> Bantuan Login
                   </button>

                   {onHardReset && (
                     <button 
                      onClick={onHardReset}
                      className="text-red-500/50 hover:text-red-500 text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 px-6 py-3 border border-red-500/10 rounded-full hover:bg-red-500/10"
                     >
                       <Trash2 size={14} /> Reset Sistem
                     </button>
                   )}
                </div>

                {showHelper && (
                  <div className="w-full max-w-2xl bg-slate-900/50 border border-emerald-500/20 p-6 rounded-[32px] animate-in slide-in-from-top-4 duration-300">
                    <div className="flex items-center gap-3 mb-4 text-emerald-500">
                      <Info size={18} />
                      <h4 className="text-xs font-black uppercase tracking-[0.2em]">Kredensial Default (Demo)</h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                        <p className="text-[10px] font-black text-blue-500 uppercase mb-1">Kasir</p>
                        <p className="text-[10px] text-slate-300 font-mono">kasir@putrijayafarma.com</p>
                        <p className="text-[10px] text-slate-500 font-mono">Pass: kasir123</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                        <p className="text-[10px] font-black text-amber-500 uppercase mb-1">Admin</p>
                        <p className="text-[10px] text-slate-300 font-mono">admin@putrijayafarma.com</p>
                        <p className="text-[10px] text-slate-500 font-mono">Pass: password123</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                        <p className="text-[10px] font-black text-red-500 uppercase mb-1">Owner</p>
                        <p className="text-[10px] text-slate-300 font-mono">owner@putrijayafarma.com</p>
                        <p className="text-[10px] text-slate-500 font-mono">Pass: owner123</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {(view === 'staff-selector' || view === 'manual-form') && (
             <div className="max-w-md mx-auto bg-white/5 backdrop-blur-3xl border border-white/10 p-8 sm:p-10 rounded-[48px] shadow-2xl space-y-8 animate-in fade-in zoom-in duration-300">
                <button 
                  onClick={() => { setView('role-picker'); setSelectedRole(null); setError(null); }}
                  className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest"
                >
                  <ArrowLeft size={16} /> Kembali ke Pilihan Akses
                </button>

                {view === 'staff-selector' && (
                  <div className="space-y-6">
                    <div className="text-center">
                       <h2 className="text-2xl font-black text-white uppercase tracking-tight">Personil {selectedRole}</h2>
                       <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-2">Pilih akun untuk masuk instan</p>
                    </div>
                    
                    {selectedRole === Role.OWNER && (
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3">
                        <ShieldAlert size={18} className="text-red-500 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-red-400 font-bold leading-relaxed uppercase">
                          Area Terbatas: Akses owner hanya untuk pemilik sah. Percobaan akses ilegal akan dicatat.
                        </p>
                      </div>
                    )}

                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                       {filteredUsers.length > 0 ? (
                         filteredUsers.map(user => (
                           <button 
                            key={user.id} 
                            onClick={() => simulateAuth(user)}
                            className="w-full flex items-center gap-4 p-4 bg-white/5 border border-white/5 rounded-3xl hover:bg-white/10 hover:border-emerald-500/30 transition-all group text-left"
                           >
                              <img src={user.avatar} className="w-12 h-12 rounded-2xl object-cover grayscale group-hover:grayscale-0 transition-all" alt={user.name} />
                              <div className="flex-1">
                                <p className="text-sm font-black text-white">{user.name}</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user.role}</p>
                              </div>
                              <ChevronRight size={18} className="text-slate-600 group-hover:text-emerald-500 transition-colors" />
                           </button>
                         ))
                       ) : (
                         <div className="py-8 text-center">
                           <p className="text-slate-500 text-xs font-bold uppercase italic">Tidak ada staf terdaftar di kategori ini.</p>
                         </div>
                       )}
                    </div>
                  </div>
                )}

                {view === 'manual-form' && (
                  <form onSubmit={handleManualLogin} className="space-y-6">
                    <div className="text-center">
                       <h2 className="text-2xl font-black text-white">Login Kredensial</h2>
                       <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-2">Masuk menggunakan Email & Password</p>
                    </div>
                    {error && (
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-[10px] font-black uppercase flex items-center gap-2 animate-bounce">
                        <AlertIcon size={14}/> {error}
                      </div>
                    )}
                    <div className="space-y-3">
                       <div className="relative group">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-emerald-500" size={18} />
                          <input 
                            type="email" required placeholder="Alamat Email Staf" 
                            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-sm outline-none focus:border-emerald-500/50" 
                            value={email} onChange={e => setEmail(e.target.value)} 
                          />
                       </div>
                       <div className="relative group">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-emerald-500" size={18} />
                          <input 
                            type={showPassword ? 'text' : 'password'} required placeholder="Password" 
                            className="w-full pl-12 pr-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-sm outline-none focus:border-emerald-500/50" 
                            value={password} onChange={e => setPassword(e.target.value)} 
                          />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white">
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                       </div>
                    </div>
                    <button type="submit" className="w-full py-5 bg-emerald-600 text-white font-black rounded-2xl shadow-xl shadow-emerald-600/20 uppercase tracking-tighter hover:bg-emerald-700 transition-all flex items-center justify-center gap-3">
                      Lanjutkan Login <ArrowRight size={20} />
                    </button>
                  </form>
                )}
             </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Login;
