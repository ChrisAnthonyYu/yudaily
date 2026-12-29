export type ThemeMode = 'light' | 'dark' | 'system';
export type VoiceOption = 'xiaoxiao' | 'yunxi';
export type NavTab = 'learn' | 'games' | 'tutor' | 'review' | 'settings';
export type ToneNumber = 0 | 1 | 2 | 3 | 4 | 5;

export interface AppSettings {
  theme: ThemeMode;
  showToneColors: boolean;
  showPinyin: boolean;
  voice: VoiceOption;
  geminiApiKey: string;
  activeLevel: number;
}

export interface VocabExample {
  hanzi: string;
  pinyin: string;
  meaning: string;
  audio: string;
}

export interface VocabItem {
  id: string;
  hanzi: string;
  pinyin: string;
  tones: ToneNumber[];
  meaning: string;
  audio: string;
  example: VocabExample;
}

export interface PatternItem {
  id: string;
  template: string;
  pinyin: string;
  meaning: string;
  swaps: string[];
}

export interface DialogueLine {
  speaker: 'A' | 'B';
  voice: 'female' | 'male';
  hanzi: string;
  pinyin: string;
  meaning: string;
  audio: string;
}

export interface CurriculumUnit {
  id: string;
  title: string;
  description: string;
  vocab: VocabItem[];
  patterns: PatternItem[];
  dialogue: DialogueLine[];
}

export interface CurriculumLevel {
  level: number;
  title: string;
  units: CurriculumUnit[];
}

export interface LevelOverview {
  level: number;
  label: string;
  subtitle: string;
  totalUnits: number;
  completedUnits: number;
  estimatedMinutes: number;
  available: boolean;
}

export interface UnitPreviewCard {
  id: string;
  order: number;
  title: string;
  hanziTag: string;
  pinyinTag: string;
  tagTones: ToneNumber[];
  description: string;
  durationLabel: string;
  stepsCompleted: number;
  totalSteps: number;
}

export interface ProgressBackup {
  version: number;
  exportedAt: string;
  settings: Omit<AppSettings, 'geminiApiKey'>;
  completedUnitIds: string[];
  reviewCount: number;
}
