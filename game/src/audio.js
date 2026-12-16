// Tiny WebAudio chimes, synthesised on the spot — no audio files.
// A soft market-bell ding for a find, a low thud for a misclick, a
// rising arpeggio for the win, and a gentle shimmer for a hint.

let context = null;

function audioContext() {
  if (!context) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    context = new Factory();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, duration, type = "sine", gain = 0.16) {
  const ctx = audioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playFindChime(foundSoFar) {
  const base = 660 * Math.pow(2, Math.min(foundSoFar, 7) / 12);
  tone(base, 0, 0.35, "sine", 0.18);
  tone(base * 2, 0, 0.22, "sine", 0.07);
  tone(base * 1.5, 0.07, 0.3, "triangle", 0.1);
}

export function playMisclickThud() {
  tone(150, 0, 0.22, "triangle", 0.2);
  tone(96, 0.02, 0.28, "sine", 0.18);
}

export function playHintShimmer() {
  tone(1180, 0, 0.3, "sine", 0.09);
  tone(1560, 0.09, 0.34, "sine", 0.09);
  tone(2090, 0.18, 0.4, "sine", 0.07);
}

export function playWinFanfare() {
  [523, 659, 784, 1047, 1319].forEach((freq, i) => {
    tone(freq, i * 0.11, 0.5, "triangle", 0.16);
    tone(freq * 2, i * 0.11, 0.3, "sine", 0.05);
  });
}

export function playLoseTone() {
  tone(392, 0, 0.4, "triangle", 0.14);
  tone(330, 0.18, 0.4, "triangle", 0.14);
  tone(262, 0.36, 0.65, "triangle", 0.14);
}
