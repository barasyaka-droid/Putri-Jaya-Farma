
import React, { useState, useMemo, useRef } from 'react';
import { 
  Plus, Search, ChevronDown, ChevronUp, Edit3, Tag, X, Trash2, Barcode, 
  Archive, FileSpreadsheet, Package, AlertCircle, Clock, Download, FileUp,
  ClipboardCheck, AlertTriangle, CheckCircle2, Save, History as HistoryIcon
} from 'lucide-react';
import { SystemState, Product, Batch } from '../types';

interface InventoryProps {
  state: SystemState;
  updateState: (newState: Partial<SystemState>) => void;
}

const Inventory: React.FC<InventoryProps> = ({ state, updateState }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'low' | 'expired'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Modals state
  const [showProductModal, setShowProductModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showManageCategories, setShowManageCategories] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showStockTakeModal, setShowStockTakeModal] = useState(false);

  // Form states
  const [productForm, setProductForm] = useState<Product>({
    id: '', name: '', sku: '', barcode: '', category: state.categories[0] || '', sellPrice: 0, minStock: 10, batches: []
  });
  const [newBatchEntry, setNewBatchEntry] = useState<Partial<Batch>>({ batchNumber: '', expiryDate: '', buyPrice: 0, quantity: 0 });
  const [newCategoryName, setNewCategoryName] = useState('');

  // Stock Take State
  // Record<batchId, physicalQuantity>
  const [stockTakeCounts, setStockTakeCounts] = useState<Record<string, number>>({});

  const filteredProducts = useMemo(() => {
    let result = state.products;
    if (activeTab === 'low') result = result.filter(p => p.batches.reduce((sum, b) => sum + b.quantity, 0) < p.minStock);
    else if (activeTab === 'expired') result = result.filter(p => p.batches.some(b => new Date(b.expiryDate) < new Date() && b.quantity > 0));

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term) || p.barcode.includes(term));
    }
    return result;
  }, [state.products, searchTerm, activeTab]);

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.sku) return;

    if (isEditing) {
      updateState({ products: state.products.map(p => p.id === productForm.id ? { ...productForm } : p) });
    } else {
      updateState({ products: [{ ...productForm, id: `p-${Date.now()}` }, ...state.products] });
    }
    closeProductModal();
  };

  const closeProductModal = () => {
    setShowProductModal(false);
    setIsEditing(false);
    setProductForm({ id: '', name: '', sku: '', barcode: '', category: state.categories[0], sellPrice: 0, minStock: 10, batches: [] });
    setNewBatchEntry({ batchNumber: '', expiryDate: '', buyPrice: 0, quantity: 0 });
  };

  const addBatchToForm = () => {
    if (!newBatchEntry.batchNumber || !newBatchEntry.expiryDate || (newBatchEntry.quantity || 0) <= 0) return;
    const batch: Batch = {
      id: `b-${Date.now()}`,
      batchNumber: newBatchEntry.batchNumber!,
      expiryDate: newBatchEntry.expiryDate!,
      buyPrice: Number(newBatchEntry.buyPrice) || 0,
      quantity: Number(newBatchEntry.quantity) || 0,
      initialQuantity: Number(newBatchEntry.quantity) || 0
    };
    setProductForm(prev => ({ ...prev, batches: [...prev.batches, batch] }));
    setNewBatchEntry({ batchNumber: '', expiryDate: '', buyPrice: 0, quantity: 0 });
  };

  const startStockTake = () => {
    const initialCounts: Record<string, number> = {};
    state.products.forEach(p => {
      p.batches.forEach(b => {
        initialCounts[b.id] = b.quantity;
      });
    });
    setStockTakeCounts(initialCounts);
    setShowStockTakeModal(true);
  };

  const finalizeStockTake = () => {
    if (!confirm('Apakah Anda yakin ingin memperbarui stok sistem berdasarkan hitungan fisik ini? Perubahan ini tidak dapat dibatalkan.')) return;

    const updatedProducts = state.products.map(p => ({
      ...p,
      batches: p.batches.map(b => ({
        ...b,
        quantity: stockTakeCounts[b.id] ?? b.quantity
      }))
    }));

    updateState({ products: updatedProducts });
    setShowStockTakeModal(false);
    alert('Opname Stok Berhasil! Stok sistem telah diperbarui.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Inventori Obat</h1>
          <p className="text-slate-500 font-medium">Kelola persediaan dan data batch.</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => setShowManageCategories(true)} className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all"><Tag size={20} /> Kategori</button>
          <button onClick={startStockTake} className="flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-700 border border-slate-200 rounded-2xl font-bold hover:bg-slate-200 transition-all"><ClipboardCheck size={20} /> Opname Stok</button>
          <button onClick={() => setShowImportModal(true)} className="flex items-center gap-2 px-6 py-3 bg-blue-50 text-blue-700 border border-blue-100 rounded-2xl font-bold hover:bg-blue-100 transition-all"><FileSpreadsheet size={20} /> Import CSV</button>
          <button onClick={() => { setIsEditing(false); setShowProductModal(true); }} className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 transition-all"><Plus size={20} /> Tambah Produk</button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 flex-1 max-w-md focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
            <Search size={18} className="text-slate-400" />
            <input type="text" placeholder="Cari SKU, Nama, atau Barcode..." className="bg-transparent border-none outline-none p-3 text-sm w-full font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <TabButton active={activeTab === 'all'} onClick={() => setActiveTab('all')} label="Semua" />
            <TabButton active={activeTab === 'low'} onClick={() => setActiveTab('low')} label="Stok Menipis" color="amber" />
            <TabButton active={activeTab === 'expired'} onClick={() => setActiveTab('expired')} label="Kedaluwarsa" color="red" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                <th className="px-6 py-4 w-10"></th>
                <th className="px-6 py-4">Nama Produk</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Stok</th>
                <th className="px-6 py-4">Harga Jual</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(product => {
                const totalStock = product.batches.reduce((sum, b) => sum + b.quantity, 0);
                const isExpanded = expandedRow === product.id;
                return (
                  <React.Fragment key={product.id}>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4"><button onClick={() => setExpandedRow(isExpanded ? null : product.id)} className="p-1">{isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button></td>
                      <td className="px-6 py-4 font-bold text-slate-800">{product.name}</td>
                      <td className="px-6 py-4"><span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded uppercase">{product.category}</span></td>
                      <td className="px-6 py-4 font-black">{totalStock}</td>
                      <td className="px-6 py-4 font-bold text-emerald-600">Rp {product.sellPrice.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${totalStock < product.minStock ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {totalStock < product.minStock ? 'LOW STOCK' : 'STABIL'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => { setProductForm(product); setIsEditing(true); setShowProductModal(true); }} className="p-2 text-slate-400 hover:text-emerald-600"><Edit3 size={18} /></button>
                      </td>
                    </tr>
                    {isExpanded && (
                       <tr className="bg-slate-50/50">
                        <td colSpan={7} className="px-12 py-4">
                          <div className="bg-white border border-slate-200 rounded-2xl p-4">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Batch Data</h5>
                            <div className="space-y-2">
                              {product.batches.map(b => (
                                <div key={b.id} className="flex justify-between text-xs border-b border-slate-50 py-2">
                                  <span className="font-bold text-slate-700">{b.batchNumber}</span>
                                  <span className="text-slate-400">Exp: {new Date(b.expiryDate).toLocaleDateString('id-ID')}</span>
                                  <span className="font-black">Stok: {b.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                       </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Take Modal */}
      {showStockTakeModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[32px] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                  <ClipboardCheck size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-800">Opname Stok Fisik</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Verifikasi kecocokan stok gudang & sistem</p>
                </div>
              </div>
              <button onClick={() => setShowStockTakeModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} /></button>
            </div>

            <div className="flex-1 overflow-auto p-8">
              <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
                <AlertTriangle className="text-amber-600 mt-0.5" size={20} />
                <div className="space-y-1">
                  <p className="text-sm font-black text-amber-900">Perhatian Sebelum Finalisasi</p>
                  <p className="text-xs text-amber-700 leading-relaxed">Isi kolom "Hitungan Fisik" sesuai jumlah barang yang benar-benar ada di rak. Sistem akan menghitung selisih secara otomatis.</p>
                </div>
              </div>

              <div className="space-y-8">
                {state.products.map(product => (
                  <div key={product.id} className="space-y-4">
                    <div className="flex items-center gap-2">
                      <h3 className="font-black text-slate-800 uppercase tracking-tight text-sm">{product.name}</h3>
                      <span className="text-[10px] font-bold text-slate-400">SKU: {product.sku}</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {product.batches.map(batch => {
                        const systemCount = batch.quantity;
                        const physicalCount = stockTakeCounts[batch.id] ?? systemCount;
                        const discrepancy = physicalCount - systemCount;
                        
                        return (
                          <div key={batch.id} className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-slate-300 transition-all space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase">No. Batch</p>
                                <p className="text-xs font-bold text-slate-700">{batch.batchNumber}</p>
                              </div>
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${discrepancy === 0 ? 'bg-slate-100 text-slate-500' : discrepancy > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                {discrepancy === 0 ? 'MATCH' : discrepancy > 0 ? `+${discrepancy}` : discrepancy}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase">Sistem</label>
                                <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-xs font-black text-slate-600">{systemCount}</div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-emerald-600 uppercase">Hitungan Fisik</label>
                                <input 
                                  type="number" 
                                  className="w-full p-2 bg-white border-2 border-emerald-100 rounded-lg text-xs font-black text-emerald-700 focus:border-emerald-500 outline-none transition-all"
                                  value={physicalCount}
                                  onChange={(e) => setStockTakeCounts({...stockTakeCounts, [batch.id]: Number(e.target.value)})}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 border-t border-slate-100 bg-slate-50 flex gap-4">
              <button onClick={() => setShowStockTakeModal(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-500 font-bold rounded-2xl uppercase hover:bg-slate-50 transition-all">Batal</button>
              <button onClick={finalizeStockTake} className="flex-[2] py-4 bg-amber-600 text-white font-black text-lg rounded-2xl uppercase shadow-xl shadow-amber-600/20 hover:bg-amber-700 transition-all flex items-center justify-center gap-3">
                <Save size={24} /> Finalisasi Opname Stok
              </button>
            </div>
          </div>
        </div>
      )}

      {showProductModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[32px] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-800">{isEditing ? 'Edit & Kelola Stok' : 'Tambah Produk'}</h2>
              <button onClick={closeProductModal} className="p-2 hover:bg-slate-100 rounded-full"><X /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-auto p-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase block">Informasi Utama</label>
                <input required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" placeholder="Nama Obat" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
                <div className="grid grid-cols-2 gap-4">
                  <input required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-sm" placeholder="SKU" value={productForm.sku} onChange={e => setProductForm({...productForm, sku: e.target.value})} />
                  <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-sm" placeholder="Barcode" value={productForm.barcode} onChange={e => setProductForm({...productForm, barcode: e.target.value})} />
                </div>
                <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})}>
                  {state.categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-4">
                  <input required type="number" className="w-full p-4 bg-emerald-50 border border-emerald-100 rounded-2xl font-black text-emerald-700" placeholder="Hrg Jual" value={productForm.sellPrice} onChange={e => setProductForm({...productForm, sellPrice: Number(e.target.value)})} />
                  <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold" placeholder="Min Stok" value={productForm.minStock} onChange={e => setProductForm({...productForm, minStock: Number(e.target.value)})} />
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase block">Stok Batch</label>
                <div className="space-y-2 max-h-48 overflow-auto">
                  {productForm.batches.map(b => (
                    <div key={b.id} className="p-3 bg-slate-50 rounded-xl flex justify-between items-center text-xs">
                      <div><span className="font-bold">{b.batchNumber}</span> • {b.quantity} Unit</div>
                      <button type="button" onClick={() => setProductForm({...productForm, batches: productForm.batches.filter(x => x.id !== b.id)})} className="text-red-500"><Trash2 size={14}/></button>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl space-y-3 border border-slate-200">
                  <input className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs" placeholder="No. Batch" value={newBatchEntry.batchNumber} onChange={e => setNewBatchEntry({...newBatchEntry, batchNumber: e.target.value})} />
                  <input type="date" className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs" value={newBatchEntry.expiryDate} onChange={e => setNewBatchEntry({...newBatchEntry, expiryDate: e.target.value})} />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" className="p-2 bg-white border border-slate-200 rounded-lg text-xs" placeholder="Hrg Beli" value={newBatchEntry.buyPrice || ''} onChange={e => setNewBatchEntry({...newBatchEntry, buyPrice: Number(e.target.value)})} />
                    <input type="number" className="p-2 bg-white border border-slate-200 rounded-lg text-xs" placeholder="Jumlah" value={newBatchEntry.quantity || ''} onChange={e => setNewBatchEntry({...newBatchEntry, quantity: Number(e.target.value)})} />
                  </div>
                  <button type="button" onClick={addBatchToForm} className="w-full py-2 bg-emerald-600 text-white font-black text-[10px] rounded-lg">TAMBAH BATCH</button>
                </div>
              </div>
              <div className="col-span-1 lg:col-span-2 flex gap-4 pt-6">
                <button type="button" onClick={closeProductModal} className="flex-1 py-4 bg-slate-100 text-slate-500 font-bold rounded-2xl uppercase">Batal</button>
                <button type="submit" className="flex-[2] py-4 bg-emerald-600 text-white font-black rounded-2xl uppercase shadow-lg shadow-emerald-600/20">Simpan Produk</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Categories Modal */}
      {showManageCategories && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl p-8 animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-800">Kelola Kategori</h2>
              <button onClick={() => setShowManageCategories(false)} className="p-2 hover:bg-slate-100 rounded-full"><X /></button>
            </div>
            <div className="flex gap-2 mb-6">
              <input 
                type="text" 
                className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold" 
                value={newCategoryName} 
                onChange={e => setNewCategoryName(e.target.value)} 
                placeholder="Kategori baru..." 
              />
              <button 
                onClick={() => {
                  if(!newCategoryName.trim()) return;
                  updateState({ categories: [...state.categories, newCategoryName.trim()] });
                  setNewCategoryName('');
                }} 
                className="p-3 bg-emerald-600 text-white rounded-xl"
              >
                <Plus />
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-auto">
              {state.categories.map(cat => (
                <div key={cat} className="flex justify-between p-3 bg-slate-50 rounded-xl font-bold text-slate-700">
                  <span>{cat}</span>
                  <button onClick={() => updateState({ categories: state.categories.filter(c => c !== cat) })} className="text-red-500"><Trash2 size={16}/></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, onClick, label, color = 'emerald' }: any) => (
  <button onClick={onClick} className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${active ? `bg-${color}-600 text-white shadow-lg shadow-${color}-600/20` : `bg-white text-slate-400 border border-slate-200 hover:text-${color}-600`}`}>{label}</button>
);

export default Inventory;
