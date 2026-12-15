let sharedCtx: AudioContext | null = null;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playSoftPulse(ctx: AudioContext, freq: number, startOffset: number, duration: number, peak: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startOffset);

  gain.gain.setValueAtTime(0.0001, startOffset);
  gain.gain.exponentialRampToValueAtTime(peak, startOffset + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startOffset + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startOffset);
  osc.stop(startOffset + duration + 0.03);
}

/**
 * Plays a calm-but-clear three-note alert chime when URGENT level is reached.
 */
export function playUrgentAlertSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  playSoftPulse(ctx, 659.25, now, 0.18, 0.1);
  playSoftPulse(ctx, 880.0, now + 0.22, 0.18, 0.11);
  playSoftPulse(ctx, 659.25, now + 0.46, 0.28, 0.1);
}
