
-- =================================================================
-- SCRIPT PERBAIKAN: SYSTEM CONFIG (MODE DEVELOPER)
-- Jalankan ini untuk mengatasi masalah "Loading Terus" saat save setting
-- =================================================================

BEGIN;

-- 1. Pastikan tabel ada
CREATE TABLE IF NOT EXISTS public.system_config (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable RLS
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

-- 3. Hapus policy lama yang mungkin membatasi akses (hanya admin)
DROP POLICY IF EXISTS "Admins manage system config" ON public.system_config;
DROP POLICY IF EXISTS "Authenticated users manage system config" ON public.system_config;

-- 4. BUAT POLICY BARU (PERMISSIVE - UNTUK TESTING/DEV)
-- Mengizinkan siapa saja yang sudah login (authenticated) untuk melihat dan mengedit config
-- PENTING: Nanti saat production, ubah ini kembali ke "public.is_admin()"
CREATE POLICY "Authenticated users manage system config" ON public.system_config
    FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

COMMIT;

SELECT 'SUCCESS: Tabel system_config diperbaiki. Coba Save Setting lagi.' as status;
