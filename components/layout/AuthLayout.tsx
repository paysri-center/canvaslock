
import React from 'react';
import { Outlet } from 'react-router-dom';

const AuthLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4">
          <img 
            src="https://solusimarketing.xyz/wp-content/uploads/2025/12/favicon-smxyz.png" 
            className="w-16 h-16 rounded-2xl shadow-lg" 
            alt="CanvasLock Logo"
          />
          <div className="text-center">
            <h1 className="text-3xl font-bold text-[#003888]">CanvasLock</h1>
            <p className="text-sm font-bold text-[#ff7722]">v2.0</p>
          </div>
        </div>
        <main className="w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AuthLayout;
