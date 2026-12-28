export type UserRole = 'visitor' | 'customer' | 'consultant' | 'admin' | 'owner';

export type StoreLine = 'skincare' | 'makeup';

export type SkincareCategory =
  | 'Facial Cleanser'
  | 'Toner'
  | 'Serum'
  | 'Moisturizer'
  | 'Sunscreen'
  | 'Exfoliator'
  | 'Face Mask'
  | 'Eye Cream'
  | 'Make Up Remover'
  | 'Acne Spot Treatment';

export type MakeupGroup = 'Face' | 'Eyes' | 'Lips';

export type SkinType = 'Oily' | 'Dry' | 'Combination' | 'Normal' | 'Sensitive';

export type SkinConcern =
  | 'Kulit Berminyak'
  | 'Kulit Kering'
  | 'Kulit Kombinasi'
  | 'Kulit Sensitif'
  | 'Rentan Berjerawat'
  | 'Kusam'
  | 'Warna Tidak Merata'
  | 'Dehidrasi'
  | 'Tanda Penuaan';

export type Undertone = 'Cool' | 'Warm' | 'Neutral';
export type SkinTone = 'Fair' | 'Light' | 'Medium' | 'Tan' | 'Deep';
export type MakeupFinish = 'Matte' | 'Natural' | 'Dewy';

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  shadeCode?: string;
  swatchHex?: string;
  undertone?: Undertone;
  skinTones?: SkinTone[];
  finish?: MakeupFinish;
  price: number;
  compareAtPrice?: number;
  cogs: number; // HPP — Owner restricted
  stockAvailable: number;
  stockReserved: number;
  active: boolean;
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  storeLine: StoreLine;
  category: string;
  makeupGroup?: MakeupGroup;
  sizeLabel: string;
  weightGrams: number;
  shortDesc: string;
  description: string;
  benefits: string[];
  keyIngredients: string[];
  fullInci: string;
  howToUse: string;
  frequency: string;
  warnings: string;
  pao: string;
  bpomCode: string;
  skinTypes: SkinType[];
  skinConcerns: SkinConcern[];
  rating: number;
  reviewCount: number;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  published: boolean;
  images: string[];
  variants: ProductVariant[];
  relatedIds: string[];
}

export type BundleCategory =
  | 'Skincare Routine'
  | 'Daily Beauty'
  | 'Makeup Essentials'
  | 'Special Edition';

export type BundleLine = 'skincare' | 'makeup';

export interface SkincareSet {
  id: string;
  name: string;
  bundleLine?: BundleLine;
  bundleCategory?: BundleCategory;
  targetNeed?: string;
  editionBadge?: string;
  subtitle: string;
  description: string;
  skinTypes: SkinType[];
  productIds: string[];
  normalPrice: number;
  bundlePrice: number;
  savePercent: number;
  stock: number;
  image: string;
  usageGuide: string;
  active: boolean;
}

export type SwatchSkinTone = 'Fair' | 'Light' | 'Light Medium' | 'Medium' | 'Tan' | 'Deep';

export type SwatchProductType =
  | 'Lipstick'
  | 'Lip Tint'
  | 'Lip Cream'
  | 'Lip Gloss'
  | 'Foundation'
  | 'Cushion'
  | 'Concealer'
  | 'Blush'
  | 'Eyeshadow'
  | 'Highlighter'
  | 'Contour';

export interface SwatchGalleryItem {
  id: string;
  productId: string;
  productName: string;
  productType?: SwatchProductType;
  category: string;
  skinToneGroup?: SwatchSkinTone;
  toneLabel: string;
  shades: string;
  undertone: string;
  colorDesc: string;
  image: string;
  swatchDots: { name: string; hex: string }[];
}

export interface MakeupLook {
  id: string;
  category:
    | 'Natural Makeup'
    | 'Korean Makeup'
    | 'Soft Glam'
    | 'Daily Makeup'
    | 'Office Makeup'
    | 'Bold Makeup'
    | 'Party Makeup'
    | 'Romantic Makeup';
  title: string;
  description: string;
  skinToneNote: string;
  image: string;
  productIds: string[];
  shadesUsed: { productId: string; shadeLabel: string; step: string }[];
  tips: string[];
}

export interface BeautyProfile {
  consentGiven: boolean;
  shareWithConsultant: boolean;
  personalizationEnabled: boolean;
  skinType?: SkinType;
  skinConcerns: SkinConcern[];
  skinTone?: SkinTone;
  undertone?: Undertone;
  preferredShade?: string;
  notes?: string;
  updatedAt: string;
}

export interface RoutineStep {
  id: string;
  period: 'AM' | 'PM';
  stepType: string;
  productId: string;
  note?: string;
  optional?: boolean;
  scheduleTag?: string;
}

export interface BeautyJournalEntry {
  id: string;
  date: string;
  dayLabel: string;
  amDone: boolean;
  pmDone: boolean;
  productsUsed: string[];
  note: string;
  hasPrivatePhoto: boolean;
  photoConsent: boolean;
}

export type ConsultantAvatarKey =
  | 'nadia'
  | 'alya'
  | 'salsabila'
  | 'intan'
  | 'claire'
  | 'zahra'
  | 'rahma'
  | 'farah'
  | 'meilani'
  | 'tari';

export interface BeautyConsultant {
  id: string;
  avatarKey: ConsultantAvatarKey;
  name: string;
  roleTitle: string;
  specialization: string;
  topicTags: string[];
  certification: string;
  issuer: string;
  certYear: string;
  certVerified: boolean;
  experienceYears: number;
  languages: string[];
  schedule: string;
  status: 'online' | 'busy' | 'offline';
  bio: string;
  rating: number;
  sessionsMonth: number;
  avgResponseSec: number;
  avgResolutionMin: number;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'consultant' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  productCardId?: string;
  variantId?: string;
}

export interface ConsultationSession {
  id: string;
  customerName: string;
  customerTier: 'Visitor' | 'Bronze' | 'Silver' | 'Gold';
  consultantId: string;
  topic: 'Skincare' | 'Make Up & Shade' | 'Skincare Routine' | 'Info Produk' | 'Lainnya';
  status: 'queued' | 'active' | 'ended';
  waitMinutes: number;
  beautyProfileShared: boolean;
  previousSummary: string;
  internalNotes: string;
  outcomeCategory?: string;
  rating?: number;
  messages: ChatMessage[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type OrderStatus =
  | 'Pending Payment'
  | 'Payment Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Ready for Pickup'
  | 'Shipped'
  | 'In Transit'
  | 'Delivered'
  | 'Completed'
  | 'Cancelled'
  | 'Return Requested'
  | 'Returned'
  | 'Refund Processing'
  | 'Refunded';

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  actor: string;
  note: string;
}

export interface BatchAllocationRecord {
  batchId: string;
  batchNumber: string;
  sku: string;
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  receivedDate: string;
  expiryDate: string;
  qty: number;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  cityProvince: string;
  items: {
    productId: string;
    variantId: string;
    sku: string;
    productName: string;
    variantLabel: string;
    qty: number;
    unitPrice: number;
    unitCogs: number;
  }[];
  subtotal: number;
  voucherCode?: string;
  discountAmount: number;
  rewardDiscount: number;
  shippingCost: number;
  totalAmount: number;
  paymentMethod: 'QRIS' | 'Virtual Account' | 'E-Wallet' | 'Kartu Debit/Kredit';
  paymentStatus: 'Pending' | 'Paid' | 'Expired' | 'Failed' | 'Refunded';
  paymentRef?: string;
  courier: string;
  serviceName: string;
  etaText: string;
  awb?: string;
  overloadAffected: boolean;
  status: OrderStatus;
  packingNote?: string;
  batchUsed?: string;
  batchAllocations?: BatchAllocationRecord[];
  bundleIds?: string[];
  idempotencyKey?: string;
  returnReason?: string;
  returnInspectionStatus?: 'none' | 'pending_inspection' | 'approved_restocked' | 'quarantined_unusable';
  timeline: OrderTimelineEvent[];
}

export type FefoBatchStatus =
  | 'Aman'
  | 'Mendekati Kedaluwarsa'
  | 'Segera Kedaluwarsa'
  | 'Kedaluwarsa'
  | 'Karantina'
  | 'Stok Menipis';

export interface FefoConfig {
  nearExpiryDays: number;
  urgentExpiryDays: number;
  lowStockThreshold: number;
}

export interface InventoryBatch {
  id: string;
  batchNumber: string;
  sku: string;
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  manufactureDate: string;
  receivedDate?: string;
  expiryDate: string;
  qtyInitial?: number;
  qtyAvailable: number;
  qtyReserved: number;
  qtyDamaged: number;
  qtyQuarantine: number;
  unitCost?: number;
  reorderThreshold: number;
  supplierRef: string;
  blockedForSale: boolean;
}

export interface StockMovement {
  id: string;
  timestamp: string;
  batchNumber: string;
  sku: string;
  productName?: string;
  receivedDate?: string;
  expiryDate?: string;
  type:
    | 'IN'
    | 'OUT_FEFO'
    | 'RETURN_CANCEL'
    | 'RETURN_INSPECT'
    | 'RETURN_RESTOCK'
    | 'ADJUSTMENT'
    | 'QUARANTINE'
    | 'EXPIRED_BLOCK'
    | 'OPNAME';
  qtyDelta: number;
  remainingBatchQty?: number;
  orderId?: string;
  actor: string;
  reason: string;
}

export interface OverloadConfig {
  active: boolean;
  startDate: string;
  endDate: string;
  affectedRegions: string[];
  disabledServices: string[];
  extraDays: number;
  maxRegularDays: number;
  bannerMessage: string;
}

export interface Voucher {
  id: string;
  code: string;
  title: string;
  type: 'nominal' | 'percent' | 'free_shipping' | 'bundle' | 'bogo';
  value: number;
  maxDiscount?: number;
  minPurchase: number;
  eligibleTier: 'All' | 'Bronze' | 'Silver' | 'Gold';
  quotaTotal: number;
  quotaUsed: number;
  startDate: string;
  endDate: string;
  active: boolean;
  description: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  customerName: string;
  variantLabel: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
  ranumReply?: string;
  moderatedStatus: 'published' | 'flagged' | 'archived';
  moderationReason?: string;
}

export interface ProductQuestion {
  id: string;
  productId: string;
  customerName: string;
  question: string;
  answer?: string;
  answeredBy?: string;
  createdAt: string;
}

export interface LoyaltyTransaction {
  id: string;
  date: string;
  type: 'EARN' | 'REDEEM' | 'TIER_UPGRADE' | 'REFUND_ADJUST' | 'BONUS';
  description: string;
  pointsDelta: number;
  referenceId?: string;
}

export interface RewardItem {
  id: string;
  pointsCost: number;
  title: string;
  subtitle: string;
  discountValue: number;
  minPurchase: number;
  type: 'voucher' | 'free_shipping' | 'product_reward';
  quotaRemaining: number;
}

export interface MembershipConfig {
  silverThreshold: number;
  goldThreshold: number;
  earnPerRp: number;
  bronzeMultiplier: number;
  silverMultiplier: number;
  goldMultiplier: number;
}

export interface CmsBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  status: 'published' | 'draft';
  updatedAt: string;
  updatedBy: string;
}

export interface BeautyArticle {
  id: string;
  slug: string;
  title: string;
  category:
    | 'Skin Care Education'
    | 'Skincare Routine'
    | 'Sun Protection'
    | 'Skincare Tips'
    | 'Makeup Guide'
    | 'Makeup Tutorial'
    | 'Beauty Tips'
    | 'Skincare Guide'
    | 'Make Up Tips'
    | 'Ingredients';
  coverImage: string;
  readMinutes: number;
  excerpt: string;
  content: string;
  sections: { heading: string; body: string }[];
  tips: string[];
  relatedProductIds: string[];
  relatedSlugs: string[];
  status: 'published' | 'draft';
  publishedAt: string;
}

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Owner' | 'Admin Operasional' | 'Admin Gudang/FEFO' | 'Beauty Consultant';
  permissions: {
    products: boolean;
    inventory: boolean;
    orders: boolean;
    financials: boolean;
    rbacAndAudit: boolean;
  };
  twoFactorEnabled: boolean;
  active: boolean;
  lastLogin: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  module: string;
  action: string;
  detail: string;
}

export interface AppNotification {
  id: string;
  category: 'transaction' | 'consultation' | 'loyalty' | 'promo';
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
}

export interface NotificationPrefs {
  transaction: boolean; // mandatory true
  consultation: boolean;
  loyalty: boolean;
  promo: boolean;
  pushEnabled: boolean;
}
