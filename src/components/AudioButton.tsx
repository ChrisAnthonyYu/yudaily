import { useEffect, useState } from 'react';
import { Square, Turtle, Volume2 } from 'lucide-react';
import { audioService, resolveAudioUrl } from '../services/audio';

interface AudioButtonProps {
  src: string;
  label?: string;
  size?: 'sm' | 'md';
  variant?: 'primary' | 'subtle';
  showSlowToggle?: boolean;
}

export function AudioButton({
  src,
  label = 'Listen',
  size = 'md',
  variant = 'primary',
  showSlowToggle = false,
}: AudioButtonProps) {
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [slowMode, setSlowMode] = useState(false);

  useEffect(() => {
    return audioService.subscribe(setPlayingUrl);
  }, []);

  const isPlaying = playingUrl === resolveAudioUrl(src);

  const sizeClasses = size === 'sm' ? 'px-3 py-1.5 text-xs gap-1.5' : 'px-4 py-2.5 text-sm gap-2';
  const variantClasses =
    variant === 'primary'
      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90'
      : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]';

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => void audioService.play(src, slowMode ? 0.72 : 1)}
        className={`inline-flex items-center justify-center rounded-xl font-semibold transition-all cursor-pointer shrink-0 ${sizeClasses} ${variantClasses}`}
        aria-label={isPlaying ? `Stop ${label}` : `Play ${label}`}
      >
        {isPlaying ? (
          <Square className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Volume2 className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        )}
        <span>{isPlaying ? 'Stop' : slowMode ? `${label} (0.75×)` : label}</span>
      </button>

      {showSlowToggle && (
        <button
          type="button"
          onClick={() => {
            const next = !slowMode;
            setSlowMode(next);
            void audioService.play(src, next ? 0.72 : 1);
          }}
          title={slowMode ? 'Switch to normal speed (1.0×)' : 'Play slowly (0.75×)'}
          aria-pressed={slowMode}
          className={`inline-flex items-center gap-1 rounded-xl font-semibold transition-colors cursor-pointer ${
            size === 'sm' ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2.5 text-xs'
          } ${
            slowMode
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
              : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Turtle className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          <span>0.75×</span>
        </button>
      )}
    </div>
  );
}
