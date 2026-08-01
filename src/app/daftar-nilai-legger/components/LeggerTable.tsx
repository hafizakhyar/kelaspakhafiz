'use client';

import React, { useState, useEffect } from 'react';
import Badge from '@/components/ui/Badge';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

interface NilaiSiswa {
  id: string;
  nama: string;
  nis: string;
  nh1: number | null;
  nh2: number | null;
  nh3: number | null;
  uts: number | null;
  uas: number | null;
}

interface LeggerTableProps {
  data: NilaiSiswa[];
  onNilaiChange: (id: string, field: keyof NilaiSiswa, value: number | null) => void;
  kkm: number;
  externalSortDir?: 'asc' | 'desc';
}

type SortField = 'nama' | 'na' | 'uts' | 'uas';
type SortDir = 'asc' | 'desc' | null;

function calcNA(row: NilaiSiswa): number | null {
  const { nh1, nh2, nh3, uts, uas } = row;
  const nhValues = [nh1, nh2, nh3].filter((v): v is number => v !== null);
  const hasAny = nhValues.length > 0 || uts !== null || uas !== null;
  if (!hasAny) return null;

  // Only include filled components in weighted average
  let totalWeight = 0;
  let totalScore = 0;

  if (nhValues.length > 0) {
    const nhAvg = nhValues.reduce((a, b) => a + b, 0) / nhValues.length;
    totalScore += nhAvg * 0.4;
    totalWeight += 0.4;
  }
  if (uts !== null) {
    totalScore += uts * 0.3;
    totalWeight += 0.3;
  }
  if (uas !== null) {
    totalScore += uas * 0.3;
    totalWeight += 0.3;
  }

  if (totalWeight === 0) return null;
  return Math.round((totalScore / totalWeight) * 10) / 10;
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

export default function LeggerTable({ data, onNilaiChange, kkm, externalSortDir }: LeggerTableProps) {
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
    } else if (sortField === 'uts') {
      aVal = a.uts ?? -1;
      bVal = b.uts ?? -1;
    } else if (sortField === 'uas') {
      aVal = a.uas ?? -1;
      bVal = b.uas ?? -1;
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
              <th className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-16">NH 1</th>
              <th className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-16">NH 2</th>
              <th className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-16">NH 3</th>
              <th
                className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-16 cursor-pointer select-none hover:text-foreground transition-colors"
                onClick={() => handleSort('uts')}
              >
                <span className="flex items-center justify-center gap-1">UTS <SortIcon field="uts" /></span>
              </th>
              <th
                className="px-4 py-3 text-center text-[11px] font-600 text-muted-foreground uppercase tracking-wider w-16 cursor-pointer select-none hover:text-foreground transition-colors"
                onClick={() => handleSort('uas')}
              >
                <span className="flex items-center justify-center gap-1">UAS <SortIcon field="uas" /></span>
              </th>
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
                  <td className="px-4 py-2.5 text-center">
                    <NilaiInput
                      value={siswa.nh1}
                      onChange={(v) => onNilaiChange(siswa.id, 'nh1', v)}
                      id={siswa.id}
                      field="NH1"
                    />
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <NilaiInput
                      value={siswa.nh2}
                      onChange={(v) => onNilaiChange(siswa.id, 'nh2', v)}
                      id={siswa.id}
                      field="NH2"
                    />
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <NilaiInput
                      value={siswa.nh3}
                      onChange={(v) => onNilaiChange(siswa.id, 'nh3', v)}
                      id={siswa.id}
                      field="NH3"
                    />
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <NilaiInput
                      value={siswa.uts}
                      onChange={(v) => onNilaiChange(siswa.id, 'uts', v)}
                      id={siswa.id}
                      field="UTS"
                    />
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <NilaiInput
                      value={siswa.uas}
                      onChange={(v) => onNilaiChange(siswa.id, 'uas', v)}
                      id={siswa.id}
                      field="UAS"
                    />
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
    </div>
  );
}