// Prüft: Gibt es jeden Satz aus aufnahmen.js im Spiel, die Datei in audio/ und den Eintrag in sw.js?
// Aufruf: node tests/pruefe-aufnahmen.js
import { AUFNAHMEN } from "../js/aufnahmen.js";
import { STATIONEN, GESCHICHTE } from "../js/stationen.js";
import fs from "fs";
const wurzel = new URL("../", import.meta.url).pathname;
const alle = new Set([...GESCHICHTE.map(t=>t.text), ...STATIONEN.flatMap(s=>[...s.aufgaben.flatMap(a=>[...(a.texte||[]).map(t=>t.text), a.lob?.text]), ...(s.abschluss||[]).map(t=>t.text)]),
  "Die grünen Felder zeigen dir, wohin der Turm fahren darf. Tippe eins davon an.", "Die grünen Felder zeigen dir, wohin der Läufer fahren darf. Tippe eins davon an."]);
const sw = fs.readFileSync(wurzel + "sw.js","utf8");
let ok=0; for (const [t,f] of Object.entries(AUFNAHMEN)) { if(!alle.has(t)) console.log("TEXT FEHLT im Spiel:", t); else if(!fs.existsSync(wurzel + f)) console.log("DATEI FEHLT:", f); else if(!sw.includes(`"${f}"`)) console.log("NICHT in sw.js:", f); else ok++; }
const n = Object.keys(AUFNAHMEN).length;
console.log(ok, "von", n, "Aufnahmen in Ordnung");
process.exit(ok === n ? 0 : 1);
