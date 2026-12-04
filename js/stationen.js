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
import { stellung, angriffeVon, angreifer, angegriffen, koenigFeld } from "./schach.js";

const ohne = (liste, f) => liste.filter((x) => x !== f);

/** Wolfsfiguren, die die weiße Figur auf `von` schlagen könnte */
function schlagbar(weiss, schwarz, von) {
  const { brett } = stellung(weiss, schwarz);
  return angriffeVon(brett, von, brett[von]).filter((f) => brett[f]?.[0] === "s");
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
        stellung: { weiss: "Kg1 Dd1 Td2", schwarz: "Kg8 Ld5 Tc5" },
        ziel: { art: "gewinn", mindestens: 3 },
        zuege: 1,
        auftrag: "Ziel: Gewinne den Wolfsläufer!",
        texte: [
          { wer: "eule", text: "Der Wolfsläufer wird von deinem Turm und deiner Dame angegriffen. Beschützt wird er nur von einem Wolfsturm." },
          { wer: "eule", text: "Zähle: Zwei Angreifer gegen einen Beschützer. Dann schlägt man zuerst mit der Figur, die weniger wert ist!" },
          { wer: "eichhoernchen", text: "Mit welcher Figur schlägst du zuerst?" },
        ],
        hinweis: "Schlägt zuerst deine Dame, schnappt sich der Wolfsturm die Dame. Nimm lieber zuerst den Turm!",
        lob: { wer: "eule", text: "Richtig gezählt! Schlägt der Wolfsturm zurück, schlägt deine Dame ihn. Du gewinnst so oder so." },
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
];

/** Stationen, die noch kommen – auf der Karte als „bald“ zu sehen */
export const KOMMENDE = [
  { name: "Der Springer", wolf: "Zickzack" },
  { name: "Der Bauer", wolf: "Trampel" },
  { name: "Schach und Matt", wolf: "Schlauberger" },
  { name: "Sonderregeln" },
];
