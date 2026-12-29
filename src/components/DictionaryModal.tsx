import { useEffect, useState } from 'react';
import { BookOpen, Loader2, Sparkles, Turtle, Volume2, X } from 'lucide-react';
import type { AppSettings } from '../data/types';
import {
  lookupLocalDictionary,
  saveAiDictionaryEntry,
  type DictionaryEntry,
} from '../data/dictionary';
import { lookupDictionaryWord } from '../services/gemini';
import { audioService } from '../services/audio';
import { ToneText } from './ToneText';

interface DictionaryModalProps {
  word: string | null;
  settings: AppSettings;
  onClose: () => void;
}

export function DictionaryModal({ word, settings, onClose }: DictionaryModalProps) {
  const [entry, setEntry] = useState<DictionaryEntry | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slowMode, setSlowMode] = useState(false);

  useEffect(() => {
    setError(null);
    if (!word) {
      setEntry(null);
      return;
    }
    const local = lookupLocalDictionary(word);
    if (local) {
      setEntry(local);
    } else {
      setEntry({
        hanzi: word,
        pinyin: '',
        meaning: 'Tap "Ask AI" below for full details, synonyms, and 2 examples.',
        breakdown: [],
        synonyms: [],
        antonyms: [],
        examples: [],
        source: 'offline',
      });
    }
  }, [word]);

  if (!word || !entry) return null;

  const hasApiKey = settings.geminiApiKey.trim().length > 0;
  const playWord = (text: string, audio?: string, slow = slowMode) => {
    if (audio) {
      void audioService.play(audio, slow ? 0.72 : 1);
    } else {
      audioService.speakChinese(text, slow ? 0.68 : 0.92);
    }
  };

  const handleAskAi = async () => {
    setError(null);
    if (!navigator.onLine) {
      setError('You are offline. AI dictionary details load once you reconnect.');
      return;
    }
    if (!hasApiKey) {
      setError('Add your optional Gemini API key in Settings to enrich any word.');
      return;
    }

    setLoadingAi(true);
    try {
      const result = await lookupDictionaryWord({
        apiKey: settings.geminiApiKey,
        level: settings.activeLevel,
        hanzi: entry.hanzi,
      });
      const enriched: DictionaryEntry = {
        hanzi: result.hanzi,
        pinyin: result.pinyin || entry.pinyin,
        tones: entry.tones,
        meaning: result.meaning || entry.meaning,
        audio: entry.audio,
        spokenNote: entry.spokenNote,
        breakdown: result.breakdown.length > 0 ? result.breakdown : entry.breakdown,
        synonyms: result.synonyms,
        antonyms: result.antonyms,
        examples:
          result.examples.length > 0
            ? result.examples.map((ex, i) => ({
                ...ex,
                audio: entry.examples[i]?.audio,
              }))
            : entry.examples,
        source: 'ai-cache',
      };
      saveAiDictionaryEntry(enriched);
      setEntry(enriched);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch dictionary details.');
    } finally {
      setLoadingAi(false);
    }
  };

  const needsEnrichment =
    entry.synonyms.length === 0 || entry.antonyms.length === 0 || entry.examples.length < 2;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Dictionary entry for ${entry.hanzi}`}
    >
      <div
        className="w-full sm:max-w-md max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{entry.source === 'ai-cache' ? 'Pop-Up Dictionary · AI Cached' : 'Pop-Up Dictionary'}</span>
            </div>
            {entry.tones && entry.tones.length === entry.hanzi.length ? (
              <ToneText
                hanzi={entry.hanzi}
                pinyin={entry.pinyin}
                tones={entry.tones}
                showToneColors={settings.showToneColors}
                showPinyin={true}
                hanziClassName="text-3xl font-semibold"
                pinyinClassName="text-sm"
              />
            ) : (
              <div>
                <div className="hanzi text-3xl font-semibold text-[var(--text-primary)]">
                  {entry.hanzi}
                </div>
                {entry.pinyin && (
                  <div className="text-sm text-[var(--text-secondary)]">{entry.pinyin}</div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dictionary"
            className="p-2 rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Audio controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => playWord(entry.hanzi, entry.audio, slowMode)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{slowMode ? 'Listen (0.75×)' : 'Listen'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !slowMode;
              setSlowMode(next);
              playWord(entry.hanzi, entry.audio, next);
            }}
            className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              slowMode
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Turtle className="w-3.5 h-3.5" />
            <span>0.75×</span>
          </button>
        </div>

        {/* Meaning & Tone Sandhi note */}
        <div className="space-y-1.5">
          <p className="text-[15px] font-medium text-[var(--text-primary)]">{entry.meaning}</p>
          {entry.spokenNote && (
            <p className="text-xs rounded-xl bg-[var(--accent-soft)]/70 text-[var(--accent)] px-3 py-2">
              {entry.spokenNote}
            </p>
          )}
        </div>

        {/* Character breakdown */}
        {entry.breakdown.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Character Breakdown
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {entry.breakdown.map((item) => (
                <span
                  key={item}
                  className="text-xs px-2.5 py-1 rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-primary)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Synonyms & Antonyms */}
        {(entry.synonyms.length > 0 || entry.antonyms.length > 0) && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Synonyms
              </h3>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {entry.synonyms.length > 0 ? entry.synonyms.join(' · ') : '—'}
              </p>
            </div>
            <div className="space-y-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Antonyms
              </h3>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {entry.antonyms.length > 0 ? entry.antonyms.join(' · ') : '—'}
              </p>
            </div>
          </div>
        )}

        {/* Examples */}
        {entry.examples.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Examples
            </h3>
            <div className="space-y-2">
              {entry.examples.map((ex, idx) => (
                <div
                  key={`${ex.hanzi}-${idx}`}
                  className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3 flex items-start justify-between gap-2.5"
                >
                  <div className="space-y-0.5">
                    <div className="hanzi text-sm font-medium text-[var(--text-primary)]">
                      {ex.hanzi}
                    </div>
                    {ex.pinyin && (
                      <div className="text-[11px] text-[var(--text-secondary)]">{ex.pinyin}</div>
                    )}
                    <div className="text-xs text-[var(--text-muted)]">{ex.meaning}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => playWord(ex.hanzi, ex.audio, slowMode)}
                    aria-label={`Play example ${idx + 1}`}
                    className="p-2 rounded-xl bg-[var(--bg-surface-muted)] text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Optional AI enrichment */}
        {needsEnrichment && (
          <div className="pt-1 space-y-1.5">
            <button
              type="button"
              onClick={() => void handleAskAi()}
              disabled={loadingAi}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {loadingAi ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>
                {loadingAi ? 'Looking up...' : 'Ask AI for Synonyms, Antonyms & 2 Examples'}
              </span>
            </button>
            {error && <p className="text-xs text-[var(--tone-1)] text-center">{error}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
