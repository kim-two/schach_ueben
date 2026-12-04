#!/bin/sh
# Verfremdet eine eigene Aufnahme zu einer Figurenstimme und speichert sie als MP3.
# Aufruf: sh werkzeuge/stimme-verfremden.sh eule|flitz|wolf eingabe.m4a audio/ausgabe.mp3
# Benötigt ffmpeg mit rubberband. Danach den Satz in js/aufnahmen.js eintragen
# und die Datei in DATEIEN in sw.js.
set -e
FIGUR="$1"; EIN="$2"; AUS="$3"
TRIM="highpass=f=80,afftdn=nf=-25,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse"
ENDE="loudnorm=I=-16:LRA=11:TP=-1.5,apad=pad_dur=0.15"
case "$FIGUR" in
  eule)  STIMME="rubberband=pitch=0.70:formant=preserved,rubberband=pitch=0.94:formant=shifted,atempo=0.94,aecho=0.85:0.5:55|90:0.18|0.1" ;;  # tiefer, ruhig, Waldhall
  flitz) STIMME="rubberband=pitch=1.45:formant=shifted,atempo=1.06" ;;                                                                      # hoch und flink
  wolf)  STIMME="rubberband=pitch=0.78:formant=shifted,aecho=0.8:0.6:35|70:0.2|0.12,bass=g=4:f=120" ;;                                     # tief und groß
  *) echo "Figur: eule, flitz oder wolf"; exit 1 ;;
esac
ffmpeg -v error -y -i "$EIN" -af "$TRIM,$STIMME,$ENDE" -ar 44100 -ac 1 -c:a libmp3lame -b:a 96k "$AUS"
echo "Fertig: $AUS"
