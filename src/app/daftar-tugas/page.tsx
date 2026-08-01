'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { toast } from 'sonner';
import AppLayout from '@/components/AppLayout';
import { tugasService, TugasRow, TugasInsert, StatusTugas } from '@/lib/services/tugasService';
import { presensiService } from '@/lib/services/presensiService';
import {
  Plus,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ChevronDown,
  X,
  CalendarDays,
  BookOpen,
  Download,
  Upload,
  FileText,
  Pencil,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { exportToCSV, exportToPDF, importFromCSV } from '@/lib/utils/exportUtils';

const STATUS_CONFIG: Record<StatusTugas, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  'Belum Dikumpulkan': {
    label: 'Belum Dikumpulkan',
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
    icon: <ClipboardList size={14} />,
  },
  'Perlu Diperiksa': {
    label: 'Perlu Diperiksa',
    color: 'text-blue-600',
    bg: 'bg-blue-50 border-blue-200',
    icon: <Clock size={14} />,
  },
  'Sudah Dinilai': {
    label: 'Sudah Dinilai',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50 border-emerald-200',
    icon: <CheckCircle2 size={14} />,
  },
};

const STATUS_LIST: StatusTugas[] = ['Belum Dikumpulkan', 'Perlu Diperiksa', 'Sudah Dinilai'];

function getDeadlineInfo(deadline: string): { label: string; urgent: boolean; overdue: boolean } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dl = new Date(deadline);
  dl.setHours(0, 0, 0, 0);
  const diff = Math.round((dl.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diff < 0) return { label: `${Math.abs(diff)} hari lalu`, urgent: false, overdue: true };
  if (diff === 0) return { label: 'Hari ini', urgent: true, overdue: false };
  if (diff === 1) return { label: 'Besok', urgent: true, overdue: false };
  if (diff <= 3) return { label: `${diff} hari lagi`, urgent: true, overdue: false };
  return { label: `${diff} hari lagi`, urgent: false, overdue: false };
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

interface TugasCardProps {
  tugas: TugasRow;
  onStatusChange: (id: string, status: StatusTugas) => void;
  onDelete: (id: string) => void;
  onEdit: (tugas: TugasRow) => void;
}

function TugasCard({ tugas, onStatusChange, onDelete, onEdit }: TugasCardProps) {
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const deadlineInfo = getDeadlineInfo(tugas.deadline);
  const statusCfg = STATUS_CONFIG[tugas.status];

  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:shadow-card transition-shadow relative group">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-600 text-sm text-foreground leading-snug truncate">{tugas.judul}</h3>
          {tugas.deskripsi && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{tugas.deskripsi}</p>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(tugas)}
            className="text-muted-foreground hover:text-primary p-1 rounded-md hover:bg-muted transition-colors"
            title="Edit tugas"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={() => onDelete(tugas.id)}
            className="text-muted-foreground hover:text-negative p-1 rounded-md hover:bg-muted transition-colors"
            title="Hapus tugas"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <BookOpen size={12} />
          {tugas.mata_pelajaran}
        </span>
        <span className="text-muted-foreground/40">·</span>
        <span
          className={`flex items-center gap-1 text-xs font-500 ${
            deadlineInfo.overdue
              ? 'text-negative'
              : deadlineInfo.urgent
              ? 'text-amber-600' : 'text-muted-foreground'
          }`}
        >
          <CalendarDays size={12} />
          {formatDate(tugas.deadline)}
          <span className="font-400">({deadlineInfo.label})</span>
        </span>
        {(deadlineInfo.urgent || deadlineInfo.overdue) && tugas.status === 'Belum Dikumpulkan' && (
          <AlertCircle size={13} className={deadlineInfo.overdue ? 'text-negative' : 'text-amber-500'} />
        )}
      </div>

      {/* Status selector */}
      <div className="relative">
        <button
          onClick={() => setShowStatusMenu((v) => !v)}
          className={`flex items-center gap-1.5 text-xs font-500 px-2.5 py-1.5 rounded-lg border transition-colors ${statusCfg.bg} ${statusCfg.color}`}
        >
          {statusCfg.icon}
          {statusCfg.label}
          <ChevronDown size={12} className="ml-0.5" />
        </button>

        {showStatusMenu && (
          <div className="absolute left-0 top-full mt-1 z-20 bg-card border border-border rounded-lg shadow-card-lg overflow-hidden min-w-[180px]">
            {STATUS_LIST.map((s) => {
              const cfg = STATUS_CONFIG[s];
              return (
                <button
                  key={s}
                  onClick={() => {
                    onStatusChange(tugas.id, s);
                    setShowStatusMenu(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-500 hover:bg-muted transition-colors text-left ${
                    s === tugas.status ? cfg.color + ' bg-muted/60' : 'text-foreground'
                  }`}
                >
                  <span className={cfg.color}>{cfg.icon}</span>
                  {cfg.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface TugasFormModalProps {
  kelasList: string[];
  onClose: () => void;
  onSave: (tugas: TugasInsert) => Promise<void>;
  initialData?: TugasRow | null;
  mode: 'add' | 'edit';
}

function TugasFormModal({ kelasList, onClose, onSave, initialData, mode }: TugasFormModalProps) {
  const [form, setForm] = useState<TugasInsert>({
    judul: initialData?.judul ?? '',
    deskripsi: initialData?.deskripsi ?? '',
    kelas: initialData?.kelas ?? (kelasList[0] || ''),
    deadline: initialData?.deadline ?? new Date().toISOString().split('T')[0],
    status: initialData?.status ?? 'Belum Dikumpulkan',
    mata_pelajaran: initialData?.mata_pelajaran ?? 'Kimia',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.judul.trim()) {
      toast.error('Judul tugas wajib diisi');
      return;
    }
    if (!form.deadline) {
      toast.error('Tenggat waktu wajib diisi');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/20 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl shadow-card-lg w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-700 text-base text-foreground">
            {mode === 'add' ? 'Tambah Tugas Baru' : 'Edit Tugas'}
          </h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-600 text-foreground mb-1.5">Judul Tugas *</label>
            <input
              type="text"
              value={form.judul}
              onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
              placeholder="Contoh: Laporan Praktikum Titrasi"
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-600 text-foreground mb-1.5">Deskripsi</label>
            <textarea
              value={form.deskripsi}
              onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
              placeholder="Instruksi atau keterangan tugas..."
              rows={3}
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-600 text-foreground mb-1.5">Kelas *</label>
              <select
                value={form.kelas}
                onChange={(e) => setForm((f) => ({ ...f, kelas: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              >
                {kelasList.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-600 text-foreground mb-1.5">Mata Pelajaran</label>
              <select
                value={form.mata_pelajaran}
                onChange={(e) => setForm((f) => ({ ...f, mata_pelajaran: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              >
                <option value="Kimia">Kimia</option>
                <option value="IPA">IPA</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-600 text-foreground mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as StatusTugas }))}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              >
                {STATUS_LIST.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-600 text-foreground mb-1.5">Tenggat Waktu *</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-500 text-muted-foreground bg-muted hover:bg-muted/80 rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2 text-sm font-600 text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saving ? (
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : mode === 'add' ? (
                <Plus size={15} />
              ) : (
                <Pencil size={14} />
              )}
              {mode === 'add' ? 'Simpan Tugas' : 'Perbarui Tugas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DaftarTugasPage() {
  const [allTugas, setAllTugas] = useState<TugasRow[]>([]);
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<string>('Semua Kelas');
  const [selectedStatus, setSelectedStatus] = useState<StatusTugas | 'Semua'>('Semua');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingTugas, setEditingTugas] = useState<TugasRow | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const retryCountRef = useRef(0);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [tugasList, kelas] = await Promise.all([
        tugasService.getAllTugas(),
        presensiService.getKelasUnik(),
      ]);
      setAllTugas(tugasList);
      setKelasList(kelas);
      retryCountRef.current = 0;
    } catch (err: any) {
      console.error('loadData error:', err);
      const msg = err?.message || 'Gagal memuat data tugas. Periksa koneksi internet Anda.';
      setLoadError(msg);
      toast.error('Gagal memuat data tugas', { description: 'Klik "Coba Lagi" untuk memuat ulang.' });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRetry = () => {
    retryCountRef.current += 1;
    loadData();
  };

  const filteredTugas = useMemo(() => {
    return allTugas.filter((t) => {
      const kelasMatch = selectedKelas === 'Semua Kelas' || t.kelas === selectedKelas;
      const statusMatch = selectedStatus === 'Semua' || t.status === selectedStatus;
      return kelasMatch && statusMatch;
    });
  }, [allTugas, selectedKelas, selectedStatus]);

  const stats = useMemo(() => {
    const base = selectedKelas === 'Semua Kelas' ? allTugas : allTugas.filter((t) => t.kelas === selectedKelas);
    return {
      total: base.length,
      belumDikumpulkan: base.filter((t) => t.status === 'Belum Dikumpulkan').length,
      perluDiperiksa: base.filter((t) => t.status === 'Perlu Diperiksa').length,
      sudahDinilai: base.filter((t) => t.status === 'Sudah Dinilai').length,
      mendekatiDeadline: base.filter((t) => {
        const info = getDeadlineInfo(t.deadline);
        return (info.urgent || info.overdue) && t.status === 'Belum Dikumpulkan';
      }).length,
    };
  }, [allTugas, selectedKelas]);

  const handleStatusChange = async (id: string, status: StatusTugas) => {
    const prevTugas = allTugas.find((t) => t.id === id);
    const prevStatus = prevTugas?.status;
    // Optimistic update
    setAllTugas((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    const ok = await tugasService.updateStatus(id, status);
    if (!ok) {
      // Rollback on failure
      setAllTugas((prev) => prev.map((t) => (t.id === id ? { ...t, status: prevStatus as StatusTugas } : t)));
      toast.error('Gagal memperbarui status', { description: 'Periksa koneksi dan coba lagi.' });
    } else {
      toast.success(`Status diperbarui: ${status}`);
    }
  };

  const handleDelete = async (id: string) => {
    const backup = allTugas.find((t) => t.id === id);
    // Optimistic delete
    setAllTugas((prev) => prev.filter((t) => t.id !== id));
    const ok = await tugasService.deleteTugas(id);
    if (!ok) {
      if (backup) setAllTugas((prev) => [...prev, backup].sort((a, b) => a.deadline.localeCompare(b.deadline)));
      toast.error('Gagal menghapus tugas', { description: 'Periksa koneksi dan coba lagi.' });
    } else {
      toast.success('Tugas berhasil dihapus');
    }
  };

  const handleAddTugas = async (tugas: TugasInsert) => {
    const created = await tugasService.createTugas(tugas);
    if (created) {
      setAllTugas((prev) => [...prev, created].sort((a, b) => a.deadline.localeCompare(b.deadline)));
      setShowModal(false);
      toast.success(`Tugas "${created.judul}" berhasil ditambahkan!`);
    } else {
      toast.error('Gagal menambahkan tugas', { description: 'Periksa koneksi dan coba lagi.' });
    }
  };

  const handleEditTugas = async (tugas: TugasInsert) => {
    if (!editingTugas) return;
    const ok = await tugasService.updateTugas(editingTugas.id, tugas);
    if (ok) {
      setAllTugas((prev) =>
        prev.map((t) =>
          t.id === editingTugas.id
            ? { ...t, ...tugas }
            : t
        ).sort((a, b) => a.deadline.localeCompare(b.deadline))
      );
      setEditingTugas(null);
      toast.success(`Tugas "${tugas.judul}" berhasil diperbarui!`);
    } else {
      toast.error('Gagal memperbarui tugas', { description: 'Periksa koneksi dan coba lagi.' });
    }
  };

  const handleOpenEdit = (tugas: TugasRow) => {
    setEditingTugas(tugas);
  };

  const handleExportCSV = () => {
    setShowExportMenu(false);
    const rows = filteredTugas.map((t, i) => ({
      No: i + 1,
      Judul: t.judul,
      Deskripsi: t.deskripsi ?? '',
      Kelas: t.kelas,
      'Mata Pelajaran': t.mata_pelajaran,
      Deadline: t.deadline,
      Status: t.status,
    }));
    const suffix = selectedKelas !== 'Semua Kelas' ? `_${selectedKelas}` : '';
    exportToCSV(rows, `DaftarTugas${suffix}`);
    toast.success('CSV berhasil diunduh');
  };

  const handleExportPDF = async () => {
    setShowExportMenu(false);
    const suffix = selectedKelas !== 'Semua Kelas' ? ` — ${selectedKelas}` : '';
    await exportToPDF({
      title: `Daftar Tugas${suffix}`,
      subtitle: `Total: ${filteredTugas.length} tugas · Belum Dikumpulkan: ${stats.belumDikumpulkan} · Perlu Diperiksa: ${stats.perluDiperiksa} · Sudah Dinilai: ${stats.sudahDinilai}`,
      columns: [
        { header: 'No', dataKey: 'No' },
        { header: 'Judul', dataKey: 'Judul' },
        { header: 'Kelas', dataKey: 'Kelas' },
        { header: 'Mata Pelajaran', dataKey: 'Mata Pelajaran' },
        { header: 'Deadline', dataKey: 'Deadline' },
        { header: 'Status', dataKey: 'Status' },
      ],
      data: filteredTugas.map((t, i) => ({
        No: i + 1,
        Judul: t.judul,
        Kelas: t.kelas,
        'Mata Pelajaran': t.mata_pelajaran,
        Deadline: t.deadline,
        Status: t.status,
      })),
      filename: `DaftarTugas${suffix.replace(' — ', '_')}`,
      orientation: 'landscape',
    });
    toast.success('PDF berhasil diunduh');
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importFromCSV<{ Judul: string; Deskripsi: string; Kelas: string; 'Mata Pelajaran': string; Deadline: string; Status: string }>(
      file,
      async (rows) => {
        let added = 0;
        for (const row of rows) {
          if (!row.Judul || !row.Kelas || !row.Deadline) continue;
          const status = STATUS_LIST.includes(row.Status as StatusTugas)
            ? (row.Status as StatusTugas)
            : 'Belum Dikumpulkan';
          const created = await tugasService.createTugas({
            judul: row.Judul,
            deskripsi: row.Deskripsi ?? '',
            kelas: row.Kelas,
            mata_pelajaran: row['Mata Pelajaran'] ?? 'Kimia',
            deadline: row.Deadline,
            status,
          });
          if (created) added++;
        }
        await loadData();
        toast.success(`Import berhasil: ${added} tugas ditambahkan`);
      },
      (msg) => toast.error(msg)
    );
    e.target.value = '';
  };

  // Group filtered tugas by kelas for display
  const tugasByKelas = useMemo(() => {
    if (selectedKelas !== 'Semua Kelas') {
      return { [selectedKelas]: filteredTugas };
    }
    const grouped: Record<string, TugasRow[]> = {};
    filteredTugas.forEach((t) => {
      if (!grouped[t.kelas]) grouped[t.kelas] = [];
      grouped[t.kelas].push(t);
    });
    return grouped;
  }, [filteredTugas, selectedKelas]);

  return (
    <AppLayout>
      <div className="space-y-5 fade-in">
        {/* Page header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-700 text-foreground">Daftar Tugas</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Kelola tugas per kelas dengan pelacakan status dan pengingat tenggat waktu.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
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
                onClick={() => setShowExportMenu((v) => !v)}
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
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-600 text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-sm"
            >
              <Plus size={16} />
              Tambah Tugas
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Belum Dikumpulkan', value: stats.belumDikumpulkan, color: 'text-amber-600', bg: 'bg-amber-50', icon: <ClipboardList size={18} /> },
            { label: 'Perlu Diperiksa', value: stats.perluDiperiksa, color: 'text-blue-600', bg: 'bg-blue-50', icon: <Clock size={18} /> },
            { label: 'Sudah Dinilai', value: stats.sudahDinilai, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: <CheckCircle2 size={18} /> },
            { label: 'Mendekati Deadline', value: stats.mendekatiDeadline, color: 'text-negative', bg: 'bg-negative/10', icon: <AlertCircle size={18} /> },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center flex-shrink-0 ${s.color}`}>
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className={`text-xl font-700 ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground leading-tight">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Kelas filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-600 text-muted-foreground">Kelas:</span>
            <div className="flex flex-wrap gap-1.5">
              {['Semua Kelas', ...kelasList].map((k) => (
                <button
                  key={k}
                  onClick={() => setSelectedKelas(k)}
                  className={`px-3 py-1 text-xs font-500 rounded-full border transition-colors ${
                    selectedKelas === k
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="h-4 w-px bg-border hidden sm:block" />

          {/* Status filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-600 text-muted-foreground">Status:</span>
            <div className="flex flex-wrap gap-1.5">
              {(['Semua', ...STATUS_LIST] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedStatus(s as StatusTugas | 'Semua')}
                  className={`px-3 py-1 text-xs font-500 rounded-full border transition-colors ${
                    selectedStatus === s
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-4 animate-pulse">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 bg-muted rounded" style={{ width: `${60 + (i % 3) * 15}%` }} />
                    <div className="h-2.5 bg-muted rounded w-4/5" />
                  </div>
                </div>
                <div className="flex gap-3 mb-3">
                  <div className="h-2.5 bg-muted rounded w-16" />
                  <div className="h-2.5 bg-muted rounded w-24" />
                </div>
                <div className="h-7 bg-muted rounded-lg w-36" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          /* Error state */
          <div className="bg-card border border-negative/30 rounded-xl p-8 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-negative/10 flex items-center justify-center">
                <WifiOff size={22} className="text-negative" />
              </div>
              <div>
                <p className="font-600 text-foreground">Gagal Memuat Data Tugas</p>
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
        ) : filteredTugas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <ClipboardList size={40} className="text-muted-foreground/40 mb-3" />
            <p className="font-600 text-foreground">Belum ada tugas</p>
            <p className="text-sm text-muted-foreground mt-1">
              {selectedKelas !== 'Semua Kelas' || selectedStatus !== 'Semua' ?'Tidak ada tugas yang sesuai filter.' :'Klik "Tambah Tugas" untuk membuat tugas pertama.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(tugasByKelas).map(([kelas, tugasList]) => (
              <div key={kelas}>
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-sm font-700 text-foreground">{kelas}</h3>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {tugasList.length} tugas
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {tugasList.map((t) => (
                    <TugasCard
                      key={t.id}
                      tugas={t}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDelete}
                      onEdit={handleOpenEdit}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="text-xs text-muted-foreground text-right">
          Total: {filteredTugas.length} tugas ditampilkan dari {allTugas.length} tugas
        </div>
      </div>

      {/* Add modal */}
      {showModal && (
        <TugasFormModal
          kelasList={kelasList}
          onClose={() => setShowModal(false)}
          onSave={handleAddTugas}
          mode="add"
        />
      )}

      {/* Edit modal */}
      {editingTugas && (
        <TugasFormModal
          kelasList={kelasList}
          onClose={() => setEditingTugas(null)}
          onSave={handleEditTugas}
          initialData={editingTugas}
          mode="edit"
        />
      )}
    </AppLayout>
  );
}
