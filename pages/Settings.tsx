
import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Shield, 
  Users, 
  Smartphone, 
  CloudDownload, 
  CloudUpload,
  RefreshCw,
  CheckCircle2,
  Share2,
  MonitorSmartphone,
  Copy,
  Globe,
  Lock,
  UserCircle2,
  Building2,
  Phone,
  MapPin,
  Save,
  Trash2,
  Plus,
  ArrowRight,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { SystemState, User, Role } from '../types';

interface ExtendedSystemState extends SystemState {
  users: User[];
}

interface SettingsProps {
  state: ExtendedSystemState;
  updateState: (newState: Partial<ExtendedSystemState>) => void;
}

type SettingsTab = 'general' | 'account' | 'team' | 'sync' | 'data';

const Settings: React.FC<SettingsProps> = ({ state, updateState }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Form States
  const [shopName, setShopName] = useState(state.shopInfo?.name || '');
  const [shopAddress, setShopAddress] = useState(state.shopInfo?.address || '');
  const [shopPhone, setShopPhone] = useState(state.shopInfo?.phone || '');
  
  const [userName, setUserName] = useState(state.currentUser?.name || '');
  const [userEmail, setUserEmail] = useState(state.currentUser?.email || '');
  const [userAvatar, setUserAvatar] = useState(state.currentUser?.avatar || '');

  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<Role>(Role.CASHIER);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const handleSaveGeneral = () => {
    setIsSaving(true);
    setTimeout(() => {
      updateState({
        shopInfo: { 
          name: shopName, 
          address: shopAddress, 
          phone: shopPhone 
        }
      });
      setIsSaving(false);
      showToast('Informasi toko berhasil disimpan secara permanen.');
    }, 800);
  };

  const handleSaveProfile = () => {
    if (!state.currentUser) return;
    setIsSaving(true);
    setTimeout(() => {
      const updatedUser = { 
        ...state.currentUser!, 
        name: userName, 
        email: userEmail, 
        avatar: userAvatar 
      };
      const updatedUsers = state.users.map(u => u.id === state.currentUser?.id ? updatedUser : u);
      updateState({ 
        currentUser: updatedUser, 
        users: updatedUsers 
      });
      setIsSaving(false);
      showToast('Profil akun telah diperbarui dan disimpan.');
    }, 800);
  };

  const handleAddUser = () => {
    if (!newUserName || !newUserEmail) return;
    const newUser: User = {
      id: `user-${Date.now()}`,
      username: newUserEmail.split('@')[0],
      email: newUserEmail,
      name: newUserName,
      role: newUserRole,
      avatar: `https://picsum.photos/seed/${newUserName}/100/100`,
      password: 'password123'
    };
    updateState({ users: [...state.users, newUser] });
    setNewUserName('');
    setNewUserEmail('');
    showToast('Staf baru berhasil didaftarkan ke sistem.');
  };

  const handleRemoveUser = (id: string) => {
    if (id === 'owner-master' || id === state.currentUser?.id) {
      showToast('Keamanan: Tidak dapat menghapus akun aktif atau master.', 'error');
      return;
    }
    if (confirm('Data user akan dihapus permanen. Lanjutkan?')) {
      updateState({ users: state.users.filter(u => u.id !== id) });
      showToast('Data user berhasil dihapus dari database.');
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.href = dataUri;
    link.download = `backup_${state.shopInfo?.name.replace(/\s/g, '_')}_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    showToast('Database sistem berhasil diekspor sebagai file JSON.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.products && json.sales) {
          if (confirm('Perhatian: Impor data akan menggantikan seluruh database aktif. Lanjutkan?')) {
            updateState(json);
            showToast('Database berhasil dipulihkan dari file backup.');
          }
        } else {
          showToast('Gagal: File tidak kompatibel dengan skema sistem.', 'error');
        }
      } catch (err) {
        showToast('Kesalahan sistem dalam membaca file backup.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 relative">
      {toast && (
        <div className={`fixed top-24 right-8 z-[100] p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right-8 duration-300 ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          <CheckCircle2 size={20} />
          <p className="text-sm font-bold">{toast.message}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Pengaturan Sistem</h1>
          <p className="text-slate-500 font-medium">Konfigurasi operasional dan keamanan data apotek Anda.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 shadow-sm">
          <RefreshCw size={14} className="animate-spin" />
          <span className="text-[10px] font-black uppercase tracking-widest">Auto-Persistence Enabled</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3 space-y-2">
          <TabNav icon={<Building2 size={18} />} label="Identitas Toko" active={activeTab === 'general'} onClick={() => setActiveTab('general')} />
          <TabNav icon={<UserCircle2 size={18} />} label="Profil Saya" active={activeTab === 'account'} onClick={() => setActiveTab('account')} />
          <TabNav icon={<Users size={18} />} label="Manajemen Tim" active={activeTab === 'team'} onClick={() => setActiveTab('team')} />
          <TabNav icon={<Share2 size={18} />} label="Sinkronisasi Tab" active={activeTab === 'sync'} onClick={() => setActiveTab('sync')} />
          <TabNav icon={<Database size={18} />} label="Data & Backup" active={activeTab === 'data'} onClick={() => setActiveTab('data')} />
        </div>

        <div className="lg:col-span-9 space-y-8 animate-in fade-in duration-500">
          {activeTab === 'general' && (
            <section className="bg-white rounded-[40px] border border-slate-200 shadow-xl overflow-hidden">
              <div className="p-10 space-y-8">
                <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><Building2 size={32} /></div>
                  <div><h3 className="text-xl font-black text-slate-800 tracking-tight">Detail Bisnis</h3><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Identitas untuk struk & laporan</p></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Toko</label><input className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 focus:border-emerald-500 outline-none" value={shopName} onChange={e => setShopName(e.target.value)} /></div>
                  <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">No. Telepon</label><input className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 focus:border-emerald-500 outline-none" value={shopPhone} onChange={e => setShopPhone(e.target.value)} /></div>
                  <div className="md:col-span-2 space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Alamat Operasional</label><textarea className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 min-h-[100px] outline-none" value={shopAddress} onChange={e => setShopAddress(e.target.value)} /></div>
                </div>
                <button onClick={handleSaveGeneral} disabled={isSaving} className="w-full py-5 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3 active:scale-95 transition-all">
                  {isSaving ? <RefreshCw className="animate-spin" /> : <Save />} SIMPAN PENGATURAN TOKO
                </button>
              </div>
            </section>
          )}

          {activeTab === 'account' && (
            <section className="bg-white rounded-[40px] border border-slate-200 shadow-xl overflow-hidden">
              <div className="p-10 space-y-8">
                <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><UserCircle2 size={32} /></div>
                  <div><h3 className="text-xl font-black text-slate-800 tracking-tight">Keamanan Akun</h3><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Informasi akses pribadi Anda</p></div>
                </div>
                <div className="flex flex-col md:flex-row gap-12 items-center md:items-start">
                  <div className="flex flex-col items-center gap-4"><img src={userAvatar} className="w-32 h-32 rounded-[40px] border-4 border-white shadow-2xl" /><button className="text-[10px] font-black text-blue-600 uppercase tracking-widest" onClick={() => setUserAvatar(`https://picsum.photos/seed/${Math.random()}/200/200`)}>Ganti Avatar</button></div>
                  <div className="flex-1 space-y-6 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Tampilan</label><input className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={userName} onChange={e => setUserName(e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Aktif</label><input className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={userEmail} onChange={e => setUserEmail(e.target.value)} /></div>
                    </div>
                  </div>
                </div>
                <button onClick={handleSaveProfile} disabled={isSaving} className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 active:scale-95 transition-all"><Save size={20} /> PERBARUI PROFIL SAYA</button>
              </div>
            </section>
          )}

          {activeTab === 'team' && (
             <section className="bg-white rounded-[40px] border border-slate-200 shadow-xl p-10 space-y-8">
                <div className="flex items-center gap-4 pb-6 border-b border-slate-100"><div className="p-3 bg-purple-50 text-purple-600 rounded-2xl"><Users size={32} /></div><div><h3 className="text-xl font-black text-slate-800 tracking-tight">Manajemen Staf</h3><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Kontrol akses seluruh pengguna</p></div></div>
                {state.currentUser?.role === Role.OWNER ? (
                  <div className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-6 rounded-[32px]">
                      <input className="p-4 bg-white border border-slate-200 rounded-2xl text-sm" placeholder="Nama" value={newUserName} onChange={e => setNewUserName(e.target.value)} />
                      <input className="p-4 bg-white border border-slate-200 rounded-2xl text-sm" placeholder="Email" value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} />
                      <select className="p-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold" value={newUserRole} onChange={e => setNewUserRole(e.target.value as Role)}>
                        <option value={Role.CASHIER}>Kasir</option>
                        <option value={Role.ADMIN}>Admin Stok</option>
                        <option value={Role.OWNER}>Owner</option>
                      </select>
                      <button onClick={handleAddUser} className="bg-emerald-600 text-white font-black rounded-2xl flex items-center justify-center gap-2"><Plus size={18} /> TAMBAH</button>
                    </div>
                    <div className="space-y-3">
                      {state.users.map(u => (
                        <div key={u.id} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-3xl hover:border-emerald-200 transition-all">
                          <div className="flex items-center gap-4"><img src={u.avatar} className="w-12 h-12 rounded-2xl" /><div><p className="text-sm font-black">{u.name}</p><p className="text-[10px] text-slate-400 font-bold uppercase">{u.email} • {u.role}</p></div></div>
                          <button onClick={() => handleRemoveUser(u.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={20} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-10 bg-slate-50 rounded-3xl text-center"><Lock className="mx-auto mb-4 text-slate-300" size={48} /><p className="text-slate-500 font-bold">Hanya pemilik (Owner) yang dapat mengelola tim.</p></div>
                )}
             </section>
          )}

          {activeTab === 'sync' && (
             <section className="bg-emerald-600 p-10 rounded-[40px] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-10"><Share2 size={120} /></div>
                <h3 className="text-2xl font-black mb-4">Multi-Tab Sinkronisasi</h3>
                <p className="text-emerald-50 text-sm leading-relaxed mb-8 opacity-80">Data stok dan penjualan disinkronkan secara otomatis antar jendela browser yang terbuka menggunakan protokol BroadcastChannel lokal.</p>
                <div className="flex items-center gap-4">
                   <div className="p-4 bg-white/10 rounded-2xl flex items-center gap-3"><MonitorSmartphone size={24} /><div><p className="text-[10px] font-black uppercase">Device Instance</p><p className="font-mono text-xs">PJF-INSTANCE-LCL</p></div></div>
                   <div className="p-4 bg-white/10 rounded-2xl flex items-center gap-3"><ShieldCheck size={24} /><div><p className="text-[10px] font-black uppercase">Channel Security</p><p className="font-mono text-xs">ENCRYPTED-LOCAL</p></div></div>
                </div>
             </section>
          )}

          {activeTab === 'data' && (
             <section className="bg-white rounded-[40px] border border-slate-200 shadow-xl p-10 space-y-8">
                <div className="flex items-center gap-4 pb-6 border-b border-slate-100"><div className="p-3 bg-slate-50 text-slate-600 rounded-2xl"><Database size={32} /></div><div><h3 className="text-xl font-black text-slate-800 tracking-tight">Kesehatan Data</h3><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Backup dan pemulihan sistem</p></div></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <button onClick={handleExport} className="p-8 border-2 border-dashed border-slate-100 rounded-[32px] hover:border-emerald-200 hover:bg-emerald-50/30 transition-all flex flex-col items-center gap-4 group">
                      <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform"><CloudDownload size={32} /></div>
                      <span className="text-sm font-black text-slate-800">EKSPOR DATABASE (.JSON)</span>
                   </button>
                   <label className="p-8 border-2 border-dashed border-slate-100 rounded-[32px] hover:border-blue-200 hover:bg-blue-50/30 transition-all flex flex-col items-center gap-4 group cursor-pointer">
                      <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform"><CloudUpload size={32} /></div>
                      <span className="text-sm font-black text-slate-800">IMPOR DATABASE (.JSON)</span>
                      <input type="file" className="hidden" accept=".json" onChange={handleImport} />
                   </label>
                </div>
             </section>
          )}
        </div>
      </div>
    </div>
  );
};

const TabNav: React.FC<{ icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 px-6 py-4 rounded-3xl font-bold transition-all ${active ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-600/20 translate-x-2' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100 hover:border-slate-200 shadow-sm'}`}>
    <span className={active ? 'text-white' : 'text-slate-400'}>{icon}</span>
    <span className="text-sm tracking-tight">{label}</span>
  </button>
);

export default Settings;
