import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Turtle, Volume2 } from 'lucide-react';
import { audioService } from '../services/audio';
import { addDailyStudyMinutes } from '../services/progress';

interface PinyinBootcampProps {
  onExit: () => void;
}

const TONES = [
  {
    tone: 1,
    mark: 'ā',
    sample: 'mā',
    hanzi: '妈',
    meaning: 'mother',
    name: '1st · High & Flat',
    tip: 'Hold a steady high note, like singing "laaa".',
    colorClass: 'tone-1',
    path: 'M 8 12 L 56 12',
  },
  {
    tone: 2,
    mark: 'á',
    sample: 'má',
    hanzi: '麻',
    meaning: 'hemp / numb',
    name: '2nd · Rising',
    tip: 'Scoop up like asking "Huh?" or "What?"',
    colorClass: 'tone-2',
    path: 'M 8 34 Q 30 24 56 10',
  },
  {
    tone: 3,
    mark: 'ǎ',
    sample: 'mǎ',
    hanzi: '马',
    meaning: 'horse',
    name: '3rd · Low Dipping',
    tip: 'Drop low and slightly relax back up.',
    colorClass: 'tone-3',
    path: 'M 8 24 Q 28 40 56 18',
  },
  {
    tone: 4,
    mark: 'à',
    sample: 'mà',
    hanzi: '骂',
    meaning: 'to scold',
    name: '4th · Falling',
    tip: 'Short, firm drop like saying "No!"',
    colorClass: 'tone-4',
    path: 'M 8 10 L 56 36',
  },
  {
    tone: 5,
    mark: 'a',
    sample: 'ma',
    hanzi: '吗',
    meaning: 'question marker',
    name: 'Neutral · Light',
    tip: 'Quick, soft, and unstressed.',
    colorClass: 'tone-5',
    path: 'M 24 24 L 40 24',
  },
];

const SANDHI_RULES = [
  {
    title: 'Two 3rd Tones → 2nd + 3rd',
    written: 'nǐ hǎo',
    spoken: 'ní hǎo',
    hanzi: '你好',
    note: 'The first 3rd tone rises so it flows smoothly into the next.',
  },
  {
    title: '不 (bù) before a 4th Tone',
    written: 'bù shì',
    spoken: 'bú shì',
    hanzi: '不是',
    note: '不 shifts to rising (bú) before another falling 4th tone.',
  },
  {
    title: '一 (yī) changes in sentences',
    written: 'yī gè / yī bēi',
    spoken: 'yí gè / yì bēi',
    hanzi: '一个 / 一杯',
    note: 'Rising before a 4th tone; falling before 1st, 2nd, or 3rd tones.',
  },
];

const TRICKY_SOUNDS = [
  { group: 'b / p', sample: 'bā · pā', hanzi: '八 怕', tip: 'b is soft (no puff of air); p pops with air.' },
  { group: 'j / q / x', sample: 'jī · qī · xī', hanzi: '鸡 七 西', tip: 'Flat smile, tongue tip behind lower teeth.' },
  { group: 'zh / ch / sh', sample: 'zhī · chī · shī', hanzi: '知 吃 师', tip: 'Curl tongue tip gently upward toward the roof.' },
  { group: 'z / c / s', sample: 'zì · cì · sì', hanzi: '字 次 四', tip: 'Like "dz / ts / s" with tongue flat behind teeth.' },
  { group: 'ü (yu)', sample: 'nǚ · lǜ', hanzi: '女 绿', tip: 'Say "ee" while rounding your lips like "oo".' },
];

const EAR_QUIZ = [
  { hanzi: '妈', pinyin: 'mā', correctTone: 1 },
  { hanzi: '马', pinyin: 'mǎ', correctTone: 3 },
  { hanzi: '骂', pinyin: 'mà', correctTone: 4 },
  { hanzi: '麻', pinyin: 'má', correctTone: 2 },
];

export function PinyinBootcamp({ onExit }: PinyinBootcampProps) {
  const [slowMode, setSlowMode] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedTone, setSelectedTone] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const speak = (text: string) => {
    audioService.speakChinese(text, slowMode ? 0.65 : 0.9);
  };

  const currentQuestion = EAR_QUIZ[quizIndex];
  const quizDone = quizIndex >= EAR_QUIZ.length;

  const handleAnswer = (tone: number) => {
    if (selectedTone !== null || quizDone) return;
    setSelectedTone(tone);
    if (tone === currentQuestion.correctTone) {
      setScore((prev) => prev + 1);
    }
    addDailyStudyMinutes(0.5);
  };

  const handleNextQuestion = () => {
    setSelectedTone(null);
    setQuizIndex((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Learn</span>
        </button>

        <button
          type="button"
          onClick={() => setSlowMode((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
            slowMode
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
              : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Turtle className="w-3.5 h-3.5" />
          <span>Slow 0.75× {slowMode ? 'On' : 'Off'}</span>
        </button>
      </div>

      <header className="space-y-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
          Start Here · Zero-Level Bootcamp
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Pinyin & Tones Starter
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Train your ear on the 4+1 Mandarin tones, spoken tone changes, and tricky sounds before Unit 1.
        </p>
      </header>

      {/* 4+1 Tones with pitch curves */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)] px-1">
          The 4 Tones + Neutral Tone
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {TONES.map((item) => (
            <button
              key={item.tone}
              type="button"
              onClick={() => speak(item.hanzi)}
              className="surface-card rounded-3xl p-4 text-left space-y-2.5 hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className={`text-2xl font-bold ${item.colorClass}`}>{item.sample}</span>
                <Volume2 className="w-4 h-4 text-[var(--text-muted)]" />
              </div>

              <svg viewBox="0 0 64 46" className="w-full h-10 overflow-visible">
                <line x1="6" y1="12" x2="58" y2="12" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="6" y1="24" x2="58" y2="24" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="6" y1="36" x2="58" y2="36" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
                <path
                  d={item.path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className={item.colorClass}
                />
              </svg>

              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">{item.name}</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  <span className="hanzi font-medium text-[var(--text-secondary)]">{item.hanzi}</span> · {item.meaning}
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                  {item.tip}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Tone Sandhi Rules */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)] px-1">
          Written vs. Spoken (Tone Changes)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SANDHI_RULES.map((rule) => (
            <button
              key={rule.title}
              type="button"
              onClick={() => speak(rule.hanzi.split('/')[0].trim())}
              className="surface-card rounded-3xl p-4 text-left space-y-2 hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="hanzi text-lg font-semibold text-[var(--text-primary)]">
                  {rule.hanzi}
                </span>
                <Volume2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
              </div>
              <div className="text-xs font-semibold text-[var(--text-primary)]">{rule.title}</div>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-lg bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] line-through">
                  {rule.written}
                </span>
                <span className="text-[var(--text-muted)]">→</span>
                <span className="px-2 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                  {rule.spoken}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{rule.note}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Tricky Initials */}
      <section className="surface-card rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Tricky Sounds (Tap to Hear)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {TRICKY_SOUNDS.map((sound) => (
            <button
              key={sound.group}
              type="button"
              onClick={() => speak(sound.hanzi)}
              className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 text-left hover:border-[var(--accent)] transition-colors cursor-pointer space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--accent)]">{sound.group}</span>
                <span className="hanzi text-xs text-[var(--text-secondary)]">{sound.hanzi}</span>
              </div>
              <div className="text-xs font-medium text-[var(--text-primary)]">{sound.sample}</div>
              <p className="text-[11px] text-[var(--text-secondary)]">{sound.tip}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Ear Check */}
      <section className="surface-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Quick Tone Ear Check</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Listen to the syllable and pick the tone you hear.
            </p>
          </div>
          {!quizDone && (
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              {quizIndex + 1} / {EAR_QUIZ.length}
            </span>
          )}
        </div>

        {quizDone ? (
          <div className="rounded-2xl bg-[var(--accent-soft)] p-5 text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 mx-auto text-[var(--accent)]" />
            <div className="text-base font-semibold text-[var(--text-primary)]">
              Score: {score} / {EAR_QUIZ.length}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Great warmup! You’re ready for Unit 1.
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setQuizIndex(0);
                  setScore(0);
                  setSelectedTone(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
              >
                Start HSK 1 →
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => speak(currentQuestion.hanzi)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Play Mystery Tone</span>
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[1, 2, 3, 4].map((tone) => {
                const picked = selectedTone === tone;
                const isCorrect = tone === currentQuestion.correctTone;
                let style = 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]';
                if (selectedTone !== null) {
                  if (isCorrect) style = 'bg-[var(--accent)] text-[var(--accent-contrast)]';
                  else if (picked) style = 'bg-red-500/20 text-[var(--tone-1)] ring-1 ring-[var(--tone-1)]';
                }
                return (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => handleAnswer(tone)}
                    className={`py-3 px-3 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${style}`}
                  >
                    Tone {tone} ({['ā', 'á', 'ǎ', 'à'][tone - 1]})
                  </button>
                );
              })}
            </div>

            {selectedTone !== null && (
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Answer: <strong className="hanzi">{currentQuestion.hanzi}</strong> ({currentQuestion.pinyin}) — Tone {currentQuestion.correctTone}
                </span>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                >
                  {quizIndex + 1 === EAR_QUIZ.length ? 'See Score' : 'Next →'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
