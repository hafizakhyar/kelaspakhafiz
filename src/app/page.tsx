'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import DashboardKPIGrid from './components/DashboardKPIGrid';
import AttendanceChart from './components/AttendanceChart';
import GradeBarChart from './components/GradeBarChart';
import ActivityFeed from './components/ActivityFeed';
import SubmissionWidget from './components/SubmissionWidget';
import PinnedCards from './components/PinnedCards';
import RecentMaterials from './components/RecentMaterials';
import { CalendarDays, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  return (
    <AppLayout>
      <DashboardContent />
    </AppLayout>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [dateLabel, setDateLabel] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const d = new Date();
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    setDateLabel(`${days?.[d?.getDay()]}, ${d?.getDate()} ${months?.[d?.getMonth()]} ${d?.getFullYear()}`);

    const h = d?.getHours();
    if (h < 11) setGreeting('Selamat pagi');
    else if (h < 15) setGreeting('Selamat siang');
    else if (h < 18) setGreeting('Selamat sore');
    else setGreeting('Selamat malam');
  }, []);

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')?.[0] || 'Guru';

  const getGreeting = () => greeting;

  return (
    <div className="space-y-6 fade-in chemistry-bg relative">
      {/* Chemistry decorative background elements */}
      <div className="pointer-events-none fixed top-20 right-8 opacity-30 hidden xl:block" aria-hidden="true">
        <div className="relative w-32 h-32">
          <div className="atom-ring absolute inset-0" />
          <div className="atom-ring absolute inset-4" style={{ animationDirection: 'reverse', animationDuration: '14s' }} />
          <div className="molecule-dot absolute top-1/2 left-1/2 w-4 h-4 -translate-x-1/2 -translate-y-1/2" />
          <div className="molecule-dot absolute top-2 left-1/2 w-2 h-2 -translate-x-1/2" />
          <div className="molecule-dot absolute bottom-2 left-1/2 w-2 h-2 -translate-x-1/2" />
        </div>
      </div>

      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-500 mb-1">
            {dateLabel}
          </p>
          <h2 className="text-2xl font-700 text-foreground">
            {getGreeting()}, {displayName} 👋
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Pantau kehadiran, nilai, dan tugas kelas Anda hari ini.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-card border border-border rounded-lg px-3 py-2">
            <CalendarDays size={13} />
            <span>Semester Ganjil 2026/2027</span>
          </div>
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground bg-card border border-border rounded-lg px-3 py-2 hover:bg-muted transition-colors btn-active"
          >
            <RefreshCw size={13} />
            <span>Perbarui</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <DashboardKPIGrid key={`kpi-${refreshKey}`} />

      {/* Pinned Cards */}
      <PinnedCards key={`pinned-${refreshKey}`} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AttendanceChart key={`att-${refreshKey}`} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GradeBarChart key={`grade-${refreshKey}`} />
          <RecentMaterials key={`mat-${refreshKey}`} />
        </div>
      </div>

      {/* Submission Widget */}
      <SubmissionWidget key={`sub-${refreshKey}`} />

      {/* Activity + Schedule row */}
      <div className="grid grid-cols-1 gap-4">
        <ActivityFeed key={`act-${refreshKey}`} />
      </div>

      {/* Quick actions */}
      <div className="bg-card border border-border rounded-xl p-5 shadow-card">
        <h3 className="text-sm font-600 text-foreground mb-3">Aksi Cepat</h3>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Isi Presensi Hari Ini', href: '/daftar-hadir-presensi', color: 'bg-primary text-primary-foreground' },
            { label: 'Input Nilai Siswa', href: '/daftar-nilai-legger', color: 'bg-[var(--positive)] text-white' },
            { label: 'Tambah Tugas Baru', href: '/daftar-tugas', color: 'bg-[var(--warning)] text-white' },
            { label: 'Tulis Jurnal KBM', href: '/catatan-guru', color: 'bg-muted text-foreground' },
            { label: 'Jadwal Pelajaran', href: '/jadwal-pelajaran', color: 'bg-[var(--secondary)] text-white' },
          ]?.map((action) => (
            <a
              key={`qa-${action?.label}`}
              href={action?.href}
              className={`${action?.color} px-4 py-2 rounded-lg text-sm font-500 hover:opacity-90 transition-opacity btn-active`}
            >
              {action?.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}