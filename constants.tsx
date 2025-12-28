
import { Role, User, Product, PromoCode } from './types';

// Master Email for the high-level owner access
export const MASTER_EMAIL = 'owner.master@putrijayafarma.com';
export const MASTER_PASSWORD = 'MASTER_OWNER_2024';

export const INITIAL_USERS: User[] = [
  { 
    id: 'owner-master', 
    username: 'master_owner', 
    email: MASTER_EMAIL, 
    password: MASTER_PASSWORD,
    name: 'Owner Utama (Induk)', 
    role: Role.OWNER, 
    avatar: 'https://picsum.photos/seed/master/100/100' 
  },
  { 
    id: '1', 
    username: 'admin', 
    email: 'admin@putrijayafarma.com', 
    password: 'password123',
    name: 'Super Admin', 
    role: Role.ADMIN, 
    avatar: 'https://picsum.photos/seed/admin/100/100' 
  },
  { 
    id: '2', 
    username: 'kasir', 
    email: 'kasir@putrijayafarma.com', 
    password: 'kasir123',
    name: 'Joni Cashier', 
    role: Role.CASHIER, 
    avatar: 'https://picsum.photos/seed/kasir/100/100' 
  },
  { 
    id: '3', 
    username: 'owner', 
    email: 'owner@putrijayafarma.com', 
    password: 'owner123',
    name: 'Pak Bos', 
    role: Role.OWNER, 
    avatar: 'https://picsum.photos/seed/owner/100/100' 
  },
];

export const PROMO_CODES: PromoCode[] = [
  { code: 'DISKON10', type: 'PERCENTAGE', value: 10 },
  { code: 'SEHAT5000', type: 'FIXED', value: 5000 },
];

// Helper to generate some dummy products
const generateDummyProducts = (count: number): Product[] => {
  const categories = ['Tablet', 'Sirup', 'Salep', 'Kapsul', 'Alat Kesehatan'];
  const names = ['Paracetamol', 'Amoxicillin', 'Antasida', 'Vitamin C', 'Omeprazole', 'Metformin', 'Ibuprofen', 'Cough Syrup', 'Hand Sanitizer', 'Masker 3ply'];
  
  return Array.from({ length: count }).map((_, i) => {
    const name = `${names[i % names.length]} ${Math.floor(i / names.length) + 1}`;
    const sellPrice = (Math.floor(Math.random() * 50) + 10) * 1000;
    const buyPrice = sellPrice * 0.7;
    
    return {
      id: `p-${i}`,
      sku: `SKU-${1000 + i}`,
      barcode: `899${1000000 + i}`,
      name,
      category: categories[i % categories.length],
      sellPrice,
      minStock: 10,
      batches: [
        {
          id: `b-${i}-1`,
          batchNumber: `BTH-${2024}${i}`,
          expiryDate: new Date(Date.now() + (Math.random() * 1000 * 60 * 60 * 24 * 365 * 2)).toISOString().split('T')[0],
          buyPrice,
          quantity: Math.floor(Math.random() * 100) + 5,
          initialQuantity: 100
        },
        {
          id: `b-${i}-2`,
          batchNumber: `BTH-${2025}${i}`,
          expiryDate: new Date(Date.now() + (Math.random() * 1000 * 60 * 60 * 24 * 365 * 3)).toISOString().split('T')[0],
          buyPrice,
          quantity: Math.floor(Math.random() * 50),
          initialQuantity: 50
        }
      ]
    };
  });
};

export const INITIAL_PRODUCTS = generateDummyProducts(200);
