import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Car,
  Coffee,
  KeyRound,
  Loader2,
  MessageCircle,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import type { AppSettings } from '../data/types';
import { getCurriculumLevel, HSK1_CURRICULUM } from '../data/curriculum';
import {
  getPronunciationFeedback,
  sendRoleplayMessage,
  type PronunciationFeedback,
  type TutorTurn,
} from '../services/gemini';
import { OfflineBanner } from '../components/OfflineBanner';
import { AudioButton } from '../components/AudioButton';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { ToneText } from '../components/ToneText';

interface TutorPageProps {
  settings: AppSettings;
  isOnline: boolean;
  onOpenSettings: () => void;
}

interface RoleplayScenario {
  id: string;
  title: string;
  hanzi: string;
  description: string;
  icon: typeof Coffee;
  starter: {
    hanzi: string;
    pinyin: string;
    english: string;
  };
  suggestions: string[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  hanzi: string;
  pinyin?: string;
  english?: string;
  tip?: string;
}

const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'coffee',
    title: 'Ordering Coffee',
    hanzi: '点咖啡',
    description: 'Practice size, temperature, sugar level, and polite payment phrases.',
    icon: Coffee,
    starter: {
      hanzi: '你好！请问你想喝点什么？',
      pinyin: 'Nǐ hǎo! Qǐngwèn nǐ xiǎng hē diǎn shénme?',
      english: 'Hello! What would you like to drink?',
    },
    suggestions: ['我要一杯冰美式。', '请给我一杯热拿铁。', 'Do you have tea?'],
  },
  {
    id: 'didi',
    title: 'Taking a Didi',
    hanzi: '打车',
    description: 'Confirm your pickup spot, destination, and arrival time.',
    icon: Car,
    starter: {
      hanzi: '你好，你到哪里去？',
      pinyin: 'Nǐ hǎo, nǐ dào nǎlǐ qù?',
      english: 'Hello, where are you heading?',
    },
    suggestions: ['我去地铁站。', '请在这里停。', 'How long will it take?'],
  },
  {
    id: 'small-talk',
    title: 'Casual Small Talk',
    hanzi: '聊聊天',
    description: 'Greet someone new, talk about your day, and ask follow-up questions.',
    icon: MessageCircle,
    starter: {
      hanzi: '嗨！你今天怎么样？',
      pinyin: 'Hāi! Nǐ jīntiān zěnmeyàng?',
      english: 'Hi! How is your day going?',
    },
    suggestions: ['我今天很好，谢谢！', '你叫什么名字？', 'I am learning Chinese.'],
  },
];

export function TutorPage({ settings, isOnline, onOpenSettings }: TutorPageProps) {
  const hasApiKey = settings.geminiApiKey.trim().length > 0;
  const canUseAi = isOnline && hasApiKey;

  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [messagesByScenario, setMessagesByScenario] = useState<Record<string, ChatMessage[]>>({});
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const clinicItems = useMemo(() => {
    const levelData = getCurriculumLevel(settings.activeLevel) ?? HSK1_CURRICULUM;
    return levelData.units.flatMap((unit) => unit.vocab).slice(0, 8);
  }, [settings.activeLevel]);

  const [clinicIndex, setClinicIndex] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [clinicLoading, setClinicLoading] = useState(false);
  const [clinicError, setClinicError] = useState<string | null>(null);
  const [clinicFeedback, setClinicFeedback] = useState<PronunciationFeedback | null>(null);

  const activeScenario = useMemo(
    () => ROLEPLAY_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId],
  );

  const activeClinicItem = clinicItems[clinicIndex % Math.max(clinicItems.length, 1)];

  const getScenarioMessages = (scenario: RoleplayScenario): ChatMessage[] => {
    const existing = messagesByScenario[scenario.id];
    if (existing && existing.length > 0) return existing;
    return [
      {
        id: `${scenario.id}-starter`,
        role: 'model',
        hanzi: scenario.starter.hanzi,
        pinyin: scenario.starter.pinyin,
        english: scenario.starter.english,
      },
    ];
  };

  const handleResetScenario = (scenario: RoleplayScenario) => {
    setMessagesByScenario((prev) => ({
      ...prev,
      [scenario.id]: [
        {
          id: `${scenario.id}-starter-${Date.now()}`,
          role: 'model',
          hanzi: scenario.starter.hanzi,
          pinyin: scenario.starter.pinyin,
          english: scenario.starter.english,
        },
      ],
    }));
    setChatError(null);
  };

  const handleSendMessage = async (textOverride?: string) => {
    if (!activeScenario) return;
    const text = (textOverride ?? draft).trim();
    if (!text || isSending) return;

    setChatError(null);
    if (!isOnline) {
      setChatError('You are currently offline. Live replies resume as soon as you reconnect.');
      return;
    }
    if (!hasApiKey) {
      setChatError('Add your optional Gemini API key in Settings to enable live roleplay replies.');
      return;
    }

    const currentMessages = getScenarioMessages(activeScenario);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      hanzi: text,
    };

    const nextMessages = [...currentMessages, userMsg];
    setMessagesByScenario((prev) => ({ ...prev, [activeScenario.id]: nextMessages }));
    setDraft('');
    setIsSending(true);

    try {
      const history: TutorTurn[] = currentMessages.map((msg) => ({
        role: msg.role,
        text: msg.role === 'model' ? msg.hanzi : msg.hanzi,
      }));
      const reply = await sendRoleplayMessage({
        apiKey: settings.geminiApiKey,
        level: settings.activeLevel,
        scenarioTitle: activeScenario.title,
        scenarioDescription: activeScenario.description,
        history,
        userMessage: text,
      });
      const aiMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        hanzi: reply.hanzi,
        pinyin: reply.pinyin,
        english: reply.english,
        tip: reply.tip,
      };
      setMessagesByScenario((prev) => ({
        ...prev,
        [activeScenario.id]: [...nextMessages, aiMsg],
      }));
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const handleSelectClinicItem = (nextIndex: number) => {
    setClinicIndex(nextIndex);
    setRecordedBlob(null);
    setClinicFeedback(null);
    setClinicError(null);
  };

  const handleAnalyzePronunciation = async () => {
    if (!activeClinicItem || !recordedBlob || clinicLoading) return;
    setClinicError(null);
    setClinicFeedback(null);

    if (!isOnline) {
      setClinicError('Offline right now — you can still compare your recording side-by-side above.');
      return;
    }
    if (!hasApiKey) {
      setClinicError('Add a Gemini API key in Settings to unlock AI tone feedback.');
      return;
    }

    setClinicLoading(true);
    try {
      const feedback = await getPronunciationFeedback({
        apiKey: settings.geminiApiKey,
        level: settings.activeLevel,
        targetHanzi: activeClinicItem.example.hanzi,
        targetPinyin: activeClinicItem.example.pinyin,
        targetMeaning: activeClinicItem.example.meaning,
        audioBlob: recordedBlob,
      });
      setClinicFeedback(feedback);
    } catch (err) {
      setClinicError(err instanceof Error ? err.message : 'Could not analyze recording.');
    } finally {
      setClinicLoading(false);
    }
  };

  if (activeScenario) {
    const messages = getScenarioMessages(activeScenario);
    const Icon = activeScenario.icon;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveScenarioId(null);
              setChatError(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Scenarios</span>
          </button>

          <button
            type="button"
            onClick={() => handleResetScenario(activeScenario)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <section className="surface-card rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-[var(--text-primary)] truncate">
                  {activeScenario.title}
                </h1>
                <span className="hanzi text-xs font-medium text-[var(--accent)] shrink-0">
                  {activeScenario.hanzi}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] truncate">
                HSK {settings.activeLevel} · {canUseAi ? 'Live AI Tutor ready' : 'Preview mode'}
              </p>
            </div>
          </div>

          {!canUseAi && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
            >
              {hasApiKey ? 'Offline' : 'Add Key'}
            </button>
          )}
        </section>

        {!isOnline && <OfflineBanner compact />}

        <section className="surface-card rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 space-y-1 ${
                    msg.role === 'user'
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  }`}
                >
                  <div className="hanzi text-[15px] font-medium leading-relaxed">{msg.hanzi}</div>
                  {settings.showPinyin && msg.pinyin && (
                    <div className="text-xs text-[var(--text-secondary)]">{msg.pinyin}</div>
                  )}
                  {msg.english && (
                    <div className="text-xs text-[var(--text-muted)] pt-0.5">{msg.english}</div>
                  )}
                  {msg.tip && (
                    <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--accent)] flex items-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{msg.tip}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 bg-[var(--bg-surface-muted)] text-xs text-[var(--text-secondary)]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent)]" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {chatError && (
            <div className="rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs text-[var(--tone-1)]">
              {chatError}
            </div>
          )}

          {/* Starter quick replies */}
          <div className="flex flex-wrap gap-2">
            {activeScenario.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => void handleSendMessage(suggestion)}
                disabled={isSending}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Reply in Chinese or English..."
              disabled={isSending}
              className="flex-1 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isSending}
              aria-label="Send message"
              className="p-2.5 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer disabled:cursor-default shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          AI Tutor
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          HSK {settings.activeLevel}-scoped roleplay chats and gentle syllable/tone coaching.
        </p>
      </header>

      {!isOnline && <OfflineBanner />}

      <section className="surface-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {hasApiKey ? 'Gemini API Key Saved Locally' : 'Optional Gemini API Key'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {canUseAi
                ? 'Ready for live roleplay chats and AI tone coaching.'
                : hasApiKey
                  ? 'Saved on this device. Live coaching resumes once you are back online.'
                  : 'Add a free-tier key in Settings to unlock live AI roleplay & tone feedback.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
        >
          {hasApiKey ? 'Manage Key' : 'Open Settings'}
        </button>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)] px-1">
          Roleplay Scenarios
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ROLEPLAY_SCENARIOS.map(({ id, title, hanzi, description, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveScenarioId(id);
                setChatError(null);
              }}
              className="surface-card rounded-3xl p-5 flex flex-col gap-3 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-10 h-10 rounded-2xl bg-[var(--bg-surface-muted)] text-[var(--text-primary)] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="hanzi text-sm font-medium text-[var(--accent)]">{hanzi}</span>
              </div>
              <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">{title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{description}</p>
              <span className="text-xs font-semibold text-[var(--accent)] pt-1">
                Start Roleplay →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Pronunciation Clinic */}
      {activeClinicItem && (
        <section className="surface-card rounded-3xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--bg-surface-muted)] text-[var(--accent)] flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Pronunciation Clinic
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Compare side-by-side offline, or ask AI for gentle tone tips when online.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleSelectClinicItem((clinicIndex - 1 + clinicItems.length) % clinicItems.length)
                }
                className="px-2.5 py-1.5 rounded-xl text-xs font-medium bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => handleSelectClinicItem((clinicIndex + 1) % clinicItems.length)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-medium bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-4 space-y-2">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <ToneText
                hanzi={activeClinicItem.hanzi}
                pinyin={activeClinicItem.pinyin}
                tones={activeClinicItem.tones}
                showToneColors={settings.showToneColors}
                showPinyin={settings.showPinyin}
                hanziClassName="text-lg font-semibold"
                pinyinClassName="text-xs"
                layout="inline"
              />
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {clinicIndex + 1} / {clinicItems.length}
              </span>
            </div>
            <p className="hanzi text-[17px] font-medium text-[var(--text-primary)] pt-1">
              {activeClinicItem.example.hanzi}
            </p>
            {settings.showPinyin && (
              <p className="text-xs text-[var(--text-secondary)]">
                {activeClinicItem.example.pinyin}
              </p>
            )}
            <p className="text-xs text-[var(--text-muted)]">{activeClinicItem.example.meaning}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <AudioButton src={activeClinicItem.example.audio} label="Native Audio" />
            <VoiceRecorder
              nativeAudioSrc={activeClinicItem.example.audio}
              onRecordingComplete={(blob) => {
                setRecordedBlob(blob);
                setClinicFeedback(null);
                setClinicError(null);
              }}
            />
          </div>

          <div className="pt-1 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleAnalyzePronunciation()}
              disabled={!recordedBlob || clinicLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer disabled:cursor-default"
            >
              {clinicLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{clinicLoading ? 'Analyzing...' : 'Ask AI for Tone Feedback'}</span>
            </button>
            {!recordedBlob && (
              <span className="text-xs text-[var(--text-muted)]">
                Record the sentence first to unlock AI tone feedback.
              </span>
            )}
          </div>

          {clinicError && <p className="text-xs text-[var(--tone-1)]">{clinicError}</p>}

          {clinicFeedback && (
            <div className="rounded-2xl bg-[var(--accent-soft)]/60 border border-[var(--accent)]/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                  AI Tone Feedback
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)]">
                  {clinicFeedback.score}
                </span>
              </div>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                {clinicFeedback.summary}
              </p>
              {clinicFeedback.tips.length > 0 && (
                <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc pl-4">
                  {clinicFeedback.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              )}
              {clinicFeedback.practiceFocus && (
                <p className="text-xs font-medium text-[var(--accent)] pt-0.5">
                  Focus: {clinicFeedback.practiceFocus}
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
