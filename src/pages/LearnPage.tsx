import { Clock, Mic, Play, Sparkles } from 'lucide-react';
import {
  HSK_LEVELS,
  HSK1_UNIT_PREVIEWS,
  LESSON_FLOW_STEPS,
  TONE_LEGEND,
} from '../data/mockLevels';
import type { AppSettings } from '../data/types';
import { getCurriculumLevel } from '../data/curriculum';
import { ProgressRing } from '../components/ProgressRing';
import { ToneText } from '../components/ToneText';

interface LearnPageProps {
  settings: AppSettings;
  onSelectLevel: (level: number) => void;
}

export function LearnPage({ settings, onSelectLevel }: LearnPageProps) {
  const currentLevel = HSK_LEVELS.find((l) => l.level === settings.activeLevel) ?? HSK_LEVELS[0];
  const levelCurriculum = getCurriculumLevel(currentLevel.level);
  const progress =
    currentLevel.totalUnits > 0 ? currentLevel.completedUnits / currentLevel.totalUnits : 0;

  return (
    <div className="space-y-6">
      {/* HSK Level Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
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
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                {currentLevel.label} — {currentLevel.subtitle}
              </h1>
            </div>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {currentLevel.completedUnits} of {currentLevel.totalUnits} topic units · ~
              {currentLevel.estimatedMinutes} min total · Speaking-first Putonghua
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled
          title="Interactive lessons arrive in Phase 3"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold bg-[var(--accent-soft)] text-[var(--accent)] cursor-default shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{currentLevel.available ? 'Audio Ready · Phase 3 Player Next' : 'Coming Soon'}</span>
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

      {/* Topic Units Grid (two columns on iPad / desktop) */}
      {currentLevel.level === 1 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">
              Starter Topic Units
            </h2>
            <span className="text-xs text-[var(--text-muted)]">4 units · Simplified (zh-CN)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HSK1_UNIT_PREVIEWS.map((unit) => {
              const realUnit = levelCurriculum?.units.find((u) => u.id === unit.id);
              const metaLabel = realUnit
                ? `${realUnit.vocab.length} words · ${realUnit.patterns.length} patterns · ${realUnit.dialogue.length}-line dialogue`
                : 'Listen · Pattern · Dialogue · Check';
              return (
              <article
                key={unit.id}
                className="surface-card rounded-3xl p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                        Unit {unit.order}
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                        <Clock className="w-3.5 h-3.5" />
                        {unit.durationLabel}
                      </span>
                    </div>
                    <h3 className="text-[17px] font-semibold text-[var(--text-primary)]">
                      {unit.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {unit.description}
                    </p>
                  </div>

                  <div className="shrink-0 rounded-2xl bg-[var(--bg-surface-muted)] px-3.5 py-2.5 text-center">
                    <ToneText
                      hanzi={unit.hanziTag}
                      pinyin={unit.pinyinTag}
                      tones={unit.tagTones}
                      showToneColors={settings.showToneColors}
                      showPinyin={settings.showPinyin}
                      hanziClassName="text-xl font-semibold text-[var(--text-primary)]"
                      pinyinClassName="text-[11px] justify-center w-full"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                    <Mic className="w-3.5 h-3.5" />
                    {metaLabel}
                  </span>
                  <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                    {unit.stepsCompleted}/{unit.totalSteps}
                  </span>
                </div>
              </article>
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
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            YǔDaily is built on a shared HSK 1–9 JSON schema. {currentLevel.label} unlocks in Phase
            5 by adding <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface-muted)]">hsk{currentLevel.level}.json</code> and running the audio script.
          </p>
        </section>
      )}

      {/* 5–7 Minute Speaking-First Flow */}
      <section className="surface-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">
            Every Lesson: 5–7 Minute Speaking-First Flow
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LESSON_FLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-[var(--bg-surface-muted)] p-3.5 space-y-1"
            >
              <span className="text-[11px] font-semibold text-[var(--accent)]">
                STEP {item.step}
              </span>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
