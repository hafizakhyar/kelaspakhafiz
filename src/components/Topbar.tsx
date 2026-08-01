'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Search, Sun, Moon, Menu, X } from 'lucide-react';

import { usePathname } from 'next/navigation';

interface TopbarProps {
  sidebarCollapsed: boolean;
  onMobileMenuToggle: () => void;
  mobileMenuOpen: boolean;
}

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/daftar-hadir-presensi': 'Daftar Hadir (Presensi)',
  '/daftar-nilai-legger': 'Daftar Nilai (Legger)',
  '/daftar-tugas': 'Daftar Tugas',
  '/catatan-guru': 'Catatan Guru (Jurnal KBM)',
  '/kuis-lomba': 'Kuis & Lomba',
  '/pengaturan': 'Pengaturan Akun',
};

export default function Topbar({
  sidebarCollapsed,
  onMobileMenuToggle,
  mobileMenuOpen,
}: TopbarProps) {
  const pathname = usePathname();
  const [darkMode, setDarkMode] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('adminguru-theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      setDarkMode(true);
    }
  }, []);

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('adminguru-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('adminguru-theme', 'light');
    }
  };

  const title = pageTitles[pathname] ?? 'Kelas Pak Hafiz';

  const notifications = [
    { id: 'notif-1', text: '7 tugas menunggu pemeriksaan', time: '5 menit lalu', type: 'warning' },
    { id: 'notif-2', text: 'Kuis Kimia X IPA 1 besok pagi', time: '1 jam lalu', type: 'info' },
    { id: 'notif-3', text: 'Presensi XI IPA 2 belum diisi', time: '2 jam lalu', type: 'negative' },
  ];

  return (
    <header
      className="fixed top-0 right-0 h-16 bg-card border-b border-border flex items-center px-4 gap-4 z-20 transition-all duration-300"
      style={{
        left: 0,
      }}
    >
      {/* Mobile menu toggle */}
      <button
        onClick={onMobileMenuToggle}
        className="lg:hidden text-muted-foreground hover:text-foreground transition-colors btn-active"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Page title */}
      <div
        className="hidden lg:block transition-all duration-300"
        style={{
          marginLeft: sidebarCollapsed ? '64px' : '240px',
        }}
      >
        <h1 className="text-lg font-700 text-foreground">{title}</h1>
      </div>

      <div className="lg:hidden flex items-center gap-2">
        <span className="font-700 text-base text-foreground">{title}</span>
      </div>

      <div className="flex-1" />

      {/* Search */}
      <div className="hidden md:flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5 w-56">
        <Search size={15} className="text-muted-foreground flex-shrink-0" />
        <input
          type="text"
          placeholder="Cari siswa, kelas..."
          className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1 min-w-0"
        />
      </div>

      {/* Dark mode toggle */}
      <button
        onClick={toggleDark}
        className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors btn-active"
        aria-label={darkMode ? 'Mode terang' : 'Mode gelap'}
        title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
      >
        {darkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors btn-active relative"
          aria-label="Notifikasi"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-negative rounded-full" />
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-12 w-80 bg-card border border-border rounded-xl shadow-card-lg z-50 fade-in">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <span className="text-sm font-600 text-foreground">Notifikasi</span>
              <span className="text-xs text-muted-foreground">{notifications.length} baru</span>
            </div>
            <div className="divide-y divide-border">
              {notifications.map((n) => (
                <div key={n.id} className="px-4 py-3 hover:bg-muted/50 transition-colors">
                  <p className="text-sm text-foreground leading-snug">{n.text}</p>
                  <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                </div>
              ))}
            </div>
            <div className="px-4 py-2 border-t border-border">
              <button className="text-xs text-primary hover:underline w-full text-center">
                Lihat semua notifikasi
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}