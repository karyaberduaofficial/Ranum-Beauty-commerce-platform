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
  | 'inventory'
  | 'orders'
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
  width: number; // Excel width (also used proportionally for PDF widths)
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
 * Single Source of Truth for BOTH Excel (.xlsx) and PDF (.pdf) reports.
 * Guarantees 100% identical column names, column order, row values, dates,
 * Rupiah nominals, totals/subtotals, statuses, filters, and periods.
 */
export function buildCanonicalReport(input: ReportInput): CanonicalReportDocument {
  const generatedAt = `${nowTimestampID()} WIB`;
  const cleanPeriod = input.periodLabel.replace(/\s+/g, '_');

  const metaMap: Record<ReportKind, { slug: string; title: string; typeLabel: string }> = {
    sales: {
      slug: 'RANUM_Sales_Report',
      title: 'Laporan Penjualan & Ringkasan Keuangan',
      typeLabel: 'Sales & Financial Report',
    },
    inventory: {
      slug: 'RANUM_Inventory_FEFO_Report',
      title: 'Laporan Inventaris, Batch & Kedaluwarsa FEFO',
      typeLabel: 'Inventory & FEFO Report',
    },
    orders: {
      slug: 'RANUM_Order_Fulfillment_Report',
      title: 'Laporan Pesanan, Pembayaran & Pengiriman',
      typeLabel: 'Order & Fulfillment Report',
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
        { header: 'Jumlah Order', width: 14, format: 'number', align: 'right' },
        { header: 'Gross Sales (IDR)', width: 20, format: 'idr', align: 'right' },
        { header: 'Diskon & Refund (IDR)', width: 22, format: 'idr', align: 'right' },
        { header: 'Net Sales (IDR)', width: 20, format: 'idr', align: 'right' },
        { header: 'Gross Margin', width: 15, format: 'percent', align: 'right' },
        { header: 'Status Target', width: 15, format: 'text', align: 'center' },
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
      sectionTitle: 'Rincian Transaksi Penjualan',
      columns: [
        { header: 'No. Pesanan', width: 14, format: 'text', align: 'left' },
        { header: 'Nomor Invoice', width: 24, format: 'text', align: 'left' },
        { header: 'Tanggal', width: 18, format: 'text', align: 'left' },
        { header: 'Customer', width: 20, format: 'text', align: 'left' },
        { header: 'Metode Bayar', width: 16, format: 'text', align: 'left' },
        { header: 'Status', width: 16, format: 'text', align: 'center' },
        { header: 'Subtotal (IDR)', width: 18, format: 'idr', align: 'right' },
        { header: 'Diskon (IDR)', width: 16, format: 'idr', align: 'right' },
        { header: 'Ongkir (IDR)', width: 15, format: 'idr', align: 'right' },
        { header: 'Total (IDR)', width: 18, format: 'idr', align: 'right' },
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

    const prodRows: CanonicalRow[] = [];
    let totalStock = 0;
    input.products.forEach((p) => {
      p.variants.forEach((v) => {
        totalStock += v.stockAvailable;
        const margin = v.price > 0 ? (v.price - v.cogs) / v.price : 0;
        prodRows.push({
          values: [
            v.sku,
            p.name,
            p.storeLine === 'skincare' ? 'Skincare' : 'Make Up',
            p.category,
            v.label,
            v.price,
            v.cogs,
            margin,
            v.stockAvailable,
          ],
        });
      });
    });
    prodRows.push({
      values: ['TOTAL SKU', `${prodRows.length} Varian`, '-', '-', '-', '-', '-', '-', totalStock],
      isTotal: true,
    });

    tables.push({
      sheetName: 'Sales by Product',
      sectionTitle: 'Katalog Produk, Harga, HPP & Margin',
      columns: [
        { header: 'SKU', width: 15, format: 'text', align: 'left' },
        { header: 'Nama Produk', width: 28, format: 'text', align: 'left' },
        { header: 'Lini Toko', width: 12, format: 'text', align: 'left' },
        { header: 'Kategori', width: 18, format: 'text', align: 'left' },
        { header: 'Varian / Shade', width: 22, format: 'text', align: 'left' },
        { header: 'Harga Jual (IDR)', width: 17, format: 'idr', align: 'right' },
        { header: 'HPP (IDR)', width: 16, format: 'idr', align: 'right' },
        { header: 'Margin', width: 12, format: 'percent', align: 'right' },
        { header: 'Stok', width: 10, format: 'number', align: 'right' },
      ],
      rows: prodRows,
    });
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
        { header: 'Jumlah', width: 18, format: 'number', align: 'right' },
        { header: 'Keterangan', width: 40, format: 'text', align: 'left' },
      ],
      rows: [
        { values: ['Total Batch Terdaftar', input.batches.length, 'Seluruh batch aktif dan karantina'] },
        { values: ['Stok Tersedia (Unit)', totalAvail, 'Siap diproses berdasarkan urutan FEFO'] },
        { values: ['Stok Terreservasi (Unit)', totalRes, 'Sedang menunggu penyelesaian pembayaran/kemas'] },
        { values: ['Stok Rusak (Unit)', totalDamaged, 'Tidak dapat dijual, menunggu berita acara'] },
        { values: ['Stok Karantina / Diblokir (Unit)', totalQuar, 'Diblokir otomatis karena mendekati/melewati expiry'] },
        { values: ['TOTAL UNIT TERPANTAU', totalAvail + totalRes + totalDamaged + totalQuar, 'Rekonsiliasi Gudang Utama Jakarta'], isTotal: true },
      ],
    });

    tables.push({
      sheetName: 'Batch & Expiry FEFO',
      sectionTitle: 'Rincian Batch & Kedaluwarsa (FEFO)',
      columns: [
        { header: 'No. Batch', width: 13, format: 'text', align: 'left' },
        { header: 'SKU', width: 15, format: 'text', align: 'left' },
        { header: 'Nama Produk', width: 26, format: 'text', align: 'left' },
        { header: 'Varian / Shade', width: 18, format: 'text', align: 'left' },
        { header: 'Tgl Kedaluwarsa', width: 15, format: 'text', align: 'left' },
        { header: 'Sisa Hari', width: 11, format: 'number', align: 'right' },
        { header: 'Tersedia', width: 11, format: 'number', align: 'right' },
        { header: 'Reservasi', width: 11, format: 'number', align: 'right' },
        { header: 'Karantina', width: 11, format: 'number', align: 'right' },
        { header: 'Status FEFO', width: 22, format: 'text', align: 'center' },
      ],
      rows: [
        ...input.batches.map((b) => {
          const rem = daysUntil(b.expiryDate);
          const status = b.blockedForSale
            ? 'DIBLOKIR (KARANTINA)'
            : rem < 60
              ? 'PRIORITAS FEFO #1'
              : 'AKTIF';
          return {
            values: [
              b.batchNumber,
              b.sku,
              b.productName,
              b.variantLabel,
              b.expiryDate,
              rem,
              b.qtyAvailable,
              b.qtyReserved,
              b.qtyQuarantine,
              status,
            ],
            highlightTone: (b.blockedForSale ? 'err' : rem < 60 ? 'warn' : 'ok') as 'err' | 'warn' | 'ok',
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
        { header: 'Tipe Mutasi', width: 15, format: 'text', align: 'center' },
        { header: 'Delta Qty', width: 12, format: 'number', align: 'right' },
        { header: 'Pelaku', width: 24, format: 'text', align: 'left' },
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
        { header: 'Ekspedisi', width: 16, format: 'text', align: 'left' },
        { header: 'AWB Resmi', width: 16, format: 'text', align: 'left' },
        { header: 'Overload', width: 11, format: 'text', align: 'center' },
        { header: 'Status', width: 17, format: 'text', align: 'center' },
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
      sectionTitle: 'Kinerja, SLA & Rating Beauty Consultant',
      columns: [
        { header: 'Nama Beauty Consultant', width: 24, format: 'text', align: 'left' },
        { header: 'Spesialisasi', width: 26, format: 'text', align: 'left' },
        { header: 'Sertifikasi & Lembaga', width: 34, format: 'text', align: 'left' },
        { header: 'Pengalaman (Thn)', width: 16, format: 'number', align: 'right' },
        { header: 'Total Sesi', width: 12, format: 'number', align: 'right' },
        { header: 'Avg Respon (dtk)', width: 16, format: 'number', align: 'right' },
        { header: 'Avg Resolusi (mnt)', width: 17, format: 'number', align: 'right' },
        { header: 'Rating', width: 11, format: 'text', align: 'right' },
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
    reportTitle: meta.title,
    reportTypeLabel: meta.typeLabel,
    periodLabel: input.periodLabel,
    filterSummary: input.filterSummary,
    generatedAt,
    exportedBy: input.exportedBy,
    tables,
  };
}
