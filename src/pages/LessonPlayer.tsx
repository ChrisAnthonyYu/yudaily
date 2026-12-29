import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, RotateCcw } from 'lucide-react';
import type { AppSettings, CurriculumUnit } from '../data/types';
import { ToneText } from '../components/ToneText';
import { AudioButton } from '../components/AudioButton';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { audioService } from '../services/audio';

interface LessonPlayerProps {
  unit: CurriculumUnit;
  settings: AppSettings;
  onExit: () => void;
  onComplete: (unit: CurriculumUnit) => void;
}

type LessonStep = 1 | 2 | 3 | 4;

const STEP_LABELS: { step: LessonStep; title: string }[] = [
  { step: 1, title: 'Listen & Shadow' },
  { step: 2, title: 'Pattern Builder' },
  { step: 3, title: 'Mini-Dialogue' },
  { step: 4, title: 'Quick Check' },
];

export function LessonPlayer({ unit, settings, onExit, onComplete }: LessonPlayerProps) {
  const [step, setStep] = useState<LessonStep>(1);
  const [vocabIndex, setVocabIndex] = useState(0);
  const [patternSwaps, setPatternSwaps] = useState<Record<string, number>>({});
  const [checkIndex, setCheckIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const activeVocab = unit.vocab[vocabIndex] ?? unit.vocab[0];
  const activeCheck = unit.vocab[checkIndex] ?? unit.vocab[0];

  const handleGoStep = (next: LessonStep) => {
    audioService.stop();
    setStep(next);
    setRevealed(false);
  };

  const handleFinishLesson = () => {
    audioService.stop();
    onComplete(unit);
    setFinished(true);
  };

  if (finished) {
    return (
      <div className="max-w-xl mx-auto space-y-6 py-4">
        <section className="surface-card rounded-3xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              Unit Complete!
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              You finished <strong>{unit.title}</strong>. All {unit.vocab.length} words have been
              added to your Daily Review deck.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setFinished(false);
                setStep(1);
                setVocabIndex(0);
                setCheckIndex(0);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--bg-surface-muted)] text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Practice Again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              Back to Learn
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header & Step Progress */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            audioService.stop();
            onExit();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <div className="text-right">
          <div className="text-sm font-semibold text-[var(--text-primary)]">{unit.title}</div>
          <div className="text-xs text-[var(--text-muted)]">Step {step} of 4</div>
        </div>
      </div>

      {/* 4-Step Tabs */}
      <div className="grid grid-cols-4 gap-2">
        {STEP_LABELS.map((item) => {
          const isCurrent = item.step === step;
          const isDone = item.step < step;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => handleGoStep(item.step)}
              className={`rounded-2xl px-2 py-2.5 text-center transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : isDone
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]'
              }`}
            >
              <div className="text-[10px] font-semibold uppercase opacity-80">
                {item.step}
              </div>
              <div className="text-[11px] font-medium truncate">{item.title}</div>
            </button>
          );
        })}
      </div>

      {/* STEP 1: LISTEN & SHADOW */}
      {step === 1 && activeVocab && (
        <section className="surface-card rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Word {vocabIndex + 1} of {unit.vocab.length}
            </span>
            <div className="flex items-center gap-1.5">
              {unit.vocab.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVocabIndex(idx)}
                  aria-label={`Select word ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === vocabIndex
                      ? 'w-6 bg-[var(--accent)]'
                      : 'w-2 bg-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="text-center py-4 space-y-3">
            <div className="flex justify-center">
              <ToneText
                hanzi={activeVocab.hanzi}
                pinyin={activeVocab.pinyin}
                tones={activeVocab.tones}
                showToneColors={settings.showToneColors}
                showPinyin={settings.showPinyin}
                hanziClassName="text-5xl font-semibold text-[var(--text-primary)]"
                pinyinClassName="text-lg justify-center w-full mb-1"
              />
            </div>
            <p className="text-lg font-medium text-[var(--text-secondary)]">
              {activeVocab.meaning}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <AudioButton src={activeVocab.audio} label="Hear Native" />
            <VoiceRecorder nativeAudioSrc={activeVocab.audio} />
          </div>

          {/* Example sentence */}
          <div className="rounded-2xl bg-[var(--bg-surface-muted)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Example Sentence
              </div>
              <div className="hanzi text-lg font-medium text-[var(--text-primary)]">
                {activeVocab.example.hanzi}
              </div>
              {settings.showPinyin && (
                <div className="text-xs text-[var(--text-secondary)]">
                  {activeVocab.example.pinyin}
                </div>
              )}
              <div className="text-xs text-[var(--text-muted)]">
                {activeVocab.example.meaning}
              </div>
            </div>
            <AudioButton
              src={activeVocab.example.audio}
              label="Sentence"
              size="sm"
              variant="subtle"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={vocabIndex === 0}
              onClick={() => setVocabIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              Previous
            </button>
            {vocabIndex < unit.vocab.length - 1 ? (
              <button
                type="button"
                onClick={() => setVocabIndex((i) => i + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
              >
                <span>Next Word</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleGoStep(2)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
              >
                <span>Pattern Builder</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* STEP 2: PATTERN BUILDER */}
      {step === 2 && (
        <section className="space-y-4">
          {unit.patterns.map((pattern) => {
            const selectedIdx = patternSwaps[pattern.id] ?? 0;
            const activeSwap = pattern.swaps[selectedIdx] ?? pattern.swaps[0] ?? '';
            const builtHanzi = pattern.template.replace(/\[.*?\]/, activeSwap);
            const builtPinyin = pattern.pinyin.replace(/\[.*?\]/, activeSwap);
            const builtMeaning = pattern.meaning.replace(/\[.*?\]/, activeSwap);

            return (
              <article key={pattern.id} className="surface-card rounded-3xl p-6 space-y-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Sentence Pattern
                  </span>
                  <div className="hanzi text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                    {builtHanzi}
                  </div>
                  {settings.showPinyin && (
                    <div className="text-sm text-[var(--text-secondary)]">{builtPinyin}</div>
                  )}
                  <div className="text-sm text-[var(--text-muted)]">{builtMeaning}</div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--text-muted)]">
                    Tap to swap word:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pattern.swaps.map((word, idx) => {
                      const isSelected = idx === selectedIdx;
                      return (
                        <button
                          key={word}
                          type="button"
                          onClick={() =>
                            setPatternSwaps((prev) => ({ ...prev, [pattern.id]: idx }))
                          }
                          className={`hanzi px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                              : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)]'
                          }`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <VoiceRecorder compact />
              </article>
            );
          })}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => handleGoStep(3)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <span>Mini-Dialogue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 3: MINI-DIALOGUE */}
      {step === 3 && (
        <section className="space-y-4">
          <div className="surface-card rounded-3xl p-5 space-y-4">
            {unit.dialogue.map((line, idx) => {
              const isA = line.speaker === 'A';
              return (
                <div
                  key={`${line.audio}-${idx}`}
                  className={`flex flex-col gap-2 rounded-2xl p-4 ${
                    isA
                      ? 'bg-[var(--bg-surface-muted)] mr-4 sm:mr-12'
                      : 'bg-[var(--accent-soft)] ml-4 sm:ml-12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Speaker {line.speaker} · {line.voice === 'female' ? 'Xiaoxiao' : 'Yunxi'}
                    </span>
                    <AudioButton src={line.audio} label="Play" size="sm" variant="subtle" />
                  </div>
                  <div className="hanzi text-xl font-medium text-[var(--text-primary)]">
                    {line.hanzi}
                  </div>
                  {settings.showPinyin && (
                    <div className="text-xs text-[var(--text-secondary)]">{line.pinyin}</div>
                  )}
                  <div className="text-xs text-[var(--text-muted)]">{line.meaning}</div>
                  <div className="pt-1">
                    <VoiceRecorder nativeAudioSrc={line.audio} compact />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleGoStep(4)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <span>Quick Check</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 4: QUICK CHECK */}
      {step === 4 && activeCheck && (
        <section className="surface-card rounded-3xl p-6 sm:p-8 text-center space-y-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            Recall {checkIndex + 1} of {unit.vocab.length}
          </span>

          <div className="py-4 space-y-3">
            <div className="flex justify-center">
              <ToneText
                hanzi={activeCheck.hanzi}
                pinyin={revealed ? activeCheck.pinyin : undefined}
                tones={activeCheck.tones}
                showToneColors={settings.showToneColors && revealed}
                showPinyin={revealed}
                hanziClassName="text-5xl font-semibold text-[var(--text-primary)]"
                pinyinClassName="text-lg justify-center w-full mb-1"
              />
            </div>

            {revealed ? (
              <p className="text-lg font-medium text-[var(--text-secondary)]">
                {activeCheck.meaning}
              </p>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Say it out loud, then reveal to check.
              </p>
            )}
          </div>

          <div className="flex justify-center">
            <AudioButton src={activeCheck.audio} label="Listen" variant="subtle" />
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Reveal Answer</span>
            </button>
          ) : checkIndex < unit.vocab.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setCheckIndex((i) => i + 1);
                setRevealed(false);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <span>Got It · Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinishLesson}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Finish Unit & Add to Review</span>
            </button>
          )}
        </section>
      )}
    </div>
  );
}
