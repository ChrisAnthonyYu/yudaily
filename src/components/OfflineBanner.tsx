import { WifiOff } from 'lucide-react';

interface OfflineBannerProps {
  compact?: boolean;
}

export function OfflineBanner({ compact = false }: OfflineBannerProps) {
  return (
    <div
      role="status"
      className={`flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'
      }`}
    >
      <WifiOff className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
      <span>
        <strong className="font-semibold text-[var(--text-primary)]">Offline Mode.</strong>{' '}
        Lessons, audio packs, and SRS review continue to work without signal.
      </span>
    </div>
  );
}
