// Fix: Replaced the vite/client reference with an explicit type definition for ImportMetaEnv
// to resolve "Cannot find type definition file for 'vite/client'".
// This manual definition includes both standard Vite variables and project-specific variables.
interface ImportMetaEnv {
  // Standard Vite environment variables
  readonly BASE_URL: string;
  readonly MODE: string;
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly SSR: boolean;

  // Custom environment variables
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
