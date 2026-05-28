
-- =================================================================
-- SCRIPT PERBAIKAN: JADIKAN USER SEBAGAI SUPER ADMIN
-- Jalankan script ini di Supabase Dashboard -> SQL Editor
-- =================================================================

-- 1. Pastikan tabel system_config ada dan memiliki policy yang benar
CREATE TABLE IF NOT EXISTS public.system_config (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama untuk menghindari konflik
DROP POLICY IF EXISTS "Admins manage system config" ON public.system_config;

-- Buat Policy baru: Hanya Super Admin yang bisa Insert/Update
CREATE POLICY "Admins manage system config" ON public.system_config
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 2. KONFIGURASI SUPER ADMIN OTOMATIS
-- Ganti 'EMAIL_ANDA_DISINI' dengan email yang Anda gunakan login di App
-- Contoh: 'budi@gmail.com'

DO $$
DECLARE
    target_email TEXT := 'GANTI_DENGAN_EMAIL_LOGIN_ANDA'; -- <--- GANTI INI DENGAN EMAIL ANDA
    target_user_id UUID;
BEGIN
    -- Mencari ID user berdasarkan email
    SELECT id INTO target_user_id FROM auth.users WHERE email = target_email;

    IF target_user_id IS NOT NULL THEN
        -- Masukkan atau Update role menjadi superadmin
        INSERT INTO public.user_roles (user_id, role)
        VALUES (target_user_id, 'superadmin')
        ON CONFLICT (user_id) DO UPDATE SET role = 'superadmin';
        
        RAISE NOTICE 'User % berhasil dijadikan Super Admin.', target_email;
    ELSE
        -- Jika email belum diganti atau user tidak ditemukan
        -- OPSI ALTERNATIF: Jadikan SEMUA user saat ini sebagai superadmin (Hanya untuk Dev/Test)
        UPDATE public.user_roles SET role = 'superadmin';
        RAISE NOTICE 'PERHATIAN: Email spesifik tidak ditemukan. Semua user di tabel user_roles diupdate jadi superadmin.';
    END IF;
END $$;

-- 3. Cek hasilnya
SELECT * FROM public.user_roles;
