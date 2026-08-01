'use client';

import React from 'react';
import Badge from '@/components/ui/Badge';

type StatusPresensi = 'H' | 'I' | 'S' | 'A';

interface SiswaPresensi {
  id: string;
  no: number;
  nama: string;
  nis: string;
  keterangan: string;
  status: StatusPresensi;
}

interface PresensiTableProps {
  data: SiswaPresensi[];
  onStatusChange: (id: string, status: StatusPresensi) => void;
  onKeteranganChange: (id: string, val: string) => void;
}

const exceptionButtons: { value: StatusPresensi; label: string; activeClass: string; hoverClass: string }[] = [
  {
    value: 'S',
    label: 'Sakit',
    activeClass: 'bg-amber-100 text-amber-700 border-amber-400 font-600',
    hoverClass: 'hover:bg-amber-50 hover:border-amber-300 hover:text-amber-600',
  },
  {
    value: 'I',
    label: 'Izin',
    activeClass: 'bg-blue-100 text-blue-700 border-blue-400 font-600',
    hoverClass: 'hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600',
  },
  {
    value: 'A',
    label: 'Alpa',
    activeClass: 'bg-red-100 text-red-700 border-red-400 font-600',
    hoverClass: 'hover:bg-red-50 hover:border-red-300 hover:text-red-600',
  },
];

const statusVariantMap: Record<StatusPresensi, 'hadir' | 'izin' | 'sakit' | 'alpa'> = {
  H: 'hadir',
  I: 'izin',
  S: 'sakit',
  A: 'alpa',
};

const statusLabelMap: Record<StatusPresensi, string> = {
  H: 'Hadir',
  I: 'Izin',
  S: 'Sakit',
  A: 'Alpa',
};

export default function PresensiTable({
  data,
  onStatusChange,
}: PresensiTableProps) {
  if (data.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center shadow-card">
        <p className="text-muted-foreground text-sm">Tidak ada data siswa untuk kelas ini.</p>
      </div>
    );
  }

  const handleExceptionClick = (id: string, value: StatusPresensi, currentStatus: StatusPresensi) => {
    // Toggle: if already active, reset to Hadir; otherwise set to clicked status
    onStatusChange(id, currentStatus === value ? 'H' : value);
  };

  return (
    <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
      {/* Helper hint */}
      <div className="px-4 py-2.5 bg-emerald-50 border-b border-emerald-100 flex items-center gap-2 text-xs text-emerald-700">
        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-emerald-200 text-emerald-800 font-700 text-[10px]">✓</span>
        <span>Semua siswa <strong>default Hadir</strong>. Klik tombol pengecualian jika siswa tidak hadir. Klik ulang untuk membatalkan.</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-10">
                No
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-600 text-muted-foreground uppercase tracking-wider min-w-[180px]">
                Nama Siswa
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-28">
                NIS
              </th>
              <th className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider">
                Pengecualian (Sakit / Izin / Alpa)
              </th>
              <th className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-24">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((siswa, idx) => (
              <tr
                key={siswa.id}
                className={`transition-colors ${
                  siswa.status !== 'H' ?'bg-red-50/40'
                    : idx % 2 === 1
                    ? 'bg-muted/20 hover:bg-muted/40' :'hover:bg-muted/30'
                }`}
              >
                <td className="px-4 py-3 text-muted-foreground font-tabular text-xs">
                  {siswa.no}
                </td>
                <td className="px-4 py-3">
                  <span className="font-500 text-foreground">{siswa.nama}</span>
                </td>
                <td className="px-4 py-3 text-muted-foreground font-tabular text-xs">
                  {siswa.nis}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    {exceptionButtons.map((btn) => {
                      const isActive = siswa.status === btn.value;
                      return (
                        <button
                          key={btn.value}
                          onClick={() => handleExceptionClick(siswa.id, btn.value, siswa.status)}
                          aria-pressed={isActive}
                          aria-label={`${btn.label} untuk ${siswa.nama}`}
                          className={`px-3 py-1 rounded-full border text-xs transition-all ${
                            isActive
                              ? btn.activeClass
                              : `border-border text-muted-foreground bg-transparent ${btn.hoverClass}`
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <Badge variant={statusVariantMap[siswa.status]}>
                    {statusLabelMap[siswa.status]}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}