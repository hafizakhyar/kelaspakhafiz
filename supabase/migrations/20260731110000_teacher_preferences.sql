-- Migration: teacher_preferences & class_assignments
-- Timestamp: 20260731110000

-- 1. Add preferences column to teacher_profiles if not exists
ALTER TABLE public.teacher_profiles
ADD COLUMN IF NOT EXISTS phone TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS bio TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS dashboard_preferences JSONB DEFAULT '{}'::jsonb;

-- 2. Create class_assignments table
CREATE TABLE IF NOT EXISTS public.class_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES public.teacher_profiles(id) ON DELETE CASCADE,
    kelas TEXT NOT NULL,
    mata_pelajaran TEXT NOT NULL DEFAULT 'Kimia',
    tahun_ajaran TEXT NOT NULL DEFAULT '2026/2027',
    semester TEXT NOT NULL DEFAULT 'Ganjil',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Indexes
CREATE INDEX IF NOT EXISTS idx_class_assignments_teacher_id ON public.class_assignments(teacher_id);
CREATE INDEX IF NOT EXISTS idx_class_assignments_kelas ON public.class_assignments(kelas);
CREATE UNIQUE INDEX IF NOT EXISTS idx_class_assignments_unique ON public.class_assignments(teacher_id, kelas, tahun_ajaran, semester);

-- 4. Enable RLS
ALTER TABLE public.class_assignments ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
DROP POLICY IF EXISTS "teachers_manage_own_class_assignments" ON public.class_assignments;
CREATE POLICY "teachers_manage_own_class_assignments"
ON public.class_assignments
FOR ALL
TO authenticated
USING (teacher_id = auth.uid())
WITH CHECK (teacher_id = auth.uid());

-- 6. updated_at trigger for class_assignments
CREATE OR REPLACE FUNCTION public.set_class_assignments_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS class_assignments_updated_at ON public.class_assignments;
CREATE TRIGGER class_assignments_updated_at
    BEFORE UPDATE ON public.class_assignments
    FOR EACH ROW
    EXECUTE FUNCTION public.set_class_assignments_updated_at();

-- 7. Seed class assignments for demo teacher (Pak Hafiz)
DO $$
DECLARE
    teacher_id UUID;
BEGIN
    SELECT id INTO teacher_id FROM public.teacher_profiles WHERE email = 'hafiz@adminguru.id' LIMIT 1;
    IF teacher_id IS NOT NULL THEN
        INSERT INTO public.class_assignments (teacher_id, kelas, mata_pelajaran, tahun_ajaran, semester, is_active)
        VALUES
            (teacher_id, 'X IPA 1', 'Kimia', '2026/2027', 'Ganjil', true),
            (teacher_id, 'X IPA 2', 'Kimia', '2026/2027', 'Ganjil', true),
            (teacher_id, 'XI IPA 1', 'Kimia', '2026/2027', 'Ganjil', true),
            (teacher_id, 'XI IPA 2', 'Kimia', '2026/2027', 'Ganjil', true),
            (teacher_id, 'XII IPA', 'Kimia', '2026/2027', 'Ganjil', true)
        ON CONFLICT (teacher_id, kelas, tahun_ajaran, semester) DO NOTHING;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Seed class assignments skipped: %', SQLERRM;
END $$;
