
import React, { useMemo, useState } from 'react';
import { 
  Download, 
  Printer, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  Activity,
  DollarSign,
  Briefcase,
  Layers,
  Clock,
  TrendingUp,
  AlertTriangle,
  Info
} from 'lucide-react';
import { SystemState, Sale } from '../types';

interface ReportsProps {
  state: SystemState;
}

const Reports: React.FC<ReportsProps> = ({ state }) => {
  const [filterType, setFilterType] = useState<'daily' | 'monthly' | 'best-seller' | 'slow-moving'>('daily');

  const { sales, products } = state;

  // Calculate Finance
  const financialMetrics = useMemo(() => {
    let grossProfit = 0;
    let totalRevenue = 0;
    let totalCost = 0;

    sales.forEach(sale => {
      totalRevenue += sale.grandTotal;
      sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        const batch = product?.batches.find(b => b.id === item.batchId);
        if (batch) {
          totalCost += batch.buyPrice * item.quantity;
        }
      });
    });

    grossProfit = totalRevenue - totalCost;
    // Simple simulation of net profit (gross - estimated 10% operating costs)
    const netProfit = grossProfit * 0.9;

    return { totalRevenue, grossProfit, netProfit };
  }, [sales, products]);

  // Top Selling Products
  const bestSellers = useMemo(() => {
    const counts: Record<string, { name: string, qty: number, revenue: number }> = {};
    sales.forEach(s => {
      s.items.forEach(i => {
        if (!counts[i.productId]) {
          counts[i.productId] = { name: i.productName, qty: 0, revenue: 0 };
        }
        counts[i.productId].qty += i.quantity;
        counts[i.productId].revenue += i.subtotal;
      });
    });
    return Object.values(counts).sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [sales]);

  // Slow Moving Products (Stock available but few sales in last 30 days)
  const slowMovers = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const soldProductIdsIn30Days = new Set(
      sales
        .filter(s => new Date(s.timestamp) >= thirtyDaysAgo)
        .flatMap(s => s.items.map(i => i.productId))
    );

    return products
      .filter(p => !soldProductIdsIn30Days.has(p.id))
      .map(p => {
        const totalStock = p.batches.reduce((sum, b) => sum + b.quantity, 0);
        // Find last sale date if exists
        const lastSale = sales
          .filter(s => s.items.some(i => i.productId === p.id))
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

        return {
          ...p,
          totalStock,
          lastSaleDate: lastSale ? new Date(lastSale.timestamp).toLocaleDateString('id-ID') : 'Belum Pernah'
        };
      })
      .filter(p => p.totalStock > 0)
      .sort((a, b) => b.totalStock - a.totalStock)
      .slice(0, 8);
  }, [sales, products]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Laporan & Analitik</h1>
          <p className="text-slate-500">Data keuangan dan pergerakan produk.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 text-slate-700 transition-colors"
          >
            <Printer size={16} />
            Cetak Laporan
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-600/10 transition-all">
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Profit Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ReportSummaryCard 
          title="Pendapatan Kotor" 
          value={new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(financialMetrics.totalRevenue)} 
          description="Total dari seluruh transaksi"
          icon={<DollarSign className="text-blue-600" />}
          color="blue"
        />
        <ReportSummaryCard 
          title="Laba Kotor" 
          value={new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(financialMetrics.grossProfit)} 
          description="Revenue dikurangi HPP (Modal)"
          icon={<Activity className="text-emerald-600" />}
          color="emerald"
        />
        <ReportSummaryCard 
          title="Laba Bersih (Estimasi)" 
          value={new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(financialMetrics.netProfit)} 
          description="Dikurangi estimasi operasional"
          icon={<TrendingUp className="text-purple-600" />}
          color="purple"
        />
      </div>

      {/* Best Sellers & Slow Moving Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Produk Terlaris</h3>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Volume Tinggi</span>
          </div>
          <div className="p-6">
            <div className="space-y-6">
              {bestSellers.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <div className="w-8 h-8 flex-shrink-0 bg-slate-50 rounded-lg flex items-center justify-center font-black text-slate-400 text-xs">#{idx+1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{item.name}</p>
                    <p className="text-xs text-slate-400">{item.qty} unit terjual</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-slate-800">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.revenue)}</p>
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden no-print">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(item.qty / (bestSellers[0]?.qty || 1)) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
              {bestSellers.length === 0 && <p className="text-sm text-slate-400 text-center py-8 italic">Belum ada data penjualan.</p>}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Analitik Slow Moving (30 Hari Terakhir)</h3>
            <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2 py-1 rounded">
              <AlertTriangle size={14} />
              <span className="text-xs font-bold">Resiko Stok Mati</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <th className="px-6 py-3">Produk</th>
                  <th className="px-6 py-3 text-center">Sisa Stok</th>
                  <th className="px-6 py-3">Terakhir Terjual</th>
                  <th className="px-6 py-3 text-right no-print">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs font-medium">
                {slowMovers.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-slate-800 font-bold truncate max-w-[150px]">{p.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-tighter">{p.category}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-slate-100 px-2 py-0.5 rounded-full text-slate-700">{p.totalStock} Unit</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{p.lastSaleDate}</td>
                    <td className="px-6 py-4 text-right no-print">
                       <button className="text-blue-600 font-bold hover:underline">PROMO</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {slowMovers.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-sm text-slate-400 italic">Data tidak tersedia atau perputaran stok sangat baik.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction History Log */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
           <div className="flex items-center gap-2">
             <h3 className="font-bold text-slate-800">Riwayat Transaksi Harian</h3>
             <div className="group relative cursor-help no-print">
               <Info size={14} className="text-slate-300" />
               <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                 Menampilkan 10 transaksi terbaru untuk audit harian.
               </div>
             </div>
           </div>
           <div className="relative no-print">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Cari ID Transaksi..." className="pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500" />
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                <th className="px-6 py-4">ID Transaksi</th>
                <th className="px-6 py-4">Waktu</th>
                <th className="px-6 py-4">Kasir</th>
                <th className="px-6 py-4">Item</th>
                <th className="px-6 py-4">Promo</th>
                <th className="px-6 py-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sales.slice(0, 10).map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">{sale.id}</td>
                  <td className="px-6 py-4 text-slate-500">{new Date(sale.timestamp).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="px-6 py-4 text-slate-600">{sale.cashierName}</td>
                  <td className="px-6 py-4 text-slate-500">{sale.items.length} Macam</td>
                  <td className="px-6 py-4">
                    {sale.promoCode ? <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">{sale.promoCode}</span> : '-'}
                  </td>
                  <td className="px-6 py-4 text-right font-black text-slate-800">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(sale.grandTotal)}</td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">Belum ada transaksi hari ini.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ReportSummaryCard: React.FC<{ title: string, value: string, description: string, icon: React.ReactNode, color: string }> = ({ title, value, description, icon, color }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
    <div className="flex items-center gap-3 mb-4">
      <div className={`p-2 bg-${color}-50 rounded-xl`}>{icon}</div>
      <h4 className="text-sm font-bold text-slate-800">{title}</h4>
    </div>
    <div className="mb-1">
      <span className="text-2xl font-black text-slate-900">{value}</span>
    </div>
    <p className="text-xs text-slate-400 font-medium">{description}</p>
  </div>
);

export default Reports;
