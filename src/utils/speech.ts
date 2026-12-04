import { SpeechRateOption } from '../types/literacy';

export interface SpeechItem {
  id: string;
  text: string;
}

const RATE_MAP: Record<SpeechRateOption, number> = {
  slow: 0.75,
  normal: 0.95,
  fast: 1.2,
};

class KoreanSpeechManager {
  private queue: SpeechItem[] = [];
  private currentIndex = -1;
  private isPausedState = false;
  private activeSessionId = 0;
  private currentRate: SpeechRateOption = 'normal';
  private onItemChange?: (id: string | null) => void;
  private onStateChange?: (state: 'idle' | 'playing' | 'paused') => void;

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  public getKoreanVoice(): SpeechSynthesisVoice | null {
    if (!this.isSupported()) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    return (
      voices.find((v) => v.lang === 'ko-KR' && v.localService) ||
      voices.find((v) => v.lang === 'ko-KR') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ko')) ||
      null
    );
  }

  public stop(): void {
    this.activeSessionId += 1;
    this.queue = [];
    this.currentIndex = -1;
    this.isPausedState = false;
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
    this.onItemChange?.(null);
    this.onStateChange?.('idle');
  }

  public pause(): void {
    if (!this.isSupported()) return;
    if (window.speechSynthesis.speaking && !this.isPausedState) {
      window.speechSynthesis.pause();
      this.isPausedState = true;
      this.onStateChange?.('paused');
    }
  }

  public resume(): void {
    if (!this.isSupported()) return;
    if (this.isPausedState) {
      window.speechSynthesis.resume();
      this.isPausedState = false;
      this.onStateChange?.('playing');
    }
  }

  public speakSingle(
    text: string,
    rate: SpeechRateOption,
    itemId?: string,
    callbacks?: {
      onItemChange?: (id: string | null) => void;
      onStateChange?: (state: 'idle' | 'playing' | 'paused') => void;
    }
  ): boolean {
    return this.speakSequence([{ id: itemId || 'single', text }], rate, callbacks);
  }

  public speakSequence(
    items: SpeechItem[],
    rate: SpeechRateOption,
    callbacks?: {
      onItemChange?: (id: string | null) => void;
      onStateChange?: (state: 'idle' | 'playing' | 'paused') => void;
    }
  ): boolean {
    if (!this.isSupported() || items.length === 0) {
      return false;
    }

    this.stop();
    this.activeSessionId += 1;
    const sessionId = this.activeSessionId;
    this.queue = [...items];
    this.currentIndex = 0;
    this.currentRate = rate;
    this.isPausedState = false;
    this.onItemChange = callbacks?.onItemChange;
    this.onStateChange = callbacks?.onStateChange;

    this.onStateChange?.('playing');
    this.playNext(sessionId);
    return true;
  }

  private playNext(sessionId: number): void {
    if (sessionId !== this.activeSessionId) return;
    if (this.currentIndex >= this.queue.length) {
      this.onItemChange?.(null);
      this.onStateChange?.('idle');
      return;
    }

    const item = this.queue[this.currentIndex];
    const utterance = new SpeechSynthesisUtterance(item.text);
    utterance.lang = 'ko-KR';
    utterance.rate = RATE_MAP[this.currentRate] ?? 0.95;
    utterance.pitch = 1.0;

    const koVoice = this.getKoreanVoice();
    if (koVoice) {
      utterance.voice = koVoice;
    }

    utterance.onstart = () => {
      if (sessionId !== this.activeSessionId) return;
      this.onItemChange?.(item.id);
    };

    utterance.onend = () => {
      if (sessionId !== this.activeSessionId) return;
      this.currentIndex += 1;
      this.playNext(sessionId);
    };

    utterance.onerror = () => {
      if (sessionId !== this.activeSessionId) return;
      this.onItemChange?.(null);
      this.onStateChange?.('idle');
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const speechManager = new KoreanSpeechManager();
