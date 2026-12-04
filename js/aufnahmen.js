// Eigene Aufnahmen: Satz (genau wie in stationen.js) → Audiodatei.
// Gibt es für einen Satz eine Aufnahme, wird sie abgespielt; sonst liest die Gerätestimme vor.
// Neue Aufnahmen: werkzeuge/stimme-verfremden.sh, dann hier eintragen und in DATEIEN in sw.js.

export const AUFNAHMEN = {
  "Das ist ein Schachbrett. Es hat 64 Felder: helle und dunkle, immer abwechselnd.": "audio/ole-schachbrett.mp3", // ElevenLabs-Stimme, nur zugeschnitten
  "Tippe die drei Sterne an!": "audio/flitz-sterne.mp3", // ElevenLabs-Stimme, nur zugeschnitten
  "Schnupper, schnupper. Ich bin Schnüffel! Ich hab immer Hunger. Und mich fängt keiner!": "audio/schnueffel-start.mp3",
};
