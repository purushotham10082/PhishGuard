import React from 'react';
import { useLocation } from 'react-router-dom';
import { RiMenuLine, RiSunLine, RiMoonLine, RiNotification3Line } from 'react-icons/ri';
import { useThemeStore } from '@/store/themeStore';

interface TopBarProps {
  onMenuClick: () => void;
}

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard',     subtitle: 'Overview of your email security' },
  '/analyze':   { title: 'Analyze Email', subtitle: 'Detect phishing with AI' },
  '/history':   { title: 'Scan History',  subtitle: 'Previous analysis results' },
  '/reports':   { title: 'Reports',       subtitle: 'Exportable security reports' },
  '/model':     { title: 'Model Info',    subtitle: 'ML performance metrics' },
  '/settings':  { title: 'Settings',      subtitle: 'Configure PhishGuard' },
};

export default function TopBar({ onMenuClick }: TopBarProps) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useThemeStore();
  const page = PAGE_TITLES[pathname] ?? { title: 'PhishGuard', subtitle: '' };

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-bg-secondary/50 backdrop-blur-sm sticky top-0 z-10">
      {/* Left: menu + title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors lg:hidden"
        >
          <RiMenuLine className="text-xl" />
        </button>
        <div>
          <h1 className="text-lg font-display font-semibold text-text-primary leading-tight">
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-xs text-text-muted mt-0.5">{page.subtitle}</p>
          )}
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        {/* Notification bell (placeholder) */}
        <button className="relative p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors">
          <RiNotification3Line className="text-xl" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-status-danger rounded-full" />
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-text-muted hover:text-brand-primary hover:bg-brand-glow transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark' ? (
            <RiSunLine className="text-xl" />
          ) : (
            <RiMoonLine className="text-xl" />
          )}
        </button>

        {/* User avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-bg-primary font-bold text-sm ml-1">
          PG
        </div>
      </div>
    </header>
  );
}
