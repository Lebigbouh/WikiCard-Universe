let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function playTone(
  frequency: number,
  duration = 0.08,
  type: OscillatorType = 'triangle',
  volume = 0.18
) {
  const audioCtx = getCtx();
  if (!audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export const sfx = {
  flip: () => playTone(320, 0.07, 'triangle', 0.2),
  openPack: () => {
    playTone(220, 0.09, 'sawtooth', 0.15);
    setTimeout(() => playTone(380, 0.12, 'square', 0.12), 90);
  },
  decrypt: () => {
    playTone(540, 0.08, 'sine', 0.18);
    setTimeout(() => playTone(820, 0.15, 'sine', 0.18), 80);
  },
};
