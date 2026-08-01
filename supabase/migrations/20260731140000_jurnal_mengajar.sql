-- ─── Jurnal Mengajar ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.jurnal_mengajar (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id   UUID        REFERENCES auth.users(id) ON DELETE CASCADE,
  tanggal      DATE        NOT NULL,
  kelas        TEXT        NOT NULL,
  bab          TEXT        NOT NULL DEFAULT '',
  materi       TEXT        NOT NULL DEFAULT '',
  kegiatan     TEXT        NOT NULL DEFAULT '',
  catatan      TEXT        NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jurnal_mengajar_teacher_id ON public.jurnal_mengajar(teacher_id);
CREATE INDEX IF NOT EXISTS idx_jurnal_mengajar_tanggal    ON public.jurnal_mengajar(tanggal);
CREATE INDEX IF NOT EXISTS idx_jurnal_mengajar_kelas      ON public.jurnal_mengajar(kelas);

-- ─── Updated-at trigger ──────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.set_jurnal_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_jurnal_updated_at ON public.jurnal_mengajar;
CREATE TRIGGER trg_jurnal_updated_at
  BEFORE UPDATE ON public.jurnal_mengajar
  FOR EACH ROW EXECUTE FUNCTION public.set_jurnal_updated_at();

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE public.jurnal_mengajar ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "teachers_manage_own_jurnal" ON public.jurnal_mengajar;
CREATE POLICY "teachers_manage_own_jurnal"
  ON public.jurnal_mengajar
  FOR ALL
  TO authenticated
  USING  (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());
