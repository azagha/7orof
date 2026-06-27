// SoundManager.ts — Procedural Web Audio API sounds for حروف game

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainVal = 0.3,
  startTime = 0,
  decayRatio = 0.8
) {
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, c.currentTime + startTime);
  gain.gain.setValueAtTime(gainVal, c.currentTime + startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + startTime + duration * decayRatio);
  osc.start(c.currentTime + startTime);
  osc.stop(c.currentTime + startTime + duration);
}

export const SoundManager = {
  claim() {
    // Short pop + rising tone — satisfying hex claim
    playTone(300, 0.08, 'square', 0.15);
    playTone(600, 0.12, 'sine', 0.2, 0.05);
  },

  correct() {
    // Ascending chord — positive feedback
    playTone(523, 0.12, 'sine', 0.25, 0.00);
    playTone(659, 0.12, 'sine', 0.25, 0.10);
    playTone(784, 0.20, 'sine', 0.25, 0.20);
  },

  wrong() {
    // Descending buzz — wrong / timeout
    playTone(300, 0.15, 'sawtooth', 0.2, 0.00);
    playTone(200, 0.20, 'sawtooth', 0.2, 0.12);
  },

  timerTick() {
    // Subtle click for timer ticks
    playTone(880, 0.05, 'square', 0.08);
  },

  timerUrgent() {
    // Faster louder tick for last 10s
    playTone(1100, 0.06, 'square', 0.14);
  },

  powerup() {
    // Magical shimmer — power-up discovered
    [523, 659, 784, 1047].forEach((f, i) => {
      playTone(f, 0.15, 'sine', 0.2, i * 0.07);
    });
  },

  steal() {
    // Dramatic — steal power-up used
    playTone(150, 0.1, 'sawtooth', 0.15, 0.0);
    playTone(800, 0.1, 'sine', 0.2, 0.1);
    playTone(1200, 0.2, 'sine', 0.25, 0.18);
  },

  win() {
    // Victory fanfare
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((f, i) => {
      playTone(f, 0.18, 'sine', 0.3, i * 0.12);
    });
  },

  countdownEnd() {
    // Alarm buzz
    [0, 0.12, 0.24].forEach(t => playTone(440, 0.1, 'square', 0.25, t));
  },
};
