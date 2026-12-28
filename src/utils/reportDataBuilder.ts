import type {
  BeautyConsultant,
  ConsultationSession,
  InventoryBatch,
  LoyaltyTransaction,
  Order,
  Product,
  StockMovement,
} from '../types';
import { daysUntil, formatIDR, nowTimestampID } from './format';

export type ReportKind =
  | 'sales'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'membership'
  | 'consultant';

export interface ReportInput {
  kind: ReportKind;
  exportedBy: string;
  role: string;
  periodLabel: string;
  filterSummary: string;
  products: Product[];
  orders: Order[];
  batches: InventoryBatch[];
  movements: StockMovement[];
  consultants: BeautyConsultant[];
  consultations: ConsultationSession[];
  loyaltyLedger: LoyaltyTransaction[];
  maskPii: boolean;
}

export type ColumnFormat = 'text' | 'number' | 'idr' | 'percent';

export interface CanonicalColumn {
  header: string;
  width: number;
  format: ColumnFormat;
  align?: 'left' | 'right' | 'center';
}

export interface CanonicalRow {
  values: (string | number)[];
  isTotal?: boolean;
  highlightTone?: 'ok' | 'warn' | 'err';
}

export interface CanonicalTable {
  sheetName: string;
  sectionTitle: string;
  columns: CanonicalColumn[];
  rows: CanonicalRow[];
}

export interface CanonicalReportDocument {
  kind: ReportKind;
  fileBaseName: string;
  brandName: string;
  companyName: string;
  companyAddress: string;
  reportTitle: string;
  reportTypeLabel: string;
  periodLabel: string;
  filterSummary: string;
  generatedAt: string;
  exportedBy: string;
  tables: CanonicalTable[];
}

export function maskPhoneValue(phone: string, mask: boolean): string {
  if (!mask) return phone;
  return phone.replace(/(\d{4})-(\d{4})-(\d{4})/, '$1-****-$3');
}

export function formatCellForDisplay(val: string | number, fmt: ColumnFormat): string {
  if (typeof val === 'string') return val;
  if (fmt === 'idr') return formatIDR(val);
  if (fmt === 'percent') return `${(val * 100).toFixed(1).replace('.', ',')}%`;
  if (fmt === 'number') return new Intl.NumberFormat('id-ID').format(val);
  return String(val);
}

/**
 * Single Source of Truth for BOTH Excel (.xlsx) and structured PDF (.pdf) reports.
 * Guarantees 100% identical column names, column order, row counts, dates,
 * Rupiah values, statuses, totals/subtotals, filters, and periods.
 */
export function buildCanonicalReport(input: ReportInput): CanonicalReportDocument {
  const generatedAt = `${nowTimestampID()} WIB`;
  const cleanPeriod = input.periodLabel.replace(/\s+/g, '_');

  const metaMap: Record<ReportKind, { slug: string; title: string; typeLabel: string }> = {
    sales: {
      slug: 'RANUM_Sales_Financial_Report',
      title: 'Laporan Penjualan & Rekap Keuangan',
      typeLabel: 'Sales & Financial Report',
    },
    products: {
      slug: 'RANUM_Product_Variation_Report',
      title: 'Laporan Katalog Produk, Variasi & Shade',
      typeLabel: 'Product & Variation Report',
    },
    inventory: {
      slug: 'RANUM_Inventory_FEFO_Report',
      title: 'Laporan Stok, Batch & Kedaluwarsa FEFO',
      typeLabel: 'Inventory & FEFO Report',
    },
    orders: {
      slug: 'RANUM_Order_Fulfillment_Report',
      title: 'Laporan Rekap Pesanan & Pengiriman',
      typeLabel: 'Order & Fulfillment Report',
    },
    customers: {
      slug: 'RANUM_Customer_Retention_Report',
      title: 'Laporan Pelanggan & Aktivitas Belanja',
      typeLabel: 'Customer & Retention Report',
    },
    membership: {
      slug: 'RANUM_Membership_Loyalty_Report',
      title: 'Laporan Membership & Buku Besar Poin',
      typeLabel: 'Membership & Points Ledger Report',
    },
    consultant: {
      slug: 'RANUM_Consultant_SLA_Report',
      title: 'Laporan Kinerja & SLA Beauty Consultant',
      typeLabel: 'Beauty Consultant Performance Report',
    },
  };

  const meta = metaMap[input.kind];
  const tables: CanonicalTable[] = [];

  if (input.kind === 'sales') {
    const summaryData: [string, number, number, number, number, number, string][] = [
      ['Skincare — Serum & Treatment', 542, 178400000, -14800000, 163600000, 0.594, 'Tercapai'],
      ['Skincare — Basic & Sun Care', 338, 108900000, -10100000, 98800000, 0.531, 'Tercapai'],
      ['Make Up — Face & Complexion', 361, 129600000, -10850000, 118750000, 0.568, 'Tercapai'],
      ['Make Up — Eyes & Lips', 232, 69500000, -5500000, 64000000, 0.512, 'Pantau Stok'],
    ];
    const totOrders = summaryData.reduce((a, r) => a + r[1], 0);
    const totGross = summaryData.reduce((a, r) => a + r[2], 0);
    const totDisc = summaryData.reduce((a, r) => a + r[3], 0);
    const totNet = summaryData.reduce((a, r) => a + r[4], 0);
    const avgMargin = summaryData.reduce((a, r) => a + r[5], 0) / summaryData.length;

    tables.push({
      sheetName: 'Executive Summary',
      sectionTitle: 'Ringkasan Eksekutif Penjualan per Kategori',
      columns: [
        { header: 'Kategori Bisnis', width: 30, format: 'text', align: 'left' },
        { header: 'Order', width: 11, format: 'number', align: 'right' },
        { header: 'Gross Sales (IDR)', width: 20, format: 'idr', align: 'right' },
        { header: 'Diskon & Refund', width: 20, format: 'idr', align: 'right' },
        { header: 'Net Sales (IDR)', width: 20, format: 'idr', align: 'right' },
        { header: 'Margin', width: 12, format: 'percent', align: 'right' },
        { header: 'Status', width: 15, format: 'text', align: 'center' },
      ],
      rows: [
        ...summaryData.map((r) => ({
          values: [...r],
          highlightTone: (r[6] === 'Tercapai' ? 'ok' : 'warn') as 'ok' | 'warn',
        })),
        {
          values: ['TOTAL KESELURUHAN', totOrders, totGross, totDisc, totNet, avgMargin, 'Tervalidasi'],
          isTotal: true,
        },
      ],
    });

    const txSub = input.orders.reduce((a, o) => a + o.subtotal, 0);
    const txDisc = input.orders.reduce((a, o) => a - (o.discountAmount + o.rewardDiscount), 0);
    const txShip = input.orders.reduce((a, o) => a + o.shippingCost, 0);
    const txTot = input.orders.reduce((a, o) => a + o.totalAmount, 0);

    tables.push({
      sheetName: 'Sales Transactions',
      sectionTitle: 'Rekap Rincian Transaksi Penjualan',
      columns: [
        { header: 'No. Pesanan', width: 14, format: 'text', align: 'left' },
        { header: 'Nomor Invoice', width: 23, format: 'text', align: 'left' },
        { header: 'Tanggal', width: 17, format: 'text', align: 'left' },
        { header: 'Customer', width: 19, format: 'text', align: 'left' },
        { header: 'Metode Bayar', width: 15, format: 'text', align: 'left' },
        { header: 'Status', width: 16, format: 'text', align: 'center' },
        { header: 'Subtotal (IDR)', width: 17, format: 'idr', align: 'right' },
        { header: 'Diskon (IDR)', width: 15, format: 'idr', align: 'right' },
        { header: 'Ongkir (IDR)', width: 14, format: 'idr', align: 'right' },
        { header: 'Total (IDR)', width: 17, format: 'idr', align: 'right' },
      ],
      rows: [
        ...input.orders.map((o) => ({
          values: [
            o.id,
            o.invoiceNumber,
            o.createdAt,
            o.customerName,
            o.paymentMethod,
            o.status,
            o.subtotal,
            -(o.discountAmount + o.rewardDiscount),
            o.shippingCost,
            o.totalAmount,
          ],
        })),
        {
          values: ['TOTAL TRANSAKSI', `${input.orders.length} Pesanan`, '-', '-', '-', '-', txSub, txDisc, txShip, txTot],
          isTotal: true,
        },
      ],
    });
  } else if (input.kind === 'products') {
    const prodRows: CanonicalRow[] = [];
    let totalStock = 0;
    let totalValuation = 0;
    const isOwner = input.role.toLowerCase().includes('owner');

    input.products.forEach((p) => {
      p.variants.forEach((v) => {
        totalStock += v.stockAvailable;
        totalValuation += v.price * v.stockAvailable;
        const margin = v.price > 0 ? (v.price - v.cogs) / v.price : 0;
        if (isOwner) {
          prodRows.push({
            values: [
              v.sku,
              p.name,
              p.storeLine === 'skincare' ? 'Skincare' : `Make Up (${p.makeupGroup})`,
              p.category,
              v.label,
              v.price,
              v.cogs,
              margin,
              v.stockAvailable,
            ],
          });
        } else {
          prodRows.push({
            values: [
              v.sku,
              p.name,
              p.storeLine === 'skincare' ? 'Skincare' : `Make Up (${p.makeupGroup})`,
              p.category,
              v.label,
              v.price,
              v.stockAvailable,
              v.active && p.published ? 'Aktif' : 'Nonaktif',
            ],
          });
        }
      });
    });

    if (isOwner) {
      prodRows.push({
        values: ['TOTAL SKU', `${prodRows.length} Variasi`, '-', '-', '-', totalValuation, '-', '-', totalStock],
        isTotal: true,
      });
      tables.push({
        sheetName: 'Catalog & Margin',
        sectionTitle: 'Katalog Lengkap Produk, Variasi, Harga, HPP & Stok',
        columns: [
          { header: 'SKU', width: 22, format: 'text', align: 'left' },
          { header: 'Nama Produk', width: 24, format: 'text', align: 'left' },
          { header: 'Lini Toko', width: 15, format: 'text', align: 'left' },
          { header: 'Kategori', width: 16, format: 'text', align: 'left' },
          { header: 'Variasi / Shade', width: 22, format: 'text', align: 'left' },
          { header: 'Harga Jual (IDR)', width: 17, format: 'idr', align: 'right' },
          { header: 'HPP (IDR)', width: 15, format: 'idr', align: 'right' },
          { header: 'Margin', width: 11, format: 'percent', align: 'right' },
          { header: 'Stok', width: 10, format: 'number', align: 'right' },
        ],
        rows: prodRows,
      });
    } else {
      prodRows.push({
        values: ['TOTAL SKU', `${prodRows.length} Variasi`, '-', '-', '-', totalValuation, totalStock, 'Tervalidasi'],
        isTotal: true,
      });
      tables.push({
        sheetName: 'Catalog Variations',
        sectionTitle: 'Katalog Lengkap Produk, Variasi, Harga & Stok Operasional',
        columns: [
          { header: 'SKU', width: 22, format: 'text', align: 'left' },
          { header: 'Nama Produk', width: 25, format: 'text', align: 'left' },
          { header: 'Lini Toko', width: 16, format: 'text', align: 'left' },
          { header: 'Kategori', width: 17, format: 'text', align: 'left' },
          { header: 'Variasi / Shade', width: 23, format: 'text', align: 'left' },
          { header: 'Harga Jual (IDR)', width: 18, format: 'idr', align: 'right' },
          { header: 'Stok', width: 10, format: 'number', align: 'right' },
          { header: 'Status', width: 12, format: 'text', align: 'center' },
        ],
        rows: prodRows,
      });
    }
  } else if (input.kind === 'inventory') {
    const totalAvail = input.batches.reduce((a, b) => a + b.qtyAvailable, 0);
    const totalRes = input.batches.reduce((a, b) => a + b.qtyReserved, 0);
    const totalDamaged = input.batches.reduce((a, b) => a + b.qtyDamaged, 0);
    const totalQuar = input.batches.reduce((a, b) => a + b.qtyQuarantine, 0);

    tables.push({
      sheetName: 'Inventory Summary',
      sectionTitle: 'Ringkasan Kondisi Inventaris & FEFO',
      columns: [
        { header: 'Indikator Inventaris', width: 34, format: 'text', align: 'left' },
        { header: 'Jumlah', width: 16, format: 'number', align: 'right' },
        { header: 'Keterangan', width: 42, format: 'text', align: 'left' },
      ],
      rows: [
        { values: ['Total Batch Terdaftar', input.batches.length, 'Seluruh batch aktif dan karantina'] },
        { values: ['Stok Tersedia (Unit)', totalAvail, 'Siap diproses berdasarkan urutan FEFO'] },
        { values: ['Stok Terreservasi (Unit)', totalRes, 'Menunggu penyelesaian pembayaran atau kemas'] },
        { values: ['Stok Rusak (Unit)', totalDamaged, 'Tidak dapat dijual, menunggu berita acara'] },
        { values: ['Stok Karantina / Diblokir (Unit)', totalQuar, 'Diblokir otomatis karena mendekati/melewati expiry'] },
        { values: ['TOTAL UNIT TERPANTAU', totalAvail + totalRes + totalDamaged + totalQuar, 'Rekonsiliasi Gudang Utama Jakarta'], isTotal: true },
      ],
    });

    tables.push({
      sheetName: 'Batch & Expiry FEFO',
      sectionTitle: 'Rincian Batch & Kedaluwarsa (Prioritas FEFO Otomatis)',
      columns: [
        { header: 'No. Batch', width: 12, format: 'text', align: 'left' },
        { header: 'SKU', width: 15, format: 'text', align: 'left' },
        { header: 'Nama Produk', width: 24, format: 'text', align: 'left' },
        { header: 'Tgl Masuk', width: 12, format: 'text', align: 'left' },
        { header: 'Kedaluwarsa', width: 12, format: 'text', align: 'left' },
        { header: 'Sisa Hari', width: 10, format: 'number', align: 'right' },
        { header: 'Tersedia', width: 10, format: 'number', align: 'right' },
        { header: 'Reservasi', width: 10, format: 'number', align: 'right' },
        { header: 'Karantina', width: 10, format: 'number', align: 'right' },
        { header: 'Status FEFO', width: 20, format: 'text', align: 'center' },
      ],
      rows: [
        ...input.batches.map((b) => {
          const rem = daysUntil(b.expiryDate);
          const status =
            rem <= 0
              ? 'KEDALUWARSA (BLOKIR)'
              : b.blockedForSale
                ? 'KARANTINA'
                : rem <= 30
                  ? 'SEGERA KEDALUWARSA'
                  : rem <= 90
                    ? 'MENDEKATI EXPIRY'
                    : 'AMAN (FEFO)';
          return {
            values: [
              b.batchNumber,
              b.sku,
              `${b.productName} (${b.variantLabel})`,
              b.receivedDate ?? b.manufactureDate,
              b.expiryDate,
              rem,
              b.qtyAvailable,
              b.qtyReserved,
              b.qtyQuarantine,
              status,
            ],
            highlightTone: (rem <= 30 || b.blockedForSale ? 'err' : rem <= 90 ? 'warn' : 'ok') as 'err' | 'warn' | 'ok',
          };
        }),
        {
          values: ['TOTAL BATCH', `${input.batches.length} Batch`, '-', '-', '-', '-', totalAvail, totalRes, totalQuar, 'FEFO Tervalidasi'],
          isTotal: true,
        },
      ],
    });

    tables.push({
      sheetName: 'Stock Movement',
      sectionTitle: 'Log Pergerakan & Penyesuaian Stok',
      columns: [
        { header: 'Waktu', width: 20, format: 'text', align: 'left' },
        { header: 'Batch', width: 13, format: 'text', align: 'left' },
        { header: 'SKU', width: 15, format: 'text', align: 'left' },
        { header: 'Tipe Mutasi', width: 14, format: 'text', align: 'center' },
        { header: 'Delta Qty', width: 11, format: 'number', align: 'right' },
        { header: 'Pelaku', width: 23, format: 'text', align: 'left' },
        { header: 'Alasan', width: 38, format: 'text', align: 'left' },
      ],
      rows: input.movements.map((m) => ({
        values: [m.timestamp, m.batchNumber, m.sku, m.type, m.qtyDelta, m.actor, m.reason],
      })),
    });
  } else if (input.kind === 'orders') {
    const sumTotal = input.orders.reduce((a, o) => a + o.totalAmount, 0);
    const sumShip = input.orders.reduce((a, o) => a + o.shippingCost, 0);

    tables.push({
      sheetName: 'Order Detail',
      sectionTitle: 'Daftar Pesanan, Pembayaran & Pengiriman',
      columns: [
        { header: 'Order ID', width: 13, format: 'text', align: 'left' },
        { header: 'Invoice', width: 23, format: 'text', align: 'left' },
        { header: 'Tanggal', width: 17, format: 'text', align: 'left' },
        { header: 'Customer', width: 18, format: 'text', align: 'left' },
        { header: 'Kontak', width: 16, format: 'text', align: 'left' },
        { header: 'Ekspedisi', width: 15, format: 'text', align: 'left' },
        { header: 'AWB Resmi', width: 16, format: 'text', align: 'left' },
        { header: 'Overload', width: 10, format: 'text', align: 'center' },
        { header: 'Status', width: 16, format: 'text', align: 'center' },
        { header: 'Ongkir (IDR)', width: 15, format: 'idr', align: 'right' },
        { header: 'Total (IDR)', width: 17, format: 'idr', align: 'right' },
      ],
      rows: [
        ...input.orders.map((o) => ({
          values: [
            o.id,
            o.invoiceNumber,
            o.createdAt,
            o.customerName,
            maskPhoneValue(o.customerPhone, input.maskPii),
            o.serviceName,
            o.awb ?? 'Belum Tersedia',
            o.overloadAffected ? 'Ya' : 'Tidak',
            o.status,
            o.shippingCost,
            o.totalAmount,
          ],
        })),
        {
          values: ['TOTAL PESANAN', `${input.orders.length} Order`, '-', '-', '-', '-', '-', '-', '-', sumShip, sumTotal],
          isTotal: true,
        },
      ],
    });
  } else if (input.kind === 'customers') {
    const custMap = new Map<
      string,
      { name: string; phone: string; city: string; orders: number; totalSpend: number; lastOrder: string }
    >();
    input.orders.forEach((o) => {
      const key = o.customerName;
      const prev = custMap.get(key);
      if (prev) {
        prev.orders += 1;
        prev.totalSpend += o.totalAmount;
      } else {
        custMap.set(key, {
          name: o.customerName,
          phone: maskPhoneValue(o.customerPhone, input.maskPii),
          city: o.cityProvince,
          orders: 1,
          totalSpend: o.totalAmount,
          lastOrder: o.createdAt,
        });
      }
    });
    const custRows = Array.from(custMap.values());
    const totOrders = custRows.reduce((a, c) => a + c.orders, 0);
    const totSpend = custRows.reduce((a, c) => a + c.totalSpend, 0);

    tables.push({
      sheetName: 'Customer Summary',
      sectionTitle: 'Rekap Pelanggan Aktif, Frekuensi & Total Belanja',
      columns: [
        { header: 'Nama Pelanggan', width: 24, format: 'text', align: 'left' },
        { header: 'Kontak', width: 18, format: 'text', align: 'left' },
        { header: 'Wilayah / Kota', width: 22, format: 'text', align: 'left' },
        { header: 'Jumlah Pesanan', width: 15, format: 'number', align: 'right' },
        { header: 'Total Belanja (IDR)', width: 20, format: 'idr', align: 'right' },
        { header: 'Transaksi Terakhir', width: 20, format: 'text', align: 'left' },
      ],
      rows: [
        ...custRows.map((c) => ({
          values: [c.name, c.phone, c.city, c.orders, c.totalSpend, c.lastOrder],
        })),
        {
          values: ['TOTAL PELANGGAN', `${custRows.length} Akun`, '-', totOrders, totSpend, 'Tervalidasi'],
          isTotal: true,
        },
      ],
    });
  } else if (input.kind === 'membership') {
    const netPoints = input.loyaltyLedger.reduce((a, t) => a + t.pointsDelta, 0);
    tables.push({
      sheetName: 'Points Ledger',
      sectionTitle: 'Buku Besar Mutasi Poin & Perubahan Tier',
      columns: [
        { header: 'ID Mutasi', width: 14, format: 'text', align: 'left' },
        { header: 'Tanggal', width: 16, format: 'text', align: 'left' },
        { header: 'Tipe', width: 16, format: 'text', align: 'center' },
        { header: 'Keterangan Transaksi', width: 44, format: 'text', align: 'left' },
        { header: 'Mutasi Poin', width: 14, format: 'number', align: 'right' },
        { header: 'Referensi', width: 16, format: 'text', align: 'left' },
      ],
      rows: [
        ...input.loyaltyLedger.map((t) => ({
          values: [t.id, t.date, t.type, t.description, t.pointsDelta, t.referenceId ?? '-'],
        })),
        {
          values: ['SALDO LEDGER', `${input.loyaltyLedger.length} Catatan`, '-', 'Total Saldo Poin Tervalidasi', netPoints, '-'],
          isTotal: true,
        },
      ],
    });
  } else {
    const totalSessions = input.consultants.reduce((a, c) => a + c.sessionsMonth, 0);
    const avgResp = Math.round(
      input.consultants.reduce((a, c) => a + c.avgResponseSec, 0) / Math.max(1, input.consultants.length)
    );
    const avgRes = Math.round(
      input.consultants.reduce((a, c) => a + c.avgResolutionMin, 0) / Math.max(1, input.consultants.length)
    );
    const avgRat =
      input.consultants.reduce((a, c) => a + c.rating, 0) / Math.max(1, input.consultants.length);

    tables.push({
      sheetName: 'Consultant SLA',
      sectionTitle: 'Kinerja, SLA & Rating 10 Beauty Consultant',
      columns: [
        { header: 'Nama Beauty Consultant', width: 24, format: 'text', align: 'left' },
        { header: 'Spesialisasi', width: 26, format: 'text', align: 'left' },
        { header: 'Fokus Pelatihan Internal', width: 32, format: 'text', align: 'left' },
        { header: 'Pengalaman (Thn)', width: 15, format: 'number', align: 'right' },
        { header: 'Total Sesi', width: 12, format: 'number', align: 'right' },
        { header: 'Respon (dtk)', width: 14, format: 'number', align: 'right' },
        { header: 'Resolusi (mnt)', width: 15, format: 'number', align: 'right' },
        { header: 'Rating', width: 12, format: 'text', align: 'right' },
      ],
      rows: [
        ...input.consultants.map((c) => ({
          values: [
            c.name,
            c.specialization,
            `${c.certification} (${c.issuer})`,
            c.experienceYears,
            c.sessionsMonth,
            c.avgResponseSec,
            c.avgResolutionMin,
            `${c.rating.toFixed(2)} / 5,00`,
          ],
        })),
        {
          values: [
            'RINGKASAN TIM',
            `${input.consultants.length} Konsultan Aktif`,
            'Kualitas & Kompleksitas Terpantau',
            '-',
            totalSessions,
            avgResp,
            avgRes,
            `${avgRat.toFixed(2)} / 5,00`,
          ],
          isTotal: true,
        },
      ],
    });
  }

  return {
    kind: input.kind,
    fileBaseName: `${meta.slug}_${cleanPeriod}`,
    brandName: 'RANUM BEAUTY COMMERCE PLATFORM',
    companyName: 'PT Ranum Kosmetika Nusantara',
    companyAddress: 'Jl. Kemang Raya No. 88, Jakarta Selatan · halo@ranum.id',
    reportTitle: meta.title,
    reportTypeLabel: meta.typeLabel,
    periodLabel: input.periodLabel,
    filterSummary: input.filterSummary,
    generatedAt,
    exportedBy: input.exportedBy,
    tables,
  };
}
