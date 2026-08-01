'use client';

import { createClient } from '@/lib/supabase/client';

export interface NilaiRow {
  id: string;
  siswa_id: string;
  kelas: string;
  mapel: string;
  semester: string;
  nh1: number | null;
  nh2: number | null;
  nh3: number | null;
  uts: number | null;
  uas: number | null;
}

export const nilaiService = {
  async getNilaiBySiswaKelasMapelSemester(
    kelas: string,
    mapel: string,
    semester: string
  ): Promise<NilaiRow[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('nilai')
      .select('*')
      .eq('kelas', kelas)
      .eq('mapel', mapel)
      .eq('semester', semester);

    if (error) {
      console.error('getNilai error:', error.message);
      throw new Error(`Gagal memuat data nilai: ${error.message}`);
    }
    return data || [];
  },

  async upsertNilai(
    records: Array<{
      siswa_id: string;
      kelas: string;
      mapel: string;
      semester: string;
      nh1: number | null;
      nh2: number | null;
      nh3: number | null;
      uts: number | null;
      uas: number | null;
    }>
  ): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase
      .from('nilai')
      .upsert(records, { onConflict: 'siswa_id,mapel,semester' });

    if (error) {
      console.error('upsertNilai error:', error.message);
      return false;
    }
    return true;
  },

  async deleteNilaiByKelasMapelSemester(
    kelas: string,
    mapel: string,
    semester: string
  ): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase
      .from('nilai')
      .delete()
      .eq('kelas', kelas)
      .eq('mapel', mapel)
      .eq('semester', semester);

    if (error) {
      console.error('deleteNilai error:', error.message);
      return false;
    }
    return true;
  },
};
