export type ShoeCategory = string;

export type PaymentMethodId = 'jawwal_pay' | 'wallet' | 'bank';

export type LayoutStyleId =
  | 'boutique-classic'
  | 'boutique-wide'
  | 'boutique-compact'
  | 'boutique-editorial';

export type ComfortToneId = 'pure-white' | 'soft-sand' | 'calm-sage' | 'mist-slate' | 'soft-night';

export type OrderStatus = 'pending_review' | 'confirmed' | 'shipped' | 'cancelled';

export type AppView = 'store' | 'offers' | 'admin' | 'settings';

export interface SupervisorAccount {
  id: string;
  name: string;
  pin: string;
  whatsapp: string;
  canManageModels: boolean;
  canManageOrders: boolean;
}

export type AuthSession =
  | { role: 'visitor' }
  | { role: 'owner'; name: string }
  | { role: 'supervisor'; supervisor: SupervisorAccount };

export interface ShoeProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  oldPrice?: number;
  isOffer: boolean;
  offerLabel?: string;
  sizes: number[];
  colors: string[];
  stock: number;
  image: string;
  description: string;
  featured?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  brand: string;
  price: number;
  size: number;
  color: string;
  qty: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerCity: string;
  notes: string;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethodId;
  transferRef: string;
  receiptImageDataUrl: string;
  receiptFileName: string;
  sentToRole: 'owner' | 'supervisor';
  status: OrderStatus;
  stockRestored?: boolean;
}

export interface StoreSettings {
  shopName: string;
  shopTagline: string;
  tickerText: string;
  currency: string;
  phonePrefix: string;
  heroTitle: string;
  heroSubtitle: string;
  categories: string[];
  ownerName: string;
  ownerPin: string;
  ownerWhatsapp: string;
  showOwnerContact: boolean;
  supervisorName: string;
  supervisorWhatsapp: string;
  showSupervisorContact: boolean;
  supervisors: SupervisorAccount[];
  jawwalPayName: string;
  jawwalPayNumber: string;
  walletName: string;
  walletNumber: string;
  bankName: string;
  bankAccountHolder: string;
  bankIban: string;
  layoutStyle: LayoutStyleId;
  comfortTone: ComfortToneId;
  customAccent?: string;
  customBg?: string;
  shopIcon?: string;
  showAdBanner: boolean;
  adBannerImage: string;
  adBannerBadge: string;
  adBannerTitle: string;
  adBannerSubtitle: string;
}
