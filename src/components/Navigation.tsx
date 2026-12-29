import { BookOpen, Gamepad2, MessageSquareText, RotateCcw, Settings } from 'lucide-react';
import type { NavTab } from '../data/types';
import { YuLogo } from './YuLogo';

interface NavigationProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isOnline: boolean;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: 'tutor', label: 'AI Tutor', icon: MessageSquareText },
  { id: 'review', label: 'Review', icon: RotateCcw },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function SidebarNav({ activeTab, onSelectTab, isOnline }: NavigationProps) {
  return (
    <aside className="hidden md:flex md:flex-col md:w-60 lg:w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-6 h-screen sticky top-0">
      <div className="px-2 mb-8">
        <YuLogo size="md" subtitle="语 · Speaking-First" />
      </div>

      <nav aria-label="Primary navigation" className="flex flex-col gap-1 flex-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] px-2">
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span
            className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`}
          />
          <span>{isOnline ? 'Ready online & offline' : 'Offline mode active'}</span>
        </div>
        <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
          Simplified Mandarin · zh-CN
        </p>
      </div>
    </aside>
  );
}

export function BottomTabBar({ activeTab, onSelectTab }: Omit<NavigationProps, 'isOnline'>) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-xl pb-safe"
    >
      <div className="grid grid-cols-5 px-2 pt-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
                isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-[20px] h-[20px]" strokeWidth={isActive ? 2.2 : 1.8} />
              <span className={`text-[11px] leading-none ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {label === 'AI Tutor' ? 'Tutor' : label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
