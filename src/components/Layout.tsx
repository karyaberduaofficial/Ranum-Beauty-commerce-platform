import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Download,
  Heart,
  Home,
  Instagram,
  LogIn,
  Mail,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import type { UserRole } from '../types';
import { formatIDR } from '../utils/format';
import { ModalDialog } from './ModalDialog';
import { BrandLogo } from './BrandLogo';
import {
  ScrollProgressBar,
  SlideDrawer,
  ThemeToggleButton,
} from './MotionPrimitives';
import { ConsultantAvatar } from './ConsultantAvatar';

interface StorefrontLayoutProps {
  children: React.ReactNode;
}

export const StorefrontLayout: React.FC<StorefrontLayoutProps> = ({ children }) => {
  const {
    route,
    navigate,
    role,
    setRole,
    currentUserLabel,
    cart,
    wishlist,
    products,
    consultants,
    recentSearches,
    addRecentSearch,
    isOnline,
    triggerInstallPrompt,
    dismissedInstallBanner,
    setDismissedInstallBanner,
    notifications,
    markAllNotificationsRead,
    toasts,
  } = useRanum();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [chatPopOpen, setChatPopOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'skincare' | 'makeup' | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.quantity, 0), [cart]);
  const prevCartRef = useRef(cartCount);
  const [cartPopKey, setCartPopKey] = useState(0);

  useEffect(() => {
    if (cartCount !== prevCartRef.current) {
      prevCartRef.current = cartCount;
      setCartPopKey((k) => k + 1);
    }
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const unreadNotif = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);
  const onlineConsultants = useMemo(() => consultants.filter((c) => c.status === 'online'), [consultants]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products.filter(
      (p) =>
        p.published &&
        (p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.keyIngredients.some((k) => k.toLowerCase().includes(q)) ||
          p.skinConcerns.some((c) => c.toLowerCase().includes(q)) ||
          p.variants.some((v) => v.label.toLowerCase().includes(q) || v.sku.toLowerCase().includes(q)))
    );
  }, [searchQuery, products]);

  const navLinks = [
    { path: '/skincare', label: 'Skincare', dropdown: 'skincare' as const },
    { path: '/makeup', label: 'Make Up', dropdown: 'makeup' as const },
    { path: '/beauty-guide', label: 'Beauty Guide' },
    { path: '/consultant', label: 'Konsultan' },
    { path: '/promo', label: 'Promo & Bundle' },
    { path: '/account', label: 'Membership' },
  ];

  const rolesList: { id: UserRole; title: string; subtitle: string; badge: string }[] = [
    {
      id: 'visitor',
      title: 'Public Visitor',
      subtitle: 'Eksplorasi katalog Skincare & Make Up, kuis tanpa simpan, belum login.',
      badge: 'Publik',
    },
    {
      id: 'customer',
      title: 'Customer / Member — Sari Wulandari',
      subtitle: 'Silver Member (640 poin), Beauty Profile, checkout, lacak pesanan, & live chat.',
      badge: 'Silver Member',
    },
    {
      id: 'consultant',
      title: 'Beauty Consultant — Alya Maharani',
      subtitle: 'Portal khusus staf konsultan (antrean chat, kirim kartu produk, catatan internal).',
      badge: 'Staf Konsultan',
    },
    {
      id: 'admin',
      title: 'Admin Operasional — Rina Kusuma',
      subtitle: 'Kelola produk/variasi, 20 bundle, kategori, FEFO otomatis, pesanan, 10 konsultan, laporan PDF & Excel.',
      badge: 'Admin RBAC',
    },
    {
      id: 'owner',
      title: 'Owner Management — Dina Pratama',
      subtitle: 'Analitik finansial & HPP, pengawasan FEFO, RBAC staf, audit log, & seluruh laporan resmi PDF & Excel.',
      badge: 'Owner Penuh',
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-[#FBF7F2] text-[#3A2623]">
      {/* Scroll Progress Indicator */}
      <ScrollProgressBar />

      {/* Real Network Offline Banner */}
      {!isOnline && (
        <div className="no-print border-b border-[#EBC687] bg-[#FEF5E6] px-4 py-2 text-center text-xs font-semibold text-[#74420A]">
          <div className="ranum-container flex flex-wrap items-center justify-center gap-2">
            <WifiOff className="h-4 w-4" />
            <span>
              Koneksi Terputus — Katalog tersimpan tetap dapat dilihat. Checkout &amp; pembayaran dinonaktifkan sementara hingga koneksi pulih.
            </span>
          </div>
        </div>
      )}

      {/* Clean Non-Overlapping Responsive Header (Section 2 — Zero Search/Membership Collision at ANY Width!) */}
      <header
        onMouseLeave={() => setOpenMenu(null)}
        className={`no-print ranum-grad-header sticky top-0 z-40 border-b border-[#EADCD1] transition-all duration-300 ${
          scrolled ? 'shadow-sm backdrop-blur-xl' : 'backdrop-blur-md'
        }`}
      >
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#DFC3AA] via-[#B86B78] to-[#DFC3AA]"
        />

        <div
          className={`ranum-container flex items-center justify-between gap-3 transition-all duration-300 ${
            scrolled ? 'h-[56px]' : 'h-[62px]'
          }`}
        >
          {/* Left: Hamburger (<xl) + Official Brand Logo */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu navigasi"
              className="ranum-btn inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EADCD1] bg-[#FFFDFB] text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78] xl:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label="Beranda RANUM Beauty"
              className="flex shrink-0 items-center transition-opacity hover:opacity-85"
            >
              <BrandLogo variant="secondary" className="h-6 w-auto object-contain sm:h-7" />
            </button>
          </div>

          {/* Center: Clean Horizontal Primary Navigation on xl+ (1280px+) — Zero overlap with Search or Actions! */}
          <nav
            aria-label="Navigasi utama"
            className="hidden min-w-0 flex-1 items-center justify-center gap-4 2xl:gap-6 xl:flex"
          >
            {navLinks.map((item) => {
              const isActive =
                route === item.path ||
                (item.path === '/beauty-guide' && route.startsWith('/article/'));
              return (
                <div
                  key={item.path}
                  className="relative shrink-0"
                  onMouseEnter={() => setOpenMenu(item.dropdown ?? null)}
                >
                  <button
                    type="button"
                    data-active={isActive ? 'true' : 'false'}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      setOpenMenu(null);
                      navigate(item.path);
                    }}
                    className={`ranum-nav-link relative inline-flex items-center gap-1 whitespace-nowrap py-1.5 text-[13px] font-medium transition-colors ${
                      isActive ? 'font-semibold text-[#B86B78]' : 'text-[#7A655E] hover:text-[#3A2623]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.dropdown && (
                      <ChevronDown
                        className={`h-3 w-3 opacity-70 transition-transform duration-200 ${
                          openMenu === item.dropdown ? 'rotate-180 text-[#B86B78]' : ''
                        }`}
                      />
                    )}
                  </button>

                  {/* Mega-Dropdown Preview */}
                  {item.dropdown && openMenu === item.dropdown && (
                    <div className="ranum-dropdown-open absolute left-0 top-full pt-2">
                      <div className="w-[330px] rounded-[20px] border border-[#EADCD1] bg-[#FFFDFB] p-4 shadow-xl">
                        {item.dropdown === 'skincare' ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between border-b border-[#F3E9E1] pb-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B86B78]">
                                Toko Skincare · 10 Kategori
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenu(null);
                                  navigate('/skincare');
                                }}
                                className="text-[11px] font-semibold text-[#B86B78] hover:underline"
                              >
                                Lihat Semua &rarr;
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5 text-xs text-[#7A655E]">
                              {['Facial Cleanser', 'Hydrating Toner', 'Ceramide Serum', 'Cloud Moisturizer', 'UV Sunscreen SPF 50+', 'Gentle Exfoliator'].map(
                                (cat) => (
                                  <button
                                    key={cat}
                                    type="button"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      navigate('/skincare');
                                    }}
                                    className="rounded-lg px-2 py-1.5 text-left hover:bg-[#FCF3F5] hover:text-[#B86B78]"
                                  >
                                    {cat}
                                  </button>
                                )
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenu(null);
                                navigate('/promo');
                              }}
                              className="flex w-full items-center justify-between rounded-xl bg-[#FCF3F5] px-3 py-2 text-[11px] font-semibold text-[#9B515F] hover:bg-[#F5DCE0]"
                            >
                              <span>10 Paket Skincare Bundle Hemat</span>
                              <span>&rarr;</span>
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between border-b border-[#F3E9E1] pb-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B86B78]">
                                Toko Make Up · 26 Kategori
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenu(null);
                                  navigate('/makeup');
                                }}
                                className="text-[11px] font-semibold text-[#B86B78] hover:underline"
                              >
                                Buka Katalog &rarr;
                              </button>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-xs">
                              {[
                                { t: 'Face (12)', s: 'Cushion, Foundation, Blush' },
                                { t: 'Eyes (8)', s: 'Eyeshadow, Mascara, Brow' },
                                { t: 'Lips (6)', s: 'Lipstick, Tint, Lip Cream' },
                              ].map((g) => (
                                <button
                                  key={g.t}
                                  type="button"
                                  onClick={() => {
                                    setOpenMenu(null);
                                    navigate('/makeup');
                                  }}
                                  className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-2 text-left hover:border-[#B86B78]"
                                >
                                  <div className="font-bold text-[#3A2623]">{g.t}</div>
                                  <div className="mt-0.5 text-[10px] leading-snug text-[#7A655E]">{g.s}</div>
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenu(null);
                                  navigate('/makeup');
                                }}
                                className="rounded-xl bg-[#FCF3F5] px-2.5 py-2 font-semibold text-[#9B515F] hover:bg-[#F5DCE0]"
                              >
                                18 Swatch Kulit &rarr;
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenu(null);
                                  navigate('/promo');
                                }}
                                className="rounded-xl border border-[#EADCD1] bg-[#FFFDFB] px-2.5 py-2 font-semibold text-[#3A2623] hover:border-[#B86B78]"
                              >
                                10 Makeup Bundle &rarr;
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right: Properly Spaced Compact Action Cluster */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Search icon — clean circular button, NEVER collides with Membership! */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari produk skincare atau shade make up"
              title="Cari Produk"
              className="ranum-btn inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EADCD1] bg-[#FFFDFB] text-[#7A655E] hover:border-[#B86B78] hover:text-[#3A2623] sm:h-9 sm:w-9"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
            </button>

            {/* Compact Light / Dark Switcher */}
            <ThemeToggleButton compact />

            {/* Login / Account */}
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="ranum-btn hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#EADCD1] bg-[#FFFDFB] px-3 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78] md:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0 text-[#B86B78]" />
              <span>{role === 'visitor' ? 'Masuk' : 'Akun'}</span>
            </button>

            {/* Role / Portal Switcher */}
            <button
              type="button"
              onClick={() => setRoleDialogOpen(true)}
              aria-label={`Ganti portal akses (saat ini ${role})`}
              className="ranum-btn inline-flex h-8 w-8 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#E5C5CC] bg-[#FCF3F5] text-xs font-semibold text-[#3A2623] hover:bg-[#F5DCE0] sm:h-9 sm:w-auto sm:px-3"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#B86B78]" />
              <span className="hidden text-[#9B515F] capitalize sm:inline">{role}</span>
            </button>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => {
                setNotifOpen(true);
                markAllNotificationsRead();
              }}
              aria-label="Notifikasi"
              className="ranum-btn relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EADCD1] bg-[#FFFDFB] text-[#3A2623] hover:border-[#B86B78] sm:h-9 sm:w-9"
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadNotif > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B86B78] px-1 text-[9.5px] font-bold text-white">
                  {unreadNotif}
                </span>
              )}
            </button>

            {/* Wishlist (visible on lg+) */}
            <button
              type="button"
              onClick={() => navigate('/account')}
              aria-label="Wishlist"
              className="ranum-btn relative hidden h-9 w-9 items-center justify-center rounded-full border border-[#EADCD1] bg-[#FFFDFB] text-[#3A2623] hover:border-[#B86B78] lg:inline-flex"
            >
              <Heart className="h-3.5 w-3.5" />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9E727F] px-1 text-[9.5px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Bag */}
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="ranum-btn inline-flex h-8 items-center gap-1.5 rounded-full bg-[#B86B78] px-2.5 text-xs font-semibold text-white hover:bg-[#9B515F] sm:h-9 sm:px-3.5"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tas</span>
              <span
                key={cartPopKey}
                className={`tnum rounded-full bg-white/25 px-1.5 py-0.5 text-[10px] ${
                  cartPopKey > 0 ? 'ranum-cart-pop' : ''
                }`}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Tablet & Mobile Slide-Out Navigation Drawer (Modern Web Guidance Responsive Nav) */}
      <SlideDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title="Navigasi RANUM Beauty"
        subtitle="Skincare, Make Up, 20 Bundle, Beauty Guide & Konsultasi"
      >
        <div className="space-y-4">
          <nav aria-label="Menu navigasi drawer" className="space-y-1.5">
            {[
              { path: '/', label: 'Beranda' },
              ...navLinks,
              { path: '/checkout', label: `Keranjang Belanja (${cartCount})` },
              { path: '/auth', label: role === 'visitor' ? 'Masuk / Daftar Akun' : 'Akun & Profil Saya' },
            ].map((item) => {
              const active = route === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setMobileNavOpen(false);
                    navigate(item.path);
                  }}
                  className={`ranum-btn flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold ${
                    active
                      ? 'bg-[#FCF3F5] text-[#B86B78]'
                      : 'bg-[#FBF7F2] text-[#3A2623] hover:bg-[#FCF3F5]/60'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-xs opacity-60">&rarr;</span>
                </button>
              );
            })}
          </nav>

          <div className="rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-4 text-xs">
            <div className="font-bold text-[#3A2623]">Akses Portal ({role.toUpperCase()})</div>
            <p className="mt-1 text-[#7A655E]">Ganti mode pengguna Customer, Consultant, Admin, atau Owner.</p>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                setRoleDialogOpen(true);
              }}
              className="ranum-btn mt-3 w-full rounded-full bg-[#B86B78] py-2 text-xs font-semibold text-white"
            >
              Pilih Portal Akses
            </button>
          </div>
        </div>
      </SlideDrawer>

      {/* Main Content with smooth page transition */}
      <main key={route} className="ranum-page-enter flex-1 pb-20 lg:pb-0">
        {children}
      </main>

      {/* Floating Beauty Consultant Quick-Chat Pop-In/Out Widget */}
      {route !== '/consultant' && (
        <div className="no-print fixed bottom-20 right-4 z-40 flex flex-col items-end gap-2 lg:bottom-5 lg:right-5">
          {chatPopOpen && (
            <div className="ranum-dropdown-open w-72 rounded-[20px] border border-[#EADCD1] bg-[#FFFDFB] p-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#F3E9E1] pb-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#1F6B43]" />
                  <span className="text-xs font-bold text-[#3A2623]">
                    {onlineConsultants.length} Beauty Consultant Online
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setChatPopOpen(false)}
                  aria-label="Tutup panel konsultasi cepat"
                  className="rounded-full p-1 text-[#7A655E] hover:bg-[#FCF3F5]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[#7A655E]">
                Butuh rekomendasi shade cushion atau urutan skincare? Mulai obrolan langsung bersama 10 konsultan RANUM.
              </p>
              <div className="mt-2.5 flex -space-x-2">
                {onlineConsultants.slice(0, 5).map((c) => (
                  <div key={c.id} className="overflow-hidden rounded-full border-2 border-white shadow-xs">
                    <ConsultantAvatar avatarKey={c.avatarKey} size={32} />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setChatPopOpen(false);
                  navigate('/consultant');
                }}
                className="ranum-btn mt-3 w-full rounded-full bg-[#B86B78] py-2 text-xs font-semibold text-white hover:bg-[#9B515F]"
              >
                Buka Live Chat Konsultasi &rarr;
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setChatPopOpen((v) => !v)}
            aria-label="Tanya Beauty Consultant RANUM"
            className="ranum-btn inline-flex items-center gap-2 rounded-full border border-[#E5C5CC] bg-[#B86B78] px-3.5 py-2 text-xs font-semibold text-white shadow-md hover:bg-[#9B515F]"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Tanya Konsultan</span>
          </button>
        </div>
      )}

      {/* Compact PWA Installable Bar */}
      {!dismissedInstallBanner && (
        <div className="no-print border-t border-[#EADCD1] bg-[#3A2623] text-[#FBF7F2]">
          <div className="ranum-container flex flex-wrap items-center justify-between gap-2.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-[#FBF7F2] p-1">
                <BrandLogo variant="symbol" className="h-6 w-6 object-contain" alt="Ikon Aplikasi RANUM" />
              </div>
              <div className="text-xs">
                <strong>Pasang Aplikasi RANUM Beauty (PWA)</strong>
                <span className="hidden text-[#DFC8B2] sm:inline">
                  {' '}— Akses cepat, katalog offline &amp; notifikasi pesanan real-time.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={triggerInstallPrompt}
                className="ranum-btn inline-flex items-center gap-1.5 rounded-full bg-[#B86B78] px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#9B515F]"
              >
                <Download className="h-3.5 w-3.5" />
                Install
              </button>
              <button
                type="button"
                onClick={() => setDismissedInstallBanner(true)}
                aria-label="Tutup banner install PWA"
                className="rounded-full border border-white/20 p-1 text-[#DFC8B2] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact, Proportional Luxury Footer (Section 1 — Forbidden Lines Completely Removed!) */}
      <footer className="no-print ranum-grad-footer relative overflow-hidden border-t border-[#EADCD1] text-[#3A2623]">
        <div className="ranum-container grid gap-6 py-7 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-4">
            <button type="button" onClick={() => navigate('/')} className="inline-block text-left">
              <BrandLogo variant="primary" className="h-12 w-auto object-contain" />
            </button>
            <p className="max-w-sm text-xs leading-relaxed text-[#7A655E]">
              <em className="font-medium text-[#3A2623]">Rawat kulitmu, pancarkan rona terbaikmu.</em> Platform beauty commerce Indonesia untuk Skincare, Make Up, 20 paket bundle terkurasi, dan konsultasi kecantikan personal.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <a
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/beauty-guide');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C5CC] bg-[#FFFDFB] px-2.5 py-1 text-[11px] font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
              >
                <Instagram className="h-3 w-3 text-[#B86B78]" /> @ranum.beauty
              </a>
              <a
                href="mailto:halo@ranum.id"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C5CC] bg-[#FFFDFB] px-2.5 py-1 text-[11px] font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
              >
                <Mail className="h-3 w-3 text-[#B86B78]" /> halo@ranum.id
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B86B78]">Belanja</h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#7A655E]">
              <li><button type="button" onClick={() => navigate('/skincare')} className="hover:text-[#B86B78]">Toko Skincare</button></li>
              <li><button type="button" onClick={() => navigate('/makeup')} className="hover:text-[#B86B78]">Toko Make Up</button></li>
              <li><button type="button" onClick={() => navigate('/promo')} className="hover:text-[#B86B78]">20 Paket Bundle &amp; Promo</button></li>
              <li><button type="button" onClick={() => navigate('/checkout')} className="hover:text-[#B86B78]">Keranjang &amp; Lacak Pesanan</button></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B86B78]">Edukasi &amp; Member</h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#7A655E]">
              <li><button type="button" onClick={() => navigate('/beauty-guide')} className="hover:text-[#B86B78]">Skin Type Quiz &amp; Routine Builder</button></li>
              <li><button type="button" onClick={() => navigate('/article/cara-mengenali-jenis-kulit-dan-kebutuhannya')} className="hover:text-[#B86B78]">10 Artikel Kecantikan</button></li>
              <li><button type="button" onClick={() => navigate('/consultant')} className="hover:text-[#B86B78]">Beauty Consultant &amp; Live Chat</button></li>
              <li><button type="button" onClick={() => navigate('/account')} className="hover:text-[#B86B78]">Membership &amp; Poin Reward</button></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B86B78]">Layanan &amp; Kebijakan</h4>
            <div className="mt-2.5 space-y-1.5 text-xs text-[#7A655E]">
              <p>
                <strong className="text-[#3A2623]">Jam Layanan:</strong> Senin–Sabtu, 09:00–18:00 WIB
              </p>
              <p>
                <strong className="text-[#3A2623]">Standar Produk:</strong> BPOM &amp; PAO Transparan
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px]">
                <button type="button" onClick={() => navigate('/account')} className="underline hover:text-[#B86B78]">Privasi</button>
                <button type="button" onClick={() => navigate('/checkout')} className="underline hover:text-[#B86B78]">Pengiriman &amp; Retur</button>
                <button type="button" onClick={() => navigate('/auth')} className="underline hover:text-[#B86B78]">Syarat Layanan</button>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#EADCD1]/85 py-3">
          <div className="ranum-container flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7A655E] lg:pr-44">
            <span>&copy; 2026 RANUM Beauty Commerce Platform. Seluruh hak cipta dilindungi.</span>
            <span>Edukasi produk kosmetik — tidak menggantikan diagnosis medis dokter kulit.</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi mobile"
        className="no-print fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#EADCD1] bg-[#FFFDFB]/96 py-2 backdrop-blur-md lg:hidden"
      >
        {[
          { path: '/', label: 'Beranda', icon: Home },
          { path: '/skincare', label: 'Skincare', icon: Sparkles },
          { path: '/makeup', label: 'Make Up', icon: ShoppingBag },
          { path: '/consultant', label: 'Chat', icon: MessageCircle },
          { path: '/account', label: 'Akun', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = route === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-0.5 text-[10.5px] font-semibold transition-colors ${
                active ? 'text-[#B86B78]' : 'text-[#7A655E]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Expanding Search Modal */}
      <ModalDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Cari di RANUM Beauty"
        subtitle="Cari nama produk, variasi skincare/makeup, key ingredients, atau kode shade"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-2xl border border-[#DFC8B2] bg-[#FBF7F2] px-4 py-3">
            <Search className="h-4 w-4 text-[#B86B78]" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Contoh: Niacinamide, Vitamin C, Cushion, Lip Tint, Blush On, Micellar..."
              className="w-full bg-transparent text-sm text-[#3A2623] outline-none placeholder:text-[#9A857E]"
            />
          </div>

          {!searchQuery.trim() ? (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">Pencarian Terakhir</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className="ranum-btn rounded-full border border-[#EADCD1] bg-[#FFFDFB] px-3 py-1 text-xs text-[#3A2623] hover:border-[#B86B78]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E727F]">Populer di RANUM</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {['Cushion', 'Foundation', 'Vitamin C', 'Lip Tint', 'Eyeshadow', 'SPF 50'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className="ranum-btn rounded-full bg-[#FCF3F5] px-3 py-1 text-xs font-semibold text-[#B86B78] hover:bg-[#F5DCE0]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-6 text-center">
              <p className="text-sm font-semibold text-[#3A2623]">
                Produk untuk &ldquo;{searchQuery}&rdquo; belum ditemukan.
              </p>
              <p className="mt-1 text-xs text-[#7A655E]">
                Coba gunakan kata kunci kategori atau tanyakan langsung ke Beauty Consultant kami.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/consultant');
                }}
                className="ranum-btn mt-3 rounded-full bg-[#B86B78] px-5 py-2 text-xs font-semibold text-white"
              >
                Tanya Beauty Consultant
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#F3E9E1]">
              {searchResults.slice(0, 12).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    addRecentSearch(searchQuery);
                    setSearchOpen(false);
                    navigate(`/product/${p.slug}`);
                  }}
                  className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-[#FCF3F5]/60"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="ranum-packshot-stage h-12 w-12 rounded-xl bg-[#FBF7F2] object-contain p-1"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-[#3A2623]">{p.name}</div>
                    <div className="text-xs text-[#7A655E]">
                      {p.storeLine === 'skincare' ? 'Toko Skincare' : `Toko Make Up · ${p.makeupGroup}`} &middot; {p.category} ({p.variants.length} variasi)
                    </div>
                  </div>
                  <div className="tnum text-sm font-bold text-[#B86B78]">{formatIDR(p.variants[0].price)}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </ModalDialog>

      {/* Role & Portal Switcher Modal */}
      <ModalDialog
        open={roleDialogOpen}
        onClose={() => setRoleDialogOpen(false)}
        title="Pilih Role & Area Akses RANUM"
        subtitle={`Saat ini masuk sebagai ${currentUserLabel} (${role.toUpperCase()}). Hak akses antar role dipisahkan secara tegas.`}
      >
        <div className="space-y-2.5">
          {rolesList.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRole(r.id);
                  setRoleDialogOpen(false);
                }}
                className={`ranum-btn flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#B86B78] bg-[#FCF3F5]'
                    : 'border-[#EADCD1] bg-white hover:border-[#DFC8B2]'
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-[#3A2623]">{r.title}</div>
                  <div className="mt-0.5 text-xs text-[#7A655E]">{r.subtitle}</div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    active ? 'bg-[#B86B78] text-white' : 'bg-[#FBF7F2] text-[#9E727F]'
                  }`}
                >
                  {r.badge}
                </span>
              </button>
            );
          })}
          <div className="pt-2 text-right">
            <button
              type="button"
              onClick={() => {
                setRoleDialogOpen(false);
                navigate('/auth');
              }}
              className="text-xs font-semibold text-[#B86B78] hover:underline"
            >
              Buka Halaman Login &amp; Register Lengkap &rarr;
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Notifications Drawer Dialog */}
      <ModalDialog
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Pusat Notifikasi RANUM"
        subtitle="Update pesanan, balasan Beauty Consultant, poin membership, dan promo aktif"
      >
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n.id} className="rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-xs text-[#3A2623]">{n.title}</strong>
                <span className="text-[11px] text-[#7A655E]">{n.timeAgo}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#7A655E]">{n.body}</p>
            </div>
          ))}
          <div className="pt-2 text-right">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                navigate('/account');
              }}
              className="text-xs font-semibold text-[#B86B78] hover:underline"
            >
              Atur Kategori Notifikasi &amp; Web Push &rarr;
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Global Toast Notifications */}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed bottom-20 left-4 z-50 flex flex-col gap-2 lg:bottom-6 lg:left-6"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`ranum-toast-enter pointer-events-auto max-w-sm rounded-2xl border px-4 py-3 text-xs font-medium shadow-lg ${
              t.type === 'error'
                ? 'border-[#E7B5BC] bg-[#FCECED] text-[#A32A38]'
                : t.type === 'warn'
                  ? 'border-[#EBC687] bg-[#FEF5E6] text-[#74420A]'
                  : t.type === 'success'
                    ? 'border-[#B6DFC7] bg-[#EBF5EF] text-[#1F6B43]'
                    : 'border-[#EADCD1] bg-[#FFFDFB] text-[#3A2623]'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
};
