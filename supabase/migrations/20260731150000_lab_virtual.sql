-- ─── Lab Virtual ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.lab_virtual (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id   UUID        REFERENCES auth.users(id) ON DELETE CASCADE,
  materi       TEXT        NOT NULL DEFAULT '',
  kelas        TEXT        NOT NULL DEFAULT '',
  platform     TEXT        NOT NULL DEFAULT '',
  tautan       TEXT        NOT NULL DEFAULT '',
  catatan      TEXT        NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_lab_virtual_teacher_id ON public.lab_virtual(teacher_id);
CREATE INDEX IF NOT EXISTS idx_lab_virtual_kelas      ON public.lab_virtual(kelas);

-- ─── Updated-at trigger ──────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.set_lab_virtual_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lab_virtual_updated_at ON public.lab_virtual;
CREATE TRIGGER trg_lab_virtual_updated_at
  BEFORE UPDATE ON public.lab_virtual
  FOR EACH ROW EXECUTE FUNCTION public.set_lab_virtual_updated_at();

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE public.lab_virtual ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "teachers_manage_own_lab_virtual" ON public.lab_virtual;
CREATE POLICY "teachers_manage_own_lab_virtual"
  ON public.lab_virtual
  FOR ALL
  TO authenticated
  USING  (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());
