
import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils';
import BrandLogo from '../shared/Logo';
import { Home, Key, CreditCard, Settings, FolderKanban, LogOut, User, Shield, Users, Briefcase, Mail, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const userNavItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/licenses', label: 'Licenses', icon: Key },
  { href: '/transactions', label: 'Billing', icon: CreditCard },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const adminNavItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/licenses', label: 'Licenses', icon: Key },
];

const adminAreaNavItems = [
    { href: '/superadmin/users', label: 'Users', icon: Users },
    { href: '/superadmin/billing', label: 'Billing', icon: Briefcase },
    { href: '/superadmin/smtp', label: 'SMTP Mail', icon: Mail },
    { href: '/superadmin/whatsapp', label: 'WhatsApp Notif', icon: MessageSquare },
    { href: '/settings', label: 'Settings', icon: Settings },
];


const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();

  const baseClasses = "flex items-center px-4 py-2.5 text-sm font-medium rounded-md transition-all";
  const inactiveClasses = "text-blue-100 hover:bg-white/10";
  const activeClasses = "bg-white/15 text-white font-semibold shadow-inner";
  
  const NavItems: React.FC<{ items: typeof adminAreaNavItems }> = ({ items }) => (
     <>
        {items.map(item => (
          <NavLink
            key={item.href}
            to={item.href}
            onClick={() => setIsOpen(false)}
            className={({ isActive }) => cn(baseClasses, isActive ? activeClasses : inactiveClasses)}
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
     </>
  );

  return (
    <aside className={cn(
        "fixed inset-y-0 left-0 bg-[#003888] w-64 z-40 flex flex-col transform transition-transform duration-300 ease-in-out text-white shadow-2xl",
        "md:relative md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="p-6 border-b border-white/10">
        <BrandLogo />
        <div className="flex items-center gap-1 mt-2 pl-1">
            <span className="text-[10px] text-blue-200">by</span>
            <a href="https://solusimarketing.xyz" target="_blank" rel="noopener noreferrer">
                <span className="text-xs font-bold text-[#fbbf24] tracking-wide hover:underline">Solusi Marketing XYZ</span>
            </a>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {user?.is_super_admin ? (
            <>
                <NavItems items={adminNavItems} />
                <div className="px-4 pt-6 pb-2">
                    <span className="text-xs font-bold uppercase text-blue-200/50 flex items-center gap-2">
                        <Shield className="h-4 w-4" /> Admin Area
                    </span>
                </div>
                <NavItems items={adminAreaNavItems} />
            </>
        ) : (
            <NavItems items={userNavItems} />
        )}
      </nav>

      <div className="p-4 border-t border-white/10">
          <div className="flex items-center p-2 rounded-lg bg-black/20">
              <User className="h-5 w-5 text-slate-300 mr-2"/>
              <span className="text-sm font-medium text-white truncate">{user?.full_name || user?.email}</span>
              <Button variant="ghost" size="icon" onClick={logout} title="Log Out" className="ml-auto h-8 w-8 text-slate-300 hover:bg-white/20 hover:text-white">
                <LogOut className="h-4 w-4" />
              </Button>
          </div>
      </div>
    </aside>
  );
};

export default Sidebar;
