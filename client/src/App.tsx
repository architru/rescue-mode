import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { NavigationShell } from './components/Navigation/NavigationShell';
import { Home } from './pages/Home';

const ChatPage = lazy(() => import('./pages/Chat').then((m) => ({ default: m.ChatPage })));
const VoiceAssistantPage = lazy(() =>
  import('./pages/VoiceAssistant').then((m) => ({ default: m.VoiceAssistantPage }))
);
const MoodCheckinPage = lazy(() =>
  import('./pages/MoodCheckin').then((m) => ({ default: m.MoodCheckinPage }))
);
const CalmSpacePage = lazy(() =>
  import('./pages/CalmSpace').then((m) => ({ default: m.CalmSpacePage }))
);
const TrustedCirclePage = lazy(() =>
  import('./pages/TrustedCircle').then((m) => ({ default: m.TrustedCirclePage }))
);
const EmergencyHelpPage = lazy(() =>
  import('./pages/EmergencyHelp').then((m) => ({ default: m.EmergencyHelpPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/Settings').then((m) => ({ default: m.SettingsPage }))
);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <NavigationShell>
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#75818D] dark:text-[#AAB6C5]">
                  Loading RESCUE MODE...
                </div>
              }
            >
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
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
