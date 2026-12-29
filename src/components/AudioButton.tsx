import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { audioService, resolveAudioUrl } from '../services/audio';

interface AudioButtonProps {
  src: string;
  label?: string;
  size?: 'sm' | 'md';
  variant?: 'primary' | 'subtle';
}

export function AudioButton({
  src,
  label = 'Listen',
  size = 'md',
  variant = 'primary',
}: AudioButtonProps) {
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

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
    <button
      type="button"
      onClick={() => void audioService.play(src)}
      className={`inline-flex items-center justify-center rounded-xl font-semibold transition-all cursor-pointer shrink-0 ${sizeClasses} ${variantClasses}`}
      aria-label={isPlaying ? `Stop ${label}` : `Play ${label}`}
    >
      {isPlaying ? (
        <Square className="w-3.5 h-3.5 fill-current" />
      ) : (
        <Volume2 className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      )}
      <span>{isPlaying ? 'Stop' : label}</span>
    </button>
  );
}
