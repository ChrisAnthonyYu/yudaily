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
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech synthesis errors on restricted browsers
      }
    }
    if (this.currentUrl !== null) {
      this.currentUrl = null;
      this.notify();
    }
  }

  async play(url: string, playbackRate = 1): Promise<void> {
    const resolved = resolveAudioUrl(url);
    if (this.currentUrl === resolved) {
      this.stop();
      return;
    }

    this.stop();

    const audio = new Audio(resolved);
    audio.playbackRate = playbackRate;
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

  speakChinese(text: string, rate = 0.92): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.stop();
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const mainland =
        voices.find((v) => v.lang === 'zh-CN') ??
        voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
      if (mainland) utterance.voice = mainland;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Gracefully ignore if browser blocks TTS
    }
  }
}

export const audioService = new AudioService();
