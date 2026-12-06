import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NavigationShell } from './components/Navigation/NavigationShell';
import { AuthPage } from './pages/AuthPage';
import { Home } from './pages/Home';

const ChatPage = lazy(() => import('./pages/Chat').then((m) => ({ default: m.ChatPage })));
const VoiceAssistantPage = lazy(() => import('./pages/VoiceAssistant').then((m) => ({ default: m.VoiceAssistantPage })));
const MoodCheckinPage = lazy(() => import('./pages/MoodCheckin').then((m) => ({ default: m.MoodCheckinPage })));
const CalmSpacePage = lazy(() => import('./pages/CalmSpace').then((m) => ({ default: m.CalmSpacePage })));
const TrustedCirclePage = lazy(() => import('./pages/TrustedCircle').then((m) => ({ default: m.TrustedCirclePage })));
const EmergencyHelpPage = lazy(() => import('./pages/EmergencyHelp').then((m) => ({ default: m.EmergencyHelpPage })));
const SettingsPage = lazy(() => import('./pages/Settings').then((m) => ({ default: m.SettingsPage })));

function ProtectedApplication() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center text-sm text-slate-500">Loading PATHWAY…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return (
    <NavigationShell>
      <Suspense fallback={<div className="flex-1 flex items-center justify-center p-8 text-sm text-[#75818D] dark:text-[#AAB6C5]">Loading RESCUE MODE...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/voice" element={<VoiceAssistantPage />} />
          <Route path="/mood" element={<MoodCheckinPage />} />
          <Route path="/calm" element={<CalmSpacePage />} />
          <Route path="/circle" element={<TrustedCirclePage />} />
          <Route path="/emergency" element={<EmergencyHelpPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </NavigationShell>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();
  return (
    <Routes>
      <Route path="/auth" element={loading ? <div className="min-h-screen grid place-items-center">Loading PATHWAY…</div> : user ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="/*" element={<ProtectedApplication />} />
    </Routes>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
