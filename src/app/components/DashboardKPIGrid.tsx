'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  School,
  FileCheck2,
  CalendarClock,
  TrendingUp,
  AlertTriangle,
  Beaker,
  CalendarCheck,
} from 'lucide-react';
import { dashboardService, DashboardStats } from '@/lib/services/dashboardService';
import { jadwalService } from '@/lib/services/jadwalService';

interface KPICardProps {
  id: string;
  title: string;
  value?: string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: { value: string; positive: boolean };
  alert?: boolean;
  accent?: boolean;
  colSpan?: string;
  quote?: { text: string; author: string };
  href?: string;
}

function KPICard({ title, value, subtitle, icon, trend, alert, accent, colSpan, quote, href }: KPICardProps) {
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

  const isQuoteCard = Boolean(quote);

  const cardContent = (
    <div className={`${colSpan ?? ''} ${cardClass} card-radius card-padding shadow-card card-hover flex flex-col gap-4 ${href ? 'cursor-pointer hover:-translate-y-0.5 transition-transform' : ''}`}>
      <div className="flex items-start justify-between">
        <div className={`kpi-icon-size rounded-lg flex items-center justify-center flex-shrink-0 ${iconClass}`}>
          {icon}
        </div>
        {alert && (
          <span className="text-[10px] font-700 px-2 py-0.5 rounded-full bg-negative/15 text-negative uppercase tracking-wide">
            Perhatian
          </span>
        )}
      </div>
      <div>
        <p className="kpi-title font-500 text-muted-foreground uppercase tracking-wider mb-1">{title}</p>
        {!isQuoteCard && <p className={`kpi-value font-800 font-tabular ${valueClass}`}>{value}</p>}
      </div>
      <div>
        {isQuoteCard ? (
          <div className="space-y-3">
            <p className="text-base sm:text-lg font-semibold text-foreground leading-relaxed">“{quote?.text}”</p>
            <p className="text-sm text-muted-foreground">— {quote?.author}</p>
          </div>
        ) : (
          <>
            <p className="kpi-subtitle text-muted-foreground leading-snug">{subtitle}</p>
            {trend && (
              <p className={`text-xs font-500 mt-1 ${trend.positive ? 'text-[var(--positive)]' : 'text-negative'}`}>
                {trend.positive ? '▲' : '▼'} {trend.value}
              </p>
            )}
            {href && (
              <p className="mt-4 text-xs font-semibold text-primary">Lihat Jadwal →</p>
            )}
          </>
        )}
      </div>
    </div>
  );

  return href ? (
    <Link href={href} aria-label={title}>
      {cardContent}
    </Link>
  ) : (
    cardContent
  );
}

const chemistryQuotes = [
  {
    text: 'In science one tries to tell people, in such a way as to be understood by everyone, something that no one ever knew before.',
    author: 'Paul Dirac',
  },
  {
    text: 'Nothing in life is to be feared. It is only to be understood.',
    author: 'Marie Curie',
  },
  {
    text: 'The death of one man is a tragedy. The death of millions is a statistic.',
    author: 'Joseph Stalin',
  },
  {
    text: 'Chemistry is necessarily an experimental science: its conclusions are drawn from data, and its principles supported by evidence from facts.',
    author: 'Michael Faraday',
  },
  {
    text: 'The most abundant elements in the earth are the same as those in the stars.',
    author: 'Antoine Lavoisier',
  },
  {
    text: 'Every particle of matter in the universe attracts every other particle with a force varying directly as the product of the masses and inversely as the square of the distance.',
    author: 'Isaac Newton',
  },
  {
    text: 'The best way to learn about chemistry is to do it.',
    author: 'Alfred Nobel',
  },
  {
    text: 'Nature uses only the longest threads to weave her patterns, so that each small piece of her fabric reveals the organization of the entire tapestry.',
    author: 'Richard Feynman',
  },
];

export default function DashboardKPIGrid() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [scheduleSummary, setScheduleSummary] = useState({ count: 0, next: 'Memuat jadwal...' });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [dashboardData, scheduleData] = await Promise.all([
        dashboardService.getDashboardStats(),
        jadwalService.getWeeklySchedule(),
      ]);

      setStats(dashboardData);

      const count = scheduleData.length;
      const today = new Date();
      const dayOfWeek = today.getDay();
      const currentDay = dayOfWeek === 0 ? 7 : dayOfWeek;
      const ordered = [...scheduleData].sort((a, b) => a.day_of_week - b.day_of_week || a.jam.localeCompare(b.jam));
      const nextItem = ordered.find((item) => item.day_of_week >= currentDay) || ordered[0];
      const nextText = nextItem
        ? `${nextItem.hari}, ${nextItem.jam} • ${nextItem.mata_pelajaran}`
        : 'Belum ada jadwal';

      setScheduleSummary({ count, next: nextText });
      setIsLoading(false);
    };

    load();
  }, []);

  const kelasSubtitle = stats?.kelasList?.length
    ? stats.kelasList.join(' · ')
    : 'Memuat data kelas...';

  const kehadiranSubtitle = stats
    ? `${stats.kehadiranHariIni.hadir} hadir · ${stats.kehadiranHariIni.izin} izin · ${stats.kehadiranHariIni.sakit} sakit · ${stats.kehadiranHariIni.alpa} alpa`
    : 'Memuat...';

  const today = new Date();
  const quoteIndex =
    Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000) % chemistryQuotes.length;
  const dailyQuote = chemistryQuotes[quoteIndex];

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
      id: 'kpi-jadwal-preview',
      title: 'Jadwal Pelajaran',
      value: isLoading ? '...' : String(scheduleSummary.count),
      subtitle: scheduleSummary.next,
      icon: <CalendarCheck size={22} />,
      accent: true,
      href: '/jadwal-pelajaran',
      colSpan: 'md:col-span-2 xl:col-span-2',
    },
    {
      id: 'kpi-chemistry-quote',
      title: 'Quote Kimia Hari Ini',
      icon: <Beaker size={22} />,
      quote: dailyQuote,
      accent: true,
      colSpan: 'md:col-span-2 xl:col-span-2',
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