// Inhalte des Spiels: Geschichte, Stationen und Aufgaben.
//
// Sprecher (wer): "eule" (Ole), "eichhoernchen" (Flitz), "wolf", "erzaehler"
//
// Aufgaben-Arten:
//  - "antippen": Felder finden und antippen. ziele = Felder, die richtig sind.
//                Deko: sterne, eichhoernchen, eule, figur (steht nur da).
//  - "sammeln":  Eine Figur zieht. Alle sterne einsammeln und alle woelfe fangen.
//                baeume/steine versperren den Weg. Ein Wolf mit "weg" läuft nach
//                jedem Zug (bzw. jedem "takt"-ten Zug) ein Feld weiter; das letzte
//                Feld des Wegs ist der Wald – erreicht er ihn, ist er entwischt.
//  Die beste Zugzahl (für 3 Sterne) wird automatisch berechnet.

//  - "taktik":  Echte Stellung mit weißen Figuren (Kind) und schwarzen Wolfsfiguren, die antworten.
//                stellung: { weiss: "Kg1 Dd1", schwarz: "Ke8 Ta5" }, zuege: 1 oder 2,
//                ziel: { art: "gewinn", mindestens: 5 } | { art: "matt" } | { art: "sicher" },
//                mitFigur: "L" (erster Zug muss mit dieser Figur sein), danach: Text nach der Wolfsantwort,
//                namen: { g8: "Prahlhans" } (Namensschild an einer Wolfsfigur).
//                Ob ein Zug richtig ist, rechnet die Engine aus (js/schach.js) – auch andere gute Züge zählen.
//  Antippen-Aufgaben können ebenfalls eine stellung zeigen.

import { reihe, linie, diagonaleZwischen, xy, feld, imBrett } from "./regeln.js";
import { stellung, angriffeVon, angreifer, angegriffen, koenigFeld, zuege, GRUNDSTELLUNG } from "./schach.js";

const ohne = (liste, f) => liste.filter((x) => x !== f);

/** Wolfsfiguren, die die weiße Figur auf `von` schlagen könnte */
function schlagbar(weiss, schwarz, von) {
  const { brett } = stellung(weiss, schwarz);
  return angriffeVon(brett, von, brett[von]).filter((f) => brett[f]?.[0] === "s");
}
/** Wolfsfiguren, die irgendeine weiße Figur schlagen könnte (für mehrere Bauern) */
function schlagbarAlle(weiss, schwarz) {
  const { brett } = stellung(weiss, schwarz);
  const s = new Set();
  for (const [f, st] of Object.entries(brett))
    if (st[0] === "w") angriffeVon(brett, f, st).forEach((g) => brett[g]?.[0] === "s" && s.add(g));
  return [...s];
}
/** Felder, auf die ein Springer von `von` springen kann */
function springerFelder(von) {
  const { brett } = stellung("S" + von, "");
  return angriffeVon(brett, von, "wS");
}
/** Weiße Freibauern: kein schwarzer Bauer davor, weder auf der eigenen noch auf den Nachbarlinien */
function freibauern(weiss, schwarz) {
  const { brett } = stellung(weiss, schwarz);
  const schwarzeBauern = Object.entries(brett).filter(([, st]) => st === "sB").map(([f]) => xy(f));
  return Object.entries(brett).filter(([, st]) => st === "wB").map(([f]) => f).filter((f) => {
    const [x, y] = xy(f);
    return !schwarzeBauern.some(([bx, by]) => Math.abs(bx - x) <= 1 && by > y);
  });
}
/** Kurzform für Matt-Aufgaben im Endspiel (zum Üben derselben Muster) */
function mattUebung(titel, weiss, schwarz, zuege, texte, hinweis, mehr = {}) {
  return {
    art: "taktik", titel, stellung: { weiss, schwarz }, ziel: { art: "matt" }, zuege,
    auftrag: zuege > 1 ? `Ziel: Schachmatt in ${zuege} Zügen!` : "Ziel: Schachmatt in 1 Zug!",
    texte, hinweis, ...mehr,
  };
}
const ole = (text) => ({ wer: "eule", text });
const flitz = (text) => ({ wer: "eichhoernchen", text });

/** Felder, auf die der Wolfskönig fliehen kann */
function fluchtfelder(weiss, schwarz) {
  const pos = stellung(weiss, schwarz, "s");
  return zuege(pos).filter((z) => z.stein === "sK").map((z) => z.nach);
}
/** Wolfsfiguren, die dem weißen König Schach geben */
function schachGeber(weiss, schwarz) {
  const { brett } = stellung(weiss, schwarz);
  return angreifer(brett, koenigFeld(brett, "w"), "s");
}
/** Nachbarfelder des weißen Königs, die ein Wolf angreift */
function verboteneKoenigsfelder(weiss, schwarz) {
  const { brett } = stellung(weiss, schwarz);
  const k = koenigFeld(brett, "w");
  delete brett[k];
  const [x, y] = xy(k);
  const felder = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    if ((!dx && !dy) || !imBrett(x + dx, y + dy)) continue;
    const f = feld(x + dx, y + dy);
    if (!brett[f] && angegriffen(brett, f, "s")) felder.push(f);
  }
  return felder;
}

export const GESCHICHTE = [
  { bild: "🌳🐰🌳", wer: "erzaehler", text: "Am Rand des großen Waldes wohnt das kleine Häschen Hoppel." },
  { bild: "🐺🐰🐺", wer: "erzaehler", text: "Eines Nachts haben die Wölfe Hoppel geschnappt und in ihren Wolfsbau gebracht!" },
  { bild: "🦉", wer: "eule", text: "Hallo, ich bin Ole, die Eule. Die Wölfe lieben Schach. Sie lassen Hoppel nur frei, wenn wir sie beim Schach besiegen." },
  { bild: "🐿️", wer: "eichhoernchen", text: "Und ich bin Flitz, das Eichhörnchen! Wir lernen zusammen Schach und sammeln Sterne. Mit jedem Stern kommen wir dem Wolfsbau näher." },
  { bild: "🦉🐿️", wer: "eule", text: "Hilfst du uns? Auf der Karte siehst du unseren Weg. Wir fangen beim Schachbrett an." },
];

export const STATIONEN = [
  {
    id: "brett",
    name: "Das Schachbrett",
    icon: "brett",
    abschluss: [
      { wer: "eule", text: "Super! Jetzt kennst du das Schachbrett: Felder, Reihen, Linien und Diagonalen." },
      { wer: "eichhoernchen", text: "Als Nächstes lernst du deine erste Figur kennen: den Turm!" },
    ],
    aufgaben: [
      {
        art: "antippen",
        titel: "Die Felder",
        sterne: ["b2", "e5", "g7"],
        ziele: ["b2", "e5", "g7"],
        texte: [
          { wer: "eule", text: "Das ist ein Schachbrett. Es hat 64 Felder: helle und dunkle, immer abwechselnd." },
          { wer: "eichhoernchen", text: "Tippe die drei Sterne an!" },
        ],
        hinweis: "Da ist kein Stern. Schau genau hin!",
      },
      {
        art: "antippen",
        titel: "Hell und dunkel",
        sterne: ["a1", "c2", "d4", "f3", "h6", "b7", "c5", "g4"],
        ziele: ["a1", "d4", "h6", "c5"],
        texte: [
          { wer: "eule", text: "Jedes Feld ist hell oder dunkel. Zwei Felder, die nebeneinander liegen, haben nie die gleiche Farbe." },
          { wer: "eichhoernchen", text: "Tippe nur die Sterne auf den dunklen Feldern an!" },
        ],
        hinweis: "Hoppla, das ist kein Stern auf einem dunklen Feld.",
      },
      {
        art: "antippen",
        titel: "Die Reihen",
        eichhoernchen: "e3",
        ziele: ohne(reihe(3), "e3"),
        texte: [
          { wer: "eule", text: "Felder, die von links nach rechts nebeneinander liegen, bilden eine Reihe. Jede Reihe hat eine Zahl. Du siehst sie am linken Rand." },
          { wer: "eichhoernchen", text: "Ich sitze in Reihe 3. Tippe alle anderen Felder meiner Reihe an!" },
        ],
        hinweis: "Das Feld ist nicht in meiner Reihe. Meine Reihe geht von links nach rechts.",
      },
      {
        art: "antippen",
        titel: "Die Linien",
        eichhoernchen: "d6",
        ziele: ohne(linie("d"), "d6"),
        texte: [
          { wer: "eule", text: "Felder, die von unten nach oben übereinander liegen, bilden eine Linie. Jede Linie hat einen Buchstaben. Du siehst ihn am unteren Rand." },
          { wer: "eichhoernchen", text: "Ich sitze jetzt auf der Linie D. Tippe alle anderen Felder meiner Linie an!" },
        ],
        hinweis: "Das Feld ist nicht auf meiner Linie. Meine Linie geht von unten nach oben.",
      },
      {
        art: "antippen",
        titel: "Die Diagonalen",
        eichhoernchen: "a1",
        eule: "h8",
        ziele: diagonaleZwischen("a1", "h8"),
        texte: [
          { wer: "eule", text: "Felder, die schräg mit ihren Ecken aneinanderstoßen, bilden eine Diagonale. Sie sieht aus wie eine Treppe." },
          { wer: "eichhoernchen", text: "Tippe den schrägen Weg von mir bis zu Ole an!" },
        ],
        hinweis: "Das Feld liegt nicht auf dem schrägen Weg. Geh immer ein Feld nach oben und eins zur Seite.",
        lob: { wer: "eule", text: "Hast du es gemerkt? Alle Felder einer Diagonale haben die gleiche Farbe." },
      },
      {
        art: "antippen",
        titel: "Noch eine Diagonale",
        eichhoernchen: "b8",
        eule: "h2",
        ziele: diagonaleZwischen("b8", "h2"),
        texte: [
          { wer: "eichhoernchen", text: "Diagonalen gibt es in beide Richtungen. Tippe den schrägen Weg von mir bis zu Ole an!" },
        ],
        hinweis: "Das Feld liegt nicht auf dem schrägen Weg zwischen uns.",
      },
    ],
  },

  {
    id: "turm",
    name: "Der Turm",
    icon: "turm",
    wolf: "Schnüffel",
    abschluss: [
      { wer: "eichhoernchen", text: "Schnüffel ist zurück im Wald! Du kannst jetzt mit dem Turm fahren." },
      { wer: "eule", text: "Weiter geht es mit dem Läufer. Aber Vorsicht: Dort wartet die Wölfin Schlafmütze." },
    ],
    aufgaben: [
      {
        art: "sammeln",
        titel: "Der Turm",
        figur: { typ: "turm", feld: "a1" },
        sterne: ["a6"],
        texte: [
          { wer: "eule", text: "Das ist der Turm. Er fährt immer geradeaus: nach oben, nach unten, nach links oder nach rechts. So weit er will!" },
          { wer: "eichhoernchen", text: "Die grünen Felder zeigen dir, wohin der Turm fahren darf. Tippe auf den Stern!" },
        ],
      },
      {
        art: "sammeln",
        titel: "Um die Ecke",
        figur: { typ: "turm", feld: "a1" },
        sterne: ["a5", "f5"],
        texte: [
          { wer: "eule", text: "Schräg fahren kann der Turm nicht. Um die Ecke braucht er zwei Züge." },
          { wer: "eichhoernchen", text: "Hol beide Sterne!" },
        ],
      },
      {
        art: "sammeln",
        titel: "Stehen bleiben",
        figur: { typ: "turm", feld: "a1" },
        sterne: ["a4", "a7", "e7"],
        texte: [
          { wer: "eule", text: "Wichtig: Der Turm sammelt einen Stern nur, wenn er genau auf dem Feld stehen bleibt. Drüberfahren zählt nicht!" },
          { wer: "eichhoernchen", text: "Sammle alle drei Sterne!" },
        ],
      },
      {
        art: "sammeln",
        titel: "Bäume im Weg",
        figur: { typ: "turm", feld: "a1" },
        baeume: ["a5", "c1"],
        sterne: ["a8"],
        texte: [
          { wer: "eule", text: "Bäume versperren den Weg. Der Turm kann nicht über sie springen." },
          { wer: "eichhoernchen", text: "Finde einen Weg zum Stern!" },
        ],
      },
      {
        art: "sammeln",
        titel: "Wölfe fangen",
        figur: { typ: "turm", feld: "d1" },
        woelfe: [{ feld: "d5" }, { feld: "h5" }],
        sterne: ["h8"],
        texte: [
          { wer: "eichhoernchen", text: "Oh nein, zwei Wölfe aus dem Rudel stehen im Weg!" },
          { wer: "eule", text: "Fahr mit dem Turm genau auf das Feld eines Wolfs. Dann hast du ihn gefangen und er läuft zurück in den Wald. Über einen Wolf drüberfahren geht nicht." },
          { wer: "eichhoernchen", text: "Fang beide Wölfe und hol den Stern!" },
        ],
      },
      {
        art: "antippen",
        titel: "Welche Wölfe kannst du schlagen?",
        stellung: { weiss: "Td4", schwarz: "Td8 Ta4 Tf4 Th4 Tg7 Tb6" },
        ziele: schlagbar("Td4", "Td8 Ta4 Tf4 Th4 Tg7 Tb6", "d4"),
        texte: [
          { wer: "eule", text: "Die schwarzen Figuren gehören den Wölfen. Das hier sind Wolfstürme. Sie ziehen genauso wie dein Turm." },
          { wer: "eule", text: "Dein Turm kann einen Wolf schlagen, wenn der Wolf auf seinem Weg steht. Aber springen kann er nicht: Er trifft immer nur den ersten." },
          { wer: "eichhoernchen", text: "Tippe alle Wolfstürme an, die dein Turm schlagen kann!" },
        ],
        hinweis: "Diesen Wolf erreicht dein Turm nicht. Er steht nicht auf seinem Weg, oder ein anderer Wolf steht davor.",
      },
      {
        art: "taktik",
        titel: "Hängende Figuren",
        stellung: { weiss: "Te4", schwarz: "Te8 Ta8 Tb4 Th2" },
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 1,
        auftrag: "Ziel: Schlag einen Wolf, ohne deinen Turm zu verlieren!",
        texte: [
          { wer: "eule", text: "Eine Wolfsfigur, die von niemandem beschützt wird, nennt man eine hängende Figur. Die kannst du gefahrlos schlagen." },
          { wer: "eule", text: "Aber Vorsicht: Wird ein Wolf von einem anderen Wolf beschützt, dann schlägt der danach deinen Turm!" },
          { wer: "eichhoernchen", text: "Welchen Wolfsturm kannst du schlagen, ohne dass dir etwas passiert? Mit dem Knopf unten siehst du, was die Wölfe angreifen." },
        ],
        hinweis: "Dieser Wolf war beschützt. Such einen Wolf, den kein anderer Wolf bewacht.",
        lob: { wer: "eule", text: "Genau! Dieser Wolf war ganz allein. Hängende Figuren sind ein Geschenk!" },
      },
      {
        art: "taktik",
        titel: "Pass auf!",
        stellung: { weiss: "Td4", schwarz: "Td8 Th8" },
        ziel: { art: "sicher" },
        zuege: 1,
        auftrag: "Ziel: Bring deinen Turm in Sicherheit!",
        texte: [
          { wer: "eichhoernchen", text: "Oh oh! Ein Wolfsturm greift deinen Turm an!" },
          { wer: "eule", text: "Achte immer darauf, was die Wölfe vorhaben. Zieh deinen Turm auf ein Feld, das kein Wolf angreift." },
        ],
        hinweis: "Dort kann dich ein Wolf schlagen. Such ein Feld, das kein Wolf angreift.",
        lob: { wer: "eule", text: "Gut aufgepasst! Bevor du ziehst, schau immer: Was greifen die Wölfe an?" },
      },
      {
        art: "sammeln",
        titel: "Sternenpuzzle",
        figur: { typ: "turm", feld: "e1" },
        baeume: ["e4", "c6", "g3"],
        steine: ["b2"],
        sterne: ["e3", "a3", "a8", "h8", "h5"],
        texte: [
          { wer: "eichhoernchen", text: "Fünf Sterne! Schaffst du es mit ganz wenigen Zügen?" },
          { wer: "eule", text: "Tipp: Überleg dir vorher, in welcher Reihenfolge du die Sterne holst." },
        ],
      },
      {
        art: "sammeln",
        titel: "Schnüffel",
        figur: { typ: "turm", feld: "a1" },
        baeume: ["c3", "f5", "b5"],
        sterne: ["f8", "d6", "h4"],
        woelfe: [
          {
            name: "Schnüffel",
            sammelt: true,
            weg: ["h8", "g8", "f8", "e8", "d8", "d7", "d6", "d5", "d4", "d3"],
            frisst: "Mjam! Ein Stern! Lecker! Ich hab doch gesagt, ich hab immer Hunger!",
          },
        ],
        texte: [
          { wer: "wolf", name: "Schnüffel", text: "Schnupper, schnupper. Ich bin Schnüffel! Ich hab immer Hunger. Und mich fängt keiner!" },
          { wer: "eule", text: "Schnüffel frisst jeden Stern auf seinem Weg! Nach jedem deiner Züge läuft er ein Feld weiter. Die Pfoten zeigen, wo er langläuft." },
          { wer: "eule", text: "Fangen kannst du ihn nicht. Aber du kannst ihm den Weg versperren!" },
          { wer: "eichhoernchen", text: "Sei schneller als Schnüffel! Überleg zuerst: Welchen Stern erreicht er als Erstes?" },
        ],
        hinweis: "Schnüffel war schneller. Hol zuerst den Stern, an dem er als Nächstes vorbeikommt!",
      },
    ],
  },

  {
    id: "laeufer",
    name: "Der Läufer",
    icon: "laeufer",
    wolf: "Schlafmütze",
    abschluss: [
      { wer: "wolf", name: "Schlafmütze", text: "Uaaah. Na gut, du hast gewonnen. Ich mach jetzt ein Nickerchen im Wald." },
      { wer: "eule", text: "Großartig! Du kennst jetzt den Turm und den Läufer. Als Nächstes lernst du die wichtigste Figur kennen: den König!" },
    ],
    aufgaben: [
      {
        art: "sammeln",
        titel: "Der Läufer",
        figur: { typ: "laeufer", feld: "c1" },
        sterne: ["f4"],
        texte: [
          { wer: "eule", text: "Das ist der Läufer. Er fährt immer schräg, also auf den Diagonalen. So weit er will!" },
          { wer: "eichhoernchen", text: "Die grünen Felder zeigen dir wieder, wohin er darf. Hol den Stern!" },
        ],
      },
      {
        art: "sammeln",
        titel: "Hin und her",
        figur: { typ: "laeufer", feld: "c1" },
        sterne: ["f4", "d6", "b4"],
        texte: [
          { wer: "eichhoernchen", text: "Drei Sterne! Der Läufer fährt schräg hin und her, von Stern zu Stern." },
        ],
      },
      {
        art: "antippen",
        titel: "Immer die gleiche Farbe",
        figur: { typ: "laeufer", feld: "c1" },
        sterne: ["e3", "f5", "d4", "b5", "g8", "h4", "a6"],
        ziele: ["f5", "b5", "g8", "a6"],
        texte: [
          { wer: "eule", text: "Ein Geheimnis: Ein Läufer auf einem dunklen Feld bleibt für immer auf dunklen Feldern. Er kann seine Farbe nie wechseln!" },
          { wer: "eichhoernchen", text: "Tippe alle Sterne an, die dieser Läufer niemals erreichen kann!" },
        ],
        hinweis: "Diesen Stern kann der Läufer erreichen. Er liegt auf einem dunklen Feld, so wie der Läufer.",
        lob: { wer: "eule", text: "Genau! Deshalb hat jeder Spieler zwei Läufer: einen für die hellen und einen für die dunklen Felder." },
      },
      {
        art: "sammeln",
        titel: "Steine im Weg",
        figur: { typ: "laeufer", feld: "f1" },
        steine: ["d3", "g2"],
        sterne: ["b5"],
        texte: [
          { wer: "eule", text: "Auch der Läufer kann nicht über Steine springen." },
          { wer: "eichhoernchen", text: "Finde einen Weg zum Stern!" },
        ],
      },
      {
        art: "antippen",
        titel: "Welche Wölfe kannst du schlagen?",
        stellung: { weiss: "Ld4", schwarz: "Tb6 Tg7 Lf2 Lb2 Ta1 Td7 Th4" },
        ziele: schlagbar("Ld4", "Tb6 Tg7 Lf2 Lb2 Ta1 Td7 Th4", "d4"),
        texte: [
          { wer: "eule", text: "Jetzt haben die Wölfe auch Läufer. Ein Wolfsläufer zieht genauso schräg wie deiner." },
          { wer: "eichhoernchen", text: "Tippe alle Wölfe an, die dein Läufer schlagen kann!" },
        ],
        hinweis: "Diesen Wolf erreicht dein Läufer nicht. Er steht nicht auf seiner Diagonale, oder ein anderer Wolf steht davor.",
      },
      {
        art: "taktik",
        titel: "Hängende Figuren",
        stellung: { weiss: "Ld4", schwarz: "Tg7 Lb2 Ta7 Th8 Tb6" },
        ziel: { art: "gewinn", mindestens: 3 },
        zuege: 1,
        auftrag: "Ziel: Schlag einen Wolf, ohne deinen Läufer zu verlieren!",
        texte: [
          { wer: "eule", text: "Erinnerst du dich? Eine hängende Figur wird von keinem anderen Wolf beschützt." },
          { wer: "eichhoernchen", text: "Welchen Wolf kann dein Läufer gefahrlos schlagen?" },
        ],
        hinweis: "Dieser Wolf war beschützt. Such einen Wolf, den kein anderer Wolf bewacht.",
        lob: { wer: "eule", text: "Richtig! Und hast du gemerkt? Der Wolfsläufer hat deinen Läufer angegriffen. Jetzt bist du weg." },
      },
      {
        art: "taktik",
        titel: "Doppelangriff",
        stellung: { weiss: "Lc1", schwarz: "Tb8 Th2" },
        baeume: ["b5", "h6"],
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 2,
        auftrag: "Ziel: Greif beide Türme auf einmal an!",
        texte: [
          { wer: "eule", text: "Jetzt lernst du deinen ersten Trick: den Doppelangriff! Du greifst mit einem Zug zwei Wölfe gleichzeitig an." },
          { wer: "eule", text: "Die Wölfe können dann nur einen retten. Den anderen schnappst du dir!" },
          { wer: "eichhoernchen", text: "Finde das Feld, von dem aus dein Läufer beide Wolfstürme angreift!" },
        ],
        hinweis: "Von dort greifst du nicht beide Türme gleichzeitig an. Such ein Feld, das auf beiden Wegen liegt.",
        danach: { wer: "eichhoernchen", text: "Ein Turm ist geflüchtet. Schnapp dir den anderen!" },
        lob: { wer: "eule", text: "Doppelangriff! Zwei Angriffe mit einem Zug. Das ist eine echte Schach-Taktik." },
      },
      {
        art: "sammeln",
        titel: "Sternenpuzzle",
        figur: { typ: "laeufer", feld: "c1" },
        woelfe: [{ feld: "e3" }, { feld: "b6" }],
        steine: ["g5"],
        sterne: ["h6", "a3", "f8"],
        texte: [
          { wer: "eichhoernchen", text: "Zwei Wölfe und drei Sterne! Fang die Wölfe und sammle alle Sterne." },
          { wer: "eule", text: "Denk dran: Über einen Wolf kannst du nicht drüberfahren." },
        ],
      },
      {
        art: "sammeln",
        titel: "Schlafmütze",
        figur: { typ: "laeufer", feld: "f1" },
        sterne: ["b3", "h7"],
        steine: ["e4"],
        woelfe: [
          {
            name: "Schlafmütze",
            weg: ["h5", "g5", "f5", "e5", "d5", "c5", "b5", "a5"],
            takt: 2,
            gefangen: "Uaaah. Erwischt. Dann geh ich eben schlafen.",
            entwischt: "Gähn. Ich bin im Wald. Gute Nacht!",
          },
        ],
        texte: [
          { wer: "wolf", name: "Schlafmütze", text: "Uaaah. Ich bin Schlafmütze. Ich bin sooo müde." },
          { wer: "eule", text: "Schlafmütze ist so müde, dass sie nur nach jedem zweiten Zug einen Schritt macht. Fang sie, bevor sie im Wald ist!" },
          { wer: "eichhoernchen", text: "Pass auf: Der Läufer kann sie nur auf hellen Feldern fangen!" },
        ],
      },
    ],
  },

  {
    id: "koenig",
    name: "Der König",
    icon: "koenig",
    wolf: "Grummel",
    abschluss: [
      { wer: "wolf", name: "Grummel", text: "Grrr. Na gut. Du kennst dich mit Königen aus." },
      { wer: "eule", text: "Jetzt bist du bereit für die stärkste Figur: die Dame! Dort wartet der Angeber Prahlhans." },
    ],
    aufgaben: [
      {
        art: "sammeln",
        titel: "Der König",
        figur: { typ: "koenig", feld: "e1" },
        sterne: ["e3"],
        texte: [
          { wer: "eule", text: "Das ist der König. Er ist die wichtigste Figur von allen. Er geht immer nur einen Schritt, aber in jede Richtung." },
          { wer: "eichhoernchen", text: "Hol den Stern! Die grünen Felder zeigen dir wieder, wohin der König darf." },
        ],
      },
      {
        art: "sammeln",
        titel: "Schritt für Schritt",
        figur: { typ: "koenig", feld: "c3" },
        baeume: ["d4", "e5", "d6"],
        sterne: ["c6", "f6", "f3"],
        texte: [
          { wer: "eichhoernchen", text: "Drei Sterne! Der König ist langsam, also plane deinen Weg gut." },
        ],
      },
      {
        art: "sammeln",
        titel: "Gefährliche Felder",
        figur: { typ: "koenig", feld: "d1" },
        gegner: "Lc5 Th6",
        sterne: ["f3", "c4", "a4"],
        texte: [
          { wer: "eule", text: "Ganz wichtig: Der König darf nie auf ein Feld, das ein Wolf angreift. Diese Felder sind rot." },
          { wer: "eichhoernchen", text: "Sammle die Sterne, ohne auf ein rotes Feld zu gehen!" },
        ],
      },
      {
        art: "antippen",
        titel: "Schach!",
        stellung: { weiss: "Ke4", schwarz: "Te8 Lb2 Th3 Ld8 Kh8" },
        ziele: schachGeber("Ke4", "Te8 Lb2 Th3 Ld8 Kh8"),
        texte: [
          { wer: "eule", text: "Wenn ein Wolf deinen König angreift, nennt man das: Schach! Dann musst du deinen König sofort retten." },
          { wer: "eichhoernchen", text: "Welcher Wolf greift deinen König an? Tippe ihn an!" },
        ],
        hinweis: "Dieser Wolf greift deinen König nicht an. Schau, wer freie Bahn zu deinem König hat.",
      },
      {
        art: "taktik",
        titel: "Schach abwehren: Weglaufen",
        stellung: { weiss: "Ke4", schwarz: "Te8 Td1 Kh8" },
        ziel: { art: "sicher" },
        zuege: 1,
        auftrag: "Ziel: Bring deinen König in Sicherheit!",
        texte: [
          { wer: "eule", text: "Es gibt drei Wege, ein Schach abzuwehren. Der erste: Der König läuft weg, auf ein sicheres Feld." },
          { wer: "eichhoernchen", text: "Dein König steht im Schach! Tippe ihn an und rette ihn!" },
        ],
        hinweis: "Dort ist dein König noch nicht sicher.",
        lob: { wer: "eule", text: "Gerettet! Ein Feld ist nur sicher, wenn kein Wolf es angreift." },
      },
      {
        art: "taktik",
        titel: "Schach abwehren: Schlagen",
        stellung: { weiss: "Kd2", schwarz: "Td3 Kh8" },
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 1,
        auftrag: "Ziel: Wehr das Schach ab und gewinn dabei!",
        texte: [
          { wer: "eule", text: "Der zweite Weg: Du schlägst den Wolf, der Schach gibt. Das geht aber nur, wenn ihn kein anderer Wolf beschützt." },
          { wer: "eichhoernchen", text: "Der Wolfsturm ist ganz nah und ganz allein. Schlag ihn!" },
        ],
        hinweis: "Weglaufen geht auch, aber hier kannst du den Wolf sogar schlagen!",
        lob: { wer: "eule", text: "Super! Der König kann auch selbst schlagen, wenn der Wolf ungeschützt ist." },
      },
      {
        art: "taktik",
        titel: "Schach abwehren: Dazwischen",
        stellung: { weiss: "Kg1 Lb5", schwarz: "Ta1 Kh8" },
        baeume: ["f2", "g2", "h2"],
        ziel: { art: "sicher" },
        zuege: 1,
        auftrag: "Ziel: Stell eine Figur dazwischen!",
        texte: [
          { wer: "eule", text: "Der dritte Weg: Du stellst eine Figur dazwischen. Dann kommt der Wolf nicht mehr an deinen König heran." },
          { wer: "eichhoernchen", text: "Dein König kann nicht weglaufen. Stell deinen Läufer dazwischen!" },
        ],
        hinweis: "Das hilft deinem König nicht. Der Läufer muss sich zwischen Wolfsturm und König stellen.",
        lob: { wer: "eule", text: "Toll! Und wenn der Wolf jetzt den Läufer schlägt, schlägt dein König zurück." },
      },
      {
        art: "antippen",
        titel: "Könige halten Abstand",
        stellung: { weiss: "Ke4", schwarz: "Ke6" },
        ziele: verboteneKoenigsfelder("Ke4", "Ke6"),
        texte: [
          { wer: "eule", text: "Zwei Könige dürfen nie direkt nebeneinander stehen. Sie würden sich ja gegenseitig angreifen!" },
          { wer: "eichhoernchen", text: "Tippe alle Felder an, auf die dein König jetzt nicht darf, weil sie neben dem Wolfskönig liegen!" },
        ],
        hinweis: "Auf dieses Feld darf dein König. Es liegt nicht direkt neben dem Wolfskönig.",
      },
      {
        art: "sammeln",
        titel: "Grummel",
        figur: { typ: "koenig", feld: "a1" },
        baeume: ["b6", "g4"],
        sterne: ["c3", "f2", "g6"],
        woelfe: [
          { name: "Grummel", figur: "K", weg: ["d4", "e4", "e5", "d5"], rundweg: true },
        ],
        texte: [
          { wer: "wolf", name: "Grummel", text: "Grrr. Ich bin Grummel, der Wolfskönig. Ich mag keine Besucher. Geh weg!" },
          { wer: "eule", text: "Grummel ist ein König wie du und läuft immer im Kreis. Komm ihm nie zu nahe! Die roten Felder sind tabu." },
          { wer: "eichhoernchen", text: "Sammle alle drei Sterne!" },
        ],
      },
    ],
  },

  {
    id: "dame",
    name: "Die Dame",
    icon: "dame",
    wolf: "Prahlhans",
    abschluss: [
      { wer: "wolf", name: "Prahlhans", text: "Na gut. Vielleicht bin ich doch nicht der Größte." },
      { wer: "eule", text: "Wunderbar! Du kennst jetzt Turm, Läufer, König und Dame. Und sogar richtige Taktiken! Bald geht es weiter mit dem Springer." },
    ],
    aufgaben: [
      {
        art: "sammeln",
        titel: "Die Dame",
        figur: { typ: "dame", feld: "d1" },
        sterne: ["d6", "h2"],
        texte: [
          { wer: "eule", text: "Das ist die Dame, die stärkste Figur. Sie kann alles, was Turm und Läufer können: geradeaus und schräg, so weit sie will!" },
          { wer: "eichhoernchen", text: "Hol beide Sterne!" },
        ],
      },
      {
        art: "sammeln",
        titel: "Sternenpuzzle",
        figur: { typ: "dame", feld: "a1" },
        steine: ["c3", "d5", "f2", "b6"],
        sterne: ["a8", "e4", "h7", "g1"],
        texte: [
          { wer: "eichhoernchen", text: "Vier Sterne! Mit der Dame schaffst du das in ganz wenigen Zügen." },
        ],
      },
      {
        art: "taktik",
        titel: "Hängende Figuren",
        stellung: { weiss: "Dd4", schwarz: "Tb6 Tb8 Ld7 Lc8 Lg4 Th4 Tg7" },
        ziel: { art: "gewinn", mindestens: 3 },
        zuege: 1,
        auftrag: "Ziel: Schlag einen Wolf, ohne deine Dame zu verlieren!",
        texte: [
          { wer: "eule", text: "Deine Dame greift vier Wölfe an. Aber nur einer davon hängt wirklich." },
          { wer: "eichhoernchen", text: "Finde den Wolf, den niemand beschützt! Der Knopf unten hilft dir." },
        ],
        hinweis: "Dieser Wolf war beschützt. Deine Dame ist zu wertvoll, um sie herzuschenken!",
        lob: { wer: "eule", text: "Genau! Die Dame ist so wertvoll. Mit ihr schlägt man nur Wölfe, die nicht beschützt sind." },
      },
      {
        art: "taktik",
        titel: "Was ist mehr wert?",
        stellung: { weiss: "Kg1 Dd1", schwarz: "Kg8 La4 Td5" },
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 1,
        auftrag: "Ziel: Schlag den wertvolleren Wolf!",
        texte: [
          { wer: "eule", text: "Figuren sind unterschiedlich viel wert. Ein Läufer ist 3 Punkte wert, ein Turm 5 und die Dame sogar 9!" },
          { wer: "eichhoernchen", text: "Zwei Wölfe greifen deine Dame an. Beide hängen. Schlag den, der mehr wert ist!" },
        ],
        hinweis: "Der Turm ist mehr wert als der Läufer.",
        lob: { wer: "eule", text: "Richtig! Ein Turm ist 5 Punkte wert, ein Läufer nur 3." },
      },
      {
        art: "taktik",
        titel: "Wie man zählt",
        stellung: { weiss: "Kg1 Lb3 Td1 Dh1", schwarz: "Kg8 Td5 Lf7" },
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 1,
        auftrag: "Ziel: Gewinne den Wolfsturm, so viel wie möglich!",
        texte: [
          { wer: "eule", text: "Der Wolfsturm wird von drei deiner Figuren angegriffen: von Läufer, Turm und Dame. Beschützt wird er vom Wolfsläufer." },
          { wer: "eule", text: "Wer zuerst schlägt, wird danach vom Wolfsläufer geschlagen. Darum zählt man: Schlag zuerst mit der Figur, die am wenigsten wert ist!" },
          { wer: "eichhoernchen", text: "Läufer 3, Turm 5, Dame 9. Mit welcher Figur schlägst du zuerst?" },
        ],
        hinweis: "Zähle nochmal: Der Wolfsläufer schlägt die Figur, die zuerst geschlagen hat. Nimm die Figur, die am wenigsten wert ist!",
        lob: { wer: "eule", text: "Richtig gezählt! Schlägt der Wolfsläufer deinen Läufer, schlägst du zurück. Du gewinnst so oder so am meisten." },
      },
      {
        art: "taktik",
        titel: "Doppelangriff",
        stellung: { weiss: "Dd1", schwarz: "Ta8 Lg5" },
        ziel: { art: "gewinn", mindestens: 3 },
        zuege: 2,
        auftrag: "Ziel: Greif zwei Wölfe auf einmal an!",
        texte: [
          { wer: "eule", text: "Die Dame ist super für Doppelangriffe, weil sie in alle Richtungen angreift." },
          { wer: "eichhoernchen", text: "Finde ein Feld, von dem aus deine Dame beide Wölfe angreift und selbst sicher ist!" },
        ],
        hinweis: "Von dort greifst du nicht beide Wölfe an, oder deine Dame ist nicht sicher.",
        danach: { wer: "eichhoernchen", text: "Ein Wolf ist geflüchtet. Schnapp dir den anderen!" },
        lob: { wer: "eule", text: "Doppelangriff mit der Dame! Die Wölfe konnten nur einen retten." },
      },
      {
        art: "taktik",
        titel: "Die Gabel",
        stellung: { weiss: "Kg1 Dd1", schwarz: "Ke8 Ta5" },
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 2,
        auftrag: "Ziel: Schach und gleichzeitig den Turm angreifen!",
        texte: [
          { wer: "eule", text: "Eine Gabel ist ein Doppelangriff mit Schach. Der Wolf muss zuerst seinen König retten und kann den Turm nicht mehr schützen." },
          { wer: "eichhoernchen", text: "Gib Schach und greif dabei den Wolfsturm an!" },
        ],
        hinweis: "Das war keine Gabel. Du musst Schach geben und gleichzeitig den Turm angreifen.",
        danach: { wer: "eichhoernchen", text: "Der Wolfskönig musste fliehen. Jetzt schnapp dir den Turm!" },
        lob: { wer: "eule", text: "Eine Gabel! Wie bei einer Gabel mit zwei Zinken hast du zwei Wölfe aufgespießt." },
      },
      {
        art: "taktik",
        titel: "Die Fesselung",
        stellung: { weiss: "Kg1 Ld1", schwarz: "Ka8 Td5" },
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 2,
        auftrag: "Ziel: Fessle den Wolfsturm!",
        texte: [
          { wer: "eule", text: "Bei einer Fesselung steht ein Wolf vor seinem König. Er darf nicht weg, sonst stünde sein König im Schach!" },
          { wer: "eichhoernchen", text: "Stell deinen Läufer so, dass der Wolfsturm genau zwischen deinem Läufer und dem Wolfskönig steht!" },
        ],
        hinweis: "Der Turm ist nicht gefesselt. Läufer, Turm und Wolfskönig müssen auf einer Linie stehen.",
        danach: { wer: "eichhoernchen", text: "Der Turm konnte nicht weg. Jetzt schlag ihn!" },
        lob: { wer: "eule", text: "Gefesselt! Der Turm war festgenagelt und konnte nicht fliehen." },
      },
      {
        art: "taktik",
        titel: "Der Spieß",
        stellung: { weiss: "Kg1 De2", schwarz: "Kd5 Ta8" },
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 2,
        auftrag: "Ziel: Schach geben und dahinter den Turm erwischen!",
        texte: [
          { wer: "eule", text: "Beim Spieß greifst du den König an, und hinter ihm steht noch ein Wolf. Wenn der König flieht, ist der Weg frei!" },
          { wer: "eichhoernchen", text: "Gib Schach so, dass hinter dem Wolfskönig der Turm steht!" },
        ],
        hinweis: "Hinter dem Wolfskönig steht so kein Turm. Such die Linie, auf der König und Turm hintereinander stehen.",
        danach: { wer: "eichhoernchen", text: "Der König ist geflohen. Jetzt schnapp dir den Turm dahinter!" },
        lob: { wer: "eule", text: "Ein Spieß! Wie beim Grillspieß: erst der König, dann der Turm." },
      },
      {
        art: "taktik",
        titel: "Abzugsschach",
        stellung: { weiss: "Kg1 Te1 Le4", schwarz: "Ke8 Da6" },
        ziel: { art: "gewinn", mindestens: 9 },
        zuege: 2,
        auftrag: "Ziel: Gewinne die Wolfsdame!",
        texte: [
          { wer: "eule", text: "Dein Läufer steht vor deinem Turm. Wenn der Läufer wegzieht, gibt plötzlich der Turm Schach! Das heißt Abzugsschach." },
          { wer: "eichhoernchen", text: "Zieh den Läufer so, dass er dabei die Wolfsdame angreift!" },
        ],
        hinweis: "Der Läufer muss weg vom Turm und dabei die Wolfsdame angreifen.",
        danach: { wer: "eichhoernchen", text: "Der Wolf musste sich um das Schach kümmern. Schnapp dir die Dame!" },
        lob: { wer: "eule", text: "Abzugsschach! Der Turm gab Schach, und der Läufer hat die Dame geschnappt." },
      },
      {
        art: "taktik",
        titel: "Matt mit der Dame",
        stellung: { weiss: "Ke6 Da1", schwarz: "Ke8" },
        ziel: { art: "matt" },
        zuege: 1,
        texte: [
          { wer: "eule", text: "Schachmatt heißt: Der König steht im Schach und kann sich nicht mehr retten. Dann ist das Spiel gewonnen!" },
          { wer: "eichhoernchen", text: "Setz den Wolfskönig matt, mit nur einem Zug!" },
        ],
        hinweis: "Der Wolfskönig kann noch fliehen. Dein König hilft dir: Er bewacht die Felder vor dem Wolfskönig.",
        lob: { wer: "eule", text: "Schachmatt! Dein König hat mitgeholfen und die Fluchtfelder bewacht." },
      },
      {
        art: "taktik",
        titel: "Matt mit Turm und König",
        stellung: { weiss: "Ke6 Th1", schwarz: "Ke8" },
        ziel: { art: "matt" },
        zuege: 1,
        texte: [
          { wer: "eichhoernchen", text: "Jetzt mit dem Turm! Setz den Wolfskönig matt!" },
        ],
        hinweis: "Der Wolfskönig kann noch fliehen. Greif ihn so an, dass er nirgends mehr hinkann.",
        lob: { wer: "eule", text: "Matt am Rand! Der Turm greift die ganze Reihe an, dein König bewacht den Rest." },
      },
      {
        art: "taktik",
        titel: "Prahlhans",
        stellung: { weiss: "Kc1 Ta1 Db2", schwarz: "Kg8" },
        namen: { g8: "Prahlhans" },
        ziel: { art: "matt" },
        zuege: 2,
        auftrag: "Ziel: Schachmatt in 2 Zügen!",
        texte: [
          { wer: "wolf", name: "Prahlhans", text: "Ha! Ich bin Prahlhans, der größte Wolf im ganzen Wald. Mich setzt keiner matt!" },
          { wer: "eule", text: "Prahlhans steht ganz hinten am Rand. Turm und Dame können ihn wie auf einer Treppe einsperren." },
          { wer: "eichhoernchen", text: "Du hast zwei Züge. Setz Prahlhans matt!" },
        ],
        hinweis: "Prahlhans kann entwischen. Tipp: Sperr zuerst mit dem Turm die Reihe vor ihm ab.",
        danach: { wer: "wolf", name: "Prahlhans", text: "Pah! Das macht mir gar nichts!" },
        lob: { wer: "eule", text: "Treppenmatt! Turm und Dame haben Prahlhans Stufe für Stufe eingesperrt." },
      },
    ],
  },

  {
    id: "springer",
    name: "Der Springer",
    icon: "springer",
    wolf: "Zickzack",
    abschluss: [
      { wer: "wolf", name: "Zickzack", text: "Hui, hui! Du hüpfst ja fast so gut wie ich!" },
      { wer: "eule", text: "Toll! Jetzt kennst du den Springer. Als Letztes fehlt noch die kleinste Figur: der Bauer. Dort wartet der sture Trampel." },
    ],
    aufgaben: [
      {
        art: "sammeln",
        titel: "Der Springer",
        figur: { typ: "springer", feld: "b1" },
        sterne: ["c3", "d5"],
        texte: [
          { wer: "eule", text: "Das ist der Springer. Er zieht ganz anders als alle anderen: immer zwei Felder geradeaus und dann eins zur Seite. Wie ein L!" },
          { wer: "eichhoernchen", text: "Die grünen Felder zeigen dir, wohin er springen kann. Hol beide Sterne!" },
        ],
      },
      {
        art: "sammeln",
        titel: "Der Springer springt",
        figur: { typ: "springer", feld: "d4" },
        baeume: ["c3", "c4", "c5", "d3", "d5", "e3", "e4", "e5"],
        sterne: ["f5", "h6"],
        texte: [
          { wer: "eule", text: "Der Springer hat eine Superkraft: Er ist die einzige Figur, die über andere springen kann!" },
          { wer: "eichhoernchen", text: "Lauter Bäume um ihn herum. Das macht ihm gar nichts! Hol die Sterne!" },
        ],
      },
      {
        art: "antippen",
        titel: "Wohin springt der Springer?",
        figur: { typ: "springer", feld: "e4" },
        ziele: springerFelder("e4"),
        texte: [
          { wer: "eule", text: "Ein Springer in der Mitte kann auf acht verschiedene Felder springen." },
          { wer: "eichhoernchen", text: "Tippe alle Felder an, auf die dieser Springer springen kann!" },
        ],
        hinweis: "Dorthin kommt der Springer nicht. Immer zwei Felder geradeaus und eins zur Seite!",
        lob: { wer: "eule", text: "Hast du gemerkt? Steht der Springer auf einem hellen Feld, landet er immer auf einem dunklen. Und umgekehrt!" },
      },
      {
        art: "sammeln",
        titel: "Hüpfpuzzle",
        figur: { typ: "springer", feld: "a1" },
        baeume: ["b4", "e3", "d6"],
        sterne: ["c2", "e1", "f5", "g7"],
        texte: [
          { wer: "eichhoernchen", text: "Vier Sterne! Ein Springer braucht oft ein paar Sprünge. Plan gut!" },
        ],
      },
      {
        art: "antippen",
        titel: "Welche Wölfe kannst du schlagen?",
        stellung: { weiss: "Se4", schwarz: "Td6 Lf6 Tc3 Le6 Te5 Lg5 Tb4" },
        ziele: schlagbar("Se4", "Td6 Lf6 Tc3 Le6 Te5 Lg5 Tb4", "e4"),
        texte: [
          { wer: "eule", text: "Der Springer schlägt einen Wolf, wenn er genau auf dessen Feld springt. Und weil er springt, kann ihn niemand aufhalten." },
          { wer: "eichhoernchen", text: "Tippe alle Wölfe an, die dein Springer schlagen kann!" },
        ],
        hinweis: "Dorthin kann dein Springer nicht springen.",
      },
      {
        art: "taktik",
        titel: "Hängende Figuren",
        stellung: { weiss: "Se4", schwarz: "Td6 Tb6 Lf6 Th6 Tg3" },
        ziel: { art: "gewinn", mindestens: 5 },
        zuege: 1,
        auftrag: "Ziel: Schlag einen Wolf, ohne deinen Springer zu verlieren!",
        texte: [
          { wer: "eule", text: "Dein Springer greift vier Wölfe an. Aber nur einer wird von niemandem beschützt." },
          { wer: "eichhoernchen", text: "Finde den hängenden Wolf!" },
        ],
        hinweis: "Dieser Wolf war beschützt. Such einen Wolf, den kein anderer Wolf bewacht.",
        lob: { wer: "eule", text: "Genau! Und das Beste: Türme und Läufer können einen Springer nie zurück angreifen, wenn er sie angreift." },
      },
      {
        art: "taktik",
        titel: "Die Springergabel",
        stellung: { weiss: "Kg1 Sb5", schwarz: "Ke8 Da8" },
        ziel: { art: "gewinn", mindestens: 9 },
        zuege: 2,
        auftrag: "Ziel: Greif König und Dame auf einmal an!",
        texte: [
          { wer: "eule", text: "Der Springer ist der Meister der Gabel! Er kann Figuren angreifen, ohne dass sie zurück angreifen können." },
          { wer: "eichhoernchen", text: "Spring so, dass du dem Wolfskönig Schach gibst und gleichzeitig die Wolfsdame angreifst!" },
        ],
        hinweis: "Das war keine Gabel. Such ein Feld, von dem aus der Springer König und Dame angreift.",
        danach: { wer: "eichhoernchen", text: "Der Wolfskönig musste fliehen. Jetzt schnapp dir die Dame!" },
        lob: { wer: "eule", text: "Springergabel! Ein kleiner Springer hat die mächtige Dame gewonnen." },
      },
      {
        art: "taktik",
        titel: "Ersticktes Matt",
        stellung: { weiss: "Kg1 Sg5", schwarz: "Kh8 Tg8 Lg7 Th7" },
        ziel: { art: "matt" },
        zuege: 1,
        texte: [
          { wer: "eule", text: "Schau mal: Der Wolfskönig ist ganz von seinen eigenen Wölfen eingeklemmt. Er kann sich nicht rühren!" },
          { wer: "eichhoernchen", text: "Gib ihm mit dem Springer Schach. Das ist gleich Schachmatt!" },
        ],
        hinweis: "Von dort gibt der Springer kein Schach. Welches Feld greift den Wolfskönig an?",
        lob: { wer: "eule", text: "Ersticktes Matt! Der Wolfskönig hatte vor lauter eigenen Wölfen keinen Platz mehr." },
      },
      {
        art: "sammeln",
        titel: "Zickzack",
        figur: { typ: "springer", feld: "b1" },
        sterne: ["d5", "c7", "d1"],
        woelfe: [
          {
            name: "Zickzack",
            figur: "S",
            sammelt: true,
            weg: ["h8", "g6", "f4", "d5", "f6", "e8", "c7", "a6", "c5"],
            frisst: "Hui! Ein Stern! Hopp, hopp, weiter geht's!",
          },
        ],
        texte: [
          { wer: "wolf", name: "Zickzack", text: "Hui! Hopp! Ich bin Zickzack! Ich hüpfe kreuz und quer und fresse alle Sterne!" },
          { wer: "eule", text: "Zickzack ist ein Wolfsspringer. Nach jedem deiner Züge springt er weiter. Die Pfoten zeigen seinen Weg." },
          { wer: "eichhoernchen", text: "Hol alle Sterne vor ihm! Aber überleg gut, welcher Stern zuerst dran ist." },
        ],
        hinweis: "Zickzack war schneller. Tipp: Der Stern neben dir läuft nicht weg. Hol zuerst die Sterne auf Zickzacks Weg!",
      },
    ],
  },

  {
    id: "bauer",
    name: "Der Bauer",
    icon: "bauer",
    wolf: "Trampel",
    abschluss: [
      { wer: "wolf", name: "Trampel", text: "Menno! Ich wollte doch eine Wolfsdame werden!" },
      { wer: "eule", text: "Fantastisch! Jetzt kennst du alle sechs Schachfiguren. Bald geht unser Abenteuer weiter, und dann befreien wir Hoppel!" },
    ],
    aufgaben: [
      {
        art: "sammeln",
        titel: "Der Bauer",
        figur: { typ: "bauer", feld: "e2" },
        sterne: ["e4", "e6"],
        texte: [
          { wer: "eule", text: "Das ist der Bauer, die kleinste Figur. Er geht immer nur geradeaus nach vorn, ein Feld. Zurück geht er nie!" },
          { wer: "eule", text: "Aber beim allerersten Zug darf er auch zwei Felder auf einmal gehen." },
          { wer: "eichhoernchen", text: "Hol beide Sterne mit so wenigen Zügen wie möglich!" },
        ],
      },
      {
        art: "sammeln",
        titel: "Schräg schlagen",
        figur: { typ: "bauer", feld: "d2" },
        baeume: ["d3", "e5"],
        woelfe: [{ feld: "e3" }, { feld: "f5" }],
        sterne: ["f7"],
        texte: [
          { wer: "eule", text: "Der Bauer zieht geradeaus, aber er schlägt schräg! Immer ein Feld schräg nach vorn." },
          { wer: "eule", text: "Und geradeaus kann er nicht schlagen. Steht dort etwas, ist er blockiert." },
          { wer: "eichhoernchen", text: "Fang beide Wölfe und hol den Stern!" },
        ],
      },
      {
        art: "antippen",
        titel: "Welche Wölfe kannst du schlagen?",
        stellung: { weiss: "Bc4 Bf4", schwarz: "Bb5 Td5 Lc5 Sg5 Lf5 De3 Te5" },
        ziele: schlagbarAlle("Bc4 Bf4", "Bb5 Td5 Lc5 Sg5 Lf5 De3 Te5"),
        texte: [
          { wer: "eule", text: "Jetzt hast du zwei Bauern. Die Wölfe haben auch Bauern, die genauso ziehen wie deine, nur in die andere Richtung." },
          { wer: "eichhoernchen", text: "Tippe alle Wölfe an, die einer deiner Bauern schlagen kann!" },
        ],
        hinweis: "Diesen Wolf kann kein Bauer schlagen. Bauern schlagen nur schräg nach vorn.",
      },
      {
        art: "sammeln",
        titel: "Die Umwandlung",
        figur: { typ: "bauer", feld: "b5" },
        sterne: ["b7", "h8"],
        texte: [
          { wer: "eule", text: "Jetzt kommt das Tollste: Schafft es ein Bauer bis ganz nach hinten, verwandelt er sich! Meistens in eine Dame." },
          { wer: "eichhoernchen", text: "Lauf mit dem Bauern nach hinten und hol dann mit deiner neuen Dame den zweiten Stern!" },
        ],
      },
      {
        art: "antippen",
        titel: "Freibauern",
        stellung: { weiss: "Ba4 Bc3 Be4 Bg3 Bh2", schwarz: "Bb6 Bc5 Bd5" },
        ziele: freibauern("Ba4 Bc3 Be4 Bg3 Bh2", "Bb6 Bc5 Bd5"),
        texte: [
          { wer: "eule", text: "Ein Freibauer ist ein Bauer, den kein Wolfsbauer aufhalten kann. Vor ihm steht kein Wolfsbauer, weder auf seiner Linie noch auf den Linien daneben." },
          { wer: "eule", text: "Freibauern sind gefährlich! Sie können bis nach hinten laufen und sich verwandeln." },
          { wer: "eichhoernchen", text: "Tippe alle deine Freibauern an!" },
        ],
        hinweis: "Das ist kein Freibauer. Vor ihm oder schräg vor ihm steht ein Wolfsbauer, der ihn aufhalten kann.",
      },
      {
        art: "taktik",
        titel: "Kleiner Bauer, große Beute",
        stellung: { weiss: "Kg1 Be4", schwarz: "Kg8 Td5 Lf5 Bc6" },
        ziel: { art: "gewinn", mindestens: 4 },
        zuege: 1,
        auftrag: "Ziel: Mach den besten Fang!",
        texte: [
          { wer: "eule", text: "Ein Bauer ist nur 1 Punkt wert. Wenn er einen Turm schlägt, ist das ein super Tausch, auch wenn der Turm beschützt ist!" },
          { wer: "eichhoernchen", text: "Dein Bauer kann zwei Wölfe schlagen. Welcher Fang lohnt sich mehr?" },
        ],
        hinweis: "Der Turm ist mehr wert als der Läufer. Selbst wenn der Wolfsbauer zurückschlägt, gewinnst du mehr.",
        lob: { wer: "eule", text: "Richtig! Bauer gegen Turm ist ein riesiger Gewinn für dich." },
      },
      {
        art: "taktik",
        titel: "Die Bauerngabel",
        stellung: { weiss: "Kh1 Bd3 Be3", schwarz: "Kh8 Lc5 Se5" },
        ziel: { art: "gewinn", mindestens: 2 },
        zuege: 2,
        auftrag: "Ziel: Greif zwei Wölfe mit einem Bauern an!",
        texte: [
          { wer: "eule", text: "Auch ein Bauer kann eine Gabel machen. Er greift dann zwei Wölfe gleichzeitig an, einen links und einen rechts." },
          { wer: "eichhoernchen", text: "Welcher Bauer kann so ziehen, dass er Läufer und Springer gleichzeitig angreift?" },
        ],
        hinweis: "Von dort greift dein Bauer nicht beide Wölfe an. Er schlägt schräg links und schräg rechts nach vorn.",
        danach: { wer: "eichhoernchen", text: "Ein Wolf ist geflüchtet. Schnapp dir den anderen!" },
        lob: { wer: "eule", text: "Bauerngabel! Der kleine Bauer hat einen großen Wolf erwischt." },
      },
      {
        art: "sammeln",
        titel: "Trampel",
        figur: { typ: "bauer", feld: "b2" },
        sterne: ["b8"],
        woelfe: [
          {
            name: "Trampel",
            figur: "B",
            unfangbar: true,
            weg: ["g6", "g5", "g4", "g3", "g2", "g1"],
            zielBild: "👑",
            entwischt: "Juhu! Ich bin unten angekommen und werde eine Wolfsdame!",
          },
        ],
        texte: [
          { wer: "wolf", name: "Trampel", text: "Stampf, stampf. Ich bin Trampel. Ich gehe immer nur geradeaus. Und gleich bin ich unten und werde eine Wolfsdame!" },
          { wer: "eule", text: "Trampel ist ein Wolfsbauer. Nach jedem deiner Züge geht er ein Feld weiter nach unten." },
          { wer: "eichhoernchen", text: "Sei schneller! Lauf mit deinem Bauern bis ganz nach oben, bevor Trampel unten bei der Krone ist!" },
        ],
        hinweis: "Trampel war schneller. Tipp: Beim allerersten Zug darf dein Bauer zwei Felder gehen!",
      },
    ],
  },

  {
    id: "matt",
    name: "Schach und Matt",
    icon: "koenig",
    wolf: "Schlauberger",
    abschluss: [
      { wer: "wolf", name: "Schlauberger", text: "Was? Du bist auf meine Falle nicht reingefallen? Du bist ja noch schlauer als ich!" },
      { wer: "eule", text: "Großartig! Jetzt kannst du Schachmatt setzen. Zum Schluss lernst du noch, wie man eine Partie richtig beginnt." },
    ],
    aufgaben: [
      {
        art: "antippen",
        titel: "Fluchtfelder",
        stellung: { weiss: "Kc1 Tf1 Lb1", schwarz: "Ke5" },
        ziele: fluchtfelder("Kc1 Tf1 Lb1", "Ke5"),
        texte: [
          { wer: "eule", text: "Um einen König matt zu setzen, musst du wissen, wohin er fliehen kann. Das sind seine Fluchtfelder." },
          { wer: "eichhoernchen", text: "Tippe alle Felder an, auf die der Wolfskönig noch ziehen darf!" },
        ],
        hinweis: "Auf dieses Feld darf der Wolfskönig nicht. Es wird von deinem Turm oder Läufer angegriffen.",
        lob: { wer: "eule", text: "Genau! Je weniger Fluchtfelder ein König hat, desto leichter wird das Matt." },
      },
      {
        art: "taktik",
        titel: "Grundreihenmatt",
        stellung: { weiss: "Kg1 Ta1 Bf2 Bg2 Bh2", schwarz: "Kg8 Bf7 Bg7 Bh7" },
        ziel: { art: "matt" },
        zuege: 1,
        texte: [
          { wer: "eule", text: "Der Wolfskönig steht ganz hinten. Seine eigenen Bauern versperren ihm den Weg nach vorn." },
          { wer: "eichhoernchen", text: "Setz ihn mit einem Zug matt!" },
        ],
        hinweis: "Der Wolfskönig kann noch fliehen. Greif ihn auf seiner hintersten Reihe an!",
        lob: { wer: "eule", text: "Grundreihenmatt! Darum lässt man seinem König immer ein Fluchtloch." },
      },
      {
        art: "taktik",
        titel: "Kussmatt",
        stellung: { weiss: "Ke6 Dh4", schwarz: "Ke8" },
        ziel: { art: "matt" },
        zuege: 1,
        texte: [
          { wer: "eule", text: "Beim Kussmatt steht deine Dame direkt vor dem Wolfskönig, ganz nah, wie für einen Kuss. Dein König beschützt sie." },
          { wer: "eichhoernchen", text: "Setz den Wolfskönig matt!" },
        ],
        hinweis: "Das ist kein Matt. Wo kann deine Dame stehen, beschützt von deinem König?",
        lob: { wer: "eule", text: "Schachmatt! Dame und König haben zusammengearbeitet." },
      },
      {
        art: "taktik",
        titel: "Dame und Läufer",
        stellung: { weiss: "Kg1 Dh5 Ld3", schwarz: "Kg8 Tf8 Bf7 Bg7" },
        ziel: { art: "matt" },
        zuege: 1,
        texte: [
          { wer: "eule", text: "Dein Läufer zielt genau auf das Feld vor dem Wolfskönig. Dort kann die Dame hin, und der Läufer beschützt sie." },
          { wer: "eichhoernchen", text: "Finde das Matt!" },
        ],
        hinweis: "Das ist kein Matt. Schau, welches Feld dein Läufer beschützt!",
        lob: { wer: "eule", text: "Schachmatt! Dame und Läufer sind ein starkes Team." },
      },
      {
        art: "taktik",
        titel: "Die Turmwalze",
        stellung: { weiss: "Ka1 Ta6 Tb5", schwarz: "Ke7" },
        ziel: { art: "matt" },
        zuege: 2,
        auftrag: "Ziel: Schachmatt in 2 Zügen!",
        texte: [
          { wer: "eule", text: "Zwei Türme können einen König Reihe für Reihe an den Rand schieben, wie eine Walze." },
          { wer: "eichhoernchen", text: "Ein Turm sperrt eine Reihe, der andere gibt Schach. Du hast zwei Züge!" },
        ],
        hinweis: "Der Wolfskönig ist entwischt. Schieb ihn mit Schach immer weiter nach hinten!",
        danach: { wer: "eichhoernchen", text: "Er musste nach hinten. Jetzt mach den Deckel drauf!" },
        lob: { wer: "eule", text: "Die Turmwalze! Zwei Türme, und der König hatte keine Chance." },
      },
      {
        art: "taktik",
        titel: "Vorsicht, Patt!",
        stellung: { weiss: "Kb6 Dc5", schwarz: "Ka8" },
        ziel: { art: "matt" },
        zuege: 1,
        texte: [
          { wer: "eule", text: "Aufgepasst! Wenn der Wolfskönig nicht im Schach steht, aber auch nicht mehr ziehen kann, heißt das Patt. Dann ist das Spiel unentschieden!" },
          { wer: "eichhoernchen", text: "Setz den Wolfskönig matt, aber mach kein Patt!" },
        ],
        hinweis: "Du musst Schach geben, und er darf nicht fliehen können.",
        lob: { wer: "eule", text: "Matt und kein Patt! Gib immer Schach, wenn du ihn ganz einsperrst." },
      },
      {
        art: "taktik",
        titel: "Schlauberger",
        stellung: { weiss: "Kg1 Te1 Te2 Lc3 Bf2 Bg2 Bh2", schwarz: "Kg8 Td8 Bf7 Bg7 Bh7 Da5" },
        namen: { g8: "Schlauberger" },
        ziel: { art: "matt" },
        zuege: 2,
        auftrag: "Ziel: Schachmatt in 2 Zügen!",
        texte: [
          { wer: "wolf", name: "Schlauberger", text: "Hehe, ich bin Schlauberger! Schau mal, meine Dame steht ganz allein da. Nimm sie dir doch!" },
          { wer: "eule", text: "Vorsicht, das ist eine Falle! Schlauberger will dich ablenken. Gibt es etwas Besseres als die Dame?" },
          { wer: "eichhoernchen", text: "Du hast zwei Türme auf der offenen Linie. Setz Schlauberger in zwei Zügen matt!" },
        ],
        hinweis: "Die Dame war nur ein Köder. Tipp: Gib mit einem Turm Schach auf der hintersten Reihe, auch wenn er geschlagen wird!",
        danach: { wer: "wolf", name: "Schlauberger", text: "Ha! Ich hab deinen Turm geschnappt!" },
        lob: { wer: "eule", text: "Super! Der erste Turm war ein Opfer, und der zweite hat Matt gesetzt. Matt ist immer wichtiger als eine Dame!" },
      },
    ],
  },

  {
    id: "eroeffnung",
    name: "Die Eröffnung",
    icon: "springer",
    wolf: "Graubart",
    abschluss: [
      { wer: "wolf", name: "Graubart", text: "Hm, hm. Du spielst die Eröffnung wie ein alter Meister. Ich bin beeindruckt." },
      { wer: "eule", text: "Fantastisch! Du kennst jetzt alle Figuren, Taktiken, Mattbilder und die Eröffnung. Als Nächstes lernst du, wie man mitten in der Partie klug plant." },
    ],
    aufgaben: [
      {
        art: "antippen",
        titel: "Die Grundstellung",
        stellung: GRUNDSTELLUNG,
        ziele: ["d1", "e1"],
        texte: [
          { wer: "eule", text: "So beginnt jede Schachpartie. In den Ecken stehen die Türme, daneben die Springer, dann die Läufer. In der Mitte stehen Dame und König, und davor alle Bauern." },
          { wer: "eule", text: "Ein Trick zum Merken: Die Dame steht immer auf ihrer eigenen Farbe. Die weiße Dame auf einem hellen Feld." },
          { wer: "eichhoernchen", text: "Tippe deine Dame und deinen König an!" },
        ],
        hinweis: "Das ist nicht deine Dame oder dein König. Sie stehen in der Mitte der hintersten Reihe.",
      },
      {
        art: "taktik",
        titel: "Ab in die Mitte",
        vorher: [],
        ziel: { art: "folge", schritte: [{ richtig: ["e2e4", "d2d4"], falsch: {
          "f2f3": "Lieber nicht! Dieser Bauer beschützt deinen König.",
          "g2g4": "Lieber nicht! Dieser Bauer beschützt deinen König.",
          "a2a4": "Am Rand passiert nicht viel. Die Mitte ist viel wichtiger!",
          "h2h4": "Am Rand passiert nicht viel. Die Mitte ist viel wichtiger!",
        } }] },
        auftrag: "Ziel: Ein guter erster Zug!",
        texte: [
          { wer: "eule", text: "Die erste Regel der Eröffnung: Kämpfe um die Mitte! Die vier Felder in der Mitte des Brettes sind die wichtigsten." },
          { wer: "eichhoernchen", text: "Zieh einen Bauern in die Mitte, am besten gleich zwei Felder weit!" },
        ],
        hinweis: "Das ist kein Bauer in der Mitte. Nimm einen der beiden Bauern vor Dame oder König!",
        lob: { wer: "eule", text: "Prima! Der Bauer in der Mitte macht Platz für Dame und Läufer." },
      },
      {
        art: "taktik",
        titel: "Springer raus",
        vorher: ["e2e4", "e7e5"],
        ziel: { art: "folge", schritte: [{ richtig: ["g1f3", "b1c3"], falsch: {
          "g1h3": "Ein Springer am Rand bringt Kummer und Schand! In der Mitte ist er viel stärker.",
          "b1a3": "Ein Springer am Rand bringt Kummer und Schand! In der Mitte ist er viel stärker.",
          "d1h5": "Die Dame ist zu wertvoll, um so früh rauszukommen. Erst die Springer und Läufer!",
          "d1f3": "Die Dame ist zu wertvoll, um so früh rauszukommen. Erst die Springer und Läufer!",
          "d1g4": "Die Dame ist zu wertvoll, um so früh rauszukommen. Erst die Springer und Läufer!",
        } }] },
        auftrag: "Ziel: Bring einen Springer ins Spiel!",
        texte: [
          { wer: "eule", text: "Die zweite Regel: Hol deine Figuren aus der Ecke! Das nennt man entwickeln. Springer und Läufer zuerst." },
          { wer: "eichhoernchen", text: "Bring einen Springer ins Spiel, Richtung Mitte!" },
        ],
        hinweis: "Zieh lieber einen Springer, und zwar in Richtung Mitte.",
        lob: { wer: "eule", text: "Sehr gut! Von dort schaut der Springer auf die Mitte." },
      },
      {
        art: "taktik",
        titel: "Läufer raus",
        vorher: ["e2e4", "e7e5", "g1f3", "b8c6"],
        ziel: { art: "folge", schritte: [{ richtig: ["f1c4", "f1b5"], falsch: {
          "f1e2": "Erlaubt, aber dort ist der Läufer etwas schüchtern. Such ein Feld, von dem aus er mehr angreift!",
          "f1d3": "Lieber nicht: Dort versperrt der Läufer den Bauern vor deiner Dame.",
        } }] },
        auftrag: "Ziel: Bring einen Läufer ins Spiel!",
        texte: [
          { wer: "eule", text: "Jetzt ist der Läufer dran. Am besten zielt er auf die Seite des Wolfskönigs." },
          { wer: "eichhoernchen", text: "Bring deinen Läufer auf ein starkes Feld!" },
        ],
        hinweis: "Zieh den Läufer, der schon frei ist, auf ein Feld, von dem aus er weit schaut.",
        lob: { wer: "eule", text: "Toll! Jetzt ist zwischen deinem König und dem Turm alles frei. Das brauchst du gleich." },
      },
      {
        art: "taktik",
        titel: "Die Rochade",
        vorher: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5"],
        ziel: { art: "folge", schritte: [{ richtig: ["e1g1"] }] },
        auftrag: "Ziel: Bring deinen König in Sicherheit!",
        texte: [
          { wer: "eule", text: "Die dritte Regel: Bring deinen König in Sicherheit! Dafür gibt es einen Spezialzug, die Rochade." },
          { wer: "eule", text: "Der König geht zwei Felder zur Seite zum Turm, und der Turm springt über ihn drüber. Das geht nur, wenn beide noch nie gezogen haben und nichts dazwischen steht." },
          { wer: "eichhoernchen", text: "Tippe deinen König an und zieh ihn zwei Felder nach rechts!" },
        ],
        hinweis: "Tippe den König an. Er darf jetzt zwei Felder nach rechts, das ist die Rochade.",
        lob: { wer: "eule", text: "Rochade! Dein König sitzt jetzt sicher in der Ecke, und der Turm ist bereit zum Kämpfen." },
      },
      {
        art: "taktik",
        titel: "Das Schäfermatt",
        vorher: ["e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "g8f6"],
        ziel: { art: "matt" },
        zuege: 1,
        texte: [
          { wer: "eule", text: "Es gibt einen berühmten Trick, das Schäfermatt. Dame und Läufer greifen zusammen ein schwaches Feld an, gleich neben dem König." },
          { wer: "eichhoernchen", text: "Der Wolf hat nicht aufgepasst. Setz ihn sofort matt!" },
        ],
        hinweis: "Das ist kein Matt. Dame und Läufer zielen beide auf dasselbe Feld neben dem Wolfskönig.",
        lob: { wer: "eule", text: "Schäfermatt! Das klappt nur, wenn der Gegner nicht aufpasst. Darum musst du es selbst immer verhindern." },
      },
      {
        art: "taktik",
        titel: "Schäfermatt verhindern",
        vorher: ["e2e4", "e7e5", "f1c4", "f8c5", "b1c3", "d8h4"],
        ziel: { art: "sicher" },
        zuege: 1,
        auftrag: "Ziel: Verhindere das Matt!",
        texte: [
          { wer: "eichhoernchen", text: "Oh nein! Jetzt versucht der Wolf das Schäfermatt bei dir!" },
          { wer: "eule", text: "Wolfsdame und Wolfsläufer zielen beide auf das Feld neben deinem König. Beschütze es oder vertreibe die Dame!" },
        ],
        hinweis: "Jetzt kann der Wolf dich matt setzen. Schau, welches Feld neben deinem König Dame und Läufer angreifen!",
        lob: { wer: "eule", text: "Gerettet! Wer die Züge des Gegners beachtet, fällt auf das Schäfermatt nicht herein." },
      },
      {
        art: "taktik",
        titel: "Graubart",
        vorher: [],
        ziel: {
          art: "folge",
          schritte: [
            {
              richtig: ["e2e4"],
              hinweis: "Fang mit dem Bauern vor deinem König an. Zwei Felder nach vorn in die Mitte!",
              antwort: { "*": "e7e5" },
            },
            {
              text: { wer: "eichhoernchen", text: "Jetzt den Springer auf der Königsseite raus, in Richtung Mitte!" },
              richtig: ["g1f3"],
              hinweis: "Nimm den Springer, der neben deinem König steht, und spring Richtung Mitte.",
              antwort: { "*": "b8c6" },
            },
            {
              text: { wer: "eichhoernchen", text: "Jetzt der Läufer! Er muss raus, damit dein König rochieren kann." },
              richtig: ["f1c4", "f1b5", "f1e2", "f1d3"],
              falsch: { "f1a6": "Dort kann ihn ein Wolfsbauer schlagen!" },
              hinweis: "Zieh den Läufer, der neben deinem König steht.",
              antwort: { "*": ["f8c5", "g8f6"] },
            },
            {
              text: { wer: "eichhoernchen", text: "Und zum Schluss: König in Sicherheit!" },
              richtig: ["e1g1"],
              hinweis: "Jetzt ist der Weg frei für die Rochade. Zieh den König zwei Felder nach rechts!",
            },
          ],
        },
        auftrag: "Ziel: Spiel eine ganze Eröffnung!",
        texte: [
          { wer: "wolf", name: "Graubart", text: "Soso. Ich bin Graubart, der älteste Wolf im Rudel. Ich kenne jede Eröffnung. Mal sehen, ob du die Regeln kennst." },
          { wer: "eule", text: "Denk an die drei Regeln: Mitte, Figuren entwickeln, König in Sicherheit!" },
          { wer: "eichhoernchen", text: "Fang mit einem Bauern in der Mitte an!" },
        ],
        hinweis: "Das passt gerade nicht. Denk an die drei Regeln der Eröffnung!",
        lob: { wer: "eule", text: "Perfekt gespielt! Mitte, Springer, Läufer, Rochade. Genau so beginnt ein Meister." },
      },
    ],
  },

  {
    id: "mittendrin",
    name: "Mittendrin",
    icon: "dame",
    wolf: "Grübel",
    abschluss: [
      { wer: "wolf", name: "Grübel", text: "Hmmm. Hmmm. Dein Plan war besser als meiner. Das muss ich mir gut merken." },
      { wer: "eule", text: "Großartig! Jetzt spielst du nicht nur Züge, sondern hast einen Plan. Genau das machen Schachmeister." },
    ],
    aufgaben: [
      {
        art: "taktik",
        titel: "Offene Linien",
        stellung: { weiss: "Kg1 Ta1 Tf1 Ba2 Bb2 Bc3 Bf2 Bg2 Bh2", schwarz: "Kg8 Ta8 Tf8 Ba7 Bb7 Bc6 Bf7 Bg7 Bh7" },
        ziel: { art: "folge", schritte: [{ richtig: ["a1d1", "a1e1", "f1d1", "f1e1"] }] },
        auftrag: "Ziel: Stell einen Turm auf eine offene Linie!",
        texte: [
          { wer: "eule", text: "Ein berühmter Schachmeister, Aron Nimzowitsch, hat viele kluge Regeln für die Mitte der Partie aufgeschrieben. Die erste: Türme gehören auf offene Linien!" },
          { wer: "eule", text: "Eine offene Linie ist eine Linie ganz ohne Bauern. Dort kann der Turm weit nach vorn schauen." },
          { wer: "eichhoernchen", text: "Welche Linien sind ganz frei? Stell einen Turm dorthin!" },
        ],
        hinweis: "Auf dieser Linie stehen noch Bauern. Such eine Linie, auf der gar kein Bauer steht!",
        lob: { wer: "eule", text: "Genau! Auf der offenen Linie kann dein Turm bis ins Lager der Wölfe vordringen." },
      },
      {
        art: "taktik",
        titel: "Die siebte Reihe",
        stellung: { weiss: "Kg1 Td1 Bf2 Bg2 Bh2", schwarz: "Kf8 Ba7 Bb7 Bc7 Bf7 Bg7 Bh7" },
        ziel: { art: "gewinn", mindestens: 1 },
        zuege: 2,
        auftrag: "Ziel: Fahr auf die siebte Reihe und hol einen Bauern!",
        texte: [
          { wer: "eule", text: "Die zweite Regel: Ein Turm auf der siebten Reihe ist sehr stark. Dort stehen die Wolfsbauern, und die greift er alle auf einmal an!" },
          { wer: "eichhoernchen", text: "Fahr mit dem Turm über die offene Linie auf die siebte Reihe!" },
        ],
        hinweis: "Fahr über die offene Linie ganz nach vorn auf die Reihe mit den Wolfsbauern, aber nicht bis ganz hinten.",
        danach: { wer: "eichhoernchen", text: "Der Wolf kann nicht alle Bauern schützen. Schnapp dir einen ungeschützten!" },
        lob: { wer: "eule", text: "Super! Ein Turm auf der siebten Reihe frisst Bauern wie ein hungriger Wolf." },
      },
      {
        art: "taktik",
        titel: "Der Vorposten",
        stellung: { weiss: "Kg1 Sc3 Bc4 Be4 Bg2 Bh2", schwarz: "Kg8 Le7 Ba6 Bb7 Bd6 Bg7 Bh7" },
        ziel: { art: "folge", schritte: [{ richtig: ["c3d5"], falsch: {
          "c3b5": "Dort vertreibt dich der Wolfsbauer auf a6 sofort wieder.",
        } }] },
        auftrag: "Ziel: Bring deinen Springer auf den Vorposten!",
        texte: [
          { wer: "eule", text: "Ein Vorposten ist ein Feld weit vorn, das ein eigener Bauer beschützt und das kein Wolfsbauer angreifen kann. Dort steht ein Springer wie eine Burg!" },
          { wer: "eichhoernchen", text: "Finde das Feld, das deine Bauern beschützen und das kein Wolfsbauer erreichen kann. Spring hin!" },
        ],
        hinweis: "Das ist kein Vorposten. Such ein Feld weit vorn, das deine Bauern beschützen.",
        lob: { wer: "eule", text: "Ein Springer auf dem Vorposten! Kein Wolfsbauer kann ihn vertreiben, und er schaut in alle Richtungen." },
      },
      {
        art: "taktik",
        titel: "Die Blockade",
        stellung: { weiss: "Kg1 Sf2 Bg2 Bh2", schwarz: "Kg8 Bd4 Bg7 Bh7" },
        ziel: { art: "folge", schritte: [{ richtig: ["f2d3"], falsch: {
          "f2e4": "Fast! Aber stell dich direkt vor den Bauern, dann kann er gar nicht mehr laufen.",
        } }] },
        auftrag: "Ziel: Halte den Wolfs-Freibauern auf!",
        texte: [
          { wer: "eule", text: "Ein Wolfs-Freibauer will nach unten laufen und sich verwandeln. Nimzowitsch sagt: Einen Freibauern muss man blockieren!" },
          { wer: "eule", text: "Am besten stellt man einen Springer direkt vor den Bauern. Dann kommt der Bauer nicht weiter, und der Springer steht dort sicher." },
          { wer: "eichhoernchen", text: "Stell deinen Springer direkt vor den Wolfsbauern!" },
        ],
        hinweis: "Das hält den Bauern nicht auf. Stell den Springer genau auf das Feld vor dem Wolfsbauern!",
        lob: { wer: "eule", text: "Blockiert! Der Wolfsbauer steckt fest, und dein Springer ist dort sicher." },
      },
      {
        art: "taktik",
        titel: "Die schlechteste Figur",
        stellung: { weiss: "Kg1 Sa3 Le2 Bf2 Bg2 Bh2", schwarz: "Kg8 Lb7 Ba6 Bf7 Bg7 Bh7" },
        ziel: { art: "folge", schritte: [{ richtig: ["a3c4"], falsch: {
          "a3b5": "Dort vertreibt dich der Wolfsbauer sofort wieder.",
          "a3c2": "Besser, aber dort ist er noch weit weg von der Mitte.",
          "a3b1": "Jetzt steht er sogar noch weiter hinten!",
        } }] },
        auftrag: "Ziel: Verbessere deine schlechteste Figur!",
        texte: [
          { wer: "eule", text: "Ein guter Tipp für die Mitte der Partie: Schau, welche deiner Figuren am schlechtesten steht. Und dann verbessere sie!" },
          { wer: "eichhoernchen", text: "Welche Figur steht ganz am Rand und hat kaum etwas zu tun? Bring sie Richtung Mitte!" },
        ],
        hinweis: "Diese Figur steht schon ganz gut. Welche Figur steht ganz am Rand?",
        lob: { wer: "eule", text: "Prima! Vom Rand in die Mitte. Jetzt hilft der Springer endlich mit." },
      },
      {
        art: "taktik",
        titel: "Was will der Wolf?",
        stellung: { weiss: "Ke1 Ta1 Th1 Bf2 Bg2 Bh2", schwarz: "Kg8 Sb4 Bf7 Bg7 Bh7" },
        ziel: { art: "sicher" },
        zuege: 2,
        auftrag: "Ziel: Verhindere den Plan des Wolfs!",
        texte: [
          { wer: "eule", text: "Nimzowitsch hatte noch eine Lieblingsregel: Frag dich vor jedem Zug, was der Gegner vorhat. Dann verhindere es! Das nennt man Prophylaxe." },
          { wer: "eichhoernchen", text: "Der Wolfsspringer plant etwas Gemeines. Was will er? Mach einen Zug, der das verhindert!" },
        ],
        hinweis: "Der Wolfsspringer wollte eine Gabel machen: Schach und gleichzeitig deinen Turm angreifen. Schau, wohin er springen kann!",
        lob: { wer: "eule", text: "Prophylaxe! Du hast den Plan des Wolfs durchschaut, bevor er passieren konnte." },
      },
      {
        art: "taktik",
        titel: "Tauschen, wenn du vorne bist",
        stellung: { weiss: "Kg1 Td1 Lc4 Bf2 Bg2 Bh2", schwarz: "Ke8 Td8 Bf7 Bg7 Bh7" },
        ziel: { art: "folge", schritte: [{
          richtig: ["d1d8"],
          hinweis: "Du hast einen Läufer mehr. Biete dem Wolf den Turmtausch an!",
          antwort: { "d1d8": "e8d8" },
          danach: { wer: "eichhoernchen", text: "Der Wolfskönig hat zurückgeschlagen. Turm gegen Turm, das war ein Tausch!" },
        }] },
        auftrag: "Ziel: Tausch die Türme!",
        texte: [
          { wer: "eule", text: "Tauschen heißt: Du schlägst eine Wolfsfigur, und der Wolf schlägt dafür eine gleich wertvolle Figur von dir. Danach haben beide eine Figur weniger." },
          { wer: "eule", text: "Du hast einen Läufer mehr als der Wolf. Dann gilt: Tausche Figuren! Je weniger Figuren auf dem Brett sind, desto mehr zählt dein Läufer." },
          { wer: "eichhoernchen", text: "Schlag den Wolfsturm. Keine Angst, wenn er zurückschlägt!" },
        ],
        lob: { wer: "eule", text: "Richtig getauscht! Jetzt hat der Wolf nur noch König und Bauern. Dein Läufer ist allein auf dem Brett und entscheidet das Spiel." },
      },
      {
        art: "taktik",
        titel: "Grübel",
        stellung: { weiss: "Kg1 Ta1 Bf2 Bg2 Bh3", schwarz: "Kg8 Tc8 Ba7 Bb7 Bf7 Bg7 Bh7" },
        namen: { g8: "Grübel" },
        ziel: {
          art: "folge",
          schritte: [
            {
              richtig: ["a1d1", "a1e1"],
              falsch: { "a1c1": "Auf der c-Linie steht schon ein Wolfsturm. Such eine ganz freie Linie!" },
              hinweis: "Schritt 1: Stell deinen Turm auf eine offene Linie, auf der niemand steht!",
              antwort: { "*": "a7a6" },
            },
            {
              text: { wer: "eichhoernchen", text: "Schritt 2: Jetzt auf die siebte Reihe!" },
              richtig: ["d1d7", "e1e7"],
              falsch: { "d1d8": "Dort schlägt dich der Wolfsturm. Bleib eine Reihe davor!", "e1e8": "Dort schlägt dich der Wolfsturm. Bleib eine Reihe davor!" },
              hinweis: "Fahr auf die Reihe, auf der die Wolfsbauern stehen.",
              antwort: { "*": "h7h6" },
            },
            {
              text: { wer: "eichhoernchen", text: "Schritt 3: Schnapp dir einen Bauern, den niemand beschützt!" },
              richtig: ["d7b7", "e7b7"],
              falsch: { "d7f7": "Vorsicht! Den Bauern auf f7 beschützt der Wolfskönig.", "e7f7": "Vorsicht! Den Bauern auf f7 beschützt der Wolfskönig." },
              hinweis: "Such einen Wolfsbauern auf der siebten Reihe, den niemand beschützt.",
            },
          ],
        },
        auftrag: "Ziel: Ein Plan in drei Schritten!",
        texte: [
          { wer: "wolf", name: "Grübel", text: "Hmmm. Ich bin Grübel. Ich denke immer drei Züge voraus. Hast du überhaupt einen Plan?" },
          { wer: "eule", text: "Zeig ihm einen guten Plan: Erst der Turm auf die offene Linie, dann auf die siebte Reihe, dann holst du dir dort einen Bauern!" },
          { wer: "eule", text: "Und schau: Dein Bauer auf h3 hat deinem König ein Fluchtloch gemacht. So kann dir kein Grundreihenmatt passieren, wenn dein Turm nach vorn fährt." },
        ],
        hinweis: "Denk an den Plan: offene Linie, siebte Reihe, Bauern einsammeln.",
        lob: { wer: "eule", text: "Ein Plan in drei Schritten, genau wie ein Meister! Offene Linie, siebte Reihe, Bauer gewonnen." },
      },
    ],
  },

  {
    id: "endspiel",
    name: "Das Endspiel",
    icon: "turm",
    wolf: "Frostpfote",
    abschluss: [
      { wer: "wolf", name: "Frostpfote", text: "Brrr. Du hast einfach gewartet, und ich musste in die Falle laufen. Eiskalt gespielt!" },
      { wer: "eule", text: "Wunderbar! Wer die Mattbilder so oft geübt hat, findet sie in jeder Partie. Jetzt bist du bereit für den Ober-Wolf!" },
    ],
    aufgaben: [
      // --- Matt mit der Dame (Matt in 1) ---
      mattUebung("Damenmatt 1", "Kf6 Db2", "Kf8", 1, [
        ole("Im Endspiel sind nur noch wenige Figuren übrig. Jetzt üben wir die wichtigsten Mattbilder, immer wieder, bis du sie im Schlaf kannst."),
        ole("Zuerst die Dame: Sie gibt Schach, und dein König bewacht die Felder, auf die der Wolfskönig fliehen will."),
        flitz("Setz den Wolfskönig mit der Dame matt!"),
      ], "Der Wolfskönig kann noch fliehen. Wo bewacht dein König die Fluchtfelder?"),
      mattUebung("Damenmatt 2", "Kf3 De2", "Kh1", 1, [
        flitz("Noch ein Damenmatt! Diesmal sitzt der Wolfskönig in der Ecke."),
      ], "Tipp: Die Dame darf ganz nah an den Wolfskönig, wenn dein König sie beschützt."),
      mattUebung("Damenmatt 3", "Kc1 Df6", "Ka2", 1, [
        flitz("Und noch eins, in der anderen Ecke!"),
      ], "Tipp: Stell die Dame direkt neben den Wolfskönig, dorthin, wo dein König sie beschützt."),
      mattUebung("Damenmatt 4", "Kf5 Dd7", "Kh5", 1, [
        flitz("Jetzt steht der Wolfskönig am Rand. Findest du das Matt?"),
      ], "Der Wolfskönig kann noch fliehen. Greif ihn so an, dass dein König die letzten Felder bewacht."),

      // --- Matt mit dem Turm (Matt in 1) ---
      mattUebung("Turmmatt 1", "Kd3 Th2", "Kd1", 1, [
        ole("Jetzt der Turm. Das Turmmatt klappt nur am Rand: Die Könige stehen sich gegenüber, und der Turm gibt am Rand Schach."),
        flitz("Setz den Wolfskönig mit dem Turm matt!"),
      ], "Der Wolfskönig kann noch fliehen. Gib Schach auf seiner Randreihe!"),
      mattUebung("Turmmatt 2", "Kc7 Th6", "Ka8", 1, [
        flitz("Noch ein Turmmatt, diesmal in der Ecke!"),
      ], "Tipp: Der Turm muss den Wolfskönig auf seiner Linie oder Reihe am Rand angreifen."),
      mattUebung("Turmmatt 3", "Kf6 Td1", "Kh6", 1, [
        flitz("Und am rechten Rand. Wo gibt der Turm Matt?"),
      ], "Tipp: Dein König steht dem Wolfskönig fast gegenüber. Jetzt Schach am Rand!"),
      mattUebung("Turmmatt 4", "Kg3 Td5", "Kg1", 1, [
        flitz("Ein letztes Turmmatt in 1. Du schaffst das!"),
      ], "Tipp: Die Könige stehen sich gegenüber. Gib Schach auf der untersten Reihe!"),

      // --- Vorsicht, Patt! ---
      mattUebung("Kein Patt 1", "Ka6 Da2", "Ka8", 1, [
        ole("Erinnerst du dich? Wenn der Wolfskönig nicht ziehen kann, aber auch nicht im Schach steht, ist es Patt. Dann ist das Spiel nur unentschieden!"),
        flitz("Hier lauern viele Patt-Fallen. Setz matt, und zwar mit Schach!"),
      ], "Du musst Schach geben, sonst ist es Patt oder er entwischt."),
      mattUebung("Kein Patt 2", "Kh3 Dd8", "Kh1", 1, [
        flitz("Noch eine Patt-Falle! Gib Schach und lass ihm kein Feld."),
      ], "Gib Schach! Und schau, dass der Wolfskönig kein freies Feld mehr hat."),
      mattUebung("Kein Patt 3", "Kf8 Db6", "Kh8", 1, [
        flitz("Die letzte Patt-Falle. Pass gut auf!"),
      ], "Gib Schach! Und schau, dass der Wolfskönig kein freies Feld mehr hat."),

      // --- Lauf, Bauer, lauf! ---
      {
        art: "taktik", titel: "Lauf, Bauer, lauf! 1",
        stellung: { weiss: "Kh1 Bc6", schwarz: "Kf7" },
        ziel: { art: "gewinn", mindestens: 8 }, zuege: 2,
        auftrag: "Ziel: Mach aus dem Bauern eine Dame!",
        texte: [
          ole("Im Endspiel kann ein Bauer zur Dame werden. Dann gibt es ein Wettrennen: Schafft es der Bauer nach hinten, bevor der Wolfskönig ihn einholt?"),
          ole("Zähle die Züge! Dein Bauer braucht 2 Züge bis nach hinten. Der Wolfskönig braucht 3, um ihn zu erwischen. Wenn du sofort losläufst, ist er genau einen Zug zu spät!"),
          flitz("Lauf los, und verschwende keinen einzigen Zug!"),
        ],
        hinweis: "Jeder Zug zählt! Wenn du nicht sofort mit dem Bauern losläufst, holt der Wolfskönig ihn ein.",
        danach: flitz("Er kommt näher! Weiter, ganz nach hinten!"),
        lob: ole("Geschafft, um einen Zug! Der Wolfskönig war ganz knapp zu langsam."),
      },
      {
        art: "taktik", titel: "Lauf, Bauer, lauf! 2",
        stellung: { weiss: "Ka1 Bf6", schwarz: "Kc5" },
        ziel: { art: "gewinn", mindestens: 8 }, zuege: 2,
        auftrag: "Ziel: Mach aus dem Bauern eine Dame!",
        texte: [flitz("Diesmal kommt der Wolfskönig von der anderen Seite. Zähl die Züge: Wer ist schneller?")],
        hinweis: "Jeder Zug zählt! Wenn du nicht sofort mit dem Bauern losläufst, holt der Wolfskönig ihn ein.",
        danach: flitz("Er kommt näher! Weiter, ganz nach hinten!"),
        lob: ole("Wieder um einen Zug gewonnen! Zählen lohnt sich."),
      },
      {
        art: "taktik", titel: "Lauf, Bauer, lauf! 3",
        stellung: { weiss: "Kh1 Bd5", schwarz: "Kh6" },
        ziel: { art: "gewinn", mindestens: 8 }, zuege: 3,
        auftrag: "Ziel: Mach aus dem Bauern eine Dame!",
        texte: [
          flitz("Jetzt ein langes Rennen! Dein Bauer braucht 3 Züge. Der Wolfskönig braucht 4, um ihn einzuholen."),
        ],
        hinweis: "Jeder Zug zählt! Wenn du nicht sofort mit dem Bauern losläufst, holt der Wolfskönig ihn ein.",
        danach: flitz("Er kommt näher! Weiter, nicht stehen bleiben!"),
        lob: ole("Das lange Rennen gewonnen! Der Wolfskönig ist dem Bauern die ganze Zeit hinterhergelaufen und kam doch zu spät."),
      },

      // --- Matt durch Umwandlung ---
      mattUebung("Matt durch Umwandlung 1", "Ka6 Bd7", "Ka8", 1, [
        ole("Manchmal setzt die neue Dame sofort matt! Dann verwandelt sich der Bauer, und es ist gleich Schachmatt."),
        flitz("Verwandle deinen Bauern und setz matt!"),
      ], "Lauf mit dem Bauern bis ganz nach hinten. Die neue Dame gibt Matt."),
      mattUebung("Matt durch Umwandlung 2", "Ke6 Bg7", "Ke8", 1, [
        flitz("Nochmal: Welcher Zug wird zum Matt?"),
      ], "Lauf mit dem Bauern bis ganz nach hinten. Die neue Dame gibt Matt."),
      mattUebung("Matt durch Umwandlung 3", "Kf5 Be7 Ta7", "Kg8", 1, [
        flitz("Diesmal hilft dein Turm mit. Findest du das Matt?"),
      ], "Dein Turm sperrt schon eine Reihe ab. Jetzt verwandle den Bauern mit Schach!"),

      // --- Matt in 2: Turmwalze ---
      mattUebung("Turmwalze 1", "Kc8 Ta2 Td2", "Kf8", 2, [
        ole("Jetzt Matt in 2 Zügen. Erinnerst du dich an die Turmwalze? Ein Turm sperrt eine Reihe, der andere gibt Schach."),
        flitz("Walz den Wolfskönig an den Rand!"),
      ], "Sperr zuerst mit einem Turm die Reihe vor dem Wolfskönig ab.", { danach: flitz("Jetzt der Deckel drauf!") }),
      mattUebung("Turmwalze 2", "Kf4 Tb1 Tc6", "Kf7", 2, [
        flitz("Noch eine Turmwalze! Zwei Züge hast du."),
      ], "Sperr zuerst mit einem Turm die Reihe vor dem Wolfskönig ab.", { danach: flitz("Jetzt der Deckel drauf!") }),
      mattUebung("Turmwalze 3", "Ka2 Tc2 Tf4", "Ka5", 2, [
        flitz("Diesmal am linken Rand. Wie geht die Walze hier?"),
      ], "Sperr zuerst mit einem Turm die Linie neben dem Wolfskönig ab.", { danach: flitz("Jetzt der Deckel drauf!") }),

      // --- Matt in 2: Treppenmatt mit Dame und Turm ---
      mattUebung("Treppenmatt 1", "Kc8 Ta2 Dd2", "Kf8", 2, [
        ole("Mit Dame und Turm geht die Walze genauso: Einer sperrt ab, der andere setzt matt."),
        flitz("Setz den Wolfskönig in zwei Zügen matt!"),
      ], "Sperr zuerst eine Reihe ab, damit der Wolfskönig nicht nach vorn kann.", { danach: flitz("Jetzt der Deckel drauf!") }),
      mattUebung("Treppenmatt 2", "Kg1 Td4 Dg6", "Kb7", 2, [
        flitz("Noch ein Treppenmatt!"),
      ], "Sperr zuerst eine Reihe ab, damit der Wolfskönig nicht nach vorn kann.", { danach: flitz("Jetzt der Deckel drauf!") }),

      // --- Matt in 2: Der König hilft ---
      mattUebung("Der König hilft 1", "Ka4 Da8", "Ka1", 2, [
        ole("Ganz wichtig im Endspiel: Dein König muss mithelfen! Manchmal ist der beste erste Zug ein Königszug."),
        flitz("Bring deinen König näher, dann setzt die Dame matt!"),
      ], "Die Dame allein schafft es nicht. Hol zuerst deinen König näher heran!", { danach: flitz("Jetzt ist dein König nah genug. Matt!") }),
      mattUebung("Der König hilft 2", "Ke4 Dg5", "Kh1", 2, [
        flitz("Wieder darf zuerst dein König ran. Wohin?"),
      ], "Die Dame allein schafft es nicht. Hol zuerst deinen König näher heran!", { danach: flitz("Jetzt ist dein König nah genug. Matt!") }),
      mattUebung("Der König hilft 3", "Kh5 Ta5", "Kh8", 2, [
        flitz("Diesmal mit dem Turm. Erst der König, dann der Turm!"),
      ], "Stell deinen König dem Wolfskönig gegenüber, dann gibt der Turm Matt.", { danach: flitz("Die Könige stehen sich gegenüber. Jetzt Matt mit dem Turm!") }),

      // --- Frostpfote ---
      mattUebung("Frostpfote", "Ke6 Ta2", "Kf8", 2, [
        { wer: "wolf", name: "Frostpfote", text: "Brrr, ich bin Frostpfote. Hier im Winterwald setzt mich keiner matt. Mein König hat genug Platz!" },
        ole("Eine knifflige Aufgabe: Manchmal muss man nicht angreifen, sondern abwarten. Sperr dem Wolfskönig erst ein Fluchtfeld ab."),
        flitz("Matt in 2 Zügen! Denk gut nach."),
      ], "Schach geben hilft hier noch nicht. Sperr zuerst mit dem Turm eine Linie ab, sodass der Wolfskönig nur noch zu deinem König hin kann.", {
        namen: { f8: "Frostpfote" },
        danach: { wer: "wolf", name: "Frostpfote", text: "Oh. Ich kann nur noch hierhin." },
        lob: ole("Eiskalt gewartet! Der Wolfskönig musste vor deinen König laufen, und dann war es Matt."),
      }),
    ],
  },
];

/** Stationen, die noch kommen – auf der Karte als „bald“ zu sehen */
export const KOMMENDE = [
  { name: "Sonderregeln" },
];
