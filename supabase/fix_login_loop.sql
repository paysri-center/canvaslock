
-- =========================================================
-- SCRIPT PERBAIKAN FINAL: LOGIN LOOP & PROFILE TRIGGER
-- Jalankan ini untuk memperbaiki masalah redirect setelah login.
-- =========================================================

BEGIN;

-- LANGKAH 1: Buat fungsi yang akan dijalankan oleh trigger.
-- Fungsi ini akan meng-copy user baru dari auth.users ke public.profiles.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Masukkan data user baru ke tabel profiles kita
  INSERT INTO public.profiles (id, email, full_name, quota_limit, quota_used, project_limit)
  VALUES (
    new.id,
    new.email,
    -- Ambil nama lengkap dari metadata pendaftaran, atau gunakan 'New User' sebagai default
    COALESCE(new.raw_user_meta_data->>'full_name', 'New User'),
    0, -- Default Quota Limit (bisa diubah sesuai paket gratis)
    0, -- Default Quota Used
    1  -- Default Project Limit
  )
  -- Jika user sudah ada (kasus yang sangat jarang), jangan lakukan apa-apa untuk menghindari error
  ON CONFLICT (id) DO NOTHING;
  
  RETURN new;
END;
$$;


-- LANGKAH 2: Pasang trigger ke tabel auth.users.
-- Trigger ini akan menjalankan fungsi handle_new_user() SETELAH user baru berhasil dibuat (AFTER INSERT).
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users; -- Hapus trigger lama jika ada untuk kebersihan
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- LANGKAH 3: "BACKFILL" - Perbaiki user yang sudah terlanjur daftar.
-- Script ini mencari semua user di tabel auth.users yang BELUM ADA di tabel public.profiles, lalu menyalinnya.
INSERT INTO public.profiles (id, email, full_name, quota_limit, quota_used, project_limit)
SELECT 
    id, 
    email, 
    COALESCE(raw_user_meta_data->>'full_name', 'User'),
    0,
    0,
    1
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles);

COMMIT;

-- Pesan sukses untuk Anda
SELECT 'SUCCESS: Trigger profil otomatis berhasil dipasang dan user yang ada telah diperbaiki.' as status;
