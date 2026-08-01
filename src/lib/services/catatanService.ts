'use client';

import { createClient } from '@/lib/supabase/client';

export interface CatatanRow {
  id: string;
  tanggal: string;
  kelas: string;
  catatan_kelas: string;
  perilaku_siswa: string;
  pengingat_pribadi: string;
  observasi_pembelajaran: string;
  created_at: string;
  updated_at: string;
}

export interface CatatanUpsert {
  tanggal: string;
  kelas: string;
  catatan_kelas: string;
  perilaku_siswa: string;
  pengingat_pribadi: string;
  observasi_pembelajaran: string;
}

function isSchemaError(error: any): boolean {
  if (!error) return false;
  if (error.code && typeof error.code === 'string') {
    const cls = error.code.substring(0, 2);
    if (cls === '42') return true;
    if (cls === '08') return true;
  }
  if (error.message) {
    const patterns = [
      /relation.*does not exist/i,
      /column.*does not exist/i,
      /syntax error/i,
    ];
    return patterns.some((p) => p.test(error.message));
  }
  return false;
}

export const catatanService = {
  async getCatatanByTanggalKelas(tanggal: string, kelas: string): Promise<CatatanRow | null> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('catatan_guru')
        .select('*')
        .eq('tanggal', tanggal)
        .eq('kelas', kelas)
        .maybeSingle();

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('getCatatanByTanggalKelas error:', error.message);
        return null;
      }
      return data;
    } catch (err: any) {
      console.error('getCatatanByTanggalKelas error:', err.message);
      throw err;
    }
  },

  async getCatatanByTanggal(tanggal: string): Promise<CatatanRow[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('catatan_guru')
        .select('*')
        .eq('tanggal', tanggal)
        .order('kelas', { ascending: true });

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('getCatatanByTanggal error:', error.message);
        return [];
      }
      return data || [];
    } catch (err: any) {
      console.error('getCatatanByTanggal error:', err.message);
      throw err;
    }
  },

  async getAllCatatan(): Promise<CatatanRow[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('catatan_guru')
        .select('*')
        .order('tanggal', { ascending: false })
        .order('kelas', { ascending: true });

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('getAllCatatan error:', error.message);
        return [];
      }
      return data || [];
    } catch (err: any) {
      console.error('getAllCatatan error:', err.message);
      throw err;
    }
  },

  async upsertCatatan(catatan: CatatanUpsert): Promise<CatatanRow | null> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('catatan_guru')
        .upsert(
          {
            tanggal: catatan.tanggal,
            kelas: catatan.kelas,
            catatan_kelas: catatan.catatan_kelas,
            perilaku_siswa: catatan.perilaku_siswa,
            pengingat_pribadi: catatan.pengingat_pribadi,
            observasi_pembelajaran: catatan.observasi_pembelajaran,
          },
          { onConflict: 'tanggal,kelas' }
        )
        .select()
        .single();

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('upsertCatatan error:', error.message);
        return null;
      }
      return data;
    } catch (err: any) {
      console.error('upsertCatatan error:', err.message);
      throw err;
    }
  },

  async deleteCatatan(id: string): Promise<boolean> {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from('catatan_guru')
        .delete()
        .eq('id', id);

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('deleteCatatan error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.error('deleteCatatan error:', err.message);
      throw err;
    }
  },

  async updateTanggalKelas(id: string, tanggal: string, kelas: string): Promise<CatatanRow | null> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('catatan_guru')
        .update({ tanggal, kelas })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('updateTanggalKelas error:', error.message);
        return null;
      }
      return data;
    } catch (err: any) {
      console.error('updateTanggalKelas error:', err.message);
      throw err;
    }
  },

  async getTanggalDenganCatatan(): Promise<string[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('catatan_guru')
        .select('tanggal')
        .order('tanggal', { ascending: false });

      if (error) {
        if (isSchemaError(error)) throw error;
        return [];
      }
      const unique = [...new Set((data || []).map((r) => r.tanggal))];
      return unique;
    } catch (err: any) {
      console.error('getTanggalDenganCatatan error:', err.message);
      return [];
    }
  },
};
