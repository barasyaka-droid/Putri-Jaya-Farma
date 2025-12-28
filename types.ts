
export enum Role {
  ADMIN = 'ADMIN',
  CASHIER = 'CASHIER',
  OWNER = 'OWNER'
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  name: string;
  role: Role;
  avatar: string;
}

export interface Batch {
  id: string;
  batchNumber: string;
  expiryDate: string;
  buyPrice: number;
  quantity: number;
  initialQuantity: number;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  sellPrice: number;
  minStock: number;
  batches: Batch[];
}

export interface SaleItem {
  productId: string;
  productName: string;
  batchId: string;
  batchNumber: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  timestamp: string;
  items: SaleItem[];
  total: number;
  promoCode?: string;
  discount: number;
  grandTotal: number;
  cashierName: string;
}

export interface PromoCode {
  code: string;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
}

export interface ShopInfo {
  name: string;
  address: string;
  phone: string;
}

export interface SystemState {
  products: Product[];
  sales: Sale[];
  promoCodes: PromoCode[];
  currentUser: User | null;
  categories: string[];
  shopInfo?: ShopInfo;
}
