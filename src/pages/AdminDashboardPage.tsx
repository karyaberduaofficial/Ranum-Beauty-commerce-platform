import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Download,
  FileEdit,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Package,
  Shield,
  Tag,
  Truck,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { daysUntil, formatIDR } from '../utils/format';
import { downloadProfessionalExcel, type ReportKind } from '../utils/excelExport';
import { downloadProfessionalPdf } from '../utils/pdfExport';
import { BrandLogo } from '../components/BrandLogo';
import { Reveal } from '../components/MotionPrimitives';

type AdminTab =
  | 'overview'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'overload'
  | 'promotions'
  | 'reports'
  | 'reviews_cms';

export const AdminDashboardPage: React.FC = () => {
  const {
    products,
    toggleProductPublish,
    updateProductVariantStock,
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
    consultations,
    loyaltyLedger,
    appendAuditLog,
    navigate,
    setRole,
    currentUserLabel,
    pushToast,
  } = useRanum();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [maskPii, setMaskPii] = useState<boolean>(true);
  const [overloadDraft, setOverloadDraft] = useState(overloadConfig);
  const [newVcrCode, setNewVcrCode] = useState('');
  const [newVcrVal, setNewVcrVal] = useState(20000);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [bannerTitleDraft, setBannerTitleDraft] = useState(banners[0]?.title ?? '');
  const [bannerSubDraft, setBannerSubDraft] = useState(banners[0]?.subtitle ?? '');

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

  const menu: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'overview', label: 'Dashboard Operasional', icon: LayoutDashboard },
    { id: 'products', label: 'Produk & Shade', icon: Box, badge: `${products.length}` },
    { id: 'inventory', label: 'Inventaris FEFO & Batch', icon: Package, badge: `${nearExpiryCount}!` },
    { id: 'orders', label: 'Pesanan & Fulfillment', icon: Truck, badge: `${orders.length}` },
    { id: 'overload', label: 'Shipping Overload', icon: AlertTriangle, badge: overloadConfig.active ? 'ON' : 'OFF' },
    { id: 'promotions', label: 'Promosi & Voucher', icon: Tag, badge: `${vouchers.length}` },
    { id: 'reports', label: 'Laporan PDF & Excel', icon: FileSpreadsheet },
    { id: 'reviews_cms', label: 'Ulasan & CMS Konten', icon: FileEdit },
  ];

  const handleAdminExport = async (kind: Extract<ReportKind, 'orders' | 'inventory' | 'consultant'>, format: 'excel' | 'pdf') => {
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
    <div className="ranum-page-enter min-h-dvh bg-[#FAF8F5] text-[#302A28] lg:grid lg:grid-cols-[256px_1fr]">
      {/* Mode A Clean Operational Sidebar */}
      <aside className="flex flex-col justify-between border-b border-[#E6DDD3] bg-white p-4 lg:border-b-0 lg:border-r">
        <div>
          <div className="border-b border-[#EFE6DC] pb-3.5">
            <div className="flex items-center justify-between">
              <BrandLogo variant="secondary" className="h-7 w-auto object-contain" />
              <button
                type="button"
                onClick={() => {
                  setRole('customer');
                  navigate('/');
                }}
                className="inline-flex items-center gap-1 rounded-md border border-[#E6DDD3] px-2 py-1 text-[10.5px] font-semibold text-[#554C47] hover:bg-[#FAF8F5]"
              >
                <ArrowLeft className="h-3 w-3" /> Toko
              </button>
            </div>
            <span className="mt-1.5 inline-block rounded-md bg-[#F4EAEC] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#743E49]">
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
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active ? 'bg-[#F4EAEC] text-[#743E49]' : 'text-[#554C47] hover:bg-[#FAF8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge && (
                    <span
                      className={`tnum rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active ? 'bg-[#743E49] text-white' : 'bg-[#EFE6DC] text-[#765747]'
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

        <div className="mt-4 hidden border-t border-[#EFE6DC] pt-3 text-[11px] text-[#6E635E] lg:block">
          <div className="flex items-center gap-1.5 font-bold text-[#302A28]">
            <Shield className="h-3.5 w-3.5 text-[#1F6B43]" /> {currentUserLabel}
          </div>
          <div>Admin Operasional · 2FA Aktif</div>
          <p className="mt-1 text-[10px] leading-snug text-[#8E827B]">
            RBAC: HPP &amp; manajemen akun Owner dibatasi. Audit log tidak dapat dihapus.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DDD3] bg-white px-6 py-3.5">
          <div>
            <h1 className="font-sans text-base font-bold text-[#302A28]">
              Admin Management System &mdash; Operasional Harian RANUM
            </h1>
            <p className="text-[11px] text-[#6E635E]">
              Gudang Jakarta · Mode Pengeluaran FEFO · Setiap perubahan tercatat di Audit Log
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRole('owner')}
              className="rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#302A28]"
            >
              Beralih ke Owner Dashboard
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-5 p-6">
          {/* Operational KPI Strip (PRD §18.1) */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              { label: 'Pesanan Hari Ini', val: `${125 + orders.length}`, note: 'Rp44,8 Jt · +12%', tone: 'ok' },
              { label: 'Perlu Diproses / Pack', val: `${pendingPackCount}`, note: 'Siap kemas FEFO', tone: 'rose' },
              { label: 'Stok Rendah (≤10)', val: `${lowStockCount} SKU`, note: 'Cek reorder', tone: 'warn' },
              { label: 'Batch Expiry <60h', val: `${nearExpiryCount} Batch`, note: 'Prioritas FEFO', tone: 'err' },
              { label: 'Chat Antre', val: `${queuedChatsCount}`, note: 'Monitor Live Chat', tone: 'info' },
              { label: 'Status Overload', val: overloadConfig.active ? 'AKTIF' : 'NORMAL', note: `${overloadConfig.affectedRegions.length} wilayah`, tone: overloadConfig.active ? 'warn' : 'ok' },
            ].map((k, idx) => (
              <Reveal key={k.label} delayMs={idx * 45}>
                <div className="ranum-hover-card h-full rounded-xl border border-[#E6DDD3] bg-white p-3.5">
                  <div className="text-[11px] font-semibold text-[#6E635E]">{k.label}</div>
                  <div className="tnum mt-1 text-xl font-bold text-[#302A28]">{k.val}</div>
                  <span
                    className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      k.tone === 'ok'
                        ? 'bg-[#EBF5EF] text-[#1F6B43]'
                        : k.tone === 'warn'
                          ? 'bg-[#FEF5E6] text-[#9A5B13]'
                          : k.tone === 'err'
                            ? 'bg-[#FCECED] text-[#A32A38]'
                            : k.tone === 'rose'
                              ? 'bg-[#F4EAEC] text-[#743E49]'
                              : 'bg-[#EEF2F8] text-[#2B5282]'
                    }`}
                  >
                    {k.note}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>

          {/* OVERVIEW / PRODUCTS TAB */}
          {(tab === 'overview' || tab === 'products') && (
            <section className="rounded-xl border border-[#E6DDD3] bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-sans text-sm font-bold text-[#302A28]">Manajemen Produk, Varian &amp; Shade</h2>
                  <p className="text-[11px] text-[#6E635E]">
                    Kelola harga jual, stok varian/shade, dan status publikasi. Nilai HPP disembunyikan sesuai hak akses Admin.
                  </p>
                </div>
              </div>
              <div tabIndex={0} role="region" aria-label="Tabel produk dan shade" className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DDD3] bg-[#FAF7F3] text-left text-[10.5px] uppercase text-[#765747]">
                      <th className="p-2.5">Produk &amp; SKU</th>
                      <th className="p-2.5">Kategori</th>
                      <th className="p-2.5">Varian / Shade</th>
                      <th className="p-2.5 text-right">Harga Jual</th>
                      <th className="p-2.5 text-right">Tersedia</th>
                      <th className="p-2.5">Publikasi</th>
                      <th className="p-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EAE1]">
                    {products.slice(0, tab === 'overview' ? 5 : products.length).map((p) => {
                      const v = p.variants[0];
                      return (
                        <tr key={p.id}>
                          <td className="p-2.5">
                            <div className="flex items-center gap-2.5">
                              <img src={p.images[0]} alt={p.name} className="h-9 w-9 rounded-md bg-[#FAF6F0] object-contain p-0.5" />
                              <div>
                                <div className="font-bold">{p.name}</div>
                                <div className="font-mono text-[10px] text-[#6E635E]">{v.sku} · {p.bpomCode}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-2.5">
                            <span className="rounded-full bg-[#EFE6DC] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#765747]">
                              {p.storeLine === 'skincare' ? 'Skincare' : 'Make Up'} · {p.category}
                            </span>
                          </td>
                          <td className="p-2.5">
                            <span className="inline-flex items-center gap-1.5">
                              {v.swatchHex && (
                                <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ backgroundColor: v.swatchHex }} />
                              )}
                              {v.label} ({p.variants.length} var)
                            </span>
                          </td>
                          <td className="tnum p-2.5 text-right font-semibold">{formatIDR(v.price)}</td>
                          <td className="tnum p-2.5 text-right font-bold">{v.stockAvailable}</td>
                          <td className="p-2.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                p.published ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#EFE6DC] text-[#6E635E]'
                              }`}
                            >
                              {p.published ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateProductVariantStock(p.id, v.id, v.price + 5000, v.active)}
                                className="rounded-md border border-[#E6DDD3] px-2 py-1 text-[10.5px] font-semibold hover:bg-[#FAF8F5]"
                              >
                                +Rp5rb
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleProductPublish(p.id)}
                                className="rounded-md border border-[#E6DDD3] px-2 py-1 text-[10.5px] font-semibold text-[#743E49] hover:bg-[#F4EAEC]"
                              >
                                {p.published ? 'Unpublish' : 'Publish'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* INVENTORY FEFO TAB (PRD §18.3) */}
          {(tab === 'overview' || tab === 'inventory') && (
            <section className="rounded-xl border border-[#E6DDD3] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-sans text-sm font-bold text-[#302A28]">
                    Pelacakan Inventaris FEFO, Batch &amp; Kedaluwarsa
                  </h2>
                  <p className="text-[11px] text-[#6E635E]">
                    Aturan pengeluaran First Expired, First Out (FEFO). Batch karantina/kedaluwarsa otomatis diblokir dari checkout.
                  </p>
                </div>
                <span className="rounded-full bg-[#F4EAEC] px-3 py-1 text-[10.5px] font-bold text-[#743E49]">
                  FEFO Aktif
                </span>
              </div>

              <div tabIndex={0} role="region" aria-label="Tabel batch dan kedaluwarsa FEFO" className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DDD3] bg-[#FAF7F3] text-left text-[10.5px] uppercase text-[#765747]">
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
                  <tbody className="divide-y divide-[#F1EAE1]">
                    {batches.map((b) => {
                      const rem = daysUntil(b.expiryDate);
                      return (
                        <tr key={b.id}>
                          <td className="p-2.5 font-mono font-bold">{b.batchNumber}</td>
                          <td className="p-2.5">
                            <strong>{b.sku}</strong> · {b.productName}
                            <div className="text-[10.5px] text-[#6E635E]">{b.variantLabel}</div>
                          </td>
                          <td
                            className={`p-2.5 font-mono font-semibold ${
                              rem < 30 ? 'text-[#A32A38]' : rem < 70 ? 'text-[#9A5B13]' : 'text-[#302A28]'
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
                                className="rounded-md border border-[#E6DDD3] px-2 py-1 text-[10.5px] font-semibold hover:bg-[#EBF5EF]"
                              >
                                +10 Masuk
                              </button>
                              <button
                                type="button"
                                disabled={b.qtyAvailable === 0}
                                onClick={() => adjustBatchStock(b.id, 'QUARANTINE', 2, 'Karantina QC / mendekati kedaluwarsa')}
                                className="rounded-md border border-[#E7C3C7] px-2 py-1 text-[10.5px] font-semibold text-[#A32A38] disabled:opacity-40"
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

              <div className="rounded-lg border border-[#EFE6DC] bg-[#FAF8F5] p-3 text-[11px] text-[#554C47]">
                <strong>Riwayat Mutasi Stok Terbaru:</strong>
                <ul className="mt-1 space-y-1">
                  {stockMovements.slice(0, 4).map((m) => (
                    <li key={m.id}>
                      <span className="font-mono text-[#6E635E]">{m.timestamp}</span> · <strong>{m.batchNumber}</strong> ({m.sku}) ·{' '}
                      <span className="font-bold text-[#743E49]">{m.type} ({m.qtyDelta > 0 ? `+${m.qtyDelta}` : m.qtyDelta})</span> — {m.reason}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* ORDERS & FULFILLMENT TAB (PRD §18.4) */}
          {(tab === 'overview' || tab === 'orders') && (
            <section className="rounded-xl border border-[#E6DDD3] bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="font-sans text-sm font-bold text-[#302A28]">Manajemen Pesanan &amp; Fulfillment</h2>
                  <p className="text-[11px] text-[#6E635E]">
                    Resi/AWB hanya diterbitkan melalui proses Create Shipment integrasi ekspedisi resmi (bukan nomor resi palsu).
                  </p>
                </div>
              </div>
              <div tabIndex={0} role="region" aria-label="Tabel fulfillment pesanan" className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DDD3] bg-[#FAF7F3] text-left text-[10.5px] uppercase text-[#765747]">
                      <th className="p-2.5">Order &amp; Pembeli</th>
                      <th className="p-2.5">Pembayaran</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5">Ekspedisi &amp; AWB</th>
                      <th className="p-2.5 text-right">Total</th>
                      <th className="p-2.5 text-right">Aksi Fulfillment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EAE1]">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="p-2.5">
                          <strong className="font-mono">#{o.id}</strong>
                          <div className="text-[10.5px] text-[#6E635E]">{o.customerName} · {o.cityProvince}</div>
                        </td>
                        <td className="p-2.5">
                          <span className="rounded-full bg-[#EBF5EF] px-2.5 py-0.5 text-[10px] font-bold text-[#1F6B43]">
                            {o.paymentStatus} · {o.paymentMethod}
                          </span>
                        </td>
                        <td className="p-2.5">
                          <span className="rounded-full bg-[#F4EAEC] px-2.5 py-0.5 text-[10px] font-bold text-[#743E49]">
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
                                className="rounded-md bg-[#743E49] px-2.5 py-1 text-[10.5px] font-semibold text-white"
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
                                className="rounded-md border border-[#1F6B43] px-2.5 py-1 text-[10.5px] font-semibold text-[#1F6B43]"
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
                                className="rounded-md border border-[#A32A38] px-2.5 py-1 text-[10.5px] font-semibold text-[#A32A38]"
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

          {/* SHIPPING OVERLOAD CONTROL PANEL (PRD §13.4) */}
          {tab === 'overload' && (
            <section className="max-w-3xl space-y-4 rounded-xl border border-[#E6DDD3] bg-white p-6 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-sans text-base font-bold text-[#302A28]">Shipping Overload Management</h2>
                  <p className="text-[11px] text-[#6E635E]">
                    Perubahan langsung tampil sebagai banner di Homepage &amp; halaman Checkout sebelum customer membayar.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={overloadDraft.active}
                    onChange={(e) => setOverloadDraft({ ...overloadDraft, active: e.target.checked })}
                    className="h-4 w-4 accent-[#743E49]"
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
                    className="w-full rounded-lg border border-[#E6DDD3] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Selesai Periode</label>
                  <input
                    type="date"
                    value={overloadDraft.endDate}
                    onChange={(e) => setOverloadDraft({ ...overloadDraft, endDate: e.target.value })}
                    className="w-full rounded-lg border border-[#E6DDD3] px-3 py-2"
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
                    className="w-full rounded-lg border border-[#E6DDD3] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Pesan Pemberitahuan Customer (Banner Checkout)</label>
                <textarea
                  rows={3}
                  value={overloadDraft.bannerMessage}
                  onChange={(e) => setOverloadDraft({ ...overloadDraft, bannerMessage: e.target.value })}
                  className="w-full rounded-lg border border-[#E6DDD3] p-3"
                />
              </div>

              <button
                type="button"
                onClick={() => updateOverloadConfig(overloadDraft)}
                className="rounded-lg bg-[#743E49] px-5 py-2.5 font-semibold text-white hover:bg-[#5C2E38]"
              >
                Simpan &amp; Sinkronkan ke Checkout Storefront
              </button>
            </section>
          )}

          {/* PROMOTIONS TAB (PRD §15) */}
          {tab === 'promotions' && (
            <section className="space-y-4 rounded-xl border border-[#E6DDD3] bg-white p-5 text-xs">
              <h2 className="font-sans text-sm font-bold text-[#302A28]">Promosi, Voucher &amp; Campaign</h2>
              <form
                className="flex flex-wrap gap-2 rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-3"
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
                  className="flex-1 rounded-lg border border-[#E6DDD3] bg-white px-3 py-2 font-mono uppercase"
                />
                <input
                  type="number"
                  value={newVcrVal}
                  onChange={(e) => setNewVcrVal(Number(e.target.value))}
                  className="w-36 rounded-lg border border-[#E6DDD3] bg-white px-3 py-2"
                />
                <button type="submit" className="rounded-lg bg-[#743E49] px-4 py-2 font-semibold text-white">
                  + Buat Voucher
                </button>
              </form>

              <div className="space-y-2">
                {vouchers.map((v) => (
                  <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE6DC] p-3">
                    <div>
                      <strong className="font-mono text-sm">{v.code}</strong> · {v.title} ({v.eligibleTier})
                      <div className="text-[11px] text-[#6E635E]">
                        Kuota {v.quotaUsed}/{v.quotaTotal} · Min. {formatIDR(v.minPurchase)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleVoucherActive(v.id)}
                      className={`rounded-full px-3 py-1 font-bold ${
                        v.active ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#EFE6DC] text-[#6E635E]'
                      }`}
                    >
                      {v.active ? 'Aktif (Klik Nonaktifkan)' : 'Nonaktif'}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* OPERATIONAL REPORTS TAB (100% IDENTICAL PDF & EXCEL) */}
          {tab === 'reports' && (
            <section className="space-y-4 rounded-xl border border-[#E6DDD3] bg-white p-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-sans text-base font-bold text-[#302A28]">
                    Pusat Laporan Operasional Admin (PDF &amp; Excel 100% Sinkron)
                  </h2>
                  <p className="text-[11px] text-[#6E635E]">
                    Dokumen PDF terstruktur (berlogo RANUM, header tabel berulang, penomoran halaman) dan Excel (.xlsx) dibangun dari dataset kanonik identik. Laporan keuangan HPP hanya tersedia pada akses Owner.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={maskPii}
                    onChange={(e) => setMaskPii(e.target.checked)}
                    className="ranum-checkbox"
                  />
                  Masking Data Pribadi (PII)
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {(
                  [
                    {
                      kind: 'orders',
                      title: 'Laporan Pesanan & Fulfillment',
                      desc: 'Order ID, Invoice, tanggal, customer, ekspedisi, AWB resmi, dampak overload, status, ongkir & total Rupiah.',
                    },
                    {
                      kind: 'inventory',
                      title: 'Laporan Inventaris & Batch FEFO',
                      desc: 'Ringkasan gudang, rincian batch kedaluwarsa FEFO, karantina, serta log mutasi stok terbaru.',
                    },
                    {
                      kind: 'consultant',
                      title: 'Laporan Kinerja & SLA Konsultan',
                      desc: 'Spesialisasi, sertifikasi, total sesi, rata-rata waktu respon, resolusi & rating Beauty Consultant.',
                    },
                  ] as const
                ).map((rep) => (
                  <div key={rep.kind} className="flex flex-col justify-between rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-sm text-[#302A28]">{rep.title}</strong>
                        <span className="rounded-md bg-[#EBF5EF] px-2 py-0.5 text-[10px] font-bold text-[#1F6B43]">
                          PDF = XLSX
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#6E635E]">{rep.desc}</p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        disabled={exportingKey === `${rep.kind}-excel`}
                        onClick={() => handleAdminExport(rep.kind, 'excel')}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#743E49] py-2 font-semibold text-white hover:bg-[#5C2E38] disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {exportingKey === `${rep.kind}-excel` ? 'Proses...' : 'Excel'}
                      </button>
                      <button
                        type="button"
                        disabled={exportingKey === `${rep.kind}-pdf`}
                        onClick={() => handleAdminExport(rep.kind, 'pdf')}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#302A28] bg-white py-2 font-semibold text-[#302A28] hover:bg-[#EFE6DC]/50 disabled:opacity-50"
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

          {/* REVIEWS MODERATION & CMS CONTENT (PRD §16 & §18.7) */}
          {tab === 'reviews_cms' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <section className="space-y-3 rounded-xl border border-[#E6DDD3] bg-white p-5 text-xs">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#743E49]" />
                  <h2 className="font-sans text-sm font-bold text-[#302A28]">Moderasi Ulasan Customer</h2>
                </div>
                <p className="text-[11px] text-[#6E635E]">
                  Admin tidak boleh mengedit teks asli ulasan pembeli. Setiap tindakan moderasi wajib menyimpan alasan di Audit Log.
                </p>
                {reviews.map((rev) => (
                  <div key={rev.id} className="space-y-2 rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-3.5">
                    <div className="flex justify-between">
                      <strong>{rev.customerName} ({rev.variantLabel}) · ★ {rev.rating}</strong>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold">{rev.moderatedStatus}</span>
                    </div>
                    <p className="italic text-[#302A28]">&ldquo;{rev.comment}&rdquo;</p>
                    <div className="flex gap-2">
                      <input
                        value={replyDrafts[rev.id] ?? rev.ranumReply ?? ''}
                        onChange={(e) => setReplyDrafts({ ...replyDrafts, [rev.id]: e.target.value })}
                        placeholder="Tulis balasan resmi RANUM..."
                        className="flex-1 rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => replyDrafts[rev.id] && replyReview(rev.id, replyDrafts[rev.id])}
                        className="rounded-lg bg-[#743E49] px-3 py-1.5 font-semibold text-white"
                      >
                        Balas
                      </button>
                      <button
                        type="button"
                        onClick={() => moderateReview(rev.id, 'flagged', 'Perlu tinjauan pedoman komunitas')}
                        className="rounded-lg border border-[#E7C3C7] px-2.5 py-1.5 font-semibold text-[#A32A38]"
                      >
                        Flag
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              <section className="space-y-4 rounded-xl border border-[#E6DDD3] bg-white p-5 text-xs">
                <h2 className="font-sans text-sm font-bold text-[#302A28]">Content Management System (CMS Homepage &amp; Artikel)</h2>
                <div className="space-y-2 rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-3.5">
                  <div className="font-bold text-[#743E49]">Edit Hero Banner Utama (Live Sync ke Homepage)</div>
                  <input
                    value={bannerTitleDraft}
                    onChange={(e) => setBannerTitleDraft(e.target.value)}
                    className="w-full rounded-lg border border-[#E6DDD3] bg-white px-3 py-2 font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={bannerSubDraft}
                    onChange={(e) => setBannerSubDraft(e.target.value)}
                    className="w-full rounded-lg border border-[#E6DDD3] bg-white p-2.5"
                  />
                  <button
                    type="button"
                    onClick={() => updateBannerText(banners[0].id, bannerTitleDraft, bannerSubDraft)}
                    className="rounded-lg bg-[#302A28] px-4 py-2 font-semibold text-white"
                  >
                    Simpan Teks Hero Banner
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="font-bold">Daftar Campaign Banner (Draft / Published)</div>
                  {banners.map((b) => (
                    <div key={b.id} className="flex items-center justify-between rounded-lg border border-[#EFE6DC] p-2.5">
                      <div>
                        <strong>{b.title}</strong>
                        <div className="text-[10.5px] text-[#6E635E]">Diperbarui {b.updatedAt} oleh {b.updatedBy}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => publishBanner(b.id)}
                        className={`rounded-full px-3 py-1 text-[10.5px] font-bold ${
                          b.status === 'published' ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#FEF5E6] text-[#9A5B13]'
                        }`}
                      >
                        {b.status === 'published' ? 'Published' : 'Publish Sekarang'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="font-bold">Artikel Beauty Guide</div>
                  {articles.map((a) => (
                    <div key={a.id} className="flex items-center justify-between rounded-lg border border-[#EFE6DC] p-2.5">
                      <span className="truncate pr-2 font-medium">{a.title}</span>
                      <button
                        type="button"
                        onClick={() => toggleArticleStatus(a.id)}
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          a.status === 'published' ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#FEF5E6] text-[#9A5B13]'
                        }`}
                      >
                        {a.status}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
