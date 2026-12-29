type PlayingListener = (url: string | null) => void;

export function resolveAudioUrl(url: string): string {
  if (!url) return url;
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  if (url.startsWith('/')) {
    const base = import.meta.env.BASE_URL || '/';
    return `${base.endsWith('/') ? base : `${base}/`}${url.slice(1)}`;
  }
  return url;
}

class AudioService {
  private audio: HTMLAudioElement | null = null;
  private currentUrl: string | null = null;
  private listeners = new Set<PlayingListener>();

  subscribe(listener: PlayingListener): () => void {
    this.listeners.add(listener);
    listener(this.currentUrl);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    for (const listener of this.listeners) {
      listener(this.currentUrl);
    }
  }

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
    if (this.currentUrl !== null) {
      this.currentUrl = null;
      this.notify();
    }
  }

  async play(url: string): Promise<void> {
    const resolved = resolveAudioUrl(url);
    if (this.currentUrl === resolved) {
      this.stop();
      return;
    }

    this.stop();

    const audio = new Audio(resolved);
    this.audio = audio;
    this.currentUrl = resolved;
    this.notify();

    audio.addEventListener('ended', () => {
      if (this.audio === audio) {
        this.audio = null;
        this.currentUrl = null;
        this.notify();
      }
    });

    audio.addEventListener('error', () => {
      if (this.audio === audio) {
        this.audio = null;
        this.currentUrl = null;
        this.notify();
      }
    });

    try {
      await audio.play();
    } catch {
      if (this.audio === audio) {
        this.audio = null;
        this.currentUrl = null;
        this.notify();
      }
    }
  }
}

export const audioService = new AudioService();
