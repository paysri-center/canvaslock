
-- =========================================================
-- CANVASLOCK DATABASE SETUP V8.7 (SYSTEM CONFIG & FIXES)
-- 1. Enable pgcrypto extension
-- 2. Anti-Recursion Policies
-- 3. User Roles Management
-- 4. Quota & License Logic
-- 5. System Configuration Table (NEW)
-- =========================================================

BEGIN;

-- 0. EXTENSIONS
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. CLEANUP
DROP POLICY IF EXISTS "Users view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins manage all profiles" ON public.profiles;

DROP POLICY IF EXISTS "Read own role" ON public.user_roles;
DROP POLICY IF EXISTS "Users read own role" ON public.user_roles;
DROP POLICY IF EXISTS "Admins read all roles" ON public.user_roles;

DROP FUNCTION IF EXISTS public.has_role(text) CASCADE;
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;
DROP FUNCTION IF EXISTS public.get_my_profile() CASCADE;
DROP FUNCTION IF EXISTS public.create_licenses_and_update_quota(UUID, UUID, INTEGER, TEXT, TEXT, TEXT) CASCADE;

-- 2. TABEL USER ROLES
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('superadmin', 'user')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. TABEL SYSTEM CONFIG (NEW - FIX FOR ERROR PGRST205)
CREATE TABLE IF NOT EXISTS public.system_config (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

-- 4. CORE SECURITY FUNCTIONS
CREATE OR REPLACE FUNCTION public.has_role(required_role text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE
  current_role text;
BEGIN
  SELECT role INTO current_role FROM public.user_roles WHERE user_id = auth.uid();
  RETURN (current_role = required_role);
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN
  RETURN public.has_role('superadmin');
END;
$$;

GRANT EXECUTE ON FUNCTION public.has_role(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- 5. POLICIES (ATURAN AKSES)

-- Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins manage all profiles" ON public.profiles FOR ALL USING (public.is_admin());

-- User Roles
CREATE POLICY "Users read own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins read all roles" ON public.user_roles FOR SELECT USING (public.is_admin());

-- Projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own projects" ON public.projects;
DROP POLICY IF EXISTS "Admins view all projects" ON public.projects;
CREATE POLICY "Users manage own projects" ON public.projects FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Admins view all projects" ON public.projects FOR SELECT USING (public.is_admin());

-- Licenses
ALTER TABLE public.licenses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own project licenses" ON public.licenses;
DROP POLICY IF EXISTS "Admins manage all licenses" ON public.licenses;
CREATE POLICY "Users manage own project licenses" ON public.licenses FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = public.licenses.project_id AND owner_id = auth.uid())
);
CREATE POLICY "Admins manage all licenses" ON public.licenses FOR ALL USING (public.is_admin());

-- System Config Policies (Only Admins)
DROP POLICY IF EXISTS "Admins manage system config" ON public.system_config;
CREATE POLICY "Admins manage system config" ON public.system_config
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 6. RPC FUNCTIONS
CREATE OR REPLACE FUNCTION get_my_profile()
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE
  _profile record;
  _role text;
BEGIN
  SELECT * INTO _profile FROM public.profiles WHERE id = auth.uid();
  
  IF _profile IS NULL THEN
      INSERT INTO public.profiles (id, email, full_name, quota_limit, project_limit)
      VALUES (auth.uid(), (SELECT email FROM auth.users WHERE id = auth.uid()), 'New User', 0, 1)
      RETURNING * INTO _profile;
  END IF;

  SELECT role INTO _role FROM public.user_roles WHERE user_id = auth.uid();
  
  RETURN json_build_object(
      'id', _profile.id,
      'email', _profile.email,
      'full_name', _profile.full_name,
      'quota_limit', _profile.quota_limit,
      'quota_used', _profile.quota_used,
      'project_limit', _profile.project_limit,
      'created_at', _profile.created_at,
      'updated_at', _profile.updated_at,
      'is_super_admin', (_role = 'superadmin') 
  );
END;
$$;
GRANT EXECUTE ON FUNCTION public.get_my_profile() TO authenticated;

CREATE OR REPLACE FUNCTION create_licenses_and_update_quota(
  p_user_id UUID, p_project_id UUID, p_quantity INTEGER, p_format_type TEXT, p_client_name TEXT, p_client_email TEXT
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE
  v_quota_limit INTEGER; v_quota_used INTEGER; v_is_admin BOOLEAN; v_project_max_devices INTEGER; i INTEGER; v_key TEXT;
BEGIN
  v_is_admin := public.is_admin(); 

  SELECT quota_limit, quota_used INTO v_quota_limit, v_quota_used FROM public.profiles WHERE id = p_user_id;

  IF NOT v_is_admin AND (v_quota_used + p_quantity > v_quota_limit) THEN
    RAISE EXCEPTION 'Insufficient quota';
  END IF;

  SELECT max_devices INTO v_project_max_devices FROM public.projects WHERE id = p_project_id;

  FOR i IN 1..p_quantity LOOP
    v_key := encode(gen_random_bytes(8), 'hex');
    INSERT INTO public.licenses (project_id, license_key, format_type, client_name, client_email, max_devices)
    VALUES (p_project_id, v_key, p_format_type, p_client_name, p_client_email, COALESCE(v_project_max_devices, 1));
  END LOOP;

  IF NOT v_is_admin THEN
    UPDATE public.profiles SET quota_used = quota_used + p_quantity WHERE id = p_user_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION delete_license_and_refund_quota(p_license_id UUID, p_user_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN
  DELETE FROM public.licenses WHERE id = p_license_id;
  IF NOT public.is_admin() THEN
    UPDATE public.profiles SET quota_used = GREATEST(0, quota_used - 1) WHERE id = p_user_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION add_quota_balance(p_user_id UUID, p_amount INTEGER)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN UPDATE public.profiles SET quota_limit = quota_limit + p_amount WHERE id = p_user_id; END;
$$;

COMMIT;

SELECT 'SUCCESS: Database V8.7 Applied. System Config Table Created.' as status;
