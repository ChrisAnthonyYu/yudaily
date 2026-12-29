export type UnitModuleId = 'vocab' | 'grammar' | 'conversation' | 'quiz';

export type UnitModuleProgress = Partial<Record<UnitModuleId, number>>;

type AllModuleProgress = Record<string, UnitModuleProgress>;

const MODULE_PROGRESS_KEY = 'yudaily-module-progress';
const DAILY_STUDY_KEY = 'yudaily-daily-study';
export const DAILY_GOAL_MINUTES = 15;

interface DailyStudyState {
  date: string;
  minutes: number;
  streak: number;
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function loadAllModuleProgress(): AllModuleProgress {
  try {
    const raw = localStorage.getItem(MODULE_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as AllModuleProgress) : {};
  } catch {
    return {};
  }
}

export function saveUnitModuleProgress(
  unitId: string,
  moduleId: UnitModuleId,
  percent: number,
): UnitModuleProgress {
  const all = loadAllModuleProgress();
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const current = all[unitId] ?? {};
  const nextPercent = Math.max(current[moduleId] ?? 0, clamped);
  const nextUnit: UnitModuleProgress = {
    ...current,
    [moduleId]: nextPercent,
  };
  all[unitId] = nextUnit;
  try {
    localStorage.setItem(MODULE_PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors
  }
  return nextUnit;
}

export function getUnitOverallPercent(progress: UnitModuleProgress | undefined): number {
  if (!progress) return 0;
  const ids: UnitModuleId[] = ['vocab', 'grammar', 'conversation', 'quiz'];
  const sum = ids.reduce((acc, id) => acc + (progress[id] ?? 0), 0);
  return Math.round(sum / ids.length);
}

export function loadDailyStudy(): DailyStudyState {
  const today = todayKey();
  try {
    const raw = localStorage.getItem(DAILY_STUDY_KEY);
    if (!raw) return { date: today, minutes: 0, streak: 0 };
    const parsed = JSON.parse(raw) as Partial<DailyStudyState>;
    if (parsed.date === today) {
      return {
        date: today,
        minutes: typeof parsed.minutes === 'number' ? parsed.minutes : 0,
        streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      };
    }
    const continuedStreak = parsed.date === yesterdayKey() ? (parsed.streak ?? 0) : 0;
    return { date: today, minutes: 0, streak: continuedStreak };
  } catch {
    return { date: today, minutes: 0, streak: 0 };
  }
}

export function addDailyStudyMinutes(deltaMinutes: number): DailyStudyState {
  const current = loadDailyStudy();
  const nextMinutes = Math.min(120, Math.round((current.minutes + deltaMinutes) * 10) / 10);
  const hitFirstActivityToday = current.minutes === 0 && nextMinutes > 0;
  const next: DailyStudyState = {
    date: current.date,
    minutes: nextMinutes,
    streak: hitFirstActivityToday ? current.streak + 1 : current.streak,
  };
  try {
    localStorage.setItem(DAILY_STUDY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
