'use client';

import { createClient } from '@/lib/supabase/client';

export interface JurnalRow {
  id: string;
  teacher_id: string;
  tanggal: string;
  kelas: string;
  bab: string;
  materi: string;
  kegiatan: string;
  catatan: string;
  created_at: string;
  updated_at: string;
}

export interface JurnalInsert {
  tanggal: string;
  kelas: string;
  bab: string;
  materi: string;
  kegiatan: string;
  catatan: string;
}

function isSchemaError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  if (e.code && typeof e.code === 'string') {
    const cls = e.code.substring(0, 2);
    if (cls === '42' || cls === '08') return true;
  }
  if (e.message) {
    const patterns = [
      /relation.*does not exist/i,
      /column.*does not exist/i,
      /syntax error/i,
    ];
    return patterns.some((p) => p.test(e.message!));
  }
  return false;
}

export const jurnalService = {
  async getAllJurnal(): Promise<JurnalRow[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('jurnal_mengajar')
        .select('*')
        .order('tanggal', { ascending: false })
        .order('kelas', { ascending: true });

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('getAllJurnal error:', error.message);
        return [];
      }
      return data || [];
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('getAllJurnal error:', e.message);
      throw err;
    }
  },

  async getJurnalByFilter(params: {
    kelas?: string;
    bulan?: string; // YYYY-MM
  }): Promise<JurnalRow[]> {
    const supabase = createClient();
    try {
      let query = supabase
        .from('jurnal_mengajar')
        .select('*')
        .order('tanggal', { ascending: false });

      if (params.kelas) {
        query = query.eq('kelas', params.kelas);
      }
      if (params.bulan) {
        const start = `${params.bulan}-01`;
        const [y, m] = params.bulan.split('-').map(Number);
        const endDate = new Date(y, m, 0);
        const end = `${params.bulan}-${String(endDate.getDate()).padStart(2, '0')}`;
        query = query.gte('tanggal', start).lte('tanggal', end);
      }

      const { data, error } = await query;
      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('getJurnalByFilter error:', error.message);
        return [];
      }
      return data || [];
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('getJurnalByFilter error:', e.message);
      throw err;
    }
  },

  async insertJurnal(jurnal: JurnalInsert): Promise<JurnalRow | null> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Tidak terautentikasi');

      const { data, error } = await supabase
        .from('jurnal_mengajar')
        .insert({
          teacher_id: user.id,
          tanggal: jurnal.tanggal,
          kelas: jurnal.kelas,
          bab: jurnal.bab,
          materi: jurnal.materi,
          kegiatan: jurnal.kegiatan,
          catatan: jurnal.catatan,
        })
        .select()
        .single();

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('insertJurnal error:', error.message);
        return null;
      }
      return data;
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('insertJurnal error:', e.message);
      throw err;
    }
  },

  async updateJurnal(id: string, jurnal: Partial<JurnalInsert>): Promise<JurnalRow | null> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('jurnal_mengajar')
        .update(jurnal)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('updateJurnal error:', error.message);
        return null;
      }
      return data;
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('updateJurnal error:', e.message);
      throw err;
    }
  },

  async deleteJurnal(id: string): Promise<boolean> {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from('jurnal_mengajar')
        .delete()
        .eq('id', id);

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('deleteJurnal error:', error.message);
        return false;
      }
      return true;
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('deleteJurnal error:', e.message);
      throw err;
    }
  },

  async getKelasList(): Promise<string[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('jurnal_mengajar')
        .select('kelas')
        .order('kelas', { ascending: true });

      if (error) return [];
      const unique = [...new Set((data || []).map((r) => r.kelas))];
      return unique;
    } catch {
      return [];
    }
  },
};
