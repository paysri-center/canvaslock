
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { Profile } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { apiService } from '../services/apiService';

interface AuthContextType {
  user: Profile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signUp: (fullName: string, email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  authError: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    // 1. Cek Konfigurasi Awal
    if (!isSupabaseConfigured) {
        console.error("AuthContext: Config Missing");
        setAuthError("Koneksi ke Database Gagal. Cek file .env di server.");
        setLoading(false);
        return;
    }

    const initAuth = async () => {
      try {
        // 2. Cek Session Supabase
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) throw sessionError;

        if (session?.user) {
            console.log("AuthContext: Session found for", session.user.email);
            // 3. Ambil Profile dari Database
            try {
                const profile = await apiService.getProfile();
                if (mounted) setUser(profile);
            } catch (err) {
                console.warn("AuthContext: Failed to load profile, using fallback", err);
                // Fallback jika tabel user_roles kosong atau error RLS
                if (mounted) {
                    setUser({
                        id: session.user.id,
                        email: session.user.email || "",
                        full_name: session.user.user_metadata?.full_name || "User",
                        is_super_admin: false, // Default ke user biasa jika error
                        quota_limit: 0,
                        quota_used: 0,
                        project_limit: 1,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    });
                }
            }
        } else {
            console.log("AuthContext: No active session");
        }
      } catch (e: any) {
        console.error("AuthContext Init Error:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initAuth();

    // Listener Perubahan Auth (Login/Logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(`Auth Event: ${event}`);
      if (event === 'SIGNED_IN' && session?.user) {
         setLoading(true);
         try {
             const profile = await apiService.getProfile();
             setUser(profile);
         } catch (e) {
             console.error("Auth Change Profile Error:", e);
             // Fallback minimal agar tidak logout
             setUser({
                id: session.user.id,
                email: session.user.email || "",
                full_name: "User",
                is_super_admin: false,
                quota_limit: 0,
                quota_used: 0,
                project_limit: 1,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
             });
         } finally {
             setLoading(false);
         }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, pass: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) throw error;
    // State user akan diupdate oleh onAuthStateChange
  };

  const signUp = async (fullName: string, email: string, pass: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const refreshUser = async () => {
      const profile = await apiService.getProfile();
      setUser(profile);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signUp, logout, refreshUser, authError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth error');
  return context;
};
