import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Download,
  FileEdit,
  FileSpreadsheet,
  FileText,
  FolderTree,
  Gift,
  LayoutDashboard,
  MessageSquare,
  Package,
  Shield,
  Tag,
  Truck,
  Users,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { MAKEUP_CATEGORY_MAP, SKINCARE_CATEGORIES } from '../data/seedData';
import { daysUntil, formatIDR } from '../utils/format';
import { downloadProfessionalExcel, type ReportKind } from '../utils/excelExport';
import { downloadProfessionalPdf } from '../utils/pdfExport';
import { BrandLogo } from '../components/BrandLogo';
import { ConsultantAvatar } from '../components/ConsultantAvatar';
import { CountUpNumber, Reveal, ThemeToggleButton } from '../components/MotionPrimitives';

type AdminTab =
  | 'overview'
  | 'products'
  | 'bundles'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers_staff'
  | 'overload'
  | 'promotions'
  | 'reports'
  | 'reviews_cms';

export const AdminDashboardPage: React.FC = () => {
  const {
    products,
    skincareSets,
    toggleProductPublish,
    updateProductVariantStock,
    updateBundle,
    batches,
    stockMovements,
    adjustBatchStock,
    orders,
    advanceOrderStatus,
    overloadConfig,
    updateOverloadConfig,
    vouchers,
    addVoucher,
    toggleVoucherActive,
    reviews,
    replyReview,
    moderateReview,
    banners,
    publishBanner,
    updateBannerText,
    articles,
    toggleArticleStatus,
    consultants,
    setConsultantStatus,
    consultations,
    loyaltyLedger,
    appendAuditLog,
    navigate,
    setRole,
    currentUserLabel,
    pushToast,
  } = useRanum();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [expandedProdId, setExpandedProdId] = useState<string | null>(products[0]?.id ?? null);
  const [variantImageDrafts, setVariantImageDrafts] = useState<Record<string, string>>({});
  const [bundleDrafts, setBundleDrafts] = useState<
    Record<string, { name: string; bundlePrice: number; stock: number; image: string }>
  >({});
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [maskPii, setMaskPii] = useState<boolean>(true);
  const [overloadDraft, setOverloadDraft] = useState(overloadConfig);
  const [newVcrCode, setNewVcrCode] = useState('');
  const [newVcrVal, setNewVcrVal] = useState(20000);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [bannerTitleDraft, setBannerTitleDraft] = useState(banners[0]?.title ?? '');
  const [bannerSubDraft, setBannerSubDraft] = useState(banners[0]?.subtitle ?? '');

  const totalVariations = useMemo(
    () => products.reduce((acc, p) => acc + p.variants.length, 0),
    [products]
  );
  const lowStockCount = useMemo(
    () => products.flatMap((p) => p.variants).filter((v) => v.stockAvailable <= 10).length,
    [products]
  );
  const nearExpiryCount = useMemo(
    () => batches.filter((b) => daysUntil(b.expiryDate) <= 60).length,
    [batches]
  );
  const pendingPackCount = useMemo(
    () => orders.filter((o) => o.status === 'Payment Confirmed' || o.status === 'Processing' || o.status === 'Packed').length,
    [orders]
  );
  const queuedChatsCount = useMemo(
    () => consultations.filter((c) => c.status === 'queued').length,
    [consultations]
  );

  const uniqueCustomers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; city: string; count: number; total: number }>();
    orders.forEach((o) => {
      const prev = map.get(o.customerName);
      if (prev) {
        prev.count += 1;
        prev.total += o.totalAmount;
      } else {
        map.set(o.customerName, {
          name: o.customerName,
          phone: o.customerPhone,
          city: o.cityProvince,
          count: 1,
          total: o.totalAmount,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const menu: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'overview', label: 'Dashboard Operasional', icon: LayoutDashboard },
    { id: 'products', label: 'Produk & Variasi', icon: Box, badge: `${totalVariations}` },
    { id: 'bundles', label: 'Manajemen Bundle', icon: Gift, badge: `${skincareSets.length}` },
    { id: 'categories', label: 'Manajemen Kategori', icon: FolderTree, badge: '36' },
    { id: 'inventory', label: 'Stok FEFO & Batch', icon: Package, badge: `${nearExpiryCount}!` },
    { id: 'orders', label: 'Pesanan & Fulfillment', icon: Truck, badge: `${orders.length}` },
    { id: 'customers_staff', label: 'Pelanggan & 10 Konsultan', icon: Users, badge: `${consultants.length}` },
    { id: 'overload', label: 'Shipping Overload', icon: AlertTriangle, badge: overloadConfig.active ? 'ON' : 'OFF' },
    { id: 'promotions', label: 'Promosi & Voucher', icon: Tag, badge: `${vouchers.length}` },
    { id: 'reports', label: 'Laporan PDF & Excel', icon: FileSpreadsheet },
    { id: 'reviews_cms', label: 'Ulasan & CMS Konten', icon: FileEdit },
  ];

  const handleAdminExport = async (
    kind: Extract<ReportKind, 'orders' | 'products' | 'inventory' | 'customers' | 'consultant'>,
    format: 'excel' | 'pdf'
  ) => {
    const key = `${kind}-${format}`;
    try {
      setExportingKey(key);
      const payload = {
        kind,
        exportedBy: `${currentUserLabel} (Admin Operasional)`,
        role: 'Admin Operasional',
        periodLabel: 'Des 2026',
        filterSummary: `Scope=Operasional, MaskPII=${maskPii ? 'Ya' : 'Tidak'}`,
        products,
        orders,
        batches,
        movements: stockMovements,
        consultants,
        consultations,
        loyaltyLedger,
        maskPii,
      };
      const fname =
        format === 'excel'
          ? await downloadProfessionalExcel(payload)
          : await downloadProfessionalPdf(payload);
      appendAuditLog(
        'Export',
        format === 'excel' ? 'ADMIN_DOWNLOAD_XLSX' : 'ADMIN_DOWNLOAD_PDF',
        `Admin mengunduh laporan ${fname} (Data PDF & Excel 100% identik)`
      );
      pushToast('success', `Laporan resmi ${fname} berhasil diunduh.`);
    } catch {
      pushToast('error', `Gagal mengekspor laporan ${format.toUpperCase()}.`);
    } finally {
      setExportingKey(null);
    }
  };

  return (
    <div className="ranum-page-enter min-h-dvh bg-[#FBF7F2] text-[#3A2623] lg:grid lg:grid-cols-[262px_1fr]">
      {/* Dusty Rose Brand-Harmonized Operational Sidebar */}
      <aside className="flex flex-col justify-between border-b border-[#EADCD1] bg-[#FFFDFB] p-4 lg:border-b-0 lg:border-r">
        <div>
          <div className="border-b border-[#F3E9E1] pb-3.5">
            <div className="flex items-center justify-between">
              <BrandLogo variant="secondary" className="h-7 w-auto object-contain" />
              <button
                type="button"
                onClick={() => {
                  setRole('customer');
                  navigate('/');
                }}
                className="ranum-btn inline-flex items-center gap-1 rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-2.5 py-1 text-[10.5px] font-semibold text-[#7A655E] hover:border-[#B86B78] hover:text-[#B86B78]"
              >
                <ArrowLeft className="h-3 w-3" /> Toko
              </button>
            </div>
            <span className="mt-2 inline-block rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B86B78]">
              Admin Operasional
            </span>
          </div>

          <nav className="mt-3 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {menu.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`ranum-btn flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                    active ? 'bg-[#FCF3F5] text-[#B86B78]' : 'text-[#7A655E] hover:bg-[#FBF7F2] hover:text-[#3A2623]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge && (
                    <span
                      className={`tnum rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active ? 'bg-[#B86B78] text-white' : 'bg-[#F3E9E1] text-[#9E727F]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-4 hidden border-t border-[#F3E9E1] pt-3 text-[11px] text-[#7A655E] lg:block">
          <div className="flex items-center gap-1.5 font-bold text-[#3A2623]">
            <Shield className="h-3.5 w-3.5 text-[#1F6B43]" /> {currentUserLabel}
          </div>
          <div>Admin Operasional &middot; 2FA Aktif</div>
          <p className="mt-1 text-[10px] leading-snug text-[#9A857E]">
            RBAC: HPP &amp; manajemen akun Owner dibatasi. Audit log bersifat append-only.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADCD1] bg-[#FFFDFB] px-6 py-4">
          <div>
            <h1 className="font-editorial text-2xl font-semibold text-[#3A2623]">
              Admin Management System &mdash; Operasional RANUM
            </h1>
            <p className="text-[11px] text-[#7A655E]">
              Gudang Jakarta &middot; Mode Pengeluaran FEFO &middot; {products.length} Produk ({totalVariations} Variasi) &middot; {consultants.length} Konsultan
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={() => setRole('owner')}
              className="ranum-btn rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-4 py-1.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
            >
              Beralih ke Owner Dashboard
            </button>
          </div>
        </header>

        <div key={tab} className="ranum-page-enter flex-1 space-y-5 p-6">
          {/* Asymmetric Operational Pulse Ribbon (Clean Scannable Hierarchy, Non-Boxy) */}
          <Reveal variant="fade">
            <section className="grid gap-4 overflow-hidden rounded-[26px] border border-[#E5C5CC] bg-[#FFFDFB] lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-3 bg-gradient-to-br from-[#FCF0F3] via-[#F7E5EA] to-[#F3E6DA] p-5 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9B515F]">
                    Operasional Hari Ini
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      overloadConfig.active ? 'bg-[#FEF5E6] text-[#9A5B13]' : 'bg-[#EBF5EF] text-[#1F6B43]'
                    }`}
                  >
                    Overload: {overloadConfig.active ? 'AKTIF' : 'NORMAL'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <div className="font-editorial text-4xl font-bold text-[#3A2623]">
                      <CountUpNumber value={125 + orders.length} /> <span className="font-sans text-xs font-semibold text-[#7A655E]">Pesanan</span>
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-[#1F6B43]">Rp44,8 Jt &middot; +12% vs kemarin</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-[#B86B78]">
                      <CountUpNumber value={pendingPackCount} suffix=" Pack" />
                    </div>
                    <div className="text-[10.5px] text-[#7A655E]">Siap kemas FEFO</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 divide-y divide-[#F3E9E1] sm:grid-cols-4 sm:divide-x sm:divide-y-0 lg:col-span-8">
                <div className="flex flex-col justify-center p-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#9E727F]">Variasi Aktif</div>
                  <div className="mt-1 text-xl font-bold text-[#3A2623]">
                    <CountUpNumber value={totalVariations} suffix=" SKU" />
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#7A655E]">{lowStockCount} stok rendah</div>
                </div>
                <div className="flex flex-col justify-center p-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#9E727F]">Paket Bundle</div>
                  <div className="mt-1 text-xl font-bold text-[#B86B78]">
                    <CountUpNumber value={skincareSets.filter((b) => b.active).length} suffix={`/${skincareSets.length} Aktif`} />
                  </div>
                  <button type="button" onClick={() => setTab('bundles')} className="mt-0.5 text-left text-[11px] font-semibold text-[#B86B78] hover:underline">
                    Kelola aset bundle &rarr;
                  </button>
                </div>
                <div className="flex flex-col justify-center p-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#9E727F]">FEFO Expiry &lt;60h</div>
                  <div className="mt-1 text-xl font-bold text-[#A32A38]">
                    <CountUpNumber value={nearExpiryCount} suffix=" Batch" />
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#7A655E]">Prioritas keluar dulu</div>
                </div>
                <div className="flex flex-col justify-center p-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#9E727F]">Konsultan Online</div>
                  <div className="mt-1 text-xl font-bold text-[#1F6B43]">
                    <CountUpNumber value={consultants.filter((c) => c.status === 'online').length} suffix={`/${consultants.length}`} />
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#7A655E]">{queuedChatsCount} antrean live chat</div>
                </div>
              </div>
            </section>
          </Reveal>

          {/* BUNDLE & VISUAL ASSET MANAGEMENT TAB (Section 2 & 5) */}
          {tab === 'bundles' && (
            <section className="space-y-4 rounded-[26px] border border-[#EADCD1] bg-[#FFFDFB] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#3A2623]">
                    Manajemen Paket Bundle &amp; Aset Visual ({skincareSets.length} Paket)
                  </h2>
                  <p className="text-xs text-[#7A655E]">
                    Perbarui gambar HD, harga bundle, stok set, dan status aktif setiap paket tanpa mengubah kalkulasi diskon maupun checkout.
                  </p>
                </div>
                <span className="rounded-full bg-[#FCF3F5] px-3 py-1 text-[11px] font-bold text-[#B86B78]">
                  Sinkron Real-Time ke Storefront &amp; Promo
                </span>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {skincareSets.map((b) => {
                  const draft = bundleDrafts[b.id] ?? {
                    name: b.name,
                    bundlePrice: b.bundlePrice,
                    stock: b.stock,
                    image: b.image,
                  };
                  const updateDraft = (patch: Partial<typeof draft>) =>
                    setBundleDrafts((prev) => ({ ...prev, [b.id]: { ...draft, ...patch } }));
                  return (
                    <div
                      key={b.id}
                      className="flex flex-col gap-4 rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-4 sm:flex-row"
                    >
                      <div className="sm:w-44 sm:shrink-0">
                        <img
                          src={draft.image}
                          alt={b.name}
                          className="aspect-[4/3] w-full rounded-xl border border-[#EADCD1] bg-white object-cover"
                        />
                        <div className="mt-2 flex items-center justify-between text-[10.5px]">
                          <span className="rounded-full bg-[#B86B78] px-2 py-0.5 font-bold text-white">
                            Hemat {b.savePercent}%
                          </span>
                          <span className="font-semibold text-[#9E727F]">{b.productIds.length} produk</span>
                        </div>
                      </div>

                      <div className="flex-1 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#B86B78]">
                            {b.bundleCategory ?? 'Bundle'}
                          </span>
                          <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold">
                            <span>{b.active ? 'Aktif' : 'Nonaktif'}</span>
                            <input
                              type="checkbox"
                              checked={b.active}
                              onChange={() => updateBundle(b.id, { active: !b.active })}
                              className="ranum-toggle"
                            />
                          </label>
                        </div>

                        <input
                          type="text"
                          value={draft.name}
                          onChange={(e) => updateDraft({ name: e.target.value })}
                          aria-label={`Nama bundle ${b.id}`}
                          className="w-full rounded-xl border border-[#EADCD1] bg-white px-3 py-1.5 font-semibold text-[#3A2623]"
                        />
                        <div className="text-[11px] text-[#7A655E]">Isi: {b.subtitle}</div>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[10px] font-semibold text-[#9E727F]">Harga Bundle (IDR)</span>
                            <input
                              type="number"
                              value={draft.bundlePrice}
                              onChange={(e) => updateDraft({ bundlePrice: Number(e.target.value) })}
                              className="tnum mt-0.5 w-full rounded-lg border border-[#EADCD1] bg-white px-2.5 py-1.5 font-semibold"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[10px] font-semibold text-[#9E727F]">Stok Paket</span>
                            <input
                              type="number"
                              value={draft.stock}
                              onChange={(e) => updateDraft({ stock: Number(e.target.value) })}
                              className="tnum mt-0.5 w-full rounded-lg border border-[#EADCD1] bg-white px-2.5 py-1.5 font-semibold"
                            />
                          </label>
                        </div>

                        <label className="block">
                          <span className="text-[10px] font-semibold text-[#9E727F]">Path Gambar HD Bundle</span>
                          <input
                            type="text"
                            value={draft.image}
                            onChange={(e) => updateDraft({ image: e.target.value })}
                            className="mt-0.5 w-full rounded-lg border border-[#EADCD1] bg-white px-2.5 py-1.5 font-mono text-[10.5px]"
                          />
                        </label>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10.5px] text-[#7A655E]">
                            Normal: <strong className="tnum">{formatIDR(b.normalPrice)}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateBundle(b.id, {
                                name: draft.name,
                                bundlePrice: draft.bundlePrice,
                                stock: draft.stock,
                                image: draft.image,
                              })
                            }
                            className="ranum-btn rounded-full bg-[#B86B78] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#9B515F]"
                          >
                            Simpan Perubahan
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* OVERVIEW / PRODUCTS & VARIATION MANAGEMENT TAB (Section 6) */}
          {(tab === 'overview' || tab === 'products') && (
            <section className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-sans text-sm font-bold text-[#3A2623]">
                    Manajemen Produk, Variasi Formula, Shade &amp; Gambar Variasi
                  </h2>
                  <p className="text-[11px] text-[#7A655E]">
                    Klik &ldquo;Kelola Variasi&rdquo; pada produk untuk memperbarui harga, stok, status aktif, atau path gambar tiap variasi secara langsung.
                  </p>
                </div>
                {tab === 'overview' && (
                  <button
                    type="button"
                    onClick={() => setTab('products')}
                    className="text-xs font-bold text-[#B86B78] hover:underline"
                  >
                    Lihat Semua {products.length} Produk &rarr;
                  </button>
                )}
              </div>
              <div tabIndex={0} role="region" aria-label="Tabel produk dan variasi" className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#EADCD1] bg-[#FBF7F2] text-left text-[10.5px] uppercase text-[#9E727F]">
                      <th className="p-2.5">Produk &amp; BPOM</th>
                      <th className="p-2.5">Kategori</th>
                      <th className="p-2.5">Jumlah Variasi</th>
                      <th className="p-2.5 text-right">Harga Mulai</th>
                      <th className="p-2.5 text-right">Total Stok</th>
                      <th className="p-2.5">Publikasi</th>
                      <th className="p-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3E9E1]">
                    {products.slice(0, tab === 'overview' ? 6 : products.length).map((p) => {
                      const totalSt = p.variants.reduce((a, v) => a + v.stockAvailable, 0);
                      const minP = Math.min(...p.variants.map((v) => v.price));
                      const isExpanded = expandedProdId === p.id && tab === 'products';
                      return (
                        <React.Fragment key={p.id}>
                          <tr className="hover:bg-[#FCF3F5]/35">
                            <td className="p-2.5">
                              <div className="flex items-center gap-2.5">
                                <img src={p.images[0]} alt={p.name} className="h-10 w-10 rounded-lg bg-[#FBF7F2] object-contain p-0.5" />
                                <div>
                                  <div className="font-bold text-[#3A2623]">{p.name}</div>
                                  <div className="font-mono text-[10px] text-[#7A655E]">{p.bpomCode}</div>
                                </div>
                              </div>
                            </td>
                            <td className="p-2.5">
                              <span className="rounded-full bg-[#FBF7F2] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#9E727F]">
                                {p.storeLine === 'skincare' ? 'Skincare' : `Make Up · ${p.makeupGroup}`} &middot; {p.category}
                              </span>
                            </td>
                            <td className="p-2.5">
                              <span className="tnum font-semibold text-[#B86B78]">{p.variants.length} variasi</span>
                            </td>
                            <td className="tnum p-2.5 text-right font-semibold">{formatIDR(minP)}</td>
                            <td className="tnum p-2.5 text-right font-bold">{totalSt}</td>
                            <td className="p-2.5">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  p.published ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#F3E9E1] text-[#7A655E]'
                                }`}
                              >
                                {p.published ? 'Published' : 'Draft'}
                              </span>
                            </td>
                            <td className="p-2.5 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTab('products');
                                    setExpandedProdId(isExpanded ? null : p.id);
                                  }}
                                  className="ranum-btn rounded-full border border-[#EADCD1] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
                                >
                                  {isExpanded ? 'Tutup Variasi' : 'Kelola Variasi'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleProductPublish(p.id)}
                                  className="ranum-btn rounded-full border border-[#E5C5CC] bg-[#FCF3F5] px-2.5 py-1 text-[10.5px] font-semibold text-[#B86B78]"
                                >
                                  {p.published ? 'Draft' : 'Publish'}
                                </button>
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr>
                              <td colSpan={7} className="bg-[#FBF7F2] p-4">
                                <div className="space-y-2">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B86B78]">
                                    Daftar Variasi &amp; Gambar Variasi — {p.name}
                                  </div>
                                  {p.variants.map((v) => (
                                    <div
                                      key={v.id}
                                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EADCD1] bg-[#FFFDFB] p-3"
                                    >
                                      <div className="flex items-center gap-2.5">
                                        {v.swatchHex && (
                                          <span
                                            className="h-5 w-5 shrink-0 rounded-full border border-black/15"
                                            style={{ backgroundColor: v.swatchHex }}
                                          />
                                        )}
                                        <div>
                                          <div className="font-bold text-[#3A2623]">{v.label}</div>
                                          <div className="font-mono text-[10px] text-[#7A655E]">
                                            SKU: {v.sku} &middot; Stok: {v.stockAvailable} pcs &middot; {formatIDR(v.price)}
                                          </div>
                                        </div>
                                      </div>
                                      <div className="flex flex-wrap items-center gap-2">
                                        <input
                                          type="text"
                                          value={variantImageDrafts[v.id] ?? v.image ?? p.images[0]}
                                          onChange={(e) =>
                                            setVariantImageDrafts((d) => ({ ...d, [v.id]: e.target.value }))
                                          }
                                          placeholder="/images/products/..."
                                          className="w-48 rounded-lg border border-[#EADCD1] bg-[#FBF7F2] px-2.5 py-1 font-mono text-[10.5px]"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateProductVariantStock(
                                              p.id,
                                              v.id,
                                              v.price + 5000,
                                              v.active,
                                              v.stockAvailable + 5,
                                              variantImageDrafts[v.id] ?? v.image ?? p.images[0]
                                            )
                                          }
                                          className="ranum-btn rounded-full bg-[#B86B78] px-3 py-1 text-[10.5px] font-semibold text-white"
                                        >
                                          Simpan (+5 Stok / Gambar)
                                        </button>
                                      </div>
                                    </div>
                                  ))}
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
            </section>
          )}

          {/* CATEGORY MANAGEMENT TAB (Section 9) */}
          {tab === 'categories' && (
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs">
                <h2 className="font-sans text-sm font-bold text-[#3A2623]">
                  Kategori Skincare ({SKINCARE_CATEGORIES.length} Kategori Wajib)
                </h2>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {SKINCARE_CATEGORIES.map((cat) => {
                    const matched = products.filter((p) => p.storeLine === 'skincare' && p.category === cat);
                    const varCnt = matched.reduce((a, p) => a + p.variants.length, 0);
                    return (
                      <div key={cat} className="flex items-center justify-between rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] px-3.5 py-2.5">
                        <strong className="text-[#3A2623]">{cat}</strong>
                        <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10.5px] font-bold text-[#B86B78]">
                          {matched.length} produk &middot; {varCnt} var
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs">
                <h2 className="font-sans text-sm font-bold text-[#3A2623]">
                  Kategori Make Up (12 Face &middot; 8 Eye &middot; 6 Lip = 26 Kategori)
                </h2>
                <div className="mt-3 space-y-3">
                  {(['Face', 'Eyes', 'Lips'] as const).map((grp) => (
                    <div key={grp} className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3">
                      <div className="mb-2 font-bold text-[#B86B78]">
                        {grp} Makeup ({MAKEUP_CATEGORY_MAP[grp].length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {MAKEUP_CATEGORY_MAP[grp].map((sub) => (
                          <span key={sub} className="rounded-full border border-[#EADCD1] bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-[#3A2623]">
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* CUSTOMERS & 10 BEAUTY CONSULTANTS MANAGEMENT TAB (Section 5 & 9) */}
          {tab === 'customers_staff' && (
            <div className="grid gap-5 xl:grid-cols-12">
              <section className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs xl:col-span-5">
                <h2 className="font-sans text-sm font-bold text-[#3A2623]">
                  Manajemen Pelanggan ({uniqueCustomers.length} Pelanggan Aktif)
                </h2>
                <div className="mt-3 space-y-2.5">
                  {uniqueCustomers.map((c) => (
                    <div key={c.name} className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3">
                      <div className="flex items-center justify-between">
                        <strong className="text-[#3A2623]">{c.name}</strong>
                        <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10px] font-bold text-[#B86B78]">
                          {c.count} pesanan
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#7A655E]">
                        {c.phone} &middot; {c.city}
                      </div>
                      <div className="tnum mt-1 font-bold text-[#3A2623]">
                        Total Belanja: {formatIDR(c.total)}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs xl:col-span-7">
                <h2 className="font-sans text-sm font-bold text-[#3A2623]">
                  Manajemen 10 Beauty Consultant &amp; Status Ketersediaan
                </h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {consultants.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-2.5 rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="shrink-0 overflow-hidden rounded-full border border-[#DFC8B2]">
                          <ConsultantAvatar avatarKey={c.avatarKey} size={42} />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-bold text-[#3A2623]">{c.name}</div>
                          <div className="truncate text-[10.5px] text-[#7A655E]">{c.specialization}</div>
                        </div>
                      </div>
                      <select
                        value={c.status}
                        onChange={(e) =>
                          setConsultantStatus(c.id, e.target.value as 'online' | 'busy' | 'offline')
                        }
                        className="rounded-lg border border-[#EADCD1] bg-white px-2 py-1 text-[10.5px] font-semibold text-[#3A2623]"
                      >
                        <option value="online">Online</option>
                        <option value="busy">Busy</option>
                        <option value="offline">Offline</option>
                      </select>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* INVENTORY FEFO TAB */}
          {(tab === 'overview' || tab === 'inventory') && (
            <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-sans text-sm font-bold text-[#3A2623]">
                    Pelacakan Inventaris FEFO, Batch &amp; Kedaluwarsa
                  </h2>
                  <p className="text-[11px] text-[#7A655E]">
                    Aturan pengeluaran First Expired, First Out (FEFO). Batch karantina otomatis diblokir dari checkout.
                  </p>
                </div>
                <span className="rounded-full bg-[#FCF3F5] px-3 py-1 text-[10.5px] font-bold text-[#B86B78]">
                  FEFO Aktif
                </span>
              </div>

              <div tabIndex={0} role="region" aria-label="Tabel batch FEFO" className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#EADCD1] bg-[#FBF7F2] text-left text-[10.5px] uppercase text-[#9E727F]">
                      <th className="p-2.5">Batch</th>
                      <th className="p-2.5">SKU &amp; Produk</th>
                      <th className="p-2.5">Kedaluwarsa</th>
                      <th className="p-2.5 text-right">Tersedia</th>
                      <th className="p-2.5 text-right">Reservasi</th>
                      <th className="p-2.5 text-right">Karantina</th>
                      <th className="p-2.5">Status FEFO</th>
                      <th className="p-2.5 text-right">Aksi Gudang</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3E9E1]">
                    {batches.map((b) => {
                      const rem = daysUntil(b.expiryDate);
                      return (
                        <tr key={b.id}>
                          <td className="p-2.5 font-mono font-bold">{b.batchNumber}</td>
                          <td className="p-2.5">
                            <strong>{b.sku}</strong> &middot; {b.productName}
                            <div className="text-[10.5px] text-[#7A655E]">{b.variantLabel}</div>
                          </td>
                          <td
                            className={`p-2.5 font-mono font-semibold ${
                              rem < 30 ? 'text-[#A32A38]' : rem < 70 ? 'text-[#9A5B13]' : 'text-[#3A2623]'
                            }`}
                          >
                            {b.expiryDate} ({rem}h)
                          </td>
                          <td className="tnum p-2.5 text-right font-bold">{b.qtyAvailable}</td>
                          <td className="tnum p-2.5 text-right">{b.qtyReserved}</td>
                          <td className="tnum p-2.5 text-right font-bold text-[#A32A38]">{b.qtyQuarantine}</td>
                          <td className="p-2.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                b.blockedForSale
                                  ? 'bg-[#FCECED] text-[#A32A38]'
                                  : rem < 70
                                    ? 'bg-[#FEF5E6] text-[#9A5B13]'
                                    : 'bg-[#EBF5EF] text-[#1F6B43]'
                              }`}
                            >
                              {b.blockedForSale ? 'Diblokir Jual' : rem < 70 ? 'Prioritas FEFO #1' : 'Aktif'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => adjustBatchStock(b.id, 'IN', 10, 'Restock masuk gudang (+10 pcs)')}
                                className="ranum-btn rounded-full border border-[#EADCD1] px-2.5 py-1 text-[10.5px] font-semibold hover:bg-[#EBF5EF]"
                              >
                                +10 Masuk
                              </button>
                              <button
                                type="button"
                                disabled={b.qtyAvailable === 0}
                                onClick={() => adjustBatchStock(b.id, 'QUARANTINE', 2, 'Karantina QC / mendekati kedaluwarsa')}
                                className="ranum-btn rounded-full border border-[#E7C3C7] px-2.5 py-1 text-[10.5px] font-semibold text-[#A32A38] disabled:opacity-40"
                              >
                                Karantina
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3 text-[11px] text-[#7A655E]">
                <strong className="text-[#3A2623]">Riwayat Mutasi Stok Terbaru:</strong>
                <ul className="mt-1 space-y-1">
                  {stockMovements.slice(0, 4).map((m) => (
                    <li key={m.id}>
                      <span className="font-mono">{m.timestamp}</span> &middot; <strong className="text-[#3A2623]">{m.batchNumber}</strong> ({m.sku}) &middot;{' '}
                      <span className="font-bold text-[#B86B78]">{m.type} ({m.qtyDelta > 0 ? `+${m.qtyDelta}` : m.qtyDelta})</span> — {m.reason}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* ORDERS & FULFILLMENT TAB */}
          {(tab === 'overview' || tab === 'orders') && (
            <section className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="font-sans text-sm font-bold text-[#3A2623]">Manajemen Pesanan &amp; Fulfillment</h2>
                  <p className="text-[11px] text-[#7A655E]">
                    Resi/AWB diterbitkan melalui proses Create Shipment integrasi ekspedisi resmi.
                  </p>
                </div>
              </div>
              <div tabIndex={0} role="region" aria-label="Tabel fulfillment pesanan" className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#EADCD1] bg-[#FBF7F2] text-left text-[10.5px] uppercase text-[#9E727F]">
                      <th className="p-2.5">Order &amp; Pembeli</th>
                      <th className="p-2.5">Pembayaran</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5">Ekspedisi &amp; AWB</th>
                      <th className="p-2.5 text-right">Total</th>
                      <th className="p-2.5 text-right">Aksi Fulfillment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3E9E1]">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="p-2.5">
                          <strong className="font-mono">#{o.id}</strong>
                          <div className="text-[10.5px] text-[#7A655E]">{o.customerName} &middot; {o.cityProvince}</div>
                        </td>
                        <td className="p-2.5">
                          <span className="rounded-full bg-[#EBF5EF] px-2.5 py-0.5 text-[10px] font-bold text-[#1F6B43]">
                            {o.paymentStatus} &middot; {o.paymentMethod}
                          </span>
                        </td>
                        <td className="p-2.5">
                          <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10px] font-bold text-[#B86B78]">
                            {o.status}
                          </span>
                        </td>
                        <td className="p-2.5 font-mono text-[11px]">
                          <div>{o.serviceName}</div>
                          <div className={o.awb ? 'text-[#1F6B43]' : 'italic text-[#9A5B13]'}>
                            {o.awb ?? 'Resi belum tersedia'}
                          </div>
                        </td>
                        <td className="tnum p-2.5 text-right font-bold">{formatIDR(o.totalAmount)}</td>
                        <td className="p-2.5 text-right">
                          <div className="flex justify-end gap-1.5">
                            {!o.awb && o.status !== 'Return Requested' && (
                              <button
                                type="button"
                                onClick={() =>
                                  advanceOrderStatus(o.id, 'Shipped', 'Shipment dibuat via API ekspedisi', true)
                                }
                                className="ranum-btn rounded-full bg-[#B86B78] px-3 py-1 text-[10.5px] font-semibold text-white"
                              >
                                Buat Shipment &amp; AWB
                              </button>
                            )}
                            {o.awb && o.status !== 'Completed' && o.status !== 'Refunded' && (
                              <button
                                type="button"
                                onClick={() =>
                                  advanceOrderStatus(o.id, 'Completed', 'Pesanan diterima & poin loyalty masuk')
                                }
                                className="ranum-btn rounded-full border border-[#1F6B43] px-3 py-1 text-[10.5px] font-semibold text-[#1F6B43]"
                              >
                                Selesaikan (+Poin)
                              </button>
                            )}
                            {o.status === 'Return Requested' && (
                              <button
                                type="button"
                                onClick={() =>
                                  advanceOrderStatus(o.id, 'Refunded', 'Retur diverifikasi & refund diproses')
                                }
                                className="ranum-btn rounded-full border border-[#A32A38] px-3 py-1 text-[10.5px] font-semibold text-[#A32A38]"
                              >
                                Proses Refund
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* SHIPPING OVERLOAD CONTROL PANEL */}
          {tab === 'overload' && (
            <section className="max-w-3xl space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-6 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-sans text-base font-bold text-[#3A2623]">Shipping Overload Management</h2>
                  <p className="text-[11px] text-[#7A655E]">
                    Perubahan langsung tampil sebagai banner di Homepage &amp; halaman Checkout sebelum customer membayar.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={overloadDraft.active}
                    onChange={(e) => setOverloadDraft({ ...overloadDraft, active: e.target.checked })}
                    className="ranum-checkbox"
                  />
                  {overloadDraft.active ? 'STATUS: OVERLOAD AKTIF' : 'STATUS: NORMAL'}
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold">Mulai Periode</label>
                  <input
                    type="date"
                    value={overloadDraft.startDate}
                    onChange={(e) => setOverloadDraft({ ...overloadDraft, startDate: e.target.value })}
                    className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Selesai Periode</label>
                  <input
                    type="date"
                    value={overloadDraft.endDate}
                    onChange={(e) => setOverloadDraft({ ...overloadDraft, endDate: e.target.value })}
                    className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Maks. Estimasi Regular (Hari)</label>
                  <input
                    type="number"
                    min={2}
                    max={7}
                    value={overloadDraft.maxRegularDays}
                    onChange={(e) =>
                      setOverloadDraft({
                        ...overloadDraft,
                        maxRegularDays: Number(e.target.value),
                        extraDays: Math.max(0, Number(e.target.value) - 2),
                      })
                    }
                    className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Pesan Pemberitahuan Customer (Banner Checkout)</label>
                <textarea
                  rows={3}
                  value={overloadDraft.bannerMessage}
                  onChange={(e) => setOverloadDraft({ ...overloadDraft, bannerMessage: e.target.value })}
                  className="w-full rounded-xl border border-[#EADCD1] p-3"
                />
              </div>

              <button
                type="button"
                onClick={() => updateOverloadConfig(overloadDraft)}
                className="ranum-btn rounded-full bg-[#B86B78] px-6 py-2.5 font-semibold text-white hover:bg-[#9B515F]"
              >
                Simpan &amp; Sinkronkan ke Checkout Storefront
              </button>
            </section>
          )}

          {/* PROMOTIONS TAB */}
          {tab === 'promotions' && (
            <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs">
              <h2 className="font-sans text-sm font-bold text-[#3A2623]">Promosi, Voucher &amp; Campaign</h2>
              <form
                className="flex flex-wrap gap-2 rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newVcrCode.trim()) return;
                  addVoucher({
                    code: newVcrCode.trim().toUpperCase(),
                    title: `Promo Khusus ${newVcrCode.trim().toUpperCase()}`,
                    type: 'nominal',
                    value: newVcrVal,
                    minPurchase: 150000,
                    eligibleTier: 'All',
                    quotaTotal: 150,
                    startDate: '2026-12-27',
                    endDate: '2027-01-31',
                    active: true,
                    description: `Potongan langsung ${formatIDR(newVcrVal)} untuk minimal belanja Rp150.000.`,
                  });
                  setNewVcrCode('');
                }}
              >
                <input
                  value={newVcrCode}
                  onChange={(e) => setNewVcrCode(e.target.value)}
                  placeholder="Kode voucher baru (mis. NEWYEAR27)"
                  className="flex-1 rounded-xl border border-[#EADCD1] bg-white px-3 py-2 font-mono uppercase"
                />
                <input
                  type="number"
                  value={newVcrVal}
                  onChange={(e) => setNewVcrVal(Number(e.target.value))}
                  className="w-36 rounded-xl border border-[#EADCD1] bg-white px-3 py-2"
                />
                <button type="submit" className="ranum-btn rounded-full bg-[#B86B78] px-5 py-2 font-semibold text-white">
                  + Buat Voucher
                </button>
              </form>

              <div className="space-y-2">
                {vouchers.map((v) => (
                  <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F3E9E1] p-3">
                    <div>
                      <strong className="font-mono text-sm">{v.code}</strong> &middot; {v.title} ({v.eligibleTier})
                      <div className="text-[11px] text-[#7A655E]">
                        Kuota {v.quotaUsed}/{v.quotaTotal} &middot; Min. {formatIDR(v.minPurchase)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleVoucherActive(v.id)}
                      className={`ranum-btn rounded-full px-3 py-1 font-bold ${
                        v.active ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#F3E9E1] text-[#7A655E]'
                      }`}
                    >
                      {v.active ? 'Aktif (Klik Nonaktifkan)' : 'Nonaktif'}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* OPERATIONAL REPORTS TAB (5 REPORTS — 100% IDENTICAL PDF & EXCEL) */}
          {tab === 'reports' && (
            <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-sans text-base font-bold text-[#3A2623]">
                    Pusat Laporan Operasional Admin (PDF &amp; Excel 100% Sinkron)
                  </h2>
                  <p className="text-[11px] text-[#7A655E]">
                    Dokumen PDF terstruktur (berlogo RANUM, spacing lega &amp; proporsional, header tabel berulang, footer nomor halaman) identik 100% dengan Excel (.xlsx).
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-3.5 py-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={maskPii}
                    onChange={(e) => setMaskPii(e.target.checked)}
                    className="ranum-checkbox"
                  />
                  Masking Data Pribadi (PII)
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {(
                  [
                    {
                      kind: 'orders',
                      title: 'Laporan Pesanan & Fulfillment',
                      desc: 'Order ID, Invoice, tanggal, customer, ekspedisi, AWB resmi, dampak overload, status, ongkir & total Rupiah.',
                    },
                    {
                      kind: 'products',
                      title: 'Laporan Produk & Variasi',
                      desc: 'Seluruh 36 produk & seluruh variasi formula/shade, SKU, harga jual, stok tersedia, dan status publikasi.',
                    },
                    {
                      kind: 'inventory',
                      title: 'Laporan Stok & Batch FEFO',
                      desc: 'Ringkasan gudang, rincian batch kedaluwarsa FEFO, karantina, serta log mutasi stok terbaru.',
                    },
                    {
                      kind: 'customers',
                      title: 'Laporan Pelanggan & Aktivitas',
                      desc: 'Daftar pelanggan aktif, wilayah pengiriman, frekuensi pesanan, total belanja, dan transaksi terakhir.',
                    },
                    {
                      kind: 'consultant',
                      title: 'Laporan 10 Beauty Consultant',
                      desc: 'Spesialisasi, fokus pelatihan internal, total sesi, rata-rata waktu respon, resolusi & rating 10 staf.',
                    },
                  ] as const
                ).map((rep) => (
                  <div key={rep.kind} className="ranum-hover-card flex flex-col justify-between rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-sm text-[#3A2623]">{rep.title}</strong>
                        <span className="rounded-full bg-[#EBF5EF] px-2 py-0.5 text-[10px] font-bold text-[#1F6B43]">
                          PDF = XLSX
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#7A655E]">{rep.desc}</p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        disabled={exportingKey === `${rep.kind}-excel`}
                        onClick={() => handleAdminExport(rep.kind, 'excel')}
                        className="ranum-btn inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#B86B78] py-2 font-semibold text-white hover:bg-[#9B515F] disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {exportingKey === `${rep.kind}-excel` ? 'Proses...' : 'Excel'}
                      </button>
                      <button
                        type="button"
                        disabled={exportingKey === `${rep.kind}-pdf`}
                        onClick={() => handleAdminExport(rep.kind, 'pdf')}
                        className="ranum-btn inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-[#3A2623] bg-white py-2 font-semibold text-[#3A2623] hover:bg-[#FCF3F5] disabled:opacity-50"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {exportingKey === `${rep.kind}-pdf` ? 'Proses...' : 'PDF Resmi'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* REVIEWS MODERATION & CMS CONTENT */}
          {tab === 'reviews_cms' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <section className="space-y-3 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#B86B78]" />
                  <h2 className="font-sans text-sm font-bold text-[#3A2623]">Moderasi Ulasan Customer</h2>
                </div>
                {reviews.map((rev) => (
                  <div key={rev.id} className="space-y-2 rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3.5">
                    <div className="flex justify-between">
                      <strong>{rev.customerName} ({rev.variantLabel}) &middot; ★ {rev.rating}</strong>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold">{rev.moderatedStatus}</span>
                    </div>
                    <p className="italic text-[#3A2623]">&ldquo;{rev.comment}&rdquo;</p>
                    <div className="flex gap-2">
                      <input
                        value={replyDrafts[rev.id] ?? rev.ranumReply ?? ''}
                        onChange={(e) => setReplyDrafts({ ...replyDrafts, [rev.id]: e.target.value })}
                        placeholder="Tulis balasan resmi RANUM..."
                        className="flex-1 rounded-xl border border-[#EADCD1] bg-white px-2.5 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => replyDrafts[rev.id] && replyReview(rev.id, replyDrafts[rev.id])}
                        className="ranum-btn rounded-full bg-[#B86B78] px-3.5 py-1.5 font-semibold text-white"
                      >
                        Balas
                      </button>
                      <button
                        type="button"
                        onClick={() => moderateReview(rev.id, 'flagged', 'Perlu tinjauan pedoman komunitas')}
                        className="ranum-btn rounded-full border border-[#E7C3C7] px-3 py-1.5 font-semibold text-[#A32A38]"
                      >
                        Flag
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs">
                <h2 className="font-sans text-sm font-bold text-[#3A2623]">Content Management System (CMS Homepage &amp; Artikel)</h2>
                <div className="space-y-2 rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3.5">
                  <div className="font-bold text-[#B86B78]">Edit Hero Banner Utama (Live Sync ke Homepage)</div>
                  <input
                    value={bannerTitleDraft}
                    onChange={(e) => setBannerTitleDraft(e.target.value)}
                    className="w-full rounded-xl border border-[#EADCD1] bg-white px-3 py-2 font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={bannerSubDraft}
                    onChange={(e) => setBannerSubDraft(e.target.value)}
                    className="w-full rounded-xl border border-[#EADCD1] bg-white p-2.5"
                  />
                  <button
                    type="button"
                    onClick={() => updateBannerText(banners[0].id, bannerTitleDraft, bannerSubDraft)}
                    className="ranum-btn rounded-full bg-[#3A2623] px-5 py-2 font-semibold text-white"
                  >
                    Simpan Teks Hero Banner
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="font-bold">Daftar Campaign Banner (Draft / Published)</div>
                  {banners.map((b) => (
                    <div key={b.id} className="flex items-center justify-between rounded-xl border border-[#F3E9E1] p-2.5">
                      <div>
                        <strong>{b.title}</strong>
                        <div className="text-[10.5px] text-[#7A655E]">Diperbarui {b.updatedAt} oleh {b.updatedBy}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => publishBanner(b.id)}
                        className={`ranum-btn rounded-full px-3 py-1 text-[10.5px] font-bold ${
                          b.status === 'published' ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#FEF5E6] text-[#9A5B13]'
                        }`}
                      >
                        {b.status === 'published' ? 'Published' : 'Publish'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="font-bold">Artikel Beauty Guide ({articles.length} Artikel)</div>
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {articles.map((a) => (
                      <div key={a.id} className="flex items-center justify-between gap-2.5 rounded-xl border border-[#F3E9E1] p-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={a.coverImage}
                            alt={a.title}
                            className="h-10 w-14 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-[#3A2623]">{a.title}</div>
                            <div className="text-[10px] text-[#7A655E]">
                              {a.category} &middot; {a.readMinutes} mnt &middot; {a.publishedAt}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setRole('customer');
                              navigate(`/article/${a.slug}`);
                            }}
                            className="ranum-btn rounded-full border border-[#EADCD1] px-2.5 py-0.5 text-[10px] font-semibold text-[#3A2623] hover:border-[#B86B78]"
                          >
                            Lihat
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleArticleStatus(a.id)}
                            className={`ranum-btn shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              a.status === 'published' ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#FEF5E6] text-[#9A5B13]'
                            }`}
                          >
                            {a.status}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
