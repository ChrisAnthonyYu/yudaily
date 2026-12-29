import { AudioLines, Headphones, Layers, Timer } from 'lucide-react';

const MINI_GAMES = [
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
    description: 'A prompt appears—say it before the timer ends. Self-check offline or grade online.',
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

export function GamesPage() {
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
          <article key={id} className="surface-card rounded-3xl p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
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

            <div className="pt-2 mt-auto border-t border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)]">
              Activates in Phase 3 with HSK 1 audio
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
