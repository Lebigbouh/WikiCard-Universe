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
  return ctx;
}

export function playTone(
  frequency: number,
  duration = 0.06,
  type: OscillatorType = 'square',
  volume = 0.03
) {
  const audioCtx = getCtx();
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export const sfx = {
  flip: () => playTone(280, 0.05, 'triangle', 0.05),
  openPack: () => {
    playTone(180, 0.08, 'sawtooth', 0.04);
    setTimeout(() => playTone(320, 0.1, 'square', 0.03), 90);
  },
  decrypt: () => {
    playTone(520, 0.06, 'sine', 0.04);
    setTimeout(() => playTone(780, 0.12, 'sine', 0.04), 70);
  },
};
