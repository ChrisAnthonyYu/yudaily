import type { VocabItem } from '../data/types';

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCardState {
  vocabId: string;
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
  dueAt: number; // epoch ms
  lastReviewedAt: number | null;
}

const SRS_STORAGE_KEY = 'yudaily-srs-cards';
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export function loadSrsCards(): Record<string, SrsCardState> {
  try {
    const raw = localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, SrsCardState>) : {};
  } catch {
    return {};
  }
}

export function saveSrsCards(cards: Record<string, SrsCardState>): void {
  try {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Ignore storage quota errors
  }
}

export function enqueueVocabItems(items: VocabItem[]): Record<string, SrsCardState> {
  const existing = loadSrsCards();
  let changed = false;
  const now = Date.now();

  for (const item of items) {
    if (!existing[item.id]) {
      existing[item.id] = {
        vocabId: item.id,
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        lapses: 0,
        dueAt: now,
        lastReviewedAt: null,
      };
      changed = true;
    }
  }

  if (changed) {
    saveSrsCards(existing);
  }
  return existing;
}

export function reviewSrsCard(vocabId: string, rating: SrsRating): Record<string, SrsCardState> {
  const cards = loadSrsCards();
  const now = Date.now();
  const prev = cards[vocabId] ?? {
    vocabId,
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    dueAt: now,
    lastReviewedAt: null,
  };

  let nextIntervalDays = prev.intervalDays;
  let nextEase = prev.ease;
  let nextReps = prev.reps;
  let nextLapses = prev.lapses;
  let nextDueAt = now;

  if (rating === 'again') {
    nextIntervalDays = 0;
    nextReps = 0;
    nextLapses += 1;
    nextEase = Math.max(1.3, prev.ease - 0.2);
    nextDueAt = now + 1 * MINUTE_MS;
  } else if (rating === 'hard') {
    nextIntervalDays = prev.reps === 0 ? 0.007 : Math.max(1, Math.round(prev.intervalDays * 1.2));
    nextReps += 1;
    nextEase = Math.max(1.3, prev.ease - 0.15);
    nextDueAt = prev.reps === 0 ? now + 10 * MINUTE_MS : now + nextIntervalDays * DAY_MS;
  } else if (rating === 'good') {
    nextIntervalDays =
      prev.reps === 0 ? 1 : prev.reps === 1 ? 3 : Math.max(1, Math.round(prev.intervalDays * prev.ease));
    nextReps += 1;
    nextDueAt = now + nextIntervalDays * DAY_MS;
  } else {
    nextIntervalDays =
      prev.reps === 0 ? 4 : Math.max(4, Math.round(Math.max(1, prev.intervalDays) * prev.ease * 1.3));
    nextReps += 1;
    nextEase = Math.min(3.0, prev.ease + 0.15);
    nextDueAt = now + nextIntervalDays * DAY_MS;
  }

  cards[vocabId] = {
    vocabId,
    intervalDays: nextIntervalDays,
    ease: nextEase,
    reps: nextReps,
    lapses: nextLapses,
    dueAt: nextDueAt,
    lastReviewedAt: now,
  };

  saveSrsCards(cards);
  return cards;
}

export function getDueVocabIds(cards: Record<string, SrsCardState>, now = Date.now()): string[] {
  return Object.values(cards)
    .filter((card) => card.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt)
    .map((card) => card.vocabId);
}
