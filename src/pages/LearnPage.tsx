import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Mic,
  Play,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { HSK_LEVELS, HSK1_UNIT_PREVIEWS, TONE_LEGEND } from '../data/mockLevels';
import type { AppSettings, CurriculumUnit } from '../data/types';
import { getCurriculumLevel } from '../data/curriculum';
import {
  DAILY_GOAL_MINUTES,
  getUnitOverallPercent,
  loadAllModuleProgress,
  loadDailyStudy,
} from '../services/progress';
import { ProgressRing } from '../components/ProgressRing';
import { ToneText } from '../components/ToneText';

interface LearnPageProps {
  settings: AppSettings;
  completedUnitIds: string[];
  onSelectLevel: (level: number) => void;
  onStartUnit: (unit: CurriculumUnit) => void;
  onOpenBootcamp: () => void;
  onOpenReview: () => void;
}

const LEVEL_GROUPS = [
  { label: 'Elementary', range: 'HSK 1–2', levels: [1, 2] },
  { label: 'Intermediate', range: 'HSK 3–5', levels: [3, 4, 5] },
  { label: 'Advanced & Mastery', range: 'HSK 6–9', levels: [6, 7, 8, 9] },
];

export function LearnPage({
  settings,
  completedUnitIds,
  onSelectLevel,
  onStartUnit,
  onOpenBootcamp,
  onOpenReview,
}: LearnPageProps) {
  const [showAllLevels, setShowAllLevels] = useState(false);

  const currentLevel = HSK_LEVELS.find((l) => l.level === settings.activeLevel) ?? HSK_LEVELS[0];
  const levelCurriculum = getCurriculumLevel(currentLevel.level);

  const allModuleProgress = useMemo(() => loadAllModuleProgress(), [completedUnitIds]);
  const dailyStudy = useMemo(() => loadDailyStudy(), [completedUnitIds]);

  const completedInLevel = levelCurriculum
    ? levelCurriculum.units.filter((u) => completedUnitIds.includes(u.id)).length
    : 0;
  const totalInLevel = levelCurriculum?.units.length ?? currentLevel.totalUnits;
  const progress = totalInLevel > 0 ? completedInLevel / totalInLevel : 0;

  const nextUnit =
    levelCurriculum?.units.find((u) => !completedUnitIds.includes(u.id)) ??
    levelCurriculum?.units[0] ??
    null;

  const dailyPct = Math.min(100, Math.round((dailyStudy.minutes / DAILY_GOAL_MINUTES) * 100));

  return (
    <div className="space-y-5">
      {/* Daily Goal Bar + Quick Review */}
      <section className="surface-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs font-semibold shrink-0">
            <Flame className="w-3.5 h-3.5" />
            <span>{dailyStudy.streak}</span>
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--text-primary)]">
                Daily goal: {Math.round(dailyStudy.minutes)}/{DAILY_GOAL_MINUTES} min
              </span>
              <span className="text-[var(--text-muted)]">{dailyPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenReview}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90 cursor-pointer shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Review</span>
        </button>
      </section>

      {/* Pinyin & Tones Bootcamp Banner (Always accessible above HSK 1) */}
      <button
        type="button"
        onClick={onOpenBootcamp}
        className="w-full rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-[#0F9D8A]/12 via-[#0F9D8A]/6 to-amber-500/10 border border-[var(--accent)]/25 flex items-center justify-between gap-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)]">
                Start Here
              </span>
              <span className="text-xs font-medium text-[var(--accent)]">pīnyīn</span>
            </div>
            <div className="text-[15px] font-semibold text-[var(--text-primary)] mt-0.5">
              Pinyin & Tones Bootcamp
            </div>
            <div className="text-xs text-[var(--text-secondary)] truncate">
              4+1 tones, spoken tone changes (nǐ hǎo → ní hǎo) & tricky sounds
            </div>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 text-[var(--accent)] shrink-0" />
      </button>

      {/* HSK Level Selector Pills + Overview Button */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 flex-1">
          {HSK_LEVELS.map((lvl) => {
            const isActive = lvl.level === currentLevel.level;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => onSelectLevel(lvl.level)}
                className={`shrink-0 px-3.5 py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAllLevels(true)}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">All Levels</span>
        </button>
      </div>

      {/* Level Summary Card */}
      <section className="surface-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex items-center gap-4">
          <ProgressRing
            progress={progress}
            size={64}
            strokeWidth={5}
            label={`${Math.round(progress * 100)}%`}
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {currentLevel.label} — {currentLevel.subtitle}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {completedInLevel} of {totalInLevel} topic units · ~{currentLevel.estimatedMinutes}{' '}
              min total · Speaking-first Putonghua
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!nextUnit}
          onClick={() => nextUnit && onStartUnit(nextUnit)}
          className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold shrink-0 transition-opacity ${
            nextUnit
              ? 'bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 cursor-pointer'
              : 'bg-[var(--accent-soft)] text-[var(--accent)] cursor-default'
          }`}
        >
          <Play className="w-4 h-4 fill-current" />
          <span>
            {nextUnit
              ? completedInLevel === 0
                ? 'Start Unit 1'
                : completedInLevel === totalInLevel
                  ? 'Review Again'
                  : `Continue: ${nextUnit.title}`
              : 'Coming Soon'}
          </span>
        </button>
      </section>

      {/* Subtle Tone Color Legend */}
      {settings.showToneColors && (
        <section className="flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
          <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
            Tone colors
          </span>
          {TONE_LEGEND.map((item) => (
            <div key={item.tone} className="inline-flex items-center gap-1.5 text-xs">
              <span className={`font-semibold text-sm ${item.className}`}>{item.mark}</span>
              <span className="text-[var(--text-secondary)]">{item.label}</span>
            </div>
          ))}
        </section>
      )}

      {/* Topic Units Grid */}
      {levelCurriculum && levelCurriculum.units.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">
              {currentLevel.label} Topic Units
            </h2>
            <span className="text-xs text-[var(--text-muted)]">Tap any unit to open modules</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {levelCurriculum.units.map((realUnit, idx) => {
              const preview = HSK1_UNIT_PREVIEWS.find((p) => p.id === realUnit.id);
              const firstVocab = realUnit.vocab[0];
              const hanziTag = preview?.hanziTag ?? firstVocab?.hanzi ?? currentLevel.label;
              const pinyinTag = preview?.pinyinTag ?? firstVocab?.pinyin ?? '';
              const tagTones = preview?.tagTones ?? firstVocab?.tones ?? [];
              const durationLabel = preview?.durationLabel ?? '5–7 min';
              const isCompleted = completedUnitIds.includes(realUnit.id);
              const pct = isCompleted ? 100 : getUnitOverallPercent(allModuleProgress[realUnit.id]);
              const metaLabel = `${realUnit.vocab.length} words · ${realUnit.patterns.length} patterns · ${realUnit.dialogue.length}-line dialogue`;

              return (
                <button
                  key={realUnit.id}
                  type="button"
                  onClick={() => onStartUnit(realUnit)}
                  className="surface-card rounded-3xl p-5 flex flex-col justify-between gap-4 text-left transition-all hover:border-[var(--accent)] cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4 w-full">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                          Unit {idx + 1}
                        </span>
                        <span className="text-[var(--text-muted)]">·</span>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <Clock className="w-3.5 h-3.5" />
                          {durationLabel}
                        </span>
                      </div>
                      <h3 className="text-[17px] font-semibold text-[var(--text-primary)]">
                        {realUnit.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {realUnit.description}
                      </p>
                    </div>

                    <div className="shrink-0 rounded-2xl bg-[var(--bg-surface-muted)] px-3.5 py-2.5 text-center">
                      <ToneText
                        hanzi={hanziTag}
                        pinyin={pinyinTag}
                        tones={tagTones}
                        showToneColors={settings.showToneColors}
                        showPinyin={settings.showPinyin}
                        hanziClassName="text-xl font-semibold text-[var(--text-primary)]"
                        pinyinClassName="text-[11px] justify-center w-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 w-full">
                    {pct > 0 && !isCompleted && (
                      <div className="h-1.5 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] w-full">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                        <Mic className="w-3.5 h-3.5" />
                        {metaLabel}
                      </span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Done
                        </span>
                      ) : pct > 0 ? (
                        <span className="text-xs font-semibold text-[var(--accent)]">{pct}%</span>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--accent)]">Start →</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="surface-card rounded-3xl p-8 text-center space-y-2">
          <Sparkles className="w-6 h-6 mx-auto text-[var(--accent)]" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {currentLevel.label} Pack Planned
          </h2>
        </section>
      )}

      {/* Grouped All-Levels Overview Modal */}
      {showAllLevels && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setShowAllLevels(false)}
          role="dialog"
          aria-modal="true"
          aria-label="All HSK levels"
        >
          <div
            className="w-full sm:max-w-lg max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">Main Course</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  HSK 1–9 grouped by stage · Mainland Putonghua
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllLevels(false)}
                className="p-2 rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] cursor-pointer"
                aria-label="Close levels overview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {LEVEL_GROUPS.map((group) => (
              <div key={group.label} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                    {group.label}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">{group.range}</span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {group.levels.map((lvlNum) => {
                    const meta = HSK_LEVELS.find((l) => l.level === lvlNum)!;
                    const data = getCurriculumLevel(lvlNum);
                    const vocabCount = data
                      ? data.units.reduce((sum, u) => sum + u.vocab.length, 0)
                      : 0;
                    const patternCount = data
                      ? data.units.reduce((sum, u) => sum + u.patterns.length, 0)
                      : 0;
                    const active = settings.activeLevel === lvlNum;

                    return (
                      <button
                        key={lvlNum}
                        type="button"
                        onClick={() => {
                          onSelectLevel(lvlNum);
                          setShowAllLevels(false);
                        }}
                        className={`rounded-2xl p-3.5 text-left border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[var(--text-primary)]">
                            {meta.label} · {meta.subtitle}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                            {meta.totalUnits} units · {vocabCount} words · {patternCount} grammar
                            patterns
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
