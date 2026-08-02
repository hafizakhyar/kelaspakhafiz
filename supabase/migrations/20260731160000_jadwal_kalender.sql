-- Migration: Jadwal Pelajaran and Kalender Akademik
-- Timestamp: 20260731160000

CREATE TABLE IF NOT EXISTS public.jadwal_pelajaran (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 5),
  hari TEXT NOT NULL,
  jam TEXT NOT NULL,
  mata_pelajaran TEXT NOT NULL,
  kelas TEXT NOT NULL,
  ruang TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.akademik_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tanggal DATE NOT NULL,
  judul TEXT NOT NULL,
  tipe TEXT NOT NULL CHECK (tipe IN ('UTS', 'UAS', 'Libur', 'Rapat', 'Agenda')),
  deskripsi TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jadwal_day ON public.jadwal_pelajaran(day_of_week, jam);
CREATE INDEX IF NOT EXISTS idx_akademik_tanggal ON public.akademik_events(tanggal);

ALTER TABLE public.jadwal_pelajaran ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.akademik_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "open_access_jadwal" ON public.jadwal_pelajaran;
CREATE POLICY "open_access_jadwal" ON public.jadwal_pelajaran FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "open_access_akademik_events" ON public.akademik_events;
CREATE POLICY "open_access_akademik_events" ON public.akademik_events FOR ALL TO public USING (true) WITH CHECK (true);

DROP TRIGGER IF EXISTS set_jadwal_updated_at ON public.jadwal_pelajaran;
CREATE TRIGGER set_jadwal_updated_at
  BEFORE UPDATE ON public.jadwal_pelajaran
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_akademik_updated_at ON public.akademik_events;
CREATE TRIGGER set_akademik_updated_at
  BEFORE UPDATE ON public.akademik_events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.jadwal_pelajaran (day_of_week, hari, jam, mata_pelajaran, kelas, ruang)
VALUES
  (1, 'Senin', '07:00 - 08:30', 'Kimia', 'X IPA 1', 'Lab 1'),
  (1, 'Senin', '08:40 - 10:10', 'Fisika', 'X IPA 2', 'Lab 2'),
  (2, 'Selasa', '07:00 - 08:30', 'Matematika', 'XI IPA 1', 'Ruang 3'),
  (3, 'Rabu', '10:30 - 12:00', 'Biologi', 'XI IPA 2', 'Lab 3'),
  (4, 'Kamis', '13:00 - 14:30', 'Kimia', 'XII IPA 1', 'Lab 1'),
  (5, 'Jumat', '14:40 - 16:10', 'Kimia', 'X IPA 1', 'Lab 1');

INSERT INTO public.akademik_events (tanggal, judul, tipe, deskripsi)
VALUES
  ('2026-09-15', 'Ujian Tengah Semester Kimia', 'UTS', 'UTS untuk kelas X IPA 1 dan X IPA 2.'),
  ('2026-10-10', 'Libur Nasional', 'Libur', 'Hari Maulid Nabi Muhammad SAW.'),
  ('2026-11-05', 'Rapat Guru Semester', 'Rapat', 'Rapat evaluasi pembelajaran dan ujian.'),
  ('2026-12-20', 'Ujian Akhir Semester', 'UAS', 'UAS akhir semester ganjil.');
