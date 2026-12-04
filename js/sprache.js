// Vorlesen: zuerst eigene Aufnahmen (js/aufnahmen.js), sonst die eingebaute deutsche Stimme des Geräts.
// Beides funktioniert offline. Auf iPhone/iPad muss das erste Vorlesen durch ein Antippen
// ausgelöst werden – siehe entsperren() (und klangEntsperren() in klang.js für die Aufnahmen).

import { AUFNAHMEN } from "./aufnahmen.js";
import { audioKontext } from "./klang.js";

const KANN = typeof window !== "undefined" && "speechSynthesis" in window;
let an = true;
let stimme = null;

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

if (KANN) {
  waehleStimme();
  speechSynthesis.addEventListener?.("voiceschanged", waehleStimme);
}

// ---------- Aufnahmen (WebAudio) ----------
const puffer = new Map();
let quelle = null;

function ladeAufnahme(url) {
  const ctx = audioKontext();
  if (!ctx) return Promise.reject(new Error("kein Audio"));
  if (!puffer.has(url)) {
    const p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      })
      .then((daten) => new Promise((ok, fehler) => ctx.decodeAudioData(daten, ok, fehler)));
    p.catch(() => puffer.delete(url));
    puffer.set(url, p);
  }
  return puffer.get(url);
}

// ---------- Warteschlange ----------
let schlange = [];
let laeuft = false;
let runde = 0; // wird bei stoppe() erhöht, damit alte Rückrufe nichts mehr tun

function naechstes() {
  const eintrag = schlange.shift();
  if (!eintrag) {
    laeuft = false;
    return;
  }
  laeuft = true;
  const meine = runde;
  const url = AUFNAHMEN[eintrag.text];
  const ctx = audioKontext();
  // Nur abspielen, wenn der Audio-Kontext wirklich läuft – sonst bliebe es still. Dann lieber Gerätestimme.
  if (url && ctx && ctx.state === "running") {
    ladeAufnahme(url)
      .then((buf) => {
        if (meine !== runde) return;
        const q = ctx.createBufferSource();
        q.buffer = buf;
        q.connect(ctx.destination);
        q.onended = () => {
          if (meine !== runde) return;
          quelle = null;
          naechstes();
        };
        quelle = q;
        q.start();
        // Sicherheitsnetz: falls "ended" nie kommt (iOS), trotzdem weitermachen
        setTimeout(() => {
          if (meine === runde && quelle === q) {
            quelle = null;
            naechstes();
          }
        }, buf.duration * 1000 + 1500);
      })
      .catch(() => {
        if (meine === runde) geraeteStimme(eintrag, meine);
      });
  } else {
    geraeteStimme(eintrag, meine);
  }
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
  u.onend = u.onerror = () => {
    if (meine === runde) naechstes();
  };
  speechSynthesis.speak(u);
}

// ---------- Öffentlich ----------
export function setzeVorlesen(wert) {
  an = wert;
  if (!an) stoppe();
}

/** Muss in einem Tipp-Ereignis aufgerufen werden (iOS). Lädt auch die Aufnahmen vor. */
export function entsperren() {
  if (KANN) {
    waehleStimme();
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    speechSynthesis.speak(u);
  }
  for (const url of Object.values(AUFNAHMEN)) ladeAufnahme(url).catch(() => {});
}

export function stoppe() {
  runde++;
  schlange = [];
  laeuft = false;
  if (quelle) {
    try {
      quelle.onended = null;
      quelle.stop();
    } catch {}
    quelle = null;
  }
  if (KANN) speechSynthesis.cancel();
}

/** Liest einen Text vor. anhaengen=true: nach dem aktuellen Text, sonst sofort. */
export function sprich(text, wer = "erzaehler", anhaengen = false) {
  if (!an || !text) return;
  if (!anhaengen) stoppe();
  schlange.push({ text, wer });
  if (!laeuft) naechstes();
}
