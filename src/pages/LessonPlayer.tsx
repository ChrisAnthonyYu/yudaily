import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Languages,
  Layers,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { AppSettings, CurriculumUnit } from '../data/types';
import { ToneText } from '../components/ToneText';
import { AudioButton } from '../components/AudioButton';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { DictionaryModal } from '../components/DictionaryModal';
import { audioService, resolveAudioUrl } from '../services/audio';
import {
  addDailyStudyMinutes,
  loadAllModuleProgress,
  saveUnitModuleProgress,
  type UnitModuleId,
  type UnitModuleProgress,
} from '../services/progress';

interface LessonPlayerProps {
  unit: CurriculumUnit;
  settings: AppSettings;
  onExit: () => void;
  onComplete: (unit: CurriculumUnit) => void;
  onOpenTutor?: () => void;
}

const UNIT_ILLUSTRATIONS: Record<string, string> = {
  'hsk1-u1': '/illustrations/greetings.jpg',
  'hsk1-u2': '/illustrations/student.jpg',
  'hsk1-u3': '/illustrations/coffee.jpg',
  'hsk1-u4': '/illustrations/subway.jpg',
  'hsk2-u1': '/illustrations/student.jpg',
  'hsk2-u2': '/illustrations/coffee.jpg',
  'hsk3-u1': '/illustrations/subway.jpg',
  'hsk3-u2': '/illustrations/greetings.jpg',
};

const GRAMMAR_EXAMPLES = [
  {
    parts: [
      { text: '我', role: 'subject' as const },
      { text: '是', role: 'verb' as const },
      { text: '学生', role: 'object' as const },
    ],
    pinyin: 'Wǒ shì xuéshēng.',
    english: 'I am a student.',
    illustration: '/illustrations/student.jpg',
  },
  {
    parts: [
      { text: '我', role: 'subject' as const },
      { text: '叫', role: 'verb' as const },
      { text: '小语', role: 'object' as const },
    ],
    pinyin: 'Wǒ jiào Xiǎoyǔ.',
    english: 'My name is Xiaoyu.',
    illustration: '/illustrations/greetings.jpg',
  },
  {
    parts: [
      { text: '你', role: 'subject' as const },
      { text: '喝', role: 'verb' as const },
      { text: '咖啡', role: 'object' as const },
    ],
    pinyin: 'Nǐ hē kāfēi.',
    english: 'You drink coffee.',
    illustration: '/illustrations/coffee.jpg',
  },
];

const ROLE_STYLES = {
  subject: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  verb: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
  object: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
};

const ROLE_TEXT_STYLES = {
  subject: 'text-amber-600 dark:text-amber-300',
  verb: 'text-violet-600 dark:text-violet-300',
  object: 'text-sky-600 dark:text-sky-300',
};

export function LessonPlayer({
  unit,
  settings,
  onExit,
  onComplete,
  onOpenTutor,
}: LessonPlayerProps) {
  const [activeModule, setActiveModule] = useState<UnitModuleId | null>(null);
  const [moduleProgress, setModuleProgress] = useState<UnitModuleProgress>(
    () => loadAllModuleProgress()[unit.id] ?? {},
  );
  const [showPinyin, setShowPinyin] = useState(settings.showPinyin);
  const [showTranslation, setShowTranslation] = useState(true);
  const [lookupWord, setLookupWord] = useState<string | null>(null);

  const [vocabIndex, setVocabIndex] = useState(0);
  const [patternSwaps, setPatternSwaps] = useState<Record<string, number>>({});
  const [checkIndex, setCheckIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const heroImage = UNIT_ILLUSTRATIONS[unit.id];
  const activeVocab = unit.vocab[vocabIndex] ?? unit.vocab[0];
  const activeCheck = unit.vocab[checkIndex] ?? unit.vocab[0];

  const markProgress = (moduleId: UnitModuleId, percent: number) => {
    const next = saveUnitModuleProgress(unit.id, moduleId, percent);
    setModuleProgress(next);
  };

  const openModule = (moduleId: UnitModuleId) => {
    audioService.stop();
    setRevealed(false);
    setActiveModule(moduleId);
  };

  const returnToChecklist = () => {
    audioService.stop();
    setActiveModule(null);
    setRevealed(false);
  };

  const finishModuleAndReturn = (moduleId: UnitModuleId, minutes = 1.5) => {
    markProgress(moduleId, 100);
    addDailyStudyMinutes(minutes);
    if (moduleId === 'quiz') {
      onComplete(unit);
      setFinished(true);
      return;
    }
    returnToChecklist();
  };

  const inLessonToggles = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => setShowPinyin((prev) => !prev)}
        title="Toggle pinyin"
        aria-pressed={showPinyin}
        className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
          showPinyin
            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
            : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
        }`}
      >
        ā
      </button>
      <button
        type="button"
        onClick={() => setShowTranslation((prev) => !prev)}
        title="Toggle English translation"
        aria-pressed={showTranslation}
        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
          showTranslation
            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
            : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
        }`}
      >
        <Languages className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  if (finished) {
    return (
      <div className="max-w-xl mx-auto space-y-6 py-4">
        <section className="surface-card rounded-3xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Unit Complete!</h1>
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
                setActiveModule(null);
                setVocabIndex(0);
                setCheckIndex(0);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--bg-surface-muted)] text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Back to Modules
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              Done
            </button>
          </div>
        </section>
      </div>
    );
  }

  // Unit Module Checklist View (SuperChinese-inspired)
  if (!activeModule) {
    const modules: Array<{
      id: UnitModuleId;
      title: string;
      subtitle: string;
      icon: typeof BookOpen;
      iconBg: string;
      percent: number;
    }> = [
      {
        id: 'vocab',
        title: 'Vocabulary',
        subtitle: unit.vocab.map((v) => v.hanzi).join(', '),
        icon: BookOpen,
        iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
        percent: moduleProgress.vocab ?? 0,
      },
      {
        id: 'grammar',
        title: 'Grammar & Patterns',
        subtitle: unit.patterns.map((p) => p.template).slice(0, 2).join(' · '),
        icon: Layers,
        iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
        percent: moduleProgress.grammar ?? 0,
      },
      {
        id: 'conversation',
        title: 'Conversation',
        subtitle: `${unit.dialogue.length}-line real-life Mainland dialogue`,
        icon: MessageSquare,
        iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
        percent: moduleProgress.conversation ?? 0,
      },
      {
        id: 'quiz',
        title: 'Quick Check',
        subtitle: `Fast ${unit.vocab.length}-card recall check & SRS unlock`,
        icon: CheckCircle2,
        iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
        percent: moduleProgress.quiz ?? 0,
      },
    ];

    return (
      <div className="max-w-2xl mx-auto space-y-5">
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
            <span>Back to Learn</span>
          </button>
          {inLessonToggles}
        </div>

        <section className="surface-card rounded-3xl overflow-hidden">
          {heroImage && (
            <img
              src={resolveAudioUrl(heroImage)}
              alt={unit.title}
              className="w-full h-40 sm:h-48 object-cover"
            />
          )}
          <div className="p-5 space-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {unit.title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{unit.description}</p>
          </div>
        </section>

        <section className="space-y-2.5">
          {modules.map(({ id, title, subtitle, icon: Icon, iconBg, percent }) => {
            const done = percent >= 100;
            return (
              <button
                key={id}
                type="button"
                onClick={() => openModule(id)}
                className="w-full surface-card rounded-2xl p-4 flex items-center justify-between gap-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${iconBg}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-[var(--text-primary)]">{title}</div>
                    <div className="text-xs text-[var(--text-secondary)] truncate">{subtitle}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {percent > 0 && (
                    <span className="text-xs font-semibold text-[var(--accent)]">{percent}%</span>
                  )}
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-[var(--text-muted)]" />
                  )}
                </div>
              </button>
            );
          })}

          {onOpenTutor && (
            <button
              type="button"
              onClick={() => {
                audioService.stop();
                onOpenTutor();
              }}
              className="w-full surface-card rounded-2xl p-4 flex items-center justify-between gap-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                    AI Speaking Practice
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] truncate">
                    Roleplay & Pronunciation Clinic (optional AI tone tips)
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
            </button>
          )}
        </section>

        <DictionaryModal
          word={lookupWord}
          settings={settings}
          onClose={() => setLookupWord(null)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={returnToChecklist}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Modules</span>
        </button>
        {inLessonToggles}
      </div>

      {/* Vocabulary Module */}
      {activeModule === 'vocab' && activeVocab && (
        <section className="surface-card rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="font-semibold uppercase tracking-wider text-[var(--accent)]">
              Vocabulary · Tap word for dictionary
            </span>
            <span>
              {vocabIndex + 1} / {unit.vocab.length}
            </span>
          </div>

          <div className="text-center space-y-3 py-2">
            <button
              type="button"
              onClick={() => setLookupWord(activeVocab.hanzi)}
              className="group inline-flex flex-col items-center gap-1 cursor-pointer rounded-2xl px-4 py-2 hover:bg-[var(--bg-surface-muted)] transition-colors"
              title="Tap for Pop-Up Dictionary"
            >
              <ToneText
                hanzi={activeVocab.hanzi}
                pinyin={activeVocab.pinyin}
                tones={activeVocab.tones}
                showToneColors={settings.showToneColors}
                showPinyin={showPinyin}
                hanziClassName="text-5xl font-semibold tracking-wide"
                pinyinClassName="text-base justify-center w-full"
              />
              <span className="inline-flex items-center gap-1 text-[11px] text-[var(--accent)] opacity-80 group-hover:opacity-100">
                <BookOpen className="w-3 h-3" />
                Tap for meaning, synonyms & examples
              </span>
            </button>

            {showTranslation && (
              <p className="text-lg text-[var(--text-secondary)]">{activeVocab.meaning}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <AudioButton src={activeVocab.audio} label="Listen" showSlowToggle />
            <VoiceRecorder nativeAudioSrc={activeVocab.audio} />
          </div>

          <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-4 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Example
              </div>
              <div className="hanzi text-[17px] font-medium text-[var(--text-primary)]">
                {activeVocab.example.hanzi}
              </div>
              {showPinyin && (
                <div className="text-xs text-[var(--text-secondary)]">
                  {activeVocab.example.pinyin}
                </div>
              )}
              {showTranslation && (
                <div className="text-xs text-[var(--text-muted)]">
                  {activeVocab.example.meaning}
                </div>
              )}
            </div>
            <AudioButton src={activeVocab.example.audio} label="Play" size="sm" variant="subtle" />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={vocabIndex === 0}
              onClick={() => setVocabIndex((prev) => Math.max(0, prev - 1))}
              className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--bg-surface-muted)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            {vocabIndex + 1 < unit.vocab.length ? (
              <button
                type="button"
                onClick={() => {
                  const next = vocabIndex + 1;
                  setVocabIndex(next);
                  markProgress('vocab', Math.round((next / unit.vocab.length) * 100));
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
              >
                <span>Next Word</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => finishModuleAndReturn('vocab', 2)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Vocab</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Grammar & Patterns Module */}
      {activeModule === 'grammar' && (
        <div className="space-y-4">
          <section className="surface-card rounded-3xl p-5 space-y-4">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                Grammar Visual · Common Sentence Structure
              </span>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                句子的一般结构
              </h2>
            </div>

            {/* Color-coded syntax chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-xl text-xs font-semibold ${ROLE_STYLES.subject}`}>
                Subject
              </span>
              <span className="text-[var(--text-muted)] font-semibold">+</span>
              <span className={`px-3 py-1 rounded-xl text-xs font-semibold ${ROLE_STYLES.verb}`}>
                Verb
              </span>
              <span className="text-[var(--text-muted)] font-semibold">+</span>
              <span className={`px-3 py-1 rounded-xl text-xs font-semibold ${ROLE_STYLES.object}`}>
                Object
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {GRAMMAR_EXAMPLES.map((ex) => (
                <div
                  key={ex.pinyin}
                  className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="hanzi text-xl font-semibold flex flex-wrap items-center gap-1">
                        {ex.parts.map((part, i) => (
                          <button
                            key={`${part.text}-${i}`}
                            type="button"
                            onClick={() => setLookupWord(part.text)}
                            className={`hover:underline cursor-pointer ${ROLE_TEXT_STYLES[part.role]}`}
                          >
                            {part.text}
                          </button>
                        ))}
                        <span className="text-[var(--text-primary)]">。</span>
                      </div>
                      {showPinyin && (
                        <div className="text-xs text-[var(--text-secondary)]">{ex.pinyin}</div>
                      )}
                      {showTranslation && (
                        <div className="text-xs text-[var(--text-muted)]">{ex.english}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        audioService.speakChinese(
                          ex.parts.map((p) => p.text).join(''),
                          0.88,
                        )
                      }
                      aria-label="Play grammar example"
                      className="p-2 rounded-xl bg-[var(--bg-surface-muted)] text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <img
                    src={resolveAudioUrl(ex.illustration)}
                    alt={ex.english}
                    className="w-full h-32 object-cover rounded-xl"
                  />
                </div>
              ))}
            </div>
          </section>

          {unit.patterns.map((pattern) => {
            const activeSwapIdx = patternSwaps[pattern.id] ?? 0;
            const activeSwap = pattern.swaps[activeSwapIdx] ?? pattern.swaps[0];
            const filledSentence = pattern.template.replace(/\[.*?\]/, activeSwap);

            return (
              <section key={pattern.id} className="surface-card rounded-3xl p-5 space-y-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Pattern Builder
                </div>
                <div className="hanzi text-2xl font-semibold text-[var(--text-primary)]">
                  {filledSentence}
                </div>
                {showPinyin && (
                  <div className="text-sm text-[var(--text-secondary)]">{pattern.pinyin}</div>
                )}
                {showTranslation && (
                  <div className="text-sm text-[var(--text-muted)]">{pattern.meaning}</div>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  {pattern.swaps.map((swap, idx) => (
                    <button
                      key={swap}
                      type="button"
                      onClick={() => {
                        setPatternSwaps((prev) => ({ ...prev, [pattern.id]: idx }));
                        setLookupWord(swap);
                      }}
                      className={`hanzi px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        idx === activeSwapIdx
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)]'
                      }`}
                    >
                      {swap}
                    </button>
                  ))}
                </div>
              </section>
            );
          })}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => finishModuleAndReturn('grammar', 1.5)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Grammar</span>
            </button>
          </div>
        </div>
      )}

      {/* Conversation Module */}
      {activeModule === 'conversation' && (
        <div className="space-y-4">
          <section className="surface-card rounded-3xl p-5 space-y-4">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                Mini-Dialogue · Listen & Shadow
              </span>
              <p className="text-xs text-[var(--text-secondary)]">
                Play slowly (0.75×) to catch every tone, then record your reply.
              </p>
            </div>

            <div className="space-y-3">
              {unit.dialogue.map((line, idx) => (
                <div
                  key={line.audio}
                  className={`rounded-2xl p-4 space-y-2 ${
                    line.speaker === 'A'
                      ? 'bg-[var(--bg-canvas)] border border-[var(--border-subtle)]'
                      : 'bg-[var(--accent-soft)]/50 border border-[var(--accent)]/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-semibold text-[var(--accent)]">
                        Speaker {line.speaker} · Line {idx + 1}
                      </span>
                      <div className="hanzi text-[17px] font-medium text-[var(--text-primary)]">
                        {line.hanzi}
                      </div>
                      {showPinyin && (
                        <div className="text-xs text-[var(--text-secondary)]">{line.pinyin}</div>
                      )}
                      {showTranslation && (
                        <div className="text-xs text-[var(--text-muted)]">{line.meaning}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <AudioButton
                      src={line.audio}
                      label="Play"
                      size="sm"
                      variant="subtle"
                      showSlowToggle
                    />
                    <VoiceRecorder nativeAudioSrc={line.audio} compact />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => finishModuleAndReturn('conversation', 2)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Conversation</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Check Module */}
      {activeModule === 'quiz' && activeCheck && (
        <section className="surface-card rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="font-semibold uppercase tracking-wider text-[var(--accent)]">
              Quick Check
            </span>
            <span>
              {checkIndex + 1} / {unit.vocab.length}
            </span>
          </div>

          <div className="text-center space-y-4 py-4">
            <button
              type="button"
              onClick={() => setLookupWord(activeCheck.hanzi)}
              className="hanzi text-5xl font-semibold text-[var(--text-primary)] hover:opacity-80 cursor-pointer"
            >
              {activeCheck.hanzi}
            </button>

            <div className="flex justify-center">
              <AudioButton
                src={activeCheck.audio}
                label="Hear Audio"
                variant="subtle"
                showSlowToggle
              />
            </div>

            {revealed ? (
              <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-4 max-w-sm mx-auto space-y-1">
                {showPinyin && (
                  <div className="text-base font-medium text-[var(--accent)]">
                    {activeCheck.pinyin}
                  </div>
                )}
                {showTranslation && (
                  <div className="text-sm text-[var(--text-primary)]">{activeCheck.meaning}</div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Show Answer</span>
              </button>
            )}
          </div>

          <div className="flex justify-end">
            {checkIndex + 1 < unit.vocab.length ? (
              <button
                type="button"
                onClick={() => {
                  const next = checkIndex + 1;
                  setCheckIndex(next);
                  setRevealed(false);
                  markProgress('quiz', Math.round((next / unit.vocab.length) * 100));
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
              >
                <span>Next Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => finishModuleAndReturn('quiz', 1.5)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Finish Unit</span>
              </button>
            )}
          </div>
        </section>
      )}

      <DictionaryModal
        word={lookupWord}
        settings={settings}
        onClose={() => setLookupWord(null)}
      />
    </div>
  );
}
