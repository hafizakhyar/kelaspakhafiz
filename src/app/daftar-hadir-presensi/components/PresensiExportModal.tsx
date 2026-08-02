'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { toast } from 'sonner';
import { X, Download, Calendar, FileSpreadsheet, FileText } from 'lucide-react';
import {
  presensiService,
  buildRekapPresensiKumulatif,
} from '@/lib/services/presensiService';
import {
  exportRekapToExcel,
  exportRekapToCSV,
} from '@/lib/utils/presensiExportUtils';

export type ExportFormat = 'xlsx' | 'csv';

interface PresensiExportModalProps {
  onClose: () => void;
  onSuccess: () => void;
  defaultKelas?: string;
}

export default function PresensiExportModal({
  onClose,
  onSuccess,
  defaultKelas,
}: PresensiExportModalProps) {
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<Set<string>>(new Set());
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [useCustomRange, setUseCustomRange] = useState(false);
  const [format, setFormat] = useState<ExportFormat>('xlsx');
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const list = await presensiService.getKelasUnik();
        if (cancelled) return;

        setKelasList(list);

        const initial = new Set<string>();
        list.forEach((k) => initial.add(k));
        setSelectedKelas(initial);

        const range = await presensiService.getTanggalRangePresensi(
          Array.from(initial)
        );
        if (cancelled) return;

        if (range) {
          setStartDate(range.min);
          setEndDate(range.max);
        }
      } catch (err: unknown) {
        if (cancelled) return;
        const msg =
          err instanceof Error ? err.message : 'Gagal memuat data kelas';
        setLoadError(msg);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [defaultKelas]);

  useEffect(() => {
    if (isLoading || selectedKelas.size === 0 || useCustomRange) return;

    let cancelled = false;

    presensiService
      .getTanggalRangePresensi(Array.from(selectedKelas))
      .then((range) => {
        if (cancelled || !range) return;
        setStartDate(range.min);
        setEndDate(range.max);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [selectedKelas, useCustomRange, isLoading]);

  const allSelected = useMemo(
    () => kelasList.length > 0 && selectedKelas.size === kelasList.length,
    [kelasList, selectedKelas]
  );

  const toggleKelas = (kelas: string) => {
    setSelectedKelas((prev) => {
      const next = new Set(prev);
      if (next.has(kelas)) next.delete(kelas);
      else next.add(kelas);
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedKelas(new Set());
    } else {
      setSelectedKelas(new Set(kelasList));
    }
  };

  const canExport =
    selectedKelas.size > 0 &&
    startDate &&
    endDate &&
    startDate <= endDate &&
    !isExporting;

  const handleExport = async () => {
    if (!canExport) return;

    setIsExporting(true);
    try {
      const kelasArr = Array.from(selectedKelas).sort();
      const rekapList = await Promise.all(
        kelasArr.map((k) =>
          buildRekapPresensiKumulatif(k, startDate, endDate)
        )
      );

      const hasData = rekapList.some((r) => r.tanggalList.length > 0);
      if (!hasData) {
        toast.error('Tidak ada data pertemuan', {
          description: 'Tidak ada data pertemuan pada rentang tanggal yang dipilih.',
        });
        return;
      }

      const filename = `Rekap_Presensi_${startDate}_${endDate}`;

      if (format === 'xlsx') {
        await exportRekapToExcel(rekapList, filename);
      } else {
        exportRekapToCSV(rekapList, filename);
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Gagal mengekspor rekap presensi';
      toast.error('Gagal mengekspor', { description: msg });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/20 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl shadow-card-lg w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <div>
            <h3 className="font-700 text-base text-foreground">
              Ekspor Rekap Kehadiran
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Rekap presensi kumulatif dari awal hingga akhir pertemuan
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isExporting}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-10 gap-3">
              <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <span className="text-sm text-muted-foreground">
                Memuat daftar kelas...
              </span>
            </div>
          ) : loadError ? (
            <div className="text-center py-8">
              <p className="text-sm text-negative">{loadError}</p>
            </div>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-600 text-foreground">
                    Pilih Kelas
                  </label>
                  <button
                    type="button"
                    onClick={toggleAll}
                    className="text-xs font-500 text-primary hover:text-primary/80 transition-colors"
                  >
                    {allSelected ? 'Batalkan Semua' : 'Pilih Semua Kelas'}
                  </button>
                </div>
                <div className="border border-border rounded-xl divide-y divide-border max-h-40 overflow-y-auto">
                  {kelasList.map((k) => (
                    <label
                      key={k}
                      className="flex items-center gap-3 px-3 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedKelas.has(k)}
                        onChange={() => toggleKelas(k)}
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30"
                      />
                      <span className="text-sm text-foreground">{k}</span>
                    </label>
                  ))}
                </div>
                {selectedKelas.size === 0 && (
                  <p className="text-xs text-negative mt-1.5">
                    Pilih minimal satu kelas
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Calendar size={14} className="text-muted-foreground" />
                  <label className="text-sm font-600 text-foreground">
                    Range Tanggal
                  </label>
                </div>

                <label className="flex items-center gap-2 mb-3 cursor-pointer">
                  <input
                    type="radio"
                    name="dateRange"
                    checked={!useCustomRange}
                    onChange={() => setUseCustomRange(false)}
                    className="w-4 h-4 border-border text-primary focus:ring-primary/30"
                  />
                  <span className="text-sm text-foreground">
                    Semua pertemuan
                    {startDate && endDate && !useCustomRange && (
                      <span className="text-muted-foreground">
                        {' '}
                        ({startDate} — {endDate})
                      </span>
                    )}
                  </span>
                </label>

                <label className="flex items-center gap-2 mb-3 cursor-pointer">
                  <input
                    type="radio"
                    name="dateRange"
                    checked={useCustomRange}
                    onChange={() => setUseCustomRange(true)}
                    className="w-4 h-4 border-border text-primary focus:ring-primary/30"
                  />
                  <span className="text-sm text-foreground">
                    Filter rentang tanggal kustom
                  </span>
                </label>

                {useCustomRange && (
                  <div className="flex items-center gap-3 pl-6">
                    <div className="flex flex-col gap-0.5 flex-1">
                      <span className="text-[10px] font-500 text-muted-foreground uppercase">
                        Dari
                      </span>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-muted border border-border rounded-lg px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring w-full"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5 flex-1">
                      <span className="text-[10px] font-500 text-muted-foreground uppercase">
                        Sampai
                      </span>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-muted border border-border rounded-lg px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring w-full"
                      />
                    </div>
                  </div>
                )}

                {startDate && endDate && startDate > endDate && (
                  <p className="text-xs text-negative mt-1.5">
                    Tanggal awal harus sebelum tanggal akhir
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-600 text-foreground mb-2 block">
                  Format File
                </label>
                <div className="flex gap-3">
                  <label
                    className={`flex-1 flex items-center gap-2.5 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                      format === 'xlsx'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-muted/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="format"
                      value="xlsx"
                      checked={format === 'xlsx'}
                      onChange={() => setFormat('xlsx')}
                      className="sr-only"
                    />
                    <FileSpreadsheet
                      size={18}
                      className={
                        format === 'xlsx'
                          ? 'text-emerald-600'
                          : 'text-muted-foreground'
                      }
                    />
                    <div>
                      <p className="text-sm font-500 text-foreground">
                        Excel (.xlsx)
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        1 sheet per kelas
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex-1 flex items-center gap-2.5 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                      format === 'csv'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-muted/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="format"
                      value="csv"
                      checked={format === 'csv'}
                      onChange={() => setFormat('csv')}
                      className="sr-only"
                    />
                    <FileText
                      size={18}
                      className={
                        format === 'csv'
                          ? 'text-blue-600'
                          : 'text-muted-foreground'
                      }
                    />
                    <div>
                      <p className="text-sm font-500 text-foreground">
                        CSV (.csv)
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        File terpisah per kelas
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border flex-shrink-0">
          <button
            onClick={onClose}
            disabled={isExporting}
            className="px-4 py-2 rounded-lg border border-border text-sm font-500 text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={handleExport}
            disabled={!canExport || isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-600 hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <Download size={15} />
                Unduh Rekap
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
