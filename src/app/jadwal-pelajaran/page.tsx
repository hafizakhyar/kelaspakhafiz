'use client';

import React, { useEffect, useMemo, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { jadwalService, JadwalPelajaranInsert, AkademikEventInsert } from '@/lib/services/jadwalService';
import { toast } from 'sonner';
import {
  CalendarDays,
  CalendarCheck,
  Plus,
  Trash2,
  Clock,
  BookOpen,
  MapPin,
  Sparkles,
  CalendarRange,
  Pencil,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

const DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const DAY_OPTIONS = DAY_NAMES.map((hari, index) => ({ label: hari, value: index + 1 }));
const EVENT_TYPES = ['UTS', 'UAS', 'Libur', 'Rapat', 'Agenda'] as const;

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
}

export default function JadwalPelajaranPage() {
  const [schedule, setSchedule] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isEventOpen, setIsEventOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [formSchedule, setFormSchedule] = useState<JadwalPelajaranInsert>({
    day_of_week: 1,
    hari: DAY_NAMES[0],
    jam: '07:00 - 08:30',
    mata_pelajaran: 'Kimia',
    kelas: 'X IPA 1',
    ruang: 'Lab 1',
  });
  const [formEvent, setFormEvent] = useState<AkademikEventInsert>({
    tanggal: new Date().toISOString().split('T')[0],
    judul: '',
    tipe: 'UTS',
    deskripsi: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [jadwalData, eventData] = await Promise.all([
        jadwalService.getWeeklySchedule(),
        jadwalService.getAcademicEvents(),
      ]);
      setSchedule(jadwalData);
      setEvents(eventData);
    } catch (err) {
      console.error(err);
      toast.error('Gagal memuat data jadwal atau kalender.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const groupedSchedule = useMemo(() => {
    return DAY_OPTIONS.map((dayOption) => ({
      day: dayOption.label,
      items: schedule.filter((row) => row.day_of_week === dayOption.value),
    }));
  }, [schedule]);

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newItem = await jadwalService.createSchedule({
        ...formSchedule,
        hari: DAY_NAMES[formSchedule.day_of_week - 1],
      });
      if (!newItem) throw new Error('Tidak bisa menyimpan jadwal');
      setSchedule((prev) => [...prev, newItem]);
      toast.success('Jadwal pelajaran berhasil ditambahkan.');
      setIsScheduleOpen(false);
    } catch (error) {
      console.error(error);
      toast.error('Gagal menambahkan jadwal.');
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newEvent = await jadwalService.createAcademicEvent(formEvent);
      if (!newEvent) throw new Error('Tidak bisa menyimpan agenda');
      setEvents((prev) => [...prev, newEvent]);
      toast.success('Agenda akademik berhasil ditambahkan.');
      setIsEventOpen(false);
    } catch (error) {
      console.error(error);
      toast.error('Gagal menambahkan agenda.');
    }
  };

  const handleEditEvent = (event: any) => {
    setEditingEventId(event.id);
    setFormEvent({
      tanggal: event.tanggal,
      judul: event.judul,
      tipe: event.tipe,
      deskripsi: event.deskripsi || '',
    });
    setIsEventOpen(true);
  };

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEventId) return;
    try {
      const updatedEvent = await jadwalService.updateAcademicEvent(editingEventId, formEvent);
      if (!updatedEvent) throw new Error('Tidak bisa memperbarui agenda');
      setEvents((prev) => prev.map((item) => (item.id === editingEventId ? updatedEvent : item)));
      toast.success('Agenda akademik berhasil diperbarui.');
      setIsEventOpen(false);
      setEditingEventId(null);
    } catch (error) {
      console.error(error);
      toast.error('Gagal memperbarui agenda.');
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    const confirmed = confirm('Hapus jadwal ini?');
    if (!confirmed) return;
    const success = await jadwalService.deleteSchedule(id);
    if (success) {
      setSchedule((prev) => prev.filter((item) => item.id !== id));
      toast.success('Jadwal dihapus.');
    } else {
      toast.error('Gagal menghapus jadwal.');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    const confirmed = confirm('Hapus agenda ini?');
    if (!confirmed) return;
    const success = await jadwalService.deleteAcademicEvent(id);
    if (success) {
      setEvents((prev) => prev.filter((item) => item.id !== id));
      toast.success('Agenda dihapus.');
    } else {
      toast.error('Gagal menghapus agenda.');
    }
  };

  const handleMoveEvent = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= events.length) return;

    const reordered = [...events];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];

    // Optimistic update
    setEvents(reordered);

    const success = await jadwalService.reorderAcademicEvents(reordered.map((e) => e.id));
    if (!success) {
      // Revert on failure
      setEvents(events);
      toast.error('Gagal mengubah urutan agenda.');
      return;
    }
    toast.success(direction === 'up' ? 'Agenda diprioritaskan.' : 'Agenda diturunkan.');
  };

  return (
    <AppLayout>
      <div className="space-y-6 py-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-600">Jadwal & Kalender Akademik</p>
            <h1 className="text-2xl font-700 text-foreground">Kelola Jadwal & Agenda</h1>
            <p className="text-sm text-muted-foreground max-w-2xl mt-2">
              Tambahkan jadwal mingguan untuk kelas dan ruang, lalu catat tanggal penting seperti UTS, UAS, libur, atau rapat guru.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setIsScheduleOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-card hover:bg-primary/90 transition-colors"
            >
              <Plus size={16} /> Tambah Jadwal
            </button>
            <button
              onClick={() => setIsEventOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <CalendarRange size={16} /> Tambah Agenda
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_0.9fr] gap-5">
          <div className="space-y-5">
            <section className="bg-card border border-border rounded-3xl p-5 shadow-card">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-700 text-foreground">Jadwal Mingguan</h2>
                  <p className="text-sm text-muted-foreground mt-1">Lihat jadwal setiap hari Senin hingga Jumat.</p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-2 text-sm text-primary">
                  <CalendarCheck size={16} /> Terbit</div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm border-separate border-spacing-0">
                  <thead>
                    <tr className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      <th className="rounded-tl-2xl bg-card px-4 py-3">Hari</th>
                      <th className="bg-card px-4 py-3">Jam</th>
                      <th className="bg-card px-4 py-3">Mata Pelajaran</th>
                      <th className="bg-card px-4 py-3">Kelas</th>
                      <th className="bg-card px-4 py-3">Ruang</th>
                      <th className="rounded-tr-2xl bg-card px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">Memuat jadwal...</td>
                      </tr>
                    ) : schedule.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">Belum ada jadwal.</td>
                      </tr>
                    ) : (
                      schedule.map((item) => (
                        <tr key={item.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                          <td className="px-4 py-3 font-medium text-foreground">{item.hari}</td>
                          <td className="px-4 py-3 text-muted-foreground">{item.jam}</td>
                          <td className="px-4 py-3 text-foreground">{item.mata_pelajaran}</td>
                          <td className="px-4 py-3 text-muted-foreground">{item.kelas}</td>
                          <td className="px-4 py-3 text-muted-foreground">{item.ruang}</td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleDeleteSchedule(item.id)}
                              className="inline-flex items-center gap-2 rounded-lg bg-negative/10 px-3 py-2 text-xs font-semibold text-negative hover:bg-negative/20 transition-colors"
                            >
                              <Trash2 size={14} /> Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {groupedSchedule.map((group) => (
                <div key={group.day} className="bg-card border border-border rounded-3xl p-4 shadow-card">
                  <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-foreground">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">{group.day.slice(0, 1)}</span>
                    {group.day}
                  </div>
                  {group.items.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Tidak ada jadwal hari ini.</p>
                  ) : (
                    <ul className="space-y-3">
                      {group.items.map((item) => (
                        <li key={item.id} className="rounded-2xl border border-border bg-background p-3">
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-sm font-semibold text-foreground">{item.jam}</span>
                            <span className="text-xs uppercase tracking-wider text-muted-foreground">{item.kelas}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{item.mata_pelajaran} • {item.ruang}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          </div>

          <aside className="space-y-5">
            <section className="bg-card border border-border rounded-3xl p-5 shadow-card">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-700 text-foreground">Kalender Akademik</h2>
                  <p className="text-sm text-muted-foreground mt-1">Tanggal penting dan agenda sekolah.</p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3 py-2 text-sm text-secondary">
                  <Sparkles size={16} /> Agenda
                </div>
              </div>

              <div className="space-y-3">
                {loading ? (
                  <div className="text-sm text-muted-foreground">Memuat agenda...</div>
                ) : events.length === 0 ? (
                  <div className="text-sm text-muted-foreground">Belum ada agenda.</div>
                ) : (
                  events.map((event, index) => (
                    <div
                      key={event.id}
                      className="rounded-3xl border border-border bg-background p-4 hover:border-primary transition-colors"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{event.judul}</p>
                          <p className="text-xs text-muted-foreground mt-1">{formatDate(event.tanggal)}</p>
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{event.tipe}</span>
                      </div>
                      {event.deskripsi && <p className="mt-3 text-sm text-muted-foreground">{event.deskripsi}</p>}
                      <div className="mt-4 flex items-center gap-4">
                        <button
                          onClick={() => handleEditEvent(event)}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:text-primary/90"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-negative hover:text-negative/90"
                        >
                          <Trash2 size={14} /> Hapus
                        </button>
                        <div className="ml-auto flex items-center gap-1">
                          <button
                            onClick={() => handleMoveEvent(index, 'up')}
                            disabled={index === 0}
                            title="Prioritaskan agenda"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-primary/10 hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-muted-foreground transition-colors"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            onClick={() => handleMoveEvent(index, 'down')}
                            disabled={index === events.length - 1}
                            title="Turunkan prioritas agenda"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-primary/10 hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-muted-foreground transition-colors"
                          >
                            <ArrowDown size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="bg-card border border-border rounded-3xl p-5 shadow-card">
              <div className="flex items-center gap-3 mb-4 text-sm font-semibold text-foreground">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Clock size={18} />
                </span>
                <div>
                  <p>Jam Pelajaran</p>
                  <p className="text-xs text-muted-foreground mt-1">Buat jadwal yang konsisten setiap minggu.</p>
                </div>
              </div>
              <ol className="space-y-3 text-sm text-muted-foreground">
                {['07:00 - 08:30', '08:40 - 10:10', '10:30 - 12:00', '13:00 - 14:30', '14:40 - 16:10'].map((slot) => (
                  <li key={slot} className="rounded-2xl bg-background px-4 py-3 border border-border">{slot}</li>
                ))}
              </ol>
            </section>
          </aside>
        </div>

        {(isScheduleOpen || isEventOpen) && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm p-4">
            <div className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-card-lg">
              <div className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between border-b border-border">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {isScheduleOpen
                      ? 'Tambah Jadwal'
                      : editingEventId
                        ? 'Edit Agenda Akademik'
                        : 'Tambah Agenda Akademik'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {isScheduleOpen
                      ? 'Isi form untuk menyimpan data baru.'
                      : editingEventId
                        ? 'Perbarui data agenda akademik.'
                        : 'Isi form untuk menyimpan data baru.'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsScheduleOpen(false);
                    setIsEventOpen(false);
                    setEditingEventId(null);
                  }}
                  className="text-sm font-semibold text-muted-foreground hover:text-foreground"
                >
                  Batal
                </button>
              </div>

              <div className="p-6">
                {isScheduleOpen ? (
                  <form className="grid gap-4" onSubmit={handleSaveSchedule}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2 text-sm text-foreground">
                        Hari
                        <select
                          value={formSchedule.day_of_week}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            setFormSchedule((prev) => ({
                              ...prev,
                              day_of_week: value,
                              hari: DAY_NAMES[value - 1],
                            }));
                          }}
                          className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        >
                          {DAY_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-2 text-sm text-foreground">
                        Jam
                        <input
                          type="text"
                          value={formSchedule.jam}
                          onChange={(e) => setFormSchedule((prev) => ({ ...prev, jam: e.target.value }))}
                          placeholder="Contoh: 07:00 - 08:30"
                          className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2 text-sm text-foreground">
                        Mata Pelajaran
                        <input
                          type="text"
                          value={formSchedule.mata_pelajaran}
                          onChange={(e) => setFormSchedule((prev) => ({ ...prev, mata_pelajaran: e.target.value }))}
                          placeholder="Kimia"
                          className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </label>

                      <label className="space-y-2 text-sm text-foreground">
                        Kelas
                        <input
                          type="text"
                          value={formSchedule.kelas}
                          onChange={(e) => setFormSchedule((prev) => ({ ...prev, kelas: e.target.value }))}
                          placeholder="X IPA 1"
                          className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </label>
                    </div>

                    <label className="space-y-2 text-sm text-foreground">
                      Ruang
                      <input
                        type="text"
                        value={formSchedule.ruang}
                        onChange={(e) => setFormSchedule((prev) => ({ ...prev, ruang: e.target.value }))}
                        placeholder="Lab 1"
                        className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </label>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      <Plus size={16} /> Simpan Jadwal
                    </button>
                  </form>
                ) : (
                  <form className="grid gap-4" onSubmit={editingEventId ? handleUpdateEvent : handleSaveEvent}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2 text-sm text-foreground">
                        Tanggal
                        <input
                          type="date"
                          value={formEvent.tanggal}
                          onChange={(e) => setFormEvent((prev) => ({ ...prev, tanggal: e.target.value }))}
                          className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </label>

                      <label className="space-y-2 text-sm text-foreground">
                        Tipe Agenda
                        <select
                          value={formEvent.tipe}
                          onChange={(e) => setFormEvent((prev) => ({ ...prev, tipe: e.target.value as AkademikEventInsert['tipe'] }))}
                          className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        >
                          {EVENT_TYPES.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="space-y-2 text-sm text-foreground">
                      Judul Agenda
                      <input
                        type="text"
                        value={formEvent.judul}
                        onChange={(e) => setFormEvent((prev) => ({ ...prev, judul: e.target.value }))}
                        placeholder="UTS Kimia Kelas X IPA 1"
                        className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </label>

                    <label className="space-y-2 text-sm text-foreground">
                      Deskripsi (opsional)
                      <textarea
                        value={formEvent.deskripsi}
                        onChange={(e) => setFormEvent((prev) => ({ ...prev, deskripsi: e.target.value }))}
                        rows={4}
                        placeholder="Tambahkan catatan singkat atau instruksi..."
                        className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                      />
                    </label>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      <Plus size={16} /> {editingEventId ? 'Perbarui Agenda' : 'Simpan Agenda'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
