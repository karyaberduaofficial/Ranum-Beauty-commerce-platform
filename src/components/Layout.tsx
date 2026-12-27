import React, { useMemo, useState } from 'react';
import {
  Bell,
  Download,
  Heart,
  Home,
  LogIn,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import type { UserRole } from '../types';
import { formatIDR } from '../utils/format';
import { ModalDialog } from './ModalDialog';
import { BrandLogo } from './BrandLogo';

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

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.quantity, 0), [cart]);
  const unreadNotif = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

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
    { path: '/skincare', label: 'Skincare' },
    { path: '/makeup', label: 'Make Up' },
    { path: '/beauty-guide', label: 'Beauty Guide' },
    { path: '/consultant', label: 'Beauty Consultant' },
    { path: '/promo', label: 'Promo' },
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
      subtitle: 'Portal khusus staf konsultan (antrean chat, kirim kartu produk, catatan internal — non-Admin).',
      badge: 'Staf Konsultan',
    },
    {
      id: 'admin',
      title: 'Admin Operasional — Rina Kusuma',
      subtitle: 'Operasional harian: produk/shade, FEFO batch & expiry, fulfillment, overload, promo, laporan PDF & Excel.',
      badge: 'Admin RBAC',
    },
    {
      id: 'owner',
      title: 'Owner Management — Dina Pratama',
      subtitle: 'Analitik finansial & HPP, manajemen Admin RBAC, immutable audit log, & laporan resmi PDF & Excel.',
      badge: 'Owner Penuh',
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F4EE] text-[#302A28]">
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

      {/* Top Sticky Editorial Storefront Header — Full Width */}
      <header className="no-print sticky top-0 z-40 border-b border-[#E5D9CC] bg-[#FBF8F3]/95 backdrop-blur-md">
        <div className="ranum-container flex h-[68px] items-center justify-between gap-3">
          <div className="flex items-center gap-5 xl:gap-7">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label="Beranda RANUM Beauty"
              className="flex shrink-0 items-center transition-opacity hover:opacity-85"
            >
              <BrandLogo variant="secondary" className="h-6 w-auto object-contain sm:h-8 lg:h-9" />
            </button>
            <nav aria-label="Navigasi utama" className="hidden items-center gap-3.5 xl:gap-5 lg:flex">
              {navLinks.map((item) => {
                const isActive = route === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    data-active={isActive ? 'true' : 'false'}
                    onClick={() => navigate(item.path)}
                    className={`ranum-nav-link relative whitespace-nowrap py-1 text-[13px] font-medium transition-colors ${
                      isActive ? 'font-semibold text-[#743E49]' : 'text-[#5C514B] hover:text-[#302A28]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Search trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari produk skincare atau shade make up"
              className="inline-flex h-8 w-8 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#E5D9CC] bg-white text-xs text-[#6E635E] transition-colors hover:border-[#B99A83] hover:text-[#302A28] sm:h-9 sm:w-auto sm:px-3"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden 2xl:inline">Cari skincare, shade...</span>
            </button>

            {/* Passive live network badge */}
            <span
              title={isOnline ? 'Terhubung ke server RANUM' : 'Offline'}
              className={`hidden items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-semibold 2xl:inline-flex ${
                isOnline
                  ? 'border-[#E5D9CC] bg-white text-[#1F6B43]'
                  : 'border-[#EBC687] bg-[#FEF5E6] text-[#9A5B13]'
              }`}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5 shrink-0" /> : <WifiOff className="h-3.5 w-3.5 shrink-0" />}
              {isOnline ? 'Online' : 'Offline'}
            </span>

            {/* Direct Login / Register link */}
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5D9CC] bg-white px-3 text-xs font-semibold text-[#302A28] transition-colors hover:border-[#743E49] hover:text-[#743E49] md:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0 text-[#743E49]" />
              <span>{role === 'visitor' ? 'Masuk' : 'Akun'}</span>
            </button>

            {/* Role / Portal Switcher */}
            <button
              type="button"
              onClick={() => setRoleDialogOpen(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#D7C0A8] bg-[#F2E2E4]/70 px-2.5 py-1 text-[11px] font-semibold text-[#302A28] transition-colors hover:bg-[#E8DCCE] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#743E49]" />
              <span className="hidden sm:inline">Portal:</span>
              <span className="text-[#743E49] capitalize">{role}</span>
            </button>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => {
                setNotifOpen(true);
                markAllNotificationsRead();
              }}
              aria-label="Notifikasi"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5D9CC] bg-white text-[#302A28] transition-colors hover:border-[#B99A83] sm:h-9 sm:w-9"
            >
              <Bell className="h-4 w-4" />
              {unreadNotif > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#743E49] px-1 text-[10px] font-bold text-white">
                  {unreadNotif}
                </span>
              )}
            </button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={() => navigate('/account')}
              aria-label="Wishlist"
              className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-[#E5D9CC] bg-white text-[#302A28] transition-colors hover:border-[#B99A83] sm:inline-flex"
            >
              <Heart className="h-4 w-4" />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#765747] px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Bag */}
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#743E49] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5C2E38]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tas</span>
              <span className="tnum rounded-full bg-white/20 px-1.5 py-0.5 text-[10.5px]">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with smooth page transition */}
      <main key={route} className="ranum-page-enter flex-1 pb-20 lg:pb-0">
        {children}
      </main>

      {/* PWA Installable Banner with official Brand Symbol */}
      {!dismissedInstallBanner && (
        <div className="no-print border-t border-[#E5D9CC] bg-[#302A28] text-[#F8F4EE]">
          <div className="ranum-container flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-[#FBF8F3] p-1">
                <BrandLogo variant="symbol" className="h-8 w-8 object-contain" alt="Ikon Aplikasi RANUM" />
              </div>
              <div>
                <div className="text-xs font-bold">Pasang Aplikasi RANUM Beauty (PWA Standalone)</div>
                <div className="text-[11px] text-[#D7C0A8]">
                  Akses cepat dari layar utama, katalog tersimpan saat offline, dan notifikasi pesanan real-time.
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={triggerInstallPrompt}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#743E49] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5C2E38]"
              >
                <Download className="h-3.5 w-3.5" />
                Install Aplikasi
              </button>
              <button
                type="button"
                onClick={() => setDismissedInstallBanner(true)}
                aria-label="Tutup banner install PWA"
                className="rounded-lg border border-white/20 p-1.5 text-[#D7C0A8] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editorial Footer with Official Primary Logo */}
      <footer className="no-print border-t border-[#E5D9CC] bg-gradient-to-b from-[#F5EDE4] to-[#EFE5D8] text-[#302A28]">
        <div className="ranum-container grid gap-8 py-12 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <button type="button" onClick={() => navigate('/')} className="inline-block text-left">
              <BrandLogo variant="primary" className="h-20 w-auto object-contain" />
            </button>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#5C514B]">
              <em>Rawat kulitmu, pancarkan rona terbaikmu.</em> Platform beauty commerce PWA terintegrasi yang menghadirkan Toko Skincare (10 kategori) &amp; Toko Make Up (26 kategori) terpisah, panduan perawatan non-medis, dan konsultasi Beauty Consultant perempuan Indonesia.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-[#765747]">
              <span className="rounded-full bg-white/80 px-3 py-1">Bahasa Indonesia · IDR</span>
              <span className="rounded-full bg-white/80 px-3 py-1">BPOM &amp; PAO Transparan</span>
              <span className="rounded-full bg-white/80 px-3 py-1">Packaging Resmi RANUM</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#765747]">Belanja</h4>
            <ul className="mt-3 space-y-2 text-xs text-[#5C514B]">
              <li><button type="button" onClick={() => navigate('/skincare')} className="hover:text-[#743E49]">Toko Skincare (10 Kategori)</button></li>
              <li><button type="button" onClick={() => navigate('/makeup')} className="hover:text-[#743E49]">Toko Make Up (26 Kategori)</button></li>
              <li><button type="button" onClick={() => navigate('/promo')} className="hover:text-[#743E49]">Promo &amp; Skincare Sets</button></li>
              <li><button type="button" onClick={() => navigate('/checkout')} className="hover:text-[#743E49]">Keranjang &amp; Lacak Pesanan</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#765747]">Edukasi &amp; Akun</h4>
            <ul className="mt-3 space-y-2 text-xs text-[#5C514B]">
              <li><button type="button" onClick={() => navigate('/beauty-guide')} className="hover:text-[#743E49]">Skin Type Quiz &amp; Routine Builder</button></li>
              <li><button type="button" onClick={() => navigate('/consultant')} className="hover:text-[#743E49]">Konsultasi Beauty Consultant</button></li>
              <li><button type="button" onClick={() => navigate('/account')} className="hover:text-[#743E49]">Membership &amp; Points Ledger</button></li>
              <li><button type="button" onClick={() => navigate('/auth')} className="hover:text-[#743E49]">Masuk / Daftar Akun</button></li>
              <li><button type="button" onClick={() => setRoleDialogOpen(true)} className="hover:text-[#743E49]">Portal Staf / Admin / Owner</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#765747]">Kebijakan &amp; Kontak</h4>
            <ul className="mt-3 space-y-2 text-xs text-[#5C514B]">
              <li>Layanan Pelanggan: halo@ranum.id</li>
              <li>Operasional: Senin–Sabtu 09:00–18:00 WIB</li>
              <li>Kebijakan Privasi &amp; Retur/Refund</li>
              <li>Syarat &amp; Ketentuan Layanan</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#E5D9CC] py-4">
          <div className="ranum-container flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E635E]">
            <span>&copy; 2026 RANUM Beauty Commerce Platform. Seluruh hak cipta dilindungi.</span>
            <span>Edukasi produk kosmetik — tidak menggantikan diagnosis atau perawatan medis dokter kulit.</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi mobile"
        className="no-print fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#E5D9CC] bg-white/95 py-2 backdrop-blur-md lg:hidden"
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
                active ? 'text-[#743E49]' : 'text-[#6E635E]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Search Modal */}
      <ModalDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Cari di RANUM Beauty"
        subtitle="Cari nama produk, kategori skincare/makeup, key ingredients, atau kode shade"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl border border-[#D7C0A8] bg-[#F8F4EE] px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[#765747]" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Contoh: Ceramide, Cushion, Lip Tint, Mascara, Blush On, Sunscreen..."
              className="w-full bg-transparent text-sm text-[#302A28] outline-none placeholder:text-[#8E827B]"
            />
          </div>

          {!searchQuery.trim() ? (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#765747]">Pencarian Terakhir</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className="rounded-full border border-[#E5D9CC] bg-[#FAF7F3] px-3 py-1 text-xs text-[#302A28] hover:border-[#743E49]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#765747]">Populer di RANUM</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {['Cushion', 'Foundation', 'Lip Tint', 'Eyeshadow', 'Niacinamide', 'Ceramide'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className="rounded-full bg-[#F4EAEC] px-3 py-1 text-xs font-semibold text-[#743E49]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="rounded-xl border border-[#E5D9CC] bg-[#FAF7F3] p-6 text-center">
              <p className="text-sm font-semibold text-[#302A28]">
                Produk untuk &ldquo;{searchQuery}&rdquo; belum ditemukan.
              </p>
              <p className="mt-1 text-xs text-[#6E635E]">
                Coba gunakan kata kunci kategori atau tanyakan langsung ke Beauty Consultant kami.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/consultant');
                }}
                className="mt-3 rounded-lg bg-[#743E49] px-4 py-2 text-xs font-semibold text-white"
              >
                Tanya Beauty Consultant
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EFE6DC]">
              {searchResults.slice(0, 12).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    addRecentSearch(searchQuery);
                    setSearchOpen(false);
                    navigate(`/product/${p.slug}`);
                  }}
                  className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-[#FAF7F3]"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="h-12 w-12 rounded-lg bg-[#FAF6F0] object-contain p-1"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-[#302A28]">{p.name}</div>
                    <div className="text-xs text-[#6E635E]">
                      {p.storeLine === 'skincare' ? 'Toko Skincare' : `Toko Make Up · ${p.makeupGroup}`} · {p.category}
                    </div>
                  </div>
                  <div className="tnum text-sm font-bold text-[#743E49]">{formatIDR(p.variants[0].price)}</div>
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
                className={`flex w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#743E49] bg-[#F4EAEC]'
                    : 'border-[#E5D9CC] bg-white hover:border-[#B99A83]'
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-[#302A28]">{r.title}</div>
                  <div className="mt-0.5 text-xs text-[#6E635E]">{r.subtitle}</div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    active ? 'bg-[#743E49] text-white' : 'bg-[#E8DCCE] text-[#765747]'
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
              className="text-xs font-semibold text-[#743E49] hover:underline"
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
            <div key={n.id} className="rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-xs text-[#302A28]">{n.title}</strong>
                <span className="text-[11px] text-[#6E635E]">{n.timeAgo}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#6E635E]">{n.body}</p>
            </div>
          ))}
          <div className="pt-2 text-right">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                navigate('/account');
              }}
              className="text-xs font-semibold text-[#743E49] hover:underline"
            >
              Atur Kategori Notifikasi &amp; Web Push &rarr;
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Global Toast Notifications */}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed bottom-20 right-4 z-50 flex flex-col gap-2 lg:bottom-5"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`ranum-toast-enter pointer-events-auto max-w-sm rounded-xl border px-4 py-3 text-xs font-medium shadow-lg ${
              t.type === 'error'
                ? 'border-[#E7B5BC] bg-[#FCECED] text-[#A32A38]'
                : t.type === 'warn'
                  ? 'border-[#EBC687] bg-[#FEF5E6] text-[#74420A]'
                  : t.type === 'success'
                    ? 'border-[#B6DFC7] bg-[#EBF5EF] text-[#1F6B43]'
                    : 'border-[#E5D9CC] bg-white text-[#302A28]'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
};
