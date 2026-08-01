'use client';

import { createClient } from '@/lib/supabase/client';

export interface StudentProgressData {
  siswa: {
    id: string;
    no: number;
    nama: string;
    nis: string;
    kelas: string;
  };
  nilaiTrend: {
    komponen: string;
    nilai: number | null;
  }[];
  nilaiAkhir: number | null;
  attendanceRate: number;
  attendanceSummary: { hadir: number; izin: number; sakit: number; alpa: number; total: number };
  taskCompletion: number;
  taskSummary: { sudahDinilai: number; perluDiperiksa: number; belumDikumpulkan: number; total: number };
  isAboveKKM: boolean;
  warnings: string[];
}

export interface SiswaListItem {
  id: string;
  no: number;
  nama: string;
  nis: string;
  kelas: string;
}

function calcNilaiAkhir(nh1: number | null, nh2: number | null, nh3: number | null, uts: number | null, uas: number | null): number | null {
  const nhValues = [nh1, nh2, nh3].filter((v): v is number => v !== null);
  const hasAny = nhValues.length > 0 || uts !== null || uas !== null;
  if (!hasAny) return null;

  let totalWeight = 0;
  let totalScore = 0;

  if (nhValues.length > 0) {
    const nhAvg = nhValues.reduce((a, b) => a + b, 0) / nhValues.length;
    totalScore += nhAvg * 0.4;
    totalWeight += 0.4;
  }
  if (uts !== null) {
    totalScore += uts * 0.3;
    totalWeight += 0.3;
  }
  if (uas !== null) {
    totalScore += uas * 0.3;
    totalWeight += 0.3;
  }

  if (totalWeight === 0) return null;
  return Math.round((totalScore / totalWeight) * 10) / 10;
}

export const progressService = {
  async getSiswaByKelas(kelas: string): Promise<SiswaListItem[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('siswa')
      .select('id, no, nama, nis, kelas')
      .eq('kelas', kelas)
      .order('nama', { ascending: true });

    if (error) {
      console.error('getSiswaByKelas error:', error.message);
      return [];
    }
    return data || [];
  },

  async getStudentProgress(
    siswaId: string,
    kelas: string,
    mapel: string,
    semester: string,
    kkm: number
  ): Promise<StudentProgressData | null> {
    const supabase = createClient();

    // Fetch student info
    const { data: siswaData, error: siswaError } = await supabase
      .from('siswa')
      .select('id, no, nama, nis, kelas')
      .eq('id', siswaId)
      .single();

    if (siswaError || !siswaData) {
      console.error('getSiswa error:', siswaError?.message);
      return null;
    }

    // Fetch nilai
    const { data: nilaiData } = await supabase
      .from('nilai')
      .select('nh1, nh2, nh3, uts, uas')
      .eq('siswa_id', siswaId)
      .eq('mapel', mapel)
      .eq('semester', semester)
      .maybeSingle();

    const nh1 = nilaiData?.nh1 ?? null;
    const nh2 = nilaiData?.nh2 ?? null;
    const nh3 = nilaiData?.nh3 ?? null;
    const uts = nilaiData?.uts ?? null;
    const uas = nilaiData?.uas ?? null;

    const nilaiTrend = [
      { komponen: 'NH 1', nilai: nh1 },
      { komponen: 'NH 2', nilai: nh2 },
      { komponen: 'NH 3', nilai: nh3 },
      { komponen: 'UTS', nilai: uts },
      { komponen: 'UAS', nilai: uas },
    ];

    const nilaiAkhir = calcNilaiAkhir(nh1, nh2, nh3, uts, uas);

    // Fetch presensi
    const { data: presensiData } = await supabase
      .from('presensi')
      .select('status')
      .eq('siswa_id', siswaId);

    const hadir = (presensiData || []).filter((r) => r.status === 'H').length;
    const izin = (presensiData || []).filter((r) => r.status === 'I').length;
    const sakit = (presensiData || []).filter((r) => r.status === 'S').length;
    const alpa = (presensiData || []).filter((r) => r.status === 'A').length;
    const totalPresensi = hadir + izin + sakit + alpa;
    const attendanceRate = totalPresensi > 0 ? Math.round((hadir / totalPresensi) * 1000) / 10 : 0;

    // Fetch tugas for the class
    const { data: tugasData } = await supabase
      .from('daftar_tugas')
      .select('id, status')
      .eq('kelas', kelas);

    const totalTugas = (tugasData || []).length;
    const sudahDinilai = (tugasData || []).filter((t) => t.status === 'Sudah Dinilai').length;
    const perluDiperiksa = (tugasData || []).filter((t) => t.status === 'Perlu Diperiksa').length;
    const belumDikumpulkan = (tugasData || []).filter((t) => t.status === 'Belum Dikumpulkan').length;
    const taskCompletion = totalTugas > 0 ? Math.round(((sudahDinilai + perluDiperiksa) / totalTugas) * 1000) / 10 : 0;

    // Build warnings
    const warnings: string[] = [];
    if (nilaiAkhir !== null && nilaiAkhir < kkm) {
      warnings.push(`Nilai akhir (${nilaiAkhir}) di bawah KKM (${kkm})`);
    }
    if (attendanceRate < 75) {
      warnings.push(`Tingkat kehadiran (${attendanceRate}%) di bawah batas minimal 75%`);
    }
    if (alpa >= 3) {
      warnings.push(`Terdapat ${alpa} kali ketidakhadiran tanpa keterangan (Alpa)`);
    }
    if (taskCompletion < 60) {
      warnings.push(`Penyelesaian tugas (${taskCompletion}%) sangat rendah`);
    }

    return {
      siswa: siswaData,
      nilaiTrend,
      nilaiAkhir,
      attendanceRate,
      attendanceSummary: { hadir, izin, sakit, alpa, total: totalPresensi },
      taskCompletion,
      taskSummary: { sudahDinilai, perluDiperiksa, belumDikumpulkan, total: totalTugas },
      isAboveKKM: nilaiAkhir !== null ? nilaiAkhir >= kkm : false,
      warnings,
    };
  },
};
