import { createClient } from '@supabase/supabase-js';

// Helper: Ambil Env secara aman
const getEnv = (key: string): string | undefined => {
  let val: string | undefined;
  
  // 1. Cek Runtime Injection (Produksi/Node.js)
  // @ts-ignore
  if (typeof window !== 'undefined' && window.__RUNTIME_ENV__ && window.__RUNTIME_ENV__[key]) {
    // @ts-ignore
    val = window.__RUNTIME_ENV__[key];
    console.log(`[SupabaseClient] Loaded ${key} from window.__RUNTIME_ENV__`);
  }
  
  // 2. Cek Vite Build Time (Local Dev)
  // @ts-ignore
  else if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    // @ts-ignore
    val = import.meta.env[key];
    console.log(`[SupabaseClient] Loaded ${key} from import.meta.env`);
  } 
  
  // 3. Cek process.env (Node.js / Build Time fallback)
  // @ts-ignore
  else if (typeof process !== 'undefined' && process.env && process.env[key]) {
    // @ts-ignore
    val = process.env[key];
    console.log(`[SupabaseClient] Loaded ${key} from process.env`);
  }
  
  else {
    console.warn(`[SupabaseClient] Failed to load ${key}`);
  }
  
  return val;
};

const supabaseUrl = getEnv('VITE_SUPABASE_URL');
const supabaseAnonKey = getEnv('VITE_SUPABASE_ANON_KEY');

// Validasi Ketat
export const isSupabaseConfigured = 
  !!supabaseUrl && 
  !!supabaseAnonKey && 
  supabaseUrl !== 'undefined' && 
  supabaseUrl.includes('supabase.co'); // Pastikan format URL benar

if (!isSupabaseConfigured) {
  console.error("CRITICAL: Supabase Config Missing or Invalid.");
  console.log("Current URL:", supabaseUrl);
  // Jangan gunakan placeholder, biarkan crash atau null agar AuthContext tau ada error
}

// Create Client
// Fallback to dummy values if config is missing to prevent crash on load.
// The app will check isSupabaseConfigured and show an error screen instead of using this client.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined
    }
  }
);