'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ClipboardList, Clock, AlertTriangle, ChevronRight, Pin, RefreshCw } from 'lucide-react';
import Link from 'next/link';

interface TugasItem {
  id: string;
  judul: string;
  kelas: string;
  deadline: string;
  status: string;
  mata_pelajaran: string;
  created_at: string;
}

interface PinnedData {
  recentAssignments: TugasItem[];
  pendingReviews: TugasItem[];
  overdueSubmissions: TugasItem[];
}

function isOverdue(deadline: string, status: string): boolean {
  if (status === 'Sudah Dinilai') return false;
  return new Date(deadline) < new Date();
}

function formatDeadline(deadline: string): string {
  const d = new Date(deadline);
  const months = ['Jan', 'Feb', 'Mar', 'apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

function formatCreatedAt(created_at: string): string {
  const d = new Date(created_at);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) return 'Hari ini';
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return formatDeadline(created_at);
}

function daysOverdue(deadline: string): number {
  const d = new Date(deadline);
  const now = new Date();
  return Math.floor((now.getTime() - d.getTime()) / 86400000);
}

interface PinnedCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  count: number;
  countColor: string;
  countBg: string;
  items: TugasItem[];
  loading: boolean;
  emptyText: string;
  renderItem: (item: TugasItem) => React.ReactNode;
  href: string;
}

function PinnedCard({
  title,
  subtitle,
  icon,
  iconBg,
  iconColor,
  count,
  countColor,
  countBg,
  items,
  loading,
  emptyText,
  renderItem,
  href,
}: PinnedCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl shadow-card flex flex-col overflow-hidden">
      {/* Card Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg}`}>
              <span className={iconColor}>{icon}</span>
            </div>
            <div>
              <h4 className="text-sm font-700 text-foreground leading-tight">{title}</h4>
              <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>
            </div>
          </div>
          <span className={`text-xs font-700 px-2 py-0.5 rounded-full ${countBg} ${countColor} tabular-nums`}>
            {loading ? '…' : count}
          </span>
        </div>
      </div>

      {/* Items list */}
      <div className="flex-1 divide-y divide-border">
        {loading ? (
          <div className="px-4 py-3 space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-5 text-center">
            <p className="text-xs text-muted-foreground">{emptyText}</p>
          </div>
        ) : (
          items.slice(0, 4).map((item) => (
            <div key={item.id} className="px-4 py-2.5">
              {renderItem(item)}
            </div>
          ))
        )}
      </div>

      {/* Footer link */}
      <Link
        href={href}
        className="flex items-center justify-between px-4 py-2.5 border-t border-border text-xs text-primary font-500 hover:bg-primary/5 transition-colors"
      >
        <span>Lihat semua</span>
        <ChevronRight size={13} />
      </Link>
    </div>
  );
}

export default function PinnedCards() {
  const [data, setData] = useState<PinnedData>({
    recentAssignments: [],
    pendingReviews: [],
    overdueSubmissions: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    const { data: allTugas } = await supabase
      .from('daftar_tugas')
      .select('id, judul, kelas, deadline, status, mata_pelajaran, created_at')
      .order('created_at', { ascending: false })
      .limit(50);

    if (allTugas) {
      const recentAssignments = [...allTugas]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 4);

      const pendingReviews = allTugas.filter((t) => t.status === 'Perlu Diperiksa').slice(0, 4);

      const overdueSubmissions = allTugas
        .filter((t) => isOverdue(t.deadline, t.status))
        .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
        .slice(0, 4);

      setData({ recentAssignments, pendingReviews, overdueSubmissions });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Pin size={14} className="text-primary" />
          <h3 className="text-sm font-700 text-foreground">Ringkasan Tugas</h3>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
        >
          <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
          <span>Perbarui</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Tugas Terbaru Dibuat */}
        <PinnedCard
          title="Tugas Terbaru"
          subtitle="Baru saja dibuat"
          icon={<ClipboardList size={16} />}
          iconBg="bg-primary/10"
          iconColor="text-primary"
          count={data.recentAssignments.length}
          countBg="bg-primary/10"
          countColor="text-primary"
          items={data.recentAssignments}
          loading={loading}
          emptyText="Belum ada tugas yang dibuat"
          href="/daftar-tugas"
          renderItem={(item) => (
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-600 text-foreground truncate">{item.judul}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {item.kelas} · Tenggat {formatDeadline(item.deadline)}
                </p>
              </div>
              <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0 mt-0.5">
                {formatCreatedAt(item.created_at)}
              </span>
            </div>
          )}
        />

        {/* Card 2: Perlu Ditinjau (Pending Grade Reviews) */}
        <PinnedCard
          title="Perlu Ditinjau"
          subtitle="Menunggu penilaian"
          icon={<Clock size={16} />}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
          count={data.pendingReviews.length}
          countBg="bg-amber-100"
          countColor="text-amber-700"
          items={data.pendingReviews}
          loading={loading}
          emptyText="Tidak ada tugas yang perlu ditinjau"
          href="/daftar-tugas"
          renderItem={(item) => (
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-600 text-foreground truncate">{item.judul}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{item.kelas}</p>
              </div>
              <span className="text-[10px] font-600 text-amber-600 whitespace-nowrap flex-shrink-0 mt-0.5 bg-amber-50 px-1.5 py-0.5 rounded-full">
                Tenggat {formatDeadline(item.deadline)}
              </span>
            </div>
          )}
        />

        {/* Card 3: Terlambat Dikumpulkan (Overdue Submissions) */}
        <PinnedCard
          title="Terlambat"
          subtitle="Melewati batas waktu"
          icon={<AlertTriangle size={16} />}
          iconBg="bg-red-100"
          iconColor="text-red-600"
          count={data.overdueSubmissions.length}
          countBg="bg-red-100"
          countColor="text-red-700"
          items={data.overdueSubmissions}
          loading={loading}
          emptyText="Tidak ada tugas yang terlambat"
          href="/daftar-tugas"
          renderItem={(item) => (
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-600 text-foreground truncate">{item.judul}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{item.kelas}</p>
              </div>
              <span className="text-[10px] font-700 text-red-600 whitespace-nowrap flex-shrink-0 mt-0.5 bg-red-50 px-1.5 py-0.5 rounded-full">
                {daysOverdue(item.deadline)}h lalu
              </span>
            </div>
          )}
        />
      </div>
    </div>
  );
}
