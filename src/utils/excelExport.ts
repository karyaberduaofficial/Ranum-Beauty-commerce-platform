import type ExcelJS from 'exceljs';
import {
  buildCanonicalReport,
  type CanonicalReportDocument,
  type ReportInput,
  type ReportKind,
} from './reportDataBuilder';

export type { ReportKind };
export type ExportBundleInput = ReportInput;

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFB86B78' }, // Dusty Rose Primary
};

const TOTAL_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF5DCE0' }, // Soft Blush Pink Total Bar
};

const WARN_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFFEF5E6' },
};

const ERR_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFFCECED' },
};

const IDR_FMT = '"Rp"#,##0;-"Rp"#,##0;"Rp"0';
const PCT_FMT = '0.0%';

/**
 * Generates an Excel (.xlsx) workbook directly from CanonicalReportDocument
 * so every sheet, column header, column order, row, Rupiah value, date,
 * status, and total matches the structured PDF 100%.
 */
export async function buildExcelWorkbookFromCanonical(docData: CanonicalReportDocument): Promise<ExcelJS.Workbook> {
  const { default: ExcelJSMod } = await import('exceljs');
  const wb = new ExcelJSMod.Workbook();
  wb.creator = docData.brandName;
  wb.created = new Date();

  docData.tables.forEach((tbl) => {
    const ws = wb.addWorksheet(tbl.sheetName.slice(0, 31));
    const colCount = tbl.columns.length;

    // Consistent Brand Header Banner matching PDF metadata
    ws.getCell('A1').value = `${docData.brandName} — ${docData.reportTitle.toUpperCase()}`;
    ws.getCell('A1').font = { name: 'Calibri', size: 13.5, bold: true, color: { argb: 'FF3A2623' } };

    ws.getCell('A2').value = `Jenis: ${docData.reportTypeLabel}  |  Periode: ${docData.periodLabel}  |  Filter: ${docData.filterSummary}`;
    ws.getCell('A2').font = { name: 'Calibri', size: 10, color: { argb: 'FF7A655E' } };

    ws.getCell('A3').value = `Dibuat: ${docData.generatedAt}  |  Oleh: ${docData.exportedBy}  |  Bagian: ${tbl.sectionTitle}`;
    ws.getCell('A3').font = { name: 'Calibri', size: 9.5, italic: true, color: { argb: 'FF7A655E' } };

    // Freeze Panes & AutoFilter on Row 5
    ws.views = [{ state: 'frozen', ySplit: 5 }];
    ws.autoFilter = {
      from: { row: 5, column: 1 },
      to: { row: 5, column: colCount },
    };

    // Table Header Row (Row 5)
    const headerRow = ws.getRow(5);
    tbl.columns.forEach((col, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = col.header;
      cell.fill = HEADER_FILL;
      cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.alignment = { vertical: 'middle', horizontal: col.align ?? 'left', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFDFC8B2' } },
        bottom: { style: 'medium', color: { argb: 'FF3A2623' } },
      };
      ws.getColumn(idx + 1).width = col.width;
    });
    headerRow.height = 26;

    // Data & Total Rows (Row 6+)
    tbl.rows.forEach((rowObj, rIdx) => {
      const excelRow = ws.getRow(6 + rIdx);
      excelRow.height = 21;
      rowObj.values.forEach((val, cIdx) => {
        const col = tbl.columns[cIdx];
        const cell = excelRow.getCell(cIdx + 1);
        cell.value = val;
        cell.alignment = { vertical: 'middle', horizontal: col.align ?? 'left', wrapText: true };
        if (typeof val === 'number') {
          if (col.format === 'idr') cell.numFmt = IDR_FMT;
          else if (col.format === 'percent') cell.numFmt = PCT_FMT;
          else if (col.format === 'number') cell.numFmt = '#,##0';
        }
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FFEADCD1' } },
        };
        if (rowObj.isTotal) {
          cell.fill = TOTAL_FILL;
          cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF3A2623' } };
        } else {
          cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF3A2623' } };
          if (rowObj.highlightTone === 'err' && cIdx === colCount - 1) cell.fill = ERR_FILL;
          if (rowObj.highlightTone === 'warn' && cIdx === colCount - 1) cell.fill = WARN_FILL;
        }
      });
    });
  });

  return wb;
}

export async function downloadProfessionalExcel(input: ExportBundleInput): Promise<string> {
  const canonical = buildCanonicalReport(input);
  const wb = await buildExcelWorkbookFromCanonical(canonical);
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const fileName = `${canonical.fileBaseName}.xlsx`;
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
