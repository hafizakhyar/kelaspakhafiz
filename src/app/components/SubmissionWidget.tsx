'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Filter,
  RefreshCw,
  ChevronDown,
  CheckSquare,
  Square,
  Eye,
  Trash2,
  CheckCheck,
  X,
  BookOpen,
} from 'lucide-react';
import Link from 'next/link';

interface TugasItem {
  id: string;
  judul: string;
  kelas: string;
  deadline: string;
  status: string;
  mata_pelajaran?: string;
  deskripsi?: string;
}

type FilterType = 'semua' | 'tertunda' | 'terlambat' | 'selesai';

const STATUS_MAP: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  'Perlu Diperiksa': {
    label: 'Perlu Diperiksa',
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
    icon: <Clock size={11} />,
  },
  'Sudah Dinilai': {
    label: 'Sudah Dinilai',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50 border-emerald-200',
    icon: <CheckCircle2 size={11} />,
  },
  'Belum Dikumpulkan': {
    label: 'Belum Dikumpulkan',
    color: 'text-red-600',
    bg: 'bg-red-50 border-red-200',
    icon: <AlertTriangle size={11} />,
  },
  'Terlambat': {
    label: 'Terlambat',
    color: 'text-red-700',
    bg: 'bg-red-100 border-red-300',
    icon: <AlertTriangle size={11} />,
  },
};

function isOverdue(deadline: string, status: string): boolean {
  if (status === 'Sudah Dinilai') return false;
  const d = new Date(deadline);
  const now = new Date();
  return d < now;
}

function getDeadlineLabel(deadline: string): { label: string; urgent: boolean } {
  const d = new Date(deadline);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / 86400000);
  if (diffDays < 0) return { label: `${Math.abs(diffDays)} hari lalu`, urgent: true };
  if (diffDays === 0) return { label: 'Hari ini', urgent: true };
  if (diffDays === 1) return { label: 'Besok', urgent: true };
  if (diffDays <= 3) return { label: `${diffDays} hari lagi`, urgent: true };
  return { label: `${diffDays} hari lagi`, urgent: false };
}

export default function SubmissionWidget() {
  const [tasks, setTasks] = useState<TugasItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('semua');
  const [kelasFilter, setKelasFilter] = useState<string>('semua');
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showKelasDropdown, setShowKelasDropdown] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from('daftar_tugas')
      .select('id, judul, kelas, deadline, status, mata_pelajaran, deskripsi')
      .order('deadline', { ascending: true });

    if (data) {
      setTasks(data);
      const kls = Array.from(new Set(data.map((t: TugasItem) => t.kelas))).sort() as string[];
      setKelasList(kls);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter((t) => {
    const overdue = isOverdue(t.deadline, t.status);
    const matchKelas = kelasFilter === 'semua' || t.kelas === kelasFilter;
    if (!matchKelas) return false;
    if (filter === 'tertunda') return t.status === 'Perlu Diperiksa' && !overdue;
    if (filter === 'terlambat') return overdue || t.status === 'Terlambat';
    if (filter === 'selesai') return t.status === 'Sudah Dinilai';
    return true;
  });

  const counts = {
    tertunda: tasks.filter((t) => t.status === 'Perlu Diperiksa' && !isOverdue(t.deadline, t.status)).length,
    terlambat: tasks.filter((t) => isOverdue(t.deadline, t.status) || t.status === 'Terlambat').length,
    selesai: tasks.filter((t) => t.status === 'Sudah Dinilai').length,
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === filteredTasks.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filteredTasks.map((t) => t.id)));
    }
  };

  const handleBulkMarkDone = async () => {
    if (selected.size === 0) return;
    setActionLoading(true);
    const supabase = createClient();
    await supabase
      .from('daftar_tugas')
      .update({ status: 'Sudah Dinilai' })
      .in('id', Array.from(selected));
    setSelected(new Set());
    await fetchTasks();
    setActionLoading(false);
  };

  const handleBulkDelete = async () => {
    if (selected.size === 0) return;
    setActionLoading(true);
    const supabase = createClient();
    await supabase.from('daftar_tugas').delete().in('id', Array.from(selected));
    setSelected(new Set());
    await fetchTasks();
    setActionLoading(false);
  };

  const filterTabs: { key: FilterType; label: string; count?: number; color?: string }[] = [
    { key: 'semua', label: 'Semua', count: tasks.length },
    { key: 'tertunda', label: 'Tertunda', count: counts.tertunda, color: 'text-amber-600' },
    { key: 'terlambat', label: 'Terlambat', count: counts.terlambat, color: 'text-red-600' },
    { key: 'selesai', label: 'Selesai', count: counts.selesai, color: 'text-emerald-600' },
  ];

  return (
    <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-border">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <ClipboardList size={16} className="text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-700 text-foreground">Status Pengumpulan Tugas</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Pantau & kelola tugas seluruh kelas</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Kelas filter dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowKelasDropdown((v) => !v)}
                className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted border border-border rounded-lg px-2.5 py-1.5 hover:bg-muted/80 transition-colors"
              >
                <Filter size={12} />
                <span>{kelasFilter === 'semua' ? 'Semua Kelas' : kelasFilter}</span>
                <ChevronDown size={11} />
              </button>
              {showKelasDropdown && (
                <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-xl shadow-card-lg z-20 min-w-[140px] py-1">
                  {['semua', ...kelasList].map((k) => (
                    <button
                      key={k}
                      onClick={() => { setKelasFilter(k); setShowKelasDropdown(false); }}
                      className={`w-full text-left px-3 py-1.5 text-xs hover:bg-muted transition-colors ${kelasFilter === k ? 'text-primary font-600' : 'text-foreground'}`}
                    >
                      {k === 'semua' ? 'Semua Kelas' : k}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={fetchTasks}
              disabled={loading}
              className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
              title="Perbarui"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Summary KPI row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock size={12} className="text-amber-600" />
              <span className="text-[10px] font-600 text-amber-700 uppercase tracking-wide">Tertunda</span>
            </div>
            <p className="text-2xl font-800 text-amber-700 tabular-nums">{counts.tertunda}</p>
            <p className="text-[10px] text-amber-600 mt-0.5">perlu diperiksa</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <AlertTriangle size={12} className="text-red-600" />
              <span className="text-[10px] font-600 text-red-700 uppercase tracking-wide">Terlambat</span>
            </div>
            <p className="text-2xl font-800 text-red-700 tabular-nums">{counts.terlambat}</p>
            <p className="text-[10px] text-red-600 mt-0.5">melewati deadline</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <CheckCircle2 size={12} className="text-emerald-600" />
              <span className="text-[10px] font-600 text-emerald-700 uppercase tracking-wide">Selesai</span>
            </div>
            <p className="text-2xl font-800 text-emerald-700 tabular-nums">{counts.selesai}</p>
            <p className="text-[10px] text-emerald-600 mt-0.5">sudah dinilai</p>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 px-5 py-3 border-b border-border bg-muted/30">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setFilter(tab.key); setSelected(new Set()); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 transition-all ${
              filter === tab.key
                ? 'bg-card text-foreground shadow-sm border border-border'
                : 'text-muted-foreground hover:text-foreground hover:bg-card/60'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className={`text-[10px] font-700 px-1.5 py-0.5 rounded-full ${
                filter === tab.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center justify-between px-5 py-2.5 bg-primary/5 border-b border-primary/20">
          <div className="flex items-center gap-2">
            <button onClick={() => setSelected(new Set())} className="p-1 rounded hover:bg-primary/10 transition-colors">
              <X size={13} className="text-primary" />
            </button>
            <span className="text-xs font-600 text-primary">{selected.size} dipilih</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBulkMarkDone}
              disabled={actionLoading}
              className="flex items-center gap-1.5 text-xs font-600 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-50"
            >
              <CheckCheck size={13} />
              Tandai Selesai
            </button>
            <button
              onClick={handleBulkDelete}
              disabled={actionLoading}
              className="flex items-center gap-1.5 text-xs font-600 text-red-700 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
            >
              <Trash2 size={13} />
              Hapus
            </button>
          </div>
        </div>
      )}

      {/* Task list */}
      <div className="divide-y divide-border">
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-muted/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="py-12 flex flex-col items-center gap-2 text-muted-foreground">
            <BookOpen size={32} className="opacity-30" />
            <p className="text-sm">Tidak ada tugas ditemukan</p>
            <p className="text-xs opacity-70">Coba ubah filter atau kelas</p>
          </div>
        ) : (
          <>
            {/* Select all row */}
            <div className="flex items-center gap-3 px-5 py-2 bg-muted/20">
              <button onClick={toggleSelectAll} className="text-muted-foreground hover:text-primary transition-colors">
                {selected.size === filteredTasks.length && filteredTasks.length > 0
                  ? <CheckSquare size={15} className="text-primary" />
                  : <Square size={15} />}
              </button>
              <span className="text-[10px] font-600 text-muted-foreground uppercase tracking-wider">
                {filteredTasks.length} tugas
              </span>
            </div>

            {filteredTasks.map((task) => {
              const overdue = isOverdue(task.deadline, task.status);
              const deadlineInfo = getDeadlineLabel(task.deadline);
              const statusInfo = overdue && task.status !== 'Sudah Dinilai'
                ? STATUS_MAP['Terlambat']
                : STATUS_MAP[task.status] || STATUS_MAP['Perlu Diperiksa'];
              const isSelected = selected.has(task.id);

              return (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors ${isSelected ? 'bg-primary/5' : ''}`}
                >
                  <button
                    onClick={() => toggleSelect(task.id)}
                    className="text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                  >
                    {isSelected
                      ? <CheckSquare size={15} className="text-primary" />
                      : <Square size={15} />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-600 text-foreground truncate">{task.judul}</span>
                      <span className={`flex items-center gap-1 text-[10px] font-600 px-1.5 py-0.5 rounded-md border flex-shrink-0 ${statusInfo.bg} ${statusInfo.color}`}>
                        {statusInfo.icon}
                        {statusInfo.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                      <span className="font-500 bg-muted px-1.5 py-0.5 rounded-md">{task.kelas}</span>
                      <span className={`font-500 ${deadlineInfo.urgent ? 'text-red-500' : ''}`}>
                        ⏱ {deadlineInfo.label}
                      </span>
                      {task.mata_pelajaran && (
                        <span className="truncate">{task.mata_pelajaran}</span>
                      )}
                    </div>
                  </div>

                  <Link
                    href="/daftar-tugas"
                    className="flex-shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                    title="Lihat detail"
                  >
                    <Eye size={14} />
                  </Link>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-border bg-muted/20 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {filteredTasks.length} dari {tasks.length} tugas ditampilkan
        </span>
        <Link
          href="/daftar-tugas"
          className="text-xs font-600 text-primary hover:underline"
        >
          Kelola semua tugas →
        </Link>
      </div>
    </div>
  );
}
