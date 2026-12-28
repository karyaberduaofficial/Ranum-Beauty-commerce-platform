import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_ARTICLES,
  SEED_AUDIT_LOGS,
  SEED_BANNERS,
  SEED_BATCHES,
  SEED_BEAUTY_PROFILE,
  SEED_CONSULTANTS,
  SEED_CONSULTATIONS,
  SEED_JOURNAL,
  SEED_LOYALTY_LEDGER,
  SEED_MAKEUP_LOOKS,
  SEED_MEMBERSHIP_CONFIG,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_OVERLOAD,
  SEED_PRODUCTS,
  SEED_QUESTIONS,
  SEED_REVIEWS,
  SEED_REWARDS,
  SEED_ROUTINE,
  SEED_SKINCARE_SETS,
  SEED_STAFF,
  SEED_STOCK_MOVEMENTS,
  SEED_VOUCHERS,
} from '../data/seedData';
import type {
  AppNotification,
  AuditLogEntry,
  BeautyArticle,
  BeautyConsultant,
  BeautyJournalEntry,
  BeautyProfile,
  CartItem,
  ChatMessage,
  CmsBanner,
  ConsultationSession,
  FefoConfig,
  InventoryBatch,
  LoyaltyTransaction,
  MakeupLook,
  MembershipConfig,
  NotificationPrefs,
  Order,
  OrderStatus,
  OverloadConfig,
  Product,
  ProductQuestion,
  ProductReview,
  RewardItem,
  RoutineStep,
  SkincareSet,
  StaffAccount,
  StockMovement,
  UserRole,
  Voucher,
} from '../types';
import { formatDateID, nowTimestampID } from '../utils/format';
import {
  allocateStockFEFO,
  cancelOrderRestoreFEFO,
  compareBatchesFEFO,
  DEFAULT_FEFO_CONFIG,
  ensureCompleteFefoBatches,
  inspectReturnedOrderFEFO,
  syncCatalogFromBatches,
  validateNewBatch,
  type NewBatchValidationInput,
} from '../utils/fefoEngine';

export interface CustomerAddress {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  address: string;
  cityProvince: string;
  postalCode: string;
  isPrimary: boolean;
}

export interface RedeemedVoucher {
  id: string;
  code: string;
  title: string;
  discountValue: number;
  minPurchase: number;
  used: boolean;
  expiresAt: string;
}

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warn';
  text: string;
}

interface RanumContextValue {
  // Navigation & Role
  route: string;
  navigate: (path: string) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentUserLabel: string;

  // PWA Network & Install State
  isOnline: boolean;
  installPromptAvailable: boolean;
  triggerInstallPrompt: () => Promise<void>;
  dismissedInstallBanner: boolean;
  setDismissedInstallBanner: (v: boolean) => void;

  // Catalog & Discovery
  products: Product[];
  skincareSets: SkincareSet[];
  makeupLooks: MakeupLook[];
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  reviews: ProductReview[];
  questions: ProductQuestion[];
  addVerifiedReview: (productId: string, variantLabel: string, rating: number, comment: string) => void;
  replyReview: (reviewId: string, replyText: string) => void;
  moderateReview: (reviewId: string, status: 'published' | 'flagged' | 'archived', reason: string) => void;
  addProductQuestion: (productId: string, question: string) => void;

  // Beauty Profile, Routine & Journal
  beautyProfile: BeautyProfile;
  updateBeautyProfile: (patch: Partial<BeautyProfile>) => void;
  routineSteps: RoutineStep[];
  setRoutineSteps: React.Dispatch<React.SetStateAction<RoutineStep[]>>;
  journalEntries: BeautyJournalEntry[];
  addJournalEntry: (entry: Omit<BeautyJournalEntry, 'id'>) => void;
  clearJournalEntries: () => void;

  // Consultation & Real-Time Chat
  consultants: BeautyConsultant[];
  setConsultantStatus: (consultantId: string, status: 'online' | 'busy' | 'offline') => void;
  consultations: ConsultationSession[];
  activeCustomerChatId: string;
  setActiveCustomerChatId: (id: string) => void;
  startConsultation: (consultantId: string, topic: ConsultationSession['topic']) => string;
  sendChatMessage: (
    sessionId: string,
    sender: 'customer' | 'consultant',
    text: string,
    productCard?: { productId: string; variantId?: string }
  ) => void;
  acceptQueuedChat: (sessionId: string, consultantId: string) => void;
  handoverChat: (sessionId: string, targetConsultantId: string) => void;
  updateInternalNote: (sessionId: string, note: string) => void;
  endConsultation: (sessionId: string, outcome?: string, rating?: number) => void;
  toggleSessionBeautyProfileShare: (sessionId: string) => void;

  // Cart, Checkout, Orders, Shipping Overload
  cart: CartItem[];
  addToCart: (productId: string, variantId: string, qty?: number) => void;
  addBundleToCart: (bundleId: string) => boolean;
  updateCartQty: (productId: string, variantId: string, qty: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  addresses: CustomerAddress[];
  addAddress: (addr: Omit<CustomerAddress, 'id'>) => void;
  overloadConfig: OverloadConfig;
  updateOverloadConfig: (cfg: OverloadConfig) => void;
  vouchers: Voucher[];
  addVoucher: (v: Omit<Voucher, 'id' | 'quotaUsed'>) => void;
  toggleVoucherActive: (id: string) => void;
  validateVoucher: (code: string, subtotal: number) => { valid: boolean; discount: number; reason: string; voucher?: Voucher };
  orders: Order[];
  placeOrder: (params: {
    addressId: string;
    courier: string;
    serviceName: string;
    etaText: string;
    shippingCost: number;
    paymentMethod: Order['paymentMethod'];
    voucherCode?: string;
    discountAmount: number;
    rewardVoucherId?: string;
    rewardDiscount: number;
    idempotencyKey?: string;
  }) => Order | null;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus, note: string, generateAwb?: boolean) => void;
  cancelOrderFEFO: (orderId: string, reason: string) => void;
  requestOrderReturn: (orderId: string, reason: string) => void;
  inspectReturnOrderFEFO: (orderId: string, sellableApproved: boolean, note: string) => void;

  // Membership & Loyalty Points Ledger
  membershipConfig: MembershipConfig;
  updateMembershipConfig: (cfg: MembershipConfig) => void;
  eligibleSpend12Mo: number;
  currentTier: 'Bronze' | 'Silver' | 'Gold';
  pointsBalance: number;
  loyaltyLedger: LoyaltyTransaction[];
  rewardsCatalog: RewardItem[];
  redeemedVouchers: RedeemedVoucher[];
  redeemReward: (rewardId: string) => boolean;

  // Admin Product & FEFO Inventory
  updateProductVariantStock: (
    productId: string,
    variantId: string,
    newPrice: number,
    active: boolean,
    newStock?: number,
    newImage?: string
  ) => void;
  toggleProductPublish: (productId: string) => void;
  updateBundle: (
    bundleId: string,
    patch: Partial<Pick<SkincareSet, 'name' | 'bundlePrice' | 'normalPrice' | 'stock' | 'image' | 'active' | 'subtitle'>>
  ) => void;
  batches: InventoryBatch[];
  stockMovements: StockMovement[];
  fefoConfig: FefoConfig;
  updateFefoConfig: (cfg: FefoConfig) => void;
  receiveNewBatchFEFO: (input: NewBatchValidationInput) => { ok: boolean; error?: string };
  adjustBatchStock: (
    batchId: string,
    action: 'IN' | 'ADJUSTMENT' | 'QUARANTINE' | 'OPNAME',
    qtyDelta: number,
    reason: string
  ) => void;

  // CMS & Articles
  banners: CmsBanner[];
  articles: BeautyArticle[];
  publishBanner: (bannerId: string) => void;
  updateBannerText: (bannerId: string, title: string, subtitle: string) => void;
  toggleArticleStatus: (articleId: string) => void;

  // Owner RBAC & Audit Logs
  staffAccounts: StaffAccount[];
  addStaffAccount: (staff: Omit<StaffAccount, 'id' | 'lastLogin'>) => void;
  toggleStaffActive: (staffId: string) => void;
  auditLogs: AuditLogEntry[];
  appendAuditLog: (module: string, action: string, detail: string) => void;

  // Notifications & Toasts
  notifications: AppNotification[];
  notificationPrefs: NotificationPrefs;
  updateNotificationPrefs: (patch: Partial<NotificationPrefs>) => void;
  markAllNotificationsRead: () => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], text: string) => void;
}

const RanumContext = createContext<RanumContextValue | null>(null);

const INITIAL_ADDRESSES: CustomerAddress[] = [
  {
    id: 'addr-1',
    label: 'Rumah Utama',
    recipient: 'Sari Wulandari',
    phone: '0812-8840-8821',
    address: 'Jl. Kemang Raya No. 42, Mampang Prapatan',
    cityProvince: 'DKI Jakarta',
    postalCode: '12730',
    isPrimary: true,
  },
  {
    id: 'addr-2',
    label: 'Kantor SCBD',
    recipient: 'Sari Wulandari',
    phone: '0812-8840-8821',
    address: 'Treasury Tower Lt. 18, District 8 SCBD',
    cityProvince: 'DKI Jakarta',
    postalCode: '12190',
    isPrimary: false,
  },
];

const INITIAL_CART: CartItem[] = [
  { productId: 'mk-cushion', variantId: 'var-csh-w03', quantity: 1 },
  { productId: 'sk-ceramide', variantId: 'var-srm-30', quantity: 1 },
];

const INITIAL_REDEEMED: RedeemedVoucher[] = [
  {
    id: 'rv-1',
    code: 'VCR-9921',
    title: 'Voucher Belanja Rp15.000 (250 Poin)',
    discountValue: 15000,
    minPurchase: 120000,
    used: false,
    expiresAt: '12 Jan 2027',
  },
];

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const RanumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [role, setRoleState] = useState<UserRole>(() => loadLS<UserRole>('ranum_role', 'customer'));
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [dismissedInstallBanner, setDismissedInstallBanner] = useState<boolean>(false);

  const [batches, setBatches] = useState<InventoryBatch[]>(() => {
    const saved = loadLS<InventoryBatch[] | null>('ranum_batches_v2', null);
    if (saved && saved.length >= 20) return [...saved].sort(compareBatchesFEFO);
    return ensureCompleteFefoBatches(SEED_PRODUCTS, SEED_BATCHES);
  });
  const [fefoConfig, setFefoConfig] = useState<FefoConfig>(() =>
    loadLS('ranum_fefo_cfg_v1', DEFAULT_FEFO_CONFIG)
  );
  const [processedOrderKeys] = useState<Set<string>>(() => new Set());

  const [products, setProducts] = useState<Product[]>(() => {
    const base = loadLS('ranum_products_v4', SEED_PRODUCTS);
    return syncCatalogFromBatches(base, ensureCompleteFefoBatches(base, SEED_BATCHES), SEED_SKINCARE_SETS).products;
  });
  const [skincareSets, setSkincareSets] = useState<SkincareSet[]>(() => {
    const base = loadLS('ranum_bundles_v5', SEED_SKINCARE_SETS);
    return syncCatalogFromBatches(SEED_PRODUCTS, ensureCompleteFefoBatches(SEED_PRODUCTS, SEED_BATCHES), base).bundles;
  });
  const [makeupLooks] = useState<MakeupLook[]>(SEED_MAKEUP_LOOKS);
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadLS('ranum_wishlist_v1', ['mk-cushion', 'sk-ceramide', 'mk-lipcream'])
  );
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Ceramide Serum',
    'W03 Honey Beige',
    'Sunscreen SPF 50',
    'Kulit Sensitif',
  ]);
  const [reviews, setReviews] = useState<ProductReview[]>(() => loadLS('ranum_reviews_v1', SEED_REVIEWS));
  const [questions, setQuestions] = useState<ProductQuestion[]>(SEED_QUESTIONS);

  const [beautyProfile, setBeautyProfile] = useState<BeautyProfile>(() =>
    loadLS('ranum_beauty_profile_v1', SEED_BEAUTY_PROFILE)
  );
  const [routineSteps, setRoutineSteps] = useState<RoutineStep[]>(() => loadLS('ranum_routine_v1', SEED_ROUTINE));
  const [journalEntries, setJournalEntries] = useState<BeautyJournalEntry[]>(() =>
    loadLS('ranum_journal_v1', SEED_JOURNAL)
  );

  const [consultants, setConsultants] = useState<BeautyConsultant[]>(SEED_CONSULTANTS);
  const [consultations, setConsultations] = useState<ConsultationSession[]>(() =>
    loadLS('ranum_consultations_v1', SEED_CONSULTATIONS)
  );
  const [activeCustomerChatId, setActiveCustomerChatId] = useState<string>('chat-01');

  const [cart, setCart] = useState<CartItem[]>(() => loadLS('ranum_cart_v1', INITIAL_CART));
  const [addresses, setAddresses] = useState<CustomerAddress[]>(INITIAL_ADDRESSES);
  const [overloadConfig, setOverloadConfig] = useState<OverloadConfig>(() =>
    loadLS('ranum_overload_v1', SEED_OVERLOAD)
  );
  const [vouchers, setVouchers] = useState<Voucher[]>(() => loadLS('ranum_vouchers_v1', SEED_VOUCHERS));
  const [orders, setOrders] = useState<Order[]>(() => loadLS('ranum_orders_v1', SEED_ORDERS));

  const [membershipConfig, setMembershipConfig] = useState<MembershipConfig>(SEED_MEMBERSHIP_CONFIG);
  const [eligibleSpend12Mo, setEligibleSpend12Mo] = useState<number>(2150000);
  const [loyaltyLedger, setLoyaltyLedger] = useState<LoyaltyTransaction[]>(() =>
    loadLS('ranum_ledger_v1', SEED_LOYALTY_LEDGER)
  );
  const [rewardsCatalog, setRewardsCatalog] = useState<RewardItem[]>(SEED_REWARDS);
  const [redeemedVouchers, setRedeemedVouchers] = useState<RedeemedVoucher[]>(() =>
    loadLS('ranum_redeemed_v1', INITIAL_REDEEMED)
  );

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() =>
    loadLS('ranum_movements_v2', SEED_STOCK_MOVEMENTS)
  );
  const [banners, setBanners] = useState<CmsBanner[]>(() => loadLS('ranum_banners_v1', SEED_BANNERS));
  const [articles, setArticles] = useState<BeautyArticle[]>(SEED_ARTICLES);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(SEED_STAFF);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => loadLS('ranum_audit_v1', SEED_AUDIT_LOGS));

  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>({
    transaction: true,
    consultation: true,
    loyalty: true,
    promo: false,
    pushEnabled: true,
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isOnline = browserOnline;

  const pushToast = (type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  // Persist key slices to localStorage safely
  useEffect(() => {
    try {
      localStorage.setItem('ranum_products_v4', JSON.stringify(products));
      localStorage.setItem('ranum_bundles_v5', JSON.stringify(skincareSets));
      localStorage.setItem('ranum_role', JSON.stringify(role));
      localStorage.setItem('ranum_cart_v1', JSON.stringify(cart));
      localStorage.setItem('ranum_wishlist_v1', JSON.stringify(wishlist));
      localStorage.setItem('ranum_overload_v1', JSON.stringify(overloadConfig));
      localStorage.setItem('ranum_orders_v1', JSON.stringify(orders));
      localStorage.setItem('ranum_ledger_v1', JSON.stringify(loyaltyLedger));
      localStorage.setItem('ranum_redeemed_v1', JSON.stringify(redeemedVouchers));
      localStorage.setItem('ranum_consultations_v1', JSON.stringify(consultations));
      localStorage.setItem('ranum_batches_v2', JSON.stringify(batches));
      localStorage.setItem('ranum_movements_v2', JSON.stringify(stockMovements));
      localStorage.setItem('ranum_fefo_cfg_v1', JSON.stringify(fefoConfig));
      localStorage.setItem('ranum_banners_v1', JSON.stringify(banners));
      localStorage.setItem('ranum_audit_v1', JSON.stringify(auditLogs));
      localStorage.setItem('ranum_beauty_profile_v1', JSON.stringify(beautyProfile));
    } catch {
      // Ignore quota issues in private browsing
    }
  }, [
    products,
    skincareSets,
    role,
    cart,
    wishlist,
    overloadConfig,
    orders,
    loyaltyLedger,
    redeemedVouchers,
    consultations,
    batches,
    stockMovements,
    fefoConfig,
    banners,
    auditLogs,
    beautyProfile,
  ]);

  // Browser history & online/offline + PWA install listeners
  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname || '/');
    const onOnline = () => {
      setBrowserOnline(true);
      pushToast('success', 'Koneksi internet pulih. Data keranjang & chat tersinkron.');
    };
    const onOffline = () => {
      setBrowserOnline(false);
      pushToast('warn', 'Anda sedang offline. Konten tersimpan tetap dapat diakses.');
    };
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('popstate', onPop);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const navigate = (path: string) => {
    if (path !== route) {
      window.history.pushState({}, '', path);
      setRoute(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentUserLabel = useMemo(() => {
    switch (role) {
      case 'visitor':
        return 'Pengunjung';
      case 'customer':
        return 'Sari Wulandari';
      case 'consultant':
        return 'Alya Maharani';
      case 'admin':
        return 'Rina Kusuma';
      case 'owner':
        return 'Dina Pratama';
    }
  }, [role]);

  const setRole = (nextRole: UserRole) => {
    setRoleState(nextRole);
    pushToast(
      'info',
      `Mode akses beralih ke ${
        nextRole === 'visitor'
          ? 'Public Visitor'
          : nextRole === 'customer'
            ? 'Customer (Sari Wulandari)'
            : nextRole === 'consultant'
              ? 'Beauty Consultant (Alya Maharani)'
              : nextRole === 'admin'
                ? 'Admin Operasional (Rina Kusuma)'
                : 'Owner Management (Dina Pratama)'
      }`
    );
    if (nextRole === 'consultant') navigate('/consultant-workspace');
    else if (nextRole === 'admin') navigate('/admin');
    else if (nextRole === 'owner') navigate('/owner');
    else if (route === '/admin' || route === '/owner' || route === '/consultant-workspace') navigate('/');
  };

  const triggerInstallPrompt = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setDismissedInstallBanner(true);
      pushToast('success', 'Aplikasi RANUM PWA siap dipasang ke layar utama.');
    } else {
      pushToast('info', 'Untuk memasang RANUM PWA, pilih menu browser → "Install App" atau "Add to Home Screen".');
    }
  };

  const appendAuditLog = (module: string, action: string, detail: string) => {
    const roleLabel =
      role === 'owner'
        ? 'Owner'
        : role === 'admin'
          ? 'Admin Operasional'
          : role === 'consultant'
            ? 'Beauty Consultant'
            : 'Customer';
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: nowTimestampID(),
      actor: currentUserLabel,
      role: roleLabel,
      module,
      action,
      detail,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const currentTier: 'Bronze' | 'Silver' | 'Gold' = useMemo(() => {
    if (eligibleSpend12Mo >= membershipConfig.goldThreshold) return 'Gold';
    if (eligibleSpend12Mo >= membershipConfig.silverThreshold) return 'Silver';
    return 'Bronze';
  }, [eligibleSpend12Mo, membershipConfig]);

  const pointsBalance = useMemo(
    () => Math.max(0, loyaltyLedger.reduce((acc, item) => acc + item.pointsDelta, 0)),
    [loyaltyLedger]
  );

  // Actions
  const toggleWishlist = (productId: string) => {
    if (role === 'visitor') {
      pushToast('warn', 'Silakan masuk sebagai Customer untuk menyimpan Wishlist.');
      return;
    }
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      pushToast('info', exists ? 'Produk dihapus dari Wishlist.' : 'Produk ditambahkan ke Wishlist.');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const addRecentSearch = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [trimmed, ...prev.filter((x) => x.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6));
  };

  const addVerifiedReview = (productId: string, variantLabel: string, rating: number, comment: string) => {
    const rev: ProductReview = {
      id: `rev-${Date.now()}`,
      productId,
      customerName: currentUserLabel,
      variantLabel,
      rating,
      comment,
      createdAt: formatDateID(new Date().toISOString()),
      verifiedPurchase: true,
      moderatedStatus: 'published',
    };
    setReviews((prev) => [rev, ...prev]);
    pushToast('success', 'Ulasan terverifikasi berhasil diterbitkan.');
  };

  const replyReview = (reviewId: string, replyText: string) => {
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, ranumReply: replyText } : r)));
    appendAuditLog('Reviews', 'OFFICIAL_REPLY', `Balasan resmi RANUM ditambahkan pada ulasan ${reviewId}`);
    pushToast('success', 'Balasan resmi RANUM tersimpan.');
  };

  const moderateReview = (reviewId: string, status: 'published' | 'flagged' | 'archived', reason: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, moderatedStatus: status, moderationReason: reason } : r))
    );
    appendAuditLog('Reviews', 'MODERATE_REVIEW', `Status ulasan ${reviewId} → ${status} (Alasan: ${reason})`);
    pushToast('info', `Moderasi ulasan tercatat (${status}). Isi asli ulasan customer tetap terjaga.`);
  };

  const addProductQuestion = (productId: string, question: string) => {
    setQuestions((prev) => [
      {
        id: `qa-${Date.now()}`,
        productId,
        customerName: currentUserLabel,
        question,
        createdAt: formatDateID(new Date().toISOString()),
      },
      ...prev,
    ]);
    pushToast('success', 'Pertanyaan Anda terkirim dan akan dijawab oleh tim RANUM.');
  };

  const updateBeautyProfile = (patch: Partial<BeautyProfile>) => {
    setBeautyProfile((prev) => ({
      ...prev,
      ...patch,
      updatedAt: formatDateID(new Date().toISOString()),
    }));
    pushToast('success', 'Beauty Profile berhasil diperbarui.');
  };

  const addJournalEntry = (entry: Omit<BeautyJournalEntry, 'id'>) => {
    setJournalEntries((prev) => [{ ...entry, id: `jr-${Date.now()}` }, ...prev]);
    pushToast('success', 'Catatan Beauty Journal berhasil disimpan.');
  };

  const clearJournalEntries = () => {
    setJournalEntries([]);
    pushToast('info', 'Seluruh catatan & foto pribadi Beauty Journal telah dihapus permanen.');
  };

  const setConsultantStatus = (consultantId: string, status: 'online' | 'busy' | 'offline') => {
    setConsultants((prev) => prev.map((c) => (c.id === consultantId ? { ...c, status } : c)));
    pushToast('info', `Status ketersediaan diperbarui menjadi ${status.toUpperCase()}.`);
  };

  const startConsultation = (consultantId: string, topic: ConsultationSession['topic']) => {
    const existing = consultations.find((s) => s.consultantId === consultantId && s.status !== 'ended' && s.customerName === 'Sari Wulandari');
    if (existing) {
      setActiveCustomerChatId(existing.id);
      return existing.id;
    }
    const cons = consultants.find((c) => c.id === consultantId);
    const id = `chat-${Date.now()}`;
    const newSession: ConsultationSession = {
      id,
      customerName: role === 'visitor' ? 'Pengunjung (Verifikasi Diperlukan)' : 'Sari Wulandari',
      customerTier: role === 'visitor' ? 'Visitor' : currentTier,
      consultantId,
      topic,
      status: cons?.status === 'online' ? 'active' : 'queued',
      waitMinutes: cons?.status === 'online' ? 0 : 3,
      beautyProfileShared: beautyProfile.shareWithConsultant,
      previousSummary: 'Riwayat pesanan & Beauty Profile tersedia sesuai izin.',
      internalNotes: '',
      messages: [
        {
          id: `sys-${Date.now()}`,
          sender: 'system',
          senderName: 'RANUM',
          text:
            cons?.status === 'online'
              ? `Terhubung real-time dengan ${cons.name}. Konsultasi bersifat edukasi produk, bukan diagnosis medis.`
              : `Anda masuk antrean konsultasi dengan ${cons?.name}. Estimasi tunggu ~3 menit.`,
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
          status: 'read',
        },
      ],
    };
    setConsultations((prev) => [newSession, ...prev]);
    setActiveCustomerChatId(id);
    return id;
  };

  const sendChatMessage = (
    sessionId: string,
    sender: 'customer' | 'consultant',
    text: string,
    productCard?: { productId: string; variantId?: string }
  ) => {
    if (!isOnline) {
      pushToast('warn', 'Koneksi terputus. Pesan akan dikirim otomatis saat online kembali.');
      return;
    }
    const ts = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const session = consultations.find((s) => s.id === sessionId);
    const cons = consultants.find((c) => c.id === session?.consultantId);
    const msg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender,
      senderName: sender === 'customer' ? session?.customerName ?? 'Sari Wulandari' : cons?.name ?? 'Beauty Consultant',
      text,
      timestamp: ts,
      status: 'delivered',
      productCardId: productCard?.productId,
      variantId: productCard?.variantId,
    };
    setConsultations((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: 'active', messages: [...s.messages, msg] } : s))
    );

    // Contextual non-medical guard auto-reply when customer chats from storefront
    if (sender === 'customer' && role !== 'consultant') {
      const lower = text.toLowerCase();
      setTimeout(() => {
        let replyText =
          'Terima kasih atas pertanyaannya Kak! Aku cek informasi produk & kecocokannya terlebih dahulu agar rekomendasinya akurat sesuai kebutuhan kulit Kakak ya.';
        let recCard: { productId: string; variantId?: string } | undefined;

        if (lower.includes('iritasi') || lower.includes('bengkak') || lower.includes('gatal parah') || lower.includes('dokter') || lower.includes('obat')) {
          replyText =
            'Kak, bila mengalami iritasi berat, perih berkepanjangan, atau reaksi yang mengkhawatirkan, mohon hentikan dulu pemakaian produk dan segera konsultasikan langsung dengan dokter kulit atau tenaga kesehatan ya. Layanan konsultasi RANUM tidak menggantikan diagnosis medis.';
        } else if (lower.includes('shade') || lower.includes('cushion') || lower.includes('sawo') || lower.includes('undertone')) {
          replyText =
            'Untuk rona kulit medium hingga sawo matang dengan warm undertone, W03 Honey Beige atau N04 Sand biasanya paling menyatu alami. Perlu diingat tampilan warna bisa sedikit berbeda karena pencahayaan dan layar perangkat ya Kak.';
          recCard = { productId: 'mk-cushion', variantId: 'var-csh-w03' };
        } else if (lower.includes('sensitif') || lower.includes('kering') || lower.includes('barrier') || lower.includes('serum')) {
          replyText =
            'Untuk kulit sensitif atau terasa kering/dehidrasi, fokuskan rutinitas dasar yang lembut dengan Ceramide Barrier Serum bebas pewangi dan tetap akhiri dengan sunscreen di pagi hari. Sebaiknya lakukan patch test terlebih dahulu ya Kak.';
          recCard = { productId: 'sk-ceramide', variantId: 'var-srm-30' };
        } else if (lower.includes('sunscreen') || lower.includes('spf') || lower.includes('pagi')) {
          replyText =
            'Daily UV Fluid SPF 50+ PA++++ dirancang ringan tanpa whitecast dan nyaman dipakai sebelum make up. Aplikasikan 2 ruas jari sebagai langkah akhir rutinitas pagi ya Kak.';
          recCard = { productId: 'sk-sunscreen', variantId: 'var-sun-50' };
        } else if (lower.includes('exfoliator') || lower.includes('pha') || lower.includes('malam')) {
          replyText =
            'Mild PHA 3% Resurfacing Serum cukup dipakai 2× seminggu di malam hari (bukan setiap malam) dan hindari pemakaian bersamaan dengan retinoid di malam yang sama agar skin barrier tetap nyaman ya Kak.';
          recCard = { productId: 'sk-exfoliator', variantId: 'var-exf-30' };
        }

        const replyMsg: ChatMessage = {
          id: `msg-rep-${Date.now()}`,
          sender: 'consultant',
          senderName: cons?.name ?? 'Alya Maharani',
          text: replyText,
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
          status: 'read',
          productCardId: recCard?.productId,
          variantId: recCard?.variantId,
        };
        setConsultations((prev) =>
          prev.map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  messages: [
                    ...s.messages.map((m) => (m.id === msg.id ? { ...m, status: 'read' as const } : m)),
                    replyMsg,
                  ],
                }
              : s
          )
        );
      }, 650);
    }
  };

  const acceptQueuedChat = (sessionId: string, consultantId: string) => {
    setConsultations((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: 'active', consultantId, waitMinutes: 0 } : s))
    );
    pushToast('success', 'Percakapan diterima dari antrean.');
  };

  const handoverChat = (sessionId: string, targetConsultantId: string) => {
    const target = consultants.find((c) => c.id === targetConsultantId);
    setConsultations((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              consultantId: targetConsultantId,
              messages: [
                ...s.messages,
                {
                  id: `ho-${Date.now()}`,
                  sender: 'system',
                  senderName: 'RANUM',
                  text: `Percakapan diteruskan (handover) ke ${target?.name ?? 'Beauty Consultant lain'} beserta ringkasan konteks.`,
                  timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                  status: 'read',
                },
              ],
            }
          : s
      )
    );
    pushToast('info', `Handover berhasil ke ${target?.name}.`);
  };

  const updateInternalNote = (sessionId: string, note: string) => {
    setConsultations((prev) => prev.map((s) => (s.id === sessionId ? { ...s, internalNotes: note } : s)));
    pushToast('success', 'Catatan konsultasi internal tersimpan (tidak ditampilkan ke customer).');
  };

  const endConsultation = (sessionId: string, outcome?: string, rating?: number) => {
    setConsultations((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? { ...s, status: 'ended', outcomeCategory: outcome ?? s.outcomeCategory, rating: rating ?? s.rating }
          : s
      )
    );
    pushToast('success', rating ? `Terima kasih atas rating ${rating}★ untuk layanan konsultasi RANUM.` : 'Sesi konsultasi diakhiri & disimpan.');
  };

  const toggleSessionBeautyProfileShare = (sessionId: string) => {
    setConsultations((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, beautyProfileShared: !s.beautyProfileShared } : s))
    );
    setBeautyProfile((prev) => ({ ...prev, shareWithConsultant: !prev.shareWithConsultant }));
  };

  const addToCart = (productId: string, variantId: string, qty = 1) => {
    const prod = products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    if (!prod || !prod.published || !variant || !variant.active) {
      pushToast('error', 'Produk atau varian ini sedang tidak aktif.');
      return;
    }
    if (variant.stockAvailable < qty) {
      pushToast('error', `Stok tidak mencukupi (tersedia ${variant.stockAvailable} pcs).`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId && i.variantId === variantId);
      if (idx >= 0) {
        const nextQty = Math.min(variant.stockAvailable, prev[idx].quantity + qty);
        return prev.map((item, i) => (i === idx ? { ...item, quantity: nextQty } : item));
      }
      return [...prev, { productId, variantId, quantity: qty }];
    });
    pushToast(
      'success',
      isOnline
        ? `${prod.name} (${variant.label}) ditambahkan ke keranjang.`
        : `${prod.name} disimpan di keranjang lokal (tertunda hingga online).`
    );
  };

  const addBundleToCart = (bundleId: string): boolean => {
    const bundle = skincareSets.find((b) => b.id === bundleId && b.active);
    if (!bundle) {
      pushToast('error', 'Paket bundle sedang tidak aktif.');
      return false;
    }
    // Validate FEFO availability of EVERY component product before adding
    const components: { productId: string; variantId: string; stockAvailable: number; name: string }[] = [];
    for (const pid of bundle.productIds) {
      const prod = products.find((p) => p.id === pid && p.published);
      const firstActive = prod?.variants.find((v) => v.active && v.stockAvailable > 0);
      if (!prod || !firstActive) {
        pushToast('error', `Salah satu produk dalam "${bundle.name}" sedang kehabisan stok FEFO.`);
        return false;
      }
      components.push({
        productId: prod.id,
        variantId: firstActive.id,
        stockAvailable: firstActive.stockAvailable,
        name: prod.name,
      });
    }
    setCart((prev) => {
      let next = [...prev];
      for (const comp of components) {
        const idx = next.findIndex((i) => i.productId === comp.productId && i.variantId === comp.variantId);
        if (idx >= 0) {
          const capped = Math.min(comp.stockAvailable, next[idx].quantity + 1);
          next[idx] = { ...next[idx], quantity: capped };
        } else {
          next.push({ productId: comp.productId, variantId: comp.variantId, quantity: 1 });
        }
      }
      return next;
    });
    pushToast('success', `Paket "${bundle.name}" (${components.length} produk FEFO) masuk ke tas belanja.`);
    return true;
  };

  const updateCartQty = (productId: string, variantId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    const prod = products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    const capped = variant ? Math.min(variant.stockAvailable, qty) : qty;
    setCart((prev) =>
      prev.map((i) => (i.productId === productId && i.variantId === variantId ? { ...i, quantity: capped } : i))
    );
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
  };

  const clearCart = () => setCart([]);

  const addAddress = (addr: Omit<CustomerAddress, 'id'>) => {
    const id = `addr-${Date.now()}`;
    setAddresses((prev) => [
      ...prev.map((a) => (addr.isPrimary ? { ...a, isPrimary: false } : a)),
      { ...addr, id },
    ]);
    pushToast('success', 'Alamat pengiriman baru berhasil ditambahkan.');
  };

  const updateOverloadConfig = (cfg: OverloadConfig) => {
    setOverloadConfig(cfg);
    appendAuditLog(
      'Shipping',
      'UPDATE_OVERLOAD',
      `${cfg.active ? 'Aktifkan' : 'Nonaktifkan'} Overload (${cfg.affectedRegions.join(', ')}) · +${cfg.extraDays} hari`
    );
    pushToast('success', 'Pengaturan Shipping Overload tersimpan & langsung aktif di halaman Checkout.');
  };

  const addVoucher = (v: Omit<Voucher, 'id' | 'quotaUsed'>) => {
    setVouchers((prev) => [{ ...v, id: `vcr-${Date.now()}`, quotaUsed: 0 }, ...prev]);
    appendAuditLog('Promotions', 'CREATE_VOUCHER', `Voucher ${v.code} dibuat (${v.title})`);
    pushToast('success', `Voucher ${v.code} berhasil dibuat.`);
  };

  const toggleVoucherActive = (id: string) => {
    setVouchers((prev) => prev.map((v) => (v.id === id ? { ...v, active: !v.active } : v)));
    appendAuditLog('Promotions', 'TOGGLE_VOUCHER', `Status aktif voucher ${id} diperbarui`);
  };

  const validateVoucher = (code: string, subtotal: number) => {
    const clean = code.trim().toUpperCase();
    const v = vouchers.find((x) => x.code.toUpperCase() === clean);
    if (!v) return { valid: false, discount: 0, reason: `Kode voucher "${clean}" tidak ditemukan.` };
    if (!v.active) return { valid: false, discount: 0, reason: `Voucher ${v.code} sedang tidak aktif.` };
    if (v.quotaUsed >= v.quotaTotal) return { valid: false, discount: 0, reason: `Kuota voucher ${v.code} sudah habis.` };
    if (subtotal < v.minPurchase) {
      return {
        valid: false,
        discount: 0,
        reason: `Minimal transaksi untuk ${v.code} adalah Rp${v.minPurchase.toLocaleString('id-ID')}.`,
      };
    }
    const tierOrder = { Bronze: 1, Silver: 2, Gold: 3 };
    if (v.eligibleTier !== 'All' && tierOrder[currentTier] < tierOrder[v.eligibleTier]) {
      return {
        valid: false,
        discount: 0,
        reason: `Voucher ${v.code} khusus untuk tier ${v.eligibleTier} ke atas (tier Anda saat ini: ${currentTier}).`,
      };
    }
    let discount = v.value;
    if (v.type === 'percent') {
      discount = Math.round((subtotal * v.value) / 100);
      if (v.maxDiscount) discount = Math.min(discount, v.maxDiscount);
    }
    return { valid: true, discount, reason: `Voucher ${v.code} valid & diterapkan!`, voucher: v };
  };

  const placeOrder: RanumContextValue['placeOrder'] = (params) => {
    if (!isOnline) {
      pushToast('error', 'Checkout dan pembayaran tidak dapat diproses saat offline.');
      return null;
    }
    if (role === 'visitor') {
      pushToast('warn', 'Silakan masuk sebagai Customer untuk menyelesaikan pesanan.');
      return null;
    }
    const addr = addresses.find((a) => a.id === params.addressId) ?? addresses[0];
    const orderItems = cart
      .map((ci) => {
        const p = products.find((x) => x.id === ci.productId);
        const v = p?.variants.find((x) => x.id === ci.variantId);
        if (!p || !v || v.stockAvailable < ci.quantity) return null;
        return {
          productId: p.id,
          variantId: v.id,
          sku: v.sku,
          productName: p.name,
          variantLabel: v.label,
          qty: ci.quantity,
          unitPrice: v.price,
          unitCogs: v.cogs,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (orderItems.length === 0) {
      pushToast('error', 'Validasi server gagal: keranjang kosong atau stok varian berubah.');
      return null;
    }

    const subtotal = orderItems.reduce((a, b) => a + b.unitPrice * b.qty, 0);
    const totalAmount = Math.max(0, subtotal - params.discountAmount - params.rewardDiscount + params.shippingCost);
    const seq = 845 + orders.length;
    const orderId = `RNM-0${seq}`;
    const invoiceNumber = `INV/RNM/2026/12/00${seq}`;
    const nowStr = nowTimestampID();
    const idemKey = params.idempotencyKey ?? `idem-${orderId}-${subtotal}-${orderItems.map((i) => `${i.variantId}:${i.qty}`).join(',')}`;

    // AUTOMATIC ATOMIC FEFO STOCK ALLOCATION (First Expired, First Out — NEVER FIFO!)
    const fefoResult = allocateStockFEFO({
      batches,
      requests: orderItems.map((oi) => ({
        productId: oi.productId,
        variantId: oi.variantId,
        sku: oi.sku,
        productName: oi.productName,
        variantLabel: oi.variantLabel,
        qty: oi.qty,
      })),
      orderId,
      actor: 'Sistem Otomatis FEFO (Checkout)',
      idempotencyKey: idemKey,
      processedKeys: processedOrderKeys,
      reasonPrefix: 'Pengeluaran otomatis FEFO pesanan',
    });

    if (!fefoResult.ok) {
      pushToast('error', fefoResult.error ?? 'Alokasi stok FEFO gagal: stok tidak mencukupi atau kedaluwarsa.');
      return null;
    }

    const batchSummary = Array.from(
      new Set(fefoResult.allocations.map((a) => `${a.batchNumber} (Exp ${a.expiryDate}, ${a.qty}u)`))
    ).join(' / ');

    const newOrder: Order = {
      id: orderId,
      invoiceNumber,
      createdAt: nowStr,
      customerName: addr.recipient,
      customerPhone: addr.phone,
      customerAddress: addr.address,
      cityProvince: `${addr.cityProvince} · ${addr.postalCode}`,
      items: orderItems,
      subtotal,
      voucherCode: params.voucherCode,
      discountAmount: params.discountAmount,
      rewardDiscount: params.rewardDiscount,
      shippingCost: params.shippingCost,
      totalAmount,
      paymentMethod: params.paymentMethod,
      paymentStatus: 'Paid',
      paymentRef: `PG-${params.paymentMethod.slice(0, 4).toUpperCase()}-${Math.floor(10000 + Math.random() * 89999)}`,
      courier: params.courier,
      serviceName: params.serviceName,
      etaText: params.etaText,
      overloadAffected: overloadConfig.active && overloadConfig.affectedRegions.some((r) => addr.cityProvince.includes(r)),
      status: 'Payment Confirmed',
      packingNote: `Alokasi FEFO otomatis: ${batchSummary}`,
      batchUsed: batchSummary,
      batchAllocations: fefoResult.allocations,
      idempotencyKey: idemKey,
      returnInspectionStatus: 'none',
      timeline: [
        { status: 'Pending Payment', timestamp: nowStr, actor: 'Customer', note: 'Pesanan dibuat & batch FEFO dialokasikan otomatis' },
        {
          status: 'Payment Confirmed',
          timestamp: nowStr,
          actor: 'Payment Gateway Webhook',
          note: `Pembayaran ${params.paymentMethod} terverifikasi · FEFO: ${batchSummary}`,
        },
      ],
    };

    // Commit updated FEFO batches & reconcile product + bundle stock atomically
    const synced = syncCatalogFromBatches(products, fefoResult.updatedBatches, skincareSets);
    setBatches(fefoResult.updatedBatches);
    setStockMovements((prev) => [...fefoResult.movements, ...prev]);
    setProducts(synced.products);
    setSkincareSets(synced.bundles);

    if (params.rewardVoucherId) {
      setRedeemedVouchers((prev) =>
        prev.map((rv) => (rv.id === params.rewardVoucherId ? { ...rv, used: true } : rv))
      );
    }

    setOrders((prev) => [newOrder, ...prev]);
    appendAuditLog('Inventory', 'FEFO_AUTO_ALLOCATE', `Order #${orderId} dialokasikan otomatis via FEFO: ${batchSummary}`);
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        category: 'transaction',
        title: `Pembayaran Terkonfirmasi · ${orderId}`,
        body: `Pesanan senilai Rp${totalAmount.toLocaleString('id-ID')} via ${params.paymentMethod} telah dialokasikan FEFO otomatis.`,
        timeAgo: 'Baru saja',
        read: false,
      },
      ...prev,
    ]);
    clearCart();
    pushToast('success', `Pesanan ${orderId} berhasil dibuat dengan alokasi batch FEFO otomatis!`);
    return newOrder;
  };

  const cancelOrderFEFO = (orderId: string, reason: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status === 'Cancelled' || target.status === 'Refunded') return;
    if (target.batchAllocations && target.batchAllocations.length > 0) {
      const restored = cancelOrderRestoreFEFO({
        batches,
        allocations: target.batchAllocations,
        orderId,
        actor: `${currentUserLabel} (${role.toUpperCase()})`,
      });
      const synced = syncCatalogFromBatches(products, restored.updatedBatches, skincareSets);
      setBatches(restored.updatedBatches);
      setStockMovements((prev) => [...restored.movements, ...prev]);
      setProducts(synced.products);
      setSkincareSets(synced.bundles);
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Cancelled',
              timeline: [
                ...o.timeline,
                {
                  status: 'Cancelled',
                  timestamp: nowTimestampID(),
                  actor: `${currentUserLabel} (${role.toUpperCase()})`,
                  note: `${reason} · Alokasi FEFO dikembalikan ke batch asal`,
                },
              ],
            }
          : o
      )
    );
    appendAuditLog('Orders', 'CANCEL_FEFO_RESTORE', `Order #${orderId} dibatalkan; stok dikembalikan ke batch FEFO asal.`);
    pushToast('info', `Pesanan #${orderId} dibatalkan & stok dikembalikan otomatis ke batch asal.`);
  };

  const inspectReturnOrderFEFO = (orderId: string, sellableApproved: boolean, note: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const allocs =
      target.batchAllocations && target.batchAllocations.length > 0
        ? target.batchAllocations
        : target.items
            .map((it) => {
              const b = batches.find((x) => x.variantId === it.variantId || x.sku === it.sku);
              return b
                ? {
                    batchId: b.id,
                    batchNumber: b.batchNumber,
                    sku: b.sku,
                    productId: it.productId,
                    variantId: it.variantId,
                    productName: it.productName,
                    variantLabel: it.variantLabel,
                    receivedDate: b.receivedDate ?? b.manufactureDate,
                    expiryDate: b.expiryDate,
                    qty: it.qty,
                  }
                : null;
            })
            .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const inspected = inspectReturnedOrderFEFO({
      batches,
      allocations: allocs,
      orderId,
      actor: `${currentUserLabel} (QC FEFO)`,
      sellableApproved,
      inspectionNote: note,
    });
    const synced = syncCatalogFromBatches(products, inspected.updatedBatches, skincareSets);
    setBatches(inspected.updatedBatches);
    setStockMovements((prev) => [...inspected.movements, ...prev]);
    setProducts(synced.products);
    setSkincareSets(synced.bundles);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Returned',
              returnInspectionStatus: sellableApproved ? 'approved_restocked' : 'quarantined_unusable',
              timeline: [
                ...o.timeline,
                {
                  status: 'Returned',
                  timestamp: nowTimestampID(),
                  actor: `${currentUserLabel} (QC FEFO)`,
                  note: sellableApproved
                    ? `Inspeksi Retur LOLOS (${note}) → dikembalikan ke batch asal`
                    : `Inspeksi Retur KARANTINA (${note}) → tidak masuk stok jual`,
                },
              ],
            }
          : o
      )
    );
    appendAuditLog(
      'Inventory',
      sellableApproved ? 'RETURN_QC_RESTOCK' : 'RETURN_QC_QUARANTINE',
      `Retur #${orderId}: ${sellableApproved ? 'Layak jual & restock batch asal' : 'Masuk karantina'} (${note})`
    );
    pushToast(
      sellableApproved ? 'success' : 'warn',
      sellableApproved
        ? `Retur #${orderId} lolos inspeksi QC & kembali ke batch asal FEFO.`
        : `Retur #${orderId} dimasukkan ke karantina (tidak menambah stok jual).`
    );
  };

  const advanceOrderStatus = (orderId: string, nextStatus: OrderStatus, note: string, generateAwb = false) => {
    const nowStr = nowTimestampID();
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const awb = generateAwb ? `004198${Math.floor(100000 + Math.random() * 899999)}` : o.awb;
        const updated: Order = {
          ...o,
          status: nextStatus,
          awb,
          paymentStatus: nextStatus === 'Refunded' ? 'Refunded' : o.paymentStatus,
          timeline: [
            ...o.timeline,
            {
              status: nextStatus,
              timestamp: nowStr,
              actor: `${currentUserLabel} (${role.toUpperCase()})`,
              note: generateAwb ? `${note} · AWB Resmi API: ${awb}` : note,
            },
          ],
        };
        return updated;
      })
    );

    const target = orders.find((o) => o.id === orderId);
    if (target && nextStatus === 'Completed') {
      const netEligible = Math.max(0, target.subtotal - target.discountAmount - target.rewardDiscount);
      const mult =
        currentTier === 'Gold'
          ? membershipConfig.goldMultiplier
          : currentTier === 'Silver'
            ? membershipConfig.silverMultiplier
            : membershipConfig.bronzeMultiplier;
      const earned = Math.floor((netEligible / membershipConfig.earnPerRp) * mult);
      setEligibleSpend12Mo((s) => s + netEligible);
      if (earned > 0) {
        setLoyaltyLedger((prev) => [
          {
            id: `loy-${Date.now()}`,
            date: formatDateID(new Date().toISOString()),
            type: 'EARN',
            description: `Poin Masuk · Pesanan #${orderId} Completed (${mult}× ${currentTier})`,
            pointsDelta: earned,
            referenceId: orderId,
          },
          ...prev,
        ]);
      }
    }
    if (target && nextStatus === 'Refunded') {
      const deduct = Math.min(pointsBalance, Math.floor(target.subtotal / 10000));
      if (deduct > 0) {
        setLoyaltyLedger((prev) => [
          {
            id: `loy-${Date.now()}`,
            date: formatDateID(new Date().toISOString()),
            type: 'REFUND_ADJUST',
            description: `Penyesuaian Poin Refund · #${orderId}`,
            pointsDelta: -deduct,
            referenceId: orderId,
          },
          ...prev,
        ]);
      }
    }
    appendAuditLog('Orders', `STATUS_${nextStatus.toUpperCase().replace(/\s+/g, '_')}`, `Order #${orderId}: ${note}`);
    pushToast('success', `Status pesanan #${orderId} diperbarui ke "${nextStatus}".`);
  };

  const requestOrderReturn = (orderId: string, reason: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Return Requested',
              returnReason: reason,
              timeline: [
                ...o.timeline,
                { status: 'Return Requested', timestamp: nowTimestampID(), actor: currentUserLabel, note: reason },
              ],
            }
          : o
      )
    );
    pushToast('info', `Pengajuan retur untuk #${orderId} terkirim ke tim Admin.`);
  };

  const updateMembershipConfig = (cfg: MembershipConfig) => {
    setMembershipConfig(cfg);
    appendAuditLog(
      'Membership',
      'UPDATE_POLICY',
      `Ambang Silver Rp${cfg.silverThreshold.toLocaleString('id-ID')} / Gold Rp${cfg.goldThreshold.toLocaleString('id-ID')}`
    );
    pushToast('success', 'Kebijakan Membership & Loyalty Points diperbarui.');
  };

  const redeemReward = (rewardId: string) => {
    const item = rewardsCatalog.find((r) => r.id === rewardId);
    if (!item) return false;
    if (pointsBalance < item.pointsCost) {
      pushToast('error', `Saldo poin belum mencukupi (${pointsBalance} / ${item.pointsCost} poin).`);
      return false;
    }
    if (item.quotaRemaining <= 0) {
      pushToast('error', 'Kuota reward ini telah habis.');
      return false;
    }
    const code = `RWD-${Math.floor(1000 + Math.random() * 8999)}`;
    setLoyaltyLedger((prev) => [
      {
        id: `loy-${Date.now()}`,
        date: formatDateID(new Date().toISOString()),
        type: 'REDEEM',
        description: `Tukar Reward · ${item.title} (${code})`,
        pointsDelta: -item.pointsCost,
        referenceId: code,
      },
      ...prev,
    ]);
    setRewardsCatalog((prev) =>
      prev.map((r) => (r.id === rewardId ? { ...r, quotaRemaining: Math.max(0, r.quotaRemaining - 1) } : r))
    );
    setRedeemedVouchers((prev) => [
      {
        id: `rv-${Date.now()}`,
        code,
        title: `${item.title} (${item.pointsCost} Poin)`,
        discountValue: item.discountValue,
        minPurchase: item.minPurchase,
        used: false,
        expiresAt: '27 Jan 2027',
      },
      ...prev,
    ]);
    pushToast('success', `Berhasil menukar ${item.pointsCost} poin! Voucher ${code} siap dipakai saat checkout.`);
    return true;
  };

  const updateProductVariantStock = (
    productId: string,
    variantId: string,
    newPrice: number,
    active: boolean,
    newStock?: number,
    newImage?: string
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId
                  ? {
                      ...v,
                      price: newPrice,
                      active,
                      stockAvailable: typeof newStock === 'number' ? Math.max(0, newStock) : v.stockAvailable,
                      image: newImage !== undefined ? newImage : v.image,
                    }
                  : v
              ),
            }
          : p
      )
    );
    appendAuditLog(
      'Product',
      'UPDATE_VARIANT',
      `Varian ${variantId} diperbarui (Harga Rp${newPrice.toLocaleString('id-ID')}, Aktif=${active}${typeof newStock === 'number' ? `, Stok=${newStock}` : ''})`
    );
    pushToast('success', 'Data variasi produk berhasil disimpan.');
  };

  const toggleProductPublish = (productId: string) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, published: !p.published } : p)));
    appendAuditLog('Product', 'TOGGLE_PUBLISH', `Status publikasi produk ${productId} diubah`);
  };

  const updateBundle: RanumContextValue['updateBundle'] = (bundleId, patch) => {
    setSkincareSets((prev) =>
      prev.map((b) => {
        if (b.id !== bundleId) return b;
        const nextNormal = patch.normalPrice ?? b.normalPrice;
        const nextBundle = patch.bundlePrice ?? b.bundlePrice;
        const savePercent =
          nextNormal > 0 ? Math.max(0, Math.round(((nextNormal - nextBundle) / nextNormal) * 100)) : b.savePercent;
        return { ...b, ...patch, savePercent };
      })
    );
    appendAuditLog('Bundle', 'UPDATE_BUNDLE', `Paket bundle ${bundleId} diperbarui`);
    pushToast('success', 'Data paket bundle & aset visual berhasil diperbarui.');
  };

  const updateFefoConfig = (cfg: FefoConfig) => {
    setFefoConfig(cfg);
    appendAuditLog(
      'Inventory',
      'UPDATE_FEFO_CONFIG',
      `Batas peringatan FEFO diperbarui: Mendekati <= ${cfg.nearExpiryDays}h, Segera <= ${cfg.urgentExpiryDays}h, Stok Rendah <= ${cfg.lowStockThreshold}`
    );
    pushToast('success', 'Konfigurasi batas peringatan FEFO tersimpan.');
  };

  const receiveNewBatchFEFO = (input: NewBatchValidationInput): { ok: boolean; error?: string } => {
    const check = validateNewBatch(input, batches);
    if (!check.valid) {
      pushToast('error', check.error ?? 'Data batch baru tidak valid.');
      return { ok: false, error: check.error };
    }
    const newBatch: InventoryBatch = {
      id: `bat-${Date.now()}`,
      batchNumber: input.batchNumber.trim().toUpperCase(),
      sku: input.sku,
      productId: input.productId,
      variantId: input.variantId,
      productName: input.productName,
      variantLabel: input.variantLabel,
      manufactureDate: input.receivedDate,
      receivedDate: input.receivedDate,
      expiryDate: input.expiryDate,
      qtyInitial: input.qtyInitial,
      qtyAvailable: input.qtyInitial,
      qtyReserved: 0,
      qtyDamaged: 0,
      qtyQuarantine: 0,
      unitCost: input.unitCost,
      reorderThreshold: input.reorderThreshold ?? fefoConfig.lowStockThreshold,
      supplierRef: input.supplierRef.trim(),
      blockedForSale: false,
    };
    const nextBatches = [...batches, newBatch].sort(compareBatchesFEFO);
    const synced = syncCatalogFromBatches(products, nextBatches, skincareSets);
    setBatches(nextBatches);
    setProducts(synced.products);
    setSkincareSets(synced.bundles);
    setStockMovements((prev) => [
      {
        id: `mv-in-${Date.now()}`,
        timestamp: nowTimestampID(),
        batchNumber: newBatch.batchNumber,
        sku: newBatch.sku,
        productName: newBatch.productName,
        receivedDate: newBatch.receivedDate,
        expiryDate: newBatch.expiryDate,
        type: 'IN',
        qtyDelta: newBatch.qtyInitial ?? newBatch.qtyAvailable,
        remainingBatchQty: newBatch.qtyAvailable,
        actor: `${currentUserLabel} (${role.toUpperCase()})`,
        reason: `Penerimaan stok batch baru dari ${newBatch.supplierRef} (Exp ${newBatch.expiryDate})`,
      },
      ...prev,
    ]);
    appendAuditLog(
      'Inventory',
      'RECEIVE_BATCH_FEFO',
      `Penerimaan batch ${newBatch.batchNumber} (${newBatch.sku}, +${newBatch.qtyAvailable} unit, Exp ${newBatch.expiryDate})`
    );
    pushToast('success', `Batch baru ${newBatch.batchNumber} (+${newBatch.qtyAvailable} unit) dicatat & diurutkan FEFO.`);
    return { ok: true };
  };

  const adjustBatchStock = (
    batchId: string,
    action: 'IN' | 'ADJUSTMENT' | 'QUARANTINE' | 'OPNAME',
    qtyDelta: number,
    reason: string
  ) => {
    const target = batches.find((b) => b.id === batchId);
    if (!target) return;
    const nextBatches = batches.map((b) => {
      if (b.id !== batchId) return b;
      if (action === 'QUARANTINE') {
        const moved = Math.min(b.qtyAvailable, Math.abs(qtyDelta));
        return {
          ...b,
          qtyAvailable: b.qtyAvailable - moved,
          qtyQuarantine: b.qtyQuarantine + moved,
          blockedForSale: b.qtyAvailable - moved === 0,
        };
      }
      const nextAvail = Math.max(0, b.qtyAvailable + qtyDelta);
      return {
        ...b,
        qtyAvailable: nextAvail,
        blockedForSale: nextAvail === 0 && b.qtyQuarantine > 0,
      };
    });
    const updatedTarget = nextBatches.find((b) => b.id === batchId);
    const synced = syncCatalogFromBatches(products, nextBatches, skincareSets);
    setBatches(nextBatches);
    setProducts(synced.products);
    setSkincareSets(synced.bundles);
    setStockMovements((prev) => [
      {
        id: `mv-${Date.now()}`,
        timestamp: nowTimestampID(),
        batchNumber: target.batchNumber,
        sku: target.sku,
        productName: target.productName,
        receivedDate: target.receivedDate ?? target.manufactureDate,
        expiryDate: target.expiryDate,
        type: action,
        qtyDelta: action === 'QUARANTINE' ? -Math.min(target.qtyAvailable, Math.abs(qtyDelta)) : qtyDelta,
        remainingBatchQty: updatedTarget?.qtyAvailable ?? 0,
        actor: `${currentUserLabel} (${role.toUpperCase()})`,
        reason,
      },
      ...prev,
    ]);
    appendAuditLog('Inventory', `BATCH_${action}`, `Batch ${target.batchNumber} (${target.sku}) Δ${qtyDelta}: ${reason}`);
    pushToast('success', `Mutasi stok batch ${target.batchNumber} tercatat & stok produk tersinkron FEFO.`);
  };

  const publishBanner = (bannerId: string) => {
    setBanners((prev) =>
      prev.map((b) => ({
        ...b,
        status: b.id === bannerId ? 'published' : 'draft',
        updatedAt: formatDateID(new Date().toISOString()),
        updatedBy: currentUserLabel,
      }))
    );
    appendAuditLog('CMS', 'PUBLISH_BANNER', `Homepage hero banner ${bannerId} dipublikasikan`);
    pushToast('success', 'Banner Homepage berhasil dipublikasikan!');
  };

  const updateBannerText = (bannerId: string, title: string, subtitle: string) => {
    setBanners((prev) =>
      prev.map((b) =>
        b.id === bannerId
          ? { ...b, title, subtitle, updatedAt: formatDateID(new Date().toISOString()), updatedBy: currentUserLabel }
          : b
      )
    );
    appendAuditLog('CMS', 'EDIT_BANNER', `Teks hero banner ${bannerId} diperbarui`);
    pushToast('success', 'Perubahan konten CMS tersimpan.');
  };

  const toggleArticleStatus = (articleId: string) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === articleId ? { ...a, status: a.status === 'published' ? 'draft' : 'published' } : a))
    );
    appendAuditLog('CMS', 'TOGGLE_ARTICLE', `Status artikel ${articleId} diubah`);
  };

  const addStaffAccount = (staff: Omit<StaffAccount, 'id' | 'lastLogin'>) => {
    setStaffAccounts((prev) => [
      ...prev,
      { ...staff, id: `stf-${Date.now()}`, lastLogin: 'Belum login' },
    ]);
    appendAuditLog('RBAC', 'CREATE_STAFF', `Akun ${staff.name} (${staff.role}) dibuat oleh Owner`);
    pushToast('success', `Akun staf ${staff.name} berhasil ditambahkan.`);
  };

  const toggleStaffActive = (staffId: string) => {
    const stf = staffAccounts.find((s) => s.id === staffId);
    if (!stf || stf.role === 'Owner') {
      pushToast('error', 'Akun Owner utama tidak dapat dinonaktifkan dari daftar ini.');
      return;
    }
    setStaffAccounts((prev) => prev.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)));
    appendAuditLog('RBAC', 'TOGGLE_STAFF', `Status akun ${stf.name} → ${stf.active ? 'Nonaktif' : 'Aktif'}`);
  };

  const updateNotificationPrefs = (patch: Partial<NotificationPrefs>) => {
    setNotificationPrefs((prev) => ({
      ...prev,
      ...patch,
      transaction: true, // Notifikasi transaksi penting tetap aktif sesuai PRD §28
    }));
    pushToast('info', 'Preferensi notifikasi tersimpan.');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const value: RanumContextValue = {
    route,
    navigate,
    role,
    setRole,
    currentUserLabel,
    isOnline,
    installPromptAvailable: Boolean(deferredPrompt),
    triggerInstallPrompt,
    dismissedInstallBanner,
    setDismissedInstallBanner,
    products,
    skincareSets,
    makeupLooks,
    wishlist,
    toggleWishlist,
    recentSearches,
    addRecentSearch,
    reviews,
    questions,
    addVerifiedReview,
    replyReview,
    moderateReview,
    addProductQuestion,
    beautyProfile,
    updateBeautyProfile,
    routineSteps,
    setRoutineSteps,
    journalEntries,
    addJournalEntry,
    clearJournalEntries,
    consultants,
    setConsultantStatus,
    consultations,
    activeCustomerChatId,
    setActiveCustomerChatId,
    startConsultation,
    sendChatMessage,
    acceptQueuedChat,
    handoverChat,
    updateInternalNote,
    endConsultation,
    toggleSessionBeautyProfileShare,
    cart,
    addToCart,
    addBundleToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    addresses,
    addAddress,
    overloadConfig,
    updateOverloadConfig,
    vouchers,
    addVoucher,
    toggleVoucherActive,
    validateVoucher,
    orders,
    placeOrder,
    advanceOrderStatus,
    cancelOrderFEFO,
    requestOrderReturn,
    inspectReturnOrderFEFO,
    membershipConfig,
    updateMembershipConfig,
    eligibleSpend12Mo,
    currentTier,
    pointsBalance,
    loyaltyLedger,
    rewardsCatalog,
    redeemedVouchers,
    redeemReward,
    updateProductVariantStock,
    toggleProductPublish,
    updateBundle,
    batches,
    stockMovements,
    fefoConfig,
    updateFefoConfig,
    receiveNewBatchFEFO,
    adjustBatchStock,
    banners,
    articles,
    publishBanner,
    updateBannerText,
    toggleArticleStatus,
    staffAccounts,
    addStaffAccount,
    toggleStaffActive,
    auditLogs,
    appendAuditLog,
    notifications,
    notificationPrefs,
    updateNotificationPrefs,
    markAllNotificationsRead,
    toasts,
    pushToast,
  };

  return <RanumContext.Provider value={value}>{children}</RanumContext.Provider>;
};

export function useRanum(): RanumContextValue {
  const ctx = useContext(RanumContext);
  if (!ctx) throw new Error('useRanum must be used inside RanumProvider');
  return ctx;
}
