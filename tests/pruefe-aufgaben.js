// Prüft alle Aufgaben: lösbar? Felder gültig? Nichts doppelt belegt?
// Aufruf: node tests/pruefe-aufgaben.js
import { STATIONEN } from "../js/stationen.js";
import { besteZugzahl, hindernisse, istDunkel, aufBahn } from "../js/regeln.js";

const FELD = /^[a-h][1-8]$/;
let fehler = 0;
const melde = (s, i, a, text) => { fehler++; console.log(`✗ ${s.id} ${i + 1} „${a.titel}“: ${text}`); };

for (const s of STATIONEN) {
  s.aufgaben.forEach((a, i) => {
    const alle = [
      ...(a.sterne || []), ...(a.ziele || []), ...(a.baeume || []), ...(a.steine || []),
      ...(a.woelfe || []).flatMap((w) => w.weg || [w.feld]),
      a.eichhoernchen, a.eule, a.figur?.feld,
    ].filter(Boolean);
    for (const f of alle) if (!FELD.test(f)) melde(s, i, a, `ungültiges Feld ${f}`);

    if (a.art === "antippen") {
      if (!a.ziele?.length) melde(s, i, a, "keine Ziele");
      if (a.figur?.typ === "laeufer") {
        // Ziele = Sterne, die der Läufer nie erreichen kann
        const farbe = istDunkel(a.figur.feld);
        const erwartet = a.sterne.filter((f) => istDunkel(f) !== farbe).sort().join();
        if (erwartet !== [...a.ziele].sort().join()) melde(s, i, a, `Ziele passen nicht: erwartet ${erwartet}`);
      }
      console.log(`✓ ${s.id} ${i + 1} „${a.titel}“: ${a.ziele.length} Felder antippen`);
      return;
    }

    // Sammeln: nichts doppelt belegt
    const belegt = [a.figur.feld, ...(a.sterne || []), ...(a.baeume || []), ...(a.steine || []), ...(a.woelfe || []).flatMap((w) => w.weg || [w.feld])];
    const doppelt = belegt.filter((f, k) => belegt.indexOf(f) !== k);
    if (doppelt.length) melde(s, i, a, `doppelt belegt: ${doppelt}`);
    for (const w of a.woelfe || []) if (w.weg) for (let k = 1; k < w.weg.length; k++)
      if (!aufBahn("dame", w.weg[k - 1], w.weg[k]) || Math.max(...[0,1].map(j => Math.abs(w.weg[k].charCodeAt(j) - w.weg[k-1].charCodeAt(j)))) !== 1)
        melde(s, i, a, `Wolfsweg springt: ${w.weg[k - 1]}→${w.weg[k]}`);

    const optimal = besteZugzahl(a);
    if (optimal == null) melde(s, i, a, "NICHT LÖSBAR");
    else console.log(`✓ ${s.id} ${i + 1} „${a.titel}“: lösbar in ${optimal} Zügen`);
  });
}
console.log(fehler ? `\n${fehler} Problem(e) gefunden` : "\nAlle Aufgaben in Ordnung");
process.exit(fehler ? 1 : 0);
