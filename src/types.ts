export interface ProductImage {
  src: string;
  alt?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  shipUnits: number;
  price: number; // in UGX
  editionMade: number;
  editionTotal: number;
  description: string;
  accent: string;
  images?: ProductImage[];
  image?: string;
  sizes?: string[];
  sizeStock?: Record<string, number>;
}

export interface CartItem {
  id: string;
  size: string | null;
  qty: number;
}

export interface DeliveryOption {
  label: string;
  fee: number | 'custom';
}

export interface CustomLocationDeliveryConfig {
  originLat: number;
  originLng: number;
  baseFee: number;
  freeKm: number;
  perKmFee: number;
  minFee: number;
  maxFee: number;
}

export interface FAQItem {
  q: string;
  a: string;
}

export interface AboutCard {
  id: string;
  icon: 'scissors' | 'shield' | 'heart' | 'sparkles' | 'award' | 'package' | 'truck' | 'star' | 'zap';
  title: string;
  description: string;
}

export interface HeroCardData {
  locationTag: string;
  badgeTag: string;
  headline: string;
  batchTag: string;
}

export interface SiteConfig {
  shopName: string;
  tagline: string;
  heroSub: string;
  contactEmail: string;
  contactWhatsApp: string;
  tiktok: string;
  currency: string;
  aboutText: string;
  locationName: string;
  locationAddress: string;
  locationHours: string;
  locationNote: string;
  mapEmbedUrl: string;
  deliveryOptions: DeliveryOption[];
  customLocationDelivery: CustomLocationDeliveryConfig;
  shippingText: string;
  returnsText: string;
  termsText: string;
  privacyText: string;
  faq: FAQItem[];
  paymentsEnabled: boolean;
  orderConfirmationEmailsEnabled: boolean;
}

export interface OrderItem {
  id: string;
  name: string;
  size: string | null;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number; // 1 to 5
  comment: string;
  date: string;
}

export interface PromoCode {
  code: string;
  discountPercent?: number;
  discountAmount?: number;
  freeShipping?: boolean;
  description: string;
}

export interface OrderUpdateMessage {
  id: string;
  timestamp: string;
  status: 'Processing' | 'Dispatched' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  title: string;
  message: string;
  sender: 'Store Admin' | 'System';
  riderName?: string;
  riderPlate?: string;
  riderPhone?: string;
  note?: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  deliveryLabel: string;
  deliveryFee: number;
  discountAmount?: number;
  promoCodeApplied?: string;
  total: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  note: string;
  placedAt: string;
  paymentMethod?: string;
  paymentTxRef?: string;
  isPaid: boolean;
  status?: 'Processing' | 'Dispatched' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  statusNote?: string;
  statusUpdatedAt?: string;
  riderPlate?: string;
  riderName?: string;
  riderPhone?: string;
  updatesHistory?: OrderUpdateMessage[];
  isReviewed?: boolean;
  reviewedAt?: string;
  reviewedBy?: string;
  adminNotes?: string;
}
