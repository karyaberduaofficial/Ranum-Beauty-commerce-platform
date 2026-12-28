import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Lock,
  Settings,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { formatIDR, formatShortIDR } from '../utils/format';
import { compareBatchesFEFO, getBatchFefoStatus, isBatchSellable } from '../utils/fefoEngine';
import { downloadCSV, downloadProfessionalExcel, type ReportKind } from '../utils/excelExport';
import { downloadProfessionalPdf } from '../utils/pdfExport';
import { BrandLogo } from '../components/BrandLogo';
import { CountUpNumber, Reveal, ThemeToggleButton } from '../components/MotionPrimitives';

type OwnerTab = 'executive' | 'expedition' | 'reports' | 'rbac_audit' | 'settings';

export const OwnerDashboardPage: React.FC = () => {
  const {
    products,
    orders,
    batches,
    stockMovements,
    fefoConfig,
    updateFefoConfig,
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
    overloadConfig,
    updateOverloadConfig,
    currentUserLabel,
    setRole,
    navigate,
    pushToast,
  } = useRanum();

  const [tab, setTab] = useState<OwnerTab>('executive');
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [maskPii, setMaskPii] = useState<boolean>(true);
  const [memDraft, setMemDraft] = useState(membershipConfig);
  const [fefoDraft, setFefoDraft] = useState(fefoConfig);
  const [overloadDraft, setOverloadDraft] = useState(overloadConfig);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');

  const fefoSummary = useMemo(() => {
    const sorted = [...batches].sort(compareBatchesFEFO);
    let sellableUnits = 0;
    let urgent = 0;
    let near = 0;
    let expiredBlocked = 0;
    for (const b of sorted) {
      const info = getBatchFefoStatus(b, fefoConfig);
      if (isBatchSellable(b)) sellableUnits += b.qtyAvailable;
      if (info.status === 'Segera Kedaluwarsa') urgent += 1;
      else if (info.status === 'Mendekati Kedaluwarsa') near += 1;
      else if (info.status === 'Kedaluwarsa' || info.status === 'Karantina') expiredBlocked += 1;
    }
    const priorityToSell = sorted.filter((b) => isBatchSellable(b)).slice(0, 4);
    return { sellableUnits, urgent, near, expiredBlocked, priorityToSell };
  }, [batches, fefoConfig]);

  const fin = useMemo(() => {
    const liveOrdersSum = orders.reduce((a, o) => a + o.subtotal, 0);
    const grossSales = 485_256_000 + liveOrdersSum;
    const discounts = 34_100_000 + orders.reduce((a, o) => a + o.discountAmount + o.rewardDiscount, 0);
    const refunds = 7_150_000;
    const netSales = grossSales - discounts - refunds;
    const hpp = Math.round(netSales * 0.442);
    const grossProfit = netSales - hpp;
    const opsCost = 114_600_000;
    const estimatedNetProfit = grossProfit - opsCost;
    const inventoryValue =
      products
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

  const navItems: { id: OwnerTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'executive', label: 'Dashboard Executive & Finansial', icon: BarChart3 },
    { id: 'expedition', label: 'Ekspedisi', icon: Truck, badge: overloadConfig.active ? 'OVERLOAD' : 'NORMAL' },
    { id: 'reports', label: 'Pusat Laporan (7 PDF & Excel)', icon: FileSpreadsheet },
    { id: 'rbac_audit', label: 'Admin RBAC & Audit Logs', icon: Users },
    { id: 'settings', label: 'Kebijakan Bisnis & 2FA', icon: Settings },
  ];

  return (
    <div className="ranum-page-enter min-h-dvh bg-[#FBF7F2] text-[#3A2623] lg:grid lg:grid-cols-[262px_1fr]">
      {/* Dusty Rose Harmonized Executive Sidebar */}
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
            <span className="mt-2 inline-block rounded-full bg-[#3A2623] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFFDFB]">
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
                    className={`ranum-btn flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                      active ? 'bg-[#FCF3F5] text-[#B86B78]' : 'text-[#7A655E] hover:bg-[#FBF7F2] hover:text-[#3A2623]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {it.label}
                    </span>
                    {it.badge && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                          it.badge === 'OVERLOAD' ? 'bg-[#FEF5E6] text-[#9A5B13]' : 'bg-[#EBF5EF] text-[#1F6B43]'
                        }`}
                      >
                        {it.badge}
                      </span>
                    )}
                  </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-4 hidden border-t border-[#F3E9E1] pt-3 text-[11px] text-[#7A655E] lg:block">
          <div className="flex items-center gap-1.5 font-bold text-[#3A2623]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#B86B78]" /> {currentUserLabel}
          </div>
          <div>Business Owner &middot; 2FA Aktif</div>
          <p className="mt-1 text-[10px] text-[#9A857E]">
            Koreksi transaksi atau kebijakan wajib tercatat di Immutable Audit Log.
          </p>
        </div>
      </aside>

      {/* Main Executive Workspace */}
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADCD1] bg-[#FFFDFB] px-6 py-4">
          <div>
            <h1 className="font-editorial text-2xl font-semibold text-[#3A2623]">
              Owner Management System &mdash; Executive Intelligence
            </h1>
            <p className="text-[11px] text-[#7A655E]">
              Periode: 01–27 Des 2026 &middot; 7 Laporan PDF &amp; Excel 100% Sinkron &middot; Spacing &amp; Tipografi Resmi
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={() => setRole('admin')}
              className="ranum-btn rounded-full border border-[#EADCD1] bg-[#FBF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#3A2623] hover:border-[#B86B78]"
            >
              Lihat Admin Operasional
            </button>
            <button
              type="button"
              onClick={() => handlePdfDownload('sales')}
              className="ranum-btn inline-flex items-center gap-1.5 rounded-full border border-[#3A2623] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3A2623] hover:bg-[#FCF3F5]"
            >
              <FileText className="h-3.5 w-3.5" /> Sales PDF
            </button>
            <button
              type="button"
              onClick={() => handleExcelDownload('sales')}
              className="ranum-btn inline-flex items-center gap-1.5 rounded-full bg-[#B86B78] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#9B515F]"
            >
              <Download className="h-3.5 w-3.5" /> Sales Excel
            </button>
          </div>
        </header>

        <div key={tab} className="ranum-page-enter flex-1 space-y-5 p-6">
          {tab === 'executive' && (
            <>
              {/* Asymmetric Sculpted Executive Financial Ribbon (Non-Boxy, High-Scannability) */}
              <Reveal variant="fade">
                <section className="grid gap-4 overflow-hidden rounded-[28px] border border-[#E5C5CC] bg-[#FFFDFB] lg:grid-cols-12">
                  {/* Primary Executive Focus Panel (Net Sales & Est. Net Profit) */}
                  <div className="flex flex-col justify-between gap-4 bg-gradient-to-br from-[#FCF0F3] via-[#F7E3E8] to-[#F3E5DA] p-6 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#9B515F]">
                        Ringkasan Kinerja Bersih
                      </span>
                      <span className="rounded-full bg-[#EBF5EF] px-2.5 py-0.5 text-[10px] font-bold text-[#1F6B43]">
                        +18,4% MoM
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[11px] font-semibold text-[#7A655E]">Net Sales</div>
                        <div className="mt-0.5 font-editorial text-3xl font-bold text-[#3A2623]">
                          <CountUpNumber value={fin.netSales / 1_000_000} prefix="Rp" suffix=" Jt" decimals={1} />
                        </div>
                        <div className="mt-1 text-[10.5px] text-[#7A655E]">1.473 Order &middot; AOV Rp302rb</div>
                      </div>
                      <div className="border-l border-[#DFC8B2] pl-4">
                        <div className="text-[11px] font-semibold text-[#9B515F]">Est. Net Profit</div>
                        <div className="mt-0.5 font-editorial text-3xl font-bold text-[#B86B78]">
                          <CountUpNumber value={fin.estimatedNetProfit / 1_000_000} prefix="Rp" suffix=" Jt" decimals={1} />
                        </div>
                        <div className="mt-1 text-[10.5px] font-semibold text-[#9A5B13]">
                          Estimasi Margin {fin.netMarginPct}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Open Typographic Financial Breakdown Strip (No Stiff Equal Boxes) */}
                  <div className="grid grid-cols-2 divide-y divide-[#F3E9E1] sm:grid-cols-4 sm:divide-x sm:divide-y-0 lg:col-span-7">
                    {[
                      {
                        label: 'Gross Sales',
                        val: <CountUpNumber value={fin.grossSales / 1_000_000} prefix="Rp" suffix=" Jt" decimals={1} />,
                        sub: 'Bruto seluruh kanal',
                        tone: 'text-[#3A2623]',
                      },
                      {
                        label: 'Diskon & Refund',
                        val: <span className="tnum">-{formatShortIDR(fin.discounts + fin.refunds)}</span>,
                        sub: 'Terpisah dari Gross',
                        tone: 'text-[#9B515F]',
                      },
                      {
                        label: 'Gross Profit',
                        val: <CountUpNumber value={fin.grossProfit / 1_000_000} prefix="Rp" suffix=" Jt" decimals={1} />,
                        sub: `Margin ${fin.grossMarginPct}%`,
                        tone: 'text-[#1F6B43]',
                      },
                      {
                        label: 'Biaya Tercatat',
                        val: <CountUpNumber value={fin.opsCost / 1_000_000} prefix="Rp" suffix=" Jt" decimals={1} />,
                        sub: 'Ops, Ongkir, PG, Mkt',
                        tone: 'text-[#7A655E]',
                      },
                    ].map((item) => (
                      <div key={item.label} className="flex flex-col justify-center p-5">
                        <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#9E727F]">
                          {item.label}
                        </div>
                        <div className={`mt-1 text-xl font-bold ${item.tone}`}>{item.val}</div>
                        <div className="mt-1 text-[11px] text-[#7A655E]">{item.sub}</div>
                      </div>
                    ))}
                  </div>
                </section>
              </Reveal>

              {/* Dual-Category Animated Trend Chart + Product Performance Bars */}
              <div className="grid gap-5 xl:grid-cols-12">
                <section className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 xl:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-sans text-sm font-bold text-[#3A2623]">
                        Tren Net Sales: Toko Skincare vs Toko Make Up
                      </h2>
                      <p className="text-[11px] text-[#7A655E]">
                        Skincare Rp262,4 Jt (59%) &middot; Make Up Rp182,8 Jt (41%) &middot; Repeat Purchase Rate 42,8%
                      </p>
                    </div>
                    <div className="flex gap-3 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#B86B78]" />Skincare</span>
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#DFC8B2]" />Make Up</span>
                    </div>
                  </div>
                  <svg viewBox="0 0 680 210" className="mt-3 h-56 w-full">
                    <defs>
                      <linearGradient id="ownRose" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#B86B78" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#B86B78" stopOpacity="0.01" />
                      </linearGradient>
                      <linearGradient id="ownChampagne" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#DFC8B2" stopOpacity="0.26" />
                        <stop offset="100%" stopColor="#DFC8B2" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    <g stroke="#F3E9E1" strokeWidth="1">
                      <line x1="48" y1="20" x2="665" y2="20" />
                      <line x1="48" y1="62" x2="665" y2="62" />
                      <line x1="48" y1="104" x2="665" y2="104" />
                      <line x1="48" y1="146" x2="665" y2="146" />
                      <line x1="48" y1="186" x2="665" y2="186" />
                    </g>
                    <g fill="#7A655E" fontSize="10">
                      <text x="6" y="24">Rp60Jt</text>
                      <text x="6" y="66">Rp45Jt</text>
                      <text x="6" y="108">Rp30Jt</text>
                      <text x="6" y="150">Rp15Jt</text>
                      <text x="20" y="190">0</text>
                    </g>
                    <path d="M55 128 L142 110 L229 95 L316 74 L403 82 L490 52 L577 44 L658 28 L658 186 L55 186 Z" fill="url(#ownRose)" />
                    <polyline
                      points="55,128 142,110 229,95 316,74 403,82 490,52 577,44 658,28"
                      fill="none"
                      stroke="#B86B78"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      className="ranum-chart-line"
                    />
                    <path d="M55 150 L142 142 L229 124 L316 112 L403 108 L490 92 L577 84 L658 68 L658 186 L55 186 Z" fill="url(#ownChampagne)" />
                    <polyline
                      points="55,150 142,142 229,124 316,112 403,108 490,92 577,84 658,68"
                      fill="none"
                      stroke="#9E727F"
                      strokeWidth="2.4"
                      strokeDasharray="6 4"
                      strokeLinecap="round"
                    />
                    <g fill="#7A655E" fontSize="10" textAnchor="middle">
                      <text x="55" y="203">1 Des</text><text x="142" y="203">5 Des</text><text x="229" y="203">9 Des</text>
                      <text x="316" y="203">13 Des</text><text x="403" y="203">17 Des</text><text x="490" y="203">21 Des</text>
                      <text x="577" y="203">24 Des</text><text x="655" y="203">27 Des</text>
                    </g>
                  </svg>
                  <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-[#7A655E]">
                    <span>Nilai Inventaris Aktif: <strong className="tnum text-[#3A2623]">{formatIDR(fin.inventoryValue)}</strong></span>
                    <span>Laba bersih berlabel <em>Estimasi</em> hingga pajak final dicatat.</span>
                  </div>
                </section>

                <section className="flex flex-col justify-between rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 xl:col-span-5">
                  <div>
                    <h2 className="font-sans text-sm font-bold text-[#3A2623]">Performa Produk, Shade &amp; Margin</h2>
                    <div className="mt-3 space-y-3 text-xs">
                      {[
                        { nm: 'Silk Matte Cushion · W03 Honey Beige', rev: 'Rp94,2 Jt', gm: '58%', pct: 92, col: '#B86B78' },
                        { nm: 'Ceramide Barrier Serum 30ml', rev: 'Rp82,6 Jt', gm: '61%', pct: 81, col: '#9E727F' },
                        { nm: 'Daily UV Fluid SPF 50+ PA++++', rev: 'Rp68,1 Jt', gm: '54%', pct: 67, col: '#C98A95' },
                        { nm: 'Velvet Lip Cream · 06 Rosewood', rev: 'Rp54,8 Jt', gm: '59%', pct: 54, col: '#D2A699' },
                        { nm: 'Hydration Skincare Set', rev: 'Rp49,3 Jt', gm: '51%', pct: 48, col: '#DFC8B2' },
                      ].map((row, idx) => (
                        <div key={row.nm}>
                          <div className="mb-1 flex justify-between">
                            <span className="font-semibold text-[#3A2623]">{row.nm}</span>
                            <span className="tnum"><strong>{row.rev}</strong> &middot; <span className="text-[#1F6B43]">GM {row.gm}</span></span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-[#F3E9E1]">
                            <div
                              className="ranum-bar-grow h-full rounded-full"
                              style={{
                                width: `${row.pct}%`,
                                backgroundColor: row.col,
                                animationDelay: `${idx * 80}ms`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#F3E9E1] pt-3 text-xs">
                    <div><span className="text-[10.5px] text-[#7A655E]">Konversi</span><div className="tnum font-bold">4,6%</div></div>
                    <div><span className="text-[10.5px] text-[#7A655E]">Return Rate</span><div className="tnum font-bold text-[#1F6B43]">1,4%</div></div>
                    <div><span className="text-[10.5px] text-[#7A655E]">Turnover</span><div className="tnum font-bold">3,8&times;/bln</div></div>
                  </div>
                </section>
              </div>

              {/* Bottom 3 Multi-Domain Analytics Cards */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-4 text-xs">
                  <strong className="text-sm text-[#3A2623]">Customer &amp; Membership Analytics</strong>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-[#FBF7F2] p-2.5"><div className="text-[10px] text-[#7A655E]">New / Returning</div><strong className="tnum text-sm">842 / 631</strong></div>
                    <div className="rounded-xl bg-[#FBF7F2] p-2.5"><div className="text-[10px] text-[#7A655E]">Est. LTV (12 bln)</div><strong className="tnum text-sm">Rp1,64 Jt</strong></div>
                  </div>
                  <div className="mt-3 flex h-2.5 overflow-hidden rounded-full">
                    <div className="w-[62%] bg-[#DFC8B2]" />
                    <div className="w-[27%] bg-[#9E727F]" />
                    <div className="w-[11%] bg-[#B86B78]" />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] text-[#7A655E]">
                    <span>Bronze 62%</span><span>Silver 27%</span><span>Gold 11%</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-4 text-xs">
                  <strong className="text-sm text-[#3A2623]">Shipping &amp; Overload Impact</strong>
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex justify-between"><span>On-Time Delivery Rate</span><strong className="tnum text-[#1F6B43]">93,4%</strong></div>
                    <div className="flex justify-between"><span>Rata-rata Waktu Kirim</span><strong className="tnum">2,3 hari</strong></div>
                    <div className="flex justify-between"><span>Dampak Overload Aktif</span><strong className="tnum text-[#9A5B13]">+1,4 hari (42 order)</strong></div>
                    <div className="flex justify-between"><span>Komplain Pengiriman</span><strong className="tnum">6 kasus</strong></div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-4 text-xs">
                  <strong className="text-sm text-[#3A2623]">10 Beauty Consultant SLA (Top 5)</strong>
                  <div className="mt-2.5 space-y-1.5">
                    {consultants.slice(0, 5).map((c) => (
                      <div key={c.id} className="flex justify-between">
                        <span className="truncate pr-2">{c.name}</span>
                        <span className="tnum shrink-0"><strong>★ {c.rating}</strong> &middot; {c.avgResponseSec}d</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[10px] text-[#7A655E]">Lihat rekap penuh 10 konsultan pada Laporan PDF &amp; Excel.</p>
                </div>
              </div>

              {/* Executive FEFO Inventory Health & Expiry Risk Monitor */}
              <section className="rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-sans text-sm font-bold text-[#3A2623]">
                      Kesehatan Persediaan FEFO &amp; Pengawasan Risiko Kedaluwarsa
                    </h2>
                    <p className="text-[11px] text-[#7A655E]">
                      Pengeluaran stok dikunci 100% pada metode FEFO (First Expired, First Out) — batch kedaluwarsa otomatis diblokir.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handlePdfDownload('inventory')}
                      className="ranum-btn inline-flex items-center gap-1 rounded-full border border-[#3A2623] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#3A2623] hover:bg-[#FCF3F5]"
                    >
                      <FileText className="h-3 w-3" /> Laporan FEFO PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExcelDownload('inventory')}
                      className="ranum-btn inline-flex items-center gap-1 rounded-full bg-[#B86B78] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#9B515F]"
                    >
                      <Download className="h-3 w-3" /> Laporan FEFO Excel
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 grid gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-[#FBF7F2] p-3">
                    <div className="text-[10px] font-bold uppercase text-[#7A655E]">Total Stok Siap Jual</div>
                    <div className="tnum mt-1 text-lg font-bold text-[#3A2623]">{fefoSummary.sellableUnits.toLocaleString('id-ID')} pcs</div>
                  </div>
                  <div className="rounded-xl bg-[#FCECED]/80 p-3">
                    <div className="text-[10px] font-bold uppercase text-[#A32A38]">Segera Exp (&le;{fefoConfig.urgentExpiryDays}h)</div>
                    <div className="tnum mt-1 text-lg font-bold text-[#A32A38]">{fefoSummary.urgent} Batch</div>
                  </div>
                  <div className="rounded-xl bg-[#FEF5E6]/90 p-3">
                    <div className="text-[10px] font-bold uppercase text-[#9A5B13]">Mendekati Exp (&le;{fefoConfig.nearExpiryDays}h)</div>
                    <div className="tnum mt-1 text-lg font-bold text-[#9A5B13]">{fefoSummary.near} Batch</div>
                  </div>
                  <div className="rounded-xl bg-[#FCF3F5] p-3">
                    <div className="text-[10px] font-bold uppercase text-[#9B515F]">Kedaluwarsa / Karantina</div>
                    <div className="tnum mt-1 text-lg font-bold text-[#9B515F]">{fefoSummary.expiredBlocked} Batch Diblokir</div>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {fefoSummary.priorityToSell.map((b) => {
                    const info = getBatchFefoStatus(b, fefoConfig);
                    return (
                      <div key={b.id} className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold text-[#B86B78]">{b.batchNumber}</span>
                          <span className="tnum text-[10px] font-bold text-[#9A5B13]">{info.daysLeft} hari</span>
                        </div>
                        <div className="mt-1 truncate font-semibold text-[#3A2623]">{b.productName}</div>
                        <div className="mt-0.5 flex justify-between text-[10.5px] text-[#7A655E]">
                          <span>Exp {b.expiryDate}</span>
                          <strong className="tnum text-[#3A2623]">{b.qtyAvailable} pcs</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* EKSPEDISI & STATUS OVERLOAD PENGIRIMAN (OWNER VIEW) */}
          {tab === 'expedition' && (
            <div className="space-y-5 text-xs">
              <section
                className={`rounded-2xl border p-5 ${
                  overloadConfig.active
                    ? 'border-[#EBC687] bg-[#FEF5E6] text-[#74420A]'
                    : 'border-[#BFE0CD] bg-[#EBF5EF] text-[#175233]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-sm font-bold">
                      {overloadConfig.active ? (
                        <AlertTriangle className="h-4 w-4 text-[#9A5B13]" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-[#1F6B43]" />
                      )}
                      <span>
                        {overloadConfig.active
                          ? `Status Ekspedisi: OVERLOAD PENGIRIMAN (${overloadConfig.startDate} s/d ${overloadConfig.endDate})`
                          : 'Status Ekspedisi: NORMAL — Seluruh Layanan Pengiriman Berjalan Lancar'}
                      </span>
                    </div>
                    <p className="max-w-3xl leading-relaxed">
                      {overloadConfig.active
                        ? overloadConfig.bannerMessage
                        : 'Tidak ada kendala overload ekspedisi saat ini. Seluruh pengiriman Regular & Same Day berjalan sesuai SLA normal.'}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-semibold">
                        Wilayah: {overloadConfig.affectedRegions.join(', ')}
                      </span>
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-semibold">
                        Estimasi Regular: {overloadConfig.active ? `Maks. ${overloadConfig.maxRegularDays} hari` : '1–2 hari kerja'}
                      </span>
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-semibold">
                        Layanan Tutup Sementara: {overloadConfig.active ? overloadConfig.disabledServices.join(', ') : 'Tidak ada'}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      overloadConfig.active ? 'bg-[#9A5B13] text-white' : 'bg-[#1F6B43] text-white'
                    }`}
                  >
                    {overloadConfig.active ? 'OVERLOAD AKTIF' : 'NORMAL'}
                  </span>
                </div>
              </section>

              <div className="grid gap-5 xl:grid-cols-12">
                <section className="space-y-3 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 xl:col-span-5">
                  <h2 className="font-sans text-sm font-bold text-[#3A2623]">Performa Ekspedisi &amp; Dampak Overload</h2>
                  <div className="space-y-2">
                    <div className="flex justify-between rounded-xl bg-[#FBF7F2] px-3 py-2.5">
                      <span>On-Time Delivery Rate</span>
                      <strong className="tnum text-[#1F6B43]">93,4%</strong>
                    </div>
                    <div className="flex justify-between rounded-xl bg-[#FBF7F2] px-3 py-2.5">
                      <span>Rata-rata Waktu Kirim</span>
                      <strong className="tnum">2,3 hari</strong>
                    </div>
                    <div className="flex justify-between rounded-xl bg-[#FBF7F2] px-3 py-2.5">
                      <span>Pesanan Terdampak Overload</span>
                      <strong className="tnum text-[#9A5B13]">
                        {orders.filter((o) => o.overloadAffected).length} order live (+{overloadConfig.active ? overloadConfig.extraDays : 0} hari)
                      </strong>
                    </div>
                    <div className="flex justify-between rounded-xl bg-[#FBF7F2] px-3 py-2.5">
                      <span>Komplain Pengiriman</span>
                      <strong className="tnum">6 kasus</strong>
                    </div>
                  </div>
                </section>

                <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 xl:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-sans text-sm font-bold text-[#3A2623]">Kontrol Status Overload Ekspedisi (Owner)</h2>
                      <p className="text-[11px] text-[#7A655E]">Perubahan disinkronkan langsung ke halaman Ekspedisi Admin dan estimasi kurir Checkout.</p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 font-bold">
                      <input
                        type="checkbox"
                        checked={overloadDraft.active}
                        onChange={(e) => setOverloadDraft({ ...overloadDraft, active: e.target.checked })}
                        className="ranum-checkbox"
                      />
                      {overloadDraft.active ? 'OVERLOAD AKTIF' : 'NORMAL'}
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
                      <label className="mb-1 block font-semibold">Maks. Regular (Hari)</label>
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
                  <textarea
                    rows={2}
                    value={overloadDraft.bannerMessage}
                    onChange={(e) => setOverloadDraft({ ...overloadDraft, bannerMessage: e.target.value })}
                    className="w-full rounded-xl border border-[#EADCD1] p-3"
                  />
                  <button
                    type="button"
                    onClick={() => updateOverloadConfig(overloadDraft)}
                    className="ranum-btn rounded-full bg-[#B86B78] px-5 py-2 font-semibold text-white hover:bg-[#9B515F]"
                  >
                    Simpan Pengaturan Ekspedisi
                  </button>
                </section>
              </div>
            </div>
          )}

          {/* REPORTS & 100% SYNCHRONIZED EXCEL (.XLSX) + STRUCTURED PDF (.PDF) EXPORT (ALL 7 REPORTS) */}
          {tab === 'reports' && (
            <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-sans text-base font-bold text-[#3A2623]">
                    Pusat Laporan Eksekutif &mdash; 7 Jenis Laporan PDF &amp; Excel (.xlsx) 100% Identik
                  </h2>
                  <p className="text-[11px] text-[#7A655E]">
                    Layout PDF didesain dengan jarak header-isi lega, margin seimbang, padding tabel nyaman, repeating header antar halaman, dan footer bebas tabrakan. Seluruh data sinkron 100% dengan Excel.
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
                    { kind: 'sales', title: 'Laporan Penjualan & Keuangan', sheets: '2 Bagian: Executive Summary & Sales Transactions (Gross, Diskon, Net Sales, Total)' },
                    { kind: 'products', title: 'Laporan Produk, Variasi & HPP', sheets: 'Katalog lengkap 36 produk & seluruh variasi formula/shade, Harga, HPP, Margin & Stok' },
                    { kind: 'inventory', title: 'Laporan Stok & Batch FEFO', sheets: '3 Bagian: Inventory Summary, Batch & Expiry FEFO, Stock Movement Ledger' },
                    { kind: 'orders', title: 'Laporan Rekap Pesanan & Kurir', sheets: 'Order Detail, Invoice, Payment, AWB Resmi, Overload Impact, Ongkir & Total' },
                    { kind: 'customers', title: 'Laporan Pelanggan & Retensi', sheets: 'Rekap Pelanggan Aktif, Wilayah, Frekuensi Pesanan, Total Belanja & Transaksi Terakhir' },
                    { kind: 'membership', title: 'Laporan Membership & Poin', sheets: 'Immutable Points Ledger, Tier Upgrades, Reward Redemptions & Total Saldo Poin' },
                    { kind: 'consultant', title: 'Laporan 10 Beauty Consultant', sheets: 'Kinerja 10 Staf Perempuan: Spesialisasi, Total Sesi, SLA Respon, Resolusi & Rating' },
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
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#7A655E]">{rep.sheets}</p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        disabled={exportingKey === `${rep.kind}-xlsx`}
                        onClick={() => handleExcelDownload(rep.kind)}
                        className="ranum-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#B86B78] py-2 font-semibold text-white hover:bg-[#9B515F] disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {exportingKey === `${rep.kind}-xlsx` ? 'Menyusun...' : 'Excel (.xlsx)'}
                      </button>
                      <button
                        type="button"
                        disabled={exportingKey === `${rep.kind}-pdf`}
                        onClick={() => handlePdfDownload(rep.kind)}
                        className="ranum-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#3A2623] bg-white py-2 font-semibold text-[#3A2623] hover:bg-[#FCF3F5] disabled:opacity-50"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {exportingKey === `${rep.kind}-pdf` ? 'Menyusun...' : 'PDF Resmi'}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="ranum-hover-card flex flex-col justify-between rounded-2xl border border-[#EADCD1] bg-[#FBF7F2] p-4">
                  <div>
                    <strong className="text-sm text-[#3A2623]">Ekspor Data Mentah CSV (UTF-8)</strong>
                    <p className="mt-1.5 text-[11px] text-[#7A655E]">
                      Unduh daftar transaksi pesanan dalam format CSV UTF-8 untuk integrasi pembukuan eksternal.
                    </p>
                  </div>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleCsvDownload}
                      className="ranum-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#3A2623] py-2 font-semibold text-white hover:bg-[#B86B78]"
                    >
                      <Download className="h-3.5 w-3.5" /> Unduh Orders CSV (.csv)
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ADMIN RBAC & IMMUTABLE AUDIT LOGS */}
          {tab === 'rbac_audit' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <section className="space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs">
                <h2 className="font-sans text-sm font-bold text-[#3A2623]">Manajemen Akun Admin &amp; Matriks RBAC</h2>
                <form
                  className="flex flex-wrap gap-2 rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3"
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
                  <input value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} placeholder="Nama Admin baru" className="flex-1 rounded-xl border border-[#EADCD1] bg-white px-3 py-1.5" />
                  <input value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} placeholder="email@ranum.id" className="flex-1 rounded-xl border border-[#EADCD1] bg-white px-3 py-1.5" />
                  <button type="submit" className="ranum-btn rounded-full bg-[#B86B78] px-4 py-1.5 font-semibold text-white">+ Tambah Admin</button>
                </form>

                <div tabIndex={0} role="region" aria-label="Tabel matriks RBAC staf" className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#EADCD1] bg-[#FBF7F2] text-left text-[10px] uppercase text-[#9E727F]">
                        <th className="p-2">Staf</th>
                        <th className="p-2">Role</th>
                        <th className="p-2">Keuangan</th>
                        <th className="p-2">2FA</th>
                        <th className="p-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3E9E1]">
                      {staffAccounts.map((st) => (
                        <tr key={st.id}>
                          <td className="p-2">
                            <strong>{st.name}</strong>
                            <div className="text-[10px] text-[#7A655E]">{st.email}</div>
                          </td>
                          <td className="p-2">{st.role}</td>
                          <td className="p-2">{st.permissions.financials ? 'Penuh (HPP)' : 'Terbatas'}</td>
                          <td className="p-2">{st.twoFactorEnabled ? 'Aktif' : 'Belum'}</td>
                          <td className="p-2 text-right">
                            <button
                              type="button"
                              disabled={st.role === 'Owner'}
                              onClick={() => toggleStaffActive(st.id)}
                              className={`ranum-btn rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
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

              <section className="space-y-3 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-5 text-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-sans text-sm font-bold text-[#3A2623]">Immutable Audit Logs</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10px] font-bold text-[#B86B78]">
                    <Lock className="h-3 w-3" /> Append-Only
                  </span>
                </div>
                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="rounded-xl border border-[#F3E9E1] bg-[#FBF7F2] p-3">
                      <div className="flex flex-wrap justify-between gap-1 text-[10.5px] text-[#7A655E]">
                        <span className="font-mono">{log.timestamp}</span>
                        <span className="font-bold text-[#B86B78]">{log.module} &middot; {log.action}</span>
                      </div>
                      <div className="mt-1 font-semibold text-[#3A2623]">
                        {log.actor} ({log.role})
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#7A655E]">{log.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* BUSINESS POLICY SETTINGS */}
          {tab === 'settings' && (
            <section className="max-w-2xl space-y-4 rounded-2xl border border-[#EADCD1] bg-[#FFFDFB] p-6 text-xs">
              <h2 className="font-sans text-base font-bold text-[#3A2623]">
                Konfigurasi Kebijakan Bisnis, Membership &amp; Loyalty Points (Owner Only)
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Ambang Silver (IDR / 12 bln)</label>
                  <input
                    type="number"
                    value={memDraft.silverThreshold}
                    onChange={(e) => setMemDraft({ ...memDraft, silverThreshold: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Ambang Gold (IDR / 12 bln)</label>
                  <input
                    type="number"
                    value={memDraft.goldThreshold}
                    onChange={(e) => setMemDraft({ ...memDraft, goldThreshold: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Multiplier Poin Silver</label>
                  <input
                    type="number"
                    step="0.05"
                    value={memDraft.silverMultiplier}
                    onChange={(e) => setMemDraft({ ...memDraft, silverMultiplier: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Multiplier Poin Gold</label>
                  <input
                    type="number"
                    step="0.05"
                    value={memDraft.goldMultiplier}
                    onChange={(e) => setMemDraft({ ...memDraft, goldMultiplier: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateMembershipConfig(memDraft)}
                className="ranum-btn rounded-full bg-[#B86B78] px-6 py-2.5 font-semibold text-white hover:bg-[#9B515F]"
              >
                Simpan Kebijakan Membership (Tercatat di Audit Log)
              </button>

              <div className="border-t border-[#EADCD1] pt-5">
                <h3 className="font-sans text-sm font-bold text-[#3A2623]">
                  Konfigurasi Batas Peringatan Kedaluwarsa FEFO
                </h3>
                <p className="mt-0.5 text-[11px] text-[#7A655E]">
                  Mengatur peringatan otomatis batch Mendekati Kedaluwarsa, Segera Kedaluwarsa, dan ambang Stok Menipis di seluruh dashboard &amp; laporan.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Mendekati Exp (Hari)</label>
                    <input
                      type="number"
                      min={15}
                      max={365}
                      value={fefoDraft.nearExpiryDays}
                      onChange={(e) => setFefoDraft({ ...fefoDraft, nearExpiryDays: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Segera Exp (Hari)</label>
                    <input
                      type="number"
                      min={7}
                      max={180}
                      value={fefoDraft.urgentExpiryDays}
                      onChange={(e) => setFefoDraft({ ...fefoDraft, urgentExpiryDays: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Ambang Stok Menipis (pcs)</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={fefoDraft.lowStockThreshold}
                      onChange={(e) => setFefoDraft({ ...fefoDraft, lowStockThreshold: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#EADCD1] px-3 py-2"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateFefoConfig(fefoDraft)}
                  className="ranum-btn mt-4 rounded-full border border-[#3A2623] bg-white px-6 py-2.5 font-semibold text-[#3A2623] hover:bg-[#FCF3F5]"
                >
                  Simpan Ambang Peringatan FEFO
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
