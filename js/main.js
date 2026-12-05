// Hauptprogramm: Startbildschirm, Geschichte, Karte, Ergebnis, Einstellungen.
//
// WICHTIG: Bei jeder Veröffentlichung VERSION erhöhen (und CACHE_VERSION in sw.js),
// sonst sehen Geräte, die das Spiel schon geöffnet hatten, die alte Fassung.
export const VERSION = "0.10.1";

import { STATIONEN, KOMMENDE, GESCHICHTE } from "./stationen.js";
import * as speicher from "./speicher.js";
import { sprich, entsperren, setzeVorlesen, stoppe, stimmenInfo, tonProtokoll, notiere } from "./sprache.js";
import { klang, klangEntsperren, setzeToene, audioKontext, beiAudioZustand } from "./klang.js";
import { zeigeAufgabe, SPRECHER } from "./spiel.js";
import { figurSvg, brettSvg } from "./figuren.js";

const app = document.getElementById("app");
let daten = speicher.lade();
let aufraeumen = null;
setzeVorlesen(daten.vorlesen);
setzeToene(daten.toene);

// ---------- Hilfen ----------
// Sterne werden pro Aufgabe unter "station:titel" gespeichert, damit neue Aufgaben eingefügt werden können.
const slug = (t) => t.toLowerCase().replace(/[^a-zäöüß0-9]+/g, "-");
const schluessel = (s, i) => `${s.id}:${slug(s.aufgaben[i].titel)}`;
const sterneVon = (s, i) => daten.sterne[schluessel(s, i)] || 0;
const stationSterne = (s) => s.aufgaben.reduce((n, _, i) => n + sterneVon(s, i), 0);
const stationFertig = (s) => s.aufgaben.every((_, i) => sterneVon(s, i) > 0);
const wolfBesiegt = (s) => sterneVon(s, s.aufgaben.length - 1) > 0;
// Ein Kapitel öffnet sich, sobald der Wolf am Ende des vorigen Kapitels besiegt ist
const stationOffen = (si) => si === 0 || wolfBesiegt(STATIONEN[si - 1]);
const aufgabeOffen = (s, i) => i === 0 || sterneVon(s, i - 1) > 0 || sterneVon(s, i) > 0;

// Alter Speicherstand (bis Version 0.4): Sterne nach Position "turm-3" → umrechnen auf Titel
const ALTE_REIHENFOLGE = {
  brett: ["Die Felder", "Hell und dunkel", "Die Reihen", "Die Linien", "Die Diagonalen", "Noch eine Diagonale"],
  turm: ["Der Turm", "Um die Ecke", "Stehen bleiben", "Bäume im Weg", "Wölfe fangen", "Sternenpuzzle", "Schnüffel"],
  laeufer: ["Der Läufer", "Hin und her", "Immer die gleiche Farbe", "Steine im Weg", "Sternenpuzzle", "Schlafmütze"],
};
function umrechnen() {
  let geaendert = false;
  for (const [k, n] of Object.entries(daten.sterne)) {
    const m = k.match(/^(\w+)-(\d+)$/);
    if (!m) continue;
    const titel = ALTE_REIHENFOLGE[m[1]]?.[Number(m[2])];
    if (titel) daten.sterne[`${m[1]}:${slug(titel)}`] = Math.max(n, daten.sterne[`${m[1]}:${slug(titel)}`] || 0);
    delete daten.sterne[k];
    geaendert = true;
  }
  if (geaendert) speicher.speichere(daten);
}
umrechnen();
const gesamtSterne = () => STATIONEN.reduce((n, s) => n + stationSterne(s), 0);
const maxSterne = () => STATIONEN.reduce((n, s) => n + s.aufgaben.length * 3, 0);
const sternReihe = (n, max = 3) => "⭐".repeat(n) + `<span class="leer">${"⭐".repeat(max - n)}</span>`;

function stationIcon(s) {
  return s.icon === "brett" ? brettSvg() : figurSvg(s.icon);
}

/** Neuer Bildschirm mit eigenem Wurzel-Element (alte Klick-Handler verschwinden mit) */
function neuerBildschirm(klasse, html) {
  if (aufraeumen) aufraeumen();
  aufraeumen = null;
  stoppe();
  const el = document.createElement("div");
  el.className = "bildschirm " + klasse;
  el.innerHTML = html;
  app.replaceChildren(el);
  return el;
}

function zeigeOverlay(html, klasse = "") {
  const o = document.createElement("div");
  o.className = "overlay";
  o.innerHTML = `<div class="box ${klasse}">${html}</div>`;
  app.append(o);
  return o;
}

function sprechZeile(t) {
  const s = SPRECHER[t.wer] || SPRECHER.erzaehler;
  return `<div class="zeile" data-wer="${t.wer}"><span class="zeile-bild">${s.bild}</span><p>${t.text}</p></div>`;
}

function liesVor(zeilen) {
  zeilen.forEach((t, i) => sprich(t.text, t.wer, i > 0));
}

// ---------- Startbildschirm ----------
function startBildschirm() {
  const el = neuerBildschirm("start", `
    <div class="start-inhalt">
      <div class="start-tiere"><span>🦉</span><span class="hase">🐰</span><span>🐿️</span></div>
      <h1>Schach üben</h1>
      <p class="untertitel">mit Ole und Flitz</p>
      <button class="knopf gross" data-aktion="los">Los geht's!</button>
    </div>
    <div class="version">Version ${VERSION}</div>`);
  el.querySelector('[data-aktion="los"]').addEventListener("click", () => {
    klangEntsperren();
    entsperren();
    if (!daten.geschichteGesehen) geschichte();
    else karte();
  });
}

// ---------- Geschichte ----------
function geschichte(index = 0) {
  const t = GESCHICHTE[index];
  const letzte = index === GESCHICHTE.length - 1;
  const el = neuerBildschirm("geschichte", `
    <div class="geschichte-bild">${t.bild}</div>
    <div class="blase gross" data-wer="${t.wer}">
      <div class="blase-text">${t.text}</div>
      <div class="blase-knoepfe"><button class="rund klein" data-aktion="vorlesen" aria-label="Nochmal vorlesen">🔊</button></div>
    </div>
    <div class="geschichte-knoepfe">
      ${daten.geschichteGesehen ? '<button class="knopf leise" data-aktion="ueberspringen">Überspringen</button>' : ""}
      <button class="knopf gross" data-aktion="weiter">${letzte ? "Ja, ich helfe!" : "Weiter ▶"}</button>
    </div>`);
  sprich(t.text, t.wer);
  el.addEventListener("click", (e) => {
    const a = e.target.closest("[data-aktion]")?.dataset.aktion;
    if (a === "vorlesen") sprich(t.text, t.wer);
    if (a === "ueberspringen") karte();
    if (a === "weiter") {
      if (letzte) {
        daten.geschichteGesehen = true;
        speicher.speichere(daten);
        karte();
      } else geschichte(index + 1);
    }
  });
}

// ---------- Karte ----------
function karte() {
  const stationenHtml = STATIONEN.map((s, si) => {
    const offen = stationOffen(si);
    const fertig = stationFertig(s);
    const zustand = fertig ? "fertig" : offen ? "offen" : "zu";
    return `
      <button class="station ${zustand}" data-station="${si}" ${offen ? "" : "disabled"}>
        <span class="station-icon">${offen ? stationIcon(s) : "🔒"}</span>
        <span class="station-text">
          <span class="station-name">${s.name}</span>
          <span class="station-sterne">⭐ ${stationSterne(s)} / ${s.aufgaben.length * 3}</span>
          ${s.wolf ? `<span class="station-wolf">🐺 ${s.wolf}</span>` : ""}
        </span>
      </button>`;
  }).join("");
  const kommendeHtml = KOMMENDE.map((k) => `
      <div class="station zu bald">
        <span class="station-icon">🔒</span>
        <span class="station-text">
          <span class="station-name">${k.name}</span>
          <span class="station-sterne">kommt bald</span>
          ${k.wolf ? `<span class="station-wolf">🐺 ${k.wolf}</span>` : ""}
        </span>
      </div>`).join("");

  const el = neuerBildschirm("karte", `
    <header class="kopf">
      <button class="rund" data-aktion="geschichte" aria-label="Geschichte">📖</button>
      <div class="sterne-zaehler">⭐ ${gesamtSterne()} <small>/ ${maxSterne()}</small></div>
      <button class="rund" data-aktion="einstellungen" aria-label="Einstellungen">⚙️</button>
    </header>
    <div class="pfad">
      <div class="ort">🏡 <span>Start</span></div>
      ${stationenHtml}
      ${kommendeHtml}
      <div class="ort wolfsbau">🏰 <span>Wolfsbau</span><small>Ober-Wolf Grimmzahn bewacht Hoppel 🐰</small></div>
    </div>`);

  el.addEventListener("click", (e) => {
    const st = e.target.closest("[data-station]");
    if (st) return stationWaehlen(Number(st.dataset.station));
    const a = e.target.closest("[data-aktion]")?.dataset.aktion;
    if (a === "geschichte") geschichte(0);
    if (a === "einstellungen") einstellungen();
  });

  // Zur aktuellen Station scrollen
  const aktuell = el.querySelector(".station.offen") || el.querySelector(".station.fertig:last-of-type");
  aktuell?.scrollIntoView({ block: "center" });
}

function stationWaehlen(si) {
  const s = STATIONEN[si];
  const knoepfe = s.aufgaben.map((a, i) => {
    const offen = aufgabeOffen(s, i);
    return `<button class="aufgabe-knopf ${offen ? "" : "zu"}" data-aufgabe="${i}" ${offen ? "" : "disabled"}>
      <span class="nr">${offen ? i + 1 : "🔒"}</span>
      <span class="aufgabe-titel">${a.titel}</span>
      <span class="aufgabe-sterne">${sternReihe(sterneVon(s, i))}</span>
    </button>`;
  }).join("");
  const o = zeigeOverlay(`
    <div class="box-kopf"><span class="station-icon">${stationIcon(s)}</span><h2>${s.name}</h2></div>
    <div class="aufgaben-liste">${knoepfe}</div>
    <button class="knopf leise" data-aktion="schliessen">Zurück zur Karte</button>`, "station-box");
  o.addEventListener("click", (e) => {
    const k = e.target.closest("[data-aufgabe]");
    if (k) return spiele(si, Number(k.dataset.aufgabe));
    if (e.target.closest('[data-aktion="schliessen"]') || e.target === o) o.remove();
  });
}

// ---------- Spielen ----------
function spiele(si, ai, neustart = false) {
  const s = STATIONEN[si];
  if (aufraeumen) aufraeumen(neustart);
  if (!neustart) stoppe();
  aufraeumen = zeigeAufgabe(app, {
    neustart,
    aufgabe: s.aufgaben[ai],
    station: s,
    nummer: ai + 1,
    anzahl: s.aufgaben.length,
    beiZurueck: () => karte(),
    beiNeustart: () => spiele(si, ai, true),
    beiFertig: (sterne, info) => ergebnis(si, ai, sterne, info),
  });
}

const LOB = {
  3: ["Super!", "Spitze!", "Klasse!", "Wunderbar!"],
  2: ["Toll gemacht!", "Gut gemacht!"],
  1: ["Geschafft!"],
};

function ergebnis(si, ai, sterne, info) {
  const s = STATIONEN[si];
  const a = s.aufgaben[ai];
  const vorher = sterneVon(s, ai);
  daten.sterne[schluessel(s, ai)] = Math.max(vorher, sterne);
  speicher.speichere(daten);

  const lob = LOB[sterne][Math.floor(Math.random() * LOB[sterne].length)];
  let detail = "";
  if (sterne < 3 && info.optimal) detail = `Du hast ${info.zuege} Züge gebraucht. Schaffst du es auch mit ${info.optimal}?`;
  else if (sterne < 3) detail = "Schaffst du es auch ohne Fehler?";
  else if (info.optimal) detail = "Mit so wenigen Zügen wie möglich!";
  else detail = "Alles richtig!";

  const letzte = ai === s.aufgaben.length - 1;
  const o = zeigeOverlay(`
    <div class="ergebnis-sterne">${[1, 2, 3].map((n) => `<span class="${n <= sterne ? "voll" : "leer"}" style="--n:${n}">⭐</span>`).join("")}</div>
    <h2>${lob}</h2>
    <p>${detail}</p>
    ${a.lob ? sprechZeile(a.lob) : ""}
    <div class="knoepfe">
      <button class="knopf leise" data-aktion="nochmal">↺ Nochmal</button>
      <button class="knopf" data-aktion="weiter">Weiter ▶</button>
    </div>`, "ergebnis");
  klang(sterne === 3 ? "sieg" : "gut");
  // Vorgelesen werden nur feste Sätze (ohne Zahlen), damit es dafür Aufnahmen geben kann
  const gesprochen = sterne < 3 && info.optimal ? "Schaffst du es auch mit weniger Zügen?" : detail;
  sprich(lob, "eichhoernchen");
  sprich(gesprochen, "eichhoernchen", true);
  if (a.lob) sprich(a.lob.text, a.lob.wer, true);

  o.addEventListener("click", (e) => {
    const akt = e.target.closest("[data-aktion]")?.dataset.aktion;
    if (akt === "nochmal") spiele(si, ai);
    if (akt === "weiter") {
      if (!letzte) spiele(si, ai + 1);
      else if (vorher === 0) stationGeschafft(si);
      else karte();
    }
  });
}

function stationGeschafft(si) {
  const s = STATIONEN[si];
  const el = neuerBildschirm("geschafft", `
    <div class="geschafft-bild">🎉</div>
    <h1>${s.name}: geschafft!</h1>
    <div class="zeilen">${s.abschluss.map(sprechZeile).join("")}</div>
    <button class="knopf gross" data-aktion="karte">Zur Karte 🗺️</button>`);
  klang("sieg");
  liesVor(s.abschluss);
  el.querySelector('[data-aktion="karte"]').addEventListener("click", karte);
}

// ---------- Einstellungen ----------
function einstellungen() {
  const o = zeigeOverlay(`
    <h2>Einstellungen</h2>
    <label class="schalter"><input type="checkbox" data-einst="vorlesen" ${daten.vorlesen ? "checked" : ""}> <span>Vorlesen</span></label>
    <label class="schalter"><input type="checkbox" data-einst="toene" ${daten.toene ? "checked" : ""}> <span>Töne</span></label>
    <button class="knopf leise" data-aktion="tontest">🔊 Ton testen</button>
    <pre class="ton-info" hidden></pre>
    <p class="klein">Tipp: In Safari über <b>Teilen → Zum Home-Bildschirm</b> wird das Spiel zur App und läuft auch ohne Internet.</p>
    <button class="knopf leise gefahr" data-aktion="loeschen">Fortschritt löschen</button>
    <button class="knopf" data-aktion="schliessen">Fertig</button>
    <p class="version">Version ${VERSION}</p>`, "einstellungen");
  o.addEventListener("change", (e) => {
    const k = e.target.dataset.einst;
    if (!k) return;
    daten[k] = e.target.checked;
    speicher.speichere(daten);
    setzeVorlesen(daten.vorlesen);
    setzeToene(daten.toene);
  });
  o.addEventListener("click", (e) => {
    const k = e.target.closest("[data-aktion]");
    const a = k?.dataset.aktion;
    if (a === "schliessen" || e.target === o) {
      o.remove();
      karte();
    }
    if (a === "tontest") {
      klangEntsperren();
      entsperren();
      klang("gut");
      sprich("Hallo, ich bin Ole, die Eule. Die Wölfe lieben Schach. Sie lassen Hoppel nur frei, wenn wir sie beim Schach besiegen.", "eule");
      sprich("Und so klingt die Stimme deines Geräts.", "erzaehler", true);
      const info = o.querySelector(".ton-info");
      const zeige = () => {
        const ctx = audioKontext();
        const st = stimmenInfo();
        info.hidden = false;
        info.textContent = [
          `Audio: ${ctx ? ctx.state : "nicht gestartet"}`,
          `Audio-Sitzung: ${navigator.audioSession ? navigator.audioSession.type : "–"}`,
          `Gerätestimme: ${st.kann ? `${st.deutsch} deutsche Stimme(n), gewählt: ${st.gewaehlt}` : "nicht verfügbar"}`,
          `Version: ${VERSION}`,
          ...(tonProtokoll().length ? ["", "Meldungen:", ...tonProtokoll()] : ["", "Keine Fehlermeldungen."]),
        ].join("\n");
      };
      zeige();
      setTimeout(zeige, 2500);
      setTimeout(zeige, 9000);
    }
    if (a === "loeschen") {
      if (k.dataset.sicher) {
        daten = speicher.loesche();
        umrechnen();
        o.remove();
        startBildschirm();
      } else {
        k.dataset.sicher = "1";
        k.textContent = "Wirklich alles löschen? Nochmal tippen";
      }
    }
  });
}

beiAudioZustand((z) => notiere(`Audio-Zustand: ${z}`));

// Jedes Antippen weckt den Ton wieder auf (iOS hält ihn z. B. nach dem Wechsel in eine andere App an)
document.addEventListener("pointerdown", klangEntsperren, { capture: true, passive: true });

// ---------- Offline-Modus ----------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((reg) => {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
    }).catch((fehler) => console.warn("Offline-Modus nicht verfügbar:", fehler));
  });
}

startBildschirm();
