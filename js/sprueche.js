// Aufmunternde Sprüche nach einem falschen Zug – von Ole oder Flitz, zufällig abwechselnd.
// Sie sind allgemein gehalten (kein Bezug auf Wölfe, Sterne o. Ä., die nicht in jeder Aufgabe vorkommen),
// damit sie zu jeder Aufgabe passen und einmal vertont werden können.
// Danach gibt Flitz den konkreten Tipp zur Aufgabe.

// Ole: klug, liebevoll, ruhig, ein bisschen Eulen-Humor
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
  "Ich sehe schon, wie es in deinem Kopf rattert. Weiter so!",
  "Schau dir das Brett noch einmal ganz genau an. Die Lösung versteckt sich gern.",
  "Tief durchatmen, Flügel ausschütteln, und noch mal!",
  "Das war mutig! Jetzt probieren wir es noch ein bisschen schlauer.",
  "Kein Problem. Jeder große Schachmeister hat mal so angefangen.",
  // kurze Sprüche
  "Huch! Das war wohl ein Ausflug.",
  "Nicht ganz. Aber gut gedacht!",
  "Fast! Ich hab's an meinen Federspitzen gespürt.",
  "Noch ein Versuch? Du schaffst das!",
  "Ruhig Blut, kleiner Schachprofi.",
  "Hui, das ging daneben. Macht nichts!",
  "Erst denken, dann ziehen. So machen es Eulen.",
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
  "Federleicht ist es nicht. Aber du kannst es!",
  "Denk wie eine Eule: erst schauen, dann ziehen.",
  "Mutig! Aber leider nicht richtig.",
  "Noch einmal tief nachdenken. Du hast Zeit.",
  "Pssst. Schau dir mal alle deine Figuren an.",
  "Beinahe! Du bist auf einer guten Spur.",
  "Auch Schachmeister brauchen manchmal zwei Versuche.",
  "Weiter so, nicht unterkriegen lassen!",
];

// Flitz: quirlig, aufgeregt, emotional, immer auf deiner Seite
export const AUFMUNTERN_FLITZ = [
  "Oh nein, oh nein! Das war's leider nicht!",
  "Nüsse und Tannenzapfen, das war knapp!",
  "Aaah! Fast! Ich hab schon ganz feuchte Pfoten!",
  "Hoppla! Na, das probieren wir gleich nochmal!",
  "Nicht schlimm! Ich hab mich auch schon hundertmal vertan!",
  "Oh, oh, oh! Noch ein Versuch, ja? Bitte, bitte!",
  "Mist, Mist, Mist! Aber du schaffst das, ich weiß es!",
  "Uiii, das war daneben! Komm, gleich nochmal!",
  "Mein Schwanz zittert vor Aufregung! Probier's nochmal!",
  "Ach, menno! So knapp! Auf geht's!",
  "Ich drück dir alle vier Pfoten! Nochmal!",
  "Huch! Da bin ich ja fast vom Baum gefallen!",
  "Nicht traurig sein! Wir sind ein Team, du und ich!",
  "Puh! Das war schwer. Aber nicht zu schwer für dich!",
  "Oh je! Komm, wir knacken das wie eine Nuss!",
  "Hihi, das war wohl ein Testzug, oder?",
  "Ich hüpf schon ganz aufgeregt herum! Nochmal!",
  "Eichhörnchen-Ehrenwort: Gleich klappt es!",
  "Nicht aufgeben! Ich sammle schon mal Mut für dich!",
  "Wuiii! Fast! Nur ein kleines Stückchen daneben!",
  "Uff! Na gut, dann eben beim nächsten Mal!",
  "Ich glaub an dich, ganz doll!",
  "Oh, das kitzelt mich in den Ohren! Nochmal probieren!",
  "Schnell, schnell, wir versuchen es gleich nochmal!",
  "Keine Sorge! Auch ich vergrabe manchmal Nüsse an der falschen Stelle!",
];

let letzter = "";

/** Ein zufälliger Spruch von Ole oder Flitz, nie zweimal hintereinander derselbe. Gibt { wer, text } zurück. */
export function zufallsSpruch() {
  let wer, text;
  do {
    wer = Math.random() < 0.5 ? "eule" : "eichhoernchen";
    const liste = wer === "eule" ? AUFMUNTERN : AUFMUNTERN_FLITZ;
    text = liste[Math.floor(Math.random() * liste.length)];
  } while (text === letzter);
  letzter = text;
  return { wer, text };
}
