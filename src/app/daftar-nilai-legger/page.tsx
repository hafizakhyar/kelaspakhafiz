'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import AppLayout from '@/components/AppLayout';
import LeggerFilters from './components/LeggerFilters';
import LeggerSummary from './components/LeggerSummary';
import LeggerTable from './components/LeggerTable';
import { Save, Download, Upload, ArrowDownAZ, ArrowUpZA, FileText, RefreshCw, WifiOff } from 'lucide-react';
import { nilaiService, NilaiRow } from '@/lib/services/nilaiService';
import { presensiService, SiswaRow } from '@/lib/services/presensiService';
import { exportToCSV, exportToPDF, importFromCSV } from '@/lib/utils/exportUtils';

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

function calcNA(row: NilaiSiswa): number | null {
  const { nh1, nh2, nh3, uts, uas } = row;
  const nhValues = [nh1, nh2, nh3].filter((v): v is number => v !== null);
  const hasAny = nhValues.length > 0 || uts !== null || uas !== null;
  if (!hasAny) return null;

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

export default function LeggerPage() {
  const [selectedKelas, setSelectedKelas] = useState('X IPA 1');
  const [selectedMapel, setSelectedMapel] = useState('Kimia');
  const [selectedSemester, setSelectedSemester] = useState('ganjil-2026');
  const [kkm, setKKM] = useState(75);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [nilaiData, setNilaiData] = useState<NilaiSiswa[]>([]);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const retryCountRef = useRef(0);

  const loadData = useCallback(
    async (kelas: string, mapel: string, semester: string) => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const [siswaList, nilaiList] = await Promise.all([
          presensiService.getSiswaByKelas(kelas),
          nilaiService.getNilaiBySiswaKelasMapelSemester(kelas, mapel, semester),
        ]);

        const nilaiMap = new Map<string, NilaiRow>();
        nilaiList.forEach((n) => nilaiMap.set(n.siswa_id, n));

        const merged: NilaiSiswa[] = siswaList
          .map((s: SiswaRow) => {
            const existing = nilaiMap.get(s.id);
            return {
              id: s.id,
              nama: s.nama,
              nis: s.nis,
              nh1: existing?.nh1 ?? null,
              nh2: existing?.nh2 ?? null,
              nh3: existing?.nh3 ?? null,
              uts: existing?.uts ?? null,
              uas: existing?.uas ?? null,
            };
          })
          .sort((a: NilaiSiswa, b: NilaiSiswa) => a.nama.localeCompare(b.nama, 'id'));

        setNilaiData(merged);
        retryCountRef.current = 0;
      } catch (err: any) {
        console.error('loadData error:', err);
        const msg = err?.message || 'Gagal memuat data nilai. Periksa koneksi internet Anda.';
        setLoadError(msg);
        toast.error('Gagal memuat data nilai', { description: 'Klik "Coba Lagi" untuk memuat ulang.' });
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadData(selectedKelas, selectedMapel, selectedSemester);
  }, [selectedKelas, selectedMapel, selectedSemester, loadData]);

  const handleRetry = () => {
    retryCountRef.current += 1;
    loadData(selectedKelas, selectedMapel, selectedSemester);
  };

  const handleKelasChange = (k: string) => {
    setSelectedKelas(k);
  };

  const handleNilaiChange = (
    id: string,
    field: keyof NilaiSiswa,
    value: number | null
  ) => {
    setNilaiData((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const summary = useMemo(() => {
    const allNA = nilaiData.map(calcNA).filter((v): v is number => v !== null);
    const tuntas = allNA.filter((v) => v >= kkm).length;
    const belumTuntas = nilaiData.length - tuntas;
    const rataKelas =
      allNA.length > 0 ? allNA.reduce((a, b) => a + b, 0) / allNA.length : 0;
    const nilaiTertinggi = allNA.length > 0 ? Math.max(...allNA) : 0;
    const nilaiTerendah = allNA.length > 0 ? Math.min(...allNA) : 0;
    return { tuntas, belumTuntas, rataKelas, nilaiTertinggi, nilaiTerendah };
  }, [nilaiData, kkm]);

  const sortedNilaiData = useMemo(() => {
    return [...nilaiData].sort((a, b) =>
      sortDir === 'asc' ? a.nama.localeCompare(b.nama, 'id')
        : b.nama.localeCompare(a.nama, 'id')
    );
  }, [nilaiData, sortDir]);

  const handleExportCSV = () => {
    setShowExportMenu(false);
    const rows = nilaiData.map((s, i) => ({
      No: i + 1,
      Nama: s.nama,
      NIS: s.nis,
      Kelas: selectedKelas,
      Mapel: selectedMapel,
      Semester: selectedSemester,
      NH1: s.nh1 ?? '',
      NH2: s.nh2 ?? '',
      NH3: s.nh3 ?? '',
      UTS: s.uts ?? '',
      UAS: s.uas ?? '',
      NA: calcNA(s) ?? '',
    }));
    exportToCSV(rows, `Legger_${selectedKelas}_${selectedMapel}_${selectedSemester}`);
    toast.success('CSV berhasil diunduh');
  };

  const handleExportPDF = async () => {
    setShowExportMenu(false);
    await exportToPDF({
      title: `Daftar Nilai (Legger) — ${selectedKelas}`,
      subtitle: `${selectedMapel} · ${selectedSemester} · KKM ${kkm} · Rata-rata: ${summary.rataKelas.toFixed(1)}`,
      columns: [
        { header: 'No', dataKey: 'No' },
        { header: 'Nama', dataKey: 'Nama' },
        { header: 'NIS', dataKey: 'NIS' },
        { header: 'NH1', dataKey: 'NH1' },
        { header: 'NH2', dataKey: 'NH2' },
        { header: 'NH3', dataKey: 'NH3' },
        { header: 'UTS', dataKey: 'UTS' },
        { header: 'UAS', dataKey: 'UAS' },
        { header: 'NA', dataKey: 'NA' },
      ],
      data: nilaiData.map((s, i) => ({
        No: i + 1,
        Nama: s.nama,
        NIS: s.nis,
        NH1: s.nh1 ?? '-',
        NH2: s.nh2 ?? '-',
        NH3: s.nh3 ?? '-',
        UTS: s.uts ?? '-',
        UAS: s.uas ?? '-',
        NA: calcNA(s) ?? '-',
      })),
      filename: `Legger_${selectedKelas}_${selectedMapel}_${selectedSemester}`,
      orientation: 'landscape',
    });
    toast.success('PDF berhasil diunduh');
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importFromCSV<{ NIS: string; NH1: string; NH2: string; NH3: string; UTS: string; UAS: string }>(
      file,
      (rows) => {
        let updated = 0;
        setNilaiData((prev) =>
          prev.map((s) => {
            const match = rows.find((r) => r.NIS === s.nis);
            if (!match) return s;
            updated++;
            return {
              ...s,
              nh1: match.NH1 !== '' && match.NH1 !== undefined ? Number(match.NH1) : s.nh1,
              nh2: match.NH2 !== '' && match.NH2 !== undefined ? Number(match.NH2) : s.nh2,
              nh3: match.NH3 !== '' && match.NH3 !== undefined ? Number(match.NH3) : s.nh3,
              uts: match.UTS !== '' && match.UTS !== undefined ? Number(match.UTS) : s.uts,
              uas: match.UAS !== '' && match.UAS !== undefined ? Number(match.UAS) : s.uas,
            };
          })
        );
        toast.success(`Import berhasil: ${updated} data diperbarui. Klik "Simpan Semua Nilai" untuk menyimpan.`);
      },
      (msg) => toast.error(msg)
    );
    e.target.value = '';
  };

  const handleExport = () => {
    setShowExportMenu((v) => !v);
  };

  const handleSave = async () => {
    if (nilaiData.length === 0) {
      toast.error('Tidak ada data untuk disimpan. Pastikan kelas memiliki siswa terdaftar.');
      return;
    }
    setIsSaving(true);
    try {
      const records = nilaiData.map((s) => ({
        siswa_id: s.id,
        kelas: selectedKelas,
        mapel: selectedMapel,
        semester: selectedSemester,
        nh1: s.nh1,
        nh2: s.nh2,
        nh3: s.nh3,
        uts: s.uts,
        uas: s.uas,
      }));

      const success = await nilaiService.upsertNilai(records);
      if (success) {
        const now = new Date();
        setLastSaved(
          `${now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}, ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`
        );
        toast.success('Nilai berhasil disimpan!', {
          description: `${selectedKelas} · ${selectedMapel}`,
        });
      } else {
        toast.error('Gagal menyimpan nilai.', { description: 'Periksa koneksi internet dan coba lagi.' });
      }
    } catch (err: any) {
      console.error('handleSave error:', err);
      toast.error('Terjadi kesalahan saat menyimpan.', { description: err?.message || 'Coba lagi beberapa saat.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5 fade-in">
        {/* Page header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-700 text-foreground">Daftar Nilai (Legger)</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Input nilai formatif (NH) dan sumatif (UTS/UAS). Nilai Akhir dihitung otomatis: 40% NH + 30% UTS + 30% UAS.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Sort A-Z / Z-A */}
            <button
              onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-500 text-muted-foreground hover:bg-muted transition-colors"
              title={sortDir === 'asc' ? 'Urutan A→Z (klik untuk Z→A)' : 'Urutan Z→A (klik untuk A→Z)'}
            >
              {sortDir === 'asc' ? <ArrowDownAZ size={15} /> : <ArrowUpZA size={15} />}
              {sortDir === 'asc' ? 'A → Z' : 'Z → A'}
            </button>
            <input
              ref={importRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleImportCSV}
            />
            <button
              onClick={() => importRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-500 text-muted-foreground hover:bg-muted transition-colors"
            >
              <Upload size={14} />
              Import CSV
            </button>
            <div className="relative">
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-500 text-muted-foreground hover:bg-muted transition-colors"
              >
                <Download size={14} />
                Ekspor
              </button>
              {showExportMenu && (
                <div className="absolute right-0 top-full mt-1 z-30 bg-card border border-border rounded-xl shadow-card-lg overflow-hidden min-w-[160px]">
                  <button
                    onClick={handleExportCSV}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors text-left"
                  >
                    <Download size={14} className="text-emerald-600" />
                    Ekspor CSV
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors text-left"
                  >
                    <FileText size={14} className="text-red-500" />
                    Ekspor PDF
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving || isLoading || !!loadError}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-600 hover:bg-primary/90 transition-colors btn-active disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Simpan Semua Nilai
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filters */}
        <LeggerFilters
          selectedKelas={selectedKelas}
          onKelasChange={handleKelasChange}
          selectedMapel={selectedMapel}
          onMapelChange={setSelectedMapel}
          selectedSemester={selectedSemester}
          onSemesterChange={setSelectedSemester}
          onExport={handleExport}
          kkm={kkm}
          onKKMChange={setKKM}
        />

        {/* Summary */}
        <LeggerSummary
          totalSiswa={nilaiData.length}
          tuntas={summary.tuntas}
          belumTuntas={summary.belumTuntas}
          rataKelas={summary.rataKelas}
          nilaiTertinggi={summary.nilaiTertinggi}
          nilaiTerendah={summary.nilaiTerendah}
          kkm={kkm}
        />

        {/* Info bar */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card border border-border rounded-lg px-4 py-2 flex-wrap">
          <span className="font-500 text-foreground">{selectedKelas}</span>
          <span>·</span>
          <span className="font-500 text-foreground">{selectedMapel}</span>
          <span>·</span>
          <span>
            Semester{' '}
            {selectedSemester === 'ganjil-2026' ? 'Ganjil 2026/2027'
              : selectedSemester === 'genap-2026' ? 'Genap 2025/2026' : 'Ganjil 2025/2026'}
          </span>
          <span>·</span>
          <span>{nilaiData.length} siswa</span>
          <span className="flex-1" />
          <span className="text-[11px]">
            Rumus NA: (NH1+NH2+NH3)/3 × 40% + UTS × 30% + UAS × 30%
          </span>
        </div>

        {/* Loading state */}
        {isLoading ? (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-muted/30 border-b border-border flex items-center gap-3">
              <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin flex-shrink-0" />
              <span className="text-sm text-muted-foreground">Memuat data nilai dari database...</span>
            </div>
            <div className="divide-y divide-border">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="px-4 py-3 flex items-center gap-3 animate-pulse">
                  <div className="flex-1 h-3 bg-muted rounded" style={{ maxWidth: `${140 + (i % 3) * 40}px` }} />
                  <div className="w-20 h-3 bg-muted rounded" />
                  {Array.from({ length: 5 }).map((__, j) => (
                    <div key={j} className="w-12 h-6 bg-muted rounded-md" />
                  ))}
                  <div className="w-14 h-5 bg-muted rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : loadError ? (
          /* Error state */
          <div className="bg-card border border-negative/30 rounded-xl p-8 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-negative/10 flex items-center justify-center">
                <WifiOff size={22} className="text-negative" />
              </div>
              <div>
                <p className="font-600 text-foreground">Gagal Memuat Data Nilai</p>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">{loadError}</p>
              </div>
              <button
                onClick={handleRetry}
                className="flex items-center gap-2 px-4 py-2 text-sm font-600 text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors"
              >
                <RefreshCw size={14} />
                Coba Lagi
              </button>
            </div>
          </div>
        ) : (
          <LeggerTable
            data={sortedNilaiData}
            onNilaiChange={handleNilaiChange}
            kkm={kkm}
            externalSortDir={sortDir}
          />
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pb-4">
          <span>Total: {nilaiData.length} siswa · KKM {kkm}</span>
          <span>
            {lastSaved ? `Data terakhir diperbarui: ${lastSaved}` : 'Belum ada perubahan tersimpan'}
          </span>
        </div>
      </div>
    </AppLayout>
  );
}