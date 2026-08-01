'use client';

import React, { useEffect, useState } from 'react';
import {
  Users,
  School,
  FileCheck2,
  CalendarClock,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { dashboardService, DashboardStats } from '@/lib/services/dashboardService';

interface KPICardProps {
  id: string;
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  trend?: { value: string; positive: boolean };
  alert?: boolean;
  accent?: boolean;
  colSpan?: string;
}

function KPICard({ title, value, subtitle, icon, trend, alert, accent, colSpan }: KPICardProps) {
  let cardClass = 'bg-card border border-border';
  let iconClass = 'bg-primary/10 text-primary';
  let valueClass = 'text-foreground';

  if (alert) {
    cardClass = 'bg-[var(--negative-bg)] border border-negative/30';
    iconClass = 'bg-negative/15 text-negative';
    valueClass = 'text-negative';
  } else if (accent) {
    cardClass = 'bg-[var(--positive-bg)] border border-[var(--positive)]/30';
    iconClass = 'bg-[var(--positive)]/15 text-[var(--positive)]';
    valueClass = 'text-[var(--positive)]';
  }

  return (
    <div className={`${colSpan ?? ''} ${cardClass} rounded-xl p-5 shadow-card card-hover flex flex-col gap-3`}>
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${iconClass}`}>
          {icon}
        </div>
        {alert && (
          <span className="text-[10px] font-700 px-2 py-0.5 rounded-full bg-negative/15 text-negative uppercase tracking-wide">
            Perhatian
          </span>
        )}
      </div>
      <div>
        <p className="text-[11px] font-500 text-muted-foreground uppercase tracking-wider mb-1">{title}</p>
        <p className={`text-3xl font-800 font-tabular leading-none ${valueClass}`}>{value}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground leading-snug">{subtitle}</p>
        {trend && (
          <p className={`text-xs font-500 mt-1 ${trend.positive ? 'text-[var(--positive)]' : 'text-negative'}`}>
            {trend.positive ? '▲' : '▼'} {trend.value}
          </p>
        )}
      </div>
    </div>
  );
}

export default function DashboardKPIGrid() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dashboardService.getDashboardStats().then((data) => {
      setStats(data);
      setIsLoading(false);
    });
  }, []);

  const kelasSubtitle = stats?.kelasList?.length
    ? stats.kelasList.join(' · ')
    : 'Memuat data kelas...';

  const kehadiranSubtitle = stats
    ? `${stats.kehadiranHariIni.hadir} hadir · ${stats.kehadiranHariIni.izin} izin · ${stats.kehadiranHariIni.sakit} sakit · ${stats.kehadiranHariIni.alpa} alpa`
    : 'Memuat...';

  const kpiData: KPICardProps[] = [
    {
      id: 'kpi-siswa',
      title: 'Total Siswa Diampu',
      value: isLoading ? '...' : String(stats?.totalSiswa ?? 0),
      subtitle: `${stats?.kelasList?.length ?? 0} kelas aktif semester ini`,
      icon: <Users size={22} />,
      colSpan: 'md:col-span-2',
    },
    {
      id: 'kpi-kelas',
      title: 'Kelas Diampu',
      value: isLoading ? '...' : String(stats?.kelasList?.length ?? 0),
      subtitle: kelasSubtitle,
      icon: <School size={22} />,
    },
    {
      id: 'kpi-tugas',
      title: 'Tugas Perlu Diperiksa',
      value: isLoading ? '...' : String(stats?.tugasPerluDiperiksa ?? 0),
      subtitle: stats?.tugasPerluDiperiksa ? 'Segera periksa dan beri nilai' : 'Semua tugas sudah diperiksa',
      icon: <FileCheck2 size={22} />,
      alert: (stats?.tugasPerluDiperiksa ?? 0) > 0,
    },
    {
      id: 'kpi-kehadiran',
      title: 'Kehadiran Hari Ini',
      value: isLoading ? '...' : `${stats?.kehadiranHariIni?.persen ?? 0}%`,
      subtitle: kehadiranSubtitle,
      icon: <TrendingUp size={22} />,
      accent: (stats?.kehadiranHariIni?.persen ?? 0) >= 90,
    },
    {
      id: 'kpi-nilai',
      title: 'Rata-rata Nilai Kelas',
      value: isLoading ? '...' : stats?.rataRataNilai ? String(stats.rataRataNilai) : 'N/A',
      subtitle: `KKM 75 · ${stats?.kelasAtasKKM ?? 0} kelas di atas rata-rata`,
      icon: <AlertTriangle size={22} />,
      alert: stats ? stats.rataRataNilai > 0 && stats.rataRataNilai < 75 : false,
      accent: stats ? stats.rataRataNilai >= 75 : false,
    },
    {
      id: 'kpi-kuis',
      title: 'Kuis / Lomba Terdekat',
      value: '—',
      subtitle: 'Lihat jadwal di menu Kuis & Lomba',
      icon: <CalendarClock size={22} />,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
      {kpiData.map((card) => (
        <KPICard key={card.id} {...card} />
      ))}
    </div>
  );
}