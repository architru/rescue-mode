import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  HeartHandshake, Home, LogOut, MessageSquare, Mic, Moon, ShieldAlert,
  SlidersHorizontal, Smile, Sun, Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', shortLabel: 'Home', icon: Home },
  { to: '/chat', label: 'AI Chat', shortLabel: 'Chat', icon: MessageSquare },
  { to: '/voice', label: 'Voice Assistant', shortLabel: 'Voice', icon: Mic },
  { to: '/mood', label: 'Mood Check-in', shortLabel: 'Mood', icon: Smile },
  { to: '/calm', label: 'Calm Space', shortLabel: 'Calm', icon: HeartHandshake },
  { to: '/circle', label: 'Trusted Circle', shortLabel: 'Circle', icon: Users },
  { to: '/emergency', label: 'Emergency Help', shortLabel: 'SOS', icon: ShieldAlert },
  { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: SlidersHorizontal },
];

const MOBILE_BAR_ROUTES = ['/', '/chat', '/voice', '/calm', '/emergency'];

export const NavigationShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isDark, toggleTheme } = useApp();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const mobileItems = NAV_ITEMS.filter((item) => MOBILE_BAR_ROUTES.includes(item.to));

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#EAF8F7] dark:bg-[#111827] text-[#202832] dark:text-[#F9FAFB] transition-colors duration-200">
      <aside aria-label="Primary Sidebar Navigation" className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white/90 dark:bg-[#1F2937]/95 backdrop-blur-md border-r border-[#E5ECEF] dark:border-slate-800 z-30">
        <div className="p-5 flex items-center justify-between border-b border-[#E5ECEF] dark:border-slate-800">
          <div className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#35B7AA] via-[#F9A8D4] to-[#A7F3D0] shadow-sm inline-block" /><div><span className="font-bold tracking-[0.14em] text-base block leading-none">PATHWAY</span><span className="text-[11px] text-[#75818D] dark:text-[#AAB6C5]">RESCUE MODE · Support space</span></div></div>
          <button type="button" onClick={toggleTheme} aria-label="Toggle color theme" className="p-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] hover:opacity-90 transition">{isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[#202832]" />}</button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => { const Icon = item.icon; const active = location.pathname === item.to; return <NavLink key={item.to} to={item.to} className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${active ? 'bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950 shadow-sm' : 'text-[#75818D] dark:text-[#AAB6C5] hover:bg-[#EAF8F7] dark:hover:bg-[#273548] hover:text-[#202832] dark:hover:text-white'}`}><Icon className="w-4 h-4 shrink-0" /><span>{item.label}</span></NavLink>; })}
        </nav>
        <div className="p-4 border-t border-[#E5ECEF] dark:border-slate-800">
          <p className="text-xs font-semibold truncate">{user?.name}</p><p className="text-[11px] text-[#75818D] dark:text-[#AAB6C5] truncate mb-3">{user?.email}</p>
          <button onClick={handleSignOut} className="flex items-center gap-2 text-xs font-semibold text-[#75818D] hover:text-rose-600 transition"><LogOut className="w-4 h-4" /> Sign out</button>
        </div>
      </aside>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg">Skip to content</a>
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-20 md:pb-6">
        {location.pathname !== '/' && <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-white/90 dark:bg-[#1F2937]/95 backdrop-blur-md border-b border-[#E5ECEF] dark:border-slate-800 safe-area-pt"><div className="flex items-center gap-2.5"><span className="w-2.5 h-2.5 rounded-full bg-[#35B7AA] dark:bg-[#42C8B7]" /><div><p className="text-xs font-bold tracking-[0.16em] leading-none">PATHWAY</p><p className="text-[10px] text-[#75818D] dark:text-[#AAB6C5] mt-1">RESCUE MODE</p></div></div><div className="flex items-center gap-2"><button type="button" onClick={toggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} className="p-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] hover:opacity-90 transition">{isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[#202832] dark:text-white" />}</button><button type="button" onClick={handleSignOut} aria-label="Sign out" className="p-2 rounded-xl text-slate-500"><LogOut className="w-4 h-4" /></button></div></header>}
        <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col outline-none">{children}</main>
      </div>
      <nav aria-label="Mobile Bottom Navigation" className="md:hidden fixed bottom-0 inset-x-0 bg-white/85 dark:bg-[#172235]/92 backdrop-blur-2xl border-t border-white/70 dark:border-slate-700/70 shadow-[0_-8px_28px_rgba(45,75,85,.10)] z-30 safe-area-pb"><div className="flex items-center justify-around px-2 pt-2 pb-1">{mobileItems.map((item) => { const Icon = item.icon; const active = location.pathname === item.to; const isSos = item.to === '/emergency'; return <NavLink key={item.to} to={item.to} className={`flex flex-1 min-w-0 min-h-[50px] flex-col items-center justify-center px-1 py-2 rounded-2xl text-[10px] font-medium transition-colors ${active ? isSos ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-[#35B7AA] dark:text-[#42C8B7] font-semibold' : isSos ? 'text-rose-500/85 dark:text-rose-400/85' : 'text-[#75818D] dark:text-[#AAB6C5]'}`}><Icon className="w-5 h-5 mb-0.5" /><span>{item.shortLabel}</span></NavLink>; })}</div></nav>
    </div>
  );
};
