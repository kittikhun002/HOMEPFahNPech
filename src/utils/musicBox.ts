/**
 * Cozy Pastel Music Box & Warm Lo-Fi Chimes Synthesizer (Web Audio API)
 * Works 100% offline with zero broken links, plus supports optional custom user MP3!
 */

const NOTE_FREQ: Record<string, number> = {
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

interface StepEvent {
  melody?: string;
  harmony?: string;
  chord?: string[];
}

// A gentle, romantic 32-step music-box waltz in F major (~108 BPM eighth steps)
const MELODY_SEQUENCE: StepEvent[] = [
  // Bar 1: Fmaj7
  { chord: ['F3', 'A3', 'C4', 'E4'], melody: 'C5' },
  { melody: 'E5' },
  { melody: 'F5', harmony: 'A4' },
  {},
  { melody: 'E5' },
  { melody: 'C5' },
  { melody: 'A4' },
  {},
  // Bar 2: Dm7
  { chord: ['D4', 'F4', 'A4', 'C5'], melody: 'D5' },
  { melody: 'F5' },
  { melody: 'A5', harmony: 'D5' },
  {},
  { melody: 'G5' },
  { melody: 'F5' },
  { melody: 'D5' },
  {},
  // Bar 3: Bbmaj7
  { chord: ['Bb3', 'D4', 'F4', 'A4'], melody: 'D5' },
  { melody: 'F5' },
  { melody: 'G5', harmony: 'Bb4' },
  {},
  { melody: 'F5' },
  { melody: 'D5' },
  { melody: 'C5' },
  {},
  // Bar 4: C9sus4 -> C7
  { chord: ['C4', 'F4', 'G4', 'Bb4'], melody: 'G4' },
  { melody: 'C5' },
  { melody: 'E5', harmony: 'G4' },
  {},
  { melody: 'D5' },
  { melody: 'C5' },
  { melody: 'A4' },
  {},
  // Bar 5: Am7
  { chord: ['A3', 'C4', 'E4', 'G4'], melody: 'E5' },
  { melody: 'G5' },
  { melody: 'A5', harmony: 'C5' },
  {},
  { melody: 'G5' },
  { melody: 'E5' },
  { melody: 'C5' },
  {},
  // Bar 6: Dm7
  { chord: ['D4', 'F4', 'A4', 'C5'], melody: 'F5' },
  { melody: 'E5' },
  { melody: 'D5', harmony: 'A4' },
  {},
  { melody: 'C5' },
  { melody: 'A4' },
  { melody: 'F4' },
  {},
  // Bar 7: Gm7
  { chord: ['G3', 'Bb3', 'D4', 'F4'], melody: 'Bb4' },
  { melody: 'D5' },
  { melody: 'F5', harmony: 'Bb4' },
  {},
  { melody: 'E5' },
  { melody: 'D5' },
  { melody: 'C5' },
  {},
  // Bar 8: C7 -> F resolution lift
  { chord: ['C4', 'E4', 'G4', 'Bb4'], melody: 'C5' },
  { melody: 'D5' },
  { melody: 'E5', harmony: 'G4' },
  {},
  { melody: 'G5' },
  { melody: 'E5' },
  { melody: 'C5' },
  {},
];

class CozyMusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private playing = false;
  private volume = 0.35;

  private customAudioUrl: string | null = null;
  private audioEl: HTMLAudioElement | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playMusicBoxNote(note: string, duration = 1.6, gainLevel = 0.22): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    const freq = NOTE_FREQ[note];
    if (!ctx || !master || !freq) return;

    const now = ctx.currentTime;

    // Fundamental sine bell
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Gentle music-box sparkle overtone (2x frequency, softer)
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(gainLevel * 0.18, now + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + duration * 0.45);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(master);
    g2.connect(master);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration * 0.5 + 0.05);
  }

  private playSoftChord(notes: string[], duration = 3.2): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.linearRampToValueAtTime(0.075, now + 0.28);
    chordGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    filter.connect(chordGain);
    chordGain.connect(master);

    notes.forEach((n, idx) => {
      const freq = NOTE_FREQ[n];
      if (!freq) return;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  public playCuteChime(): void {
    if (!this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playMusicBoxNote('F5', 0.65, 0.14);
    window.setTimeout(() => {
      if (!this.playing) return;
      this.playMusicBoxNote('A5', 0.85, 0.16);
    }, 95);
  }

  public setCustomAudio(url?: string): void {
    const normalized = url || null;
    // Skip recreating audio element if URL is unchanged (prevents interrupting playback or re-buffering)
    if (normalized === this.customAudioUrl && (normalized === null || this.audioEl !== null)) {
      return;
    }

    const wasPlaying = this.playing;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }
    this.customAudioUrl = normalized;
    if (this.customAudioUrl) {
      this.audioEl = new Audio(this.customAudioUrl);
      this.audioEl.loop = true;
      this.audioEl.preload = 'auto';
      this.audioEl.setAttribute('playsinline', 'true');
      this.audioEl.volume = Math.min(1, this.volume * 1.4);
    }
    if (wasPlaying) {
      this.stop();
      this.start();
    }
  }

  public start(): void {
    if (this.playing) return;
    this.playing = true;

    if (this.audioEl && this.customAudioUrl) {
      this.audioEl.volume = Math.min(1, this.volume * 1.4);
      const playPromise = this.audioEl.play();
      if (playPromise) {
        void playPromise.catch((err: unknown) => {
          // Never fall back to synth if user stopped/muted while play() was pending!
          if (!this.playing) return;
          if (err instanceof DOMException && err.name === 'AbortError') return;
          this.startSynthLoop();
        });
      }
      return;
    }

    this.startSynthLoop();
  }

  private startSynthLoop(): void {
    this.ensureContext();
    if (this.timerId !== null) window.clearInterval(this.timerId);

    const tick = () => {
      if (!this.playing) return;
      const ev = MELODY_SEQUENCE[this.step % MELODY_SEQUENCE.length];
      if (ev.chord) this.playSoftChord(ev.chord, 3.0);
      if (ev.melody) this.playMusicBoxNote(ev.melody, 1.7, 0.2);
      if (ev.harmony) this.playMusicBoxNote(ev.harmony, 1.4, 0.11);
      this.step = (this.step + 1) % MELODY_SEQUENCE.length;
    };

    tick();
    this.timerId = window.setInterval(tick, 385);
  }

  public stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  public toggle(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
    if (this.audioEl) {
      this.audioEl.volume = Math.min(1, this.volume * 1.4);
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}

export const musicBox = new CozyMusicBoxPlayer();
