
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from './components/ui/Toaster';
import DashboardLayout from './components/layout/DashboardLayout';
import AuthLayout from './components/layout/AuthLayout';
import LoginPage from './components/pages/LoginPage';
import SignUpPage from './components/pages/SignUpPage';
import ForgotPasswordPage from './components/pages/ForgotPasswordPage';
import DashboardPage from './components/pages/DashboardPage';
import ProjectsPage from './components/pages/ProjectsPage';
import ProjectDetailPage from './components/pages/ProjectDetailPage';
import NewProjectPage from './components/pages/NewProjectPage';
import LicensesPage from './components/pages/LicensesPage';
import TransactionsPage from './components/pages/TransactionsPage';
import SettingsPage from './components/pages/SettingsPage';
import NotFoundPage from './components/pages/NotFoundPage';
import SuperAdminUsersPage from './components/pages/SuperAdminUsersPage';
import SuperAdminBillingPage from './components/pages/SuperAdminBillingPage';
import SuperAdminSmtpPage from './components/pages/SuperAdminSmtpPage';
import SuperAdminWhatsappPage from './components/pages/SuperAdminWhatsappPage';
import SuperAdminRoute from './components/auth/SuperAdminRoute';
import { isSupabaseConfigured } from './lib/supabaseClient';

const App: React.FC = () => {
  // 1. Pengecekan Kritis: Jika env vars tidak tersedia saat build, berhenti segera.
  if (!isSupabaseConfigured) {
    return <ConfigErrorScreen />;
  }

  // 2. Jika terkonfigurasi, lanjutkan untuk memuat aplikasi dengan otentikasi.
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster />
    </AuthProvider>
  );
};

// Komponen ini berisi logika routing dan dibungkus oleh AuthProvider.
const AppRoutes: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white space-y-4">
        <svg className="animate-spin h-10 w-10 text-[#ff7722]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-sm font-medium animate-pulse">Loading Application...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {!user ? (
           <>
             <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
             </Route>
             <Route path="*" element={<Navigate to="/login" replace />} />
           </>
        ) : (
           <>
             <Route element={<DashboardLayout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/new" element={<NewProjectPage />} />
                <Route path="/projects/:id" element={<ProjectDetailPage />} />
                <Route path="/licenses" element={<LicensesPage />} />
                <Route path="/transactions" element={<TransactionsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/superadmin/users" element={<SuperAdminRoute><SuperAdminUsersPage /></SuperAdminRoute>} />
                <Route path="/superadmin/billing" element={<SuperAdminRoute><SuperAdminBillingPage /></SuperAdminRoute>} />
                <Route path="/superadmin/smtp" element={<SuperAdminRoute><SuperAdminSmtpPage /></SuperAdminRoute>} />
                <Route path="/superadmin/whatsapp" element={<SuperAdminRoute><SuperAdminWhatsappPage /></SuperAdminRoute>} />
             </Route>
             <Route path="/login" element={<Navigate to="/dashboard" replace />} />
             <Route path="/signup" element={<Navigate to="/dashboard" replace />} />
           </>
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

// Layar ini ditampilkan jika file .env hilang selama proses build.
const ConfigErrorScreen: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white p-6 text-center">
    <div className="max-w-md space-y-6">
        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
        </div>
        <h1 className="text-2xl font-bold">Build Configuration Missing</h1>
        <p className="text-slate-400">
            Aplikasi ini di-build tanpa environment variable Supabase yang dibutuhkan.
        </p>
        <div className="bg-black/30 p-4 rounded-lg text-left text-sm font-mono text-slate-300 space-y-2">
            <p>Silakan buat file <code>.env</code> di folder proyek Anda dengan isi:</p>
            <p className="text-yellow-400">VITE_SUPABASE_URL=...</p>
            <p className="text-yellow-400">VITE_SUPABASE_ANON_KEY=...</p>
        </div>
        <div className="text-sm text-slate-500">
            Setelah membuat file tersebut, Anda harus menjalankan ulang perintah <code>npm run build</code> di server Anda.
        </div>
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-white text-black rounded hover:bg-slate-200 transition-colors">
            Reload Application
        </button>
    </div>
  </div>
);

export default App;
