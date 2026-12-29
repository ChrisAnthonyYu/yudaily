import { useEffect, useState } from 'react';
import type { AppSettings, NavTab } from './data/types';
import { loadSettings, saveSettings } from './services/storage';
import { BottomTabBar, SidebarNav } from './components/Navigation';
import { YuLogo } from './components/YuLogo';
import { OfflineBanner } from './components/OfflineBanner';
import { LearnPage } from './pages/LearnPage';
import { GamesPage } from './pages/GamesPage';
import { TutorPage } from './pages/TutorPage';
import { ReviewPage } from './pages/ReviewPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('learn');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  // Sync theme with documentElement.classList ('dark')
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Persist settings changes
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Track online / offline connectivity
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SidebarNav activeTab={activeTab} onSelectTab={setActiveTab} isOnline={isOnline} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile Header (iPhone) */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 pt-safe bg-[var(--bg-canvas)]/90 backdrop-blur-xl border-b border-[var(--border-subtle)]">
          <YuLogo size="sm" />
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full ${
              isOnline
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`}
            />
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 md:pb-10 space-y-5">
          {!isOnline && activeTab !== 'tutor' && <OfflineBanner compact />}

          {activeTab === 'learn' && (
            <LearnPage
              settings={settings}
              onSelectLevel={(level) => handleUpdateSettings({ activeLevel: level })}
            />
          )}
          {activeTab === 'games' && <GamesPage />}
          {activeTab === 'tutor' && (
            <TutorPage
              settings={settings}
              isOnline={isOnline}
              onOpenSettings={() => setActiveTab('settings')}
            />
          )}
          {activeTab === 'review' && <ReviewPage settings={settings} />}
          {activeTab === 'settings' && (
            <SettingsPage settings={settings} onUpdateSettings={handleUpdateSettings} />
          )}
        </main>
      </div>

      <BottomTabBar activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}

export default App;
