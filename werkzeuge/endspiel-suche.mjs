// Sucht Endspiel-Stellungen mit genau einer Lösung. Aufruf: node werkzeuge/endspiel-suche.mjs dame1|turm1|patt|walze|treppe|dame2|turm2 [Startwert]
import { stellung, zuege, ziehe, imSchach, istPatt, zugText, bewerte, MATT, material, koenigFeld } from "../js/schach.js";
const L="abcdefgh"; const F=[]; for (let x=0;x<8;x++) for (let y=0;y<8;y++) F.push(L[x]+(y+1));
let seed=+process.argv[3]||11; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648; return seed/2147483648;};
const pick=(arr)=>arr[Math.floor(rnd()*arr.length)];
const nah=(a,b)=>Math.max(Math.abs(a.charCodeAt(0)-b.charCodeAt(0)),Math.abs(a[1]-b[1]))<=1;
const rand=(f)=>f==="rand"? F.filter(q=>"ah".includes(q[0])||"18".includes(q[1])): F;
function matt1(pos){ return zuege(pos).filter(z=>{ const n=ziehe(pos,z); return !zuege(n).length && imSchach(n); }); }
function pattZuege(pos){ return zuege(pos).filter(z=>istPatt(ziehe(pos,z))); }
function mattIn2(pos){ return zuege(pos).filter(z=>bewerte(ziehe(pos,z),3)>=MATT); }
const art = process.argv[2];
const treffer=[]; const gesehen=new Set();
for (let n=0;n<6000 && treffer.length<40;n++){
  let weiss, schwarz;
  const sk = pick(rand("rand"));
  if (art==="dame1"||art==="dame2"||art==="patt") { weiss=`K${pick(F)} D${pick(F)}`; schwarz=`K${sk}`; }
  else if (art==="turm1"||art==="turm2") { weiss=`K${pick(F)} T${pick(F)}`; schwarz=`K${sk}`; }
  else if (art==="walze") { weiss=`K${pick(F)} T${pick(F)} T${pick(F)}`; schwarz=`K${pick(F)}`; }
  else if (art==="treppe") { weiss=`K${pick(F)} T${pick(F)} D${pick(F)}`; schwarz=`K${pick(F)}`; }
  const felder=(weiss+" "+schwarz).split(" ").map(t=>t.slice(1)); if (new Set(felder).size!==felder.length) continue;
  const pos=stellung(weiss,schwarz,"w");
  const wk=koenigFeld(pos.brett,"w"), bk=koenigFeld(pos.brett,"s"); if (nah(wk,bk)) continue;
  if (imSchach(pos,"s") || imSchach(pos,"w")) continue;
  if (!zuege({...pos,am:"s"}).length) continue; // Schwarz hätte sonst schon keinen Zug
  if (art==="dame1"||art==="turm1") { const m=matt1(pos); if (m.length!==1) continue; if (pattZuege(pos).length>1) continue;
    const k=m.map(zugText).join(); treffer.push({weiss,schwarz,loesung:k}); }
  else if (art==="patt") { const m=matt1(pos); const p=pattZuege(pos); if (m.length<1||m.length>2||p.length<3) continue; treffer.push({weiss,schwarz,loesung:m.map(zugText).join(),patt:p.length}); }
  else { if (matt1(pos).length) continue; const m=mattIn2(pos); if (m.length!==1) continue; treffer.push({weiss,schwarz,loesung:m.map(zugText).join()}); }
}
for (const t of treffer.slice(0,25)) console.log(JSON.stringify(t));
console.log(treffer.length,"Treffer");
