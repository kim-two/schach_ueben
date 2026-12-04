// Spielregeln und Aufgaben-Logik – ohne Bildschirm, damit sie auch im Test (node) läuft.
//
// Felder heißen wie im echten Schach: Buchstabe (Linie a–h) + Zahl (Reihe 1–8), z. B. "e4".
// Intern: x = 0..7 (a..h), y = 0..7 (Reihe 1..8). a1 ist ein dunkles Feld.

import { angegriffen } from "./schach.js";

export const LINIEN = "abcdefgh";

export const xy = (f) => [f.charCodeAt(0) - 97, Number(f[1]) - 1];
export const feld = (x, y) => LINIEN[x] + (y + 1);
export const imBrett = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
export const istDunkel = (f) => {
  const [x, y] = xy(f);
  return (x + y) % 2 === 0;
};

/** Alle Felder einer Reihe, z. B. reihe(3) → a3 … h3 */
export const reihe = (n) => [...LINIEN].map((l) => l + n);
/** Alle Felder einer Linie, z. B. linie("d") → d1 … d8 */
export const linie = (l) => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => l + n);
/** Felder zwischen zwei Feldern auf einer Diagonale (ohne Start und Ende) */
export function diagonaleZwischen(von, bis) {
  const [x1, y1] = xy(von);
  const [x2, y2] = xy(bis);
  const dx = Math.sign(x2 - x1);
  const dy = Math.sign(y2 - y1);
  const felder = [];
  for (let x = x1 + dx, y = y1 + dy; x !== x2; x += dx, y += dy) felder.push(feld(x, y));
  return felder;
}

const GERADE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SCHRAEG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const SPRUENGE = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
export const RICHTUNGEN = {
  turm: GERADE,
  laeufer: SCHRAEG,
  dame: [...GERADE, ...SCHRAEG],
};

export const FIGUR_NAME = {
  koenig: { der: "der König", den: "den König", Der: "Der König" },
  springer: { der: "der Springer", den: "den Springer", Der: "Der Springer" },
  bauer: { der: "der Bauer", den: "den Bauern", Der: "Der Bauer" },
  turm: { der: "der Turm", den: "den Turm", Der: "Der Turm" },
  laeufer: { der: "der Läufer", den: "den Läufer", Der: "Der Läufer" },
  dame: { der: "die Dame", den: "die Dame", Der: "Die Dame" },
};

/**
 * Wohin darf eine gleitende Figur (Turm, Läufer, Dame) ziehen?
 * hindernisse: Felder, die man weder betreten noch überspringen kann (Bäume, Steine, Wald)
 * gegner: Felder mit Wölfen – man kann sie schlagen, aber nicht überspringen
 */
export function zugziele(typ, von, hindernisse, gegner) {
  const ziele = [];
  const schlaege = [];
  if (typ === "bauer") {
    // Geradeaus ziehen (vom Start auch zwei Felder), schräg nach vorn schlagen
    const [x, y] = xy(von);
    const frei = (f) => !hindernisse.has(f) && !gegner.has(f);
    if (imBrett(x, y + 1) && frei(feld(x, y + 1))) {
      ziele.push(feld(x, y + 1));
      if (y === 1 && frei(feld(x, y + 2))) ziele.push(feld(x, y + 2));
    }
    for (const dx of [-1, 1]) if (imBrett(x + dx, y + 1) && gegner.has(feld(x + dx, y + 1))) schlaege.push(feld(x + dx, y + 1));
    return { ziele, schlaege };
  }
  if (typ === "koenig" || typ === "springer") {
    const [x, y] = xy(von);
    for (const [dx, dy] of typ === "springer" ? SPRUENGE : RICHTUNGEN.dame) {
      if (!imBrett(x + dx, y + dy)) continue;
      const f = feld(x + dx, y + dy);
      if (hindernisse.has(f)) continue;
      (gegner.has(f) ? schlaege : ziele).push(f);
    }
    return { ziele, schlaege };
  }
  for (const [dx, dy] of RICHTUNGEN[typ]) {
    let [x, y] = xy(von);
    for (;;) {
      x += dx;
      y += dy;
      if (!imBrett(x, y)) break;
      const f = feld(x, y);
      if (hindernisse.has(f)) break;
      if (gegner.has(f)) {
        schlaege.push(f);
        break;
      }
      ziele.push(f);
    }
  }
  return { ziele, schlaege };
}

/** Liegt das Feld auf einer Bahn der Figur (ohne Rücksicht auf Hindernisse)? */
export function aufBahn(typ, von, ziel) {
  const [x1, y1] = xy(von);
  const [x2, y2] = xy(ziel);
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return false;
  if (typ === "koenig") return Math.max(Math.abs(dx), Math.abs(dy)) === 1;
  if (typ === "springer") return Math.abs(dx * dy) === 2;
  if (typ === "bauer") return dx === 0 && (dy === 1 || (dy === 2 && y1 === 1));
  const gerade = dx === 0 || dy === 0;
  const schraeg = Math.abs(dx) === Math.abs(dy);
  if (typ === "turm") return gerade;
  if (typ === "laeufer") return schraeg;
  return gerade || schraeg;
}

// ---------- Sammel-Aufgaben (Figur zieht, sammelt Sterne, fängt Wölfe) ----------
// Zusätzlich möglich:
//  gegner: "Td8 Lf6" – schwarze Wolfsfiguren, die stehen bleiben. Sie versperren den Weg, und der König
//          darf nicht auf Felder, die sie angreifen. Man kann sie schlagen (der König nur, wenn sie ungeschützt sind).
//  Wolf mit figur: "K" – ein Wolfskönig (z. B. Grummel): läuft seinen Weg (rundweg: immer im Kreis),
//          kann nicht gefangen werden, und die Könige dürfen nie direkt nebeneinander stehen.
//  Wolf mit sammelt: true – Wettrennen: Der Wolf läuft seinen Weg und frisst jeden Stern, auf den er tritt
//          (dann ist die Aufgabe verloren). Er kann nicht gefangen werden und versperrt den Weg.
//          Am Ende seines Wegs bleibt er stehen (kein Wald).
//  Wolf mit unfangbar: true – kann nicht gefangen werden (z. B. Trampel, der nur das Ziel erreichen will);
//          zielBild: Bild für das Ende seines Wegs (sonst Wald 🌲).

export function hindernisse(aufgabe) {
  const h = new Set([...(aufgabe.baeume || []), ...(aufgabe.steine || [])]);
  for (const w of aufgabe.woelfe || []) if (w.weg && !w.rundweg && !w.sammelt) h.add(w.weg[w.weg.length - 1]); // Wald am Ende des Wolfswegs
  return h;
}

const gegnerListe = (aufgabe) =>
  (aufgabe.gegner || "").split(/\s+/).filter(Boolean).map((t) => ({ feld: t.slice(1), stein: "s" + t[0] }));

export function startZustand(aufgabe) {
  return {
    typ: aufgabe.figur.typ,
    pos: aufgabe.figur.feld,
    sterne: [...(aufgabe.sterne || [])],
    woelfe: (aufgabe.woelfe || []).map((w) => ({
      feld: w.weg ? w.weg[0] : w.feld,
      i: 0,
      gefangen: false,
      unfangbar: w.figur === "K" || !!w.sammelt || !!w.unfangbar,
    })),
    gegner: gegnerListe(aufgabe).map((g) => ({ ...g, gefangen: false })),
    zuege: 0,
    entwischt: false,
  };
}

const fangbareWoelfe = (z) => z.woelfe.filter((w) => !w.gefangen && !w.unfangbar).map((w) => w.feld);
const aktiveGegner = (z) => z.gegner.filter((g) => !g.gefangen);

/** Ist das Feld für den König sicher (kein Wolf greift es an)? */
function sicherFuerKoenig(aufgabe, z, ziel) {
  const brett = {};
  for (const f of hindernisse(aufgabe)) brett[f] = "xX";
  for (const f of fangbareWoelfe(z)) brett[f] = "xX";
  for (const g of aktiveGegner(z)) if (g.feld !== ziel) brett[g.feld] = g.stein;
  z.woelfe.forEach((w) => {
    if (w.unfangbar) brett[w.feld] = "sK";
  });
  return !angegriffen(brett, ziel, "s");
}

/** Felder, die die Wölfe angreifen (für die Anzeige beim König) */
export function gefahrFelder(aufgabe, z) {
  if (z.typ !== "koenig") return [];
  const alle = [];
  for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
    const f = feld(x, y);
    if (f !== z.pos && !hindernisse(aufgabe).has(f) && !sicherFuerKoenig(aufgabe, z, f)) alle.push(f);
  }
  return alle;
}

export function moeglicheZuege(aufgabe, z) {
  const sperren = hindernisse(aufgabe);
  z.woelfe.forEach((w) => w.unfangbar && sperren.add(w.feld));
  const schlagbar = new Set([...fangbareWoelfe(z), ...aktiveGegner(z).map((g) => g.feld)]);
  let { ziele, schlaege } = zugziele(z.typ, z.pos, sperren, schlagbar);
  if (z.typ === "koenig") {
    ziele = ziele.filter((f) => sicherFuerKoenig(aufgabe, z, f));
    schlaege = schlaege.filter((f) => sicherFuerKoenig(aufgabe, z, f));
  }
  return { ziele, schlaege };
}

export const geschafft = (z) => z.sterne.length === 0 && z.woelfe.every((w) => w.gefangen || w.unfangbar);

const nebeneinander = (a, b) => {
  const [x1, y1] = xy(a);
  const [x2, y2] = xy(b);
  return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2)) <= 1;
};

/**
 * Führt einen Zug aus. Danach machen laufende Wölfe ihren Schritt.
 * Gibt den neuen Zustand und eine Liste von Ereignissen (für Animationen) zurück.
 */
export function ziehe(aufgabe, z, ziel) {
  const n = {
    typ: z.typ,
    pos: ziel,
    sterne: z.sterne.filter((f) => f !== ziel),
    woelfe: z.woelfe.map((w) => ({ ...w })),
    gegner: z.gegner.map((g) => ({ ...g })),
    zuege: z.zuege + 1,
    entwischt: false,
    gefressen: false,
  };
  const ereignisse = [{ art: "zug", von: z.pos, nach: ziel }];
  if (n.sterne.length < z.sterne.length) ereignisse.push({ art: "stern", feld: ziel });
  if (n.typ === "bauer" && ziel[1] === "8") {
    n.typ = "dame";
    ereignisse.push({ art: "umwandlung", feld: ziel });
  }

  n.woelfe.forEach((w, wi) => {
    if (!w.gefangen && !w.unfangbar && w.feld === ziel) {
      w.gefangen = true;
      ereignisse.push({ art: "gefangen", wi, feld: ziel });
    }
  });
  n.gegner.forEach((g, gi) => {
    if (!g.gefangen && g.feld === ziel) {
      g.gefangen = true;
      ereignisse.push({ art: "gegner-geschlagen", gi, feld: ziel });
    }
  });

  if (!geschafft(n)) {
    n.woelfe.forEach((w, wi) => {
      const def = aufgabe.woelfe[wi];
      if (w.gefangen || !def.weg) return;
      const takt = def.takt || 1;
      if (n.zuege % takt !== 0) {
        ereignisse.push({ art: "schlaeft", wi });
        return;
      }
      const ni = def.rundweg ? (w.i + 1) % def.weg.length : w.i + 1;
      const naechstes = def.weg[ni];
      if (!naechstes) return;
      const besetzt =
        naechstes === n.pos ||
        n.woelfe.some((o) => o !== w && !o.gefangen && o.feld === naechstes) ||
        (def.figur === "K" && n.typ === "koenig" && nebeneinander(naechstes, n.pos));
      if (besetzt) {
        ereignisse.push({ art: "wartet", wi });
        return;
      }
      const von = w.feld;
      w.i = ni;
      w.feld = naechstes;
      ereignisse.push({ art: "wolfzug", wi, von, nach: naechstes });
      if (def.sammelt && n.sterne.includes(naechstes)) {
        n.sterne = n.sterne.filter((f) => f !== naechstes);
        n.gefressen = true;
        ereignisse.push({ art: "gefressen", wi, feld: naechstes });
      }
      if (!def.rundweg && !def.sammelt && w.i === def.weg.length - 1) {
        n.entwischt = true;
        ereignisse.push({ art: "entwischt", wi });
      }
    });
  }
  return { zustand: n, ereignisse };
}

function schluessel(aufgabe, z) {
  const takte = (aufgabe.woelfe || []).reduce((p, w) => p * (w.takt || 1), 1);
  return [
    z.typ + z.pos,
    [...z.sterne].sort().join(","),
    z.woelfe.map((w) => (w.gefangen ? "x" : w.feld + w.i)).join(","),
    z.gegner.map((g) => (g.gefangen ? "x" : "o")).join(""),
    z.zuege % takte,
  ].join("|");
}

/** Kleinste Zahl an Zügen, mit der die Aufgabe lösbar ist (Breitensuche), oder null. */
export function besteZugzahl(aufgabe, maxTiefe = 16) {
  let front = [startZustand(aufgabe)];
  const gesehen = new Set([schluessel(aufgabe, front[0])]);
  for (let tiefe = 1; tiefe <= maxTiefe && front.length; tiefe++) {
    const naechste = [];
    for (const z of front) {
      const { ziele, schlaege } = moeglicheZuege(aufgabe, z);
      for (const f of [...ziele, ...schlaege]) {
        const { zustand } = ziehe(aufgabe, z, f);
        if (zustand.entwischt || zustand.gefressen) continue;
        if (geschafft(zustand)) return tiefe;
        const k = schluessel(aufgabe, zustand);
        if (!gesehen.has(k)) {
          gesehen.add(k);
          naechste.push(zustand);
        }
      }
    }
    front = naechste;
  }
  return null;
}

/** Sterne für eine Sammel-Aufgabe: 3 bei bester Zugzahl, 2 bei bis zu 2 Zügen mehr, sonst 1. */
export function sterneFuerZuege(zuege, optimal) {
  if (optimal == null || zuege <= optimal) return 3;
  return zuege <= optimal + 2 ? 2 : 1;
}

/** Sterne für eine Antipp-Aufgabe: 3 ohne Fehler, 2 bei 1–2 Fehlern, sonst 1. */
export function sterneFuerFehler(fehler) {
  if (fehler === 0) return 3;
  return fehler <= 2 ? 2 : 1;
}
