'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import AppLayout from '@/components/AppLayout';
import PresensiFilters from './components/PresensiFilters';
import PresensiSummary from './components/PresensiSummary';
import PresensiTable from './components/PresensiTable';
import PresensiExportModal from './components/PresensiExportModal';
import { presensiService, SiswaRow, PresensiRow } from '@/lib/services/presensiService';
import { exportToCSV, exportToPDF, importFromCSV } from '@/lib/utils/exportUtils';
import { Download, Upload, ArrowDownAZ, ArrowUpZA, FileText, RefreshCw, WifiOff, TableProperties } from 'lucide-react';

type StatusPresensi = 'H' | 'I' | 'S' | 'A';

interface SiswaPresensi {
  id: string;
  no: number;
  nama: string;
  nis: string;
  keterangan: string;
  status: StatusPresensi;
}

export default function PresensiPage() {
  const [selectedKelas, setSelectedKelas] = useState('X IPA 1');
  const [selectedTanggal, setSelectedTanggal] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [presensiData, setPresensiData] = useState<SiswaPresensi[]>([]);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const retryCountRef = useRef(0);

  const loadData = useCallback(async (kelas: string, tanggal: string) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [siswaList, presensiList] = await Promise.all([
        presensiService.getSiswaByKelas(kelas),
        presensiService.getPresensiByKelasAndTanggal(kelas, tanggal),
      ]);

      const presensiMap = new Map<string, PresensiRow>();
      presensiList.forEach((p) => presensiMap.set(p.siswa_id, p));

      const merged: SiswaPresensi[] = siswaList.map((s: SiswaRow) => {
        const existing = presensiMap.get(s.id);
        return {
          id: s.id,
          no: s.no,
          nama: s.nama,
          nis: s.nis,
          status: (existing?.status as StatusPresensi) ?? 'H',
          keterangan: existing?.keterangan ?? '',
        };
      });

      setPresensiData(merged);
      retryCountRef.current = 0;
    } catch (err: any) {
      console.error('loadData error:', err);
      const msg = err?.message || 'Gagal memuat data presensi. Periksa koneksi internet Anda.';
      setLoadError(msg);
      toast.error('Gagal memuat data presensi', { description: 'Klik "Coba Lagi" untuk memuat ulang.' });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(selectedKelas, selectedTanggal);
  }, [selectedKelas, selectedTanggal, loadData]);

  const handleRetry = () => {
    retryCountRef.current += 1;
    loadData(selectedKelas, selectedTanggal);
  };

  const handleKelasChange = (k: string) => {
    setSelectedKelas(k);
  };

  const handleStatusChange = (id: string, status: StatusPresensi) => {
    setPresensiData((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status, keterangan: status === 'H' ? '' : s.keterangan }
          : s
      )
    );
  };

  const handleKeteranganChange = (id: string, val: string) => {
    setPresensiData((prev) =>
      prev.map((s) => (s.id === id ? { ...s, keterangan: val } : s))
    );
  };

  const summary = useMemo(() => {
    return presensiData.reduce(
      (acc, s) => {
        if (s.status === 'H') acc.hadir++;
        else if (s.status === 'I') acc.izin++;
        else if (s.status === 'S') acc.sakit++;
        else if (s.status === 'A') acc.alpa++;
        return acc;
      },
      { hadir: 0, izin: 0, sakit: 0, alpa: 0 }
    );
  }, [presensiData]);

  const handleSave = async () => {
    if (presensiData.length === 0) {
      toast.error('Tidak ada data untuk disimpan. Pastikan kelas memiliki siswa terdaftar.');
      return;
    }
    setIsSaving(true);
    try {
      const records = presensiData.map((s) => ({
        siswa_id: s.id,
        kelas: selectedKelas,
        tanggal: selectedTanggal,
        status: s.status,
        keterangan: s.keterangan,
      }));

      const success = await presensiService.upsertPresensi(records);
      if (success) {
        const now = new Date();
        setLastSaved(
          `${now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}, ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`
        );
        toast.success(`Presensi ${selectedKelas} berhasil disimpan!`, {
          description: `Tanggal: ${selectedTanggal} · ${summary.hadir} hadir`,
        });
      } else {
        toast.error('Gagal menyimpan presensi.', { description: 'Periksa koneksi internet dan coba lagi.' });
      }
    } catch (err: any) {
      console.error('handleSave error:', err);
      toast.error('Terjadi kesalahan saat menyimpan.', { description: err?.message || 'Coba lagi beberapa saat.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportCSV = () => {
    setShowExportMenu(false);
    const rows = presensiData.map((s, i) => ({
      No: i + 1,
      Nama: s.nama,
      NIS: s.nis,
      Kelas: selectedKelas,
      Tanggal: selectedTanggal,
      Status: s.status,
    }));
    exportToCSV(rows, `Presensi_${selectedKelas}_${selectedTanggal}`);
    toast.success('CSV berhasil diunduh');
  };

  const handleExportPDF = async () => {
    setShowExportMenu(false);
    await exportToPDF({
      title: `Daftar Hadir — ${selectedKelas}`,
      subtitle: `Tanggal: ${selectedTanggal} · Hadir: ${summary.hadir} · Izin: ${summary.izin} · Sakit: ${summary.sakit} · Alpa: ${summary.alpa}`,
      columns: [
        { header: 'No', dataKey: 'No' },
        { header: 'Nama', dataKey: 'Nama' },
        { header: 'NIS', dataKey: 'NIS' },
        { header: 'Status', dataKey: 'Status' },
      ],
      data: presensiData.map((s, i) => ({
        No: i + 1,
        Nama: s.nama,
        NIS: s.nis,
        Status: s.status,
      })),
      filename: `Presensi_${selectedKelas}_${selectedTanggal}`,
    });
    toast.success('PDF berhasil diunduh');
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importFromCSV<{ NIS: string; Status: string; Keterangan: string }>(
      file,
      (rows) => {
        let updated = 0;
        setPresensiData((prev) =>
          prev.map((s) => {
            const match = rows.find((r) => r.NIS === s.nis);
            if (!match) return s;
            const status = (['H', 'I', 'S', 'A'].includes(match.Status) ? match.Status : s.status) as StatusPresensi;
            updated++;
            return { ...s, status, keterangan: match.Keterangan ?? s.keterangan };
          })
        );
        toast.success(`Import berhasil: ${updated} data diperbarui`);
      },
      (msg) => toast.error(msg)
    );
    e.target.value = '';
  };

  const handleExport = () => {
    setShowExportMenu((v) => !v);
  };

  const handleOpenRekapModal = () => {
    setShowExportMenu(false);
    setShowExportModal(true);
  };

  const handleRekapExportSuccess = () => {
    toast.success('Rekap presensi berhasil diunduh', {
      description: 'File rekap kumulatif telah disimpan ke perangkat Anda.',
    });
  };

  const sortedPresensiData = useMemo(() => {
    return [...presensiData].sort((a, b) =>
      sortDir === 'asc' ? a.nama.localeCompare(b.nama, 'id')
        : b.nama.localeCompare(a.nama, 'id')
    );
  }, [presensiData, sortDir]);

  return (
    <AppLayout>
      <div className="space-y-5 fade-in">
        {/* Page header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-700 text-foreground">Daftar Hadir (Presensi)</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Catat kehadiran siswa per kelas dan tanggal. Pilih kelas dan tanggal, lalu simpan setelah selesai.
            </p>
          </div>
          {/* Export/Import actions */}
          <div className="flex items-center gap-2">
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
                <div className="absolute right-0 top-full mt-1 z-30 bg-card border border-border rounded-xl shadow-card-lg overflow-hidden min-w-[200px]">
                  <button
                    onClick={handleOpenRekapModal}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors text-left"
                  >
                    <TableProperties size={14} className="text-primary" />
                    Rekap Kumulatif
                  </button>
                  <div className="border-t border-border" />
                  <button
                    onClick={handleExportCSV}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors text-left"
                  >
                    <Download size={14} className="text-emerald-600" />
                    Ekspor CSV (Hari Ini)
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors text-left"
                  >
                    <FileText size={14} className="text-red-500" />
                    Ekspor PDF (Hari Ini)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filters */}
        <PresensiFilters
          selectedKelas={selectedKelas}
          onKelasChange={handleKelasChange}
          selectedTanggal={selectedTanggal}
          onTanggalChange={setSelectedTanggal}
          onSave={handleSave}
          onExport={() => setShowExportModal(true)}
          isSaving={isSaving}
        />

        {/* Summary */}
        <PresensiSummary
          hadir={summary.hadir}
          izin={summary.izin}
          sakit={summary.sakit}
          alpa={summary.alpa}
          total={presensiData.length}
        />

        {/* Info bar */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card border border-border rounded-lg px-4 py-2">
          <span className="font-500 text-foreground">{selectedKelas}</span>
          <span>·</span>
          <span>{selectedTanggal}</span>
          <span>·</span>
          <span>{presensiData.length} siswa terdaftar</span>
          <span className="flex-1" />
          <span className="text-[11px]">
            Klik tombol Sakit / Izin / Alpa untuk pengecualian. Default semua siswa: Hadir.
          </span>
        </div>

        {/* Loading state */}
        {isLoading ? (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-muted/30 border-b border-border flex items-center gap-3">
              <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin flex-shrink-0" />
              <span className="text-sm text-muted-foreground">Memuat data presensi dari database...</span>
            </div>
            <div className="divide-y divide-border">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="px-4 py-3 flex items-center gap-4 animate-pulse">
                  <div className="w-6 h-3 bg-muted rounded" />
                  <div className="flex-1 h-3 bg-muted rounded" style={{ maxWidth: `${140 + (i % 3) * 40}px` }} />
                  <div className="w-20 h-3 bg-muted rounded" />
                  <div className="flex gap-2 ml-auto">
                    <div className="w-14 h-6 bg-muted rounded-full" />
                    <div className="w-12 h-6 bg-muted rounded-full" />
                    <div className="w-12 h-6 bg-muted rounded-full" />
                  </div>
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
                <p className="font-600 text-foreground">Gagal Memuat Data Presensi</p>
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
          <PresensiTable
            data={sortedPresensiData}
            onStatusChange={handleStatusChange}
            onKeteranganChange={handleKeteranganChange}
          />
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Total: {presensiData.length} siswa</span>
          <span>
            {lastSaved ? `Terakhir disimpan: ${lastSaved}` : 'Belum disimpan hari ini'}
          </span>
        </div>
      </div>

      {showExportModal && (
        <PresensiExportModal
          defaultKelas={selectedKelas}
          onClose={() => setShowExportModal(false)}
          onSuccess={handleRekapExportSuccess}
        />
      )}
    </AppLayout>
  );
}