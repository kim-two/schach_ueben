// Vorlesen mit der eingebauten deutschen Stimme des Geräts (funktioniert auch offline).
// Auf iPhone/iPad muss das erste Vorlesen durch ein Antippen ausgelöst werden – siehe entsperren().

const KANN = typeof window !== "undefined" && "speechSynthesis" in window;
let an = true;
let stimme = null;

// Jede Figur klingt ein bisschen anders
const KLANG = {
  erzaehler: { pitch: 1.0, rate: 0.92 },
  eule: { pitch: 0.85, rate: 0.9 },
  eichhoernchen: { pitch: 1.4, rate: 1.0 },
  wolf: { pitch: 0.55, rate: 0.88 },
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
  if (KANN) speechSynthesis.cancel();
}

/** Liest einen Text vor. anhaengen=true: nach dem aktuellen Text, sonst sofort. */
export function sprich(text, wer = "erzaehler", anhaengen = false) {
  if (!KANN || !an || !text) return;
  const sauber = text.replace(/\p{Extended_Pictographic}|️/gu, "").trim();
  if (!sauber) return;
  if (!anhaengen) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(sauber);
  u.lang = "de-DE";
  if (stimme) u.voice = stimme;
  const k = KLANG[wer] || KLANG.erzaehler;
  u.pitch = k.pitch;
  u.rate = k.rate;
  speechSynthesis.speak(u);
}
