interface YuLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
}

const BADGE_SIZES = {
  sm: 'w-8 h-8 rounded-[10px] text-[17px]',
  md: 'w-10 h-10 rounded-[12px] text-[21px]',
  lg: 'w-12 h-12 rounded-[14px] text-[26px]',
} as const;

const DOT_SIZES = {
  sm: 'w-1 h-1 top-[3px]',
  md: 'w-1.5 h-1.5 top-[3.5px]',
  lg: 'w-1.5 h-1.5 top-[4.5px]',
} as const;

export function YuLogo({ size = 'md', showWordmark = true, subtitle }: YuLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`relative inline-flex items-center justify-center shrink-0 font-semibold text-white shadow-xs ${BADGE_SIZES[size]}`}
        style={{
          background: 'linear-gradient(135deg, #14B8A6 0%, #0D8A79 100%)',
        }}
        aria-hidden="true"
      >
        <span
          className={`absolute left-1/2 -translate-x-1/2 rounded-full bg-white/90 ${DOT_SIZES[size]}`}
        />
        <span className="hanzi leading-none translate-y-[1px]">语</span>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">
            Y<span className="relative inline-block">
              <span
                className="absolute left-1/2 -translate-x-1/2 -top-[2px] w-[3.5px] h-[3.5px] rounded-full bg-[var(--accent)]"
                aria-hidden="true"
              />
              ǔ
            </span>Daily
          </span>
          {subtitle && (
            <span className="text-[11px] font-medium text-[var(--text-muted)] tracking-wide">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
