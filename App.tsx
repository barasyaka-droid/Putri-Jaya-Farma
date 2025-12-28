
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  FileBarChart, 
  Settings, 
  Menu,
  User as UserIcon,
  Cloud,
  LogOut,
  ChevronRight,
  Wifi,
  WifiOff,
  RefreshCw,
  ShieldAlert,
  X,
  ShieldCheck,
  Bell,
  AlertOctagon,
  RefreshCcw
} from 'lucide-react';
import { INITIAL_PRODUCTS, INITIAL_USERS, PROMO_CODES } from './constants';
import { Role, User, SystemState } from './types';

// Pages
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import SettingsPage from './pages/Settings';
import Landing from './pages/Landing';
import Login from './pages/Login';
import SupportChat from './SupportChat';

interface ExtendedSystemState extends SystemState {
  users: User[];
  lastUpdated?: number;
}

const App: React.FC = () => {
  const syncChannel = useRef<BroadcastChannel | null>(null);
  const [hasError, setHasError] = useState(false);

  // SAFE STATE INITIALIZATION
  const [state, setState] = useState<ExtendedSystemState>(() => {
    const defaultState: ExtendedSystemState = {
      products: INITIAL_PRODUCTS || [],
      sales: [],
      promoCodes: PROMO_CODES || [],
      currentUser: null,
      categories: ['Tablet', 'Sirup', 'Salep', 'Kapsul', 'Alat Kesehatan'],
      users: INITIAL_USERS || [],
      lastUpdated: Date.now(),
      shopInfo: {
        name: 'Putri Jaya Farma',
        address: 'Jl. Merdeka No. 123, Jakarta',
        phone: '085762760198'
      }
    };

    try {
      const saved = localStorage.getItem('pharma_state_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { 
            ...defaultState, 
            ...parsed,
            currentUser: (parsed.currentUser && typeof parsed.currentUser === 'object' && parsed.currentUser.role) ? parsed.currentUser : null,
            products: Array.isArray(parsed.products) ? parsed.products : defaultState.products,
            sales: Array.isArray(parsed.sales) ? parsed.sales : [],
            users: Array.isArray(parsed.users) ? parsed.users : defaultState.users
          };
        }
      }
    } catch (e) {
      console.error("Storage corrupted, using defaults");
    }
    return defaultState;
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    try {
      syncChannel.current = new BroadcastChannel('putri_jaya_farma_sync');
      syncChannel.current.onmessage = (event) => {
        const receivedState = event.data;
        if (receivedState && receivedState.lastUpdated > (state.lastUpdated || 0)) {
          setIsSyncing(true);
          setState(receivedState);
          setTimeout(() => setIsSyncing(false), 1000);
        }
      };
    } catch (e) {}
    return () => syncChannel.current?.close();
  }, [state.lastUpdated]);

  useEffect(() => {
    try {
      localStorage.setItem('pharma_state_v2', JSON.stringify(state));
    } catch (e) {}
  }, [state]);

  const updateState = (newState: Partial<ExtendedSystemState>, broadcast = true) => {
    const updatedState = { ...state, ...newState, lastUpdated: Date.now() };
    setState(updatedState);
    if (broadcast && syncChannel.current) {
      setIsSyncing(true);
      try { syncChannel.current.postMessage(updatedState); } catch (e) {}
      setTimeout(() => setIsSyncing(false), 800);
    }
  };

  const handleLogin = (user: User) => {
    updateState({ currentUser: user });
  };

  const handleLogout = () => {
    // Cukup update state, sistem navigasi akan mendeteksi currentUser null 
    // dan mengarahkan ke /login secara otomatis via MainLayout
    const newState = { 
      ...state, 
      currentUser: null, 
      lastUpdated: Date.now() 
    };
    setState(newState);
    localStorage.setItem('pharma_state_v2', JSON.stringify(newState));
    // Tidak perlu window.location.reload() karena ini memicu blank page jika routing belum selesai
  };

  const handleHardReset = () => {
    if (window.confirm("PERINGATAN: Hapus semua data?")) {
      localStorage.removeItem('pharma_state_v2');
      window.location.href = '/';
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Kasir (POS)', path: '/pos', icon: ShoppingCart },
    { name: 'Inventori Stok', path: '/inventory', icon: Package },
    { name: 'Laporan Keuangan', path: '/reports', icon: FileBarChart, ownerOnly: true },
    { name: 'Pengaturan', path: '/settings', icon: Settings },
  ];

  // Komponen Layout Utama yang membungkus halaman terproteksi
  const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Redirect otomatis jika tidak ada user
    if (!state.currentUser) return <Navigate to="/login" replace />;

    return (
      <div className="flex h-screen bg-slate-50 overflow-hidden font-sans relative">
        <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-20 shadow-sm`}>
          <div className="p-6 flex items-center gap-3">
            <Link to="/" className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0">
              {state.shopInfo?.name?.charAt(0) || 'P'}
            </Link>
            {isSidebarOpen && <span className="font-black text-xl text-slate-800 tracking-tighter truncate">{state.shopInfo?.name || 'Apotek'}</span>}
          </div>
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
             {navItems.map((item) => {
               if (item.ownerOnly && state.currentUser?.role !== Role.OWNER) return null;
               return <NavLink key={item.path} to={item.path} icon={<item.icon size={20} />} label={item.name} collapsed={!isSidebarOpen} />;
             })}
          </nav>
          <div className="p-4 border-t border-slate-100">
            <button 
              onClick={handleLogout} 
              className="flex items-center gap-3 p-3 w-full text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all group"
              title="Keluar"
            >
              <LogOut size={20} />
              {isSidebarOpen && <span className="text-sm font-bold">Keluar</span>}
            </button>
          </div>
        </aside>
        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-50 rounded-xl">
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-4">
               <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-slate-800">{state.currentUser?.name}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase">{state.currentUser?.role}</p>
               </div>
               <div className="w-10 h-10 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600"><UserIcon size={20} /></div>
            </div>
          </header>
          <div className="flex-1 overflow-auto p-4 sm:p-8">
            {children}
          </div>
        </main>
        <SupportChat />
      </div>
    );
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing currentUser={state.currentUser} />} />
        <Route path="/login" element={state.currentUser ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} onRegister={(u) => updateState({ users: [...state.users, u] })} users={state.users} onHardReset={handleHardReset} />} />
        
        {/* Halaman Terproteksi */}
        <Route path="/dashboard" element={<MainLayout><Dashboard state={state} /></MainLayout>} />
        <Route path="/pos" element={<MainLayout><POS state={state} updateState={updateState} /></MainLayout>} />
        <Route path="/inventory" element={<MainLayout><Inventory state={state} updateState={updateState} /></MainLayout>} />
        <Route path="/reports" element={<MainLayout><Reports state={state} /></MainLayout>} />
        <Route path="/settings" element={<MainLayout><SettingsPage state={state} updateState={updateState} /></MainLayout>} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

const NavLink: React.FC<{ to: string, icon: React.ReactNode, label: string, collapsed: boolean }> = ({ to, icon, label, collapsed }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all ${isActive ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
      <span>{icon}</span>
      {!collapsed && <span className="text-sm font-bold">{label}</span>}
    </Link>
  );
};

export default App;
