import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  AudioLines,
  CheckCircle2,
  Headphones,
  Layers,
  RotateCcw,
  Timer,
  Volume2,
} from 'lucide-react';
import type { AppSettings, ToneNumber, VocabItem } from '../data/types';
import { HSK1_CURRICULUM } from '../data/curriculum';
import { AudioButton } from '../components/AudioButton';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { audioService } from '../services/audio';

type GameId = 'tone-ear' | 'speed-speak' | 'sentence-scramble' | 'audio-pair-match';

interface GamesPageProps {
  settings: AppSettings;
}

const MINI_GAMES: {
  id: GameId;
  title: string;
  description: string;
  icon: typeof Headphones;
  badge: string;
}[] = [
  {
    id: 'tone-ear',
    title: 'Tone Ear Trainer',
    description: 'Hear a natural syllable and tap the matching tone contour (ā / á / ǎ / à).',
    icon: Headphones,
    badge: 'Offline ready',
  },
  {
    id: 'speed-speak',
    title: 'Speed Speak',
    description: 'A prompt appears—say it before the timer ends. Record and self-check offline.',
    icon: Timer,
    badge: 'Mic practice',
  },
  {
    id: 'sentence-scramble',
    title: 'Sentence Scramble',
    description: 'Arrange shuffled word tiles into natural Mainland Mandarin word order.',
    icon: Layers,
    badge: 'Word order',
  },
  {
    id: 'audio-pair-match',
    title: 'Audio Pair Match',
    description: 'Match spoken MP3 clips to meanings and pinyin at your current HSK level.',
    icon: AudioLines,
    badge: 'Listening',
  },
];

const TONE_CHOICES: { tone: ToneNumber; mark: string; name: string; className: string }[] = [
  { tone: 1, mark: 'ā', name: '1st · High flat', className: 'tone-1' },
  { tone: 2, mark: 'á', name: '2nd · Rising', className: 'tone-2' },
  { tone: 3, mark: 'ǎ', name: '3rd · Dipping', className: 'tone-3' },
  { tone: 4, mark: 'à', name: '4th · Falling', className: 'tone-4' },
];

interface ScrambleRound {
  id: string;
  meaning: string;
  tokens: string[];
  audio: string;
}

const SCRAMBLE_ROUNDS: ScrambleRound[] = [
  { id: 'sc-1', meaning: 'Hello, my name is Xiaoyu.', tokens: ['你好，', '我', '叫', '小语。'], audio: '/audio/hsk1/s-nihao.mp3' },
  { id: 'sc-2', meaning: 'What is your name?', tokens: ['你', '叫', '什么', '名字？'], audio: '/audio/hsk1/s-mingzi.mp3' },
  { id: 'sc-3', meaning: "It is three o'clock now.", tokens: ['现在', '三点', '了。'], audio: '/audio/hsk1/s-san.mp3' },
  { id: 'sc-4', meaning: 'I would like an iced coffee.', tokens: ['我', '要', '一杯', '冰咖啡。'], audio: '/audio/hsk1/s-kafei.mp3' },
  { id: 'sc-5', meaning: 'Where is the subway station?', tokens: ['地铁站', '在', '哪里？'], audio: '/audio/hsk1/s-nali.mp3' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function ToneEarGame({ items }: { items: VocabItem[] }) {
  const singleSyllable = useMemo(
    () => items.filter((v) => v.tones.length === 1 && v.tones[0] >= 1 && v.tones[0] <= 4),
    [items],
  );
  const pool = singleSyllable.length >= 4 ? singleSyllable : items;

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<ToneNumber | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const current = pool[index % pool.length];
  const answer = current.tones[0];
  const isCorrect = selected === answer;

  const handlePick = (tone: ToneNumber) => {
    if (selected !== null) return;
    setSelected(tone);
    if (tone === answer) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    audioService.stop();
    setSelected(null);
    setIndex((i) => i + 1);
  };

  return (
    <section className="surface-card rounded-3xl p-6 space-y-6 max-w-xl mx-auto">
      <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
        <span>Score: {score}</span>
        <span>Streak: {streak}</span>
      </div>

      <div className="text-center space-y-4 py-2">
        <p className="text-sm text-[var(--text-secondary)]">
          Tap Listen, then identify the tone you hear.
        </p>
        <div className="flex justify-center">
          <AudioButton src={current.audio} label="Listen to Clip" />
        </div>
        {selected !== null && (
          <div className="space-y-1 pt-2">
            <div className={`hanzi text-4xl font-semibold tone-${answer}`}>{current.hanzi}</div>
            <div className="text-sm text-[var(--text-secondary)]">
              {current.pinyin} — {current.meaning}
            </div>
            <div
              className={`text-sm font-semibold ${
                isCorrect ? 'text-[var(--accent)]' : 'text-[var(--tone-1)]'
              }`}
            >
              {isCorrect ? 'Nice ear!' : `That was tone ${answer}`}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {TONE_CHOICES.map((choice) => {
          let style =
            'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)]';
          if (selected !== null) {
            if (choice.tone === answer) {
              style = 'bg-[var(--accent-soft)] ring-2 ring-[var(--accent)] text-[var(--text-primary)]';
            } else if (choice.tone === selected) {
              style = 'bg-red-500/15 ring-2 ring-red-500/60 text-[var(--text-primary)]';
            } else {
              style = 'bg-[var(--bg-surface-muted)] opacity-50 text-[var(--text-muted)]';
            }
          }
          return (
            <button
              key={choice.tone}
              type="button"
              onClick={() => handlePick(choice.tone)}
              className={`rounded-2xl p-4 text-center transition-all cursor-pointer ${style}`}
            >
              <div className={`text-3xl font-semibold ${choice.className}`}>{choice.mark}</div>
              <div className="text-xs font-medium mt-1">{choice.name}</div>
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleNext}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
          >
            Next Clip
          </button>
        </div>
      )}
    </section>
  );
}

function SpeedSpeakGame({ items, settings }: { items: VocabItem[]; settings: AppSettings }) {
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(6);
  const [running, setRunning] = useState(true);

  const current = items[index % items.length];

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [running, secondsLeft]);

  const handleNext = () => {
    audioService.stop();
    setIndex((i) => i + 1);
    setSecondsLeft(6);
    setRunning(true);
  };

  return (
    <section className="surface-card rounded-3xl p-6 text-center space-y-6 max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Prompt {(index % items.length) + 1} of {items.length}
        </span>
        <span
          className={`text-sm font-semibold tabular-nums px-3 py-1 rounded-full ${
            secondsLeft <= 2
              ? 'bg-red-500/15 text-[var(--tone-1)]'
              : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
          }`}
        >
          {secondsLeft}s
        </span>
      </div>

      <div className="py-4 space-y-2">
        <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider">
          Say in Mandarin
        </div>
        <div className="text-2xl font-semibold text-[var(--text-primary)]">{current.meaning}</div>
        {secondsLeft === 0 && (
          <div className="pt-3 space-y-1">
            <div className="hanzi text-4xl font-semibold text-[var(--accent)]">{current.hanzi}</div>
            {settings.showPinyin && (
              <div className="text-sm text-[var(--text-secondary)]">{current.pinyin}</div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <VoiceRecorder nativeAudioSrc={current.audio} compact />
        <AudioButton src={current.audio} label="Hear Native" size="sm" variant="subtle" />
      </div>

      <div className="flex justify-center gap-2">
        {secondsLeft > 0 && (
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(0);
            }}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-[var(--bg-surface-muted)] text-[var(--text-primary)] cursor-pointer"
          >
            Reveal Now
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          className="px-5 py-2 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
        >
          Next Prompt
        </button>
      </div>
    </section>
  );
}

function SentenceScrambleGame() {
  const [roundIdx, setRoundIdx] = useState(0);
  const round = SCRAMBLE_ROUNDS[roundIdx % SCRAMBLE_ROUNDS.length];

  const [pool, setPool] = useState<{ id: number; text: string }[]>(() =>
    shuffle(round.tokens.map((text, id) => ({ id, text }))),
  );
  const [picked, setPicked] = useState<{ id: number; text: string }[]>([]);
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null);

  const loadRound = (nextIdx: number) => {
    audioService.stop();
    const nextRound = SCRAMBLE_ROUNDS[nextIdx % SCRAMBLE_ROUNDS.length];
    setRoundIdx(nextIdx);
    setPool(shuffle(nextRound.tokens.map((text, id) => ({ id, text }))));
    setPicked([]);
    setChecked(null);
  };

  const handlePickTile = (tile: { id: number; text: string }) => {
    setChecked(null);
    setPool((prev) => prev.filter((t) => t.id !== tile.id));
    setPicked((prev) => [...prev, tile]);
  };

  const handleReturnTile = (tile: { id: number; text: string }) => {
    setChecked(null);
    setPicked((prev) => prev.filter((t) => t.id !== tile.id));
    setPool((prev) => [...prev, tile]);
  };

  const handleCheck = () => {
    const built = picked.map((t) => t.text).join('');
    const target = round.tokens.join('');
    setChecked(built === target ? 'correct' : 'wrong');
  };

  return (
    <section className="surface-card rounded-3xl p-6 space-y-5 max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Sentence {(roundIdx % SCRAMBLE_ROUNDS.length) + 1} of {SCRAMBLE_ROUNDS.length}
        </span>
        <AudioButton src={round.audio} label="Hint" size="sm" variant="subtle" />
      </div>

      <p className="text-base font-medium text-[var(--text-primary)]">{round.meaning}</p>

      {/* Answer tray */}
      <div className="min-h-[60px] rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 flex flex-wrap gap-2 items-center">
        {picked.length === 0 ? (
          <span className="text-xs text-[var(--text-muted)]">Tap tiles below in order…</span>
        ) : (
          picked.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => handleReturnTile(tile)}
              className="hanzi px-3.5 py-2 rounded-xl text-base font-semibold bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
            >
              {tile.text}
            </button>
          ))
        )}
      </div>

      {/* Shuffled pool */}
      <div className="flex flex-wrap gap-2 justify-center min-h-[44px]">
        {pool.map((tile) => (
          <button
            key={tile.id}
            type="button"
            onClick={() => handlePickTile(tile)}
            className="hanzi px-4 py-2 rounded-xl text-base font-semibold bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] cursor-pointer"
          >
            {tile.text}
          </button>
        ))}
      </div>

      {checked && (
        <div
          className={`text-sm font-semibold text-center ${
            checked === 'correct' ? 'text-[var(--accent)]' : 'text-[var(--tone-1)]'
          }`}
        >
          {checked === 'correct'
            ? `Correct! ${round.tokens.join('')}`
            : 'Not quite — tap tiles to rearrange.'}
        </div>
      )}

      <div className="flex justify-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => loadRound(roundIdx)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
        {checked === 'correct' ? (
          <button
            type="button"
            onClick={() => loadRound(roundIdx + 1)}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
          >
            Next Sentence
          </button>
        ) : (
          <button
            type="button"
            disabled={pool.length > 0}
            onClick={handleCheck}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            Check
          </button>
        )}
      </div>
    </section>
  );
}

function AudioPairMatchGame({ items }: { items: VocabItem[] }) {
  const [roundSeed, setRoundSeed] = useState(0);
  const roundItems = useMemo(() => shuffle(items).slice(0, 4), [items, roundSeed]);
  const audioOrder = useMemo(() => shuffle(roundItems), [roundItems]);
  const meaningOrder = useMemo(() => shuffle(roundItems), [roundItems]);

  const [selectedAudioId, setSelectedAudioId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  const handleSelectAudio = (item: VocabItem) => {
    if (matchedIds.includes(item.id)) return;
    setSelectedAudioId(item.id);
    setWrongFlash(null);
    void audioService.play(item.audio);
  };

  const handleSelectMeaning = (item: VocabItem) => {
    if (!selectedAudioId || matchedIds.includes(item.id)) return;
    if (selectedAudioId === item.id) {
      setMatchedIds((prev) => [...prev, item.id]);
      setSelectedAudioId(null);
      setWrongFlash(null);
    } else {
      setWrongFlash(item.id);
      window.setTimeout(() => setWrongFlash(null), 500);
    }
  };

  const allMatched = matchedIds.length === roundItems.length;

  const handlePlayAgain = () => {
    audioService.stop();
    setMatchedIds([]);
    setSelectedAudioId(null);
    setWrongFlash(null);
    setRoundSeed((s) => s + 1);
  };

  return (
    <section className="surface-card rounded-3xl p-6 space-y-5 max-w-2xl mx-auto">
      <p className="text-sm text-[var(--text-secondary)] text-center">
        Tap a clip on the left, then match it to its meaning on the right.
      </p>

      {allMatched ? (
        <div className="text-center py-6 space-y-4">
          <CheckCircle2 className="w-10 h-10 text-[var(--accent)] mx-auto" />
          <div className="text-lg font-semibold text-[var(--text-primary)]">All pairs matched!</div>
          <button
            type="button"
            onClick={handlePlayAgain}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer"
          >
            Play New Round
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2.5">
            {audioOrder.map((item, idx) => {
              const matched = matchedIds.includes(item.id);
              const active = selectedAudioId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={matched}
                  onClick={() => handleSelectAudio(item)}
                  className={`w-full rounded-2xl px-4 py-3.5 flex items-center justify-center gap-2 text-sm font-semibold transition-all cursor-pointer disabled:cursor-default ${
                    matched
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] opacity-60'
                      : active
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Clip {idx + 1}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {meaningOrder.map((item) => {
              const matched = matchedIds.includes(item.id);
              const isWrong = wrongFlash === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={matched}
                  onClick={() => handleSelectMeaning(item)}
                  className={`w-full rounded-2xl px-3 py-3 text-center transition-all cursor-pointer disabled:cursor-default ${
                    matched
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] opacity-60'
                      : isWrong
                        ? 'bg-red-500/15 ring-2 ring-red-500/60 text-[var(--text-primary)]'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)]'
                  }`}
                >
                  <div className="text-sm font-semibold">{item.meaning}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{item.pinyin}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export function GamesPage({ settings }: GamesPageProps) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const allVocab = useMemo<VocabItem[]>(
    () => HSK1_CURRICULUM.units.flatMap((u) => u.vocab),
    [],
  );

  if (activeGame) {
    const meta = MINI_GAMES.find((g) => g.id === activeGame)!;
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              audioService.stop();
              setActiveGame(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Games</span>
          </button>
          <span className="text-sm font-semibold text-[var(--text-primary)]">{meta.title}</span>
        </div>

        {activeGame === 'tone-ear' && <ToneEarGame items={allVocab} />}
        {activeGame === 'speed-speak' && <SpeedSpeakGame items={allVocab} settings={settings} />}
        {activeGame === 'sentence-scramble' && <SentenceScrambleGame />}
        {activeGame === 'audio-pair-match' && <AudioPairMatchGame items={allVocab} />}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Practice Games
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Short, focused drills for ear training, speaking speed, and sentence structure.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MINI_GAMES.map(({ id, title, description, icon: Icon, badge }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveGame(id)}
            className="surface-card rounded-3xl p-5 flex flex-col gap-4 text-left transition-all hover:border-[var(--accent)] cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3 w-full">
              <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]">
                {badge}
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">{title}</h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
            </div>

            <div className="pt-2 mt-auto border-t border-[var(--border-subtle)] text-xs font-semibold text-[var(--accent)] w-full">
              Play →
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
