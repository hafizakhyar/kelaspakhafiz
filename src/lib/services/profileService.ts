'use client';

import { createClient } from '@/lib/supabase/client';

export interface TeacherProfile {
  id: string;
  email: string;
  full_name: string;
  mata_pelajaran: string;
  sekolah: string;
  phone: string;
  bio: string;
  avatar_url: string;
  dashboard_preferences: DashboardPreferences;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DashboardPreferences {
  show_attendance_chart: boolean;
  show_grade_chart: boolean;
  show_activity_feed: boolean;
  show_upcoming_schedule: boolean;
  default_kelas: string;
  theme: 'light' | 'dark' | 'system';
  ui_size_preset?: Record<string, any>;
}

export const defaultPreferences: DashboardPreferences = {
  show_attendance_chart: true,
  show_grade_chart: true,
  show_activity_feed: true,
  show_upcoming_schedule: true,
  default_kelas: '',
  theme: 'system',
};

export interface ClassAssignment {
  id: string;
  teacher_id: string;
  kelas: string;
  mata_pelajaran: string;
  tahun_ajaran: string;
  semester: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const profileService = {
  async getProfile(): Promise<TeacherProfile | null> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('teacher_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      console.error('getProfile error:', error.message);
      return null;
    }
    return data;
  },

  async updateProfile(updates: Partial<Pick<TeacherProfile, 'full_name' | 'mata_pelajaran' | 'sekolah' | 'phone' | 'bio'>>): Promise<boolean> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
      .from('teacher_profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) {
      console.error('updateProfile error:', error.message);
      return false;
    }

    // Also update auth metadata for full_name
    if (updates.full_name) {
      await supabase.auth.updateUser({
        data: { full_name: updates.full_name, mata_pelajaran: updates.mata_pelajaran }
      });
    }
    return true;
  },

  async updatePassword(newPassword: string): Promise<{ success: boolean; error?: string }> {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  async updateDashboardPreferences(prefs: DashboardPreferences): Promise<boolean> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
      .from('teacher_profiles')
      .update({ dashboard_preferences: prefs })
      .eq('id', user.id);

    if (error) {
      console.error('updateDashboardPreferences error:', error.message);
      return false;
    }
    return true;
  },

  async getClassAssignments(): Promise<ClassAssignment[]> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('class_assignments')
      .select('*')
      .eq('teacher_id', user.id)
      .order('kelas', { ascending: true });

    if (error) {
      console.error('getClassAssignments error:', error.message);
      return [];
    }
    return data || [];
  },

  async addClassAssignment(assignment: Pick<ClassAssignment, 'kelas' | 'mata_pelajaran' | 'tahun_ajaran' | 'semester'>): Promise<boolean> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
      .from('class_assignments')
      .insert({ ...assignment, teacher_id: user.id, is_active: true });

    if (error) {
      console.error('addClassAssignment error:', error.message);
      return false;
    }
    return true;
  },

  async toggleClassActive(id: string, is_active: boolean): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase
      .from('class_assignments')
      .update({ is_active })
      .eq('id', id);

    if (error) {
      console.error('toggleClassActive error:', error.message);
      return false;
    }
    return true;
  },

  async deleteClassAssignment(id: string): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase
      .from('class_assignments')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('deleteClassAssignment error:', error.message);
      return false;
    }
    return true;
  },
};
