'use client';

import React, { useEffect, useState } from 'react';
import {
  ClipboardCheck, BookOpen, FileCheck2, NotebookPen,
} from 'lucide-react';
import { dashboardService, RecentActivity } from '@/lib/services/dashboardService';

const iconMap: Record<RecentActivity['type'], React.ReactNode> = {
  presensi: <ClipboardCheck size={15} />,
  nilai: <BookOpen size={15} />,
  tugas: <FileCheck2 size={15} />,
  catatan: <NotebookPen size={15} />,
};

const iconBgMap: Record<RecentActivity['type'], string> = {
  presensi: 'bg-[var(--positive-bg)] text-[var(--positive)]',
  nilai: 'bg-[var(--info-bg)] text-[var(--info)]',
  tugas: 'bg-[var(--warning-bg)] text-[var(--warning)]',
  catatan: 'bg-primary/10 text-primary',
};

export default function ActivityFeed() {
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.getRecentActivities().then((data) => {
      setActivities(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-600 text-foreground">Aktivitas Terkini</h3>
        <button className="text-xs text-primary hover:underline">Lihat semua</button>
      </div>
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-muted animate-pulse flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-muted rounded animate-pulse w-3/4" />
                <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-8 text-sm text-muted-foreground">
          Belum ada aktivitas terkini
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((item) => (
            <div key={item.id} className="flex items-start gap-3 group">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${iconBgMap[item.type]}`}>
                {iconMap[item.type]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground leading-snug">{item.text}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.sub}</p>
              </div>
              <span className="text-[10px] text-muted-foreground whitespace-nowrap mt-0.5">{item.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}