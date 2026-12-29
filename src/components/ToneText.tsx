import type { ToneNumber } from '../data/types';

interface ToneTextProps {
  hanzi: string;
  pinyin?: string;
  tones?: ToneNumber[];
  showToneColors: boolean;
  showPinyin: boolean;
  hanziClassName?: string;
  pinyinClassName?: string;
  layout?: 'stacked' | 'inline';
}

function getToneClass(tone: ToneNumber | undefined, enabled: boolean): string {
  if (!enabled || tone === undefined) return '';
  return `tone-${tone}`;
}

export function ToneText({
  hanzi,
  pinyin,
  tones = [],
  showToneColors,
  showPinyin,
  hanziClassName = 'text-xl font-medium',
  pinyinClassName = 'text-xs tracking-wide',
  layout = 'stacked',
}: ToneTextProps) {
  const chars = Array.from(hanzi);
  const syllables = pinyin ? pinyin.split(' ') : [];

  const renderedHanzi = (
    <span className={`hanzi inline-flex items-baseline ${hanziClassName}`}>
      {chars.map((char, index) => (
        <span
          key={`${char}-${index}`}
          className={getToneClass(tones[index], showToneColors)}
        >
          {char}
        </span>
      ))}
    </span>
  );

  const renderedPinyin = showPinyin && pinyin ? (
    <span className={`inline-flex items-baseline gap-1 font-medium text-[var(--text-secondary)] ${pinyinClassName}`}>
      {syllables.map((syl, index) => (
        <span
          key={`${syl}-${index}`}
          className={getToneClass(tones[index], showToneColors)}
        >
          {syl}
        </span>
      ))}
    </span>
  ) : null;

  if (layout === 'inline') {
    return (
      <span className="inline-flex items-baseline gap-2">
        {renderedHanzi}
        {renderedPinyin}
      </span>
    );
  }

  return (
    <div className="inline-flex flex-col items-start gap-0.5">
      {renderedPinyin}
      {renderedHanzi}
    </div>
  );
}
