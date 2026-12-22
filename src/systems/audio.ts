// Procedural Web Audio API sound effects — zero external files, safe in browsers & headless

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(m: boolean) {
    this.muted = m;
  }

  public isMuted() {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, endFreq: number, duration: number, type: OscillatorType = 'square', gainPeak = 0.08) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click() {
    this.tone(420, 260, 0.045, 'square', 0.045);
  }

  public confirm() {
    this.tone(360, 540, 0.09, 'triangle', 0.08);
    setTimeout(() => this.tone(540, 720, 0.11, 'triangle', 0.07), 55);
  }

  public warning() {
    this.tone(240, 180, 0.14, 'sawtooth', 0.06);
  }

  public alarm() {
    this.tone(880, 880, 0.09, 'square', 0.06);
    setTimeout(() => this.tone(660, 660, 0.11, 'square', 0.06), 110);
  }

  public swipe() {
    this.tone(300, 620, 0.08, 'sine', 0.05);
  }

  public coin() {
    this.tone(740, 1080, 0.09, 'triangle', 0.07);
  }

  public crash() {
    this.tone(160, 48, 0.24, 'sawtooth', 0.1);
  }

  public complete() {
    this.tone(440, 440, 0.1, 'triangle', 0.07);
    setTimeout(() => this.tone(554, 554, 0.1, 'triangle', 0.07), 90);
    setTimeout(() => this.tone(659, 880, 0.22, 'triangle', 0.08), 180);
  }

  public drip() {
    this.tone(620, 1180, 0.075, 'sine', 0.055);
  }

  public flickerBuzz() {
    this.tone(110, 82, 0.14, 'sawtooth', 0.045);
  }
}

export const sound = new SoundEngine();
