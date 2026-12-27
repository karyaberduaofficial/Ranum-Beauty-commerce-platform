import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Lock,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { formatIDR, formatShortIDR } from '../utils/format';
import { downloadCSV, downloadProfessionalExcel, type ReportKind } from '../utils/excelExport';
import { downloadProfessionalPdf } from '../utils/pdfExport';
import { BrandLogo } from '../components/BrandLogo';
import { Reveal } from '../components/MotionPrimitives';

type OwnerTab = 'executive' | 'reports' | 'rbac_audit' | 'settings';

export const OwnerDashboardPage: React.FC = () => {
  const {
    products,
    orders,
    batches,
    stockMovements,
    consultants,
    consultations,
    loyaltyLedger,
    staffAccounts,
    addStaffAccount,
    toggleStaffActive,
    auditLogs,
    appendAuditLog,
    membershipConfig,
    updateMembershipConfig,
    currentUserLabel,
    setRole,
    navigate,
    pushToast,
  } = useRanum();

  const [tab, setTab] = useState<OwnerTab>('executive');
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [maskPii, setMaskPii] = useState<boolean>(true);
  const [memDraft, setMemDraft] = useState(membershipConfig);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');

  // Financial Metrics (PRD §19.2 — clear separation + Estimated Net Profit)
  const fin = useMemo(() => {
    const liveOrdersSum = orders.reduce((a, o) => a + o.subtotal, 0);
    const grossSales = 485_256_000 + liveOrdersSum;
    const discounts = 34_100_000 + orders.reduce((a, o) => a + o.discountAmount + o.rewardDiscount, 0);
    const refunds = 7_150_000;
    const netSales = grossSales - discounts - refunds;
    const hpp = Math.round(netSales * 0.442);
    const grossProfit = netSales - hpp;
    const opsCost = 114_600_000; // Operasional + subsidi ongkir + PG fee + pemasaran tercatat
    const estimatedNetProfit = grossProfit - opsCost;
    const inventoryValue = products
      .flatMap((p) => p.variants)
      .reduce((acc, v) => acc + v.cogs * v.stockAvailable, 0) + 840_000_000;
    return {
      grossSales,
      discounts,
      refunds,
      netSales,
      hpp,
      grossProfit,
      grossMarginPct: ((grossProfit / netSales) * 100).toFixed(1),
      opsCost,
      estimatedNetProfit,
      netMarginPct: ((estimatedNetProfit / netSales) * 100).toFixed(1),
      inventoryValue,
    };
  }, [orders, products]);

  const buildExportInput = (kind: ReportKind) => ({
    kind,
    exportedBy: `${currentUserLabel} (Owner)`,
    role: 'Owner',
    periodLabel: 'Des 2026',
    filterSummary: `Status=All, MaskPII=${maskPii ? 'Ya' : 'Tidak'}`,
    products,
    orders,
    batches,
    movements: stockMovements,
    consultants,
    consultations,
    loyaltyLedger,
    maskPii,
  });

  const handleExcelDownload = async (kind: ReportKind) => {
    try {
      setExportingKey(`${kind}-xlsx`);
      const fname = await downloadProfessionalExcel(buildExportInput(kind));
      appendAuditLog('Export', 'DOWNLOAD_XLSX', `Mengunduh laporan profesional ${fname} (PII Masked=${maskPii})`);
      pushToast('success', `Workbook Excel profesional ${fname} berhasil diunduh!`);
    } catch {
      pushToast('error', 'Gagal mengekspor file Excel.');
    } finally {
      setExportingKey(null);
    }
  };

  const handlePdfDownload = async (kind: ReportKind) => {
    try {
      setExportingKey(`${kind}-pdf`);
      const fname = await downloadProfessionalPdf(buildExportInput(kind));
      appendAuditLog('Export', 'DOWNLOAD_PDF', `Mengunduh dokumen PDF terstruktur ${fname} (100% sinkron dengan Excel)`);
      pushToast('success', `Dokumen PDF resmi ${fname} berhasil diunduh (100% identik dengan Excel)!`);
    } catch {
      pushToast('error', 'Gagal mengekspor dokumen PDF.');
    } finally {
      setExportingKey(null);
    }
  };

  const handleCsvDownload = () => {
    downloadCSV(
      'RANUM_Orders_Des2026.csv',
      ['OrderID', 'Invoice', 'Tanggal', 'Customer', 'Status', 'Kurir', 'AWB', 'Total_IDR'],
      orders.map((o) => [o.id, o.invoiceNumber, o.createdAt, o.customerName, o.status, o.serviceName, o.awb ?? '-', o.totalAmount])
    );
    appendAuditLog('Export', 'DOWNLOAD_CSV', 'Mengunduh RANUM_Orders_Des2026.csv');
    pushToast('success', 'Laporan CSV berhasil diunduh.');
  };

  const navItems: { id: OwnerTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'executive', label: 'Executive & Financial Analytics', icon: BarChart3 },
    { id: 'reports', label: 'Pusat Laporan (PDF & Excel)', icon: FileSpreadsheet },
    { id: 'rbac_audit', label: 'Admin RBAC & Audit Logs', icon: Users },
    { id: 'settings', label: 'Kebijakan Bisnis & 2FA', icon: Settings },
  ];

  return (
    <div className="ranum-page-enter min-h-dvh bg-[#FAF8F5] text-[#302A28] lg:grid lg:grid-cols-[256px_1fr]">
      {/* Owner Operational Sidebar */}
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
                className="inline-flex items-center gap-1 rounded-md border border-[#E6DDD3] px-2 py-1 text-[10.5px] font-semibold text-[#554C47]"
              >
                <ArrowLeft className="h-3 w-3" /> Toko
              </button>
            </div>
            <span className="mt-1.5 inline-block rounded-md bg-[#302A28] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F8F4EE]">
              Owner Management
            </span>
          </div>

          <nav className="mt-3 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {navItems.map((it) => {
              const Icon = it.icon;
              const active = tab === it.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setTab(it.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active ? 'bg-[#F4EAEC] text-[#743E49]' : 'text-[#554C47] hover:bg-[#FAF8F5]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {it.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-4 hidden border-t border-[#EFE6DC] pt-3 text-[11px] text-[#6E635E] lg:block">
          <div className="flex items-center gap-1.5 font-bold text-[#302A28]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#743E49]" /> {currentUserLabel}
          </div>
          <div>Business Owner · 2FA Aktif</div>
          <p className="mt-1 text-[10px] text-[#8E827B]">
            Koreksi transaksi atau kebijakan wajib tercatat di Immutable Audit Log.
          </p>
        </div>
      </aside>

      {/* Main Executive Workspace */}
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DDD3] bg-white px-6 py-3.5">
          <div>
            <h1 className="font-sans text-base font-bold text-[#302A28]">
              Owner Management System &mdash; Executive Intelligence &amp; Governance
            </h1>
            <p className="text-[11px] text-[#6E635E]">
              Periode: 01–27 Des 2026 · Rumus finansial terdokumentasi · Ekspor Excel .xlsx multi-sheet siap audit
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRole('admin')}
              className="rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold"
            >
              Lihat Admin Operasional
            </button>
            <button
              type="button"
              onClick={() => handlePdfDownload('sales')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#302A28] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#302A28] hover:bg-[#FAF7F3]"
            >
              <FileText className="h-3.5 w-3.5" /> Sales PDF
            </button>
            <button
              type="button"
              onClick={() => handleExcelDownload('sales')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#743E49] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#5C2E38]"
            >
              <Download className="h-3.5 w-3.5" /> Sales Excel (.xlsx)
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-5 p-6">
          {tab === 'executive' && (
            <>
              {/* Financial Overview Strip (PRD §19.2) */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {[
                  { label: 'Gross Sales', val: formatShortIDR(fin.grossSales), sub: '+18,4% MoM', tone: 'ok' },
                  { label: 'Diskon & Refund', val: `-${formatShortIDR(fin.discounts + fin.refunds)}`, sub: 'Terpisah dari Gross', tone: 'beige' },
                  { label: 'Net Sales', val: formatShortIDR(fin.netSales), sub: '1.473 Order · AOV Rp302rb', tone: 'ok' },
                  { label: 'Gross Profit (Net-HPP)', val: formatShortIDR(fin.grossProfit), sub: `Margin ${fin.grossMarginPct}% · HPP ${formatShortIDR(fin.hpp)}`, tone: 'info' },
                  { label: 'Biaya Tercatat', val: formatShortIDR(fin.opsCost), sub: 'Ops, Ongkir, PG, Mkt', tone: 'beige' },
                  { label: 'Estimated Net Profit', val: formatShortIDR(fin.estimatedNetProfit), sub: `Estimasi ${fin.netMarginPct}% (Non-Final)`, tone: 'warn', highlight: true },
                ].map((k, idx) => (
                  <Reveal key={k.label} delayMs={idx * 45}>
                    <div
                      className={`ranum-hover-card h-full rounded-xl border bg-white p-3.5 ${
                        k.highlight ? 'border-[#743E49] bg-[#FFFDFB]' : 'border-[#E6DDD3]'
                      }`}
                    >
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#6E635E]">{k.label}</div>
                      <div className={`tnum mt-1 text-lg font-bold ${k.highlight ? 'text-[#743E49]' : 'text-[#302A28]'}`}>
                        {k.val}
                      </div>
                      <span
                        className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                          k.tone === 'ok'
                            ? 'bg-[#EBF5EF] text-[#1F6B43]'
                            : k.tone === 'warn'
                              ? 'bg-[#FEF5E6] text-[#9A5B13]'
                              : k.tone === 'info'
                                ? 'bg-[#EEF2F8] text-[#2B5282]'
                                : 'bg-[#EFE6DC] text-[#765747]'
                        }`}
                      >
                        {k.sub}
                      </span>
                    </div>
                  </Reveal>
                ))}
              </div>

              {/* Dual-Category Trend Chart + Product & Shade Performance */}
              <div className="grid gap-5 xl:grid-cols-12">
                <section className="rounded-xl border border-[#E6DDD3] bg-white p-5 xl:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-sans text-sm font-bold text-[#302A28]">
                        Tren Net Sales: Toko Skincare vs Toko Make Up
                      </h2>
                      <p className="text-[11px] text-[#6E635E]">
                        Skincare Rp262,4 Jt (59%) · Make Up Rp182,8 Jt (41%) · Repeat Purchase Rate 42,8%
                      </p>
                    </div>
                    <div className="flex gap-3 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#743E49]" />Skincare</span>
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#B99A83]" />Make Up</span>
                    </div>
                  </div>
                  <svg viewBox="0 0 680 210" className="mt-3 h-56 w-full">
                    <defs>
                      <linearGradient id="ownRose" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#743E49" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#743E49" stopOpacity="0.01" />
                      </linearGradient>
                      <linearGradient id="ownMocha" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#B99A83" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#B99A83" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    <g stroke="#EFE6DC" strokeWidth="1">
                      <line x1="48" y1="20" x2="665" y2="20" />
                      <line x1="48" y1="62" x2="665" y2="62" />
                      <line x1="48" y1="104" x2="665" y2="104" />
                      <line x1="48" y1="146" x2="665" y2="146" />
                      <line x1="48" y1="186" x2="665" y2="186" />
                    </g>
                    <g fill="#6E635E" fontSize="10">
                      <text x="6" y="24">Rp60Jt</text>
                      <text x="6" y="66">Rp45Jt</text>
                      <text x="6" y="108">Rp30Jt</text>
                      <text x="6" y="150">Rp15Jt</text>
                      <text x="20" y="190">0</text>
                    </g>
                    <path d="M55 128 L142 110 L229 95 L316 74 L403 82 L490 52 L577 44 L658 28 L658 186 L55 186 Z" fill="url(#ownRose)" />
                    <polyline points="55,128 142,110 229,95 316,74 403,82 490,52 577,44 658,28" fill="none" stroke="#743E49" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M55 150 L142 142 L229 124 L316 112 L403 108 L490 92 L577 84 L658 68 L658 186 L55 186 Z" fill="url(#ownMocha)" />
                    <polyline points="55,150 142,142 229,124 316,112 403,108 490,92 577,84 658,68" fill="none" stroke="#B99A83" strokeWidth="2.4" strokeDasharray="5 3" strokeLinecap="round" />
                    <g fill="#6E635E" fontSize="10" textAnchor="middle">
                      <text x="55" y="203">1 Des</text><text x="142" y="203">5 Des</text><text x="229" y="203">9 Des</text>
                      <text x="316" y="203">13 Des</text><text x="403" y="203">17 Des</text><text x="490" y="203">21 Des</text>
                      <text x="577" y="203">24 Des</text><text x="655" y="203">27 Des</text>
                    </g>
                  </svg>
                  <div className="mt-2 flex justify-between text-[11px] text-[#6E635E]">
                    <span>Nilai Inventaris Aktif: <strong className="tnum text-[#302A28]">{formatIDR(fin.inventoryValue)}</strong></span>
                    <span>Laba bersih berlabel <em>Estimasi</em> hingga seluruh biaya &amp; pajak final dicatat.</span>
                  </div>
                </section>

                <section className="flex flex-col justify-between rounded-xl border border-[#E6DDD3] bg-white p-5 xl:col-span-5">
                  <div>
                    <h2 className="font-sans text-sm font-bold text-[#302A28]">Performa Produk, Shade &amp; Margin</h2>
                    <div className="mt-3 space-y-3 text-xs">
                      {[
                        { nm: 'Silk Matte Cushion · W03 Honey Beige', rev: 'Rp94,2 Jt', gm: '58%', pct: 92, col: '#743E49' },
                        { nm: 'Ceramide Barrier Serum 30ml', rev: 'Rp82,6 Jt', gm: '61%', pct: 81, col: '#765747' },
                        { nm: 'Daily UV Fluid SPF 50+ PA++++', rev: 'Rp68,1 Jt', gm: '54%', pct: 67, col: '#9B7B65' },
                        { nm: 'Velvet Lip Cream · 06 Rosewood', rev: 'Rp54,8 Jt', gm: '59%', pct: 54, col: '#B99A83' },
                        { nm: 'Hydration Skincare Set', rev: 'Rp49,3 Jt', gm: '51%', pct: 48, col: '#C8AE95' },
                      ].map((row) => (
                        <div key={row.nm}>
                          <div className="mb-1 flex justify-between">
                            <span className="font-semibold text-[#302A28]">{row.nm}</span>
                            <span className="tnum"><strong>{row.rev}</strong> · <span className="text-[#1F6B43]">GM {row.gm}</span></span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-[#EFE6DC]">
                            <div className="h-full rounded-full" style={{ width: `${row.pct}%`, backgroundColor: row.col }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#EFE6DC] pt-3 text-xs">
                    <div><span className="text-[10.5px] text-[#6E635E]">Konversi</span><div className="tnum font-bold">4,6%</div></div>
                    <div><span className="text-[10.5px] text-[#6E635E]">Return Rate</span><div className="tnum font-bold text-[#1F6B43]">1,4%</div></div>
                    <div><span className="text-[10.5px] text-[#6E635E]">Turnover</span><div className="tnum font-bold">3,8&times;/bln</div></div>
                  </div>
                </section>
              </div>

              {/* Bottom 3 Multi-Domain Analytics Cards (PRD §19.4–§19.6) */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-[#E6DDD3] bg-white p-4 text-xs">
                  <strong className="text-sm">Customer &amp; Membership Analytics</strong>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-[#FAF8F5] p-2.5"><div className="text-[10px] text-[#6E635E]">New / Returning</div><strong className="tnum text-sm">842 / 631</strong></div>
                    <div className="rounded-lg bg-[#FAF8F5] p-2.5"><div className="text-[10px] text-[#6E635E]">Est. LTV (12 bln)</div><strong className="tnum text-sm">Rp1,64 Jt</strong></div>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full flex">
                    <div className="w-[62%] bg-[#B99A83]" />
                    <div className="w-[27%] bg-[#765747]" />
                    <div className="w-[11%] bg-[#743E49]" />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px]">
                    <span>Bronze 62%</span><span>Silver 27%</span><span>Gold 11%</span>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6DDD3] bg-white p-4 text-xs">
                  <strong className="text-sm">Shipping &amp; Overload Impact</strong>
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex justify-between"><span>On-Time Delivery Rate</span><strong className="tnum text-[#1F6B43]">93,4%</strong></div>
                    <div className="flex justify-between"><span>Rata-rata Waktu Kirim</span><strong className="tnum">2,3 hari</strong></div>
                    <div className="flex justify-between"><span>Dampak Overload Aktif</span><strong className="tnum text-[#9A5B13]">+1,4 hari (42 order)</strong></div>
                    <div className="flex justify-between"><span>Komplain Pengiriman</span><strong className="tnum">6 kasus</strong></div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6DDD3] bg-white p-4 text-xs">
                  <strong className="text-sm">Beauty Consultant Quality &amp; SLA</strong>
                  <div className="mt-2.5 space-y-1.5">
                    {consultants.map((c) => (
                      <div key={c.id} className="flex justify-between">
                        <span>{c.name}</span>
                        <span className="tnum"><strong>★ {c.rating}</strong> · {c.avgResponseSec}d · {c.sessionsMonth} sesi</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[10px] text-[#6E635E]">Evaluasi menyeimbangkan kualitas &amp; kompleksitas konsultasi (PRD &sect;19.6).</p>
                </div>
              </div>
            </>
          )}

          {/* REPORTS & 100% SYNCHRONIZED EXCEL (.XLSX) + STRUCTURED PDF (.PDF) EXPORT */}
          {tab === 'reports' && (
            <section className="space-y-4 rounded-xl border border-[#E6DDD3] bg-white p-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-sans text-base font-bold text-[#302A28]">
                    Pusat Laporan Eksekutif &mdash; PDF Terstruktur &amp; Excel (.xlsx) 100% Identik
                  </h2>
                  <p className="text-[11px] text-[#6E635E]">
                    Seluruh kolom, urutan kolom, isi baris, nominal Rupiah, tanggal, total, periode, dan filter pada PDF resmi (berlogo RANUM, repeating table header, footer &amp; nomor halaman) berasal dari satu sumber data kanonik yang sama persis dengan Excel.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={maskPii}
                    onChange={(e) => setMaskPii(e.target.checked)}
                    className="ranum-checkbox"
                  />
                  Masking Data Pribadi (PII) pada Ekspor
                </label>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {(
                  [
                    { kind: 'sales', title: 'Sales & Financial Report', sheets: '3 Bagian: Executive Summary, Sales Transactions, Sales by Product (Harga, HPP, Margin & Total)' },
                    { kind: 'inventory', title: 'Inventory & FEFO Batch Report', sheets: '3 Bagian: Inventory Summary, Batch & Expiry FEFO, Stock Movement Ledger' },
                    { kind: 'orders', title: 'Order & Fulfillment Report', sheets: 'Order Detail, Invoice, Payment, AWB Resmi, Overload Impact, Ongkir & Total' },
                    { kind: 'membership', title: 'Membership & Points Ledger', sheets: 'Immutable Points Ledger, Tier Upgrades, Reward Redemptions & Total Saldo' },
                    { kind: 'consultant', title: 'Consultant Performance & SLA', sheets: 'Spesialisasi, Sertifikasi, Response Time, Resolution Time, Rating & Volume' },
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
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#6E635E]">{rep.sheets}</p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        disabled={exportingKey === `${rep.kind}-xlsx`}
                        onClick={() => handleExcelDownload(rep.kind)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#743E49] py-2 font-semibold text-white hover:bg-[#5C2E38] disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {exportingKey === `${rep.kind}-xlsx` ? 'Menyusun...' : 'Excel (.xlsx)'}
                      </button>
                      <button
                        type="button"
                        disabled={exportingKey === `${rep.kind}-pdf`}
                        onClick={() => handlePdfDownload(rep.kind)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#302A28] bg-white py-2 font-semibold text-[#302A28] hover:bg-[#EFE6DC]/50 disabled:opacity-50"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {exportingKey === `${rep.kind}-pdf` ? 'Menyusun...' : 'PDF Resmi'}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="flex flex-col justify-between rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] p-4">
                  <div>
                    <strong className="text-sm text-[#302A28]">Ekspor Data Mentah CSV (UTF-8)</strong>
                    <p className="mt-1.5 text-[11px] text-[#6E635E]">
                      Unduh daftar transaksi pesanan dalam format CSV UTF-8 untuk integrasi akuntansi eksternal.
                    </p>
                  </div>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleCsvDownload}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#302A28] py-2 font-semibold text-white hover:bg-[#743E49]"
                    >
                      <Download className="h-3.5 w-3.5" /> Unduh Orders CSV (.csv)
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ADMIN RBAC & IMMUTABLE AUDIT LOGS (PRD §19.7) */}
          {tab === 'rbac_audit' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <section className="space-y-4 rounded-xl border border-[#E6DDD3] bg-white p-5 text-xs">
                <h2 className="font-sans text-sm font-bold text-[#302A28]">Manajemen Akun Admin &amp; Matriks RBAC</h2>
                <form
                  className="flex flex-wrap gap-2 rounded-lg border border-[#EFE6DC] bg-[#FAF8F5] p-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newAdminName.trim() || !newAdminEmail.trim()) return;
                    addStaffAccount({
                      name: newAdminName.trim(),
                      email: newAdminEmail.trim(),
                      phone: '0812-0000-1111',
                      role: 'Admin Operasional',
                      permissions: { products: true, inventory: true, orders: true, financials: false, rbacAndAudit: false },
                      twoFactorEnabled: true,
                      active: true,
                    });
                    setNewAdminName('');
                    setNewAdminEmail('');
                  }}
                >
                  <input value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} placeholder="Nama Admin baru" className="flex-1 rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1.5" />
                  <input value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} placeholder="email@ranum.id" className="flex-1 rounded-lg border border-[#E6DDD3] bg-white px-2.5 py-1.5" />
                  <button type="submit" className="rounded-lg bg-[#743E49] px-3.5 py-1.5 font-semibold text-white">+ Tambah Admin</button>
                </form>

                <div tabIndex={0} role="region" aria-label="Tabel matriks RBAC staf" className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E6DDD3] bg-[#FAF7F3] text-left text-[10px] uppercase text-[#765747]">
                        <th className="p-2">Staf</th>
                        <th className="p-2">Role</th>
                        <th className="p-2">Keuangan</th>
                        <th className="p-2">2FA</th>
                        <th className="p-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1EAE1]">
                      {staffAccounts.map((st) => (
                        <tr key={st.id}>
                          <td className="p-2">
                            <strong>{st.name}</strong>
                            <div className="text-[10px] text-[#6E635E]">{st.email}</div>
                          </td>
                          <td className="p-2">{st.role}</td>
                          <td className="p-2">{st.permissions.financials ? 'Penuh (HPP)' : 'Terbatas'}</td>
                          <td className="p-2">{st.twoFactorEnabled ? 'Aktif' : 'Belum'}</td>
                          <td className="p-2 text-right">
                            <button
                              type="button"
                              disabled={st.role === 'Owner'}
                              onClick={() => toggleStaffActive(st.id)}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                st.active ? 'bg-[#EBF5EF] text-[#1F6B43]' : 'bg-[#FCECED] text-[#A32A38]'
                              } disabled:opacity-75`}
                            >
                              {st.active ? 'Aktif' : 'Nonaktif'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="space-y-3 rounded-xl border border-[#E6DDD3] bg-white p-5 text-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-sans text-sm font-bold text-[#302A28]">Immutable Audit Logs</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE6DC] px-2.5 py-0.5 text-[10px] font-bold text-[#765747]">
                    <Lock className="h-3 w-3" /> Append-Only
                  </span>
                </div>
                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="rounded-lg border border-[#EFE6DC] bg-[#FAF8F5] p-3">
                      <div className="flex flex-wrap justify-between gap-1 text-[10.5px] text-[#6E635E]">
                        <span className="font-mono">{log.timestamp}</span>
                        <span className="font-bold text-[#743E49]">{log.module} · {log.action}</span>
                      </div>
                      <div className="mt-1 font-semibold text-[#302A28]">
                        {log.actor} ({log.role})
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#554C47]">{log.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* BUSINESS POLICY SETTINGS */}
          {tab === 'settings' && (
            <section className="max-w-2xl space-y-4 rounded-xl border border-[#E6DDD3] bg-white p-6 text-xs">
              <h2 className="font-sans text-base font-bold text-[#302A28]">
                Konfigurasi Kebijakan Membership &amp; Loyalty Points (Owner Only)
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Ambang Silver (IDR / 12 bln)</label>
                  <input
                    type="number"
                    value={memDraft.silverThreshold}
                    onChange={(e) => setMemDraft({ ...memDraft, silverThreshold: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#E6DDD3] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Ambang Gold (IDR / 12 bln)</label>
                  <input
                    type="number"
                    value={memDraft.goldThreshold}
                    onChange={(e) => setMemDraft({ ...memDraft, goldThreshold: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#E6DDD3] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Multiplier Poin Silver</label>
                  <input
                    type="number"
                    step="0.05"
                    value={memDraft.silverMultiplier}
                    onChange={(e) => setMemDraft({ ...memDraft, silverMultiplier: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#E6DDD3] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Multiplier Poin Gold</label>
                  <input
                    type="number"
                    step="0.05"
                    value={memDraft.goldMultiplier}
                    onChange={(e) => setMemDraft({ ...memDraft, goldMultiplier: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#E6DDD3] px-3 py-2"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateMembershipConfig(memDraft)}
                className="rounded-lg bg-[#743E49] px-5 py-2.5 font-semibold text-white hover:bg-[#5C2E38]"
              >
                Simpan Kebijakan Bisnis (Tercatat di Audit Log)
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
