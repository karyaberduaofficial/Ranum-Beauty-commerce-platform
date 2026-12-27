import type { Order } from '../types';
import { formatIDR, nowTimestampID } from './format';
import {
  buildCanonicalReport,
  formatCellForDisplay,
  type CanonicalReportDocument,
  type ReportInput,
} from './reportDataBuilder';

async function loadBrandLogoDataUrl(): Promise<string | null> {
  try {
    const res = await fetch('/brand/logo-secondary-pdf.png');
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export function extractPdfTablesFromCanonical(docData: CanonicalReportDocument) {
  return docData.tables.map((tbl) => ({
    sheetName: tbl.sheetName,
    sectionTitle: tbl.sectionTitle,
    head: tbl.columns.map((c) => c.header),
    body: tbl.rows.map((r) =>
      r.values.map((val, ci) => formatCellForDisplay(val, tbl.columns[ci].format))
    ),
  }));
}

/**
 * Generates an editorial, generously-spaced, print-ready multi-page PDF directly from
 * CanonicalReportDocument. Balanced margins, clear breathing space between header,
 * metadata box, section title, table, and footer. 100% data parity with Excel (.xlsx).
 */
export async function generateStructuredPdfFromCanonical(
  docData: CanonicalReportDocument,
  options?: { returnBufferOnly?: boolean; logoOverrideDataUrl?: string | null }
): Promise<{ fileName: string; buffer?: ArrayBuffer }> {
  const [{ jsPDF }, { default: autoTable }, fetchedLogo] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    options?.logoOverrideDataUrl !== undefined ? Promise.resolve(options.logoOverrideDataUrl) : loadBrandLogoDataUrl(),
  ]);

  const logoDataUrl = fetchedLogo;
  const maxCols = Math.max(...docData.tables.map((t) => t.columns.length));
  const orientation = maxCols >= 8 ? 'landscape' : 'portrait';
  const pdf = new jsPDF({ orientation, unit: 'pt', format: 'a4' });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Generous, balanced editorial margins (Section 1)
  const marginX = 48;
  const usableW = pageWidth - marginX * 2;
  const footerLineY = pageHeight - 44;
  const tableBottomMargin = 66; // Guarantees >= 22pt clean whitespace above footer divider

  const drawPageHeader = (pageNum: number, isFirstSectionPage: boolean) => {
    // Top luxury Dusty Rose + Champagne double accent strip
    pdf.setFillColor(184, 107, 120); // Dusty Rose #B86B78
    pdf.rect(0, 0, pageWidth, 6, 'F');
    pdf.setFillColor(223, 200, 178); // Champagne #DFC8B2
    pdf.rect(0, 6, pageWidth, 2, 'F');

    // Left: Official RANUM Logo & Company Identity
    if (logoDataUrl) {
      pdf.addImage(logoDataUrl, 'PNG', marginX, 24, 114, 31);
    } else {
      pdf.setFont('times', 'bold');
      pdf.setFontSize(20);
      pdf.setTextColor(58, 38, 35);
      pdf.text('RANUM', marginX, 46);
    }

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.2);
    pdf.setTextColor(122, 101, 94); // Warm Taupe #7A655E
    pdf.text(`${docData.companyName}  ·  ${docData.companyAddress}`, marginX, 68);

    // Right: Document Title & Type Hierarchy
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13.5);
    pdf.setTextColor(58, 38, 35); // Deep Cocoa #3A2623
    pdf.text(docData.reportTitle, pageWidth - marginX, 37, { align: 'right' });

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(184, 107, 120); // Dusty Rose
    pdf.text(docData.reportTypeLabel.toUpperCase(), pageWidth - marginX, 52, { align: 'right' });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.2);
    pdf.setTextColor(122, 101, 94);
    pdf.text(docData.brandName, pageWidth - marginX, 67, { align: 'right' });

    // Clean hairline header separator with generous breathing space below
    pdf.setDrawColor(234, 220, 209); // Soft Beige #EADCD1
    pdf.setLineWidth(1);
    pdf.line(marginX, 82, pageWidth - marginX, 82);

    // Spacious Metadata Summary Card on Page 1 ONLY (24pt below header line!)
    if (pageNum === 1 && isFirstSectionPage) {
      const boxY = 104;
      const boxH = 66;
      pdf.setFillColor(251, 247, 242); // Warm Ivory #FBF7F2
      pdf.setDrawColor(234, 220, 209);
      pdf.setLineWidth(0.9);
      pdf.roundedRect(marginX, boxY, usableW, boxH, 8, 8, 'FD');

      // Subtle Dusty Rose left accent pill inside metadata card
      pdf.setFillColor(184, 107, 120);
      pdf.roundedRect(marginX, boxY, 4.5, boxH, 2, 2, 'F');

      const col2X = marginX + usableW * 0.52;

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(158, 114, 127); // Muted Mauve
      pdf.text('PERIODE LAPORAN', marginX + 18, boxY + 18);
      pdf.text('PEMBUAT LAPORAN', col2X, boxY + 18);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      pdf.setTextColor(58, 38, 35);
      pdf.text(docData.periodLabel, marginX + 18, boxY + 31);
      pdf.text(docData.exportedBy, col2X, boxY + 31);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(158, 114, 127);
      pdf.text('FILTER AKTIF', marginX + 18, boxY + 46);
      pdf.text('DIBUAT PADA', col2X, boxY + 46);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.8);
      pdf.setTextColor(122, 101, 94);
      pdf.text(docData.filterSummary, marginX + 18, boxY + 58);
      pdf.text(docData.generatedAt, col2X, boxY + 58);
    }
  };

  docData.tables.forEach((tbl, tIdx) => {
    if (tIdx > 0) pdf.addPage();
    // Generous whitespace gap between Metadata Card (ends y=170) and Section Title (y=200) -> Table (y=216)
    const sectionTitleY = tIdx === 0 ? 198 : 114;
    const tableStartY = sectionTitleY + 16;

    // Draw section title with subtle dusty-rose vertical marker
    pdf.setFillColor(184, 107, 120);
    pdf.rect(marginX, sectionTitleY - 10, 3.5, 13, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(58, 38, 35);
    pdf.text(`${tIdx + 1}. ${tbl.sectionTitle}`, marginX + 11, sectionTitleY);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(158, 114, 127);
    pdf.text(`Sheet: ${tbl.sheetName}`, pageWidth - marginX, sectionTitleY, { align: 'right' });

    const head = [tbl.columns.map((c) => c.header)];
    const body = tbl.rows.map((r) =>
      r.values.map((val, ci) => formatCellForDisplay(val, tbl.columns[ci].format))
    );

    const totalWeight = tbl.columns.reduce((acc, c) => acc + c.width, 0);
    const columnStyles: Record<number, { halign: 'left' | 'right' | 'center'; cellWidth: number }> = {};
    tbl.columns.forEach((c, idx) => {
      columnStyles[idx] = {
        halign: c.align ?? 'left',
        cellWidth: (c.width / totalWeight) * usableW,
      };
    });

    autoTable(pdf, {
      startY: tableStartY,
      // margin.top = 104 guarantees >= 22pt gap below running header on ALL continuation pages!
      margin: { top: 104, right: marginX, bottom: tableBottomMargin, left: marginX },
      head,
      body,
      showHead: 'everyPage',
      rowPageBreak: 'avoid',
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: maxCols >= 10 ? 7.6 : maxCols >= 8 ? 8.2 : 9,
        cellPadding: { top: 7.5, right: 6.5, bottom: 7.5, left: 6.5 },
        textColor: [58, 38, 35],
        lineColor: [234, 220, 209],
        lineWidth: 0.6,
        overflow: 'linebreak',
        valign: 'middle',
      },
      headStyles: {
        fillColor: [184, 107, 120], // Dusty Rose #B86B78
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        cellPadding: { top: 8.5, right: 6.5, bottom: 8.5, left: 6.5 },
      },
      alternateRowStyles: {
        fillColor: [253, 250, 247],
      },
      columnStyles,
      didParseCell: (hookData) => {
        if (hookData.section === 'body') {
          const srcRow = tbl.rows[hookData.row.index];
          if (srcRow?.isTotal) {
            hookData.cell.styles.fillColor = [245, 220, 224]; // Soft Blush Pink #F5DCE0
            hookData.cell.styles.fontStyle = 'bold';
            hookData.cell.styles.textColor = [58, 38, 35];
          }
        }
      },
      didDrawPage: (hookData) => {
        drawPageHeader(hookData.pageNumber, tIdx === 0 && hookData.pageNumber === 1);
      },
    });
  });

  // Consistent Footer + Page X of Y across ALL pages with generous whitespace above it
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(234, 220, 209);
    pdf.setLineWidth(0.8);
    pdf.line(marginX, footerLineY, pageWidth - marginX, footerLineY);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(122, 101, 94);
    pdf.text(
      `Dokumen Resmi ${docData.companyName}  ·  Data Sinkron 100% dengan Workbook Excel (.xlsx)`,
      marginX,
      footerLineY + 17
    );

    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(158, 114, 127);
    pdf.text(`Halaman ${p} dari ${totalPages}`, pageWidth - marginX, footerLineY + 17, {
      align: 'right',
    });
  }

  const fileName = `${docData.fileBaseName}.pdf`;
  if (options?.returnBufferOnly) {
    return { fileName, buffer: pdf.output('arraybuffer') };
  }
  pdf.save(fileName);
  return { fileName };
}

export async function downloadProfessionalPdf(input: ReportInput): Promise<string> {
  const canonical = buildCanonicalReport(input);
  const res = await generateStructuredPdfFromCanonical(canonical);
  return res.fileName;
}

/**
 * Generates an editorial, generously-spaced Invoice Transaksi + Bukti Pesanan (Packing Slip) PDF
 * with official RANUM logo, balanced margins, zero crowded elements, and clean page break guard.
 */
export async function downloadOrderInvoicePdf(
  order: Order,
  options: { returnBufferOnly: true; logoOverrideDataUrl?: string | null }
): Promise<ArrayBuffer>;
export async function downloadOrderInvoicePdf(
  order: Order,
  options?: { returnBufferOnly?: false; logoOverrideDataUrl?: string | null }
): Promise<string>;
export async function downloadOrderInvoicePdf(
  order: Order,
  options?: { returnBufferOnly?: boolean; logoOverrideDataUrl?: string | null }
): Promise<string | ArrayBuffer> {
  const [{ jsPDF }, { default: autoTable }, fetchedLogo] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    options?.logoOverrideDataUrl !== undefined ? Promise.resolve(options.logoOverrideDataUrl) : loadBrandLogoDataUrl(),
  ]);

  const logoDataUrl = fetchedLogo;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 48;
  const usableW = pageWidth - marginX * 2;

  // Luxury top accent bars
  pdf.setFillColor(184, 107, 120);
  pdf.rect(0, 0, pageWidth, 7, 'F');
  pdf.setFillColor(223, 200, 178);
  pdf.rect(0, 7, pageWidth, 2, 'F');

  // Header Brand & Title Block
  if (logoDataUrl) {
    pdf.addImage(logoDataUrl, 'PNG', marginX, 28, 124, 34);
  } else {
    pdf.setFont('times', 'bold');
    pdf.setFontSize(22);
    pdf.setTextColor(58, 38, 35);
    pdf.text('RANUM', marginX, 52);
  }
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(122, 101, 94);
  pdf.text('PT Ranum Kosmetika Nusantara · Jakarta Selatan, Indonesia', marginX, 76);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(184, 107, 120);
  pdf.text('INVOICE RESMI', pageWidth - marginX, 42, { align: 'right' });

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(58, 38, 35);
  pdf.text(order.invoiceNumber, pageWidth - marginX, 58, { align: 'right' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.8);
  pdf.setTextColor(31, 107, 67);
  pdf.text(
    `Status: ${order.paymentStatus.toUpperCase()} · ${order.paymentMethod}`,
    pageWidth - marginX,
    73,
    { align: 'right' }
  );

  // Header rule + 24pt breathing space
  pdf.setDrawColor(234, 220, 209);
  pdf.setLineWidth(1);
  pdf.line(marginX, 90, pageWidth - marginX, 90);

  // Customer & Shipping Info Card (y=112..204)
  const infoY = 112;
  const infoH = 92;
  pdf.setFillColor(251, 247, 242);
  pdf.setDrawColor(234, 220, 209);
  pdf.roundedRect(marginX, infoY, usableW, infoH, 8, 8, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(184, 107, 120);
  pdf.text('PENERIMA & ALAMAT PENGIRIMAN', marginX + 16, infoY + 20);
  pdf.text('DETAIL TRANSAKSI & EKSPEDISI', pageWidth - marginX - 16, infoY + 20, { align: 'right' });

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(58, 38, 35);
  pdf.text(`${order.customerName} (${order.customerPhone})`, marginX + 16, infoY + 38);
  pdf.text(`No. Pesanan: #${order.id}`, pageWidth - marginX - 16, infoY + 38, { align: 'right' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(122, 101, 94);
  pdf.text(order.customerAddress, marginX + 16, infoY + 54);
  pdf.text(order.cityProvince, marginX + 16, infoY + 70);

  pdf.text(`Tanggal: ${order.createdAt}`, pageWidth - marginX - 16, infoY + 54, { align: 'right' });
  pdf.text(
    `Kurir: ${order.serviceName} · AWB: ${order.awb ?? 'Belum Tersedia'}`,
    pageWidth - marginX - 16,
    infoY + 70,
    { align: 'right' }
  );

  // 28pt breathing gap before Line Items Table
  const tableTitleY = infoY + infoH + 30;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10.5);
  pdf.setTextColor(58, 38, 35);
  pdf.text('Rincian Produk & Variasi Pesanan', marginX, tableTitleY);

  autoTable(pdf, {
    startY: tableTitleY + 12,
    margin: { top: 80, left: marginX, right: marginX, bottom: 72 },
    head: [['SKU', 'Produk & Variasi Terpilih', 'Qty', 'Harga Satuan', 'Subtotal']],
    body: order.items.map((it) => [
      it.sku,
      `${it.productName}\nVariasi: ${it.variantLabel}`,
      String(it.qty),
      formatIDR(it.unitPrice),
      formatIDR(it.unitPrice * it.qty),
    ]),
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    theme: 'grid',
    headStyles: {
      fillColor: [184, 107, 120],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      cellPadding: 8.5,
    },
    styles: {
      fontSize: 9,
      cellPadding: 8,
      textColor: [58, 38, 35],
      lineColor: [234, 220, 209],
      valign: 'middle',
    },
    alternateRowStyles: { fillColor: [253, 250, 247] },
    columnStyles: {
      0: { cellWidth: 88 },
      2: { halign: 'right', cellWidth: 38 },
      3: { halign: 'right', cellWidth: 92 },
      4: { halign: 'right', fontStyle: 'bold', cellWidth: 96 },
    },
  });

  let currY = ((pdf as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 360) + 26;
  if (currY + 210 > pageHeight - 60) {
    pdf.addPage();
    currY = 64;
  }

  // Spacious Summary Totals Card on Right
  const sumW = 248;
  const sumX = pageWidth - marginX - sumW;
  const rowsSum: [string, string, boolean?][] = [['Subtotal Produk', formatIDR(order.subtotal)]];
  if (order.discountAmount > 0) {
    rowsSum.push([`Voucher (${order.voucherCode ?? '-'})`, `-${formatIDR(order.discountAmount)}`]);
  }
  if (order.rewardDiscount > 0) {
    rowsSum.push(['Potongan Reward Poin', `-${formatIDR(order.rewardDiscount)}`]);
  }
  rowsSum.push(['Ongkos Kirim', formatIDR(order.shippingCost)]);

  pdf.setFillColor(251, 247, 242);
  pdf.setDrawColor(234, 220, 209);
  const sumBoxH = rowsSum.length * 19 + 46;
  pdf.roundedRect(sumX, currY, sumW, sumBoxH, 8, 8, 'FD');

  let sy = currY + 20;
  pdf.setFontSize(9);
  rowsSum.forEach(([lbl, val]) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(122, 101, 94);
    pdf.text(lbl, sumX + 14, sy);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(58, 38, 35);
    pdf.text(val, sumX + sumW - 14, sy, { align: 'right' });
    sy += 19;
  });

  pdf.setDrawColor(184, 107, 120);
  pdf.setLineWidth(1);
  pdf.line(sumX + 14, sy - 4, sumX + sumW - 14, sy - 4);
  sy += 15;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(184, 107, 120);
  pdf.text('TOTAL DIBAYAR', sumX + 14, sy);
  pdf.text(formatIDR(order.totalAmount), sumX + sumW - 14, sy, { align: 'right' });

  // Cleanly Separated Bukti Pesanan / Packing Slip Section below totals (32pt gap!)
  const slipY = currY + sumBoxH + 30;
  if (slipY + 95 < pageHeight - 58) {
    pdf.setDrawColor(184, 107, 120);
    pdf.setLineDashPattern([4, 3], 0);
    pdf.setFillColor(255, 253, 251);
    pdf.roundedRect(marginX, slipY, usableW, 88, 8, 8, 'FD');
    pdf.setLineDashPattern([], 0);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.setTextColor(184, 107, 120);
    pdf.text(`BUKTI PESANAN / PACKING SLIP  ·  #${order.id}`, marginX + 16, slipY + 22);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.8);
    pdf.setTextColor(58, 38, 35);
    pdf.text(
      `Penerima: ${order.customerName} (${order.customerPhone})  ·  Total Item: ${order.items.reduce((a, i) => a + i.qty, 0)} pcs`,
      marginX + 16,
      slipY + 41
    );
    pdf.setTextColor(122, 101, 94);
    pdf.text(`Alamat: ${order.customerAddress}, ${order.cityProvince}`, marginX + 16, slipY + 57);
    pdf.text(
      `Batch FEFO: ${order.batchUsed ?? 'Standar FEFO Gudang Jakarta'}  ·  Catatan Kemas: ${order.packingNote ?? 'Standar aman RANUM'}`,
      marginX + 16,
      slipY + 73
    );
  }

  // Footer across all pages
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(234, 220, 209);
    pdf.setLineWidth(0.8);
    pdf.line(marginX, pageHeight - 44, pageWidth - marginX, pageHeight - 44);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(122, 101, 94);
    pdf.text(
      `PT Ranum Kosmetika Nusantara · Dokumen Invoice & Bukti Pesanan Resmi · ${nowTimestampID()} WIB`,
      marginX,
      pageHeight - 26
    );
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(158, 114, 127);
    pdf.text(`Halaman ${p} dari ${totalPages}`, pageWidth - marginX, pageHeight - 26, { align: 'right' });
  }

  const fname = `RANUM_Invoice_${order.id}.pdf`;
  if (options?.returnBufferOnly) {
    return pdf.output('arraybuffer');
  }
  pdf.save(fname);
  return fname;
}
