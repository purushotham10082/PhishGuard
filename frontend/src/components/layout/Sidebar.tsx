import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiDashboardLine,
  RiMailSearchLine,
  RiHistoryLine,
  RiFileChartLine,
  RiBrainLine,
  RiSettings3Line,
  RiShieldCheckLine,
  RiMenuFoldLine,
  RiMenuUnfoldLine,
} from 'react-icons/ri';

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', icon: RiDashboardLine,  label: 'Dashboard' },
  { to: '/analyze',   icon: RiMailSearchLine, label: 'Analyze Email' },
  { to: '/history',   icon: RiHistoryLine,    label: 'History' },
  { to: '/reports',   icon: RiFileChartLine,  label: 'Reports' },
  { to: '/model',     icon: RiBrainLine,      label: 'Model Info' },
];

const SIDEBAR_W  = 240;
const COLLAPSED_W = 68;

export default function Sidebar({ open, onToggle }: SidebarProps) {
  return (
    <motion.aside
      animate={{ width: open ? SIDEBAR_W : COLLAPSED_W }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="flex-shrink-0 h-full flex flex-col bg-bg-secondary border-r border-border relative z-20"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border overflow-hidden">
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-brand-glow border border-brand-primary/30 flex items-center justify-center shadow-glow-sm">
          <RiShieldCheckLine className="text-brand-primary text-xl" />
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <p className="font-display font-bold text-text-primary text-base leading-none">
                PhishGuard
              </p>
              <p className="text-text-muted text-xs mt-0.5 font-mono">AI Detection</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-hidden">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''} ${!open ? 'justify-center' : ''}`
            }
            title={!open ? label : undefined}
          >
            <Icon className="text-xl flex-shrink-0" />
            <AnimatePresence>
              {open && (
                <motion.span
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={{ duration: 0.15 }}
                  className="text-sm whitespace-nowrap"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* Settings + Toggle */}
      <div className="px-2 pb-4 space-y-1 border-t border-border pt-3">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `nav-item ${isActive ? 'active' : ''} ${!open ? 'justify-center' : ''}`
          }
          title={!open ? 'Settings' : undefined}
        >
          <RiSettings3Line className="text-xl flex-shrink-0" />
          <AnimatePresence>
            {open && (
              <motion.span
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -5 }}
                className="text-sm"
              >
                Settings
              </motion.span>
            )}
          </AnimatePresence>
        </NavLink>

        <button
          onClick={onToggle}
          className="nav-item w-full justify-center text-text-muted"
          title={open ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {open ? (
            <RiMenuFoldLine className="text-xl" />
          ) : (
            <RiMenuUnfoldLine className="text-xl" />
          )}
        </button>
      </div>
    </motion.aside>
  );
}
