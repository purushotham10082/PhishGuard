import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useThemeStore } from '@/store/themeStore';
import AppLayout from '@/components/layout/AppLayout';
import LoadingScreen from '@/components/ui/LoadingScreen';

// Lazy-loaded pages
const DashboardPage   = lazy(() => import('@/pages/DashboardPage'));
const AnalyzePage     = lazy(() => import('@/pages/AnalyzePage'));
const HistoryPage     = lazy(() => import('@/pages/HistoryPage'));
const ReportsPage     = lazy(() => import('@/pages/ReportsPage'));
const ModelPage       = lazy(() => import('@/pages/ModelPage'));
const SettingsPage    = lazy(() => import('@/pages/SettingsPage'));
const NotFoundPage    = lazy(() => import('@/pages/NotFoundPage'));

export default function App() {
  const { theme } = useThemeStore();

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="analyze"   element={<AnalyzePage />} />
            <Route path="history"   element={<HistoryPage />} />
            <Route path="reports"   element={<ReportsPage />} />
            <Route path="model"     element={<ModelPage />} />
            <Route path="settings"  element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </div>
  );
}
