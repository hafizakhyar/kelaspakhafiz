'use client';

import { createClient } from '@/lib/supabase/client';

export interface JadwalPelajaranRow {
  id: string;
  day_of_week: number;
  hari: string;
  jam: string;
  mata_pelajaran: string;
  kelas: string;
  ruang: string;
  created_at: string;
  updated_at: string;
}

export interface AkademikEventRow {
  id: string;
  tanggal: string;
  judul: string;
  tipe: 'UTS' | 'UAS' | 'Libur' | 'Rapat' | 'Agenda';
  deskripsi: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface JadwalPelajaranInsert {
  day_of_week: number;
  hari: string;
  jam: string;
  mata_pelajaran: string;
  kelas: string;
  ruang: string;
}

export interface AkademikEventInsert {
  tanggal: string;
  judul: string;
  tipe: 'UTS' | 'UAS' | 'Libur' | 'Rapat' | 'Agenda';
  deskripsi?: string;
  sort_order?: number;
}

function isSchemaError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  if (e.code && typeof e.code === 'string') {
    const cls = e.code.substring(0, 2);
    return cls === '42' || cls === '08';
  }
  if (e.message) {
    return /relation.*does not exist|column.*does not exist|syntax error/i.test(e.message);
  }
  return false;
}

export const jadwalService = {
  async getWeeklySchedule(): Promise<JadwalPelajaranRow[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('jadwal_pelajaran')
      .select('*')
      .order('day_of_week', { ascending: true })
      .order('jam', { ascending: true });

    if (error) {
      if (isSchemaError(error)) throw error;
      console.error('getWeeklySchedule error:', error.message);
      return [];
    }

    return data || [];
  },

  async getAcademicEvents(): Promise<AkademikEventRow[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('akademik_events')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('tanggal', { ascending: true });

    if (error) {
      if (isSchemaError(error)) throw error;
      console.error('getAcademicEvents error:', error.message);
      return [];
    }

    return data || [];
  },

  async createSchedule(row: JadwalPelajaranInsert): Promise<JadwalPelajaranRow | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('jadwal_pelajaran')
      .insert({ ...row })
      .select()
      .single();

    if (error) {
      if (isSchemaError(error)) throw error;
      console.error('createSchedule error:', error.message);
      return null;
    }
    return data;
  },

  async deleteSchedule(id: string): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase.from('jadwal_pelajaran').delete().eq('id', id);

    if (error) {
      if (isSchemaError(error)) throw error;
      console.error('deleteSchedule error:', error.message);
      return false;
    }
    return true;
  },

  async createAcademicEvent(row: AkademikEventInsert): Promise<AkademikEventRow | null> {
    const supabase = createClient();
    // Get the max sort_order to append new event at the end
    const { data: maxData, error: maxError } = await supabase
      .from('akademik_events')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1);

    if (maxError && !isSchemaError(maxError)) {
      console.error('getMaxSortOrder error:', maxError.message);
    }

    const nextSortOrder = (maxData && maxData.length > 0 ? (maxData[0].sort_order ?? 0) : 0) + 1;

    const { data, error } = await supabase
      .from('akademik_events')
      .insert({ ...row, deskripsi: row.deskripsi || null, sort_order: row.sort_order ?? nextSortOrder })
      .select()
      .single();

    if (error) {
      if (isSchemaError(error)) throw error;
      console.error('createAcademicEvent error:', error.message);
      return null;
    }
    return data;
  },

  async updateAcademicEvent(id: string, row: AkademikEventInsert): Promise<AkademikEventRow | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('akademik_events')
      .update({ ...row, deskripsi: row.deskripsi || null })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (isSchemaError(error)) throw error;
      console.error('updateAcademicEvent error:', error.message);
      return null;
    }
    return data;
  },

  async deleteAcademicEvent(id: string): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase.from('akademik_events').delete().eq('id', id);

    if (error) {
      if (isSchemaError(error)) throw error;
      console.error('deleteAcademicEvent error:', error.message);
      return false;
    }
    return true;
  },

  async reorderAcademicEvents(orderedIds: string[]): Promise<boolean> {
    const supabase = createClient();
    const updates = orderedIds.map((id, index) => ({
      id,
      sort_order: index + 1,
    }));

    const { error } = await supabase
      .from('akademik_events')
      .upsert(updates, { onConflict: 'id' });

    if (error) {
      if (isSchemaError(error)) throw error;
      console.error('reorderAcademicEvents error:', error.message);
      return false;
    }
    return true;
  },
};
