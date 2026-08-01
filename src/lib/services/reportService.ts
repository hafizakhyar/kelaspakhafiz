'use client';

import { createClient } from '@/lib/supabase/client';

export interface GradeByAssessmentType {
  kelas: string;
  nh1: number | null;
  nh2: number | null;
  nh3: number | null;
  uts: number | null;
  uas: number | null;
  rataTotal: number | null;
}

export interface AttendanceTrendPoint {
  tanggal: string;
  label: string;
  hadir: number;
  total: number;
  persen: number;
}

export interface TaskCompletionByKelas {
  kelas: string;
  sudahDinilai: number;
  perluDiperiksa: number;
  belumDikumpulkan: number;
  total: number;
  completionRate: number;
}

export interface PerformanceDistribution {
  range: string;
  count: number;
  color: string;
}

export interface KelasOption {
  value: string;
  label: string;
}

export const reportService = {
  async getKelasOptions(): Promise<KelasOption[]> {
    const supabase = createClient();
    const { data } = await supabase.from('siswa').select('kelas');
    const unique = Array.from(new Set((data || []).map((r: { kelas: string }) => r.kelas))).sort() as string[];
    return [
      { value: 'all', label: 'Semua Kelas' },
      ...unique.map((k) => ({ value: k, label: k })),
    ];
  },

  async getGradeByAssessmentType(kelas?: string): Promise<GradeByAssessmentType[]> {
    const supabase = createClient();
    let query = supabase.from('nilai').select('kelas, nh1, nh2, nh3, uts, uas');
    if (kelas && kelas !== 'all') query = query.eq('kelas', kelas);

    const { data } = await query;
    if (!data || data.length === 0) return [];

    const kelasMap: Record<string, { nh1: number[]; nh2: number[]; nh3: number[]; uts: number[]; uas: number[] }> = {};

    for (const row of data) {
      if (!kelasMap[row.kelas]) {
        kelasMap[row.kelas] = { nh1: [], nh2: [], nh3: [], uts: [], uas: [] };
      }
      if (row.nh1 !== null) kelasMap[row.kelas].nh1.push(row.nh1);
      if (row.nh2 !== null) kelasMap[row.kelas].nh2.push(row.nh2);
      if (row.nh3 !== null) kelasMap[row.kelas].nh3.push(row.nh3);
      if (row.uts !== null) kelasMap[row.kelas].uts.push(row.uts);
      if (row.uas !== null) kelasMap[row.kelas].uas.push(row.uas);
    }

    const avg = (arr: number[]) => arr.length > 0 ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10 : null;

    return Object.entries(kelasMap)
      .map(([k, v]) => {
        const nh1 = avg(v.nh1);
        const nh2 = avg(v.nh2);
        const nh3 = avg(v.nh3);
        const uts = avg(v.uts);
        const uas = avg(v.uas);
        const allVals = [nh1, nh2, nh3, uts, uas].filter((x): x is number => x !== null);
        return {
          kelas: k,
          nh1,
          nh2,
          nh3,
          uts,
          uas,
          rataTotal: allVals.length > 0 ? Math.round((allVals.reduce((a, b) => a + b, 0) / allVals.length) * 10) / 10 : null,
        };
      })
      .sort((a, b) => a.kelas.localeCompare(b.kelas));
  },

  async getAttendanceTrend(kelas?: string, days = 30): Promise<AttendanceTrendPoint[]> {
    const supabase = createClient();
    const dates: string[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      if (d.getDay() !== 0 && d.getDay() !== 6) {
        dates.push(d.toISOString().split('T')[0]);
      }
    }

    let query = supabase.from('presensi').select('tanggal, status, kelas').in('tanggal', dates);
    if (kelas && kelas !== 'all') query = query.eq('kelas', kelas);

    const { data } = await query;

    const result: AttendanceTrendPoint[] = dates.map((date) => {
      const dayData = (data || []).filter((r: { tanggal: string }) => r.tanggal === date);
      const hadir = dayData.filter((r: { status: string }) => r.status === 'H').length;
      const total = dayData.length;
      const d = new Date(date);
      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const label = `${dayNames[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
      return {
        tanggal: date,
        label,
        hadir,
        total,
        persen: total > 0 ? Math.round((hadir / total) * 1000) / 10 : 0,
      };
    });

    // Only return dates that have data
    return result.filter((r) => r.total > 0);
  },

  async getTaskCompletionByKelas(kelas?: string): Promise<TaskCompletionByKelas[]> {
    const supabase = createClient();
    let query = supabase.from('daftar_tugas').select('kelas, status');
    if (kelas && kelas !== 'all') query = query.eq('kelas', kelas);

    const { data } = await query;
    if (!data || data.length === 0) return [];

    const kelasMap: Record<string, { sudahDinilai: number; perluDiperiksa: number; belumDikumpulkan: number }> = {};
    for (const row of data) {
      if (!kelasMap[row.kelas]) kelasMap[row.kelas] = { sudahDinilai: 0, perluDiperiksa: 0, belumDikumpulkan: 0 };
      if (row.status === 'Sudah Dinilai') kelasMap[row.kelas].sudahDinilai++;
      else if (row.status === 'Perlu Diperiksa') kelasMap[row.kelas].perluDiperiksa++;
      else if (row.status === 'Belum Dikumpulkan') kelasMap[row.kelas].belumDikumpulkan++;
    }

    return Object.entries(kelasMap)
      .map(([k, v]) => {
        const total = v.sudahDinilai + v.perluDiperiksa + v.belumDikumpulkan;
        const completionRate = total > 0 ? Math.round(((v.sudahDinilai + v.perluDiperiksa) / total) * 1000) / 10 : 0;
        return { kelas: k, ...v, total, completionRate };
      })
      .sort((a, b) => a.kelas.localeCompare(b.kelas));
  },

  async getPerformanceDistribution(kelas?: string): Promise<PerformanceDistribution[]> {
    const supabase = createClient();
    let query = supabase.from('nilai').select('kelas, nh1, nh2, nh3, uts, uas');
    if (kelas && kelas !== 'all') query = query.eq('kelas', kelas);

    const { data } = await query;
    if (!data || data.length === 0) return [];

    const ranges = [
      { range: '< 60', min: 0, max: 59.99, color: '#ef4444' },
      { range: '60–69', min: 60, max: 69.99, color: '#f97316' },
      { range: '70–79', min: 70, max: 79.99, color: '#eab308' },
      { range: '80–89', min: 80, max: 89.99, color: '#22c55e' },
      { range: '90–100', min: 90, max: 100, color: '#6366f1' },
    ];

    const counts = ranges.map((r) => ({ ...r, count: 0 }));

    for (const row of data) {
      const vals = [row.nh1, row.nh2, row.nh3, row.uts, row.uas].filter((v) => v !== null && v !== undefined) as number[];
      if (vals.length === 0) continue;
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      const bucket = counts.find((r) => avg >= r.min && avg <= r.max);
      if (bucket) bucket.count++;
    }

    return counts.map(({ range, count, color }) => ({ range, count, color }));
  },
};
