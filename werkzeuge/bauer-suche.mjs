// Sucht Bauern-Endspiele: node werkzeuge/bauer-suche.mjs matt|dame [Startwert] (matt = Matt durch Umwandlung, dame = Bauer läuft durch)
import { stellung, zuege, ziehe, imSchach, koenigFeld, zugText, loesungen } from "../js/schach.js";
const L="abcdefgh"; const F=[]; for (let x=0;x<8;x++) for (let y=0;y<8;y++) F.push(L[x]+(y+1));
let seed=+process.argv[3]||5; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648; return seed/2147483648;};
const pick=(a)=>a[Math.floor(rnd()*a.length)];
const nah=(a,b)=>Math.max(Math.abs(a.charCodeAt(0)-b.charCodeAt(0)),Math.abs(a[1]-b[1]))<=1;
const art=process.argv[2]; const T=[];
for (let n=0;n<5000&&T.length<30;n++){
  const bauer = pick(F.filter(f=> art==="matt" ? f[1]==="7" : "67".includes(f[1])));
  const weiss = art==="matt" ? `K${pick(F)} B${bauer}` + (rnd()<0.5?` T${pick(F)}`:"") : `K${pick(F)} B${bauer}`;
  const schwarz = `K${pick(F)}`;
  const felder=(weiss+" "+schwarz).split(" ").map(t=>t.slice(1)); if(new Set(felder).size!==felder.length) continue;
  const pos=stellung(weiss,schwarz,"w"); if(nah(koenigFeld(pos.brett,"w"),koenigFeld(pos.brett,"s"))) continue;
  if(imSchach(pos,"s")||imSchach(pos,"w")||!zuege({...pos,am:"s"}).length) continue;
  const a = art==="matt" ? {stellung:{weiss,schwarz},ziel:{art:"matt"},zuege:1} : {stellung:{weiss,schwarz},ziel:{art:"gewinn",mindestens:8},zuege:2};
  const l=loesungen(a); if(l.length!==1) continue;
  if (art==="matt" && l[0].stein!=="wB") continue;
  // Für "dame": die naive Umwandlung sofort darf NICHT gehen (sonst zu leicht) bzw. erster Zug ist Königszug
  T.push({weiss,schwarz,loesung:zugText(l[0]), stein:l[0].stein});
}
for (const t of T.slice(0,14)) console.log(JSON.stringify(t)); console.log(T.length);
