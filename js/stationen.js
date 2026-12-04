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

import { reihe, linie, diagonaleZwischen } from "./regeln.js";

const ohne = (liste, f) => liste.filter((x) => x !== f);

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
        baeume: ["a4", "d2"],
        sterne: ["h1"],
        woelfe: [
          {
            name: "Schnüffel",
            weg: ["h6", "g6", "f6", "e6", "d6", "c6", "b6", "a6"],
            gefangen: "Menno! Na gut, ich geh ja schon zurück in den Wald.",
            entwischt: "Hihi, zu langsam! Ich bin im Wald!",
          },
        ],
        texte: [
          { wer: "wolf", name: "Schnüffel", text: "Schnupper, schnupper. Ich bin Schnüffel! Ich hab immer Hunger. Und mich fängt keiner!" },
          { wer: "eule", text: "Schnüffel läuft nach jedem deiner Züge ein Feld weiter. Die Pfoten zeigen seinen Weg. Fang ihn, bevor er den Wald erreicht!" },
          { wer: "eichhoernchen", text: "Und vergiss den Stern nicht!" },
        ],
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
      { wer: "eule", text: "Großartig! Du kennst jetzt den Turm und den Läufer. Bald geht unsere Reise weiter: mit der Dame!" },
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
];

/** Stationen, die noch kommen – auf der Karte als „bald“ zu sehen */
export const KOMMENDE = [
  { name: "Die Dame", wolf: "Prahlhans" },
  { name: "Der König", wolf: "Grummel" },
  { name: "Der Springer", wolf: "Zickzack" },
  { name: "Der Bauer", wolf: "Trampel" },
  { name: "Schlagen und Schützen" },
  { name: "Schach und Matt", wolf: "Schlauberger" },
  { name: "Sonderregeln" },
];
