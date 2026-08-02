'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

import {
  LayoutDashboard,
  ClipboardList,
  BookOpen,
  FileCheck2,
  NotebookPen,
  FlaskConical,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Settings,
  User,
  BarChart2,
  LineChart,
  BookOpenCheck,
  CalendarCheck,
} from 'lucide-react';
import SidebarUiControls from './SidebarUiControls';

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

const navItems: NavItem[] = [
  {
    id: 'nav-dashboard',
    label: 'Dashboard',
    href: '/',
    icon: <LayoutDashboard size={20} />,
  },
  {
    id: 'nav-presensi',
    label: 'Daftar Hadir',
    href: '/daftar-hadir-presensi',
    icon: <ClipboardList size={20} />,
    badge: 2,
  },
  {
    id: 'nav-legger',
    label: 'Daftar Nilai',
    href: '/daftar-nilai-legger',
    icon: <BookOpen size={20} />,
  },
  {
    id: 'nav-jadwal',
    label: 'Jadwal Pelajaran',
    href: '/jadwal-pelajaran',
    icon: <CalendarCheck size={20} />,
  },
  {
    id: 'nav-tugas',
    label: 'Daftar Tugas',
    href: '/daftar-tugas',
    icon: <FileCheck2 size={20} />,
    badge: 7,
  },
  {
    id: 'nav-jurnal',
    label: 'Catatan Guru',
    href: '/catatan-guru',
    icon: <NotebookPen size={20} />,
  },
  {
    id: 'nav-jurnal-mengajar',
    label: 'Jurnal Mengajar',
    href: '/jurnal-mengajar',
    icon: <BookOpenCheck size={20} />,
  },
  {
    id: 'nav-progres',
    label: 'Progres Siswa',
    href: '/progres-siswa',
    icon: <BarChart2 size={20} />,
  },
  {
    id: 'nav-laporan',
    label: 'Laporan KPI',
    href: '/laporan-kpi',
    icon: <LineChart size={20} />,
  },
  {
    id: 'nav-lab-virtual',
    label: 'Lab Virtual',
    href: '/lab-virtual',
    icon: <FlaskConical size={20} />,
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      // ignore
    } finally {
      router.replace('/login');
    }
  };

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Guru';
  const displayRole =
    user?.user_metadata?.mata_pelajaran
      ? `Guru ${user.user_metadata.mata_pelajaran}`
      : 'Guru';

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-card border-r border-border shadow-sidebar flex flex-col z-30 sidebar-transition ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center h-16 border-b border-border px-3 flex-shrink-0 ${
          collapsed ? 'justify-center' : 'gap-3'
        }`}
      >
        <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-lg bg-primary/10">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 3H15M9 3V10L4.5 18C4.18 18.55 4.5 19.25 5.12 19.25H18.88C19.5 19.25 19.82 18.55 19.5 18L15 10V3M9 3H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-primary"/>
            <circle cx="9" cy="15" r="1" fill="currentColor" className="text-accent"/>
            <circle cx="14" cy="17" r="1" fill="currentColor" className="text-primary"/>
            <circle cx="11.5" cy="13.5" r="0.75" fill="currentColor" className="text-primary/60"/>
          </svg>
        </div>
        {!collapsed && (
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm text-foreground leading-tight truncate">
              Kelas Pak Hafiz
            </span>
            <span className="text-xs text-muted-foreground leading-tight">
              Kimia SMA
            </span>
          </div>
        )}
      </div>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 bg-card border border-border rounded-full p-0.5 shadow-card z-40 hover:bg-muted transition-colors btn-active"
        aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
      >
        {collapsed ? (
          <ChevronRight size={14} className="text-muted-foreground" />
        ) : (
          <ChevronLeft size={14} className="text-muted-foreground" />
        )}
      </button>

      {/* Nav section */}
      {!collapsed && (
        <p className="px-4 pt-4 pb-1 text-[10px] font-600 uppercase tracking-widest text-muted-foreground">
          Menu Utama
        </p>
      )}

      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.id}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`group flex items-center rounded-lg px-2 py-2.5 text-sm font-medium transition-all duration-150 relative ${
                collapsed ? 'justify-center' : 'gap-3'
              } ${
                active
                  ? 'bg-primary/10 text-primary' :'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <span className={`flex-shrink-0 ${active ? 'text-primary' : ''}`}>
                {item.icon}
              </span>
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-700 px-1.5 py-0.5 rounded-full leading-none ${
                        active
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              {collapsed && item.badge !== undefined && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-negative rounded-full" />
              )}
              {collapsed && (
                <span className="absolute left-full ml-3 px-2 py-1 bg-foreground text-background text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-card-lg">
                  {item.label}
                  {item.badge !== undefined && ` (${item.badge})`}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-border p-2 space-y-0.5">
        <SidebarUiControls />
        {!collapsed && (
          <p className="px-2 pt-1 pb-1 text-[10px] font-600 uppercase tracking-widest text-muted-foreground">
            Akun
          </p>
        )}
        <Link
          href="/pengaturan"
          title={collapsed ? 'Pengaturan' : undefined}
          className={`group flex items-center rounded-lg px-2 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors ${
            collapsed ? 'justify-center' : 'gap-3'
          }`}
        >
          <Settings size={18} />
          {!collapsed && <span>Pengaturan</span>}
          {collapsed && (
            <span className="absolute left-full ml-3 px-2 py-1 bg-foreground text-background text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-card-lg">
              Pengaturan
            </span>
          )}
        </Link>

        {/* User info */}
        <div
          className={`flex items-center rounded-lg px-2 py-2 gap-3 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <User size={14} className="text-primary" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-600 text-foreground truncate">
                {displayName}
              </span>
              <span className="text-[10px] text-muted-foreground truncate">
                {displayRole}
              </span>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-negative transition-colors btn-active"
              title="Keluar"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}