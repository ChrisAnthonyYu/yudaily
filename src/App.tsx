import { useEffect, useState } from 'react';
import type { AppSettings, CurriculumUnit, NavTab } from './data/types';
import {
  loadCompletedUnits,
  loadSettings,
  saveCompletedUnits,
  saveSettings,
} from './services/storage';
import { enqueueVocabItems } from './services/srs';
import { audioService } from './services/audio';
import { BottomTabBar, SidebarNav } from './components/Navigation';
import { YuLogo } from './components/YuLogo';
import { OfflineBanner } from './components/OfflineBanner';
import { LearnPage } from './pages/LearnPage';
import { LessonPlayer } from './pages/LessonPlayer';
import { PinyinBootcamp } from './pages/PinyinBootcamp';
import { GamesPage } from './pages/GamesPage';
import { TutorPage } from './pages/TutorPage';
import { ReviewPage } from './pages/ReviewPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('learn');
  const [activeUnit, setActiveUnit] = useState<CurriculumUnit | null>(null);
  const [showBootcamp, setShowBootcamp] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [completedUnitIds, setCompletedUnitIds] = useState<string[]>(() => loadCompletedUnits());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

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

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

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

  const handleSelectTab = (tab: NavTab) => {
    audioService.stop();
    setActiveUnit(null);
    setShowBootcamp(false);
    setActiveTab(tab);
  };

  const handleCompleteUnit = (unit: CurriculumUnit) => {
    enqueueVocabItems(unit.vocab);
    setCompletedUnitIds((prev) => {
      if (prev.includes(unit.id)) return prev;
      const next = [...prev, unit.id];
      saveCompletedUnits(next);
      return next;
    });
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SidebarNav activeTab={activeTab} onSelectTab={handleSelectTab} isOnline={isOnline} />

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

          {activeTab === 'learn' &&
            (showBootcamp ? (
              <PinyinBootcamp onExit={() => setShowBootcamp(false)} />
            ) : activeUnit ? (
              <LessonPlayer
                unit={activeUnit}
                settings={settings}
                onExit={() => setActiveUnit(null)}
                onComplete={handleCompleteUnit}
                onOpenTutor={() => handleSelectTab('tutor')}
              />
            ) : (
              <LearnPage
                settings={settings}
                completedUnitIds={completedUnitIds}
                onSelectLevel={(level) => handleUpdateSettings({ activeLevel: level })}
                onStartUnit={(unit) => setActiveUnit(unit)}
                onOpenBootcamp={() => setShowBootcamp(true)}
                onOpenReview={() => handleSelectTab('review')}
              />
            ))}
          {activeTab === 'games' && <GamesPage settings={settings} />}
          {activeTab === 'tutor' && (
            <TutorPage
              settings={settings}
              isOnline={isOnline}
              onOpenSettings={() => handleSelectTab('settings')}
            />
          )}
          {activeTab === 'review' && <ReviewPage settings={settings} />}
          {activeTab === 'settings' && (
            <SettingsPage settings={settings} onUpdateSettings={handleUpdateSettings} />
          )}
        </main>
      </div>

      <BottomTabBar activeTab={activeTab} onSelectTab={handleSelectTab} />
    </div>
  );
}

export default App;
