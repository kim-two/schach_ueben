// Eigene Aufnahmen: Satz (genau wie in stationen.js) → Audiodatei.
// Gibt es für einen Satz eine Aufnahme, wird sie abgespielt; sonst liest die Gerätestimme vor.
// Neue Aufnahmen hier eintragen und in DATEIEN in sw.js.
// ElevenLabs-Aufnahmen werden nur zugeschnitten und in der Lautstärke angeglichen;
// eigene Aufnahmen können mit werkzeuge/stimme-verfremden.sh zur Figurenstimme werden.

export const AUFNAHMEN = {
  // Ole, die Eule (ElevenLabs, aus einer Gesamtaufnahme geschnitten)
  "Hallo, ich bin Ole, die Eule. Die Wölfe lieben Schach. Sie lassen Hoppel nur frei, wenn wir sie beim Schach besiegen.": "audio/ole-01.mp3",
  "Hilfst du uns? Auf der Karte siehst du unseren Weg. Wir fangen beim Schachbrett an.": "audio/ole-02.mp3",
  "Das ist ein Schachbrett. Es hat 64 Felder: helle und dunkle, immer abwechselnd.": "audio/ole-03.mp3",
  "Jedes Feld ist hell oder dunkel. Zwei Felder, die nebeneinander liegen, haben nie die gleiche Farbe.": "audio/ole-04.mp3",
  "Felder, die von links nach rechts nebeneinander liegen, bilden eine Reihe. Jede Reihe hat eine Zahl. Du siehst sie am linken Rand.": "audio/ole-05.mp3",
  "Felder, die von unten nach oben übereinander liegen, bilden eine Linie. Jede Linie hat einen Buchstaben. Du siehst ihn am unteren Rand.": "audio/ole-06.mp3",
  "Felder, die schräg mit ihren Ecken aneinanderstoßen, bilden eine Diagonale. Sie sieht aus wie eine Treppe.": "audio/ole-07.mp3",
  "Hast du es gemerkt? Alle Felder einer Diagonale haben die gleiche Farbe.": "audio/ole-08.mp3",
  "Super! Jetzt kennst du das Schachbrett: Felder, Reihen, Linien und Diagonalen.": "audio/ole-09.mp3",
  "Das ist der Turm. Er fährt immer geradeaus: nach oben, nach unten, nach links oder nach rechts. So weit er will!": "audio/ole-10.mp3",
  "Schräg fahren kann der Turm nicht. Um die Ecke braucht er zwei Züge.": "audio/ole-11.mp3",
  "Wichtig: Der Turm sammelt einen Stern nur, wenn er genau auf dem Feld stehen bleibt. Drüberfahren zählt nicht!": "audio/ole-12.mp3",
  "Bäume versperren den Weg. Der Turm kann nicht über sie springen.": "audio/ole-13.mp3",
  "Fahr mit dem Turm genau auf das Feld eines Wolfs. Dann hast du ihn gefangen und er läuft zurück in den Wald. Über einen Wolf drüberfahren geht nicht.": "audio/ole-14.mp3",
  "Tipp: Überleg dir vorher, in welcher Reihenfolge du die Sterne holst.": "audio/ole-15.mp3",
  "Schnüffel läuft nach jedem deiner Züge ein Feld weiter. Die Pfoten zeigen seinen Weg. Fang ihn, bevor er den Wald erreicht!": "audio/ole-16.mp3",
  "Weiter geht es mit dem Läufer. Aber Vorsicht: Dort wartet die Wölfin Schlafmütze.": "audio/ole-17.mp3",
  "Das ist der Läufer. Er fährt immer schräg, also auf den Diagonalen. So weit er will!": "audio/ole-18.mp3",
  "Ein Geheimnis: Ein Läufer auf einem dunklen Feld bleibt für immer auf dunklen Feldern. Er kann seine Farbe nie wechseln!": "audio/ole-19.mp3",
  "Genau! Deshalb hat jeder Spieler zwei Läufer: einen für die hellen und einen für die dunklen Felder.": "audio/ole-20.mp3",
  "Auch der Läufer kann nicht über Steine springen.": "audio/ole-21.mp3",
  "Denk dran: Über einen Wolf kannst du nicht drüberfahren.": "audio/ole-22.mp3",
  "Schlafmütze ist so müde, dass sie nur nach jedem zweiten Zug einen Schritt macht. Fang sie, bevor sie im Wald ist!": "audio/ole-23.mp3",
  "Großartig! Du kennst jetzt den Turm und den Läufer. Bald geht unsere Reise weiter: mit der Dame!": "audio/ole-24.mp3",
  "Die grünen Felder zeigen dir, wohin der Turm fahren darf. Tippe eins davon an.": "audio/ole-25.mp3",
  "Die grünen Felder zeigen dir, wohin der Läufer fahren darf. Tippe eins davon an.": "audio/ole-26.mp3",

  // Flitz, das Eichhörnchen (ElevenLabs)
  "Tippe die drei Sterne an!": "audio/flitz-sterne.mp3",

  // Schnüffel (eigene Aufnahme, verfremdet)
  "Schnupper, schnupper. Ich bin Schnüffel! Ich hab immer Hunger. Und mich fängt keiner!": "audio/schnueffel-start.mp3",
};
