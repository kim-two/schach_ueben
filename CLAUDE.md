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

## Aufgaben
- Kapitel: Schachbrett, Turm, Läufer, König, Dame, Springer, Bauer, Schach und Matt, Eröffnung, Mittendrin (Mittelspiel nach Ideen aus Nimzowitschs „Mein System“), Endspiel (mehrere gleich schwere Übungen je Mattbild zum Wiederholen; Stellungen per Suchskript gefunden, `mattUebung()` in stationen.js) (je Kapitel erst Grundzüge, dann Taktik, am Ende ein Wolf). Geplant: Sonderregeln, Abschlusspartie gegen Ober-Wolf Grimmzahn.
- Eröffnungsaufgaben: `vorher: ["e2e4", …]` baut die Stellung aus einer Zugfolge (mit Rochaderechten); `ziel: { art: "folge", schritte: [...] }` prüft Züge gegen Listen guter Züge, der Wolf antwortet mit festen Zügen. Die Engine kennt die Rochade, aber kein en passant.
- Wolf-Finale als Wettrennen: Wolf mit `sammelt: true` frisst Sterne auf seinem Weg; neue Rennen mit einem Suchskript entwerfen (gierig spielen soll verlieren, wenige Startzüge sollen gewinnen).
- Fortschritt wird pro Aufgabe unter `station:titel` gespeichert → **Titel einer Aufgabe nicht ändern** (sonst gehen Sterne verloren); innerhalb einer Station müssen Titel eindeutig sein.
- Ein Kapitel öffnet sich, sobald die letzte Aufgabe (der Wolf) des vorigen gelöst ist.
- Taktik-Aufgaben: Lösungen nicht von Hand festlegen – die Engine rechnet aus, welche Züge das Ziel erreichen. `node tests/pruefe-aufgaben.js` zeigt alle richtigen Züge; Ziel ist meist genau eine Lösung.
- Schwarze Figuren = Wolfsfiguren. Nur Figurenarten verwenden, die das Kind im Kapitel schon kennt.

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
- `js/regeln.js` – Sammel-Aufgaben: Zugregeln, Wölfe, König-Sicherheit, Löser für die beste Zugzahl (ohne DOM, testbar)
- `js/schach.js` – Schach-Engine für Taktik-Aufgaben: alle Figuren, Schach/Matt, Minimax + Ruhesuche; entscheidet, ob ein Zug richtig ist, und wählt die Wolfsantwort
- `js/stationen.js` – Inhalte: Geschichte, Stationen, Aufgaben (hier neue Aufgaben ergänzen; Aufgabenarten oben in der Datei beschrieben)
- `js/figuren.js` – Figuren als SVG
- `js/sprache.js` – Vorlesen: eigene Aufnahmen, sonst Gerätestimme (Web Speech API)
- `js/aufnahmen.js` + `audio/` – eingesprochene, verfremdete Sätze (Satz muss exakt dem Text in `stationen.js` entsprechen)
- `werkzeuge/stimme-verfremden.sh` – macht aus einer Aufnahme die Stimme von Ole, Flitz oder einem Wolf (ffmpeg + rubberband); Rohaufnahmen nicht ins Repo legen
- `js/sprueche.js` – aufmunternde Sprüche von Ole (ruhig, liebevoll) und Flitz (quirlig, emotional) nach falschen Zügen (zufällig, nie zweimal hintereinander; allgemein formulieren, ohne Bezug auf Wölfe o. Ä., die nicht in jeder Aufgabe vorkommen); danach gibt Flitz den konkreten Tipp
- `js/klang.js` – Töne (WebAudio)
- `js/speicher.js` – Fortschritt in localStorage
- `sw.js`, `manifest.webmanifest`, `icons/` – Offline und Home-Bildschirm
