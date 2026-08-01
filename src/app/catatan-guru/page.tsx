'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import AppLayout from '@/components/AppLayout';
import { catatanService, CatatanRow, CatatanUpsert } from '@/lib/services/catatanService';
import { presensiService } from '@/lib/services/presensiService';
import {
  NotebookPen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Save,
  Trash2,
  BookOpen,
  Users,
  Bell,
  Eye,
  ChevronDown,
  Loader2,
  CheckCircle2,
  Clock,
  Download,
  Upload,
  FileText,
  LayoutTemplate,
  X,
  Pencil,
} from 'lucide-react';
import { exportToCSV, exportToPDF, importFromCSV } from '@/lib/utils/exportUtils';

// ─── helpers ────────────────────────────────────────────────────────────────

function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTanggalDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatShort(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ─── Templates ───────────────────────────────────────────────────────────────

interface Template {
  id: string;
  label: string;
  text: string;
  isCustom?: boolean;
}

const TEMPLATES: Record<string, Template[]> = {
  catatan_kelas: [
    {
      id: 'ck1',
      label: 'KBM Lancar',
      text: 'Kegiatan belajar mengajar berjalan lancar. Materi disampaikan sesuai RPP. Siswa aktif mengikuti pembelajaran dan memahami materi dengan baik.',
    },
    {
      id: 'ck2',
      label: 'Diskusi Kelompok',
      text: 'Pembelajaran dilakukan dengan metode diskusi kelompok. Siswa dibagi menjadi beberapa kelompok untuk mendiskusikan materi. Hasil diskusi dipresentasikan di depan kelas.',
    },
    {
      id: 'ck3',
      label: 'Ulangan Harian',
      text: 'Dilaksanakan ulangan harian untuk mengukur pemahaman siswa terhadap materi yang telah dipelajari. Siswa mengerjakan soal secara mandiri dan tertib.',
    },
    {
      id: 'ck4',
      label: 'Praktik/Demonstrasi',
      text: 'Pembelajaran dilakukan dengan metode praktik langsung. Guru mendemonstrasikan materi kemudian siswa mempraktikkan secara bergantian. Siswa antusias mengikuti kegiatan.',
    },
    {
      id: 'ck5',
      label: 'Remedial/Pengayaan',
      text: 'Dilaksanakan kegiatan remedial bagi siswa yang belum mencapai KKM dan pengayaan bagi siswa yang sudah melampaui KKM. Kegiatan berjalan kondusif.',
    },
    {
      id: 'ck6',
      label: 'Presentasi Siswa',
      text: 'Siswa mempresentasikan hasil tugas/proyek di depan kelas. Setiap kelompok mendapat kesempatan memaparkan hasil kerja dan menerima masukan dari teman serta guru.',
    },
    {
      id: 'ck_custom',
      label: '✏️ Custom...',
      text: '',
      isCustom: true,
    },
  ],
  perilaku_siswa: [
    {
      id: 'ps1',
      label: 'Kondusif & Aktif',
      text: 'Kondisi kelas kondusif. Siswa aktif berpartisipasi dalam pembelajaran. Tidak ada gangguan berarti selama KBM berlangsung.',
    },
    {
      id: 'ps2',
      label: 'Ada Siswa Bermasalah',
      text: 'Terdapat beberapa siswa yang kurang memperhatikan pelajaran dan perlu pendekatan khusus. Akan dilakukan komunikasi dengan wali kelas untuk tindak lanjut.',
    },
    {
      id: 'ps3',
      label: 'Siswa Berprestasi',
      text: 'Beberapa siswa menunjukkan kemampuan di atas rata-rata dan aktif bertanya serta menjawab pertanyaan. Perlu diberikan pengayaan tambahan.',
    },
    {
      id: 'ps4',
      label: 'Perlu Motivasi',
      text: 'Sebagian siswa terlihat kurang bersemangat mengikuti pelajaran. Perlu strategi motivasi yang lebih variatif agar siswa lebih antusias belajar.',
    },
    {
      id: 'ps5',
      label: 'Kerjasama Baik',
      text: 'Siswa menunjukkan kerjasama yang baik dalam kegiatan kelompok. Saling membantu dan menghargai pendapat teman. Suasana belajar sangat positif.',
    },
    {
      id: 'ps6',
      label: 'Siswa Tidak Hadir',
      text: 'Beberapa siswa tidak hadir hari ini. Perlu dikonfirmasi alasan ketidakhadiran dan memastikan siswa mendapatkan materi yang tertinggal.',
    },
    {
      id: 'ps_custom',
      label: '✏️ Custom...',
      text: '',
      isCustom: true,
    },
  ],
  pengingat_pribadi: [
    {
      id: 'pp1',
      label: 'Koreksi Tugas',
      text: 'Perlu mengoreksi tugas/ulangan yang sudah dikumpulkan siswa. Target selesai sebelum pertemuan berikutnya agar nilai bisa segera diinformasikan.',
    },
    {
      id: 'pp2',
      label: 'Siapkan Materi',
      text: 'Perlu menyiapkan materi dan media pembelajaran untuk pertemuan berikutnya. Pastikan RPP sudah sesuai dan bahan ajar tersedia.',
    },
    {
      id: 'pp3',
      label: 'Hubungi Orang Tua',
      text: 'Perlu menghubungi orang tua/wali siswa tertentu untuk mendiskusikan perkembangan belajar dan perilaku siswa di sekolah.',
    },
    {
      id: 'pp4',
      label: 'Update Nilai',
      text: 'Perlu memperbarui rekap nilai di sistem. Pastikan semua nilai sudah diinput dengan benar sebelum batas waktu pengumpulan laporan.',
    },
    {
      id: 'pp5',
      label: 'Rapat/Pertemuan',
      text: 'Ada jadwal rapat/pertemuan yang perlu dihadiri. Siapkan bahan/laporan yang diperlukan untuk keperluan rapat tersebut.',
    },
    {
      id: 'pp6',
      label: 'Administrasi Sekolah',
      text: 'Terdapat administrasi sekolah yang perlu diselesaikan (jurnal, absensi, laporan, dll). Segera diselesaikan sesuai tenggat waktu yang ditetapkan.',
    },
    {
      id: 'pp_custom',
      label: '✏️ Custom...',
      text: '',
      isCustom: true,
    },
  ],
  observasi_pembelajaran: [
    {
      id: 'op1',
      label: 'Metode Efektif',
      text: 'Metode pembelajaran yang digunakan hari ini cukup efektif. Siswa mudah memahami materi. Akan dipertahankan dan dikembangkan untuk pertemuan selanjutnya.',
    },
    {
      id: 'op2',
      label: 'Perlu Perbaikan',
      text: 'Beberapa aspek pembelajaran perlu diperbaiki. Penyampaian materi kurang optimal dan perlu strategi yang lebih menarik agar siswa lebih mudah memahami.',
    },
    {
      id: 'op3',
      label: 'Media Pembelajaran',
      text: 'Penggunaan media pembelajaran (video/PPT/alat peraga) sangat membantu pemahaman siswa. Perlu dikembangkan lebih lanjut untuk materi berikutnya.',
    },
    {
      id: 'op4',
      label: 'Waktu Tidak Cukup',
      text: 'Alokasi waktu kurang mencukupi untuk menyelesaikan seluruh materi yang direncanakan. Perlu penyesuaian RPP dan manajemen waktu yang lebih baik.',
    },
    {
      id: 'op5',
      label: 'Refleksi Positif',
      text: 'Pembelajaran berjalan sesuai rencana. Tujuan pembelajaran tercapai dengan baik. Siswa menunjukkan pemahaman yang memuaskan terhadap materi yang disampaikan.',
    },
    {
      id: 'op6',
      label: 'Inovasi Diperlukan',
      text: 'Perlu inovasi dalam metode mengajar agar lebih menarik dan interaktif. Akan mencoba pendekatan baru seperti gamifikasi atau pembelajaran berbasis proyek.',
    },
    {
      id: 'op_custom',
      label: '✏️ Custom...',
      text: '',
      isCustom: true,
    },
  ],
};

// ─── TemplateDropdown ─────────────────────────────────────────────────────────

interface TemplateDropdownProps {
  sectionKey: string;
  onSelect: (text: string) => void;
  color: string;
}

function TemplateDropdown({ sectionKey, onSelect, color }: TemplateDropdownProps) {
  const [open, setOpen] = useState(false);
  const [customText, setCustomText] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setShowCustomInput(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const templates = TEMPLATES[sectionKey] ?? [];

  const handleTemplateClick = (t: Template) => {
    if (t.isCustom) {
      setShowCustomInput(true);
      return;
    }
    onSelect(t.text);
    setOpen(false);
  };

  const handleCustomApply = () => {
    if (customText.trim()) {
      onSelect(customText.trim());
    }
    setCustomText('');
    setShowCustomInput(false);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => { setOpen((v) => !v); setShowCustomInput(false); }}
        className={`flex items-center gap-1 text-[11px] font-600 px-2 py-1 rounded-md border transition-colors ${color} border-current/20 bg-current/5 hover:bg-current/10`}
        title="Pilih template"
      >
        <LayoutTemplate size={11} />
        Template
        <ChevronDown size={10} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-40 bg-card border border-border rounded-xl shadow-lg overflow-hidden min-w-[240px]">
          {!showCustomInput ? (
            <>
              <div className="px-3 py-2 border-b border-border">
                <p className="text-[11px] font-700 text-muted-foreground uppercase tracking-wider">Pilih Template</p>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTemplateClick(t)}
                    className={`w-full text-left px-3 py-2.5 text-sm hover:bg-muted transition-colors border-b border-border/50 last:border-0 ${
                      t.isCustom ? 'text-primary font-600' : 'text-foreground'
                    }`}
                  >
                    <span className="font-600 text-xs block">{t.label}</span>
                    {!t.isCustom && (
                      <span className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{t.text}</span>
                    )}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-700 text-foreground">Teks Custom</p>
                <button
                  type="button"
                  onClick={() => setShowCustomInput(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X size={13} />
                </button>
              </div>
              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Ketik teks template custom Anda..."
                rows={4}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 outline-none resize-none bg-background text-foreground placeholder:text-muted-foreground/60"
                autoFocus
              />
              <button
                type="button"
                onClick={handleCustomApply}
                disabled={!customText.trim()}
                className="mt-2 w-full py-1.5 bg-primary text-primary-foreground text-xs font-600 rounded-lg disabled:opacity-50 hover:bg-primary/90 transition-colors"
              >
                Terapkan
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── section config ──────────────────────────────────────────────────────────

interface Section {
  key: keyof Omit<CatatanUpsert, 'tanggal' | 'kelas'>;
  label: string;
  placeholder: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  templateColor: string;
}

const SECTIONS: Section[] = [
  {
    key: 'catatan_kelas',
    label: 'Catatan Kelas',
    placeholder: 'Catat aktivitas, materi yang disampaikan, kondisi kelas hari ini...',
    icon: <BookOpen size={15} />,
    color: 'text-blue-600',
    bg: 'bg-blue-50 border-blue-200',
    templateColor: 'text-blue-600',
  },
  {
    key: 'perilaku_siswa',
    label: 'Perilaku Siswa',
    placeholder: 'Catat perilaku menonjol, siswa yang perlu perhatian khusus, interaksi kelas...',
    icon: <Users size={15} />,
    color: 'text-violet-600',
    bg: 'bg-violet-50 border-violet-200',
    templateColor: 'text-violet-600',
  },
  {
    key: 'pengingat_pribadi',
    label: 'Pengingat Pribadi',
    placeholder: 'Tugas yang belum selesai, hal yang perlu ditindaklanjuti, reminder untuk besok...',
    icon: <Bell size={15} />,
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
    templateColor: 'text-amber-600',
  },
  {
    key: 'observasi_pembelajaran',
    label: 'Observasi Pembelajaran',
    placeholder: 'Refleksi metode mengajar, apa yang berhasil, apa yang perlu diperbaiki...',
    icon: <Eye size={15} />,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50 border-emerald-200',
    templateColor: 'text-emerald-600',
  },
];

// ─── empty form ──────────────────────────────────────────────────────────────

function emptyForm(tanggal: string, kelas: string): CatatanUpsert {
  return {
    tanggal,
    kelas,
    catatan_kelas: '',
    perilaku_siswa: '',
    pengingat_pribadi: '',
    observasi_pembelajaran: '',
  };
}

// ─── HistoryItem ─────────────────────────────────────────────────────────────

interface HistoryItemProps {
  catatan: CatatanRow;
  active: boolean;
  onClick: () => void;
}

function HistoryItem({ catatan, active, onClick }: HistoryItemProps) {
  const filled = [
    catatan.catatan_kelas,
    catatan.perilaku_siswa,
    catatan.pengingat_pribadi,
    catatan.observasi_pembelajaran,
  ].filter(Boolean).length;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors border ${
        active
          ? 'bg-primary/10 border-primary/30 text-primary' :'bg-card border-border hover:bg-muted text-foreground'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-600 truncate">{formatShort(catatan.tanggal)}</span>
        <span
          className={`text-[10px] font-500 px-1.5 py-0.5 rounded-full ${
            active ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
          }`}
        >
          {catatan.kelas}
        </span>
      </div>
      <div className="flex items-center gap-1 mt-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${
              i < filled
                ? active
                  ? 'bg-primary' : 'bg-muted-foreground/40'
                : 'bg-muted'
            }`}
          />
        ))}
        <span className="text-[10px] text-muted-foreground ml-1">{filled}/4</span>
      </div>
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CatatanGuruPage() {
  const today = toLocalDateString(new Date());

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<string>('');
  const [form, setForm] = useState<CatatanUpsert>(emptyForm(today, ''));
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [history, setHistory] = useState<CatatanRow[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showKelasDropdown, setShowKelasDropdown] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [editingMeta, setEditingMeta] = useState(false);
  const [editTanggal, setEditTanggal] = useState<string>('');
  const [editKelas, setEditKelas] = useState<string>('');
  const [savingMeta, setSavingMeta] = useState(false);
  const [showEditKelasDropdown, setShowEditKelasDropdown] = useState(false);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  // Load kelas list
  useEffect(() => {
    presensiService.getKelasUnik().then((list) => {
      setKelasList(list);
      if (list.length > 0) setSelectedKelas(list[0]);
    });
  }, []);

  // Load history
  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const data = await catatanService.getAllCatatan();
      setHistory(data);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Load catatan when date or kelas changes
  useEffect(() => {
    if (!selectedDate || !selectedKelas) return;
    setLoading(true);
    setIsDirty(false);
    setLastSaved(null);
    catatanService
      .getCatatanByTanggalKelas(selectedDate, selectedKelas)
      .then((data) => {
        if (data) {
          setCurrentId(data.id);
          setForm({
            tanggal: data.tanggal,
            kelas: data.kelas,
            catatan_kelas: data.catatan_kelas,
            perilaku_siswa: data.perilaku_siswa,
            pengingat_pribadi: data.pengingat_pribadi,
            observasi_pembelajaran: data.observasi_pembelajaran,
          });
          const d = new Date(data.updated_at);
          setLastSaved(
            d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          );
        } else {
          setCurrentId(null);
          setForm(emptyForm(selectedDate, selectedKelas));
        }
      })
      .finally(() => setLoading(false));
  }, [selectedDate, selectedKelas]);

  // Auto-save on form change (debounced 2s)
  const handleFieldChange = (key: keyof CatatanUpsert, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setIsDirty(true);
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      handleSave(true);
    }, 2000);
  };

  const handleTemplateApply = (key: keyof CatatanUpsert, text: string) => {
    const current = form[key] as string;
    const newValue = current ? `${current}\n${text}` : text;
    handleFieldChange(key, newValue);
    toast.success('Template diterapkan');
  };

  const handleSave = useCallback(
    async (silent = false) => {
      if (!selectedKelas) {
        if (!silent) toast.error('Pilih kelas terlebih dahulu');
        return;
      }
      setSaving(true);
      try {
        const payload: CatatanUpsert = {
          ...form,
          tanggal: selectedDate,
          kelas: selectedKelas,
        };
        const result = await catatanService.upsertCatatan(payload);
        if (result) {
          setCurrentId(result.id);
          setIsDirty(false);
          const now = new Date();
          setLastSaved(
            now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          );
          if (!silent) toast.success('Catatan berhasil disimpan');
          loadHistory();
        } else {
          if (!silent) toast.error('Gagal menyimpan catatan');
        }
      } catch {
        if (!silent) toast.error('Terjadi kesalahan saat menyimpan');
      } finally {
        setSaving(false);
      }
    },
    [form, selectedDate, selectedKelas, loadHistory]
  );

  const handleDelete = async () => {
    if (!currentId) return;
    if (!confirm('Hapus catatan ini?')) return;
    const ok = await catatanService.deleteCatatan(currentId);
    if (ok) {
      toast.success('Catatan dihapus');
      setCurrentId(null);
      setForm(emptyForm(selectedDate, selectedKelas));
      setLastSaved(null);
      setIsDirty(false);
      loadHistory();
    } else {
      toast.error('Gagal menghapus catatan');
    }
  };

  const handleEditMetaOpen = () => {
    setEditTanggal(selectedDate);
    setEditKelas(selectedKelas);
    setEditingMeta(true);
    setShowEditKelasDropdown(false);
  };

  const handleEditMetaCancel = () => {
    setEditingMeta(false);
    setShowEditKelasDropdown(false);
  };

  const handleEditMetaSave = async () => {
    if (!currentId) return;
    if (!editTanggal || !editKelas) {
      toast.error('Tanggal dan kelas tidak boleh kosong');
      return;
    }
    setSavingMeta(true);
    try {
      const result = await catatanService.updateTanggalKelas(currentId, editTanggal, editKelas);
      if (result) {
        setSelectedDate(editTanggal);
        setSelectedKelas(editKelas);
        setForm((f) => ({ ...f, tanggal: editTanggal, kelas: editKelas }));
        setEditingMeta(false);
        toast.success('Tanggal & kelas berhasil diperbarui');
        loadHistory();
      } else {
        toast.error('Gagal memperbarui tanggal & kelas');
      }
    } catch {
      toast.error('Terjadi kesalahan saat memperbarui');
    } finally {
      setSavingMeta(false);
    }
  };

  const handleHistoryClick = (catatan: CatatanRow) => {
    setSelectedDate(catatan.tanggal);
    setSelectedKelas(catatan.kelas);
  };

  const changeDate = (delta: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + delta);
    setSelectedDate(toLocalDateString(date));
  };

  const isToday = selectedDate === today;
  const filledCount = SECTIONS.filter((s) => form[s.key]?.trim()).length;

  const handleExportCSV = () => {
    setShowExportMenu(false);
    const rows = history.map((c, i) => ({
      No: i + 1,
      Tanggal: c.tanggal,
      Kelas: c.kelas,
      'Catatan Kelas': c.catatan_kelas ?? '',
      'Perilaku Siswa': c.perilaku_siswa ?? '',
      'Pengingat Pribadi': c.pengingat_pribadi ?? '',
      'Observasi Pembelajaran': c.observasi_pembelajaran ?? '',
    }));
    exportToCSV(rows, `CatatanGuru_${selectedKelas || 'Semua'}`);
    toast.success('CSV berhasil diunduh');
  };

  const handleExportPDF = async () => {
    setShowExportMenu(false);
    const filtered = selectedKelas
      ? history.filter((c) => c.kelas === selectedKelas)
      : history;
    await exportToPDF({
      title: `Catatan Guru — ${selectedKelas || 'Semua Kelas'}`,
      subtitle: `Total: ${filtered.length} catatan`,
      columns: [
        { header: 'Tanggal', dataKey: 'Tanggal' },
        { header: 'Kelas', dataKey: 'Kelas' },
        { header: 'Catatan Kelas', dataKey: 'Catatan Kelas' },
        { header: 'Perilaku Siswa', dataKey: 'Perilaku Siswa' },
        { header: 'Pengingat', dataKey: 'Pengingat Pribadi' },
        { header: 'Observasi', dataKey: 'Observasi Pembelajaran' },
      ],
      data: filtered.map((c) => ({
        Tanggal: c.tanggal,
        Kelas: c.kelas,
        'Catatan Kelas': c.catatan_kelas ?? '',
        'Perilaku Siswa': c.perilaku_siswa ?? '',
        'Pengingat Pribadi': c.pengingat_pribadi ?? '',
        'Observasi Pembelajaran': c.observasi_pembelajaran ?? '',
      })),
      filename: `CatatanGuru_${selectedKelas || 'Semua'}`,
      orientation: 'landscape',
    });
    toast.success('PDF berhasil diunduh');
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importFromCSV<{
      Tanggal: string;
      Kelas: string;
      'Catatan Kelas': string;
      'Perilaku Siswa': string;
      'Pengingat Pribadi': string;
      'Observasi Pembelajaran': string;
    }>(
      file,
      async (rows) => {
        let saved = 0;
        for (const row of rows) {
          if (!row.Tanggal || !row.Kelas) continue;
          const result = await catatanService.upsertCatatan({
            tanggal: row.Tanggal,
            kelas: row.Kelas,
            catatan_kelas: row['Catatan Kelas'] ?? '',
            perilaku_siswa: row['Perilaku Siswa'] ?? '',
            pengingat_pribadi: row['Pengingat Pribadi'] ?? '',
            observasi_pembelajaran: row['Observasi Pembelajaran'] ?? '',
          });
          if (result) saved++;
        }
        await loadHistory();
        toast.success(`Import berhasil: ${saved} catatan disimpan`);
      },
      (msg) => toast.error(msg)
    );
    e.target.value = '';
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full min-h-0">
        {/* ── Header ── */}
        <div className="flex-shrink-0 px-6 pt-6 pb-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <NotebookPen size={16} className="text-primary" />
                </div>
                <h1 className="text-xl font-700 text-foreground">Catatan Guru</h1>
                <span className="text-xs font-500 px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                  Jurnal KBM
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Jurnal mengajar harian — catatan kelas, perilaku siswa, pengingat, dan observasi
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Import CSV */}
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

              {/* Export dropdown */}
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

              {/* Quick Save button */}
              <button
                onClick={() => handleSave(false)}
                disabled={saving || !selectedKelas}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-600 hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm"
              >
                {saving ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                Quick Save
              </button>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="flex-1 min-h-0 flex gap-0 overflow-hidden px-6 pb-6">
          {/* ── Left: History panel ── */}
          <div className="w-52 flex-shrink-0 flex flex-col gap-3 mr-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-600 uppercase tracking-widest text-muted-foreground">
                Riwayat
              </span>
              {historyLoading && <Loader2 size={12} className="animate-spin text-muted-foreground" />}
            </div>
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {history.length === 0 && !historyLoading && (
                <p className="text-xs text-muted-foreground text-center py-4">
                  Belum ada catatan
                </p>
              )}
              {history.map((c) => (
                <HistoryItem
                  key={c.id}
                  catatan={c}
                  active={c.tanggal === selectedDate && c.kelas === selectedKelas}
                  onClick={() => handleHistoryClick(c)}
                />
              ))}
            </div>
          </div>

          {/* ── Right: Editor ── */}
          <div className="flex-1 min-w-0 flex flex-col gap-4 overflow-y-auto">
            {/* Date + Kelas bar */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Date navigator */}
              <div className="flex items-center gap-1 bg-card border border-border rounded-xl px-2 py-1.5 shadow-sm">
                <button
                  onClick={() => changeDate(-1)}
                  className="p-1 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                >
                  <ChevronLeft size={15} />
                </button>
                <div className="flex items-center gap-2 px-1">
                  <CalendarDays size={14} className="text-primary flex-shrink-0" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="text-sm font-600 text-foreground bg-transparent border-none outline-none cursor-pointer"
                  />
                </div>
                <button
                  onClick={() => changeDate(1)}
                  disabled={isToday}
                  className="p-1 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30"
                >
                  <ChevronRight size={15} />
                </button>
              </div>

              {/* Kelas selector */}
              <div className="relative">
                <button
                  onClick={() => setShowKelasDropdown((v) => !v)}
                  className="flex items-center gap-2 bg-card border border-border rounded-xl px-3 py-2 text-sm font-600 text-foreground hover:bg-muted transition-colors shadow-sm"
                >
                  <BookOpen size={14} className="text-primary" />
                  {selectedKelas || 'Pilih Kelas'}
                  <ChevronDown size={13} className="text-muted-foreground" />
                </button>
                {showKelasDropdown && (
                  <div className="absolute left-0 top-full mt-1 z-20 bg-card border border-border rounded-xl shadow-card-lg overflow-hidden min-w-[140px]">
                    {kelasList.map((k) => (
                      <button
                        key={k}
                        onClick={() => {
                          setSelectedKelas(k);
                          setShowKelasDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${
                          k === selectedKelas ? 'text-primary font-600 bg-primary/5' : 'text-foreground'
                        }`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Status indicators */}
              <div className="flex items-center gap-2 ml-auto">
                {isDirty && (
                  <span className="flex items-center gap-1 text-xs text-amber-600">
                    <Clock size={12} />
                    Belum disimpan
                  </span>
                )}
                {lastSaved && !isDirty && (
                  <span className="flex items-center gap-1 text-xs text-emerald-600">
                    <CheckCircle2 size={12} />
                    Tersimpan {lastSaved}
                  </span>
                )}
                {currentId && (
                  <button
                    onClick={handleDelete}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-negative hover:bg-muted transition-colors"
                    title="Hapus catatan ini"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Date label */}
            <div className="flex items-center gap-3">
              {editingMeta ? (
                /* ── Inline edit mode for tanggal & kelas ── */
                <div className="flex items-center gap-2 flex-wrap bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex-1">
                  <span className="text-xs font-700 text-amber-700 mr-1">Edit:</span>
                  <div className="flex items-center gap-1.5 bg-white border border-amber-300 rounded-lg px-2 py-1">
                    <CalendarDays size={13} className="text-amber-600 flex-shrink-0" />
                    <input
                      type="date"
                      value={editTanggal}
                      onChange={(e) => setEditTanggal(e.target.value)}
                      className="text-sm font-600 text-foreground bg-transparent border-none outline-none cursor-pointer"
                    />
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowEditKelasDropdown((v) => !v)}
                      className="flex items-center gap-1.5 bg-white border border-amber-300 rounded-lg px-2 py-1 text-sm font-600 text-foreground hover:bg-amber-50 transition-colors"
                    >
                      <BookOpen size={13} className="text-amber-600" />
                      {editKelas || 'Pilih Kelas'}
                      <ChevronDown size={12} className="text-muted-foreground" />
                    </button>
                    {showEditKelasDropdown && (
                      <div className="absolute left-0 top-full mt-1 z-30 bg-card border border-border rounded-xl shadow-card-lg overflow-hidden min-w-[140px]">
                        {kelasList.map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => {
                              setEditKelas(k);
                              setShowEditKelasDropdown(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${
                              k === editKelas ? 'text-primary font-600 bg-primary/5' : 'text-foreground'
                            }`}
                          >
                            {k}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 ml-auto">
                    <button
                      type="button"
                      onClick={handleEditMetaSave}
                      disabled={savingMeta}
                      className="flex items-center gap-1 px-3 py-1 bg-amber-600 text-white rounded-lg text-xs font-600 hover:bg-amber-700 disabled:opacity-50 transition-colors"
                    >
                      {savingMeta ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={handleEditMetaCancel}
                      className="flex items-center gap-1 px-2 py-1 border border-amber-300 text-amber-700 rounded-lg text-xs font-600 hover:bg-amber-100 transition-colors"
                    >
                      <X size={12} />
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-base font-600 text-foreground">
                    {formatTanggalDisplay(selectedDate)}
                  </h2>
                  {selectedKelas && (
                    <span className="text-xs font-500 px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {selectedKelas}
                    </span>
                  )}
                  {currentId && (
                    <button
                      type="button"
                      onClick={handleEditMetaOpen}
                      title="Edit tanggal & kelas"
                      className="flex items-center gap-1 px-2 py-1 rounded-lg border border-border text-xs font-500 text-muted-foreground hover:text-amber-600 hover:border-amber-300 hover:bg-amber-50 transition-colors"
                    >
                      <Pencil size={11} />
                      Edit Tanggal & Kelas
                    </button>
                  )}
                  {/* Progress dots */}
                  <div className="flex items-center gap-1 ml-auto">
                    {SECTIONS.map((s) => (
                      <div
                        key={s.key}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          form[s.key]?.trim() ? 'bg-primary' : 'bg-muted'
                        }`}
                        title={s.label}
                      />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">{filledCount}/4</span>
                  </div>
                </>
              )}
            </div>

            {/* Loading overlay */}
            {loading ? (
              <div className="flex-1 flex items-center justify-center py-16">
                <Loader2 size={24} className="animate-spin text-primary" />
              </div>
            ) : (
              /* Journal sections */
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {SECTIONS.map((section) => (
                  <div
                    key={section.key}
                    className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-card transition-shadow"
                  >
                    {/* Section header */}
                    <div className={`flex items-center justify-between gap-2 px-4 py-2.5 border-b ${section.bg}`}>
                      <div className="flex items-center gap-2">
                        <span className={section.color}>{section.icon}</span>
                        <span className={`text-xs font-700 ${section.color}`}>{section.label}</span>
                      </div>
                      <TemplateDropdown
                        sectionKey={section.key}
                        onSelect={(text) => handleTemplateApply(section.key, text)}
                        color={section.templateColor}
                      />
                    </div>
                    {/* Textarea */}
                    <textarea
                      value={form[section.key]}
                      onChange={(e) => handleFieldChange(section.key, e.target.value)}
                      placeholder={section.placeholder}
                      rows={6}
                      className="w-full px-4 py-3 text-sm text-foreground bg-transparent border-none outline-none resize-none placeholder:text-muted-foreground/60 leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Bottom save bar */}
            {!loading && (
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground">
                  Catatan disimpan otomatis setelah 2 detik berhenti mengetik
                </p>
                <button
                  onClick={() => handleSave(false)}
                  disabled={saving || !selectedKelas}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-600 hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {saving ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  Simpan Sekarang
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
