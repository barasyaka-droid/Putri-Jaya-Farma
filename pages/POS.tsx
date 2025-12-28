
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  CheckCircle2, 
  CreditCard, 
  Ticket, 
  User as UserIcon,
  Barcode,
  Package,
  ShoppingCart,
  ChevronDown,
  ChevronUp,
  ReceiptText,
  Calculator,
  Delete,
  Banknote
} from 'lucide-react';
import { SystemState, Product, Batch, Sale, SaleItem } from '../types';

interface POSProps {
  state: SystemState;
  updateState: (newState: Partial<SystemState>) => void;
}

const POS: React.FC<POSProps> = ({ state, updateState }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [activePromo, setActivePromo] = useState<{code: string, discount: number} | null>(null);
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);
  const [isCartDetailed, setIsCartDetailed] = useState(false);
  
  // States for Calculator
  const [cashReceived, setCashReceived] = useState<number | string>('');
  const [showCalculator, setShowCalculator] = useState(false);

  // Filter products based on search or barcode
  const filteredProducts = useMemo(() => {
    if (!searchTerm) return state.products.slice(0, 10);
    const term = searchTerm.toLowerCase();
    return state.products.filter(p => 
      p.name.toLowerCase().includes(term) || 
      p.barcode.includes(term) || 
      p.sku.toLowerCase().includes(term)
    ).slice(0, 10);
  }, [searchTerm, state.products]);

  const addToCart = (product: Product) => {
    const availableBatches = product.batches
      .filter(b => b.quantity > 0 && new Date(b.expiryDate) > new Date())
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

    if (availableBatches.length === 0) {
      alert("Stok tidak tersedia atau sudah expired!");
      return;
    }

    const batch = availableBatches[0];
    const existing = cart.find(item => item.productId === product.id && item.batchId === batch.id);

    if (existing) {
      if (existing.quantity + 1 > batch.quantity) {
        alert("Stok batch ini tidak mencukupi!");
        return;
      }
      setCart(cart.map(item => 
        item.productId === product.id && item.batchId === batch.id 
          ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
          : item
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        productName: product.name,
        batchId: batch.id,
        batchNumber: batch.batchNumber,
        quantity: 1,
        price: product.sellPrice,
        subtotal: product.sellPrice
      }]);
      // Auto expand on first item added if it was collapsed
      if (cart.length === 0) setIsCartDetailed(true);
    }
  };

  const updateQuantity = (productId: string, batchId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.productId === productId && item.batchId === batchId) {
        const product = state.products.find(p => p.id === productId);
        const batch = product?.batches.find(b => b.id === batchId);
        const newQty = Math.max(1, item.quantity + delta);
        
        if (batch && newQty > batch.quantity) {
          alert("Melebihi stok yang tersedia!");
          return item;
        }
        
        return { ...item, quantity: newQty, subtotal: newQty * item.price };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string, batchId: string) => {
    setCart(cart.filter(item => !(item.productId === productId && item.batchId === batchId)));
  };

  const subtotal = cart.reduce((acc, item) => acc + item.subtotal, 0);
  const discountAmount = activePromo ? (activePromo.discount > 0 && activePromo.discount < 100 ? (subtotal * activePromo.discount / 100) : activePromo.discount) : 0;
  const total = subtotal - discountAmount;

  const changeAmount = useMemo(() => {
    const cash = Number(cashReceived) || 0;
    return cash > 0 ? cash - total : 0;
  }, [cashReceived, total]);

  const applyPromo = () => {
    const promo = state.promoCodes.find(p => p.code.toUpperCase() === promoCodeInput.toUpperCase());
    if (promo) {
      setActivePromo({ code: promo.code, discount: promo.value });
      setPromoCodeInput('');
    } else {
      alert("Kode promo tidak valid!");
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    const newSale: Sale = {
      id: `TRX-${Date.now()}`,
      timestamp: new Date().toISOString(),
      items: cart,
      total: subtotal,
      promoCode: activePromo?.code,
      discount: discountAmount,
      grandTotal: total,
      cashierName: state.currentUser?.name || 'Unknown'
    };

    const updatedProducts = state.products.map(p => {
      const cartItemsForProduct = cart.filter(item => item.productId === p.id);
      if (cartItemsForProduct.length === 0) return p;

      const updatedBatches = p.batches.map(b => {
        const cartItem = cartItemsForProduct.find(item => item.batchId === b.id);
        if (cartItem) {
          return { ...b, quantity: b.quantity - cartItem.quantity };
        }
        return b;
      });

      return { ...p, batches: updatedBatches };
    });

    updateState({
      sales: [newSale, ...state.sales],
      products: updatedProducts
    });

    setCart([]);
    setActivePromo(null);
    setCashReceived('');
    setShowCheckoutSuccess(true);
    setIsCartDetailed(false);
    setTimeout(() => setShowCheckoutSuccess(false), 3000);
  };

  const formatIDR = (num: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  const setCash = (val: number) => setCashReceived(val);
  const addCash = (val: number) => setCashReceived(prev => (Number(prev) || 0) + val);

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full max-h-[calc(100vh-10rem)]">
      {/* Product Selection */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={20} className="text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
          </div>
          <input 
            type="text" 
            placeholder="Cari Nama Obat, SKU, atau Scan Barcode..." 
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 shadow-sm transition-all text-sm font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 overflow-auto pb-4 pr-2">
          {filteredProducts.map(product => {
            const totalStock = product.batches.reduce((sum, b) => sum + b.quantity, 0);
            return (
              <button 
                key={product.id}
                onClick={() => addToCart(product)}
                disabled={totalStock <= 0}
                className={`
                  group bg-white p-4 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-emerald-500/30 text-left transition-all relative overflow-hidden
                  ${totalStock <= 0 ? 'opacity-60 grayscale cursor-not-allowed' : 'active:scale-95'}
                `}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="px-2 py-1 bg-slate-100 text-[9px] font-black text-slate-500 rounded-lg uppercase tracking-widest">{product.category}</span>
                  <span className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-widest ${totalStock < product.minStock ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {totalStock} Stok
                  </span>
                </div>
                <h4 className="font-bold text-slate-800 mb-1 truncate text-sm">{product.name}</h4>
                <p className="text-[10px] text-slate-400 font-bold mb-4 uppercase tracking-tighter">{product.sku}</p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="font-black text-emerald-600 text-base">
                    {formatIDR(product.sellPrice)}
                  </span>
                  <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">
                    <Plus size={18} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cart & Checkout */}
      <div className="w-full lg:w-96 bg-white border border-slate-200 rounded-[32px] flex flex-col shadow-2xl overflow-hidden relative border-t-4 border-t-emerald-600">
        {showCheckoutSuccess && (
          <div className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-300">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6 ring-8 ring-emerald-50">
              <CheckCircle2 size={48} />
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">Transaksi Berhasil!</h3>
            <p className="text-slate-500 text-sm font-medium">Stok inventori telah diperbarui secara real-time.</p>
          </div>
        )}

        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-800 text-base flex items-center gap-2 uppercase tracking-tight">
              <ShoppingCart size={20} className="text-emerald-600" />
              Keranjang Belanja
            </h3>
            <span className="text-[10px] font-black px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full uppercase tracking-widest">{cart.length} Item</span>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-white">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center opacity-30">
               <Package size={64} className="mb-4 text-slate-300" />
               <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Belum ada item</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {/* Toggle Rincian */}
              <button 
                onClick={() => setIsCartDetailed(!isCartDetailed)}
                className="w-full py-2 flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-emerald-600 transition-colors border-b border-slate-50 pb-4 mb-2"
              >
                {isCartDetailed ? <><ChevronUp size={14} /> Sembunyikan Rincian</> : <><ChevronDown size={14} /> Lihat Rincian Item ({cart.length})</>}
              </button>

              {isCartDetailed ? (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  {cart.map((item) => (
                    <div key={`${item.productId}-${item.batchId}`} className="group flex gap-3 p-3 bg-slate-50/50 border border-slate-100 rounded-2xl hover:bg-white hover:border-emerald-100 transition-all">
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                          <h5 className="text-xs font-bold text-slate-800 truncate pr-2 uppercase tracking-tight">{item.productName}</h5>
                          <button 
                            onClick={() => removeFromCart(item.productId, item.batchId)}
                            className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter mb-3">Batch: {item.batchNumber}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                            <button onClick={() => updateQuantity(item.productId, item.batchId, -1)} className="p-1.5 hover:bg-slate-50 text-slate-500"><Minus size={12} /></button>
                            <span className="px-3 text-xs font-black text-slate-800 min-w-[2rem] text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.productId, item.batchId, 1)} className="p-1.5 hover:bg-slate-50 text-slate-500"><Plus size={12} /></button>
                          </div>
                          <span className="text-xs font-black text-slate-800">
                            {formatIDR(item.subtotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 animate-in zoom-in duration-200 cursor-pointer" onClick={() => setIsCartDetailed(true)}>
                  <div className="flex -space-x-3 mb-4">
                    {cart.slice(0, 3).map((item, i) => (
                      <div key={i} className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-50 shadow-lg flex items-center justify-center text-emerald-600 transform hover:-translate-y-1 transition-transform">
                        <ReceiptText size={20} />
                      </div>
                    ))}
                    {cart.length > 3 && (
                      <div className="w-12 h-12 rounded-2xl bg-slate-800 border-2 border-slate-50 shadow-lg flex items-center justify-center text-white text-xs font-black">
                        +{cart.length - 3}
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Total {cart.length} Jenis Produk</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Klik untuk rincian belanja</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Kalkulator & Summary */}
        <div className="p-6 bg-slate-50/80 border-t border-slate-100 space-y-4 shadow-[0_-10px_20px_-15px_rgba(0,0,0,0.1)]">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Ticket size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Punya Kode Promo?" 
                className="w-full pl-11 pr-4 py-3 text-xs font-bold border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all uppercase tracking-widest placeholder:normal-case placeholder:font-medium"
                value={promoCodeInput}
                onChange={(e) => setPromoCodeInput(e.target.value)}
              />
            </div>
            <button 
              onClick={applyPromo}
              className="px-6 py-3 bg-white border border-slate-200 text-slate-700 text-xs font-black rounded-2xl hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all shadow-sm uppercase tracking-widest active:scale-95"
            >
              Cek
            </button>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Subtotal</span>
              <span className="text-slate-700">{formatIDR(subtotal)}</span>
            </div>
            {activePromo && (
              <div className="flex justify-between text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 p-2 rounded-xl border border-emerald-100">
                <span className="flex items-center gap-2"><Ticket size={14} /> DISKON ({activePromo.code})</span>
                <span>-{formatIDR(discountAmount)}</span>
              </div>
            )}
            <div className="pt-2 flex flex-col gap-1 border-t border-slate-200">
              <div className="flex justify-between items-baseline mb-4">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Tagihan</span>
                <span className="text-3xl font-black text-emerald-600 tracking-tighter">
                  {formatIDR(total)}
                </span>
              </div>

              {/* Kalkulator Kembalian */}
              <div className="bg-white border border-slate-200 rounded-[24px] p-4 space-y-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Calculator size={14} className="text-blue-500" /> Kalkulator Kembalian
                  </h4>
                  <button onClick={() => setShowCalculator(!showCalculator)} className="text-[10px] font-black text-blue-600 uppercase">
                    {showCalculator ? 'Sembunyikan' : 'Quick Cash'}
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="relative group">
                    <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input 
                      type="number" 
                      placeholder="Tunai Diterima..." 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-black text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-all"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                    />
                  </div>

                  {showCalculator && (
                    <div className="grid grid-cols-2 gap-2 animate-in fade-in zoom-in duration-200">
                      <button onClick={() => setCash(total)} className="py-2 bg-slate-100 text-[10px] font-black rounded-lg hover:bg-emerald-100 hover:text-emerald-700 transition-colors uppercase">Uang Pas</button>
                      <button onClick={() => addCash(10000)} className="py-2 bg-slate-100 text-[10px] font-black rounded-lg hover:bg-blue-100 hover:text-blue-700 transition-colors">+10.000</button>
                      <button onClick={() => addCash(50000)} className="py-2 bg-slate-100 text-[10px] font-black rounded-lg hover:bg-blue-100 hover:text-blue-700 transition-colors">+50.000</button>
                      <button onClick={() => addCash(100000)} className="py-2 bg-slate-100 text-[10px] font-black rounded-lg hover:bg-blue-100 hover:text-blue-700 transition-colors">+100.000</button>
                    </div>
                  )}

                  <div className="flex justify-between items-center p-3 bg-slate-900 rounded-xl">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kembalian</span>
                    <span className={`text-sm font-black ${changeAmount < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {formatIDR(changeAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0 || (Number(cashReceived) < total && Number(cashReceived) !== 0)}
            className={`
              w-full py-5 rounded-2xl flex items-center justify-center gap-3 font-black text-lg transition-all uppercase tracking-tighter
              ${cart.length > 0 && (Number(cashReceived) >= total || Number(cashReceived) === 0) ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-600/30 hover:bg-emerald-700 active:scale-95' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
            `}
          >
            <CreditCard size={24} />
            {Number(cashReceived) < total && Number(cashReceived) !== 0 ? 'TUNAI KURANG' : 'PROSES PEMBAYARAN'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default POS;
