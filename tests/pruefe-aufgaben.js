// Prüft alle Aufgaben: lösbar? Felder gültig? Nichts doppelt belegt?
// Aufruf: node tests/pruefe-aufgaben.js
import { STATIONEN } from "../js/stationen.js";
import { besteZugzahl, hindernisse, istDunkel, aufBahn } from "../js/regeln.js";
import {
  taktikStart, zielwert, zuege, ziehe, zugErfuellt, erreicht, wolfsAntwort, loesungen, zugText, imSchach, koenigFeld,
  bewerte, material,
} from "../js/schach.js";

const slug = (t) => t.toLowerCase().replace(/[^a-zäöüß0-9]+/g, "-");

const FELD = /^[a-h][1-8]$/;
let fehler = 0;
const melde = (s, i, a, text) => { fehler++; console.log(`✗ ${s.id} ${i + 1} „${a.titel}“: ${text}`); };

/** Prüft eine Eröffnungsfolge über alle erlaubten Verzweigungen. Gibt Fehlertexte und die Zahl der Wege zurück. */
function pruefeFolge(a) {
  const fehler = [];
  let wege = 0;
  const schritte = a.ziel.schritte;
  (function weiter(pos, k, pfad) {
    if (k >= schritte.length) { wege++; return; }
    const st = schritte[k];
    const moeglich = st.richtig.map((t) => zuege(pos).find((z) => zugText(z) === t)).filter(Boolean);
    if (!moeglich.length) { fehler.push(`nach ${pfad.join(" ") || "Start"}: kein richtiger Zug ist erlaubt`); return; }
    for (const z of moeglich) {
      let p2 = ziehe(pos, z);
      const t = zugText(z);
      // Ein als richtig markierter Zug darf nichts einstellen (auch kein Grundreihenmatt zulassen)
      const verlust = bewerte(p2, 3) - material(pos.brett);
      if (verlust < 0) fehler.push(`nach ${[...pfad, t].join(" ")}: richtiger Zug verliert Material (${verlust})`);
      if (k < schritte.length - 1) {
        const wunsch = st.antwort?.[t] ?? st.antwort?.["*"];
        if (!wunsch) { fehler.push(`nach ${[...pfad, t].join(" ")}: keine Wolfsantwort`); continue; }
        const w = [].concat(wunsch).map((x) => zuege(p2).find((m) => zugText(m) === x)).find(Boolean);
        if (!w) { fehler.push(`nach ${[...pfad, t].join(" ")}: Wolfsantwort ${wunsch} nicht erlaubt`); continue; }
        p2 = ziehe(p2, w);
        weiter(p2, k + 1, [...pfad, t, zugText(w)]);
      } else {
        const wunsch = st.antwort?.[t] ?? st.antwort?.["*"];
        if (wunsch && ![].concat(wunsch).some((x) => zuege(p2).find((m) => zugText(m) === x)))
          fehler.push(`nach ${[...pfad, t].join(" ")}: Wolfsantwort ${wunsch} nicht erlaubt`);
        weiter(p2, k + 1, [...pfad, t]);
      }
    }
  })(taktikStart(a), 0, []);
  return { fehler, wege };
}

/** Spielt eine Taktik-Aufgabe wie im Spiel durch, ausgehend vom ersten Zug. */
function spieleDurch(a, erster) {
  let pos = taktikStart(a);
  const ziel = zielwert(a, pos);
  let rest = a.zuege || 1;
  let zug = erster;
  const weg = [];
  for (;;) {
    pos = ziehe(pos, zug);
    weg.push(zugText(zug));
    rest--;
    if (erreicht(pos, ziel, rest)) return { ok: true, weg };
    if (rest <= 0) return { ok: false, weg };
    const w = wolfsAntwort(pos, rest);
    if (!w) return { ok: false, weg: [...weg, "(Wolf kann nicht ziehen)"] };
    pos = ziehe(pos, w);
    weg.push("Wolf " + zugText(w));
    zug = zuege(pos).find((z) => zugErfuellt(pos, z, ziel, rest));
    if (!zug) return { ok: false, weg: [...weg, "(keine Fortsetzung)"] };
  }
}

for (const s of STATIONEN) {
  const ids = s.aufgaben.map((a) => slug(a.titel));
  ids.forEach((id, k) => ids.indexOf(id) !== k && melde(s, k, s.aufgaben[k], "Titel doppelt in dieser Station"));
  s.aufgaben.forEach((a, i) => {
    const alle = [
      ...(a.sterne || []), ...(a.ziele || []), ...(a.baeume || []), ...(a.steine || []),
      ...(a.woelfe || []).flatMap((w) => w.weg || [w.feld]),
      a.eichhoernchen, a.eule, a.figur?.feld,
    ].filter(Boolean);
    for (const f of alle) if (!FELD.test(f)) melde(s, i, a, `ungültiges Feld ${f}`);

    if (a.art === "taktik" && a.ziel.art === "folge") {
      const { fehler: f, wege } = pruefeFolge(a);
      f.forEach((t) => melde(s, i, a, t));
      if (!f.length) console.log(`✓ ${s.id} ${i + 1} „${a.titel}“: Eröffnungsfolge mit ${a.ziel.schritte.length} Schritt(en), ${wege} richtige(r) Weg(e)`);
      return;
    }
    if (a.art === "taktik") {
      const start = taktikStart(a);
      if (imSchach(start, "s")) melde(s, i, a, "Wolfskönig steht schon zu Beginn im Schach");
      if (!zuege(start).length) melde(s, i, a, "Weiß hat keinen Zug");
      const l = loesungen(a);
      if (!l.length) { melde(s, i, a, "KEINE LÖSUNG"); return; }
      for (const z of l) {
        const r = spieleDurch(a, z);
        if (!r.ok) melde(s, i, a, `Lösung ${zugText(z)} endet nicht erfolgreich: ${r.weg.join(" ")}`);
      }
      const bsp = spieleDurch(a, l[0]);
      console.log(`✓ ${s.id} ${i + 1} „${a.titel}“: ${l.length} richtige(r) Zug/Züge (${l.map(zugText).join(", ")}), z. B. ${bsp.weg.join(" → ")}`);
      return;
    }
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
    const gegnerFelder = (a.gegner || "").split(/\s+/).filter(Boolean).map((t) => t.slice(1));
    const belegt = [a.figur.feld, ...(a.sterne || []), ...(a.baeume || []), ...(a.steine || []), ...gegnerFelder,
      ...(a.woelfe || []).flatMap((w) => (w.rundweg || w.sammelt ? [w.weg[0]] : w.weg || [w.feld]))];
    for (const w of a.woelfe || []) if (w.rundweg) for (const f of w.weg)
      if ([...(a.sterne || []), ...(a.baeume || []), ...(a.steine || []), a.figur.feld].includes(f)) melde(s, i, a, `Rundweg über belegtes Feld ${f}`);
    const doppelt = belegt.filter((f, k) => belegt.indexOf(f) !== k);
    if (doppelt.length) melde(s, i, a, `doppelt belegt: ${doppelt}`);
    for (const w of a.woelfe || []) if (w.weg) for (let k = 1; k < w.weg.length; k++) {
      const d = [0, 1].map((j) => Math.abs(w.weg[k].charCodeAt(j) - w.weg[k - 1].charCodeAt(j)));
      const ok = w.figur === "S" ? d[0] * d[1] === 2 : Math.max(...d) === 1;
      if (!ok) melde(s, i, a, `Wolfsweg springt: ${w.weg[k - 1]}→${w.weg[k]}`);
    }

    const optimal = besteZugzahl(a);
    if (optimal == null) melde(s, i, a, "NICHT LÖSBAR");
    else console.log(`✓ ${s.id} ${i + 1} „${a.titel}“: lösbar in ${optimal} Zügen`);
  });
}
console.log(fehler ? `\n${fehler} Problem(e) gefunden` : "\nAlle Aufgaben in Ordnung");
process.exit(fehler ? 1 : 0);
