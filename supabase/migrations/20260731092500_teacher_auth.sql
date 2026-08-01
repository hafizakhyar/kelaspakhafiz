-- Teacher Auth Migration
-- Creates teacher_profiles table, trigger, RLS, and demo account

-- 1. Create teacher_profiles table
CREATE TABLE IF NOT EXISTS public.teacher_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL DEFAULT '',
    mata_pelajaran TEXT NOT NULL DEFAULT 'Kimia',
    sekolah TEXT NOT NULL DEFAULT '',
    avatar_url TEXT DEFAULT '',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Index
CREATE INDEX IF NOT EXISTS idx_teacher_profiles_id ON public.teacher_profiles(id);
CREATE INDEX IF NOT EXISTS idx_teacher_profiles_email ON public.teacher_profiles(email);

-- 3. Trigger function to auto-create teacher_profiles on signup
CREATE OR REPLACE FUNCTION public.handle_new_teacher()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.teacher_profiles (id, email, full_name, mata_pelajaran, sekolah, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'mata_pelajaran', 'Kimia'),
        COALESCE(NEW.raw_user_meta_data->>'sekolah', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

-- 4. Enable RLS
ALTER TABLE public.teacher_profiles ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
DROP POLICY IF EXISTS "teachers_manage_own_profile" ON public.teacher_profiles;
CREATE POLICY "teachers_manage_own_profile"
ON public.teacher_profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- 6. updated_at trigger
CREATE OR REPLACE FUNCTION public.set_teacher_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS teacher_profiles_updated_at ON public.teacher_profiles;
CREATE TRIGGER teacher_profiles_updated_at
    BEFORE UPDATE ON public.teacher_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.set_teacher_updated_at();

-- 7. Auth trigger
DROP TRIGGER IF EXISTS on_auth_teacher_created ON auth.users;
CREATE TRIGGER on_auth_teacher_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_teacher();

-- 8. Demo teacher account
DO $$
DECLARE
    teacher_uuid UUID := gen_random_uuid();
BEGIN
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES (
        teacher_uuid,
        '00000000-0000-0000-0000-000000000000',
        'authenticated',
        'authenticated',
        'hafiz@adminguru.id',
        crypt('guru1234', gen_salt('bf', 10)),
        now(),
        now(),
        now(),
        jsonb_build_object('full_name', 'Pak Hafiz', 'mata_pelajaran', 'Kimia', 'sekolah', 'SMA Negeri 1'),
        jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
        false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null
    )
    ON CONFLICT (id) DO NOTHING;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Demo teacher account creation skipped: %', SQLERRM;
END $$;
