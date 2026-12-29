import hsk1Data from '../../data/curriculum/hsk1.json';
import hsk2Data from '../../data/curriculum/hsk2.json';
import hsk3Data from '../../data/curriculum/hsk3.json';
import hsk4Data from '../../data/curriculum/hsk4.json';
import hsk5Data from '../../data/curriculum/hsk5.json';
import hsk6Data from '../../data/curriculum/hsk6.json';
import hsk7Data from '../../data/curriculum/hsk7.json';
import hsk8Data from '../../data/curriculum/hsk8.json';
import hsk9Data from '../../data/curriculum/hsk9.json';
import type { CurriculumLevel } from './types';

export const HSK1_CURRICULUM = hsk1Data as CurriculumLevel;

const CURRICULUM_BY_LEVEL: Record<number, CurriculumLevel> = {
  1: HSK1_CURRICULUM,
  2: hsk2Data as CurriculumLevel,
  3: hsk3Data as CurriculumLevel,
  4: hsk4Data as CurriculumLevel,
  5: hsk5Data as CurriculumLevel,
  6: hsk6Data as CurriculumLevel,
  7: hsk7Data as CurriculumLevel,
  8: hsk8Data as CurriculumLevel,
  9: hsk9Data as CurriculumLevel,
};

export function getCurriculumLevel(level: number): CurriculumLevel | null {
  return CURRICULUM_BY_LEVEL[level] ?? null;
}

export function getTotalVocabCount(level: number): number {
  const curriculum = getCurriculumLevel(level);
  if (!curriculum) return 0;
  return curriculum.units.reduce((sum, unit) => sum + unit.vocab.length, 0);
}
