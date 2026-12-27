import type ExcelJS from 'exceljs';
import type {
  BeautyConsultant,
  ConsultationSession,
  InventoryBatch,
  LoyaltyTransaction,
  Order,
  Product,
  StockMovement,
} from '../types';
import { daysUntil, nowTimestampID } from './format';

export type ReportKind =
  | 'sales'
  | 'inventory'
  | 'orders'
  | 'membership'
  | 'consultant';

export interface ExportBundleInput {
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

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF743E49' },
};

const SUBHEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF4EAEC' },
};

const TOTAL_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFE8DCCE' },
};

const IDR_FMT = '"Rp"#,##0;-"Rp"#,##0;"Rp"0';
const PCT_FMT = '0.0%';

function maskPhone(phone: string, mask: boolean): string {
  if (!mask) return phone;
  return phone.replace(/(\d{4})-(\d{4})-(\d{4})/, '$1-****-$3');
}

function addBrandBanner(
  ws: ExcelJS.Worksheet,
  reportTitle: string,
  periodLabel: string,
  filterSummary: string,
  exportedBy: string,
  colCount: number
) {
  ws.getCell('A1').value = `RANUM BEAUTY COMMERCE PLATFORM — ${reportTitle.toUpperCase()}`;
  ws.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF302A28' } };

  ws.getCell('A2').value = `Periode: ${periodLabel}  |  Filter: ${filterSummary}`;
  ws.getCell('A2').font = { name: 'Calibri', size: 10, color: { argb: 'FF6E635E' } };

  ws.getCell('A3').value = `Diekspor pada: ${nowTimestampID()} WIB  |  Oleh: ${exportedBy}`;
  ws.getCell('A3').font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF6E635E' } };

  // Freeze panes below header row (row 5)
  ws.views = [{ state: 'frozen', ySplit: 5 }];
  // AutoFilter on row 5 across data columns
  ws.autoFilter = {
    from: { row: 5, column: 1 },
    to: { row: 5, column: colCount },
  };
}

function styleTableHeader(ws: ExcelJS.Worksheet, headers: string[], widths: number[]) {
  const row = ws.getRow(5);
  headers.forEach((h, idx) => {
    const cell = row.getCell(idx + 1);
    cell.value = h;
    cell.fill = HEADER_FILL;
    cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFD7C0A8' } },
      bottom: { style: 'medium', color: { argb: 'FF302A28' } },
    };
    ws.getColumn(idx + 1).width = widths[idx] ?? 18;
  });
  row.height = 24;
}

function styleDataBorder(row: ExcelJS.Row, colCount: number) {
  for (let c = 1; c <= colCount; c++) {
    const cell = row.getCell(c);
    cell.font = cell.font ?? { name: 'Calibri', size: 10, color: { argb: 'FF302A28' } };
    cell.alignment = cell.alignment ?? { vertical: 'middle', wrapText: true };
    cell.border = {
      bottom: { style: 'thin', color: { argb: 'FFE8DCCE' } },
    };
  }
}

export async function downloadProfessionalExcel(input: ExportBundleInput): Promise<string> {
  const { default: ExcelJSMod } = await import('exceljs');
  const wb = new ExcelJSMod.Workbook();
  wb.creator = 'RANUM Beauty Commerce Platform';
  wb.created = new Date();

  const fileSlug = {
    sales: 'RANUM_Sales_Report',
    inventory: 'RANUM_Inventory_FEFO_Report',
    orders: 'RANUM_Order_Fulfillment_Report',
    membership: 'RANUM_Membership_Loyalty_Report',
    consultant: 'RANUM_Consultant_SLA_Report',
  }[input.kind];

  const fileName = `${fileSlug}_${input.periodLabel.replace(/\s+/g, '_')}.xlsx`;

  if (input.kind === 'sales') {
    // Sheet 1: Executive Summary
    const ws1 = wb.addWorksheet('Executive Summary');
    const h1 = ['Kategori Bisnis', 'Jumlah Order', 'Gross Sales (IDR)', 'Diskon & Refund (IDR)', 'Net Sales (IDR)', 'Gross Margin', 'Status Target'];
    addBrandBanner(ws1, 'Sales Report — Executive Summary', input.periodLabel, input.filterSummary, input.exportedBy, h1.length);
    styleTableHeader(ws1, h1, [30, 14, 20, 22, 20, 15, 16]);

    const summaryRows = [
      ['Skincare — Serum & Treatment', 542, 178400000, -14800000, 163600000, 0.594, 'Tercapai'],
      ['Skincare — Basic & Sun Care', 338, 108900000, -10100000, 98800000, 0.531, 'Tercapai'],
      ['Make Up — Face & Complexion', 361, 129600000, -10850000, 118750000, 0.568, 'Tercapai'],
      ['Make Up — Lips & Eyes', 232, 69500000, -5500000, 64000000, 0.512, 'Pantau Stok'],
    ];
    summaryRows.forEach((vals, idx) => {
      const r = ws1.getRow(6 + idx);
      vals.forEach((v, ci) => {
        r.getCell(ci + 1).value = v;
      });
      r.getCell(3).numFmt = IDR_FMT;
      r.getCell(4).numFmt = IDR_FMT;
      r.getCell(5).numFmt = IDR_FMT;
      r.getCell(6).numFmt = PCT_FMT;
      styleDataBorder(r, h1.length);
    });
    const totRow = ws1.getRow(10);
    totRow.getCell(1).value = 'TOTAL (FORMULA AKTIF)';
    totRow.getCell(2).value = { formula: 'SUM(B6:B9)' };
    totRow.getCell(3).value = { formula: 'SUM(C6:C9)' };
    totRow.getCell(4).value = { formula: 'SUM(D6:D9)' };
    totRow.getCell(5).value = { formula: 'SUM(E6:E9)' };
    totRow.getCell(6).value = { formula: 'AVERAGE(F6:F9)' };
    totRow.getCell(7).value = 'Valid';
    totRow.getCell(3).numFmt = IDR_FMT;
    totRow.getCell(4).numFmt = IDR_FMT;
    totRow.getCell(5).numFmt = IDR_FMT;
    totRow.getCell(6).numFmt = PCT_FMT;
    for (let c = 1; c <= h1.length; c++) {
      totRow.getCell(c).fill = TOTAL_FILL;
      totRow.getCell(c).font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF302A28' } };
    }

    // Sheet 2: Sales Transactions
    const ws2 = wb.addWorksheet('Sales Transactions');
    const h2 = ['No. Pesanan', 'Invoice', 'Tanggal', 'Customer', 'Metode Bayar', 'Status', 'Subtotal (IDR)', 'Diskon (IDR)', 'Ongkir (IDR)', 'Total (IDR)'];
    addBrandBanner(ws2, 'Sales Transactions', input.periodLabel, input.filterSummary, input.exportedBy, h2.length);
    styleTableHeader(ws2, h2, [14, 24, 18, 22, 16, 16, 18, 16, 15, 18]);
    input.orders.forEach((o, i) => {
      const r = ws2.getRow(6 + i);
      r.values = [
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
      ];
      [7, 8, 9, 10].forEach((ci) => {
        r.getCell(ci).numFmt = IDR_FMT;
      });
      styleDataBorder(r, h2.length);
    });

    // Sheet 3: Sales by Product
    const ws3 = wb.addWorksheet('Sales by Product');
    const h3 = ['SKU', 'Nama Produk', 'Store Line', 'Kategori', 'Varian / Shade', 'Harga Jual (IDR)', 'HPP (IDR)', 'Gross Margin %', 'Stok Tersedia'];
    addBrandBanner(ws3, 'Sales by Product & Margin', input.periodLabel, input.filterSummary, input.exportedBy, h3.length);
    styleTableHeader(ws3, h3, [15, 30, 12, 18, 22, 18, 16, 15, 14]);
    let rowIdx = 6;
    input.products.forEach((p) => {
      p.variants.forEach((v) => {
        const r = ws3.getRow(rowIdx++);
        const margin = v.price > 0 ? (v.price - v.cogs) / v.price : 0;
        r.values = [v.sku, p.name, p.storeLine.toUpperCase(), p.category, v.label, v.price, v.cogs, margin, v.stockAvailable];
        r.getCell(6).numFmt = IDR_FMT;
        r.getCell(7).numFmt = IDR_FMT;
        r.getCell(8).numFmt = PCT_FMT;
        styleDataBorder(r, h3.length);
      });
    });

    // Sheet 4: Sales by Category
    const ws4 = wb.addWorksheet('Sales by Category');
    const h4 = ['Store Line', 'Kategori', 'Jumlah SKU Aktif', 'Rata-rata Harga (IDR)'];
    addBrandBanner(ws4, 'Sales by Category', input.periodLabel, input.filterSummary, input.exportedBy, h4.length);
    styleTableHeader(ws4, h4, [15, 24, 18, 22]);
    const catMap = new Map<string, { line: string; count: number; sumPrice: number }>();
    input.products.forEach((p) => {
      const key = `${p.storeLine}::${p.category}`;
      const prev = catMap.get(key) ?? { line: p.storeLine.toUpperCase(), count: 0, sumPrice: 0 };
      prev.count += p.variants.length;
      prev.sumPrice += p.variants.reduce((acc, v) => acc + v.price, 0);
      catMap.set(key, prev);
    });
    let ci4 = 6;
    catMap.forEach((val, key) => {
      const r = ws4.getRow(ci4++);
      r.values = [val.line, key.split('::')[1], val.count, Math.round(val.sumPrice / Math.max(1, val.count))];
      r.getCell(4).numFmt = IDR_FMT;
      styleDataBorder(r, h4.length);
    });

    // Sheet 5: Sales by Date
    const ws5 = wb.addWorksheet('Sales by Date');
    const h5 = ['Tanggal', 'Skincare Net (IDR)', 'Make Up Net (IDR)', 'Total Net Sales (IDR)'];
    addBrandBanner(ws5, 'Sales by Date', input.periodLabel, input.filterSummary, input.exportedBy, h5.length);
    styleTableHeader(ws5, h5, [16, 22, 22, 24]);
    const daily = [
      ['01 Des 2026', 24100000, 16800000],
      ['09 Des 2026', 32600000, 23400000],
      ['17 Des 2026', 39200000, 27900000],
      ['24 Des 2026', 51400000, 36800000],
      ['27 Des 2026', 58900000, 42100000],
    ];
    daily.forEach((d, idx) => {
      const rn = 6 + idx;
      const r = ws5.getRow(rn);
      r.getCell(1).value = d[0];
      r.getCell(2).value = d[1];
      r.getCell(3).value = d[2];
      r.getCell(4).value = { formula: `B${rn}+C${rn}` };
      [2, 3, 4].forEach((c) => {
        r.getCell(c).numFmt = IDR_FMT;
      });
      styleDataBorder(r, h5.length);
    });

    // Sheet 6: Discounts & Refunds
    const ws6 = wb.addWorksheet('Discounts & Refunds');
    const h6 = ['No. Pesanan', 'Voucher', 'Diskon Voucher (IDR)', 'Reward Poin (IDR)', 'Status Refund / Retur', 'Catatan'];
    addBrandBanner(ws6, 'Discounts & Refunds', input.periodLabel, input.filterSummary, input.exportedBy, h6.length);
    styleTableHeader(ws6, h6, [15, 16, 20, 20, 20, 38]);
    input.orders.forEach((o, i) => {
      const r = ws6.getRow(6 + i);
      r.values = [o.id, o.voucherCode ?? '-', o.discountAmount, o.rewardDiscount, o.status, o.returnReason ?? 'Normal'];
      r.getCell(3).numFmt = IDR_FMT;
      r.getCell(4).numFmt = IDR_FMT;
      styleDataBorder(r, h6.length);
    });
  } else if (input.kind === 'inventory') {
    const ws1 = wb.addWorksheet('Inventory Summary');
    const h1 = ['Metrik Inventaris', 'Nilai'];
    addBrandBanner(ws1, 'Inventory & FEFO Summary', input.periodLabel, input.filterSummary, input.exportedBy, h1.length);
    styleTableHeader(ws1, h1, [34, 22]);
    const totalAvail = input.batches.reduce((a, b) => a + b.qtyAvailable, 0);
    const totalRes = input.batches.reduce((a, b) => a + b.qtyReserved, 0);
    const totalQuar = input.batches.reduce((a, b) => a + b.qtyQuarantine, 0);
    [
      ['Total Batch Terdaftar', input.batches.length],
      ['Stok Tersedia (Unit)', totalAvail],
      ['Stok Terreservasi (Unit)', totalRes],
      ['Stok Karantina / Diblokir (Unit)', totalQuar],
    ].forEach((v, i) => {
      const r = ws1.getRow(6 + i);
      r.values = v;
      styleDataBorder(r, 2);
    });

    const ws2 = wb.addWorksheet('Batch & Expiry FEFO');
    const h2 = ['No. Batch', 'SKU', 'Produk', 'Varian', 'Tgl Produksi', 'Tgl Kedaluwarsa', 'Sisa Hari', 'Tersedia', 'Reservasi', 'Karantina', 'Status FEFO'];
    addBrandBanner(ws2, 'Batch & Expiry FEFO', input.periodLabel, input.filterSummary, input.exportedBy, h2.length);
    styleTableHeader(ws2, h2, [13, 15, 28, 20, 14, 15, 11, 11, 11, 11, 24]);
    input.batches.forEach((b, i) => {
      const rem = daysUntil(b.expiryDate);
      const r = ws2.getRow(6 + i);
      r.values = [
        b.batchNumber,
        b.sku,
        b.productName,
        b.variantLabel,
        b.manufactureDate,
        b.expiryDate,
        rem,
        b.qtyAvailable,
        b.qtyReserved,
        b.qtyQuarantine,
        b.blockedForSale ? 'DIBLOKIR (KARANTINA)' : rem < 60 ? 'PRIORITAS FEFO #1' : 'AKTIF',
      ];
      if (b.blockedForSale) r.getCell(11).fill = SUBHEADER_FILL;
      styleDataBorder(r, h2.length);
    });

    const ws3 = wb.addWorksheet('Stock Movement');
    const h3 = ['Waktu', 'Batch', 'SKU', 'Tipe Mutasi', 'Delta Qty', 'Pelaku', 'Alasan'];
    addBrandBanner(ws3, 'Stock Movement Ledger', input.periodLabel, input.filterSummary, input.exportedBy, h3.length);
    styleTableHeader(ws3, h3, [20, 13, 15, 16, 12, 24, 42]);
    input.movements.forEach((m, i) => {
      const r = ws3.getRow(6 + i);
      r.values = [m.timestamp, m.batchNumber, m.sku, m.type, m.qtyDelta, m.actor, m.reason];
      styleDataBorder(r, h3.length);
    });
  } else if (input.kind === 'orders') {
    const ws1 = wb.addWorksheet('Order Detail');
    const h1 = ['Order ID', 'Invoice', 'Tanggal', 'Customer', 'Kontak', 'Kota/Provinsi', 'Kurir', 'AWB Resmi', 'Overload', 'Status', 'Total (IDR)'];
    addBrandBanner(ws1, 'Order & Fulfillment Report', input.periodLabel, input.filterSummary, input.exportedBy, h1.length);
    styleTableHeader(ws1, h1, [14, 24, 18, 20, 16, 22, 16, 18, 12, 18, 18]);
    input.orders.forEach((o, i) => {
      const r = ws1.getRow(6 + i);
      r.values = [
        o.id,
        o.invoiceNumber,
        o.createdAt,
        o.customerName,
        maskPhone(o.customerPhone, input.maskPii),
        o.cityProvince,
        o.serviceName,
        o.awb ?? 'Belum Tersedia',
        o.overloadAffected ? 'Ya' : 'Tidak',
        o.status,
        o.totalAmount,
      ];
      r.getCell(11).numFmt = IDR_FMT;
      styleDataBorder(r, h1.length);
    });
  } else if (input.kind === 'membership') {
    const ws1 = wb.addWorksheet('Points Ledger');
    const h1 = ['ID Transaksi', 'Tanggal', 'Tipe', 'Keterangan', 'Mutasi Poin', 'Referensi'];
    addBrandBanner(ws1, 'Membership & Points Ledger', input.periodLabel, input.filterSummary, input.exportedBy, h1.length);
    styleTableHeader(ws1, h1, [14, 16, 16, 44, 15, 16]);
    input.loyaltyLedger.forEach((t, i) => {
      const r = ws1.getRow(6 + i);
      r.values = [t.id, t.date, t.type, t.description, t.pointsDelta, t.referenceId ?? '-'];
      styleDataBorder(r, h1.length);
    });
  } else {
    const ws1 = wb.addWorksheet('Consultant SLA');
    const h1 = ['Nama Consultant', 'Spesialisasi', 'Sertifikasi', 'Pengalaman (Thn)', 'Sesi/Bulan', 'Avg Respon (dtk)', 'Avg Resolusi (mnt)', 'Rating Customer'];
    addBrandBanner(ws1, 'Consultant Performance & SLA', input.periodLabel, input.filterSummary, input.exportedBy, h1.length);
    styleTableHeader(ws1, h1, [24, 26, 36, 16, 13, 16, 18, 16]);
    input.consultants.forEach((c, i) => {
      const r = ws1.getRow(6 + i);
      r.values = [c.name, c.specialization, `${c.certification} (${c.issuer})`, c.experienceYears, c.sessionsMonth, c.avgResponseSec, c.avgResolutionMin, c.rating];
      styleDataBorder(r, h1.length);
    });
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return fileName;
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (v: string | number) => {
    const s = String(v);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
