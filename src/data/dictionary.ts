import type { ToneNumber } from './types';
import { getCurriculumLevel } from './curriculum';

export interface DictionaryExample {
  hanzi: string;
  pinyin: string;
  meaning: string;
  audio?: string;
}

export interface DictionaryEntry {
  hanzi: string;
  pinyin: string;
  tones?: ToneNumber[];
  meaning: string;
  audio?: string;
  spokenNote?: string;
  breakdown: string[];
  synonyms: string[];
  antonyms: string[];
  examples: DictionaryExample[];
  source: 'offline' | 'ai-cache';
}

const AI_DICT_CACHE_KEY = 'yudaily-ai-dictionary-cache';

const CURATED_DICTIONARY: Record<string, Omit<DictionaryEntry, 'source'>> = {
  你好: {
    hanzi: '你好',
    pinyin: 'nǐ hǎo',
    tones: [3, 3],
    meaning: 'hello / hi',
    audio: '/audio/hsk1/w-nihao.mp3',
    spokenNote: 'Tone sandhi: spoken as ní hǎo (rising + dipping).',
    breakdown: ['你 (nǐ) = you', '好 (hǎo) = good / well'],
    synonyms: ['您好 (polite)', '嗨 (casual hi)'],
    antonyms: ['再见 (goodbye)'],
    examples: [
      {
        hanzi: '你好，我叫小语。',
        pinyin: 'Nǐ hǎo, wǒ jiào Xiǎoyǔ.',
        meaning: 'Hello, my name is Xiaoyu.',
        audio: '/audio/hsk1/s-nihao.mp3',
      },
      {
        hanzi: '你好！你今天怎么样？',
        pinyin: 'Nǐ hǎo! Nǐ jīntiān zěnmeyàng?',
        meaning: 'Hello! How are you today?',
      },
    ],
  },
  谢谢: {
    hanzi: '谢谢',
    pinyin: 'xiè xie',
    tones: [4, 5],
    meaning: 'thank you',
    audio: '/audio/hsk1/w-xiexie.mp3',
    breakdown: ['谢 (xiè) = to thank', '谢 (xie) = repeated softly for warmth'],
    synonyms: ['感谢 (formal thanks)', '多谢 (many thanks)'],
    antonyms: ['不客气 (you’re welcome — response)'],
    examples: [
      {
        hanzi: '谢谢你的帮助。',
        pinyin: 'Xièxie nǐ de bāngzhù.',
        meaning: 'Thank you for your help.',
        audio: '/audio/hsk1/s-xiexie.mp3',
      },
      {
        hanzi: '谢谢，这个很好喝！',
        pinyin: 'Xièxie, zhège hěn hǎohē!',
        meaning: 'Thanks, this tastes really good!',
      },
    ],
  },
  再见: {
    hanzi: '再见',
    pinyin: 'zài jiàn',
    tones: [4, 4],
    meaning: 'goodbye / see you again',
    audio: '/audio/hsk1/w-zaijian.mp3',
    breakdown: ['再 (zài) = again', '见 (jiàn) = to see / meet'],
    synonyms: ['拜拜 (bye-bye)', '回头见 (see you later)'],
    antonyms: ['你好 (hello)'],
    examples: [
      {
        hanzi: '再见，明天见！',
        pinyin: 'Zàijiàn, míngtiān jiàn!',
        meaning: 'Goodbye, see you tomorrow!',
        audio: '/audio/hsk1/s-zaijian.mp3',
      },
      {
        hanzi: '我先走了，再见。',
        pinyin: 'Wǒ xiān zǒu le, zàijiàn.',
        meaning: 'I’ll head out first, goodbye.',
      },
    ],
  },
  我叫: {
    hanzi: '我叫',
    pinyin: 'wǒ jiào',
    tones: [3, 4],
    meaning: 'my name is / I am called',
    audio: '/audio/hsk1/w-wojiao.mp3',
    breakdown: ['我 (wǒ) = I / me', '叫 (jiào) = to be called'],
    synonyms: ['我是 (I am)', '我的名字是 (my name is — formal)'],
    antonyms: ['你叫 (you are called)'],
    examples: [
      {
        hanzi: '我叫小明。',
        pinyin: 'Wǒ jiào Xiǎomíng.',
        meaning: 'My name is Xiaoming.',
        audio: '/audio/hsk1/s-wojiao.mp3',
      },
      {
        hanzi: '你好，我叫小美。',
        pinyin: 'Nǐ hǎo, wǒ jiào Xiǎoměi.',
        meaning: 'Hello, my name is Xiaomei.',
      },
    ],
  },
  什么: {
    hanzi: '什么',
    pinyin: 'shén me',
    tones: [2, 5],
    meaning: 'what',
    audio: '/audio/hsk1/w-shenme.mp3',
    breakdown: ['什 (shén) = what', '么 (me) = question/noun suffix'],
    synonyms: ['啥 (colloquial what)'],
    antonyms: ['这个 (this — answer)'],
    examples: [
      {
        hanzi: '这是什么？',
        pinyin: 'Zhè shì shénme?',
        meaning: 'What is this?',
        audio: '/audio/hsk1/s-shenme.mp3',
      },
      {
        hanzi: '你想喝什么？',
        pinyin: 'Nǐ xiǎng hē shénme?',
        meaning: 'What would you like to drink?',
      },
    ],
  },
  名字: {
    hanzi: '名字',
    pinyin: 'míng zi',
    tones: [2, 5],
    meaning: 'name',
    audio: '/audio/hsk1/w-mingzi.mp3',
    breakdown: ['名 (míng) = name / fame', '字 (zi) = character / courtesy name'],
    synonyms: ['姓名 (full name — formal)', '称呼 (form of address)'],
    antonyms: ['匿名 (anonymous)'],
    examples: [
      {
        hanzi: '你叫什么名字？',
        pinyin: 'Nǐ jiào shénme míngzi?',
        meaning: 'What is your name?',
        audio: '/audio/hsk1/s-mingzi.mp3',
      },
      {
        hanzi: '你的名字很好听。',
        pinyin: 'Nǐ de míngzi hěn hǎotīng.',
        meaning: 'Your name sounds very nice.',
      },
    ],
  },
  地铁: {
    hanzi: '地铁',
    pinyin: 'dì tiě',
    tones: [4, 3],
    meaning: 'subway / metro',
    audio: '/audio/hsk3/h3-ditie.mp3',
    breakdown: ['地 (dì) = ground / earth', '铁 (tiě) = iron / railway'],
    synonyms: ['轻轨 (light rail)', '轨道交通 (rail transit)'],
    antonyms: ['飞机 (airplane)'],
    examples: [
      {
        hanzi: '坐地铁去机场很方便。',
        pinyin: 'Zuò dìtiě qù jīchǎng hěn fāngbiàn.',
        meaning: 'Taking the subway to the airport is convenient.',
        audio: '/audio/hsk3/s3-ditie.mp3',
      },
      {
        hanzi: '最近的地铁站在前面。',
        pinyin: 'Zuì jìn de dìtiězhàn zài qiánmiàn.',
        meaning: 'The nearest subway station is ahead.',
      },
    ],
  },
  方便: {
    hanzi: '方便',
    pinyin: 'fāng biàn',
    tones: [1, 4],
    meaning: 'convenient / handy',
    audio: '/audio/hsk3/h3-fangbian.mp3',
    breakdown: ['方 (fāng) = direction / way', '便 (biàn) = easy / handy'],
    synonyms: ['便利 (convenient)', '省事 (saves trouble)'],
    antonyms: ['麻烦 (troublesome)', '不便 (inconvenient)'],
    examples: [
      {
        hanzi: '这里买东西非常方便。',
        pinyin: 'Zhèlǐ mǎi dōngxi fēicháng fāngbiàn.',
        meaning: 'Shopping here is very convenient.',
        audio: '/audio/hsk3/s3-fangbian.mp3',
      },
      {
        hanzi: '你今天下午方便吗？',
        pinyin: 'Nǐ jīntiān xiàwǔ fāngbiàn ma?',
        meaning: 'Are you free this afternoon?',
      },
    ],
  },
  便宜: {
    hanzi: '便宜',
    pinyin: 'pián yi',
    tones: [2, 5],
    meaning: 'cheap / inexpensive',
    audio: '/audio/hsk2/h2-pianyi.mp3',
    breakdown: ['便 (pián) = advantageous / easy', '宜 (yi) = suitable / fitting'],
    synonyms: ['实惠 (good value)', '划算 (cost-effective)'],
    antonyms: ['贵 (expensive)'],
    examples: [
      {
        hanzi: '这件衣服很便宜。',
        pinyin: 'Zhè jiàn yīfu hěn piányi.',
        meaning: 'This piece of clothing is very cheap.',
        audio: '/audio/hsk2/s2-pianyi.mp3',
      },
      {
        hanzi: '这家店比那家便宜。',
        pinyin: 'Zhè jiā diàn bǐ nà jiā piányi.',
        meaning: 'This shop is cheaper than that one.',
      },
    ],
  },
  创新: {
    hanzi: '创新',
    pinyin: 'chuàng xīn',
    tones: [4, 1],
    meaning: 'innovation / to innovate',
    audio: '/audio/hsk7/h7-chuangxin.mp3',
    breakdown: ['创 (chuàng) = create / initiate', '新 (xīn) = new'],
    synonyms: ['革新 (reform/innovate)', '突破 (breakthrough)'],
    antonyms: ['保守 (conservative)', '守旧 (stick to old ways)'],
    examples: [
      {
        hanzi: '持续创新是企业长远发展的动力。',
        pinyin: 'Chíxù chuàngxīn shì qǐyè chángyuǎn fāzhǎn de dònglì.',
        meaning: 'Continuous innovation drives long-term enterprise growth.',
        audio: '/audio/hsk7/s7-chuangxin.mp3',
      },
      {
        hanzi: '我们需要一点新的创新思路。',
        pinyin: 'Wǒmen xūyào yìdiǎn xīn de chuàngxīn sīlù.',
        meaning: 'We need some fresh innovative thinking.',
      },
    ],
  },
};

function loadAiCache(): Record<string, DictionaryEntry> {
  try {
    const raw = localStorage.getItem(AI_DICT_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, DictionaryEntry>) : {};
  } catch {
    return {};
  }
}

export function saveAiDictionaryEntry(entry: DictionaryEntry): void {
  try {
    const cache = loadAiCache();
    cache[entry.hanzi] = entry;
    localStorage.setItem(AI_DICT_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

function buildFromCurriculum(hanzi: string): DictionaryEntry | null {
  for (let lvl = 1; lvl <= 9; lvl++) {
    const data = getCurriculumLevel(lvl);
    if (!data) continue;
    for (const unit of data.units) {
      const match = unit.vocab.find((v) => v.hanzi === hanzi);
      if (match) {
        return {
          hanzi: match.hanzi,
          pinyin: match.pinyin,
          tones: match.tones,
          meaning: match.meaning,
          audio: match.audio,
          breakdown:
            match.hanzi.length > 1
              ? match.hanzi.split('').map((ch) => `${ch} — part of "${match.hanzi}"`)
              : [`${match.hanzi} — ${match.meaning}`],
          synonyms: [],
          antonyms: [],
          examples: [
            {
              hanzi: match.example.hanzi,
              pinyin: match.example.pinyin,
              meaning: match.example.meaning,
              audio: match.example.audio,
            },
          ],
          source: 'offline',
        };
      }
    }
  }
  return null;
}

export function lookupLocalDictionary(hanzi: string): DictionaryEntry | null {
  const clean = hanzi.trim();
  if (!clean) return null;

  const curated = CURATED_DICTIONARY[clean];
  if (curated) {
    return { ...curated, source: 'offline' };
  }

  const aiCache = loadAiCache();
  if (aiCache[clean]) {
    return aiCache[clean];
  }

  return buildFromCurriculum(clean);
}
