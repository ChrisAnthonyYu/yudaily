import hsk1Data from '../../data/curriculum/hsk1.json';
import type { CurriculumLevel } from './types';

export const HSK1_CURRICULUM = hsk1Data as CurriculumLevel;

const CURRICULUM_BY_LEVEL: Record<number, CurriculumLevel> = {
  1: HSK1_CURRICULUM,
};

export function getCurriculumLevel(level: number): CurriculumLevel | null {
  return CURRICULUM_BY_LEVEL[level] ?? null;
}

export function getTotalVocabCount(level: number): number {
  const curriculum = getCurriculumLevel(level);
  if (!curriculum) return 0;
  return curriculum.units.reduce((sum, unit) => sum + unit.vocab.length, 0);
}
