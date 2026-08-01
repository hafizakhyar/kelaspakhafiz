'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import AppLayout from '@/components/AppLayout';
import { labVirtualService, LabVirtualRow, LabVirtualInsert } from '@/lib/services/labVirtualService';
import {
  FlaskConical,
  Plus,
  Save,
  Trash2,
  Pencil,
  X,
  Loader2,
  ExternalLink,
} from 'lucide-react';

const KELAS_OPTIONS = [
  '10 X', '10 Y', '10 Z',
  '11 IPA 1', '11 IPA 2',
  '12 IPA 1', '12 IPA 2',
];

const EMPTY_FORM: LabVirtualInsert = {
  materi: '',
  kelas: '',
  platform: '',
  tautan: '',
  catatan: '',
};

export default function LabVirtualPage() {
  const [rows, setRows] = useState<LabVirtualRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<LabVirtualInsert>(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await labVirtualService.getAll();
      setRows(data);
    } catch {
      toast.error('Gagal memuat data lab virtual');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openNew = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (row: LabVirtualRow) => {
    setEditId(row.id);
    setForm({
      materi: row.materi,
      kelas: row.kelas,
      platform: row.platform,
      tautan: row.tautan,
      catatan: row.catatan,
    });
    setShowForm(true);
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const handleSave = async () => {
    if (!form.materi || !form.kelas || !form.platform || !form.tautan) {
      toast.error('Materi, Kelas, Platform, dan Tautan wajib diisi');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        const updated = await labVirtualService.update(editId, form);
        if (updated) {
          toast.success('Data berhasil diperbarui');
          cancelForm();
          fetchData();
        } else {
          toast.error('Gagal memperbarui data');
        }
      } else {
        const inserted = await labVirtualService.insert(form);
        if (inserted) {
          toast.success('Data berhasil disimpan');
          cancelForm();
          fetchData();
        } else {
          toast.error('Gagal menyimpan data');
        }
      }
    } catch {
      toast.error('Terjadi kesalahan saat menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus entri lab virtual ini?')) return;
    const ok = await labVirtualService.remove(id);
    if (ok) {
      toast.success('Data dihapus');
      fetchData();
    } else {
      toast.error('Gagal menghapus data');
    }
  };

  const normalizeUrl = (url: string): string => {
    if (!url) return '#';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://${url}`;
  };

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FlaskConical size={22} className="text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Lab Virtual</h1>
              <p className="text-sm text-muted-foreground">Kelola tautan lab virtual per kelas</p>
            </div>
          </div>
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus size={16} />
            Tambah Lab
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-card border border-border rounded-xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                {editId ? 'Edit Lab Virtual' : 'Tambah Lab Virtual'}
              </h2>
              <button onClick={cancelForm} className="text-muted-foreground hover:text-foreground transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Materi */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Materi <span className="text-negative">*</span>
                </label>
                <input
                  type="text"
                  value={form.materi}
                  onChange={(e) => setForm((f) => ({ ...f, materi: e.target.value }))}
                  placeholder="Contoh: Titrasi Asam Basa"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Kelas */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Kelas <span className="text-negative">*</span>
                </label>
                <select
                  value={form.kelas}
                  onChange={(e) => setForm((f) => ({ ...f, kelas: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="">Pilih Kelas</option>
                  {KELAS_OPTIONS.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>

              {/* Platform */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Platform <span className="text-negative">*</span>
                </label>
                <input
                  type="text"
                  value={form.platform}
                  onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))}
                  placeholder="Contoh: PhET, Labster, Virtual Lab"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Tautan */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Tautan <span className="text-negative">*</span>
                </label>
                <input
                  type="url"
                  value={form.tautan}
                  onChange={(e) => setForm((f) => ({ ...f, tautan: e.target.value }))}
                  placeholder="https://phet.colorado.edu/..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Catatan */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Catatan
                </label>
                <textarea
                  value={form.catatan}
                  onChange={(e) => setForm((f) => ({ ...f, catatan: e.target.value }))}
                  placeholder="Catatan tambahan (opsional)"
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
              <button
                onClick={cancelForm}
                className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Materi</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Kelas</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Platform</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Tautan</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Catatan</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 size={18} className="animate-spin" />
                        <span>Memuat data...</span>
                      </div>
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <FlaskConical size={32} className="opacity-30" />
                        <p className="text-sm">Belum ada data lab virtual</p>
                        <button
                          onClick={openNew}
                          className="text-primary text-sm font-medium hover:underline"
                        >
                          Tambah sekarang
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors ${idx % 2 === 0 ? '' : 'bg-muted/10'}`}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">{row.materi}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                          {row.kelas}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-foreground">{row.platform}</td>
                      <td className="px-4 py-3">
                        <a
                          href={normalizeUrl(row.tautan)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-primary hover:text-primary/80 hover:underline transition-colors font-medium"
                        >
                          <ExternalLink size={13} />
                          <span className="max-w-[160px] truncate">{row.tautan}</span>
                        </a>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{row.catatan || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEdit(row)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(row.id)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-negative hover:bg-negative/10 transition-colors"
                            title="Hapus"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
