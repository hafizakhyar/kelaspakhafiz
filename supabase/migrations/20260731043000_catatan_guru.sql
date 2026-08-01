-- Migration: catatan_guru (Jurnal KBM)
-- Timestamp: 20260731043000

-- Table
CREATE TABLE IF NOT EXISTS public.catatan_guru (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tanggal DATE NOT NULL,
  kelas TEXT NOT NULL DEFAULT '',
  catatan_kelas TEXT NOT NULL DEFAULT '',
  perilaku_siswa TEXT NOT NULL DEFAULT '',
  pengingat_pribadi TEXT NOT NULL DEFAULT '',
  observasi_pembelajaran TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_catatan_guru_tanggal ON public.catatan_guru(tanggal DESC);
CREATE INDEX IF NOT EXISTS idx_catatan_guru_kelas ON public.catatan_guru(kelas);

-- Unique index: one entry per date+class combination
CREATE UNIQUE INDEX IF NOT EXISTS idx_catatan_guru_tanggal_kelas ON public.catatan_guru(tanggal, kelas);

-- updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_catatan_guru_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

-- Enable RLS
ALTER TABLE public.catatan_guru ENABLE ROW LEVEL SECURITY;

-- Open-access RLS (consistent with other tables in this project)
DROP POLICY IF EXISTS "catatan_guru_open_access" ON public.catatan_guru;
CREATE POLICY "catatan_guru_open_access"
ON public.catatan_guru
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Trigger
DROP TRIGGER IF EXISTS trg_catatan_guru_updated_at ON public.catatan_guru;
CREATE TRIGGER trg_catatan_guru_updated_at
  BEFORE UPDATE ON public.catatan_guru
  FOR EACH ROW
  EXECUTE FUNCTION public.set_catatan_guru_updated_at();
