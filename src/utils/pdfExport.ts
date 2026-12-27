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
 * Generates a structured, print-ready multi-page PDF directly from CanonicalReportDocument.
 * Data rows, column names, order, Rupiah values, dates, and totals match Excel 100%.
 */
export async function generateStructuredPdfFromCanonical(docData: CanonicalReportDocument): Promise<string> {
  const [{ jsPDF }, { default: autoTable }, logoDataUrl] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    loadBrandLogoDataUrl(),
  ]);

  const maxCols = Math.max(...docData.tables.map((t) => t.columns.length));
  const orientation = maxCols >= 8 ? 'landscape' : 'portrait';
  const pdf = new jsPDF({ orientation, unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 36;

  const drawHeader = (pageNum: number) => {
    // Top rosewood luxury accent rule
    pdf.setFillColor(116, 62, 73);
    pdf.rect(0, 0, pageWidth, 6, 'F');

    // RANUM official logo (from Nano Banana brand suite)
    if (logoDataUrl) {
      pdf.addImage(logoDataUrl, 'PNG', marginX, 18, 108, 30);
    } else {
      pdf.setFont('times', 'bold');
      pdf.setFontSize(18);
      pdf.setTextColor(48, 42, 40);
      pdf.text('RANUM', marginX, 38);
    }

    // Right report title & metadata block
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(48, 42, 40);
    pdf.text(docData.reportTitle, pageWidth - marginX, 28, { align: 'right' });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(110, 99, 94);
    pdf.text(
      `${docData.brandName}  |  Jenis: ${docData.reportTypeLabel}`,
      pageWidth - marginX,
      41,
      { align: 'right' }
    );

    // Metadata box on page 1
    if (pageNum === 1) {
      pdf.setFillColor(248, 244, 238);
      pdf.setDrawColor(229, 217, 204);
      pdf.roundedRect(marginX, 56, pageWidth - marginX * 2, 42, 6, 6, 'FD');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.setTextColor(116, 62, 73);
      pdf.text(`Periode Laporan: ${docData.periodLabel}`, marginX + 12, 72);
      pdf.text(`Pembuat Laporan: ${docData.exportedBy}`, pageWidth / 2, 72);

      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(85, 76, 71);
      pdf.text(`Filter Aktif: ${docData.filterSummary}`, marginX + 12, 87);
      pdf.text(`Dibuat Pada: ${docData.generatedAt}`, pageWidth / 2, 87);
    } else {
      pdf.setDrawColor(229, 217, 204);
      pdf.line(marginX, 54, pageWidth - marginX, 54);
    }
  };

  docData.tables.forEach((tbl, tIdx) => {
    if (tIdx > 0) pdf.addPage();
    const startY = tIdx === 0 ? 116 : 74;

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(48, 42, 40);
    pdf.text(`${tIdx + 1}. ${tbl.sectionTitle} (${tbl.sheetName})`, marginX, startY - 8);

    const head = [tbl.columns.map((c) => c.header)];
    const body = tbl.rows.map((r) =>
      r.values.map((val, ci) => formatCellForDisplay(val, tbl.columns[ci].format))
    );

    const totalWeight = tbl.columns.reduce((acc, c) => acc + c.width, 0);
    const usableW = pageWidth - marginX * 2;
    const columnStyles: Record<number, { halign: 'left' | 'right' | 'center'; cellWidth: number }> = {};
    tbl.columns.forEach((c, idx) => {
      columnStyles[idx] = {
        halign: c.align ?? 'left',
        cellWidth: (c.width / totalWeight) * usableW,
      };
    });

    autoTable(pdf, {
      startY,
      margin: { top: 68, right: marginX, bottom: 42, left: marginX },
      head,
      body,
      showHead: 'everyPage',
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: maxCols >= 9 ? 7.5 : 8.5,
        cellPadding: { top: 5, right: 5, bottom: 5, left: 5 },
        textColor: [48, 42, 40],
        lineColor: [232, 220, 206],
        lineWidth: 0.5,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [116, 62, 73],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [252, 250, 247],
      },
      columnStyles,
      didParseCell: (hookData) => {
        if (hookData.section === 'body') {
          const srcRow = tbl.rows[hookData.row.index];
          if (srcRow?.isTotal) {
            hookData.cell.styles.fillColor = [232, 220, 206];
            hookData.cell.styles.fontStyle = 'bold';
            hookData.cell.styles.textColor = [48, 42, 40];
          }
        }
      },
      didDrawPage: (hookData) => {
        drawHeader(hookData.pageNumber);
      },
    });
  });

  // Consistent Footer + Page X of Y across ALL pages
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(229, 217, 204);
    pdf.line(marginX, pageHeight - 30, pageWidth - marginX, pageHeight - 30);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(110, 99, 94);
    pdf.text(
      `Dokumen Resmi ${docData.brandName} · Sinkron 100% dengan Workbook Excel (.xlsx)`,
      marginX,
      pageHeight - 17
    );
    pdf.text(`Halaman ${p} dari ${totalPages}`, pageWidth - marginX, pageHeight - 17, {
      align: 'right',
    });
  }

  const fileName = `${docData.fileBaseName}.pdf`;
  pdf.save(fileName);
  return fileName;
}

export async function downloadProfessionalPdf(input: ReportInput): Promise<string> {
  const canonical = buildCanonicalReport(input);
  return generateStructuredPdfFromCanonical(canonical);
}

/**
 * Generates a real structured Invoice & Packing Slip PDF with official RANUM logo.
 */
export async function downloadOrderInvoicePdf(order: Order): Promise<string> {
  const [{ jsPDF }, { default: autoTable }, logoDataUrl] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    loadBrandLogoDataUrl(),
  ]);

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 40;

  pdf.setFillColor(116, 62, 73);
  pdf.rect(0, 0, pageWidth, 7, 'F');

  if (logoDataUrl) {
    pdf.addImage(logoDataUrl, 'PNG', marginX, 22, 118, 32);
  }
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(116, 62, 73);
  pdf.text('INVOICE RESMI RANUM', pageWidth - marginX, 34, { align: 'right' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(85, 76, 71);
  pdf.text(order.invoiceNumber, pageWidth - marginX, 48, { align: 'right' });
  pdf.text(`Status Pembayaran: ${order.paymentStatus.toUpperCase()} (${order.paymentMethod})`, pageWidth - marginX, 61, {
    align: 'right',
  });

  // Customer & Order metadata box
  pdf.setFillColor(248, 244, 238);
  pdf.setDrawColor(229, 217, 204);
  pdf.roundedRect(marginX, 78, pageWidth - marginX * 2, 74, 6, 6, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(48, 42, 40);
  pdf.text('Tagihan & Alamat Pengiriman:', marginX + 12, 96);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`${order.customerName} (${order.customerPhone})`, marginX + 12, 111);
  pdf.text(order.customerAddress, marginX + 12, 125);
  pdf.text(order.cityProvince, marginX + 12, 139);

  pdf.setFont('helvetica', 'bold');
  pdf.text(`No. Pesanan: #${order.id}`, pageWidth - marginX - 12, 96, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Tanggal: ${order.createdAt}`, pageWidth - marginX - 12, 111, { align: 'right' });
  pdf.text(`Ekspedisi: ${order.serviceName}`, pageWidth - marginX - 12, 125, { align: 'right' });
  pdf.text(`Resi/AWB: ${order.awb ?? 'Belum tersedia dari ekspedisi'}`, pageWidth - marginX - 12, 139, {
    align: 'right',
  });

  autoTable(pdf, {
    startY: 168,
    margin: { left: marginX, right: marginX },
    head: [['SKU', 'Nama Produk & Varian', 'Qty', 'Harga Satuan', 'Subtotal']],
    body: order.items.map((it) => [
      it.sku,
      `${it.productName}\nVarian: ${it.variantLabel}`,
      String(it.qty),
      formatIDR(it.unitPrice),
      formatIDR(it.unitPrice * it.qty),
    ]),
    theme: 'grid',
    headStyles: { fillColor: [116, 62, 73], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 9, cellPadding: 6, textColor: [48, 42, 40], lineColor: [232, 220, 206] },
    columnStyles: {
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right', fontStyle: 'bold' },
    },
  });

  const finalY = ((pdf as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 300) + 18;
  const sumX = pageWidth - marginX - 210;
  pdf.setFontSize(9.5);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Subtotal Produk:', sumX, finalY);
  pdf.text(formatIDR(order.subtotal), pageWidth - marginX, finalY, { align: 'right' });

  let currY = finalY + 16;
  if (order.discountAmount > 0) {
    pdf.text(`Diskon Voucher (${order.voucherCode ?? '-'}):`, sumX, currY);
    pdf.text(`-${formatIDR(order.discountAmount)}`, pageWidth - marginX, currY, { align: 'right' });
    currY += 16;
  }
  if (order.rewardDiscount > 0) {
    pdf.text('Potongan Reward Poin:', sumX, currY);
    pdf.text(`-${formatIDR(order.rewardDiscount)}`, pageWidth - marginX, currY, { align: 'right' });
    currY += 16;
  }
  pdf.text('Ongkos Kirim:', sumX, currY);
  pdf.text(formatIDR(order.shippingCost), pageWidth - marginX, currY, { align: 'right' });
  currY += 10;

  pdf.setDrawColor(116, 62, 73);
  pdf.line(sumX, currY, pageWidth - marginX, currY);
  currY += 18;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(116, 62, 73);
  pdf.text('TOTAL DIBAYAR:', sumX, currY);
  pdf.text(formatIDR(order.totalAmount), pageWidth - marginX, currY, { align: 'right' });

  // Footer
  pdf.setDrawColor(229, 217, 204);
  pdf.line(marginX, pageHeight - 36, pageWidth - marginX, pageHeight - 36);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(110, 99, 94);
  pdf.text(
    `PT Ranum Kosmetika Nusantara · Invoice diterbitkan otomatis pada ${nowTimestampID()} WIB`,
    marginX,
    pageHeight - 22
  );
  pdf.text('Halaman 1 dari 1', pageWidth - marginX, pageHeight - 22, { align: 'right' });

  const fname = `RANUM_Invoice_${order.id}.pdf`;
  pdf.save(fname);
  return fname;
}
