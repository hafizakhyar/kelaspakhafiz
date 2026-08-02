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

export interface ClassStudentProgressRow {
  id: string;
  no: number;
  nama: string;
  nis: string;
  kelas: string;
  nh1: number | null;
  nh2: number | null;
  nh3: number | null;
  uts: number | null;
  uas: number | null;
  nilaiAkhir: number | null;
  attendanceRate: number;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  taskCompletion: number;
  isAboveKKM: boolean;
  warnings: string[];
}

const DEFAULT_MAPELS = ['Kimia', 'IPA', 'Biologi', 'Fisika', 'Matematika'];

function normalizeStringList(values: Array<string | null | undefined>): string[] {
  return Array.from(new Set(values.filter((value): value is string => Boolean(value && value.trim()))))
    .map((value) => value.trim())
    .sort();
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

  async getKelasUnik(): Promise<string[]> {
    const supabase = createClient();
    const { data, error } = await supabase.from('siswa').select('kelas');

    if (error) {
      console.error('getKelasUnik error:', error.message);
      return [];
    }

    return normalizeStringList((data || []).map((row: { kelas?: string | null }) => row.kelas));
  },

  async getMapelUnik(): Promise<string[]> {
    const supabase = createClient();
    const [{ data: nilaiData, error: nilaiError }, { data: tugasData, error: tugasError }] = await Promise.all([
      supabase.from('nilai').select('mapel'),
      supabase.from('daftar_tugas').select('mata_pelajaran'),
    ]);

    if (nilaiError) {
      console.error('getMapelUnik nilai error:', nilaiError.message);
    }
    if (tugasError) {
      console.error('getMapelUnik tugas error:', tugasError.message);
    }

    const mapelList = normalizeStringList([
      ...(nilaiData || []).map((row: { mapel?: string | null }) => row.mapel),
      ...(tugasData || []).map((row: { mata_pelajaran?: string | null }) => row.mata_pelajaran),
    ]);

    return mapelList.length > 0 ? mapelList : DEFAULT_MAPELS;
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

  async getClassProgressSummary(kelas: string, mapel: string, semester: string, kkm: number): Promise<ClassStudentProgressRow[]> {
    const supabase = createClient();
    const { data: siswaData, error: siswaError } = await supabase
      .from('siswa')
      .select('id, no, nama, nis, kelas')
      .eq('kelas', kelas)
      .order('nama', { ascending: true });

    if (siswaError || !siswaData) {
      console.error('getClassProgressSummary siswa error:', siswaError?.message);
      return [];
    }

    const { data: nilaiData } = await supabase
      .from('nilai')
      .select('siswa_id, nh1, nh2, nh3, uts, uas')
      .eq('kelas', kelas)
      .eq('mapel', mapel)
      .eq('semester', semester);

    const { data: presensiData } = await supabase
      .from('presensi')
      .select('siswa_id, status')
      .eq('kelas', kelas);

    const { data: tugasData } = await supabase
      .from('daftar_tugas')
      .select('id, status')
      .eq('kelas', kelas);

    const hadirMap = new Map<string, number>();
    const izinMap = new Map<string, number>();
    const sakitMap = new Map<string, number>();
    const alpaMap = new Map<string, number>();

    (presensiData || []).forEach((row) => {
      const current = () => {
        if (row.status === 'H') return hadirMap;
        if (row.status === 'I') return izinMap;
        if (row.status === 'S') return sakitMap;
        return alpaMap;
      };
      const map = current();
      map.set(row.siswa_id, (map.get(row.siswa_id) || 0) + 1);
    });

    const totalTugas = (tugasData || []).length;
    const sudahDinilai = (tugasData || []).filter((t) => t.status === 'Sudah Dinilai').length;
    const perluDiperiksa = (tugasData || []).filter((t) => t.status === 'Perlu Diperiksa').length;
    const taskCompletion = totalTugas > 0 ? Math.round(((sudahDinilai + perluDiperiksa) / totalTugas) * 1000) / 10 : 0;

    return siswaData.map((siswa) => {
      const nhRow = (nilaiData || []).find((row: { siswa_id?: string; nh1?: number | null; nh2?: number | null; nh3?: number | null; uts?: number | null; uas?: number | null }) => row.siswa_id === siswa.id) || { nh1: null, nh2: null, nh3: null, uts: null, uas: null };
      const hadir = hadirMap.get(siswa.id) || 0;
      const izin = izinMap.get(siswa.id) || 0;
      const sakit = sakitMap.get(siswa.id) || 0;
      const alpa = alpaMap.get(siswa.id) || 0;
      const totalPresensi = hadir + izin + sakit + alpa;
      const attendanceRate = totalPresensi > 0 ? Math.round((hadir / totalPresensi) * 1000) / 10 : 0;
      const nilaiAkhir = calcNilaiAkhir(nhRow.nh1 ?? null, nhRow.nh2 ?? null, nhRow.nh3 ?? null, nhRow.uts ?? null, nhRow.uas ?? null);
      const warnings = [] as string[];
      if (nilaiAkhir !== null && nilaiAkhir < kkm) warnings.push(`Nilai akhir ${nilaiAkhir} di bawah KKM (${kkm})`);
      if (attendanceRate < 75) warnings.push(`Kehadiran ${attendanceRate}% di bawah 75%`);
      if (alpa >= 3) warnings.push(`Alpa ${alpa} kali`);
      if (taskCompletion < 60) warnings.push(`Penyelesaian tugas ${taskCompletion}% rendah`);

      return {
        id: siswa.id,
        no: siswa.no,
        nama: siswa.nama,
        nis: siswa.nis,
        kelas: siswa.kelas,
        nh1: nhRow.nh1 ?? null,
        nh2: nhRow.nh2 ?? null,
        nh3: nhRow.nh3 ?? null,
        uts: nhRow.uts ?? null,
        uas: nhRow.uas ?? null,
        nilaiAkhir,
        attendanceRate,
        hadir,
        izin,
        sakit,
        alpa,
        taskCompletion,
        isAboveKKM: nilaiAkhir !== null ? nilaiAkhir >= kkm : false,
        warnings,
      };
    });
  },

  async importExcelData(payload: {
    siswa?: Record<string, any>[];
    nilai?: Record<string, any>[];
    presensi?: Record<string, any>[];
  }): Promise<{ success: boolean; messages: string[] }> {
    const supabase = createClient();
    const messages: string[] = [];

    if (payload.siswa && payload.siswa.length > 0) {
      const insertRows = payload.siswa.map((row) => ({
        id: row.id || undefined,
        no: row.no ?? null,
        nama: row.nama ?? '',
        nis: row.nis ?? '',
        kelas: row.kelas ?? '',
      }));
      const { error } = await supabase.from('siswa').upsert(insertRows, { onConflict: 'id' });
      if (error) {
        messages.push(`Siswa import error: ${error.message}`);
      } else {
        messages.push(`Siswa import berhasil (${insertRows.length}).`);
      }
    }

    if (payload.nilai && payload.nilai.length > 0) {
      const insertRows = payload.nilai.map((row) => ({
        siswa_id: row.siswa_id,
        kelas: row.kelas,
        mapel: row.mapel,
        semester: row.semester,
        nh1: row.nh1 ?? null,
        nh2: row.nh2 ?? null,
        nh3: row.nh3 ?? null,
        uts: row.uts ?? null,
        uas: row.uas ?? null,
      }));
      const { error } = await supabase.from('nilai').upsert(insertRows, { onConflict: 'siswa_id,mapel,semester' });
      if (error) {
        messages.push(`Nilai import error: ${error.message}`);
      } else {
        messages.push(`Nilai import berhasil (${insertRows.length}).`);
      }
    }

    if (payload.presensi && payload.presensi.length > 0) {
      const insertRows = payload.presensi.map((row) => ({
        siswa_id: row.siswa_id,
        kelas: row.kelas,
        tanggal: row.tanggal,
        status: row.status,
        keterangan: row.keterangan ?? '',
      }));
      const { error } = await supabase.from('presensi').upsert(insertRows, { onConflict: 'siswa_id,tanggal' });
      if (error) {
        messages.push(`Presensi import error: ${error.message}`);
      } else {
        messages.push(`Presensi import berhasil (${insertRows.length}).`);
      }
    }

    return { success: messages.every((m) => !m.includes('error')), messages };
  },
};
