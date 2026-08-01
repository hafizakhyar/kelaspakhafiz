'use client';

import Papa from 'papaparse';

// ─── CSV Export ──────────────────────────────────────────────────────────────

export function exportToCSV(data: Record<string, unknown>[], filename: string): void {
  const csv = Papa.unparse(data);
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// ─── CSV Import ──────────────────────────────────────────────────────────────

export function importFromCSV<T>(
  file: File,
  onSuccess: (data: T[]) => void,
  onError: (msg: string) => void
): void {
  Papa.parse<T>(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      if (results.errors.length > 0) {
        onError(`Kesalahan parsing CSV: ${results.errors[0].message}`);
        return;
      }
      onSuccess(results.data);
    },
    error: (err) => {
      onError(`Gagal membaca file: ${err.message}`);
    },
  });
}

// ─── PDF Export ──────────────────────────────────────────────────────────────

export interface PDFColumn {
  header: string;
  dataKey: string;
}

export interface PDFExportOptions {
  title: string;
  subtitle?: string;
  columns: PDFColumn[];
  data: Record<string, unknown>[];
  filename: string;
  orientation?: 'portrait' | 'landscape';
}

export async function exportToPDF(options: PDFExportOptions): Promise<void> {
  const { title, subtitle, columns, data, filename, orientation = 'portrait' } = options;

  // Dynamic import to avoid SSR issues
  const jsPDFModule = await import('jspdf');
  const jsPDF = jsPDFModule.default;
  const autoTableModule = await import('jspdf-autotable');
  const autoTable = autoTableModule.default;

  const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });

  // Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 18);

  // Subtitle
  if (subtitle) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.text(subtitle, 14, 26);
    doc.setTextColor(0);
  }

  // Generated date
  doc.setFontSize(8);
  doc.setTextColor(150);
  const now = new Date();
  doc.text(
    `Dicetak: ${now.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })} ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
    14,
    subtitle ? 32 : 26
  );
  doc.setTextColor(0);

  const startY = subtitle ? 38 : 32;

  autoTable(doc, {
    startY,
    head: [columns.map((c) => c.header)],
    body: data.map((row) => columns.map((c) => row[c.dataKey] ?? '')),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 248, 255] },
    margin: { left: 14, right: 14 },
  });

  doc.save(`${filename}.pdf`);
}
