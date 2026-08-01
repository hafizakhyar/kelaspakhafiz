'use client';

import React, { useEffect, useState } from 'react';
import { Filter, Download, Save } from 'lucide-react';
import { presensiService } from '@/lib/services/presensiService';

interface PresensiFiltersProps {
  selectedKelas: string;
  onKelasChange: (k: string) => void;
  selectedTanggal: string;
  onTanggalChange: (t: string) => void;
  onSave: () => void;
  onExport: () => void;
  isSaving: boolean;
}

export default function PresensiFilters({
  selectedKelas,
  onKelasChange,
  selectedTanggal,
  onTanggalChange,
  onSave,
  onExport,
  isSaving,
}: PresensiFiltersProps) {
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
    <div className="bg-card border border-border rounded-xl p-4 shadow-card flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <Filter size={15} className="text-muted-foreground" />
        <span className="text-sm font-500 text-muted-foreground">Filter:</span>
      </div>

      {/* Kelas selector */}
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
              <option key={`kelas-opt-${k}`} value={k}>
                {k}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Tanggal */}
      <div className="flex flex-col gap-0.5">
        <label className="text-[10px] font-500 text-muted-foreground uppercase tracking-wide">
          Tanggal
        </label>
        <input
          type="date"
          value={selectedTanggal}
          onChange={(e) => onTanggalChange(e.target.value)}
          className="bg-muted border border-border rounded-lg px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <button
        onClick={onExport}
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-500 text-muted-foreground hover:bg-muted transition-colors btn-active"
      >
        <Download size={15} />
        Ekspor
      </button>

      <button
        onClick={onSave}
        disabled={isSaving}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-600 hover:bg-primary/90 transition-colors btn-active disabled:opacity-60"
      >
        {isSaving ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Menyimpan...
          </>
        ) : (
          <>
            <Save size={15} />
            Simpan Presensi
          </>
        )}
      </button>
    </div>
  );
}