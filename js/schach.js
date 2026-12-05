// Kleine Schach-Engine für Taktik-Aufgaben – ohne Bildschirm, damit sie auch im Test (node) läuft.
//
// Stellung: { brett: { e1: "wK", d8: "sD", … }, am: "w" | "s" }
//   Farbe: w = weiß (das Kind), s = schwarz (die Wölfe)
//   Figuren: K König, D Dame, T Turm, L Läufer, S Springer, B Bauer, X = Hindernis (Baum/Stein)
// Schreibweise in den Aufgaben: stellung("Ke1 Dd1", "Ke8 Ta8") – Buchstabe + Feld.
//
// Bewertung immer aus Sicht von Weiß: Materialsumme Weiß minus Schwarz, Matt = ±MATT.

const LINIEN = "abcdefgh";
const xy = (f) => [f.charCodeAt(0) - 97, Number(f[1]) - 1];
const feld = (x, y) => LINIEN[x] + (y + 1);
const imBrett = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;

export const WERT = { K: 0, D: 9, T: 5, L: 3, S: 3, B: 1, X: 0 };
export const TYP = { K: "koenig", D: "dame", T: "turm", L: "laeufer", S: "springer", B: "bauer" };
export const FIGUR_WORT = {
  K: { der: "der König", den: "den König", dein: "deinen König" },
  D: { der: "die Dame", den: "die Dame", dein: "deine Dame" },
  T: { der: "der Turm", den: "den Turm", dein: "deinen Turm" },
  L: { der: "der Läufer", den: "den Läufer", dein: "deinen Läufer" },
  S: { der: "der Springer", den: "den Springer", dein: "deinen Springer" },
  B: { der: "der Bauer", den: "den Bauern", dein: "deinen Bauern" },
};
export const MATT = 1000;

const GERADE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SCHRAEG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const RINGS = [...GERADE, ...SCHRAEG];
const SPRUNG = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];

export const gegnerVon = (farbe) => (farbe === "w" ? "s" : "w");

/** "Ke1 Dd1" → { e1: "wK", d1: "wD" }. rechte: Rochaderechte wie "KQkq" (K/Q weiß kurz/lang, k/q schwarz). */
export function stellung(weiss = "", schwarz = "", am = "w", hindernisse = [], rechte = "") {
  const brett = {};
  for (const [farbe, text] of [["w", weiss], ["s", schwarz]])
    for (const t of text.split(/\s+/).filter(Boolean)) brett[t.slice(1)] = farbe + t[0];
  for (const f of hindernisse) brett[f] = "xX";
  return { brett, am, rechte };
}

export const GRUNDSTELLUNG = {
  weiss: "Ta1 Sb1 Lc1 Dd1 Ke1 Lf1 Sg1 Th1 Ba2 Bb2 Bc2 Bd2 Be2 Bf2 Bg2 Bh2",
  schwarz: "Ta8 Sb8 Lc8 Dd8 Ke8 Lf8 Sg8 Th8 Ba7 Bb7 Bc7 Bd7 Be7 Bf7 Bg7 Bh7",
};

/** Stellung nach einer Zugfolge ab der Grundstellung, z. B. ["e2e4", "e7e5"] */
export function nachZuegen(liste) {
  let pos = stellung(GRUNDSTELLUNG.weiss, GRUNDSTELLUNG.schwarz, "w", [], "KQkq");
  for (const t of liste) {
    const z = zuege(pos).find((m) => zugText(m) === t);
    if (!z) throw new Error(`Zug ${t} ist nicht erlaubt`);
    pos = ziehe(pos, z);
  }
  return pos;
}

/** Felder, die die Figur auf feld f angreift (Gleiter bis einschließlich zur ersten besetzten Stelle). */
export function angriffeVon(brett, f, stein) {
  const [x, y] = xy(f);
  const typ = stein[1];
  const felder = [];
  const schritt = (richtungen) => {
    for (const [dx, dy] of richtungen) if (imBrett(x + dx, y + dy)) felder.push(feld(x + dx, y + dy));
  };
  const gleite = (richtungen) => {
    for (const [dx, dy] of richtungen) {
      let nx = x + dx;
      let ny = y + dy;
      while (imBrett(nx, ny)) {
        const z = feld(nx, ny);
        felder.push(z);
        if (brett[z]) break;
        nx += dx;
        ny += dy;
      }
    }
  };
  if (typ === "K") schritt(RINGS);
  else if (typ === "S") schritt(SPRUNG);
  else if (typ === "T") gleite(GERADE);
  else if (typ === "L") gleite(SCHRAEG);
  else if (typ === "D") gleite(RINGS);
  else if (typ === "B") {
    const vor = stein[0] === "w" ? 1 : -1;
    for (const dx of [-1, 1]) if (imBrett(x + dx, y + vor)) felder.push(feld(x + dx, y + vor));
  }
  return felder;
}

/** Felder der Figuren von `farbe`, die Feld f angreifen. */
export function angreifer(brett, f, farbe) {
  const liste = [];
  for (const [g, s] of Object.entries(brett))
    if (s[0] === farbe && s[1] !== "X" && angriffeVon(brett, g, s).includes(f)) liste.push(g);
  return liste;
}
export const angegriffen = (brett, f, farbe) => angreifer(brett, f, farbe).length > 0;

/** Alle Felder, die `farbe` angreift. */
export function alleAngriffe(brett, farbe) {
  const s = new Set();
  for (const [g, st] of Object.entries(brett)) if (st[0] === farbe && st[1] !== "X") angriffeVon(brett, g, st).forEach((f) => s.add(f));
  return s;
}

export function koenigFeld(brett, farbe) {
  for (const [f, s] of Object.entries(brett)) if (s === farbe + "K") return f;
  return null;
}

export function imSchach(pos, farbe = pos.am) {
  const k = koenigFeld(pos.brett, farbe);
  return !!k && angegriffen(pos.brett, k, gegnerVon(farbe));
}

function pseudoZuege(pos) {
  const { brett, am } = pos;
  const liste = [];
  for (const [von, stein] of Object.entries(brett)) {
    if (stein[0] !== am || stein[1] === "X") continue;
    const add = (nach) => {
      const ziel = brett[nach];
      if (ziel && (ziel[0] === am || ziel[1] === "X")) return;
      const [, ny] = xy(nach);
      const umwandlung = stein[1] === "B" && (ny === 7 || ny === 0);
      liste.push({ von, nach, stein, geschlagen: ziel || null, umwandlung });
    };
    if (stein[1] === "K") rochaden(pos, von, liste);
    if (stein[1] === "B") {
      const [x, y] = xy(von);
      const vor = am === "w" ? 1 : -1;
      const start = am === "w" ? 1 : 6;
      if (imBrett(x, y + vor) && !brett[feld(x, y + vor)]) {
        add(feld(x, y + vor));
        if (y === start && !brett[feld(x, y + 2 * vor)]) add(feld(x, y + 2 * vor));
      }
      for (const dx of [-1, 1]) {
        if (!imBrett(x + dx, y + vor)) continue;
        const z = feld(x + dx, y + vor);
        if (brett[z] && brett[z][0] === gegnerVon(am) && brett[z][1] !== "X") add(z);
      }
    } else {
      for (const nach of angriffeVon(brett, von, stein)) add(nach);
    }
  }
  return liste;
}

/** Rochade: König zwei Felder Richtung Turm, Turm springt über ihn. Nur wenn beide noch nicht gezogen haben,
 *  nichts dazwischen steht und der König nicht im Schach steht oder über ein angegriffenes Feld zieht. */
function rochaden(pos, von, liste) {
  const r = pos.rechte || "";
  const am = pos.am;
  const reihe = am === "w" ? "1" : "8";
  if (von !== "e" + reihe) return;
  const feind = gegnerVon(am);
  const frei = (fs) => fs.every((f) => !pos.brett[f + reihe]);
  const sicher = (fs) => fs.every((f) => !angegriffen(pos.brett, f + reihe, feind));
  if (r.includes(am === "w" ? "K" : "k") && pos.brett["h" + reihe] === am + "T" && frei(["f", "g"]) && sicher(["e", "f", "g"]))
    liste.push({ von, nach: "g" + reihe, stein: am + "K", geschlagen: null, rochade: { von: "h" + reihe, nach: "f" + reihe } });
  if (r.includes(am === "w" ? "Q" : "q") && pos.brett["a" + reihe] === am + "T" && frei(["b", "c", "d"]) && sicher(["e", "d", "c"]))
    liste.push({ von, nach: "c" + reihe, stein: am + "K", geschlagen: null, rochade: { von: "a" + reihe, nach: "d" + reihe } });
}

export function ziehe(pos, zug) {
  const brett = { ...pos.brett };
  delete brett[zug.von];
  brett[zug.nach] = zug.umwandlung ? zug.stein[0] + "D" : zug.stein;
  if (zug.rochade) {
    delete brett[zug.rochade.von];
    brett[zug.rochade.nach] = zug.stein[0] + "T";
  }
  let rechte = pos.rechte || "";
  if (rechte) {
    const weg = { e1: "KQ", h1: "K", a1: "Q", e8: "kq", h8: "k", a8: "q" };
    for (const f of [zug.von, zug.nach]) for (const c of weg[f] || "") rechte = rechte.replace(c, "");
  }
  return { brett, am: gegnerVon(pos.am), rechte };
}

export const istPatt = (pos) => !zuege(pos).length && !imSchach(pos) && !!koenigFeld(pos.brett, pos.am);

/** Legale Züge der Seite am Zug (eigener König darf nicht im Schach stehen bleiben). */
export function zuege(pos) {
  return pseudoZuege(pos).filter((z) => z.geschlagen?.[1] !== "K" && !imSchach(ziehe(pos, z), pos.am));
}

/** Warum ist ein Zug der Figur auf `von` nach `nach` nicht erlaubt? (für Hinweise) */
export function grundFuerVerbot(pos, von, nach) {
  const p = pseudoZuege(pos).find((z) => z.von === von && z.nach === nach);
  if (!p) return "bewegung";
  if (pos.brett[von][1] === "K") return "koenig-gefahr";
  return imSchach(pos) ? "schach" : "fesselung";
}

export function material(brett) {
  let m = 0;
  for (const s of Object.values(brett)) m += (s[0] === "w" ? 1 : s[0] === "s" ? -1 : 0) * WERT[s[1]];
  return m;
}

/** Minimax mit Alpha-Beta. tiefe = Halbzüge. */
export function bewerte(pos, tiefe, alpha = -Infinity, beta = Infinity) {
  const liste = zuege(pos);
  if (!liste.length) {
    if (koenigFeld(pos.brett, pos.am)) {
      if (imSchach(pos)) return pos.am === "w" ? -MATT - tiefe : MATT + tiefe;
      return 0; // Patt
    }
    return material(pos.brett);
  }
  if (tiefe <= 0) return ruhe(pos, alpha, beta, liste, 0);
  if (pos.am === "w") {
    let best = -Infinity;
    for (const z of liste) {
      best = Math.max(best, bewerte(ziehe(pos, z), tiefe - 1, alpha, beta));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  }
  let best = Infinity;
  for (const z of liste) {
    best = Math.min(best, bewerte(ziehe(pos, z), tiefe - 1, alpha, beta));
    beta = Math.min(beta, best);
    if (alpha >= beta) break;
  }
  return best;
}

/** Ruhesuche: am Ende der Suche noch alle Schlagabfolgen zu Ende rechnen (sonst übersieht man Rückschläge). */
function ruhe(pos, alpha, beta, liste, tiefe) {
  const stand = material(pos.brett);
  if (tiefe > 6) return stand;
  const schlaege = (liste || zuege(pos)).filter((z) => z.geschlagen);
  if (pos.am === "w") {
    let best = stand;
    if (best >= beta) return best;
    alpha = Math.max(alpha, best);
    for (const z of schlaege) {
      best = Math.max(best, ruhe(ziehe(pos, z), alpha, beta, null, tiefe + 1));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  }
  let best = stand;
  if (best <= alpha) return best;
  beta = Math.min(beta, best);
  for (const z of schlaege) {
    best = Math.min(best, ruhe(ziehe(pos, z), alpha, beta, null, tiefe + 1));
    beta = Math.min(beta, best);
    if (alpha >= beta) break;
  }
  return best;
}

// ---------- Taktik-Aufgaben ----------
// ziel: { art: "matt" } | { art: "gewinn", mindestens: n } | { art: "sicher" }
// zuege: wie viele eigene Züge das Kind hat (1 oder 2)

export function taktikStart(aufgabe) {
  if (aufgabe.vorher) return nachZuegen(aufgabe.vorher);
  const s = aufgabe.stellung;
  return stellung(s.weiss, s.schwarz, "w", [...(aufgabe.baeume || []), ...(aufgabe.steine || [])], aufgabe.rochade || "");
}

export function zielwert(aufgabe, start) {
  const z = aufgabe.ziel;
  if (z.art === "folge") return null;
  if (z.art === "matt") return MATT;
  if (z.art === "gewinn") return material(start.brett) + z.mindestens;
  return material(start.brett); // sicher: nichts verlieren
}

/** Erfüllt dieser weiße Zug (bei noch `rest` eigenen Zügen inkl. diesem) das Ziel? */
export function zugErfuellt(pos, zug, ziel, rest) {
  const nach = ziehe(pos, zug);
  // Beim letzten eigenen Zug muss das Ziel sofort erreicht sein (nicht erst irgendwann später)
  if (rest <= 1) return erreicht(nach, ziel, 0);
  return bewerte(nach, 2 * rest - 1) >= ziel;
}

/**
 * Ist das Ziel nach diesem weißen Zug erreicht?
 * Matt: Der Wolfskönig ist matt. Sonst: Das Material ist schon gewonnen (bzw. nichts verloren)
 * und die Wölfe können es auch mit den besten Antworten nicht mehr zurückholen.
 * restDanach = eigene Züge, die das Kind danach noch hätte.
 */
export function erreicht(posNachZug, ziel, restDanach = 0) {
  if (ziel >= MATT) return bewerte(posNachZug, 1) >= MATT;
  return material(posNachZug.brett) >= ziel && bewerte(posNachZug, 2 * restDanach + 1) >= ziel;
}

/** Bester Antwortzug der Wölfe. rest = eigene Züge, die das Kind danach noch hat. */
export function wolfsAntwort(pos, rest) {
  const liste = zuege(pos);
  if (!liste.length) return null;
  const tiefe = Math.max(0, 2 * rest);
  // Umwandlungsfelder der weißen Bauern: Der Wolfskönig läuft bei gleichem Wert dorthin (er jagt den Bauern)
  const ziele = Object.entries(pos.brett).filter(([, st]) => st === "wB").map(([f]) => f[0] + "8");
  const abstand = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(Number(a[1]) - Number(b[1])));
  let best = null;
  for (const z of liste) {
    const nach = ziehe(pos, z);
    const wert = bewerte(nach, tiefe);
    // Bei gleichem Wert: lieber eine angegriffene Figur retten, dann lieber schlagen, dann dem Bauern nachlaufen
    const gerettet = angegriffen(pos.brett, z.von, "w") && !angegriffen(nach.brett, z.nach, "w") ? 1 : 0;
    const schlag = z.geschlagen ? WERT[z.geschlagen[1]] : 0;
    const k = koenigFeld(nach.brett, "s");
    const jagd = k && ziele.length ? Math.min(...ziele.map((f) => abstand(k, f))) : 0;
    const schluessel = [wert, -gerettet, -schlag, jagd];
    if (!best || vergleiche(schluessel, best.schluessel) < 0) best = { zug: z, schluessel };
  }
  return best.zug;
}
function vergleiche(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

/** Alle weißen Züge, die das Ziel erfüllen (für Tests und Hinweise). */
export function loesungen(aufgabe) {
  if (aufgabe.ziel.art === "folge") return aufgabe.ziel.schritte[0].richtig.map((t) => zuege(taktikStart(aufgabe)).find((z) => zugText(z) === t));
  const start = taktikStart(aufgabe);
  const ziel = zielwert(aufgabe, start);
  return zuege(start).filter(
    (z) => (!aufgabe.mitFigur || z.stein[1] === aufgabe.mitFigur) && zugErfuellt(start, z, ziel, aufgabe.zuege || 1)
  );
}

export const zugText = (z) => z.von + z.nach;
