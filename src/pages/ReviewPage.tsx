import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Layers } from 'lucide-react';
import type { AppSettings, VocabItem } from '../data/types';
import { HSK1_CURRICULUM } from '../data/curriculum';
import {
  enqueueVocabItems,
  getDueVocabIds,
  loadSrsCards,
  reviewSrsCard,
  type SrsRating,
} from '../services/srs';
import { ToneText } from '../components/ToneText';
import { AudioButton } from '../components/AudioButton';
import { VoiceRecorder } from '../components/VoiceRecorder';

interface ReviewPageProps {
  settings: AppSettings;
}

const SRS_BUTTONS: { id: SrsRating; label: string; interval: string; className: string }[] = [
  { id: 'again', label: 'Again', interval: '1 min', className: 'text-[var(--tone-1)] bg-[var(--bg-surface-muted)] hover:opacity-90' },
  { id: 'hard', label: 'Hard', interval: '10 min', className: 'text-[var(--tone-4)] bg-[var(--bg-surface-muted)] hover:opacity-90' },
  { id: 'good', label: 'Good', interval: '1–3 days', className: 'text-[var(--accent)] bg-[var(--accent-soft)] hover:opacity-90' },
  { id: 'easy', label: 'Easy', interval: '4+ days', className: 'text-[var(--tone-2)] bg-[var(--bg-surface-muted)] hover:opacity-90' },
];

export function ReviewPage({ settings }: ReviewPageProps) {
  const allVocab = useMemo<VocabItem[]>(
    () => HSK1_CURRICULUM.units.flatMap((u) => u.vocab),
    [],
  );
  const vocabMap = useMemo(() => {
    const map = new Map<string, VocabItem>();
    for (const v of allVocab) map.set(v.id, v);
    return map;
  }, [allVocab]);

  const [cards, setCards] = useState(() => loadSrsCards());
  const [revealed, setRevealed] = useState(false);

  const dueIds = getDueVocabIds(cards);
  const totalDeckSize = Object.keys(cards).length;
  const activeVocab = dueIds.length > 0 ? vocabMap.get(dueIds[0]) ?? null : null;

  const handleLoadStarterDeck = () => {
    setCards({ ...enqueueVocabItems(allVocab) });
    setRevealed(false);
  };

  const handleRate = (rating: SrsRating) => {
    if (!activeVocab) return;
    setCards({ ...reviewSrsCard(activeVocab.id, rating) });
    setRevealed(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Daily Review
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Spaced repetition prioritizes the words and tones you missed.
          </p>
        </div>
        {totalDeckSize > 0 && (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3.5 py-2 text-right shrink-0">
            <div className="text-lg font-semibold tabular-nums text-[var(--accent)]">
              {dueIds.length}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">due now</div>
          </div>
        )}
      </header>

      {activeVocab ? (
        <section className="surface-card rounded-3xl p-6 sm:p-8 text-center space-y-6 max-w-xl mx-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {dueIds.length} card{dueIds.length === 1 ? '' : 's'} remaining
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-8 px-4 space-y-3">
            <div className="flex justify-center">
              <ToneText
                hanzi={activeVocab.hanzi}
                pinyin={revealed ? activeVocab.pinyin : undefined}
                tones={activeVocab.tones}
                showToneColors={settings.showToneColors && revealed}
                showPinyin={revealed && settings.showPinyin}
                hanziClassName="text-5xl font-semibold text-[var(--text-primary)]"
                pinyinClassName="text-lg justify-center w-full mb-1"
              />
            </div>

            {revealed ? (
              <div className="space-y-1">
                <p className="text-lg font-medium text-[var(--text-secondary)]">
                  {activeVocab.meaning}
                </p>
                <p className="text-xs text-[var(--text-muted)] hanzi">
                  {activeVocab.example.hanzi} — {activeVocab.example.meaning}
                </p>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Recall the meaning & tones out loud, then reveal.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <AudioButton src={activeVocab.audio} label="Listen" variant="subtle" />
            <VoiceRecorder nativeAudioSrc={activeVocab.audio} compact />
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Show Answer</span>
            </button>
          ) : (
            <div className="grid grid-cols-4 gap-2 pt-1">
              {SRS_BUTTONS.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleRate(btn.id)}
                  className={`rounded-xl py-2.5 px-1 text-center transition-opacity cursor-pointer ${btn.className}`}
                >
                  <div className="text-xs font-semibold">{btn.label}</div>
                  <div className="text-[10px] opacity-80">{btn.interval}</div>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="surface-card rounded-3xl p-6 sm:p-8 text-center space-y-5 max-w-xl mx-auto">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {totalDeckSize === 0 ? 'Your deck is empty' : 'All caught up for now!'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {totalDeckSize === 0
                ? 'Finish a lesson in Learn to add words automatically, or load the full HSK 1 starter deck right now.'
                : `You've reviewed all due cards across your ${totalDeckSize}-word deck.`}
            </p>
          </div>

          {totalDeckSize === 0 && (
            <button
              type="button"
              onClick={handleLoadStarterDeck}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Load HSK 1 Deck ({allVocab.length} words)</span>
            </button>
          )}
        </section>
      )}
    </div>
  );
}
