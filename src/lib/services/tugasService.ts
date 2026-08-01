'use client';

import { createClient } from '@/lib/supabase/client';

export type StatusTugas = 'Belum Dikumpulkan' | 'Perlu Diperiksa' | 'Sudah Dinilai';

export interface TugasRow {
  id: string;
  judul: string;
  deskripsi: string | null;
  kelas: string;
  deadline: string;
  status: StatusTugas;
  mata_pelajaran: string;
  created_at: string;
  updated_at: string;
}

export interface TugasInsert {
  judul: string;
  deskripsi?: string;
  kelas: string;
  deadline: string;
  status: StatusTugas;
  mata_pelajaran?: string;
}

function isSchemaError(error: any): boolean {
  if (!error) return false;
  if (error.code && typeof error.code === 'string') {
    const errorClass = error.code.substring(0, 2);
    if (errorClass === '42') return true;
    if (errorClass === '23') return false;
    if (errorClass === '08') return true;
  }
  if (error.message) {
    const schemaErrorPatterns = [
      /relation.*does not exist/i,
      /column.*does not exist/i,
      /function.*does not exist/i,
      /syntax error/i,
    ];
    return schemaErrorPatterns.some((p) => p.test(error.message));
  }
  return false;
}

export const tugasService = {
  async getTugasByKelas(kelas: string): Promise<TugasRow[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('daftar_tugas')
        .select('*')
        .eq('kelas', kelas)
        .order('deadline', { ascending: true });

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('getTugasByKelas error:', error.message);
        return [];
      }
      return data || [];
    } catch (err: any) {
      console.error('getTugasByKelas error:', err.message);
      throw err;
    }
  },

  async getAllTugas(): Promise<TugasRow[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('daftar_tugas')
        .select('*')
        .order('deadline', { ascending: true });

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('getAllTugas error:', error.message);
        return [];
      }
      return data || [];
    } catch (err: any) {
      console.error('getAllTugas error:', err.message);
      throw err;
    }
  },

  async createTugas(tugas: TugasInsert): Promise<TugasRow | null> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('daftar_tugas')
        .insert({
          judul: tugas.judul,
          deskripsi: tugas.deskripsi || null,
          kelas: tugas.kelas,
          deadline: tugas.deadline,
          status: tugas.status,
          mata_pelajaran: tugas.mata_pelajaran || 'Kimia',
        })
        .select()
        .single();

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('createTugas error:', error.message);
        return null;
      }
      return data;
    } catch (err: any) {
      console.error('createTugas error:', err.message);
      throw err;
    }
  },

  async updateStatus(id: string, status: StatusTugas): Promise<boolean> {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from('daftar_tugas')
        .update({ status })
        .eq('id', id);

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('updateStatus error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.error('updateStatus error:', err.message);
      throw err;
    }
  },

  async updateTugas(id: string, updates: Partial<TugasInsert>): Promise<boolean> {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from('daftar_tugas')
        .update(updates)
        .eq('id', id);

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('updateTugas error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.error('updateTugas error:', err.message);
      throw err;
    }
  },

  async deleteTugas(id: string): Promise<boolean> {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from('daftar_tugas')
        .delete()
        .eq('id', id);

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('deleteTugas error:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.error('deleteTugas error:', err.message);
      throw err;
    }
  },
};
