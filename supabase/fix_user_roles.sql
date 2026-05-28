
-- =========================================================
-- SCRIPT PERBAIKAN DATABASE (Jalankan di SQL Editor Supabase)
-- 1. Mengisi tabel user_roles untuk user yang sudah ada
-- 2. Membuat trigger agar user baru otomatis dapat role 'user'
-- =========================================================

BEGIN;

-- 1. Pastikan tabel roles ada
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('superadmin', 'user')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 2. Isi Role untuk User yang SUDAH ADA tapi belum punya role
-- Default ke 'user' (bukan admin)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'user'
FROM auth.users
WHERE id NOT IN (SELECT user_id FROM public.user_roles);

-- 3. Hapus trigger lama jika ada (untuk update)
DROP TRIGGER IF EXISTS on_auth_user_created_roles ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user_role();

-- 4. Buat Fungsi Trigger Baru
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Masukkan default role 'user'
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, 'user')
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN new;
END;
$$;

-- 5. Pasang Trigger ke tabel Auth
CREATE TRIGGER on_auth_user_created_roles
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user_role();

-- 6. Kebijakan Keamanan (Policy) agar tidak error saat baca role
DROP POLICY IF EXISTS "Anyone can read roles" ON public.user_roles;
CREATE POLICY "Anyone can read roles" ON public.user_roles
    FOR SELECT USING (true); -- Izinkan baca (read-only) untuk semua user login agar UI tidak error

COMMIT;

SELECT 'SUCCESS: User Roles diperbaiki dan Trigger dipasang.' as status;
