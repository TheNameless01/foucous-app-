let sharedAudioContext: AudioContext | null = null;

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume();
  }
  return sharedAudioContext;
}

/**
 * Plays a gentle, resonant two-note harmonic chime using the Web Audio API.
 * Connected directly to ctx.destination so it stays completely independent from
 * ambient audio master volume and mute controls.
 * Returns the approximate duration in milliseconds so UI can reflect playback state.
 */
export function playAlarmChime(): number {
  const ctx = getAudioContext();
  if (!ctx) return 0;

  const now = ctx.currentTime;

  const triggerBell = (startTime: number, baseFreq: number, peakGain: number) => {
    const partials = [
      { ratio: 1, gain: 1, decay: 1.8 },
      { ratio: 2, gain: 0.32, decay: 1.2 },
      { ratio: 3.01, gain: 0.14, decay: 0.8 },
    ];

    partials.forEach(({ ratio, gain, decay }) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, startTime);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(peakGain * gain, startTime + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

      osc.connect(env);
      env.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + decay + 0.05);
    });
  };

  // Warm D5 -> A5 calm interval
  triggerBell(now, 587.33, 0.18);
  triggerBell(now + 0.34, 880, 0.14);

  return 1850;
}
