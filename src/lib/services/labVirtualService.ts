'use client';

import { createClient } from '@/lib/supabase/client';

export interface LabVirtualRow {
  id: string;
  teacher_id: string;
  materi: string;
  kelas: string;
  platform: string;
  tautan: string;
  catatan: string;
  created_at: string;
  updated_at: string;
}

export interface LabVirtualInsert {
  materi: string;
  kelas: string;
  platform: string;
  tautan: string;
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

export const labVirtualService = {
  async getAll(): Promise<LabVirtualRow[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('lab_virtual')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('labVirtualService.getAll error:', error.message);
        return [];
      }
      return data || [];
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('labVirtualService.getAll error:', e.message);
      throw err;
    }
  },

  async insert(row: LabVirtualInsert): Promise<LabVirtualRow | null> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Tidak terautentikasi');

      const { data, error } = await supabase
        .from('lab_virtual')
        .insert({ teacher_id: user.id, ...row })
        .select()
        .single();

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('labVirtualService.insert error:', error.message);
        return null;
      }
      return data;
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('labVirtualService.insert error:', e.message);
      throw err;
    }
  },

  async update(id: string, row: Partial<LabVirtualInsert>): Promise<LabVirtualRow | null> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('lab_virtual')
        .update(row)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('labVirtualService.update error:', error.message);
        return null;
      }
      return data;
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('labVirtualService.update error:', e.message);
      throw err;
    }
  },

  async remove(id: string): Promise<boolean> {
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from('lab_virtual')
        .delete()
        .eq('id', id);

      if (error) {
        if (isSchemaError(error)) throw error;
        console.error('labVirtualService.remove error:', error.message);
        return false;
      }
      return true;
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('labVirtualService.remove error:', e.message);
      throw err;
    }
  },
};
