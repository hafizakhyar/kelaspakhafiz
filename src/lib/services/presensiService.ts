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
};
