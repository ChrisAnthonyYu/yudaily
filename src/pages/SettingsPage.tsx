import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  HardDriveDownload,
  Loader2,
  Monitor,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AppSettings, ThemeMode, VoiceOption } from '../data/types';
import {
  downloadBackupJson,
  parseImportedBackup,
  saveCompletedUnits,
} from '../services/storage';
import { testGeminiConnection } from '../services/gemini';
import { ToneText } from '../components/ToneText';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

const VOICE_OPTIONS: { id: VoiceOption; name: string; detail: string }[] = [
  { id: 'xiaoxiao', name: 'Xiaoxiao (晓晓)', detail: 'Female · Mainland Putonghua' },
  { id: 'yunxi', name: 'Yunxi (云希)', detail: 'Male · Mainland Putonghua' },
];

const AUDIO_CACHE_NAME = 'yudaily-audio-cache';

export function SettingsPage({ settings, onUpdateSettings }: SettingsPageProps) {
  const [showKey, setShowKey] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [keyTestResult, setKeyTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [cachedCount, setCachedCount] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    async function readCacheCount() {
      if (!('caches' in window)) {
        if (active) setCachedCount(null);
        return;
      }
      try {
        const cache = await window.caches.open(AUDIO_CACHE_NAME);
        const keys = await cache.keys();
        if (active) setCachedCount(keys.length);
      } catch {
        if (active) setCachedCount(0);
      }
    }
    readCacheCount();
    return () => {
      active = false;
    };
  }, []);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleClearAudioCache = async () => {
    if (!('caches' in window)) return;
    await window.caches.delete(AUDIO_CACHE_NAME);
    setCachedCount(0);
    flashStatus('Offline audio cache cleared.');
  };

  const handleTestKey = async () => {
    setTestingKey(true);
    setKeyTestResult(null);
    try {
      await testGeminiConnection(settings.geminiApiKey);
      setKeyTestResult({ ok: true, message: 'Connected! Your Gemini API key is working.' });
    } catch (err) {
      setKeyTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Could not verify key.',
      });
    } finally {
      setTestingKey(false);
    }
  };

  const handleExport = () => {
    downloadBackupJson(settings);
    flashStatus('Backup JSON exported.');
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const backup = parseImportedBackup(text);
      if (!backup) {
        flashStatus('Invalid backup file format.');
        return;
      }
      onUpdateSettings(backup.settings);
      saveCompletedUnits(backup.completedUnitIds);
      flashStatus('Progress backup imported.');
    } catch {
      flashStatus('Could not read backup file.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Customize appearance, tone display, voices, and offline storage.
        </p>
      </header>

      {statusMessage && (
        <div
          role="status"
          className="rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] px-4 py-2.5 text-sm font-medium"
        >
          {statusMessage}
        </div>
      )}

      {/* Appearance */}
      <section className="surface-card rounded-3xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Appearance</h2>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map(({ id, label, icon: Icon }) => {
            const isActive = settings.theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ theme: id })}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Reading & Tone Preferences */}
      <section className="surface-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Reading & Tones</h2>
          <div className="rounded-xl bg-[var(--bg-surface-muted)] px-3 py-1.5">
            <ToneText
              hanzi="语你好"
              pinyin="yǔ nǐ hǎo"
              tones={[3, 3, 3]}
              showToneColors={settings.showToneColors}
              showPinyin={settings.showPinyin}
              hanziClassName="text-base font-medium"
              pinyinClassName="text-[11px]"
              layout="inline"
            />
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">Color-coded tones</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Subtle colors for 1st–4th & neutral tones
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.showToneColors}
            onChange={(e) => onUpdateSettings({ showToneColors: e.target.checked })}
            className="w-5 h-5 accent-[#0F9D8A] cursor-pointer"
          />
        </label>

        <div className="border-t border-[var(--border-subtle)]" />

        <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">Show pinyin</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Turn off to practice reading characters directly
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.showPinyin}
            onChange={(e) => onUpdateSettings({ showPinyin: e.target.checked })}
            className="w-5 h-5 accent-[#0F9D8A] cursor-pointer"
          />
        </label>
      </section>

      {/* Preferred Voice */}
      <section className="surface-card rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Preferred Native Voice</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {VOICE_OPTIONS.map((voice) => {
            const isActive = settings.voice === voice.id;
            return (
              <button
                key={voice.id}
                type="button"
                onClick={() => onUpdateSettings({ voice: voice.id })}
                className={`text-left rounded-2xl p-3.5 border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]'
                }`}
              >
                <div className="text-sm font-semibold text-[var(--text-primary)]">{voice.name}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">{voice.detail}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Gemini API Key (Optional, Local Only) */}
      <section className="surface-card rounded-3xl p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Gemini API Key <span className="font-normal text-[var(--text-muted)]">(Optional)</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Saved locally on this device only. Never exported or committed. Powers live AI Tutor
            roleplay & tone coaching.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type={showKey ? 'text' : 'password'}
            value={settings.geminiApiKey}
            onChange={(e) => {
              onUpdateSettings({ geminiApiKey: e.target.value });
              setKeyTestResult(null);
            }}
            placeholder="AIza..."
            autoComplete="off"
            spellCheck={false}
            className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
          <button
            type="button"
            onClick={() => setShowKey((prev) => !prev)}
            aria-label={showKey ? 'Hide API key' : 'Show API key'}
            className="p-2.5 rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {settings.geminiApiKey.trim().length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => void handleTestKey()}
              disabled={testingKey}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] transition-colors cursor-pointer disabled:opacity-50"
            >
              {testingKey ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>{testingKey ? 'Testing...' : 'Test Key'}</span>
            </button>
            {keyTestResult && (
              <span
                className={`text-xs font-medium ${
                  keyTestResult.ok ? 'text-[var(--accent)]' : 'text-[var(--tone-1)]'
                }`}
              >
                {keyTestResult.message}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Offline Audio Cache */}
      <section className="surface-card rounded-3xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[var(--bg-surface-muted)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
            <HardDriveDownload className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Offline Audio Cache</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {cachedCount === null
                ? 'Audio caching activates over HTTPS'
                : `${cachedCount} cached clip${cachedCount === 1 ? '' : 's'} stored on device`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClearAudioCache}
          disabled={!cachedCount}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear
        </button>
      </section>

      {/* Export / Import Progress JSON */}
      <section className="surface-card rounded-3xl p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Progress Backup</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Move your progress between iPhone and iPad. Your API key is never included in exports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </section>
    </div>
  );
}
