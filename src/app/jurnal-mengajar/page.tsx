'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import AppLayout from '@/components/AppLayout';
import { jurnalService, JurnalRow, JurnalInsert } from '@/lib/services/jurnalService';
import { exportToCSV, exportToPDF } from '@/lib/utils/exportUtils';
import {
  BookOpenCheck,
  Plus,
  Save,
  Trash2,
  Pencil,
  X,
  Printer,
  Download,
  Filter,
  Loader2,
  ChevronDown,
  Search,
  FileText,
} from 'lucide-react';

// ─── helpers ─────────────────────────────────────────────────────────────────

function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTanggal(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getCurrentBulan(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

const KELAS_OPTIONS = [
  '10 X', '10 Y', '10 Z',
  '11 IPA 1', '11 IPA 2',
  '12 IPA 1', '12 IPA 2',
];

const EMPTY_FORM: JurnalInsert = {
  tanggal: toLocalDateString(new Date()),
  kelas: '',
  bab: '',
  materi: '',
  kegiatan: '',
  catatan: '',
};

// ─── component ───────────────────────────────────────────────────────────────

export default function JurnalMengajarPage() {
  const [rows, setRows] = useState<JurnalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // form state
  const [form, setForm] = useState<JurnalInsert>(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // filter state
  const [filterKelas, setFilterKelas] = useState('');
  const [filterBulan, setFilterBulan] = useState(getCurrentBulan());
  const [search, setSearch] = useState('');

  const formRef = useRef<HTMLDivElement>(null);

  // ── fetch ──────────────────────────────────────────────────────────────────

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await jurnalService.getJurnalByFilter({
        kelas: filterKelas || undefined,
        bulan: filterBulan || undefined,
      });
      setRows(data);
    } catch {
      toast.error('Gagal memuat data jurnal');
    } finally {
      setLoading(false);
    }
  }, [filterKelas, filterBulan]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── form handlers ──────────────────────────────────────────────────────────

  const openNew = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const openEdit = (row: JurnalRow) => {
    setEditId(row.id);
    setForm({
      tanggal: row.tanggal,
      kelas: row.kelas,
      bab: row.bab,
      materi: row.materi,
      kegiatan: row.kegiatan,
      catatan: row.catatan,
    });
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const handleSave = async () => {
    if (!form.tanggal || !form.kelas || !form.materi) {
      toast.error('Tanggal, Kelas, dan Materi wajib diisi');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        const updated = await jurnalService.updateJurnal(editId, form);
        if (updated) {
          toast.success('Jurnal berhasil diperbarui');
          cancelForm();
          fetchData();
        } else {
          toast.error('Gagal memperbarui jurnal');
        }
      } else {
        const inserted = await jurnalService.insertJurnal(form);
        if (inserted) {
          toast.success('Jurnal berhasil disimpan');
          cancelForm();
          fetchData();
        } else {
          toast.error('Gagal menyimpan jurnal');
        }
      }
    } catch {
      toast.error('Terjadi kesalahan saat menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus entri jurnal ini?')) return;
    const ok = await jurnalService.deleteJurnal(id);
    if (ok) {
      toast.success('Jurnal dihapus');
      fetchData();
    } else {
      toast.error('Gagal menghapus jurnal');
    }
  };

  // ── filtered rows ──────────────────────────────────────────────────────────

  const filtered = rows.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.kelas.toLowerCase().includes(q) ||
      r.bab.toLowerCase().includes(q) ||
      r.materi.toLowerCase().includes(q) ||
      r.kegiatan.toLowerCase().includes(q) ||
      r.catatan.toLowerCase().includes(q)
    );
  });

  // ── export / print ─────────────────────────────────────────────────────────

  const handleExportCSV = () => {
    const csvData = filtered.map((r) => ({
      Tanggal: formatTanggal(r.tanggal),
      Kelas: r.kelas,
      Bab: r.bab,
      Materi: r.materi,
      Kegiatan: r.kegiatan,
      Catatan: r.catatan,
    }));
    exportToCSV(csvData as Record<string, unknown>[], `jurnal-mengajar-${filterBulan || 'semua'}`);
    toast.success('CSV berhasil diunduh');
  };

  const handleExportPDF = async () => {
    await exportToPDF({
      title: 'Jurnal Mengajar',
      subtitle: filterBulan
        ? `Bulan: ${new Date(filterBulan + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`
        : 'Semua Periode',
      columns: [
        { header: 'Tanggal', dataKey: 'tanggal' },
        { header: 'Kelas', dataKey: 'kelas' },
        { header: 'Bab', dataKey: 'bab' },
        { header: 'Materi', dataKey: 'materi' },
        { header: 'Kegiatan', dataKey: 'kegiatan' },
        { header: 'Catatan', dataKey: 'catatan' },
      ],
      data: filtered.map((r) => ({
        tanggal: formatTanggal(r.tanggal),
        kelas: r.kelas,
        bab: r.bab,
        materi: r.materi,
        kegiatan: r.kegiatan,
        catatan: r.catatan,
      })) as Record<string, unknown>[],
      filename: `jurnal-mengajar-${filterBulan || 'semua'}`,
      orientation: 'landscape',
    });
    toast.success('PDF berhasil diunduh');
  };

  const handlePrint = () => {
    window.print();
  };

  // ── render ─────────────────────────────────────────────────────────────────

  return (
    <AppLayout>
      <div className="p-6 space-y-6 print:p-4">
        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpenCheck size={22} className="text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Jurnal Mengajar</h1>
              <p className="text-sm text-muted-foreground">Catat kegiatan pembelajaran harian</p>
            </div>
          </div>
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus size={16} />
            Tambah Jurnal
          </button>
        </div>

        {/* ── Form ── */}
        {showForm && (
          <div ref={formRef} className="bg-card border border-border rounded-xl p-5 space-y-4 print:hidden shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <FileText size={16} className="text-primary" />
                {editId ? 'Edit Jurnal' : 'Tambah Jurnal Baru'}
              </h2>
              <button onClick={cancelForm} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                <X size={16} className="text-muted-foreground" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Tanggal */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Tanggal <span className="text-negative">*</span>
                </label>
                <input
                  type="date"
                  value={form.tanggal}
                  onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Kelas */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Kelas <span className="text-negative">*</span>
                </label>
                <div className="relative">
                  <select
                    value={form.kelas}
                    onChange={(e) => setForm((f) => ({ ...f, kelas: e.target.value }))}
                    className="w-full px-3 py-2 pr-8 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
                  >
                    <option value="">Pilih Kelas</option>
                    {KELAS_OPTIONS.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
              </div>

              {/* Bab */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Bab</label>
                <input
                  type="text"
                  placeholder="cth. Bab 3 – Ikatan Kimia"
                  value={form.bab}
                  onChange={(e) => setForm((f) => ({ ...f, bab: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Materi */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Materi <span className="text-negative">*</span>
                </label>
                <input
                  type="text"
                  placeholder="cth. Ikatan Kovalen Polar"
                  value={form.materi}
                  onChange={(e) => setForm((f) => ({ ...f, materi: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            {/* Kegiatan */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Kegiatan Pembelajaran</label>
              <textarea
                rows={3}
                placeholder="Deskripsikan kegiatan yang dilakukan: ceramah, diskusi, praktikum, presentasi, dll."
                value={form.kegiatan}
                onChange={(e) => setForm((f) => ({ ...f, kegiatan: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>

            {/* Catatan */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Catatan</label>
              <textarea
                rows={2}
                placeholder="Catatan tambahan, hambatan, atau hal yang perlu ditindaklanjuti..."
                value={form.catatan}
                onChange={(e) => setForm((f) => ({ ...f, catatan: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                onClick={cancelForm}
                className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {editId ? 'Perbarui' : 'Simpan'}
              </button>
            </div>
          </div>
        )}

        {/* ── Filters & Actions ── */}
        <div className="flex flex-col sm:flex-row gap-3 print:hidden">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari materi, kelas, bab..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {/* Filter Bulan */}
          <div className="relative">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="month"
              value={filterBulan}
              onChange={(e) => setFilterBulan(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {/* Filter Kelas */}
          <div className="relative">
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="pl-3 pr-8 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
            >
              <option value="">Semua Kelas</option>
              {KELAS_OPTIONS.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          </div>

          {/* Export buttons */}
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              title="Cetak"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors"
            >
              <Printer size={15} />
              <span className="hidden sm:inline">Cetak</span>
            </button>
            <button
              onClick={handleExportCSV}
              title="Unduh CSV"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors"
            >
              <Download size={15} />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={handleExportPDF}
              title="Unduh PDF"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
            >
              <FileText size={15} />
              <span className="hidden sm:inline">PDF</span>
            </button>
          </div>
        </div>

        {/* ── Print header (only visible when printing) ── */}
        <div className="hidden print:block mb-4">
          <h1 className="text-2xl font-bold">Jurnal Mengajar</h1>
          <p className="text-sm text-gray-500">
            {filterBulan
              ? `Bulan: ${new Date(filterBulan + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`
              : 'Semua Periode'}
            {filterKelas ? ` · Kelas ${filterKelas}` : ''}
          </p>
        </div>

        {/* ── Table ── */}
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          {/* Summary bar */}
          <div className="px-4 py-3 border-b border-border flex items-center justify-between print:hidden">
            <span className="text-sm text-muted-foreground">
              Menampilkan <span className="font-semibold text-foreground">{filtered.length}</span> entri
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={24} className="animate-spin text-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <BookOpenCheck size={40} className="text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">Belum ada jurnal</p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                Klik &ldquo;Tambah Jurnal&rdquo; untuk mencatat kegiatan mengajar
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">Tanggal</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Kelas</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Bab</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Materi</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Kegiatan</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Catatan</th>
                    <th className="px-4 py-3 print:hidden" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-4 py-3 whitespace-nowrap text-foreground font-medium">
                        {formatTanggal(row.tanggal)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-semibold">
                          {row.kelas}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-foreground max-w-[140px] truncate" title={row.bab}>
                        {row.bab || <span className="text-muted-foreground/50">—</span>}
                      </td>
                      <td className="px-4 py-3 text-foreground max-w-[180px] truncate" title={row.materi}>
                        {row.materi}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate" title={row.kegiatan}>
                        {row.kegiatan || <span className="text-muted-foreground/50">—</span>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground max-w-[180px] truncate" title={row.catatan}>
                        {row.catatan || <span className="text-muted-foreground/50">—</span>}
                      </td>
                      <td className="px-4 py-3 print:hidden">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEdit(row)}
                            className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(row.id)}
                            className="p-1.5 rounded-lg hover:bg-negative/10 text-muted-foreground hover:text-negative transition-colors"
                            title="Hapus"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
