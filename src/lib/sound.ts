let ctx: AudioContext | null = null;

function context() {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

// Browsers only allow sound after the person has touched the page once.
if (typeof window !== "undefined") window.addEventListener("pointerdown", () => context(), { once: true });

/** A short chime; `loud` repeats it for urgent alerts. */
export function playAlert(loud = false) {
  const audio = context();
  if (!audio) return;
  const notes = loud ? [880, 1175, 880, 1175, 880, 1175] : [660, 880];
  notes.forEach((freq, i) => {
    const start = audio.currentTime + i * 0.18;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = loud ? "square" : "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(loud ? 0.35 : 0.2, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + 0.17);
  });
}
