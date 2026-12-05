// Aufmunternde Sprüche von Ole nach einem falschen Zug.
// Sie sind allgemein gehalten, damit sie zu jeder Aufgabe passen und einmal vertont werden können.
// Danach gibt Flitz den konkreten Tipp zur Aufgabe.

export const AUFMUNTERN = [
  "Hmm, so geht's nicht. Aber ich glaube fest an dich!",
  "Vielleicht fällt dir noch etwas Besseres ein?",
  "Wie war noch mal die Aufgabe? Tipp auf den Lautsprecher, dann sag ich sie dir noch einmal.",
  "Puh, gar nicht so leicht, oder? Das geht sogar alten Eulen so.",
  "Wie könnte es klappen? Denk noch mal in aller Ruhe nach.",
  "Hast du noch eine bessere Idee? Ich bin schon ganz gespannt!",
  "Huhu! Fast! Nur noch ein kleines bisschen nachdenken.",
  "Bei meinen Federn, das war knapp daneben!",
  "Fehler sind zum Lernen da. Auf ein Neues!",
  "Nicht aufgeben! Auch die klügste Eule probiert manchmal zweimal.",
  "Hm, da hat der Wolf wohl aufgepasst. Versuch es noch einmal!",
  "Ich sehe schon, wie es in deinem Kopf rattert. Weiter so!",
  "Schau dir das Brett noch einmal ganz genau an. Die Lösung versteckt sich gern.",
  "Tief durchatmen, Flügel ausschütteln, und noch mal!",
  "Das war mutig! Jetzt probieren wir es noch ein bisschen schlauer.",
  "Kein Problem. Jeder große Schachmeister hat mal so angefangen.",
  // kurze Sprüche
  "Huch! Das war wohl ein Ausflug.",
  "Nicht ganz. Aber gut gedacht!",
  "Fast! Ich hab's an meinen Federspitzen gespürt.",
  "Oh, oh. Da war der Wolf schneller.",
  "Noch ein Versuch? Du schaffst das!",
  "Ruhig Blut, kleiner Schachprofi.",
  "Hui, das ging daneben. Macht nichts!",
  "Erst denken, dann ziehen. So machen es Eulen.",
  "Na, wer wird denn gleich aufgeben?",
  "Das war nicht ganz der richtige Weg.",
  "Hmm. Ich glaube, da gibt es noch etwas Besseres.",
  "Lass dir ruhig Zeit. Das Brett läuft nicht weg.",
  "Upps! Das passiert den Besten.",
  "Gut probiert! Jetzt noch mal mit Köpfchen.",
  "Schau mal ganz genau hin.",
  "Ich zwinkere dir zu. Du findest es!",
  "Nicht schlimm. Weiter geht's!",
  "Huhu, ich bin noch da. Probier es nochmal!",
  "Kopf hoch! Die Lösung ist ganz nah.",
  "Das war ein Probezug. Jetzt kommt der richtige!",
  "Oje, das hat der Wolf gemerkt.",
  "Federleicht ist es nicht. Aber du kannst es!",
  "Denk wie eine Eule: erst schauen, dann ziehen.",
  "Mutig! Aber leider nicht richtig.",
  "So ein Wolf ist ganz schön schlau, was?",
  "Noch einmal tief nachdenken. Du hast Zeit.",
  "Pssst. Schau dir mal alle deine Figuren an.",
  "Beinahe! Du bist auf einer guten Spur.",
  "Auch Schachmeister brauchen manchmal zwei Versuche.",
  "Weiter so, nicht unterkriegen lassen!",
];

let letzter = -1;

/** Ein zufälliger Spruch, nie zweimal hintereinander derselbe */
export function zufallsSpruch() {
  let i;
  do i = Math.floor(Math.random() * AUFMUNTERN.length);
  while (i === letzter && AUFMUNTERN.length > 1);
  letzter = i;
  return AUFMUNTERN[i];
}
