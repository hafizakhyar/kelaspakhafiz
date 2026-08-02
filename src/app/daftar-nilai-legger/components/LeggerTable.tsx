'use client';

import React, { useState } from 'react';
import Badge from '@/components/ui/Badge';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

interface BabSkor {
  bab: number;
  tugas1: number | null;
  tugas2: number | null;
  tugas3: number | null;
  ph: number | null;
}

interface NilaiSiswa {
  id: string;
  nama: string;
  nis: string;
  nh1: number | null;
  nh2: number | null;
  nh3: number | null;
  uts: number | null;
  uas: number | null;
  babScores: BabSkor[];
  ats: number | null;
  final: number | null;
}

interface LeggerTableProps {
  data: NilaiSiswa[];
  onNilaiChange: (id: string, field: string, value: number | null) => void;
  kkm: number;
  externalSortDir?: 'asc' | 'desc';
  semesterType: 'ganjil' | 'genap';
}

type SortField = 'nama' | 'na';
type SortDir = 'asc' | 'desc' | null;

function calcNA(row: NilaiSiswa): number | null {
  const { nh1, nh2, nh3, uts, uas, babScores, ats, final } = row;
  const values = [
    ...[nh1, nh2, nh3, uts, uas].filter((v): v is number => v !== null),
    ...babScores.flatMap((item) => [item.tugas1, item.tugas2, item.tugas3, item.ph].filter((v): v is number => v !== null)),
    ...(ats !== null ? [ats] : []),
    ...(final !== null ? [final] : []),
  ];

  if (values.length === 0) return null;

  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.round(average * 10) / 10;
}

function NilaiInput({
  value,
  onChange,
  id,
  field,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  id: string;
  field: string;
}) {
  return (
    <input
      type="number"
      min={0}
      max={100}
      value={value ?? ''}
      onChange={(e) => {
        const v = e.target.value === '' ? null : Math.min(100, Math.max(0, Number(e.target.value)));
        onChange(v);
      }}
      placeholder="—"
      aria-label={`Nilai ${field} untuk siswa ${id}`}
      className="w-14 bg-transparent border border-transparent focus:border-border focus:bg-muted rounded-md px-1.5 py-1 text-xs text-center font-tabular text-foreground placeholder:text-muted-foreground outline-none transition-colors"
    />
  );
}

export default function LeggerTable({ data, onNilaiChange, kkm, externalSortDir, semesterType }: LeggerTableProps) {
  const [sortField, setSortField] = useState<SortField | null>('nama');
  const [sortDir, setSortDir] = useState<SortDir>(externalSortDir ?? 'asc');

  // Sync internal sort direction when external sort changes
  React.useEffect(() => {
    if (externalSortDir !== undefined) {
      setSortField('nama');
      setSortDir(externalSortDir);
    }
  }, [externalSortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDir === 'asc') {
        setSortDir('desc');
      } else if (sortDir === 'desc') {
        setSortField(null);
        setSortDir(null);
      } else {
        setSortDir('asc');
      }
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    // Default: sort by name ascending
    if (!sortField || !sortDir) {
      return a.nama.localeCompare(b.nama, 'id');
    }
    let aVal: number | string = 0;
    let bVal: number | string = 0;
    if (sortField === 'nama') {
      aVal = a.nama;
      bVal = b.nama;
    } else if (sortField === 'na') {
      aVal = calcNA(a) ?? -1;
      bVal = calcNA(b) ?? -1;
    }
    if (typeof aVal === 'string') {
      return sortDir === 'asc' ? aVal.localeCompare(bVal as string,'id')
        : (bVal as string).localeCompare(aVal, 'id');
    }
    return sortDir === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
  });

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <ChevronsUpDown size={12} className="text-muted-foreground/50" />;
    if (sortDir === 'asc') return <ChevronUp size={12} className="text-primary" />;
    return <ChevronDown size={12} className="text-primary" />;
  }

  const nilaiColors = (v: number | null) => {
    if (v === null) return 'text-muted-foreground';
    if (v >= 90) return 'text-[var(--positive)] font-700';
    if (v >= kkm) return 'text-primary font-600';
    return 'text-negative font-600';
  };

  const finalLabel = semesterType === 'ganjil' ? 'ASAS' : 'ASAT';

  return (
    <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th
                className="px-4 py-3 text-left text-[11px] font-600 text-muted-foreground uppercase tracking-wider min-w-[180px] cursor-pointer select-none hover:text-foreground transition-colors"
                onClick={() => handleSort('nama')}
              >
                <span className="flex items-center gap-1">Nama Siswa <SortIcon field="nama" /></span>
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-28">NIS</th>
              {[1, 2, 3, 4].flatMap((bab) => [
                <th key={`bab-${bab}-t1`} className="px-2 py-3 text-center text-[10px] font-600 text-muted-foreground uppercase tracking-wider w-16">Bab {bab} T1</th>,
                <th key={`bab-${bab}-t2`} className="px-2 py-3 text-center text-[10px] font-600 text-muted-foreground uppercase tracking-wider w-16">Bab {bab} T2</th>,
                <th key={`bab-${bab}-t3`} className="px-2 py-3 text-center text-[10px] font-600 text-muted-foreground uppercase tracking-wider w-16">Bab {bab} T3</th>,
                <th key={`bab-${bab}-ph`} className="px-2 py-3 text-center text-[10px] font-600 text-muted-foreground uppercase tracking-wider w-16">Bab {bab} PH</th>,
              ])}
              <th className="px-2 py-3 text-center text-[10px] font-600 text-muted-foreground uppercase tracking-wider w-16">ATS</th>
              <th className="px-2 py-3 text-center text-[10px] font-600 text-muted-foreground uppercase tracking-wider w-16">{finalLabel}</th>
              <th
                className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-20 cursor-pointer select-none hover:text-foreground transition-colors"
                onClick={() => handleSort('na')}
              >
                <span className="flex items-center justify-center gap-1">NA <SortIcon field="na" /></span>
              </th>
              <th className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-28">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedData.map((siswa, idx) => {
              const na = calcNA(siswa);
              const tuntas = na !== null && na >= kkm;
              return (
                <tr
                  key={siswa.id}
                  className={`hover:bg-muted/40 transition-colors ${idx % 2 === 1 ? 'bg-muted/20' : ''}`}
                >
                  <td className="px-4 py-2.5">
                    <span className="font-500 text-foreground">{siswa.nama}</span>
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground font-tabular text-xs">{siswa.nis}</td>
                  {[1, 2, 3, 4].flatMap((bab) => {
                    const item = siswa.babScores[bab - 1] ?? { tugas1: null, tugas2: null, tugas3: null, ph: null };
                    return [
                      <td key={`${siswa.id}-bab-${bab}-t1`} className="px-2 py-2.5 text-center">
                        <NilaiInput value={item.tugas1} onChange={(v) => onNilaiChange(siswa.id, `bab-${bab}-tugas1`, v)} id={siswa.id} field={`Bab ${bab} Tugas 1`} />
                      </td>,
                      <td key={`${siswa.id}-bab-${bab}-t2`} className="px-2 py-2.5 text-center">
                        <NilaiInput value={item.tugas2} onChange={(v) => onNilaiChange(siswa.id, `bab-${bab}-tugas2`, v)} id={siswa.id} field={`Bab ${bab} Tugas 2`} />
                      </td>,
                      <td key={`${siswa.id}-bab-${bab}-t3`} className="px-2 py-2.5 text-center">
                        <NilaiInput value={item.tugas3} onChange={(v) => onNilaiChange(siswa.id, `bab-${bab}-tugas3`, v)} id={siswa.id} field={`Bab ${bab} Tugas 3`} />
                      </td>,
                      <td key={`${siswa.id}-bab-${bab}-ph`} className="px-2 py-2.5 text-center">
                        <NilaiInput value={item.ph} onChange={(v) => onNilaiChange(siswa.id, `bab-${bab}-ph`, v)} id={siswa.id} field={`Bab ${bab} PH`} />
                      </td>,
                    ];
                  })}
                  <td className="px-2 py-2.5 text-center">
                    <NilaiInput value={siswa.ats} onChange={(v) => onNilaiChange(siswa.id, 'ats', v)} id={siswa.id} field="ATS" />
                  </td>
                  <td className="px-2 py-2.5 text-center">
                    <NilaiInput value={siswa.final} onChange={(v) => onNilaiChange(siswa.id, 'final', v)} id={siswa.id} field={finalLabel} />
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`text-sm font-tabular ${nilaiColors(na)}`}>
                      {na !== null ? na.toFixed(1) : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    {na !== null ? (
                      <Badge variant={tuntas ? 'tuntas' : 'belum'}>
                        {tuntas ? 'Tuntas' : 'Belum Tuntas'}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">Belum diisi</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-border bg-muted/20 text-[11px] text-muted-foreground">
        Keterangan: PH = Penilaian Harian, ATS = Asesmen Tengah Semester, {finalLabel === 'ASAS' ? 'ASAS = Asesmen Sumatif Akhir Semester' : 'ASAT = Asesmen Sumatif Akhir Tahun'}.
      </div>
    </div>
  );
}