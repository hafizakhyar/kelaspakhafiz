'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import AppLayout from '@/components/AppLayout';
import { User, TrendingUp, AlertTriangle, CheckCircle2, BookOpen, CalendarCheck, ClipboardCheck, ChevronDown, RefreshCw, Award,  } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { progressService, StudentProgressData, SiswaListItem } from '@/lib/services/progressService';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';


const SEMESTER_LIST = ['ganjil-2026', 'genap-2026', 'ganjil-2025', 'genap-2025'];

function getScoreColor(score: number | null, kkm: number): string {
  if (score === null) return 'text-muted-foreground';
  if (score >= kkm) return 'text-emerald-500';
  if (score >= kkm - 10) return 'text-amber-500';
  return 'text-red-500';
}

function CircularProgress({ value, size = 80, strokeWidth = 8, color = '#6366f1' }: {
  value: number; size?: number; strokeWidth?: number; color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={strokeWidth} className="text-muted/30" />
      <circle
        cx={size / 2} cy={size / 2} r={radius} fill="none"
        stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
    </svg>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  accent: string;
  progress?: number;
  progressColor?: string;
}

function StatCard({ icon, label, value, sub, accent, progress, progressColor }: StatCardProps) {
  return (
    <div className={`bg-card border border-border rounded-xl p-5 flex items-center gap-4`}>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${accent}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-foreground leading-none">{value}</p>
        <p className="text-xs text-muted-foreground mt-1 truncate">{sub}</p>
      </div>
      {progress !== undefined && (
        <div className="relative flex-shrink-0">
          <CircularProgress value={progress} size={56} strokeWidth={6} color={progressColor} />
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-foreground rotate-90">
            {progress}%
          </span>
        </div>
      )}
    </div>
  );
}

export default function ProgressSiswaPage() {
  const [selectedKelas, setSelectedKelas] = useState('');
  const [selectedMapel, setSelectedMapel] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('ganjil-2026');
  const [kkm, setKkm] = useState(75);
  const [siswaList, setSiswaList] = useState<SiswaListItem[]>([]);
  const [selectedSiswaId, setSelectedSiswaId] = useState<string>('');
  const [progressData, setProgressData] = useState<StudentProgressData | null>(null);
  const [kelasOptions, setKelasOptions] = useState<string[]>([]);
  const [mapelOptions, setMapelOptions] = useState<string[]>([]);
  const [isLoadingSiswa, setIsLoadingSiswa] = useState(false);
  const [isLoadingProgress, setIsLoadingProgress] = useState(false);
  const [isLoadingFilters, setIsLoadingFilters] = useState(false);

  const loadSiswa = useCallback(async (kelas: string) => {
    if (!kelas) {
      setSiswaList([]);
      setSelectedSiswaId('');
      return;
    }

    setIsLoadingSiswa(true);
    setProgressData(null);
    setSelectedSiswaId('');
    try {
      const list = await progressService.getSiswaByKelas(kelas);
      setSiswaList(list);
      if (list.length > 0) setSelectedSiswaId(list[0].id);
    } catch (err) {
      console.error('loadSiswa error:', err);
    } finally {
      setIsLoadingSiswa(false);
    }
  }, []);

  const loadProgress = useCallback(async (siswaId: string, kelas: string, mapel: string, semester: string, kkmVal: number) => {
    if (!siswaId) return;
    setIsLoadingProgress(true);
    try {
      const data = await progressService.getStudentProgress(siswaId, kelas, mapel, semester, kkmVal);
      setProgressData(data);
    } catch (err) {
      console.error('loadProgress error:', err);
    } finally {
      setIsLoadingProgress(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadFilters = async () => {
      setIsLoadingFilters(true);
      try {
        const [kelasList, mapelList] = await Promise.all([
          progressService.getKelasUnik(),
          progressService.getMapelUnik(),
        ]);

        if (!active) return;

        setKelasOptions(kelasList);
        setMapelOptions(mapelList);
        setSelectedKelas((current) => (current && kelasList.includes(current) ? current : kelasList[0] ?? ''));
        setSelectedMapel((current) => (current && mapelList.includes(current) ? current : mapelList[0] ?? ''));
      } catch (err) {
        console.error('loadFilters error:', err);
      } finally {
        setIsLoadingFilters(false);
      }
    };

    loadFilters();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (selectedKelas) {
      loadSiswa(selectedKelas);
    }
  }, [selectedKelas, loadSiswa]);

  useEffect(() => {
    if (selectedSiswaId) {
      loadProgress(selectedSiswaId, selectedKelas, selectedMapel, selectedSemester, kkm);
    }
  }, [selectedSiswaId, selectedKelas, selectedMapel, selectedSemester, kkm, loadProgress]);

  const chartData = progressData?.nilaiTrend
    .filter((n) => n.nilai !== null)
    .map((n) => ({ name: n.komponen, nilai: n.nilai })) ?? [];

  const selectedSiswa = siswaList.find((s) => s.id === selectedSiswaId);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const exportClassExcel = async () => {
    const rows = await progressService.getClassProgressSummary(selectedKelas, selectedMapel, selectedSemester, kkm);
    const worksheet = XLSX.utils.json_to_sheet(rows.map((row) => ({
      No: row.no,
      Nama: row.nama,
      NIS: row.nis,
      Kelas: row.kelas,
      NH1: row.nh1 ?? '',
      NH2: row.nh2 ?? '',
      NH3: row.nh3 ?? '',
      UTS: row.uts ?? '',
      UAS: row.uas ?? '',
      NilaiAkhir: row.nilaiAkhir ?? '',
      Kehadiran: row.attendanceRate,
      Hadir: row.hadir,
      Izin: row.izin,
      Sakit: row.sakit,
      Alpa: row.alpa,
      PenyelesaianTugas: row.taskCompletion,
      DiAtasKKM: row.isAboveKKM ? 'Ya' : 'Tidak',
      Warnings: row.warnings.join(' | '),
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'ProgresSiswa');
    XLSX.writeFile(workbook, `progres_siswa_${selectedKelas.replace(/\s+/g, '_')}_${selectedSemester}.xlsx`);
  };

  const importExcel = async (file: File) => {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: 'array' });
    const payload: { siswa?: any[]; nilai?: any[]; presensi?: any[] } = {};

    if (workbook.SheetNames.includes('siswa')) {
      payload.siswa = XLSX.utils.sheet_to_json(workbook.Sheets['siswa']);
    }
    if (workbook.SheetNames.includes('nilai')) {
      payload.nilai = XLSX.utils.sheet_to_json(workbook.Sheets['nilai']);
    }
    if (workbook.SheetNames.includes('presensi')) {
      payload.presensi = XLSX.utils.sheet_to_json(workbook.Sheets['presensi']);
    }

    if (!payload.siswa && !payload.nilai && !payload.presensi) {
      alert('File Excel harus berisi sheet: siswa, nilai, atau presensi');
      return;
    }

    const result = await progressService.importExcelData(payload);
    alert(result.messages.join('\n'));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  function exportCSV() {
    if (!progressData) return;
    const rows: Record<string, any>[] = [];
    rows.push({ Field: 'Nama', Value: progressData.siswa.nama });
    rows.push({ Field: 'NIS', Value: progressData.siswa.nis });
    rows.push({ Field: 'Kelas', Value: progressData.siswa.kelas });
    rows.push({ Field: 'Nilai Akhir', Value: progressData.nilaiAkhir ?? '' });
    rows.push({ Field: 'Tingkat Kehadiran (%)', Value: progressData.attendanceRate });
    rows.push({ Field: 'Penyelesaian Tugas (%)', Value: progressData.taskCompletion });
    rows.push({ Field: 'Warnings', Value: progressData.warnings.join(' | ') });
    rows.push({});
    rows.push({ Field: 'Komponen', Nilai: 'Nilai' });
    progressData.nilaiTrend.forEach((n) => rows.push({ Field: n.komponen, Nilai: n.nilai ?? '' }));

    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${progressData.siswa.nama.replace(/\s+/g, '_')}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportPDF() {
    if (!progressData) return;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const left = 40;
    let y = 40;
    doc.setFontSize(16);
    doc.text(`Laporan Progres - ${progressData.siswa.nama}`, left, y);
    y += 20;
    doc.setFontSize(11);
    doc.text(`NIS: ${progressData.siswa.nis}`, left, y);
    doc.text(`Kelas: ${progressData.siswa.kelas}`, left + 300, y);
    y += 18;
    doc.text(`Nilai Akhir: ${progressData.nilaiAkhir ?? '—'}`, left, y);
    doc.text(`Kehadiran: ${progressData.attendanceRate}%`, left + 300, y);
    y += 18;
    doc.text(`Penyelesaian Tugas: ${progressData.taskCompletion}%`, left, y);
    y += 24;

    const tableData = progressData.nilaiTrend.map((n) => [n.komponen, n.nilai !== null ? String(n.nilai) : '—']);
    // @ts-ignore
    (doc as any).autoTable({
      head: [['Komponen', 'Nilai']],
      body: tableData,
      startY: y,
      theme: 'grid',
      styles: { fontSize: 10 },
    });

    const filename = `${progressData.siswa.nama.replace(/\s+/g, '_')}_report.pdf`;
    doc.save(filename);
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-foreground">Progres Individu Siswa</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Pantau tren nilai, kehadiran, dan penyelesaian tugas per siswa</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => selectedSiswaId && loadProgress(selectedSiswaId, selectedKelas, selectedMapel, selectedSemester, kkm)}
              disabled={isLoadingProgress}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors disabled:opacity-50"
            >
              <RefreshCw size={15} className={isLoadingProgress ? 'animate-spin' : ''} />
              Perbarui
            </button>

            <button
              onClick={() => { if (progressData) exportCSV(); }}
              disabled={!progressData}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted text-sm hover:bg-muted/80 disabled:opacity-50"
            >
              Ekspor CSV
            </button>

            <button
              onClick={() => { if (progressData) exportPDF(); }}
              disabled={!progressData}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted text-sm hover:bg-muted/80 disabled:opacity-50"
            >
              Ekspor PDF
            </button>

            <button
              onClick={exportClassExcel}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted text-sm hover:bg-muted/80"
            >
              Ekspor Excel Semua
            </button>

            <button
              onClick={handleImportClick}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted text-sm hover:bg-muted/80"
            >
              Impor Excel
            </button>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) importExcel(file);
          }}
        />

        {/* Filters */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {/* Kelas */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Kelas</label>
              <div className="relative">
                <select
                  value={selectedKelas}
                  onChange={(e) => setSelectedKelas(e.target.value)}
                  disabled={isLoadingFilters || kelasOptions.length === 0}
                  className="w-full appearance-none bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground pr-8 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                >
                  {isLoadingFilters ? (
                    <option value="">Memuat...</option>
                  ) : kelasOptions.length === 0 ? (
                    <option value="">Tidak ada kelas</option>
                  ) : (
                    kelasOptions.map((k) => <option key={k} value={k}>{k}</option>)
                  )}
                </select>
                <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* Siswa */}
            <div className="flex flex-col gap-1 col-span-2 sm:col-span-1 lg:col-span-2">
              <label className="text-xs font-medium text-muted-foreground">Nama Siswa</label>
              <div className="relative">
                <select
                  value={selectedSiswaId}
                  onChange={(e) => setSelectedSiswaId(e.target.value)}
                  disabled={isLoadingSiswa || siswaList.length === 0}
                  className="w-full appearance-none bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground pr-8 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                >
                  {isLoadingSiswa ? (
                    <option>Memuat...</option>
                  ) : siswaList.length === 0 ? (
                    <option>Tidak ada siswa</option>
                  ) : (
                    siswaList.map((s) => <option key={s.id} value={s.id}>{s.nama}</option>)
                  )}
                </select>
                <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* Mapel */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Mata Pelajaran</label>
              <div className="relative">
                <select
                  value={selectedMapel}
                  onChange={(e) => setSelectedMapel(e.target.value)}
                  disabled={isLoadingFilters || mapelOptions.length === 0}
                  className="w-full appearance-none bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground pr-8 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                >
                  {isLoadingFilters ? (
                    <option value="">Memuat...</option>
                  ) : mapelOptions.length === 0 ? (
                    <option value="">Tidak ada mata pelajaran</option>
                  ) : (
                    mapelOptions.map((m) => <option key={m} value={m}>{m}</option>)
                  )}
                </select>
                <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* KKM */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">KKM</label>
              <input
                type="number"
                min={0}
                max={100}
                value={kkm}
                onChange={(e) => setKkm(Number(e.target.value))}
                className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>
        </div>

        {/* Loading state */}
        {isLoadingProgress && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw size={28} className="animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Memuat data progres...</p>
            </div>
          </div>
        )}

        {/* No data */}
        {!isLoadingProgress && !progressData && selectedSiswaId && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3 text-center">
              <User size={40} className="text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Pilih siswa untuk melihat progres</p>
            </div>
          </div>
        )}

        {/* Progress Content */}
        {!isLoadingProgress && progressData && (
          <div className="space-y-5">
            {/* Student Identity Card */}
            <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                <User size={26} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-foreground">{progressData.siswa.nama}</h2>
                <p className="text-sm text-muted-foreground">NIS: {progressData.siswa.nis} · {progressData.siswa.kelas}</p>
              </div>
              <div className="flex-shrink-0">
                {progressData.warnings.length === 0 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-semibold">
                    <CheckCircle2 size={13} />
                    Performa Baik
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 text-red-500 text-xs font-semibold">
                    <AlertTriangle size={13} />
                    {progressData.warnings.length} Peringatan
                  </span>
                )}
              </div>
            </div>

            {/* Warnings */}
            {progressData.warnings.length > 0 && (
              <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle size={16} className="text-red-500" />
                  <span className="text-sm font-semibold text-red-500">Peringatan Performa</span>
                </div>
                {progressData.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-red-400">
                    <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                    {w}
                  </div>
                ))}
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Nilai Akhir */}
              <StatCard
                icon={<BookOpen size={20} className="text-violet-500" />}
                label="Nilai Akhir"
                value={progressData.nilaiAkhir !== null ? progressData.nilaiAkhir.toString() : '—'}
                sub={progressData.nilaiAkhir !== null
                  ? progressData.isAboveKKM ? `Di atas KKM (${kkm})` : `Di bawah KKM (${kkm})`
                  : 'Belum ada data nilai'}
                accent="bg-violet-500/10"
                progress={progressData.nilaiAkhir !== null ? Math.min(100, Math.round(progressData.nilaiAkhir)) : undefined}
                progressColor={progressData.isAboveKKM ? '#10b981' : '#ef4444'}
              />

              {/* Kehadiran */}
              <StatCard
                icon={<CalendarCheck size={20} className="text-sky-500" />}
                label="Tingkat Kehadiran"
                value={`${progressData.attendanceRate}%`}
                sub={`H:${progressData.attendanceSummary.hadir} I:${progressData.attendanceSummary.izin} S:${progressData.attendanceSummary.sakit} A:${progressData.attendanceSummary.alpa}`}
                accent="bg-sky-500/10"
                progress={Math.round(progressData.attendanceRate)}
                progressColor={progressData.attendanceRate >= 75 ? '#0ea5e9' : '#ef4444'}
              />

              {/* Tugas */}
              <StatCard
                icon={<ClipboardCheck size={20} className="text-amber-500" />}
                label="Penyelesaian Tugas"
                value={`${progressData.taskCompletion}%`}
                sub={`Selesai: ${progressData.taskSummary.sudahDinilai + progressData.taskSummary.perluDiperiksa} / ${progressData.taskSummary.total} tugas`}
                accent="bg-amber-500/10"
                progress={Math.round(progressData.taskCompletion)}
                progressColor={progressData.taskCompletion >= 60 ? '#f59e0b' : '#ef4444'}
              />
            </div>

            {/* Simple Analysis / Recommendations */}
            <div className="sm:col-span-3">
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Analisis & Rekomendasi</h3>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground space-y-2">
                  {(() => {
                    const lines: string[] = [];
                    if (!progressData) return <p>Tidak ada data untuk dianalisis.</p>;
                    // Attendance
                    if (progressData.attendanceRate < 75) {
                      lines.push(`Kehadiran rendah (${progressData.attendanceRate}%). Rekomendasi: hubungi orang tua dan berikan pengingat mengenai kehadiran.`);
                    } else {
                      lines.push(`Kehadiran baik (${progressData.attendanceRate}%). Pertahankan komunikasi positif.`);
                    }
                    // Nilai
                    if (progressData.nilaiAkhir === null) {
                      lines.push('Belum ada nilai akhir; pantau komponen nilai (NH/UTS/UAS) dan dorong pengumpulan tugas.');
                    } else if (!progressData.isAboveKKM) {
                      lines.push(`Nilai akhir ${progressData.nilaiAkhir} di bawah KKM (${kkm}). Rekomendasi: sesi remedial atau tugas pengayaan.`);
                    } else {
                      lines.push(`Nilai akhir ${progressData.nilaiAkhir} berada di atas KKM — performa memuaskan.`);
                    }
                    // Tasks
                    if (progressData.taskCompletion < 60) {
                      lines.push(`Penyelesaian tugas rendah (${progressData.taskCompletion}%). Rekomendasi: tinjau beban tugas atau beri tenggat ulang.`);
                    } else {
                      lines.push(`Penyelesaian tugas ${progressData.taskCompletion}% — cukup baik.`);
                    }
                    // Warnings
                    if (progressData.warnings.length > 0) {
                      lines.push('Perhatian: ' + progressData.warnings.join(' | '));
                    }

                    return (
                      <ul className="list-disc list-inside space-y-1 text-foreground">
                        {lines.map((l, i) => <li key={i}>{l}</li>)}
                      </ul>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Grade Trend Chart */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp size={18} className="text-primary" />
                  <h3 className="text-sm font-semibold text-foreground">Tren Nilai</h3>
                </div>
                <span className="text-xs text-muted-foreground">KKM: {kkm}</span>
              </div>

              {chartData.length === 0 ? (
                <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
                  Belum ada data nilai untuk semester ini
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} width={32} />
                    <Tooltip
                      contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: 'var(--foreground)', fontWeight: 600 }}
                      itemStyle={{ color: 'var(--primary)' }}
                    />
                    <ReferenceLine y={kkm} stroke="#ef4444" strokeDasharray="4 4" label={{ value: `KKM ${kkm}`, position: 'right', fontSize: 10, fill: '#ef4444' }} />
                    <Line
                      type="monotone"
                      dataKey="nilai"
                      stroke="var(--primary)"
                      strokeWidth={2.5}
                      dot={{ r: 5, fill: 'var(--primary)', strokeWidth: 2, stroke: 'var(--card)' }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Detail breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nilai Breakdown */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Award size={16} className="text-violet-500" />
                  <h3 className="text-sm font-semibold text-foreground">Rincian Nilai</h3>
                </div>
                <div className="space-y-2.5">
                  {progressData.nilaiTrend.map((item) => (
                    <div key={item.komponen} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground w-16">{item.komponen}</span>
                      <div className="flex-1 mx-3 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: item.nilai !== null ? `${item.nilai}%` : '0%',
                            background: item.nilai !== null && item.nilai >= kkm ? '#10b981' : item.nilai !== null ? '#ef4444' : '#6b7280',
                          }}
                        />
                      </div>
                      <span className={`text-sm font-semibold w-10 text-right ${getScoreColor(item.nilai, kkm)}`}>
                        {item.nilai !== null ? item.nilai : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attendance Breakdown */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <CalendarCheck size={16} className="text-sky-500" />
                  <h3 className="text-sm font-semibold text-foreground">Rincian Kehadiran</h3>
                </div>
                <div className="space-y-2.5">
                  {[
                    { label: 'Hadir (H)', value: progressData.attendanceSummary.hadir, color: '#10b981' },
                    { label: 'Izin (I)', value: progressData.attendanceSummary.izin, color: '#f59e0b' },
                    { label: 'Sakit (S)', value: progressData.attendanceSummary.sakit, color: '#0ea5e9' },
                    { label: 'Alpa (A)', value: progressData.attendanceSummary.alpa, color: '#ef4444' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground w-20">{item.label}</span>
                      <div className="flex-1 mx-3 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: progressData.attendanceSummary.total > 0
                              ? `${(item.value / progressData.attendanceSummary.total) * 100}%`
                              : '0%',
                            background: item.color,
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold w-8 text-right text-foreground">{item.value}</span>
                    </div>
                  ))}
                  <div className="pt-1 border-t border-border flex justify-between text-xs text-muted-foreground">
                    <span>Total pertemuan</span>
                    <span className="font-semibold text-foreground">{progressData.attendanceSummary.total}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
