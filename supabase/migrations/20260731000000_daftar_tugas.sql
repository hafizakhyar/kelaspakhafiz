-- Migration: daftar_tugas module
-- Adds task management with status tracking and deadline reminders per kelas

CREATE TABLE IF NOT EXISTS public.daftar_tugas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  deskripsi TEXT,
  kelas TEXT NOT NULL,
  deadline DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Belum Dikumpulkan',
  mata_pelajaran TEXT NOT NULL DEFAULT 'Kimia',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT daftar_tugas_status_check CHECK (
    status IN ('Belum Dikumpulkan', 'Perlu Diperiksa', 'Sudah Dinilai')
  )
);

CREATE INDEX IF NOT EXISTS idx_daftar_tugas_kelas ON public.daftar_tugas(kelas);
CREATE INDEX IF NOT EXISTS idx_daftar_tugas_status ON public.daftar_tugas(status);
CREATE INDEX IF NOT EXISTS idx_daftar_tugas_deadline ON public.daftar_tugas(deadline);

ALTER TABLE public.daftar_tugas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "open_access_daftar_tugas" ON public.daftar_tugas;
CREATE POLICY "open_access_daftar_tugas"
  ON public.daftar_tugas
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_daftar_tugas_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_daftar_tugas_updated_at ON public.daftar_tugas;
CREATE TRIGGER trg_daftar_tugas_updated_at
  BEFORE UPDATE ON public.daftar_tugas
  FOR EACH ROW
  EXECUTE FUNCTION public.update_daftar_tugas_updated_at();

-- Seed mock data using existing kelas from siswa table
DO $$
DECLARE
  kelas_list TEXT[];
  k TEXT;
BEGIN
  -- Get unique kelas from siswa table
  SELECT ARRAY_AGG(DISTINCT kelas ORDER BY kelas)
    INTO kelas_list
    FROM public.siswa;

  IF kelas_list IS NULL OR array_length(kelas_list, 1) = 0 THEN
    kelas_list := ARRAY['X IPA 1', 'X IPA 2', 'XI IPA 1'];
  END IF;

  FOREACH k IN ARRAY kelas_list LOOP
    INSERT INTO public.daftar_tugas (judul, deskripsi, kelas, deadline, status, mata_pelajaran)
    VALUES
      (
        'Laporan Praktikum Titrasi Asam Basa',
        'Buat laporan lengkap hasil praktikum titrasi asam basa meliputi tujuan, alat, bahan, prosedur, data, dan kesimpulan.',
        k,
        (CURRENT_DATE + INTERVAL '7 days')::DATE,
        'Belum Dikumpulkan',
        'Kimia'
      ),
      (
        'Soal Latihan Ikatan Kimia',
        'Kerjakan soal latihan bab ikatan kimia halaman 45-50 pada buku paket.',
        k,
        (CURRENT_DATE - INTERVAL '2 days')::DATE,
        'Perlu Diperiksa',
        'Kimia'
      ),
      (
        'Ulangan Harian Stoikiometri',
        'Ulangan harian materi stoikiometri mencakup konsep mol, massa molar, dan persamaan reaksi.',
        k,
        (CURRENT_DATE - INTERVAL '10 days')::DATE,
        'Sudah Dinilai',
        'Kimia'
      )
    ON CONFLICT DO NOTHING;
  END LOOP;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Seed data insertion failed: %', SQLERRM;
END $$;
