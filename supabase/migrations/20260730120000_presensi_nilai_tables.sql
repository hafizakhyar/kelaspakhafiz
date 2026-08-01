-- Migration: Presensi (Attendance) and Nilai (Grades) tables for Kelas Pak Hafiz
-- Timestamp: 20260730120000

-- ============================================================
-- 1. TABLES
-- ============================================================

-- Siswa (Students) master table
CREATE TABLE IF NOT EXISTS public.siswa (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  no INTEGER NOT NULL,
  nama TEXT NOT NULL,
  nis TEXT NOT NULL,
  kelas TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Presensi (Attendance) table
CREATE TABLE IF NOT EXISTS public.presensi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  kelas TEXT NOT NULL,
  tanggal DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('H', 'I', 'S', 'A')),
  keterangan TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Nilai (Grades) table
CREATE TABLE IF NOT EXISTS public.nilai (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  kelas TEXT NOT NULL,
  mapel TEXT NOT NULL DEFAULT 'Kimia',
  semester TEXT NOT NULL DEFAULT 'ganjil-2026',
  nh1 NUMERIC(5,2),
  nh2 NUMERIC(5,2),
  nh3 NUMERIC(5,2),
  uts NUMERIC(5,2),
  uas NUMERIC(5,2),
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_siswa_kelas ON public.siswa(kelas);
CREATE INDEX IF NOT EXISTS idx_presensi_kelas_tanggal ON public.presensi(kelas, tanggal);
CREATE INDEX IF NOT EXISTS idx_presensi_siswa_id ON public.presensi(siswa_id);
CREATE INDEX IF NOT EXISTS idx_nilai_kelas_mapel_semester ON public.nilai(kelas, mapel, semester);
CREATE INDEX IF NOT EXISTS idx_nilai_siswa_id ON public.nilai(siswa_id);

-- Unique constraint: one attendance record per student per date
CREATE UNIQUE INDEX IF NOT EXISTS idx_presensi_unique ON public.presensi(siswa_id, tanggal);

-- Unique constraint: one grade record per student per subject per semester
CREATE UNIQUE INDEX IF NOT EXISTS idx_nilai_unique ON public.nilai(siswa_id, mapel, semester);

-- ============================================================
-- 3. UPDATED_AT TRIGGER FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

-- ============================================================
-- 4. ENABLE RLS
-- ============================================================

ALTER TABLE public.siswa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presensi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nilai ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 5. RLS POLICIES (open access - teacher app, no auth required)
-- ============================================================

DROP POLICY IF EXISTS "open_access_siswa" ON public.siswa;
CREATE POLICY "open_access_siswa" ON public.siswa FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "open_access_presensi" ON public.presensi;
CREATE POLICY "open_access_presensi" ON public.presensi FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "open_access_nilai" ON public.nilai;
CREATE POLICY "open_access_nilai" ON public.nilai FOR ALL TO public USING (true) WITH CHECK (true);

-- ============================================================
-- 6. TRIGGERS
-- ============================================================

DROP TRIGGER IF EXISTS set_presensi_updated_at ON public.presensi;
CREATE TRIGGER set_presensi_updated_at
  BEFORE UPDATE ON public.presensi
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_nilai_updated_at ON public.nilai;
CREATE TRIGGER set_nilai_updated_at
  BEFORE UPDATE ON public.nilai
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- 7. SEED DATA - Students per class
-- ============================================================

DO $$
DECLARE
  kelas_list TEXT[] := ARRAY['X IPA 1', 'X IPA 2', 'XI IPA 1', 'XI IPA 2', 'XII IPA'];
  nama_x_ipa1 TEXT[] := ARRAY[
    'Adinda Putri Rahayu', 'Ahmad Fauzi Ramadhan', 'Anisa Nur Fadilah', 'Bagas Pratama',
    'Bunga Citra Lestari', 'Dani Kurniawan', 'Dewi Anggraini', 'Eko Saputra',
    'Fadila Rahma', 'Farhan Aditya', 'Gilang Ramadhan', 'Hana Safitri',
    'Ibnu Hajar', 'Indri Permatasari', 'Joko Susilo', 'Karina Maharani',
    'Luthfi Hidayat', 'Maya Sari', 'Muhammad Rizky', 'Nadia Putri',
    'Nurul Hidayah', 'Oscar Pratama', 'Putri Amalia', 'Rafi Ahmad',
    'Rina Wulandari', 'Siti Aminah', 'Taufik Hidayat', 'Umar Faruq',
    'Vina Aulia', 'Wahyu Setiawan'
  ];
  nama_x_ipa2 TEXT[] := ARRAY[
    'Alya Maharani', 'Bintang Perkasa', 'Citra Dewi', 'Dimas Prasetyo',
    'Elsa Fitriani', 'Fajar Nugroho', 'Gina Permata', 'Hendra Gunawan',
    'Intan Nuraini', 'Jefri Santoso', 'Kiki Amelia', 'Lukman Hakim',
    'Mira Andriani', 'Nando Wijaya', 'Okta Ramadhani', 'Prita Lestari',
    'Qori Nabilah', 'Rangga Aditya', 'Sari Wulandari', 'Tegar Pratama',
    'Ulfa Nadia', 'Vicky Setiawan', 'Winda Sari', 'Xena Aulia',
    'Yogi Prasetyo', 'Zahra Amalia', 'Aldi Nugraha', 'Bella Safitri',
    'Candra Kusuma', 'Dita Permatasari'
  ];
  nama_xi_ipa1 TEXT[] := ARRAY[
    'Agus Santoso', 'Aini Rahmawati', 'Bayu Aditya', 'Cici Andriani',
    'Deni Firmansyah', 'Eka Fitriani', 'Fandi Ahmad', 'Gita Puspita',
    'Haris Munandar', 'Irma Suryani', 'Jaka Tarub', 'Kartika Sari',
    'Lina Marlina', 'Maman Suparman', 'Neni Susilawati', 'Oki Setiawan',
    'Pandu Wibowo', 'Qila Rahmawati', 'Rizal Fadillah', 'Siska Amalia',
    'Toni Setiawan', 'Umi Kalsum', 'Veni Ratnasari', 'Wawan Kurniawan',
    'Xena Pratiwi', 'Yayan Sofyan', 'Zaki Rahman', 'Aditya Nugraha',
    'Bella Ramadhani', 'Candra Wijaya'
  ];
  nama_xi_ipa2 TEXT[] := ARRAY[
    'Andi Saputra', 'Annisa Rahmawati', 'Bambang Purnomo', 'Cindy Aulia',
    'Dodi Setiawan', 'Elisa Putri', 'Feri Kurniawan', 'Gina Lestari',
    'Hafiz Ramadhan', 'Ika Susilawati', 'Jajang Suryana', 'Kiki Kurniasih',
    'Lilis Suryani', 'Maulana Yusuf', 'Nita Rahayu', 'Opi Andriyani',
    'Prima Wijaya', 'Qori Ramadhani', 'Rendi Prasetyo', 'Siti Rohimah',
    'Teguh Santoso', 'Uci Rahayu', 'Vega Nugraha', 'Wulan Sari',
    'Xandra Pratama', 'Yudha Aditya', 'Zulfa Amalia', 'Adnan Fauzi',
    'Bela Kusuma', 'Chandra Saputra'
  ];
  nama_xii_ipa TEXT[] := ARRAY[
    'Ade Irawan', 'Andini Rahayu', 'Budi Santoso', 'Cahya Ningrum',
    'Dika Prasetyo', 'Erni Susanti', 'Faisal Akbar', 'Gema Prabowo',
    'Hesti Wulandari', 'Imam Syafii', 'Juliana Putri', 'Krisna Bayu',
    'Laila Nurhayati', 'Miko Setiawan', 'Nurul Aini', 'Oscar Wijaya',
    'Peni Rahayu', 'Qasim Fathurrahman', 'Riska Amalia', 'Sandi Kurniawan',
    'Tia Ramadhani', 'Ucup Supriatna', 'Vira Andriani', 'Wendi Gunawan',
    'Xena Kusuma', 'Yuli Astuti', 'Zainab Rahmawati', 'Agung Wibowo',
    'Bintari Sari', 'Catur Setiadi'
  ];
  all_names TEXT[][];
  i INTEGER;
  j INTEGER;
  kelas_name TEXT;
  nama_list TEXT[];
  siswa_uuid UUID;
BEGIN
  all_names := ARRAY[nama_x_ipa1, nama_x_ipa2, nama_xi_ipa1, nama_xi_ipa2, nama_xii_ipa];

  FOR i IN 1..array_length(kelas_list, 1) LOOP
    kelas_name := kelas_list[i];
    nama_list := all_names[i];

    -- Only insert if no students exist for this class
    IF NOT EXISTS (SELECT 1 FROM public.siswa WHERE kelas = kelas_name LIMIT 1) THEN
      FOR j IN 1..array_length(nama_list, 1) LOOP
        INSERT INTO public.siswa (id, no, nama, nis, kelas)
        VALUES (
          gen_random_uuid(),
          j,
          nama_list[j],
          (2024000 + j)::TEXT,
          kelas_name
        )
        ON CONFLICT DO NOTHING;
      END LOOP;
    END IF;
  END LOOP;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Seed data error: %', SQLERRM;
END $$;
