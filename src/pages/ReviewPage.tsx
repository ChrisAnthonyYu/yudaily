import { CheckCircle2 } from 'lucide-react';
import type { AppSettings } from '../data/types';
import { ToneText } from '../components/ToneText';

interface ReviewPageProps {
  settings: AppSettings;
}

const SRS_BUTTONS = [
  { label: 'Again', interval: '1 min', className: 'text-[var(--tone-1)] bg-[var(--bg-surface-muted)]' },
  { label: 'Hard', interval: '10 min', className: 'text-[var(--tone-4)] bg-[var(--bg-surface-muted)]' },
  { label: 'Good', interval: '1 day', className: 'text-[var(--accent)] bg-[var(--accent-soft)]' },
  { label: 'Easy', interval: '4 days', className: 'text-[var(--tone-2)] bg-[var(--bg-surface-muted)]' },
];

export function ReviewPage({ settings }: ReviewPageProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Daily Review
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Spaced repetition prioritizes the words and tones you missed.
        </p>
      </header>

      <section className="surface-card rounded-3xl p-6 sm:p-8 text-center space-y-5 max-w-xl mx-auto">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Queue is clear</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Complete a lesson in Phase 3 to add vocabulary automatically to your daily review deck.
          </p>
        </div>

        {/* Sample Card Preview using current Tone/Pinyin settings */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-6 px-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Card preview
          </p>
          <div className="flex justify-center">
            <ToneText
              hanzi="你好"
              pinyin="nǐ hǎo"
              tones={[3, 3]}
              showToneColors={settings.showToneColors}
              showPinyin={settings.showPinyin}
              hanziClassName="text-4xl font-semibold text-[var(--text-primary)]"
              pinyinClassName="text-sm justify-center w-full"
            />
          </div>
          <p className="text-sm text-[var(--text-secondary)] pt-1">hello</p>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-1">
          {SRS_BUTTONS.map((btn) => (
            <div
              key={btn.label}
              className={`rounded-xl py-2.5 px-1 text-center ${btn.className}`}
            >
              <div className="text-xs font-semibold">{btn.label}</div>
              <div className="text-[10px] opacity-80">{btn.interval}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
