'use client';

import React, { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/components/AppLayout';
import {
  User, Lock, School, LayoutDashboard, Save, Eye, EyeOff,
  Plus, Trash2, ToggleLeft, ToggleRight, CheckCircle2, AlertCircle,
  BookOpen, GraduationCap, Phone, FileText,
} from 'lucide-react';
import { profileService, ClassAssignment, DashboardPreferences, defaultPreferences } from '@/lib/services/profileService';
import { useAuth } from '@/contexts/AuthContext';

type Tab = 'akun' | 'password' | 'kelas' | 'dashboard';

interface Toast {
  type: 'success' | 'error';
  message: string;
}

export default function PengaturanPage() {
  return (
    <AppLayout>
      <PengaturanContent />
    </AppLayout>
  );
}

function PengaturanContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('akun');
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = useCallback((type: Toast['type'], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'akun', label: 'Profil Akun', icon: <User size={16} /> },
    { id: 'password', label: 'Ganti Kata Sandi', icon: <Lock size={16} /> },
    { id: 'kelas', label: 'Kelas Diampu', icon: <School size={16} /> },
    { id: 'dashboard', label: 'Preferensi Dashboard', icon: <LayoutDashboard size={16} /> },
  ];

  return (
    <div className="space-y-6 fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-700 text-foreground">Pengaturan Akun</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Kelola profil, kata sandi, kelas, dan preferensi dashboard Anda
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-500 shadow-card-lg fade-in ${
            toast.type === 'success' ?'bg-[var(--positive-bg)] border-[var(--positive)]/30 text-[var(--positive)]' :'bg-[var(--negative-bg)] border-negative/30 text-negative'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar tabs */}
        <nav className="lg:w-52 flex-shrink-0">
          <div className="bg-card border border-border rounded-xl p-2 shadow-card flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-500 transition-all whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-primary/10 text-primary' :'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* User card */}
          <div className="hidden lg:block mt-4 bg-card border border-border rounded-xl p-4 shadow-card text-center">
            <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center mx-auto mb-3">
              <User size={26} className="text-primary" />
            </div>
            <p className="text-sm font-600 text-foreground truncate">
              {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guru'}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{user?.email}</p>
          </div>
        </nav>

        {/* Tab content */}
        <div className="flex-1 min-w-0">
          {activeTab === 'akun' && <AkunTab onToast={showToast} />}
          {activeTab === 'password' && <PasswordTab onToast={showToast} />}
          {activeTab === 'kelas' && <KelasTab onToast={showToast} />}
          {activeTab === 'dashboard' && <DashboardPrefTab onToast={showToast} />}
        </div>
      </div>
    </div>
  );
}

/* ─── Akun Tab ─────────────────────────────────────────────────────────── */
function AkunTab({ onToast }: { onToast: (type: Toast['type'], msg: string) => void }) {
  const [form, setForm] = useState({
    full_name: '',
    mata_pelajaran: '',
    sekolah: '',
    phone: '',
    bio: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    profileService.getProfile().then((p) => {
      if (p) {
        setForm({
          full_name: p.full_name || '',
          mata_pelajaran: p.mata_pelajaran || '',
          sekolah: p.sekolah || '',
          phone: p.phone || '',
          bio: p.bio || '',
        });
      }
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const ok = await profileService.updateProfile(form);
    setSaving(false);
    if (ok) onToast('success', 'Profil berhasil diperbarui');
    else onToast('error', 'Gagal memperbarui profil. Coba lagi.');
  };

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-5">
      <h3 className="text-base font-600 text-foreground flex items-center gap-2">
        <User size={18} className="text-primary" /> Informasi Profil
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-500 text-muted-foreground uppercase tracking-wide">Nama Lengkap</label>
          <input
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:border-primary transition-colors"
            placeholder="Nama lengkap Anda"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-500 text-muted-foreground uppercase tracking-wide">Mata Pelajaran</label>
          <div className="relative">
            <BookOpen size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={form.mata_pelajaran}
              onChange={(e) => setForm({ ...form, mata_pelajaran: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:border-primary transition-colors"
              placeholder="Kimia, Fisika, dll."
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-500 text-muted-foreground uppercase tracking-wide">Nama Sekolah</label>
          <div className="relative">
            <GraduationCap size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={form.sekolah}
              onChange={(e) => setForm({ ...form, sekolah: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:border-primary transition-colors"
              placeholder="SMA Negeri 1 ..."
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-500 text-muted-foreground uppercase tracking-wide">Nomor Telepon</label>
          <div className="relative">
            <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:border-primary transition-colors"
              placeholder="08xx-xxxx-xxxx"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-500 text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
          <FileText size={13} /> Bio / Catatan
        </label>
        <textarea
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          rows={3}
          className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:border-primary transition-colors resize-none"
          placeholder="Ceritakan sedikit tentang diri Anda..."
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-600 hover:opacity-90 transition-opacity disabled:opacity-60 btn-active"
        >
          <Save size={15} />
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
    </div>
  );
}

/* ─── Password Tab ──────────────────────────────────────────────────────── */
function PasswordTab({ onToast }: { onToast: (type: Toast['type'], msg: string) => void }) {
  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [show, setShow] = useState({ new: false, confirm: false });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (form.newPassword.length < 8) {
      onToast('error', 'Kata sandi minimal 8 karakter');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      onToast('error', 'Konfirmasi kata sandi tidak cocok');
      return;
    }
    setSaving(true);
    const result = await profileService.updatePassword(form.newPassword);
    setSaving(false);
    if (result.success) {
      setForm({ newPassword: '', confirmPassword: '' });
      onToast('success', 'Kata sandi berhasil diperbarui');
    } else {
      onToast('error', result.error || 'Gagal memperbarui kata sandi');
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-5">
      <h3 className="text-base font-600 text-foreground flex items-center gap-2">
        <Lock size={18} className="text-primary" /> Ganti Kata Sandi
      </h3>

      <div className="bg-muted/50 border border-border rounded-lg px-4 py-3 text-xs text-muted-foreground">
        Kata sandi baru minimal 8 karakter. Gunakan kombinasi huruf, angka, dan simbol untuk keamanan lebih baik.
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-500 text-muted-foreground uppercase tracking-wide">Kata Sandi Baru</label>
          <div className="relative">
            <input
              type={show.new ? 'text' : 'password'}
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              className="w-full px-3 pr-10 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:border-primary transition-colors"
              placeholder="Minimal 8 karakter"
            />
            <button
              type="button"
              onClick={() => setShow({ ...show, new: !show.new })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {show.new ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {form.newPassword.length > 0 && (
            <div className="flex gap-1 mt-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    form.newPassword.length >= i * 3
                      ? i <= 1 ? 'bg-negative' : i <= 2 ? 'bg-[var(--warning)]' : 'bg-[var(--positive)]'
                      : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-500 text-muted-foreground uppercase tracking-wide">Konfirmasi Kata Sandi</label>
          <div className="relative">
            <input
              type={show.confirm ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="w-full px-3 pr-10 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:border-primary transition-colors"
              placeholder="Ulangi kata sandi baru"
            />
            <button
              type="button"
              onClick={() => setShow({ ...show, confirm: !show.confirm })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {show.confirm ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {form.confirmPassword.length > 0 && form.newPassword !== form.confirmPassword && (
            <p className="text-xs text-negative mt-1">Kata sandi tidak cocok</p>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={handleSave}
          disabled={saving || !form.newPassword || !form.confirmPassword}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-600 hover:opacity-90 transition-opacity disabled:opacity-60 btn-active"
        >
          <Lock size={15} />
          {saving ? 'Menyimpan...' : 'Perbarui Kata Sandi'}
        </button>
      </div>
    </div>
  );
}

/* ─── Kelas Tab ─────────────────────────────────────────────────────────── */
function KelasTab({ onToast }: { onToast: (type: Toast['type'], msg: string) => void }) {
  const [classes, setClasses] = useState<ClassAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newClass, setNewClass] = useState({ kelas: '', mata_pelajaran: 'Kimia', tahun_ajaran: '2026/2027', semester: 'Ganjil' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await profileService.getClassAssignments();
    setClasses(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!newClass.kelas.trim()) { onToast('error', 'Nama kelas tidak boleh kosong'); return; }
    setSaving(true);
    const ok = await profileService.addClassAssignment(newClass);
    setSaving(false);
    if (ok) {
      onToast('success', `Kelas ${newClass.kelas} berhasil ditambahkan`);
      setNewClass({ kelas: '', mata_pelajaran: 'Kimia', tahun_ajaran: '2026/2027', semester: 'Ganjil' });
      setShowForm(false);
      load();
    } else {
      onToast('error', 'Gagal menambahkan kelas. Mungkin sudah ada.');
    }
  };

  const handleToggle = async (id: string, current: boolean) => {
    await profileService.toggleClassActive(id, !current);
    setClasses((prev) => prev.map((c) => c.id === id ? { ...c, is_active: !current } : c));
  };

  const handleDelete = async (id: string, kelas: string) => {
    const ok = await profileService.deleteClassAssignment(id);
    if (ok) {
      onToast('success', `Kelas ${kelas} dihapus`);
      setClasses((prev) => prev.filter((c) => c.id !== id));
    } else {
      onToast('error', 'Gagal menghapus kelas');
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-600 text-foreground flex items-center gap-2">
          <School size={18} className="text-primary" /> Kelas yang Diampu
        </h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-600 hover:opacity-90 transition-opacity btn-active"
        >
          <Plus size={14} /> Tambah Kelas
        </button>
      </div>

      {showForm && (
        <div className="bg-muted/50 border border-border rounded-xl p-4 space-y-3 fade-in">
          <p className="text-xs font-600 text-foreground uppercase tracking-wide">Kelas Baru</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Nama Kelas</label>
              <input
                value={newClass.kelas}
                onChange={(e) => setNewClass({ ...newClass, kelas: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:border-primary"
                placeholder="X IPA 3"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Mata Pelajaran</label>
              <input
                value={newClass.mata_pelajaran}
                onChange={(e) => setNewClass({ ...newClass, mata_pelajaran: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:border-primary"
                placeholder="Kimia"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Tahun Ajaran</label>
              <input
                value={newClass.tahun_ajaran}
                onChange={(e) => setNewClass({ ...newClass, tahun_ajaran: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:border-primary"
                placeholder="2026/2027"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Semester</label>
              <select
                value={newClass.semester}
                onChange={(e) => setNewClass({ ...newClass, semester: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:border-primary"
              >
                <option>Ganjil</option>
                <option>Genap</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground">Batal</button>
            <button
              onClick={handleAdd}
              disabled={saving}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-600 hover:opacity-90 disabled:opacity-60 btn-active"
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-muted rounded-lg animate-pulse" />)}
        </div>
      ) : classes.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">
          <School size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">Belum ada kelas yang ditambahkan</p>
        </div>
      ) : (
        <div className="space-y-2">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                cls.is_active ? 'border-border bg-background' : 'border-border/50 bg-muted/30 opacity-60'
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <School size={16} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-600 text-foreground">{cls.kelas}</p>
                <p className="text-xs text-muted-foreground">{cls.mata_pelajaran} · {cls.tahun_ajaran} · Sem. {cls.semester}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${cls.is_active ? 'bg-[var(--positive-bg)] text-[var(--positive)]' : 'bg-muted text-muted-foreground'}`}>
                  {cls.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
                <button
                  onClick={() => handleToggle(cls.id, cls.is_active)}
                  className="text-muted-foreground hover:text-primary transition-colors"
                  title={cls.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                >
                  {cls.is_active ? <ToggleRight size={20} className="text-primary" /> : <ToggleLeft size={20} />}
                </button>
                <button
                  onClick={() => handleDelete(cls.id, cls.kelas)}
                  className="text-muted-foreground hover:text-negative transition-colors"
                  title="Hapus kelas"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Dashboard Preferences Tab ─────────────────────────────────────────── */
function DashboardPrefTab({ onToast }: { onToast: (type: Toast['type'], msg: string) => void }) {
  const [prefs, setPrefs] = useState<DashboardPreferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    profileService.getProfile().then((p) => {
      if (p?.dashboard_preferences && Object.keys(p.dashboard_preferences).length > 0) {
        setPrefs({ ...defaultPreferences, ...p.dashboard_preferences });
      }
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const ok = await profileService.updateDashboardPreferences(prefs);
    setSaving(false);
    if (ok) onToast('success', 'Preferensi dashboard disimpan');
    else onToast('error', 'Gagal menyimpan preferensi');
  };

  const toggle = (key: keyof DashboardPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />)}
      </div>
    );
  }

  const widgets = [
    { key: 'show_attendance_chart' as const, label: 'Grafik Kehadiran', desc: 'Tampilkan tren kehadiran mingguan di dashboard' },
    { key: 'show_grade_chart' as const, label: 'Grafik Nilai', desc: 'Tampilkan rata-rata nilai per kelas' },
    { key: 'show_activity_feed' as const, label: 'Aktivitas Terkini', desc: 'Tampilkan feed aktivitas terbaru' },
    { key: 'show_upcoming_schedule' as const, label: 'Jadwal Mendatang', desc: 'Tampilkan kuis dan ulangan yang akan datang' },
  ];

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-5">
      <h3 className="text-base font-600 text-foreground flex items-center gap-2">
        <LayoutDashboard size={18} className="text-primary" /> Preferensi Dashboard
      </h3>

      <div>
        <p className="text-xs font-500 text-muted-foreground uppercase tracking-wide mb-3">Widget yang Ditampilkan</p>
        <div className="space-y-2">
          {widgets.map((w) => (
            <div key={w.key} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-muted/30 transition-colors">
              <div>
                <p className="text-sm font-500 text-foreground">{w.label}</p>
                <p className="text-xs text-muted-foreground">{w.desc}</p>
              </div>
              <button
                onClick={() => toggle(w.key)}
                className="transition-colors"
              >
                {prefs[w.key] ? (
                  <ToggleRight size={24} className="text-primary" />
                ) : (
                  <ToggleLeft size={24} className="text-muted-foreground" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-500 text-muted-foreground uppercase tracking-wide mb-3">Tema Tampilan</p>
        <div className="grid grid-cols-3 gap-2">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setPrefs({ ...prefs, theme: t })}
              className={`py-2.5 rounded-lg border text-sm font-500 transition-all ${
                prefs.theme === t
                  ? 'border-primary bg-primary/10 text-primary' :'border-border text-muted-foreground hover:bg-muted'
              }`}
            >
              {t === 'light' ? '☀️ Terang' : t === 'dark' ? '🌙 Gelap' : '⚙️ Sistem'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-600 hover:opacity-90 transition-opacity disabled:opacity-60 btn-active"
        >
          <Save size={15} />
          {saving ? 'Menyimpan...' : 'Simpan Preferensi'}
        </button>
      </div>
    </div>
  );
}
