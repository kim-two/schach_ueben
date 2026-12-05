// Prüft: Gibt es jeden Satz aus aufnahmen.js im Spiel, die Datei in audio/ und den Eintrag in sw.js?
// Aufruf: node tests/pruefe-aufnahmen.js
import { AUFNAHMEN } from "../js/aufnahmen.js";
import { STATIONEN, GESCHICHTE } from "../js/stationen.js";
import { FIGUR_NAME } from "../js/regeln.js";
import fs from "fs";

const wurzel = new URL("../", import.meta.url).pathname;
const lies = (f) => fs.readFileSync(wurzel + f, "utf8");

// Alle Sätze, die im Spiel vorkommen können
const alle = new Set(GESCHICHTE.map((t) => t.text));
for (const s of STATIONEN) {
  for (const a of s.aufgaben) {
    (a.texte || []).forEach((t) => alle.add(t.text));
    if (a.lob) alle.add(a.lob.text);
    if (a.hinweis) alle.add(a.hinweis);
    for (const w of a.woelfe || []) [w.gefangen, w.entwischt].forEach((t) => t && alle.add(t));
  }
  (s.abschluss || []).forEach((t) => alle.add(t.text));
}
// Feste Sätze aus dem Programmcode (in Anführungszeichen) und Vorlagen mit Figurennamen
const code = lies("js/spiel.js") + lies("js/main.js") + lies("js/sprueche.js");
for (const m of code.matchAll(/"([^"\n]{3,})"/g)) alle.add(m[1]);
for (const m of code.matchAll(/`([^`\n]*\$\{name\.(?:der|Der|den)\}[^`\n]*)`/g))
  for (const n of Object.values(FIGUR_NAME))
    alle.add(m[1].replace(/\$\{name\.(der|Der|den)\}/g, (_, k) => n[k]));

const sw = lies("sw.js");
let ok = 0;
for (const [t, f] of Object.entries(AUFNAHMEN)) {
  if (!alle.has(t)) console.log("TEXT FEHLT im Spiel:", t);
  else if (!fs.existsSync(wurzel + f)) console.log("DATEI FEHLT:", f);
  else if (!sw.includes(`"${f}"`)) console.log("NICHT in sw.js:", f);
  else ok++;
}
const n = Object.keys(AUFNAHMEN).length;
console.log(ok, "von", n, "Aufnahmen in Ordnung");
process.exit(ok === n ? 0 : 1);
