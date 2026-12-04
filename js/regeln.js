// Spielregeln und Aufgaben-Logik – ohne Bildschirm, damit sie auch im Test (node) läuft.
//
// Felder heißen wie im echten Schach: Buchstabe (Linie a–h) + Zahl (Reihe 1–8), z. B. "e4".
// Intern: x = 0..7 (a..h), y = 0..7 (Reihe 1..8). a1 ist ein dunkles Feld.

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
export const RICHTUNGEN = {
  turm: GERADE,
  laeufer: SCHRAEG,
  dame: [...GERADE, ...SCHRAEG],
};

export const FIGUR_NAME = {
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
  const gerade = dx === 0 || dy === 0;
  const schraeg = Math.abs(dx) === Math.abs(dy);
  if (typ === "turm") return gerade;
  if (typ === "laeufer") return schraeg;
  return gerade || schraeg;
}

// ---------- Sammel-Aufgaben (Figur zieht, sammelt Sterne, fängt Wölfe) ----------

export function hindernisse(aufgabe) {
  const h = new Set([...(aufgabe.baeume || []), ...(aufgabe.steine || [])]);
  for (const w of aufgabe.woelfe || []) if (w.weg) h.add(w.weg[w.weg.length - 1]); // Wald am Ende des Wolfswegs
  return h;
}

export function startZustand(aufgabe) {
  return {
    pos: aufgabe.figur.feld,
    sterne: [...(aufgabe.sterne || [])],
    woelfe: (aufgabe.woelfe || []).map((w) => ({
      feld: w.weg ? w.weg[0] : w.feld,
      i: 0,
      gefangen: false,
    })),
    zuege: 0,
    entwischt: false,
  };
}

const wolfFelder = (z) => new Set(z.woelfe.filter((w) => !w.gefangen).map((w) => w.feld));

export function moeglicheZuege(aufgabe, z) {
  return zugziele(aufgabe.figur.typ, z.pos, hindernisse(aufgabe), wolfFelder(z));
}

export const geschafft = (z) => z.sterne.length === 0 && z.woelfe.every((w) => w.gefangen);

/**
 * Führt einen Zug aus. Danach machen laufende Wölfe ihren Schritt.
 * Gibt den neuen Zustand und eine Liste von Ereignissen (für Animationen) zurück.
 */
export function ziehe(aufgabe, z, ziel) {
  const n = {
    pos: ziel,
    sterne: z.sterne.filter((f) => f !== ziel),
    woelfe: z.woelfe.map((w) => ({ ...w })),
    zuege: z.zuege + 1,
    entwischt: false,
  };
  const ereignisse = [{ art: "zug", von: z.pos, nach: ziel }];
  if (n.sterne.length < z.sterne.length) ereignisse.push({ art: "stern", feld: ziel });

  n.woelfe.forEach((w, wi) => {
    if (!w.gefangen && w.feld === ziel) {
      w.gefangen = true;
      ereignisse.push({ art: "gefangen", wi, feld: ziel });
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
      const naechstes = def.weg[w.i + 1];
      if (!naechstes) return;
      const besetzt =
        naechstes === n.pos || n.woelfe.some((o) => o !== w && !o.gefangen && o.feld === naechstes);
      if (besetzt) {
        ereignisse.push({ art: "wartet", wi });
        return;
      }
      const von = w.feld;
      w.i += 1;
      w.feld = naechstes;
      ereignisse.push({ art: "wolfzug", wi, von, nach: naechstes });
      if (w.i === def.weg.length - 1) {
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
    z.pos,
    [...z.sterne].sort().join(","),
    z.woelfe.map((w) => (w.gefangen ? "x" : w.feld)).join(","),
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
        if (zustand.entwischt) continue;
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
