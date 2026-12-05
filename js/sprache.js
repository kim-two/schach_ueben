// Vorlesen: zuerst eigene Aufnahmen (js/aufnahmen.js), sonst die eingebaute deutsche Stimme des Geräts.
// Beides funktioniert offline. Auf iPhone/iPad muss das erste Vorlesen durch ein Antippen
// ausgelöst werden – siehe entsperren() (und klangEntsperren() in klang.js für die Aufnahmen).
//
// iOS-Besonderheiten, auf die hier geachtet wird:
//  - Aufnahmen werden nur bei Bedarf geladen (höchstens 2 gleichzeitig) und nur ~30 bleiben im Speicher,
//    sonst wird Safari der Speicher zu knapp und der Ton fällt aus.
//  - Der Audio-Kontext kann nach Sperrbildschirm/App-Wechsel „schlafen“: vor dem Abspielen kurz aufwecken.
//  - Die Gerätestimme verschluckt Sätze direkt nach cancel() und meldet das Ende nicht immer:
//    kurze Pause nach dem Abbrechen und ein Sicherheits-Zeitlimit für jeden Satz.

import { AUFNAHMEN } from "./aufnahmen.js";
import { audioKontext, audioElement } from "./klang.js";

const KANN = typeof window !== "undefined" && "speechSynthesis" in window;
let an = true;
let stimme = null;

// ---------- Protokoll (für „Ton testen“ in den Einstellungen) ----------
const protokoll = [];
export function notiere(text) {
  const t = new Date();
  protokoll.push(`${t.toLocaleTimeString("de-DE")} ${text}`);
  if (protokoll.length > 40) protokoll.shift();
}
export const tonProtokoll = () => [...protokoll];

// Jede Figur klingt bei der Gerätestimme ein bisschen anders
const KLANG = {
  erzaehler: { pitch: 1.0, rate: 0.92 },
  eule: { pitch: 0.85, rate: 0.9 },
  eichhoernchen: { pitch: 1.3, rate: 1.0 },
  wolf: { pitch: 0.65, rate: 0.88 },
};

const BEVORZUGT = ["Anna", "Petra", "Helena", "Marlene", "Vicki", "Google Deutsch"];

function waehleStimme() {
  if (!KANN) return;
  const deutsch = speechSynthesis.getVoices().filter((v) => (v.lang || "").toLowerCase().startsWith("de"));
  stimme =
    BEVORZUGT.map((n) => deutsch.find((v) => v.name.includes(n))).find(Boolean) ||
    deutsch.find((v) => v.localService) ||
    deutsch[0] ||
    null;
}
export const stimmenInfo = () => ({
  kann: KANN,
  deutsch: KANN ? speechSynthesis.getVoices().filter((v) => (v.lang || "").toLowerCase().startsWith("de")).length : 0,
  gewaehlt: stimme ? stimme.name : "Standard",
});

if (KANN) {
  waehleStimme();
  speechSynthesis.addEventListener?.("voiceschanged", waehleStimme);
}

// ---------- Aufnahmen laden (sparsam) ----------
const puffer = new Map(); // url → Promise<AudioBuffer>, zuletzt benutzte zuletzt
const MAX_IM_SPEICHER = 30;
const MAX_GLEICHZEITIG = 2;
let laedtGerade = 0;
const ladeSchlange = [];

function naechsteLadung() {
  while (laedtGerade < MAX_GLEICHZEITIG && ladeSchlange.length) {
    const { url, ok, fehler } = ladeSchlange.shift();
    const ctx = audioKontext();
    if (!ctx) {
      fehler(new Error("kein Audio"));
      continue;
    }
    laedtGerade++;
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      })
      .then((daten) => new Promise((o, f) => ctx.decodeAudioData(daten, o, f)))
      .then(ok, fehler)
      .finally(() => {
        laedtGerade--;
        naechsteLadung();
      });
  }
}

function ladeAufnahme(url) {
  if (puffer.has(url)) {
    const p = puffer.get(url);
    puffer.delete(url);
    puffer.set(url, p); // als zuletzt benutzt markieren
    return p;
  }
  const p = new Promise((ok, fehler) => {
    ladeSchlange.push({ url, ok, fehler });
    naechsteLadung();
  });
  p.catch((e) => {
    puffer.delete(url);
    notiere(`Aufnahme ${url.split("/").pop()} nicht ladbar: ${e?.message || e}`);
  });
  puffer.set(url, p);
  while (puffer.size > MAX_IM_SPEICHER) puffer.delete(puffer.keys().next().value);
  return p;
}

/** Lädt die Aufnahmen für diese Texte schon einmal vor (z. B. beim Öffnen einer Aufgabe). */
export function vorladen(texte) {
  if (!audioKontext()) return;
  for (const t of texte.slice(0, 8)) {
    const url = AUFNAHMEN[t];
    if (url) ladeAufnahme(url).catch(() => {});
  }
}

/** Weckt den Audio-Kontext auf und wartet kurz, bis er wirklich läuft. */
async function wachAuf(ctx) {
  if (ctx.state === "running") return true;
  // Nach der Gerätestimme ist der Kontext auf iOS oft kurz „unterbrochen“ – mehrmals versuchen
  for (let i = 0; i < 12 && ctx.state !== "running"; i++) {
    if (i % 3 === 0) {
      try {
        ctx.resume().catch(() => {});
      } catch {}
    }
    await new Promise((r) => setTimeout(r, 50));
  }
  if (ctx.state !== "running") notiere(`Audio schläft noch (Zustand: ${ctx.state})`);
  return ctx.state === "running";
}

// ---------- Warteschlange ----------
let schlange = [];
let laeuft = false;
let runde = 0; // wird bei stoppe() erhöht, damit alte Rückrufe nichts mehr tun
let gerade = null; // aktuelle Äußerung der Gerätestimme festhalten (iOS räumt sie sonst zu früh weg)
let zuletztAbgebrochen = 0;

async function naechstes() {
  const eintrag = schlange.shift();
  if (!eintrag) {
    laeuft = false;
    return;
  }
  laeuft = true;
  const meine = runde;
  const url = AUFNAHMEN[eintrag.text];
  const gestartet = () => eintrag.beimStart?.();
  const ctx = audioKontext();
  if (url && ctx) {
    try {
      const [buf, wach] = await Promise.all([ladeAufnahme(url), wachAuf(ctx)]);
      if (meine !== runde) return;
      if (wach) {
        notiere(`▶ ${url.split("/").pop()}`);
        gestartet();
        return spieleAufnahme(ctx, buf, meine);
      }
    } catch {
      if (meine !== runde) return;
    }
  }
  // Zweiter Weg: Aufnahme über das <audio>-Element
  const el = url && audioElement();
  if (el) {
    const ok = await spieleUeberElement(el, url, meine, gestartet);
    if (ok || meine !== runde) return;
  }
  if (meine !== runde) return;
  notiere(`▶ Gerätestimme: ${eintrag.text.slice(0, 30)}`);
  gestartet();
  geraeteStimme(eintrag, meine);
}

/** Spielt eine Aufnahme über das <audio>-Element. Gibt false zurück, wenn das nicht geht. */
function spieleUeberElement(el, url, meine, gestartet) {
  return new Promise((ergebnis) => {
    let fertig = false;
    const weiter = () => {
      if (fertig) return;
      fertig = true;
      el.onended = el.onerror = null;
      if (meine === runde) naechstes();
    };
    el.onended = weiter;
    el.onerror = () => {
      if (!fertig) {
        fertig = true;
        ergebnis(false);
      }
    };
    el.src = url;
    el.play()
      .then(() => {
        notiere(`▶ ${url.split("/").pop()} (über Audio-Element)`);
        gestartet();
        elementLaeuft = el;
        ergebnis(true);
        setTimeout(weiter, ((el.duration || 8) + 1.5) * 1000);
      })
      .catch((e) => {
        notiere(`Audio-Element: ${e?.name || e}`);
        if (!fertig) {
          fertig = true;
          ergebnis(false);
        }
      });
  });
}
let elementLaeuft = null;

let quelle = null;
function spieleAufnahme(ctx, buf, meine) {
  const q = ctx.createBufferSource();
  q.buffer = buf;
  q.connect(ctx.destination);
  let fertig = false;
  const weiter = () => {
    if (fertig || meine !== runde) return;
    fertig = true;
    quelle = null;
    naechstes();
  };
  q.onended = weiter;
  quelle = q;
  q.start();
  // Sicherheitsnetz: falls "ended" nie kommt (iOS), trotzdem weitermachen
  setTimeout(weiter, buf.duration * 1000 + 1500);
}

function geraeteStimme({ text, wer }, meine) {
  const sauber = text.replace(/\p{Extended_Pictographic}|️/gu, "").trim();
  if (!KANN || !sauber) return naechstes();
  const u = new SpeechSynthesisUtterance(sauber);
  u.lang = "de-DE";
  if (stimme) u.voice = stimme;
  const k = KLANG[wer] || KLANG.erzaehler;
  u.pitch = k.pitch;
  u.rate = k.rate;
  let fertig = false;
  const weiter = () => {
    if (fertig || meine !== runde) return;
    fertig = true;
    gerade = null;
    naechstes();
  };
  u.onend = weiter;
  u.onerror = (e) => {
    if (e?.error && e.error !== "interrupted" && e.error !== "canceled") notiere(`Gerätestimme: ${e.error}`);
    weiter();
  };
  gerade = u;
  // Sicherheitsnetz: iOS meldet das Ende nicht immer
  setTimeout(weiter, 2500 + sauber.length * 110);
  // iOS verschluckt einen Satz, der direkt nach cancel() startet – dann kurz warten
  const warten = Math.max(0, 120 - (Date.now() - zuletztAbgebrochen));
  setTimeout(() => {
    if (meine === runde && gerade === u) speechSynthesis.speak(u);
  }, warten);
}

// ---------- Öffentlich ----------
export function setzeVorlesen(wert) {
  an = wert;
  if (!an) stoppe();
}

/** Muss in einem Tipp-Ereignis aufgerufen werden (iOS). */
export function entsperren() {
  if (!KANN) return;
  waehleStimme();
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  speechSynthesis.speak(u);
}

export function stoppe() {
  runde++;
  schlange = [];
  laeuft = false;
  gerade = null;
  if (quelle) {
    try {
      quelle.onended = null;
      quelle.stop();
    } catch {}
    quelle = null;
  }
  if (elementLaeuft) {
    try {
      elementLaeuft.onended = null;
      elementLaeuft.pause();
    } catch {}
    elementLaeuft = null;
  }
  if (KANN && (speechSynthesis.speaking || speechSynthesis.pending)) {
    speechSynthesis.cancel();
    zuletztAbgebrochen = Date.now();
  }
}

let stummBis = 0;
/**
 * Liest einen Text vor. anhaengen=true: nach dem aktuellen Text, sonst sofort.
 * beimStart: wird aufgerufen, sobald dieser Text zu hören ist (z. B. um ihn dann erst anzuzeigen).
 */
export function sprich(text, wer = "erzaehler", anhaengen = false, beimStart = null) {
  if (!text) return;
  if (!an) {
    // Ohne Vorlesen trotzdem in sinnvollem Abstand nacheinander anzeigen
    // (angehängte Texte erscheinen nach einer kurzen Lesepause)
    const jetzt = Date.now();
    const zeigenUm = anhaengen ? Math.max(jetzt, stummBis) : jetzt;
    stummBis = zeigenUm + 2200;
    if (beimStart) setTimeout(beimStart, zeigenUm - jetzt);
    return;
  }
  if (!anhaengen) stoppe();
  schlange.push({ text, wer, beimStart });
  if (!laeuft) naechstes();
}
