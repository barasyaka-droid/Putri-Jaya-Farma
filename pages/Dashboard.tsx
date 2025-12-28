
import React, { useMemo, useState } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  Calendar, 
  Package, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock,
  Search,
  ChevronRight,
  AlertCircle,
  X,
  DollarSign,
  Activity,
  ShoppingBag,
  Users
} from 'lucide-react';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts';
import { SystemState, Product, Batch, Role } from '../types';

interface DashboardProps {
  state: SystemState;
}

const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  // Pengecekan defensif untuk mencegah crash jika state tidak lengkap
  const products = state?.products || [];
  const sales = state?.sales || [];
  const currentUser = state?.currentUser;
  const categories = state?.categories || [];

  const [dashboardSearch, setDashboardSearch] = useState('');

  // formatIDR dipindahkan ke scope komponen agar bisa digunakan oleh tooltips dan stats
  const formatIDR = (val: number) => {
    const value = typeof val === 'number' && !isNaN(val) ? val : 0;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
  };

  // Perhitungan Statistik dengan perlindungan nilai null/undefined
  const totalSales = useMemo(() => {
    if (!Array.isArray(sales)) return 0;
    return sales.reduce((acc, sale) => acc + (sale?.grandTotal || 0), 0);
  }, [sales]);
  
  const dailySales = useMemo(() => {
    try {
      if (!Array.isArray(sales)) return 0;
      const today = new Date().toISOString().split('T')[0];
      return sales
        .filter(s => s?.timestamp && typeof s.timestamp === 'string' && s.timestamp.startsWith(today))
        .reduce((acc, s) => acc + (s?.grandTotal || 0), 0);
    } catch (e) {
      return 0;
    }
  }, [sales]);

  const dailyOrderCount = useMemo(() => {
    try {
      if (!Array.isArray(sales)) return 0;
      const today = new Date().toISOString().split('T')[0];
      return sales.filter(s => s?.timestamp && typeof s.timestamp === 'string' && s.timestamp.startsWith(today)).length;
    } catch (e) {
      return 0;
    }
  }, [sales]);

  const lowStockCount = useMemo(() => {
    if (!Array.isArray(products)) return 0;
    return products.filter(p => (p?.batches || []).reduce((sum, b) => sum + (b?.quantity || 0), 0) < (p?.minStock || 10)).length;
  }, [products]);

  const expiredCount = useMemo(() => {
    try {
      if (!Array.isArray(products)) return 0;
      const today = new Date();
      let count = 0;
      products.forEach(p => {
        (p?.batches || []).forEach(b => {
          if (b?.expiryDate && new Date(b.expiryDate) < today && (b?.quantity || 0) > 0) count++;
        });
      });
      return count;
    } catch (e) {
      return 0;
    }
  }, [products]);

  // Metrik Finansial
  const financialMetrics = useMemo(() => {
    let totalRevenue = totalSales || 0;
    let totalCost = 0;
    try {
      if (Array.isArray(sales) && Array.isArray(products)) {
        sales.forEach(sale => {
          (sale?.items || []).forEach(item => {
            const product = products.find(p => p.id === item.productId);
            const batch = product?.batches?.find(b => b.id === item.batchId);
            if (batch) totalCost += (batch?.buyPrice || 0) * (item?.quantity || 0);
          });
        });
      }
    } catch (e) {
      console.error("Error calculating finance:", e);
    }
    const grossProfit = totalRevenue - totalCost;
    return { totalRevenue, grossProfit };
  }, [sales, products, totalSales]);

  // Pencarian produk kritis
  const criticalSearchResults = useMemo(() => {
    if (!dashboardSearch.trim() || !Array.isArray(products)) return [];
    try {
      const today = new Date();
      const term = dashboardSearch.toLowerCase();
      return products.filter(p => {
        const totalStock = (p?.batches || []).reduce((sum, b) => sum + (b?.quantity || 0), 0);
        const isLow = totalStock < (p?.minStock || 10);
        const isExpired = (p?.batches || []).some(b => b?.expiryDate && new Date(b.expiryDate) < today && (b?.quantity || 0) > 0);
        if (!isLow && !isExpired) return false;
        return (p?.name || '').toLowerCase().includes(term) || (p?.sku && p.sku.toLowerCase().includes(term));
      }).slice(0, 5);
    } catch (e) {
      return [];
    }
  }, [dashboardSearch, products]);

  // Data Grafik: Pendapatan (7 Hari Terakhir)
  const chartData = useMemo(() => {
    const days = 7;
    const data = [];
    try {
      if (!Array.isArray(sales)) throw new Error("Sales is not array");
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayTotal = sales
          .filter(s => s?.timestamp && typeof s.timestamp === 'string' && s.timestamp.startsWith(dateStr))
          .reduce((acc, s) => acc + (s?.grandTotal || 0), 0);
        data.push({
          name: d.toLocaleDateString('id-ID', { weekday: 'short' }),
          revenue: dayTotal
        });
      }
    } catch (e) {
      return Array(7).fill({ name: '-', revenue: 0 });
    }
    return data;
  }, [sales]);

  // Data Grafik: Distribusi Stok
  const stockData = useMemo(() => {
    if (!Array.isArray(products)) return [];
    return products.slice(0, 5).map(p => ({
      name: p?.name ? p.name.split(' ')[0] : 'Item',
      stock: (p?.batches || []).reduce((sum, b) => sum + (b?.quantity || 0), 0)
    }));
  }, [products]);

  const renderStats = () => {
    if (!currentUser) return null;

    switch (currentUser.role) {
      case Role.OWNER:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Pendapatan" value={formatIDR(financialMetrics.totalRevenue)} trend="+8.2%" trendUp={true} icon={<DollarSign className="text-emerald-600" />} color="emerald" />
            <StatCard title="Laba Kotor" value={formatIDR(financialMetrics.grossProfit)} trend="+12.5%" trendUp={true} icon={<TrendingUp className="text-blue-600" />} color="blue" />
            <StatCard title="Omzet Hari Ini" value={formatIDR(dailySales)} trend="+4.2%" trendUp={true} icon={<Activity className="text-purple-600" />} color="purple" />
            <StatCard title="Total Transaksi" value={sales.length} trend="Total Sesi" trendUp={true} icon={<ShoppingBag className="text-slate-600" />} color="slate" />
          </div>
        );
      case Role.ADMIN:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Stok Menipis" value={lowStockCount} trend={lowStockCount > 5 ? 'Kritis' : 'Normal'} trendUp={false} icon={<AlertTriangle className="text-amber-600" />} color="amber" />
            <StatCard title="Obat Expired" value={expiredCount} trend="Perlu Retur" trendUp={false} icon={<Clock className="text-red-600" />} color="red" />
            <StatCard title="Total Produk" value={products.length} trend="Aktif" trendUp={true} icon={<Package className="text-emerald-600" />} color="emerald" />
            <StatCard title="Kategori" value={categories.length} trend="Varian" trendUp={true} icon={<Users className="text-blue-600" />} color="blue" />
          </div>
        );
      case Role.CASHIER:
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Penjualan Saya" value={formatIDR(dailySales)} trend="Target: 10jt" trendUp={dailySales > 5000000} icon={<TrendingUp className="text-emerald-600" />} color="emerald" />
            <StatCard title="Jumlah Nota" value={dailyOrderCount} trend="Hari Ini" trendUp={true} icon={<ShoppingBag className="text-blue-600" />} color="blue" />
            <StatCard title="Stok Kritis" value={lowStockCount} trend="Info Gudang" trendUp={false} icon={<AlertCircle className="text-amber-600" />} color="amber" />
            <StatCard title="Promo Aktif" value={(state?.promoCodes || []).length} trend="Tersedia" trendUp={true} icon={<Users className="text-purple-600" />} color="purple" />
          </div>
        );
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            Dashboard <span className="text-emerald-600">{currentUser?.role || 'Guest'}</span>
          </h1>
          <p className="text-slate-500 font-medium">Selamat datang, {currentUser?.name || 'User'}. Berikut ringkasan performa Anda.</p>
        </div>
        
        <div className="relative w-full md:w-80 group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
          </div>
          <input 
            type="text" 
            placeholder="Cari obat kritis..." 
            className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm shadow-sm transition-all"
            value={dashboardSearch}
            onChange={(e) => setDashboardSearch(e.target.value)}
          />
          {dashboardSearch && (
            <button onClick={() => setDashboardSearch('')} className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          )}

          {dashboardSearch.trim() && (
            <div className="absolute top-full mt-2 w-full bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hasil Pencarian Kritis</span>
                <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">{criticalSearchResults.length} Item</span>
              </div>
              <div className="divide-y divide-slate-50">
                {criticalSearchResults.length > 0 ? (
                  criticalSearchResults.map(product => {
                    const today = new Date();
                    const totalStock = (product?.batches || []).reduce((sum, b) => sum + (b?.quantity || 0), 0);
                    const isLow = totalStock < (product?.minStock || 10);
                    const isExpired = (product?.batches || []).some(b => b?.expiryDate && new Date(b.expiryDate) < today && (b?.quantity || 0) > 0);

                    return (
                      <div key={product.id} className="p-4 hover:bg-slate-50 transition-colors cursor-default group">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-sm font-bold text-slate-800 truncate pr-4">{product.name}</h4>
                          <span className="text-[10px] font-bold text-slate-400">SKU: {product.sku}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex gap-2">
                            {isExpired && (
                              <span className="flex items-center gap-1 text-[9px] font-black bg-red-100 text-red-600 px-2 py-0.5 rounded-full uppercase"><Clock size={10} /> Expired</span>
                            )}
                            {isLow && (
                              <span className="flex items-center gap-1 text-[9px] font-black bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full uppercase"><Package size={10} /> Stok: {totalStock}</span>
                            )}
                          </div>
                          <button className="text-[10px] font-black text-emerald-600 group-hover:underline flex items-center gap-1 uppercase tracking-wider">Kelola <ChevronRight size={10} /></button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-8 text-center text-slate-400 italic text-xs">Produk kritis tidak ditemukan.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {renderStats()}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">
              {currentUser?.role === Role.ADMIN ? 'Aktivitas Gudang' : 'Tren Pendapatan (7 Hari)'}
            </h3>
            <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase">Update Real-time</span>
          </div>
          <div className="h-[300px]">
            {chartData && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }} 
                    formatter={(value: any) => [formatIDR(value), 'Pendapatan']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-300 text-xs font-bold uppercase tracking-widest italic">Belum Ada Data Grafik</div>
            )}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Penyebaran Stok</h3>
            <Package size={18} className="text-slate-300" />
          </div>
          <div className="flex-1 h-[300px]">
            {stockData && stockData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11, fontWeight: 700}} width={80} />
                  <Bar dataKey="stock" radius={[0, 8, 8, 0]} barSize={24}>
                    {stockData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#e2e8f0'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-300 text-xs font-bold uppercase tracking-widest italic">Data Stok Kosong</div>
            )}
          </div>
          <div className="mt-6 pt-6 border-t border-slate-50">
             <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
               <span>Total Inventori</span>
               <span className="text-slate-800">{(products || []).reduce((acc, p) => acc + (p?.batches || []).reduce((s, b) => s + (b?.quantity || 0), 0), 0)} Unit</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, trend, trendUp, icon, color }: any) => {
  const colorStyles: Record<string, string> = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100/50',
    blue: 'bg-blue-50 text-blue-600 border-blue-100/50',
    purple: 'bg-purple-50 text-purple-600 border-purple-100/50',
    slate: 'bg-slate-50 text-slate-600 border-slate-100/50',
    amber: 'bg-amber-50 text-amber-600 border-amber-100/50',
    red: 'bg-red-50 text-red-600 border-red-100/50'
  };

  const glowStyles: Record<string, string> = {
    emerald: 'bg-emerald-500/5 group-hover:bg-emerald-500/10',
    blue: 'bg-blue-500/5 group-hover:bg-blue-500/10',
    purple: 'bg-purple-500/5 group-hover:bg-purple-500/10',
    slate: 'bg-slate-500/5 group-hover:bg-slate-500/10',
    amber: 'bg-amber-500/5 group-hover:bg-amber-500/10',
    red: 'bg-red-500/5 group-hover:bg-red-500/10'
  };

  return (
    <div className="bg-white p-6 rounded-[28px] border border-slate-200 shadow-sm hover:shadow-xl hover:border-emerald-500/20 transition-all group overflow-hidden relative">
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl transition-all ${glowStyles[color] || ''}`} />
      <div className="flex items-center justify-between mb-5 relative z-10">
        <div className={`p-3 rounded-2xl border ${colorStyles[color] || ''}`}>{icon}</div>
        <div className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
          {trend}
        </div>
      </div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1 relative z-10">{title}</p>
      <h4 className="text-2xl font-black text-slate-800 tracking-tight relative z-10">{value}</h4>
    </div>
  );
};

export default Dashboard;
