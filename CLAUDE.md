# Schach üben – Hinweise für Claude

Schach-Lernspiel für Kinder von 8–10 Jahren ohne Schachkenntnisse. Offline-Web-App (PWA) für iPhone und iPad.
Das Konzept (Geschichte, Wölfe, Lernweg) steht im claude.ai-Projekt „Schach-Lernspiel Entwickeln“ als `claude/Konzept.md`.

## Arbeitsweise
- Direkt auf `main` committen und pushen. GitHub Pages veröffentlicht automatisch: https://kim-two.github.io/schach_ueben/
- **Bei jeder Veröffentlichung die Version erhöhen**: `VERSION` in `js/main.js` und `CACHE_VERSION` in `sw.js` (gleiche Nummer). Sonst bekommen Geräte das Update nicht.
- Neue Dateien in `DATEIEN` in `sw.js` eintragen, sonst fehlen sie offline.
- Vor jedem Push: `node tests/pruefe-aufgaben.js` (alle Aufgaben lösbar und gültig) und `node tests/pruefe-aufnahmen.js` (Aufnahmen passen zu den Texten).
- **Wird ein Text in `stationen.js` geändert, passt seine Aufnahme nicht mehr** – dann neu vertonen lassen oder Eintrag in `aufnahmen.js` entfernen.
- Kein Build-Schritt, keine Abhängigkeiten: reines HTML/CSS/JavaScript (ES-Module).

## Regeln für Inhalte
- Alle Texte auf Deutsch, kurze Sätze, für 8-Jährige verständlich. Jeder Text wird vorgelesen.
- Sprecher: Ole (Eule, erklärt), Flitz (Eichhörnchen, feuert an, gibt Tipps), Wölfe mit eigenem Charakter.
- Geschichte: Die Wölfe haben das Häschen Hoppel gefangen; Sterne sammeln, um es zu befreien. Schlagen = Wolf „läuft zurück in den Wald“ (nie brutal).
- Vor jedem Zug werden die erlaubten Felder farbig angezeigt (grün = ziehen, orange = Wolf fangen).
- Fehler werden freundlich erklärt, nie bestraft.
- Bedienung nur per Antippen, große Tippflächen, Hoch- und Querformat.

## Aufbau
- `index.html` – Hülle; alles wird per JavaScript aufgebaut
- `js/main.js` – Start, Geschichte, Karte, Ergebnis, Einstellungen
- `js/spiel.js` – Spielbildschirm (Brett, Sprechblase, Abläufe)
- `js/regeln.js` – Zugregeln, Aufgabenlogik, Löser für die beste Zugzahl (ohne DOM, testbar)
- `js/stationen.js` – Inhalte: Geschichte, Stationen, Aufgaben (hier neue Aufgaben ergänzen)
- `js/figuren.js` – Figuren als SVG
- `js/sprache.js` – Vorlesen: eigene Aufnahmen, sonst Gerätestimme (Web Speech API)
- `js/aufnahmen.js` + `audio/` – eingesprochene, verfremdete Sätze (Satz muss exakt dem Text in `stationen.js` entsprechen)
- `werkzeuge/stimme-verfremden.sh` – macht aus einer Aufnahme die Stimme von Ole, Flitz oder einem Wolf (ffmpeg + rubberband); Rohaufnahmen nicht ins Repo legen
- `js/klang.js` – Töne (WebAudio)
- `js/speicher.js` – Fortschritt in localStorage
- `sw.js`, `manifest.webmanifest`, `icons/` – Offline und Home-Bildschirm
