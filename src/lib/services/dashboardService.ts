'use client';

import { createClient } from '@/lib/supabase/client';

export interface DashboardStats {
  totalSiswa: number;
  kelasList: string[];
  tugasPerluDiperiksa: number;
  kehadiranHariIni: { hadir: number; izin: number; sakit: number; alpa: number; persen: number };
  rataRataNilai: number;
  kelasAtasKKM: number;
}

export interface AttendanceTrend {
  hari: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
}

export interface GradePerKelas {
  kelas: string;
  rata: number;
}

export interface AttendancePerKelas {
  kelas: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  total: number;
  persenHadir: number;
}

export interface RecentActivity {
  id: string;
  type: 'presensi' | 'nilai' | 'tugas' | 'catatan';
  text: string;
  sub: string;
  time: string;
}

export const dashboardService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const supabase = createClient();

    // Total siswa & kelas
    const { data: siswaData } = await supabase.from('siswa').select('kelas');
    const totalSiswa = 162; // Total siswa SMA Islam Alam dan Sains Al-Jannah
    const EXCLUDED_KELAS = ['11 IPS', '12 IPS'];
    const kelasList = Array.from(new Set((siswaData || []).map((r: { kelas: string }) => r.kelas)))
      .filter((k) => !EXCLUDED_KELAS.includes(k as string))
      .sort() as string[];

    // Tugas perlu diperiksa
    const { count: tugasCount } = await supabase
      .from('daftar_tugas')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Perlu Diperiksa');

    // Kehadiran hari ini
    const today = new Date().toISOString().split('T')[0];
    const { data: presensiToday } = await supabase
      .from('presensi')
      .select('status')
      .eq('tanggal', today);

    const hadir = (presensiToday || []).filter((r: { status: string }) => r.status === 'H').length;
    const izin = (presensiToday || []).filter((r: { status: string }) => r.status === 'I').length;
    const sakit = (presensiToday || []).filter((r: { status: string }) => r.status === 'S').length;
    const alpa = (presensiToday || []).filter((r: { status: string }) => r.status === 'A').length;
    const totalHadir = hadir + izin + sakit + alpa;
    const persen = totalHadir > 0 ? Math.round((hadir / totalHadir) * 1000) / 10 : 0;

    // Rata-rata nilai per kelas
    const { data: nilaiData } = await supabase.from('nilai').select('kelas, nh1, nh2, nh3, uts, uas');
    let rataRataNilai = 0;
    let kelasAtasKKM = 0;

    if (nilaiData && nilaiData.length > 0) {
      const kelasNilaiMap: Record<string, number[]> = {};
      for (const row of nilaiData) {
        const vals = [row.nh1, row.nh2, row.nh3, row.uts, row.uas].filter((v) => v !== null && v !== undefined) as number[];
        if (vals.length > 0) {
          const avg = vals.reduce((a: number, b: number) => a + b, 0) / vals.length;
          if (!kelasNilaiMap[row.kelas]) kelasNilaiMap[row.kelas] = [];
          kelasNilaiMap[row.kelas].push(avg);
        }
      }
      const kelasAvgs = Object.values(kelasNilaiMap).map((vals) => vals.reduce((a, b) => a + b, 0) / vals.length);
      rataRataNilai = kelasAvgs.length > 0 ? Math.round((kelasAvgs.reduce((a, b) => a + b, 0) / kelasAvgs.length) * 10) / 10 : 0;
      kelasAtasKKM = kelasAvgs.filter((v) => v >= 75).length;
    }

    return {
      totalSiswa,
      kelasList,
      tugasPerluDiperiksa: tugasCount ?? 0,
      kehadiranHariIni: { hadir, izin, sakit, alpa, persen },
      rataRataNilai,
      kelasAtasKKM,
    };
  },

  async getAttendanceTrend(days = 7): Promise<AttendanceTrend[]> {
    const supabase = createClient();
    const dates: string[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      // skip weekends
      if (d.getDay() !== 0 && d.getDay() !== 6) {
        dates.push(d.toISOString().split('T')[0]);
      }
    }

    const { data } = await supabase
      .from('presensi')
      .select('tanggal, status')
      .in('tanggal', dates);

    const result: AttendanceTrend[] = dates.map((date) => {
      const dayData = (data || []).filter((r: { tanggal: string }) => r.tanggal === date);
      const d = new Date(date);
      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const label = `${dayNames[d.getDay()]} ${d.getDate()}`;
      return {
        hari: label,
        hadir: dayData.filter((r: { status: string }) => r.status === 'H').length,
        izin: dayData.filter((r: { status: string }) => r.status === 'I').length,
        sakit: dayData.filter((r: { status: string }) => r.status === 'S').length,
        alpa: dayData.filter((r: { status: string }) => r.status === 'A').length,
      };
    });

    return result;
  },

  async getGradePerKelas(): Promise<GradePerKelas[]> {
    const supabase = createClient();
    const { data } = await supabase.from('nilai').select('kelas, nh1, nh2, nh3, uts, uas');
    if (!data || data.length === 0) return [];

    const kelasMap: Record<string, number[]> = {};
    for (const row of data) {
      const vals = [row.nh1, row.nh2, row.nh3, row.uts, row.uas].filter((v) => v !== null && v !== undefined) as number[];
      if (vals.length > 0) {
        const avg = vals.reduce((a: number, b: number) => a + b, 0) / vals.length;
        if (!kelasMap[row.kelas]) kelasMap[row.kelas] = [];
        kelasMap[row.kelas].push(avg);
      }
    }

    return Object.entries(kelasMap)
      .map(([kelas, vals]) => ({
        kelas,
        rata: Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10,
      }))
      .sort((a, b) => a.kelas.localeCompare(b.kelas));
  },

  async getAttendancePerKelas(): Promise<AttendancePerKelas[]> {
    const supabase = createClient();
    const { data } = await supabase
      .from('presensi')
      .select('kelas, status');

    if (!data || data.length === 0) return [];

    const kelasMap: Record<string, { hadir: number; izin: number; sakit: number; alpa: number }> = {};
    for (const row of data) {
      if (!kelasMap[row.kelas]) kelasMap[row.kelas] = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
      if (row.status === 'H') kelasMap[row.kelas].hadir++;
      else if (row.status === 'I') kelasMap[row.kelas].izin++;
      else if (row.status === 'S') kelasMap[row.kelas].sakit++;
      else if (row.status === 'A') kelasMap[row.kelas].alpa++;
    }

    return Object.entries(kelasMap)
      .map(([kelas, counts]) => {
        const total = counts.hadir + counts.izin + counts.sakit + counts.alpa;
        return {
          kelas,
          ...counts,
          total,
          persenHadir: total > 0 ? Math.round((counts.hadir / total) * 1000) / 10 : 0,
        };
      })
      .sort((a, b) => a.kelas.localeCompare(b.kelas));
  },

  async getRecentActivities(): Promise<RecentActivity[]> {
    const supabase = createClient();
    const activities: RecentActivity[] = [];

    // Recent presensi
    const { data: presensiData } = await supabase
      .from('presensi')
      .select('kelas, tanggal, status')
      .order('tanggal', { ascending: false })
      .limit(10);

    if (presensiData && presensiData.length > 0) {
      const byKelas: Record<string, { hadir: number; total: number; tanggal: string }> = {};
      for (const r of presensiData) {
        if (!byKelas[r.kelas]) byKelas[r.kelas] = { hadir: 0, total: 0, tanggal: r.tanggal };
        byKelas[r.kelas].total++;
        if (r.status === 'H') byKelas[r.kelas].hadir++;
      }
      const latestKelas = Object.entries(byKelas)[0];
      if (latestKelas) {
        const [kelas, stats] = latestKelas;
        const d = new Date(stats.tanggal);
        const today = new Date();
        const diffDays = Math.floor((today.getTime() - d.getTime()) / 86400000);
        const timeLabel = diffDays === 0 ? 'Hari ini' : diffDays === 1 ? 'Kemarin' : `${diffDays} hari lalu`;
        activities.push({
          id: `act-presensi-${kelas}`,
          type: 'presensi',
          text: `Presensi ${kelas} berhasil disimpan`,
          sub: `Hadir ${stats.hadir} · Tidak hadir ${stats.total - stats.hadir}`,
          time: timeLabel,
        });
      }
    }

    // Tugas perlu diperiksa
    const { data: tugasData } = await supabase
      .from('daftar_tugas')
      .select('judul, kelas, deadline, status')
      .eq('status', 'Perlu Diperiksa')
      .order('deadline', { ascending: true })
      .limit(3);

    if (tugasData && tugasData.length > 0) {
      for (const t of tugasData) {
        activities.push({
          id: `act-tugas-${t.judul}`,
          type: 'tugas',
          text: `Tugas "${t.judul}" menunggu penilaian`,
          sub: `${t.kelas} · Tenggat: ${t.deadline}`,
          time: 'Perlu tindakan',
        });
      }
    }

    // Recent catatan
    const { data: catatanData } = await supabase
      .from('catatan_guru')
      .select('kelas, tanggal, catatan_kelas')
      .order('tanggal', { ascending: false })
      .limit(2);

    if (catatanData && catatanData.length > 0) {
      for (const c of catatanData) {
        const d = new Date(c.tanggal);
        const today = new Date();
        const diffDays = Math.floor((today.getTime() - d.getTime()) / 86400000);
        const timeLabel = diffDays === 0 ? 'Hari ini' : diffDays === 1 ? 'Kemarin' : `${diffDays} hari lalu`;
        activities.push({
          id: `act-catatan-${c.kelas}-${c.tanggal}`,
          type: 'catatan',
          text: `Jurnal KBM ${c.kelas} dicatat`,
          sub: c.catatan_kelas?.slice(0, 60) || '',
          time: timeLabel,
        });
      }
    }

    return activities.slice(0, 5);
  },
};
