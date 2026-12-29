import { useEffect, useRef, useState } from 'react';
import { Mic, Play, Square, Volume2 } from 'lucide-react';
import { VoiceRecorderController } from '../services/recorder';
import { audioService, resolveAudioUrl } from '../services/audio';

interface VoiceRecorderProps {
  nativeAudioSrc?: string;
  compact?: boolean;
  onRecordingComplete?: (blob: Blob) => void;
}

export function VoiceRecorder({
  nativeAudioSrc,
  compact = false,
  onRecordingComplete,
}: VoiceRecorderProps) {
  const controllerRef = useRef<VoiceRecorderController | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    controllerRef.current = new VoiceRecorderController();
    return () => {
      controllerRef.current?.cleanup();
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset error when moving to a new prompt
  useEffect(() => {
    setError(null);
  }, [nativeAudioSrc]);

  const handleToggleRecord = async () => {
    const controller = controllerRef.current;
    if (!controller) return;
    setError(null);

    if (isRecording) {
      try {
        const result = await controller.stop();
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(result.blobUrl);
        onRecordingComplete?.(result.blob);
      } catch {
        setError('Could not save recording.');
      } finally {
        setIsRecording(false);
      }
      return;
    }

    audioService.stop();
    try {
      await controller.start();
      setIsRecording(true);
    } catch {
      setError('Microphone permission is needed to record (works over HTTPS or localhost).');
      setIsRecording(false);
    }
  };

  const handlePlayMine = () => {
    if (!recordedUrl) return;
    void audioService.play(recordedUrl);
  };

  const handleCompareBoth = () => {
    if (!nativeAudioSrc || !recordedUrl) return;
    const nativeAudio = new Audio(resolveAudioUrl(nativeAudioSrc));
    nativeAudio.addEventListener('ended', () => {
      window.setTimeout(() => {
        void audioService.play(recordedUrl);
      }, 300);
    });
    void nativeAudio.play().catch(() => undefined);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleToggleRecord()}
          className={`inline-flex items-center gap-2 rounded-xl font-semibold transition-all cursor-pointer ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
          } ${
            isRecording
              ? 'bg-red-500 text-white animate-pulse'
              : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]'
          }`}
        >
          {isRecording ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Mic className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
              <span>{recordedUrl ? 'Re-record' : 'Record'}</span>
            </>
          )}
        </button>

        {recordedUrl && !isRecording && (
          <button
            type="button"
            onClick={handlePlayMine}
            className={`inline-flex items-center gap-1.5 rounded-xl font-medium bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90 transition-opacity cursor-pointer ${
              compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2.5 text-sm'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play Mine</span>
          </button>
        )}

        {nativeAudioSrc && recordedUrl && !isRecording && !compact && (
          <button
            type="button"
            onClick={handleCompareBoth}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-medium border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Compare</span>
          </button>
        )}
      </div>

      {error && <p className="text-xs text-[var(--tone-1)]">{error}</p>}
    </div>
  );
}
