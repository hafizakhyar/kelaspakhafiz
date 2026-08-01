'use client';

import React, { useEffect, useState } from 'react';
import { Filter, Download } from 'lucide-react';
import { presensiService } from '@/lib/services/presensiService';

const mapelList = ['Kimia', 'Fisika', 'Biologi', 'Matematika', 'Bahasa Indonesia'];

interface LeggerFiltersProps {
  selectedKelas: string;
  onKelasChange: (k: string) => void;
  selectedMapel: string;
  onMapelChange: (m: string) => void;
  selectedSemester: string;
  onSemesterChange: (s: string) => void;
  onExport: () => void;
  kkm: number;
  onKKMChange: (v: number) => void;
}

export default function LeggerFilters({
  selectedKelas,
  onKelasChange,
  selectedMapel,
  onMapelChange,
  selectedSemester,
  onSemesterChange,
  onExport,
  kkm,
  onKKMChange,
}: LeggerFiltersProps) {
  const [kelasList, setKelasList] = useState<string[]>([]);

  useEffect(() => {
    presensiService.getKelasUnik().then((list) => {
      setKelasList(list);
      if (list.length > 0 && !list.includes(selectedKelas)) {
        onKelasChange(list[0]);
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-card flex flex-wrap items-end gap-3">
      <div className="flex items-center gap-2 self-center">
        <Filter size={15} className="text-muted-foreground" />
        <span className="text-sm font-500 text-muted-foreground">Filter:</span>
      </div>

      {/* Kelas */}
      <div className="flex flex-col gap-0.5">
        <label className="text-[10px] font-500 text-muted-foreground uppercase tracking-wide">
          Kelas
        </label>
        <select
          value={selectedKelas}
          onChange={(e) => onKelasChange(e.target.value)}
          className="bg-muted border border-border rounded-lg px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring cursor-pointer"
          disabled={kelasList.length === 0}
        >
          {kelasList.length === 0 ? (
            <option value="">Memuat kelas...</option>
          ) : (
            kelasList.map((k) => (
              <option key={`legger-kelas-${k}`} value={k}>{k}</option>
            ))
          )}
        </select>
      </div>

      {/* Mata Pelajaran */}
      <div className="flex flex-col gap-0.5">
        <label className="text-[10px] font-500 text-muted-foreground uppercase tracking-wide">
          Mata Pelajaran
        </label>
        <select
          value={selectedMapel}
          onChange={(e) => onMapelChange(e.target.value)}
          className="bg-muted border border-border rounded-lg px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring cursor-pointer"
        >
          {mapelList.map((m) => (
            <option key={`mapel-${m}`} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* Semester */}
      <div className="flex flex-col gap-0.5">
        <label className="text-[10px] font-500 text-muted-foreground uppercase tracking-wide">
          Semester
        </label>
        <select
          value={selectedSemester}
          onChange={(e) => onSemesterChange(e.target.value)}
          className="bg-muted border border-border rounded-lg px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring cursor-pointer"
        >
          <option value="ganjil-2026">Ganjil 2026/2027</option>
          <option value="genap-2026">Genap 2025/2026</option>
          <option value="ganjil-2025">Ganjil 2025/2026</option>
        </select>
      </div>

      {/* KKM */}
      <div className="flex flex-col gap-0.5">
        <label className="text-[10px] font-500 text-muted-foreground uppercase tracking-wide">
          KKM
        </label>
        <input
          type="number"
          value={kkm}
          onChange={(e) => onKKMChange(Number(e.target.value))}
          min={0}
          max={100}
          className="bg-muted border border-border rounded-lg px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring w-20 font-tabular"
        />
      </div>

      <div className="flex-1" />

      <button
        onClick={onExport}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--positive)] text-white text-sm font-600 hover:opacity-90 transition-opacity btn-active"
      >
        <Download size={15} />
        Ekspor Legger
      </button>
    </div>
  );
}