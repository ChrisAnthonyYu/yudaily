import type { AppSettings, ProgressBackup } from '../data/types';

const SETTINGS_KEY = 'yudaily-settings';
const COMPLETED_UNITS_KEY = 'yudaily-completed-units';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  showToneColors: true,
  showPinyin: true,
  voice: 'xiaoxiao',
  geminiApiKey: '',
  activeLevel: 1,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      theme: parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system'
        ? parsed.theme
        : DEFAULT_SETTINGS.theme,
      showToneColors: typeof parsed.showToneColors === 'boolean'
        ? parsed.showToneColors
        : DEFAULT_SETTINGS.showToneColors,
      showPinyin: typeof parsed.showPinyin === 'boolean'
        ? parsed.showPinyin
        : DEFAULT_SETTINGS.showPinyin,
      voice: parsed.voice === 'xiaoxiao' || parsed.voice === 'yunxi'
        ? parsed.voice
        : DEFAULT_SETTINGS.voice,
      geminiApiKey: typeof parsed.geminiApiKey === 'string'
        ? parsed.geminiApiKey
        : DEFAULT_SETTINGS.geminiApiKey,
      activeLevel: typeof parsed.activeLevel === 'number' && parsed.activeLevel >= 1 && parsed.activeLevel <= 9
        ? parsed.activeLevel
        : DEFAULT_SETTINGS.activeLevel,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function loadCompletedUnits(): string[] {
  try {
    const raw = localStorage.getItem(COMPLETED_UNITS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function exportProgressBackup(settings: AppSettings): ProgressBackup {
  const { geminiApiKey: _omit, ...safeSettings } = settings;
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: safeSettings,
    completedUnitIds: loadCompletedUnits(),
    reviewCount: 0,
  };
}

export function downloadBackupJson(settings: AppSettings): void {
  const payload = exportProgressBackup(settings);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `yudaily-backup-${dateStamp}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function parseImportedBackup(rawText: string): ProgressBackup | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<ProgressBackup>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1 || !parsed.settings) {
      return null;
    }
    return {
      version: 1,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      settings: parsed.settings,
      completedUnitIds: Array.isArray(parsed.completedUnitIds)
        ? parsed.completedUnitIds.filter((id): id is string => typeof id === 'string')
        : [],
      reviewCount: typeof parsed.reviewCount === 'number' ? parsed.reviewCount : 0,
    };
  } catch {
    return null;
  }
}

export function saveCompletedUnits(unitIds: string[]): void {
  try {
    localStorage.setItem(COMPLETED_UNITS_KEY, JSON.stringify(unitIds));
  } catch {
    // Ignore storage quota errors
  }
}
