// Kleine Töne, direkt im Browser erzeugt (keine Audiodateien nötig).

let ctx = null;
let an = true;
let bei_zustand = null;
/** Rückruf, wenn sich der Zustand des Audio-Kontexts ändert (für das Ton-Protokoll) */
export function beiAudioZustand(f) {
  bei_zustand = f;
}

const TOENE = {
  zug: [[392, 0.07]],
  stern: [[784, 0.08], [1175, 0.14]],
  gut: [[660, 0.08], [880, 0.1]],
  fang: [[523, 0.08], [659, 0.08], [784, 0.16]],
  falsch: [[233, 0.18]],
  wolf: [[196, 0.12], [175, 0.18]],
  sieg: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]],
};

/** Gemeinsamer Audio-Kontext (auch für die Sprach-Aufnahmen); null, solange nicht entsperrt */
export function audioKontext() {
  return ctx;
}

export function setzeToene(wert) {
  an = wert;
}

/** Muss in einem Tipp-Ereignis aufgerufen werden (iOS). */
export function klangEntsperren() {
  try {
    // iOS: Ton auch bei eingeschaltetem Stummschalter abspielen (wie bei Videos)
    if (navigator.audioSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback";
  } catch {}
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctx.onstatechange = () => bei_zustand?.(ctx.state);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  } catch {
    ctx = null;
  }
}

export function klang(name) {
  if (!ctx || !an || !TOENE[name]) return;
  let t = ctx.currentTime + 0.01;
  for (const [frequenz, dauer] of TOENE[name]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = frequenz;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dauer + 0.02);
    t += dauer * 0.9;
  }
}
