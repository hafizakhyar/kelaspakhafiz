'use client';

import type { RekapPresensiKelas } from '@/lib/services/presensiService';
import { exportToCSV } from '@/lib/utils/exportUtils';

function formatTanggalShort(tgl: string): string {
  const d = new Date(tgl + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

function buildSheetRows(rekap: RekapPresensiKelas): (string | number)[][] {
  const { tanggalList, rows } = rekap;

  const headerPertemuan = tanggalList.map(
    (tgl, i) => `P${i + 1} (${formatTanggalShort(tgl)})`
  );

  const header = [
    'No',
    'NIS',
    'Nama Siswa',
    ...headerPertemuan,
    'Total Hadir (H)',
    'Total Sakit (S)',
    'Total Izin (I)',
    'Total Alpa (A)',
    'Persentase Kehadiran (%)',
    'Persentase Sakit (%)',
    'Persentase Izin (%)',
    'Persentase Alpa (%)',
  ];

  const dataRows = rows.map((r) => [
    r.no,
    r.nis,
    r.nama,
    ...tanggalList.map((tgl) => r.statusPerTanggal[tgl] ?? 'H'),
    r.totalH,
    r.totalS,
    r.totalI,
    r.totalA,
    r.persenH,
    r.persenS,
    r.persenI,
    r.persenA,
  ]);

  return [header, ...dataRows];
}

function buildCsvRecords(rekap: RekapPresensiKelas): Record<string, unknown>[] {
  const { tanggalList, rows } = rekap;

  return rows.map((r) => {
    const record: Record<string, unknown> = {
      No: r.no,
      NIS: r.nis,
      'Nama Siswa': r.nama,
    };

    tanggalList.forEach((tgl, i) => {
      record[`P${i + 1} (${formatTanggalShort(tgl)})`] =
        r.statusPerTanggal[tgl] ?? 'H';
    });

    record['Total Hadir (H)'] = r.totalH;
    record['Total Sakit (S)'] = r.totalS;
    record['Total Izin (I)'] = r.totalI;
    record['Total Alpa (A)'] = r.totalA;
    record['Persentase Kehadiran (%)'] = r.persenH;
    record['Persentase Sakit (%)'] = r.persenS;
    record['Persentase Izin (%)'] = r.persenI;
    record['Persentase Alpa (%)'] = r.persenA;

    return record;
  });
}

function sanitizeSheetName(name: string): string {
  return name.replace(/[\\/*?:[\]]/g, '_').slice(0, 31);
}

export async function exportRekapToExcel(
  rekapList: RekapPresensiKelas[],
  filename: string
): Promise<void> {
  const XLSX = await import('xlsx');
  const workbook = XLSX.utils.book_new();

  rekapList.forEach((rekap) => {
    const sheetData = buildSheetRows(rekap);
    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

    const colWidths = sheetData[0].map((_, colIdx) => {
      const maxLen = sheetData.reduce((max, row) => {
        const val = String(row[colIdx] ?? '');
        return Math.max(max, val.length);
      }, 0);
      return { wch: Math.min(Math.max(maxLen + 2, 8), 30) };
    });
    worksheet['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      sanitizeSheetName(rekap.kelas)
    );
  });

  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

export function exportRekapToCSV(
  rekapList: RekapPresensiKelas[],
  filename: string
): void {
  if (rekapList.length === 1) {
    const records = buildCsvRecords(rekapList[0]);
    exportToCSV(records, filename);
    return;
  }

  rekapList.forEach((rekap) => {
    const records = buildCsvRecords(rekap);
    const safeKelas = rekap.kelas.replace(/\s+/g, '_');
    exportToCSV(records, `${filename}_${safeKelas}`);
  });
}
