export interface TutorTurn {
  role: 'user' | 'model';
  text: string;
}

export interface RoleplayReply {
  hanzi: string;
  pinyin: string;
  english: string;
  tip?: string;
}

export interface PronunciationFeedback {
  score: string;
  summary: string;
  tips: string[];
  practiceFocus?: string;
}

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

function extractFriendlyError(status: number, bodyText: string): string {
  if (status === 400 || status === 403) {
    if (bodyText.toLowerCase().includes('api key')) {
      return 'Your Gemini API key looks invalid. Double-check it in Settings.';
    }
    return 'Gemini rejected this request. Please check your API key permissions in Settings.';
  }
  if (status === 429) {
    return 'Free-tier rate limit reached. Wait a moment and try again.';
  }
  if (status >= 500) {
    return 'Gemini is temporarily unavailable. Please try again shortly.';
  }
  return `Request failed (${status}). Please try again.`;
}

function stripJsonFence(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

async function callGemini(
  apiKey: string,
  payload: Record<string, unknown>,
): Promise<string> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('No Gemini API key saved. Add one in Settings to use live AI coaching.');
  }

  let response: Response;
  try {
    response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Could not reach Gemini. Check your internet connection and try again.');
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(extractFriendlyError(response.status, errorBody));
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response. Please try again.');
  }
  return text;
}

export async function testGeminiConnection(apiKey: string): Promise<void> {
  await callGemini(apiKey, {
    contents: [
      {
        role: 'user',
        parts: [{ text: 'Reply with just OK.' }],
      },
    ],
    generationConfig: {
      maxOutputTokens: 8,
    },
  });
}

export async function sendRoleplayMessage(options: {
  apiKey: string;
  level: number;
  scenarioTitle: string;
  scenarioDescription: string;
  history: TutorTurn[];
  userMessage: string;
}): Promise<RoleplayReply> {
  const { apiKey, level, scenarioTitle, scenarioDescription, history, userMessage } = options;

  const systemInstruction = [
    `You are YǔDaily's warm, encouraging Mainland Mandarin (Simplified Chinese, zh-CN) speaking tutor.`,
    `Active scenario: "${scenarioTitle}" — ${scenarioDescription}`,
    `Keep your Chinese vocabulary, grammar, and sentence length appropriate for HSK ${level}.`,
    `If the learner writes in English or makes a small mistake, gently respond in character AND include a short, friendly coaching tip.`,
    `Return ONLY valid JSON with these exact keys:`,
    `{"hanzi":"Simplified Chinese reply","pinyin":"Tone-marked pinyin","english":"Natural English translation","tip":"Optional 1-sentence coaching tip or empty string"}`,
  ].join('\n');

  const contents = [
    ...history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const raw = await callGemini(apiKey, {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    generationConfig: {
      temperature: 0.7,
      responseMimeType: 'application/json',
    },
  });

  try {
    const parsed = JSON.parse(stripJsonFence(raw)) as Partial<RoleplayReply>;
    return {
      hanzi: typeof parsed.hanzi === 'string' && parsed.hanzi.trim() ? parsed.hanzi.trim() : raw.trim(),
      pinyin: typeof parsed.pinyin === 'string' ? parsed.pinyin.trim() : '',
      english: typeof parsed.english === 'string' ? parsed.english.trim() : '',
      tip: typeof parsed.tip === 'string' && parsed.tip.trim() ? parsed.tip.trim() : undefined,
    };
  } catch {
    return {
      hanzi: raw.trim(),
      pinyin: '',
      english: '',
    };
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      if (!base64) {
        reject(new Error('Could not read recorded audio.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

export async function getPronunciationFeedback(options: {
  apiKey: string;
  level: number;
  targetHanzi: string;
  targetPinyin: string;
  targetMeaning: string;
  audioBlob: Blob;
}): Promise<PronunciationFeedback> {
  const { apiKey, level, targetHanzi, targetPinyin, targetMeaning, audioBlob } = options;
  const base64Audio = await blobToBase64(audioBlob);
  const mimeType = audioBlob.type ? audioBlob.type.split(';')[0] : 'audio/webm';

  const prompt = [
    `You are a gentle, encouraging Mainland Mandarin (Putonghua) pronunciation coach.`,
    `The learner (HSK ${level}) tried to say:`,
    `Hanzi: ${targetHanzi}`,
    `Pinyin: ${targetPinyin}`,
    `Meaning: ${targetMeaning}`,
    `Listen closely to the audio clip and evaluate clarity, initials/finals, and tones (including natural tone sandhi if applicable).`,
    `Return ONLY valid JSON with these exact keys:`,
    `{"score":"Short label like Great / Good / Almost there / Keep practicing","summary":"1-2 encouraging sentences on what sounded good and what to tweak","tips":["Specific short tip 1","Specific short tip 2"],"practiceFocus":"One syllable or tone pattern to repeat"}`,
  ].join('\n');

  const raw = await callGemini(apiKey, {
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: base64Audio,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: 'application/json',
    },
  });

  try {
    const parsed = JSON.parse(stripJsonFence(raw)) as Partial<PronunciationFeedback>;
    return {
      score: typeof parsed.score === 'string' && parsed.score.trim() ? parsed.score.trim() : 'Reviewed',
      summary: typeof parsed.summary === 'string' && parsed.summary.trim() ? parsed.summary.trim() : raw.trim(),
      tips: Array.isArray(parsed.tips)
        ? parsed.tips.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 4)
        : [],
      practiceFocus:
        typeof parsed.practiceFocus === 'string' && parsed.practiceFocus.trim()
          ? parsed.practiceFocus.trim()
          : undefined,
    };
  } catch {
    return {
      score: 'Reviewed',
      summary: raw.trim(),
      tips: [],
    };
  }
}

export interface DictionaryLookupResult {
  hanzi: string;
  pinyin: string;
  meaning: string;
  breakdown: string[];
  synonyms: string[];
  antonyms: string[];
  examples: Array<{
    hanzi: string;
    pinyin: string;
    meaning: string;
  }>;
}

export async function lookupDictionaryWord(options: {
  apiKey: string;
  level: number;
  hanzi: string;
}): Promise<DictionaryLookupResult> {
  const { apiKey, level, hanzi } = options;
  const prompt = [
    `You are YǔDaily's concise Mainland Mandarin (Simplified Chinese, zh-CN) dictionary for an HSK ${level} learner.`,
    `Explain the word or phrase: "${hanzi}".`,
    `Return ONLY valid JSON with these exact keys:`,
    `{"hanzi":"${hanzi}","pinyin":"tone-marked pinyin","meaning":"clear English meaning","breakdown":["字 = literal meaning"],"synonyms":["synonym"],"antonyms":["antonym"],"examples":[{"hanzi":"short sentence 1","pinyin":"pinyin 1","meaning":"English 1"},{"hanzi":"short sentence 2","pinyin":"pinyin 2","meaning":"English 2"}]}`,
  ].join('\n');

  const raw = await callGemini(apiKey, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.3,
      responseMimeType: 'application/json',
    },
  });

  const parsed = JSON.parse(stripJsonFence(raw)) as Partial<DictionaryLookupResult>;
  return {
    hanzi: typeof parsed.hanzi === 'string' && parsed.hanzi.trim() ? parsed.hanzi.trim() : hanzi,
    pinyin: typeof parsed.pinyin === 'string' ? parsed.pinyin.trim() : '',
    meaning: typeof parsed.meaning === 'string' ? parsed.meaning.trim() : '',
    breakdown: Array.isArray(parsed.breakdown)
      ? parsed.breakdown.filter((x): x is string => typeof x === 'string')
      : [],
    synonyms: Array.isArray(parsed.synonyms)
      ? parsed.synonyms.filter((x): x is string => typeof x === 'string')
      : [],
    antonyms: Array.isArray(parsed.antonyms)
      ? parsed.antonyms.filter((x): x is string => typeof x === 'string')
      : [],
    examples: Array.isArray(parsed.examples)
      ? parsed.examples
          .filter(
            (e): e is { hanzi: string; pinyin: string; meaning: string } =>
              Boolean(e) && typeof e.hanzi === 'string' && typeof e.meaning === 'string',
          )
          .slice(0, 2)
      : [],
  };
}
