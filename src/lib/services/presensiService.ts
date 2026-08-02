'use client';

import { createClient } from '@/lib/supabase/client';

export interface SiswaRow {
  id: string;
  no: number;
  nama: string;
  nis: string;
  kelas: string;
}

export interface PresensiRow {
  id: string;
  siswa_id: string;
  kelas: string;
  tanggal: string;
  status: 'H' | 'I' | 'S' | 'A';
  keterangan: string;
}

export const presensiService = {
  async getSiswaByKelas(kelas: string): Promise<SiswaRow[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('siswa')
      .select('*')
      .eq('kelas', kelas)
      .order('no', { ascending: true });

    if (error) {
      console.error('getSiswaByKelas error:', error.message);
      throw new Error(`Gagal memuat data siswa: ${error.message}`);
    }
    return data || [];
  },

  async getKelasUnik(): Promise<string[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('siswa')
      .select('kelas')
      .order('kelas', { ascending: true });

    if (error) {
      console.error('getKelasUnik error:', error.message);
      throw new Error(`Gagal memuat daftar kelas: ${error.message}`);
    }
    const unique = Array.from(new Set((data || []).map((r: { kelas: string }) => r.kelas)));
    return unique;
  },

  async getTotalSiswa(): Promise<{ total: number; kelasList: string[] }> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('siswa')
      .select('kelas');

    if (error) {
      console.error('getTotalSiswa error:', error.message);
      return { total: 0, kelasList: [] };
    }
    const total = (data || []).length;
    const kelasList = Array.from(new Set((data || []).map((r: { kelas: string }) => r.kelas))).sort();
    return { total, kelasList };
  },

  async getPresensiByKelasAndTanggal(
    kelas: string,
    tanggal: string
  ): Promise<PresensiRow[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('presensi')
      .select('*')
      .eq('kelas', kelas)
      .eq('tanggal', tanggal);

    if (error) {
      console.error('getPresensiByKelasAndTanggal error:', error.message);
      throw new Error(`Gagal memuat data presensi: ${error.message}`);
    }
    return data || [];
  },

  async upsertPresensi(
    records: Array<{
      siswa_id: string;
      kelas: string;
      tanggal: string;
      status: 'H' | 'I' | 'S' | 'A';
      keterangan: string;
    }>
  ): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase
      .from('presensi')
      .upsert(records, { onConflict: 'siswa_id,tanggal' });

    if (error) {
      console.error('upsertPresensi error:', error.message);
      return false;
    }
    return true;
  },

  async deletePresensiByKelasAndTanggal(kelas: string, tanggal: string): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase
      .from('presensi')
      .delete()
      .eq('kelas', kelas)
      .eq('tanggal', tanggal);

    if (error) {
      console.error('deletePresensi error:', error.message);
      return false;
    }
    return true;
  },

  async getPresensiByKelasAndDateRange(
    kelas: string,
    startDate: string,
    endDate: string
  ): Promise<PresensiRow[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('presensi')
      .select('*')
      .eq('kelas', kelas)
      .gte('tanggal', startDate)
      .lte('tanggal', endDate)
      .order('tanggal', { ascending: true });

    if (error) {
      console.error('getPresensiByKelasAndDateRange error:', error.message);
      throw new Error(`Gagal memuat riwayat presensi: ${error.message}`);
    }
    return data || [];
  },

  async getTanggalRangePresensi(
    kelasList?: string[]
  ): Promise<{ min: string; max: string } | null> {
    const supabase = createClient();
    let query = supabase
      .from('presensi')
      .select('tanggal')
      .order('tanggal', { ascending: true });

    if (kelasList && kelasList.length > 0) {
      query = query.in('kelas', kelasList);
    }

    const { data, error } = await query;

    if (error) {
      console.error('getTanggalRangePresensi error:', error.message);
      throw new Error(`Gagal memuat rentang tanggal: ${error.message}`);
    }

    if (!data || data.length === 0) return null;

    const dates = data.map((r: { tanggal: string }) => r.tanggal);
    return { min: dates[0], max: dates[dates.length - 1] };
  },
};

export type StatusPresensi = 'H' | 'I' | 'S' | 'A';

export interface RekapPresensiRow {
  no: number;
  nis: string;
  nama: string;
  statusPerTanggal: Record<string, StatusPresensi>;
  totalH: number;
  totalS: number;
  totalI: number;
  totalA: number;
  persenH: number;
  persenS: number;
  persenI: number;
  persenA: number;
}

export interface RekapPresensiKelas {
  kelas: string;
  tanggalList: string[];
  rows: RekapPresensiRow[];
}

export async function buildRekapPresensiKumulatif(
  kelas: string,
  startDate: string,
  endDate: string
): Promise<RekapPresensiKelas> {
  const [siswaList, presensiList] = await Promise.all([
    presensiService.getSiswaByKelas(kelas),
    presensiService.getPresensiByKelasAndDateRange(kelas, startDate, endDate),
  ]);

  const tanggalSet = new Set<string>();
  presensiList.forEach((p) => tanggalSet.add(p.tanggal));
  const tanggalList = Array.from(tanggalSet).sort();

  const presensiMap = new Map<string, StatusPresensi>();
  presensiList.forEach((p) => {
    presensiMap.set(`${p.siswa_id}_${p.tanggal}`, p.status);
  });

  const totalPertemuan = tanggalList.length;

  const rows: RekapPresensiRow[] = siswaList.map((s) => {
    const statusPerTanggal: Record<string, StatusPresensi> = {};
    let totalH = 0;
    let totalS = 0;
    let totalI = 0;
    let totalA = 0;

    tanggalList.forEach((tgl) => {
      const status = presensiMap.get(`${s.id}_${tgl}`) ?? 'H';
      statusPerTanggal[tgl] = status;
      if (status === 'H') totalH++;
      else if (status === 'S') totalS++;
      else if (status === 'I') totalI++;
      else if (status === 'A') totalA++;
    });

    const pct = (n: number) =>
      totalPertemuan > 0 ? Math.round((n / totalPertemuan) * 1000) / 10 : 0;

    return {
      no: s.no,
      nis: s.nis,
      nama: s.nama,
      statusPerTanggal,
      totalH,
      totalS,
      totalI,
      totalA,
      persenH: pct(totalH),
      persenS: pct(totalS),
      persenI: pct(totalI),
      persenA: pct(totalA),
    };
  });

  return { kelas, tanggalList, rows };
}
