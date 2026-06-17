import React from 'react';
import { motion } from 'framer-motion';
import { RiSunLine, RiMoonLine, RiDeleteBinLine, RiShieldCheckLine } from 'react-icons/ri';
import { useThemeStore } from '@/store/themeStore';
import { useAnalysisStore } from '@/store/analysisStore';
import toast from 'react-hot-toast';

function SettingRow({ label, description, children }: { label: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-border last:border-0">
      <div>
        <p className="text-sm font-medium text-text-primary">{label}</p>
        <p className="text-xs text-text-muted mt-0.5">{description}</p>
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { theme, toggleTheme } = useThemeStore();
  const { clearHistory, history } = useAnalysisStore();

  const handleClearHistory = () => {
    if (!confirm(`Delete all ${history.length} scans from local history?`)) return;
    clearHistory();
    toast.success('Local history cleared');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-display font-bold text-text-primary">Settings</h2>
        <p className="text-sm text-text-muted">Configure your PhishGuard experience</p>
      </div>

      {/* Appearance */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-text-primary mb-1">Appearance</h3>
        <p className="text-xs text-text-muted mb-4">Customize the look and feel</p>
        <SettingRow label="Theme" description={`Currently using ${theme} mode`}>
          <button onClick={toggleTheme}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-bg-primary hover:border-brand-primary/50 transition-all text-sm font-medium text-text-primary">
            {theme === 'dark' ? <RiMoonLine className="text-brand-primary" /> : <RiSunLine className="text-status-warning" />}
            {theme === 'dark' ? 'Dark' : 'Light'}
          </button>
        </SettingRow>
      </motion.div>

      {/* API */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.05}} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-text-primary mb-1">Backend Configuration</h3>
        <p className="text-xs text-text-muted mb-4">API connection settings</p>
        <SettingRow label="API URL" description="Backend server endpoint">
          <input defaultValue={import.meta.env.VITE_API_URL || 'http://localhost:8000'}
            className="input-field w-56 text-xs" readOnly />
        </SettingRow>
        <SettingRow label="API Version" description="Currently active API version">
          <span className="badge-info">v1</span>
        </SettingRow>
      </motion.div>

      {/* Data */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.1}} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-text-primary mb-1">Data Management</h3>
        <p className="text-xs text-text-muted mb-4">Manage stored scan data</p>
        <SettingRow label="Local History" description={`${history.length} scans stored in browser`}>
          <button onClick={handleClearHistory} disabled={history.length === 0}
            className="btn-danger text-xs px-3 py-1.5 disabled:opacity-40">
            <RiDeleteBinLine /> Clear
          </button>
        </SettingRow>
      </motion.div>

      {/* About */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.15}} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-text-primary mb-4">About PhishGuard</h3>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-glow border border-brand-primary/30 flex items-center justify-center">
            <RiShieldCheckLine className="text-2xl text-brand-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">PhishGuard v1.0.0</p>
            <p className="text-xs text-text-muted">AI-Powered Phishing Email Detection</p>
            <p className="text-xs text-text-muted mt-0.5">React 18 · FastAPI · Scikit-learn</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
