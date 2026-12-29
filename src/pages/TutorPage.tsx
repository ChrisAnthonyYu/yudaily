import { Car, Coffee, KeyRound, MessageCircle, Mic } from 'lucide-react';
import type { AppSettings } from '../data/types';
import { OfflineBanner } from '../components/OfflineBanner';

interface TutorPageProps {
  settings: AppSettings;
  isOnline: boolean;
  onOpenSettings: () => void;
}

const ROLEPLAY_SCENARIOS = [
  {
    id: 'coffee',
    title: 'Ordering Coffee',
    hanzi: '点咖啡',
    description: 'Practice size, temperature, sugar level, and polite payment phrases.',
    icon: Coffee,
  },
  {
    id: 'didi',
    title: 'Taking a Didi',
    hanzi: '打车',
    description: 'Confirm your pickup spot, destination, and arrival time.',
    icon: Car,
  },
  {
    id: 'small-talk',
    title: 'Casual Small Talk',
    hanzi: '聊聊天',
    description: 'Greet someone new, talk about your day, and ask follow-up questions.',
    icon: MessageCircle,
  },
];

export function TutorPage({ settings, isOnline, onOpenSettings }: TutorPageProps) {
  const hasApiKey = settings.geminiApiKey.trim().length > 0;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          AI Tutor
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          HSK {settings.activeLevel}-scoped roleplay chats and gentle syllable/tone coaching.
        </p>
      </header>

      {!isOnline && <OfflineBanner />}

      <section className="surface-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {hasApiKey ? 'Gemini API Key Saved Locally' : 'Optional Gemini API Key'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {hasApiKey
                ? 'Stored only on this device. Live coaching connects in Phase 4.'
                : 'Add a free-tier key in Settings whenever you want online AI feedback.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
        >
          {hasApiKey ? 'Manage Key' : 'Open Settings'}
        </button>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)] px-1">
          Roleplay Scenarios
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ROLEPLAY_SCENARIOS.map(({ id, title, hanzi, description, icon: Icon }) => (
            <article key={id} className="surface-card rounded-3xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-[var(--bg-surface-muted)] text-[var(--text-primary)] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="hanzi text-sm font-medium text-[var(--accent)]">{hanzi}</span>
              </div>
              <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">{title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="surface-card rounded-3xl p-5 flex items-center gap-4">
        <div className="w-11 h-11 rounded-2xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
          <Mic className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Pronunciation Clinic</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Record any lesson sentence offline to compare side-by-side with native audio, or request
            tone feedback online in Phase 4.
          </p>
        </div>
      </section>
    </div>
  );
}
