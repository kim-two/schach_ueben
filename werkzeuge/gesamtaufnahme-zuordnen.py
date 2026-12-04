# Ordnet die Pausen einer Gesamtaufnahme (z. B. von ElevenLabs) den einzelnen Sätzen zu.
# Pausen zwischen Sätzen sind oft nicht länger als Pausen im Satz; deshalb werden die Schnitte so gewählt,
# dass Länge und Zahl der inneren Pausen jedes Stücks zu seinem Satz passen (dynamische Programmierung).
# 1) ffmpeg -i alle.mp3 -af silencedetect=n=-40dB:d=0.2 -f null - 2>&1 | grep -oE "silence_(start|end): [0-9.]+" > stille.txt
# 2) python3 gesamtaufnahme-zuordnen.py stille.txt <Dauer in s> texte.json <Anzahl Sätze> schnitte.json
#    texte.json = Liste der Sätze in Sprechreihenfolge. Ausgabe prüfen: Abweichungen klein, innere Pausen ≈ Satzzeichen.
# 3) Stücke mit ffmpeg -ss/-to ausschneiden, zuschneiden + loudnorm (siehe stimme-verfremden.sh), in aufnahmen.js eintragen.
import json,re,sys
stille, total, texte_datei, n = sys.argv[1], float(sys.argv[2]), sys.argv[3], int(sys.argv[4])
texte=json.load(open(texte_datei))[:n]
pairs=[];cur=None
for l in open(stille):
    a,b=l.split()
    if a=='silence_start:': cur=float(b)
    else: pairs.append((cur,float(b)))
G=len(pairs)
pos=lambda k: 0.0 if k==-1 else total if k==G else sum(pairs[k])/2
chars=[len(t) for t in texte]; rate=total/sum(chars)
punct=[len(re.findall(r'[.!?:](?=\s)',t)) for t in texte]
dp={(0,-1):(0,None)}
for i in range(n):
    for (ii,k),(c,_) in list(dp.items()):
        if ii!=i: continue
        for k2 in range(k+1,G+1):
            if (i==n-1)!=(k2==G): continue
            dur=pos(k2)-pos(k); pred=rate*chars[i]+0.25
            gb=(pairs[k2][1]-pairs[k2][0]) if k2<G else 0.5
            cost=((dur-pred)/pred)**2*10+0.6*(k2-k-1-punct[i])**2-2*gb
            if (i+1,k2) not in dp or c+cost<dp[(i+1,k2)][0]: dp[(i+1,k2)]=(c+cost,k)
k=G;i=n;cuts=[]
while i>0: cuts.append(k);k=dp[(i,k)][1];i-=1
cuts=cuts[::-1];prev=-1;segs=[];worst=0
for i,k2 in enumerate(cuts):
    s=0.0 if prev==-1 else pairs[prev][1]-0.05
    e=total if k2==G else pairs[k2][0]+0.05
    pred=rate*chars[i]+0.25; worst=max(worst,abs(e-s-pred)/pred)
    segs.append((s,e))
    print(f"{i+1:2} {e-s:5.2f}s erw {pred:5.2f}s innen {k2-prev-1}/{punct[i]} | {texte[i][:45]}")
    prev=k2
print(f"Kosten {dp[(n,G)][0]:.1f}, größte Abweichung {worst:.0%}, Tempo {rate:.3f}s/Zeichen")
json.dump({'segs':segs,'texte':texte},open(sys.argv[5],'w'),ensure_ascii=False)
