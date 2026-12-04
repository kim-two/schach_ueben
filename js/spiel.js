// Der Spielbildschirm: Brett, Sprechblase und die Abläufe der Aufgaben.

import {
  xy, feld, LINIEN, FIGUR_NAME, aufBahn, hindernisse,
  startZustand, moeglicheZuege, ziehe, geschafft, besteZugzahl,
  sterneFuerZuege, sterneFuerFehler,
} from "./regeln.js";
import { figurSvg } from "./figuren.js";
import { sprich, stoppe } from "./sprache.js";
import { klang } from "./klang.js";

export const SPRECHER = {
  eule: { bild: "🦉", name: "Ole" },
  eichhoernchen: { bild: "🐿️", name: "Flitz" },
  wolf: { bild: "🐺", name: "Wolf" },
  erzaehler: { bild: "📖", name: "" },
};

const warte = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Zeigt eine Aufgabe an.
 * opt: { aufgabe, station, nummer, anzahl, beiFertig(sterne, info), beiZurueck(), beiNeustart() }
 * Gibt eine Aufräum-Funktion zurück.
 */
export function zeigeAufgabe(app, opt) {
  const { aufgabe, station, nummer, anzahl } = opt;
  let aktiv = true;

  // Eigenes Wurzel-Element, damit beim nächsten Bildschirm keine alten Klick-Handler übrig bleiben
  const wurzel = document.createElement("div");
  wurzel.className = "bildschirm spiel";
  app.replaceChildren(wurzel);
  wurzel.innerHTML = `
      <header class="kopf">
        <button class="rund" data-aktion="zurueck" aria-label="Zur Karte">🗺️</button>
        <div class="titel"><small>${station.name} · ${nummer} von ${anzahl}</small><span>${aufgabe.titel}</span></div>
        <button class="rund" data-aktion="nochmal" aria-label="Nochmal von vorn">↺</button>
      </header>
      <div class="seite">
        <div class="blase">
          <div class="sprecher"><span class="sprecher-bild"></span><small class="sprecher-name"></small></div>
          <div class="blase-text"></div>
          <div class="blase-knoepfe">
            <button class="rund klein" data-aktion="vorlesen" aria-label="Nochmal vorlesen">🔊</button>
            <button class="rund klein weiter" data-aktion="weiter" aria-label="Weiter">▶</button>
          </div>
        </div>
        <div class="status"></div>
      </div>
      <div class="brett-bereich">
        <div class="brett">
          <div class="felder"></div>
          <div class="ebene"></div>
        </div>
      </div>`;

  const $ = (s) => wurzel.querySelector(s);
  const bereich = $(".brett-bereich");
  const brett = $(".brett");
  const felderEl = $(".felder");
  const ebene = $(".ebene");
  const statusEl = $(".status");
  const blase = $(".blase");
  const weiterKnopf = $('[data-aktion="weiter"]');

  // ---------- Brett aufbauen ----------
  for (let y = 7; y >= 0; y--) {
    for (let x = 0; x < 8; x++) {
      const d = document.createElement("div");
      d.className = "feld " + ((x + y) % 2 === 0 ? "dunkel" : "hell");
      d.dataset.feld = feld(x, y);
      if (x === 0) d.insertAdjacentHTML("beforeend", `<span class="koord zahl">${y + 1}</span>`);
      if (y === 0) d.insertAdjacentHTML("beforeend", `<span class="koord buchstabe">${LINIEN[x].toUpperCase()}</span>`);
      felderEl.append(d);
    }
  }
  const feldEl = (f) => felderEl.querySelector(`[data-feld="${f}"]`);

  const groesse = new ResizeObserver(() => {
    const s = Math.floor(Math.min(bereich.clientWidth, bereich.clientHeight) / 8) * 8;
    if (s <= 0) return;
    brett.style.width = brett.style.height = s + "px";
    brett.style.setProperty("--f", s / 8 + "px");
  });
  groesse.observe(bereich);

  function setzePos(el, f) {
    const [x, y] = xy(f);
    el.style.left = x * 12.5 + "%";
    el.style.top = (7 - y) * 12.5 + "%";
  }
  function stueck(inhalt, f, klasse) {
    const el = document.createElement("div");
    el.className = "stueck " + klasse;
    el.innerHTML = inhalt;
    setzePos(el, f);
    ebene.append(el);
    return el;
  }
  function blinkeFalsch(f) {
    const el = feldEl(f);
    el.classList.remove("falsch");
    void el.offsetWidth;
    el.classList.add("falsch");
  }

  // ---------- Sprechblase ----------
  const texte = aufgabe.texte || [];
  let textIndex = 0;
  let letzterText = null;

  function zeigeText(t) {
    const s = SPRECHER[t.wer] || SPRECHER.erzaehler;
    $(".sprecher-bild").textContent = s.bild;
    $(".sprecher-name").textContent = t.name || s.name;
    $(".blase-text").textContent = t.text;
    blase.dataset.wer = t.wer;
    blase.classList.remove("neu");
    void blase.offsetWidth;
    blase.classList.add("neu");
    letzterText = t;
    sprich(t.text, t.wer);
  }
  function aktualisiereWeiter() {
    weiterKnopf.hidden = textIndex >= texte.length - 1;
  }
  /** Ein Hinweis zwischendurch (unterbricht die Reihe der Texte nicht) */
  function sage(wer, text, name) {
    zeigeText({ wer, text, name });
  }
  if (texte.length) zeigeText(texte[0]);
  aktualisiereWeiter();

  wurzel.addEventListener("click", (e) => {
    const knopf = e.target.closest("[data-aktion]");
    if (!knopf) return;
    const a = knopf.dataset.aktion;
    if (a === "zurueck") opt.beiZurueck();
    if (a === "nochmal") opt.beiNeustart();
    if (a === "vorlesen" && letzterText) sprich(letzterText.text, letzterText.wer);
    if (a === "weiter" && textIndex < texte.length - 1) {
      textIndex++;
      zeigeText(texte[textIndex]);
      aktualisiereWeiter();
    }
  });

  let beiTipp = () => {};
  felderEl.addEventListener("click", (e) => {
    const f = e.target.closest(".feld");
    if (f && aktiv) beiTipp(f.dataset.feld);
  });

  function beenden(sterne, info) {
    if (!aktiv) return;
    opt.beiFertig(sterne, info);
  }

  // ---------- Aufgabe: Felder antippen ----------
  function starteAntippen() {
    const ziele = new Set(aufgabe.ziele);
    const gefunden = new Set();
    let fehler = 0;
    let fertig = false;
    const sternEls = new Map((aufgabe.sterne || []).map((f) => [f, stueck("⭐", f, "stern")]));
    if (aufgabe.eichhoernchen) stueck("🐿️", aufgabe.eichhoernchen, "tier");
    if (aufgabe.eule) stueck("🦉", aufgabe.eule, "tier");
    if (aufgabe.figur) stueck(figurSvg(aufgabe.figur.typ), aufgabe.figur.feld, "figur");

    const zeigeStatus = () => {
      statusEl.innerHTML = `Gefunden: <b>${gefunden.size}</b> von ${ziele.size}`;
    };
    zeigeStatus();

    beiTipp = async (f) => {
      if (fertig) return;
      if (ziele.has(f)) {
        if (gefunden.has(f)) return;
        gefunden.add(f);
        feldEl(f).classList.add("gefunden");
        sternEls.get(f)?.classList.add("weg");
        klang(sternEls.has(f) ? "stern" : "gut");
        zeigeStatus();
        if (gefunden.size === ziele.size) {
          fertig = true;
          await warte(700);
          beenden(sterneFuerFehler(fehler), { fehler });
        }
      } else if (!gefunden.has(f)) {
        fehler++;
        blinkeFalsch(f);
        klang("falsch");
        sage("eichhoernchen", aufgabe.hinweis || "Das passt leider nicht. Versuch es nochmal!");
      }
    };
  }

  // ---------- Aufgabe: Figur ziehen, Sterne sammeln, Wölfe fangen ----------
  function starteSammeln() {
    const typ = aufgabe.figur.typ;
    const name = FIGUR_NAME[typ];
    const optimal = besteZugzahl(aufgabe);
    const sperren = hindernisse(aufgabe);
    let z = startZustand(aufgabe);
    let gesperrt = false;

    (aufgabe.baeume || []).forEach((f) => stueck("🌳", f, "hindernis"));
    (aufgabe.steine || []).forEach((f) => stueck("🪨", f, "hindernis"));
    (aufgabe.woelfe || []).forEach((w) => w.weg && stueck("🌲", w.weg[w.weg.length - 1], "hindernis wald"));
    const sternEls = new Map(z.sterne.map((f) => [f, stueck("⭐", f, "stern")]));
    const wolfEls = (aufgabe.woelfe || []).map((w, wi) =>
      stueck(`<span class="wolf-bild">🐺</span>${w.name ? `<span class="name">${w.name}</span>` : ""}`,
        z.woelfe[wi].feld, "wolf" + (w.weg ? " laeuft" : "")));
    const figurEl = stueck(figurSvg(typ), z.pos, "figur aktiv");

    function zeigeStatus() {
      statusEl.innerHTML = `Züge: <b>${z.zuege}</b>` + (optimal ? ` <span class="ziel-zuege">⭐⭐⭐ mit ${optimal} ${optimal === 1 ? "Zug" : "Zügen"}</span>` : "");
    }
    function zeigeSpuren() {
      felderEl.querySelectorAll(".spur").forEach((el) => el.classList.remove("spur"));
      (aufgabe.woelfe || []).forEach((w, wi) => {
        if (!w.weg || z.woelfe[wi].gefangen) return;
        w.weg.slice(z.woelfe[wi].i + 1, -1).forEach((f) => feldEl(f).classList.add("spur"));
      });
    }
    function zeigeZiele() {
      felderEl.querySelectorAll(".ziel, .schlag").forEach((el) => el.classList.remove("ziel", "schlag"));
      if (gesperrt) return;
      const { ziele, schlaege } = moeglicheZuege(aufgabe, z);
      ziele.forEach((f) => feldEl(f).classList.add("ziel"));
      schlaege.forEach((f) => feldEl(f).classList.add("schlag"));
    }
    function hinweisFuer(f) {
      if (sperren.has(f)) return `Dort steht etwas im Weg. Da kann ${name.der} nicht hin.`;
      if (aufBahn(typ, z.pos, f)) return `Da ist etwas im Weg! ${name.Der} kann nicht darüber springen.`;
      if (typ === "turm") return "Da kann der Turm nicht hin. Er fährt nur geradeaus. Schau auf die grünen Felder!";
      if (typ === "laeufer") return "Da kann der Läufer nicht hin. Er fährt nur schräg. Schau auf die grünen Felder!";
      return "Da kann die Figur nicht hin. Schau auf die grünen Felder!";
    }

    zeigeStatus();
    zeigeSpuren();
    zeigeZiele();

    beiTipp = async (f) => {
      if (gesperrt) return;
      if (f === z.pos) {
        figurEl.classList.remove("huepf");
        void figurEl.offsetWidth;
        figurEl.classList.add("huepf");
        sage("eule", `Die grünen Felder zeigen dir, wohin ${name.der} fahren darf. Tippe eins davon an.`);
        return;
      }
      const { ziele, schlaege } = moeglicheZuege(aufgabe, z);
      if (!ziele.includes(f) && !schlaege.includes(f)) {
        blinkeFalsch(f);
        klang("falsch");
        sage("eichhoernchen", hinweisFuer(f));
        return;
      }

      gesperrt = true;
      zeigeZiele();
      const { zustand, ereignisse } = ziehe(aufgabe, z, f);
      z = zustand;
      zeigeStatus();

      for (const e of ereignisse) {
        if (!aktiv) return;
        if (e.art === "zug") {
          setzePos(figurEl, e.nach);
          klang("zug");
          await warte(380);
        } else if (e.art === "stern") {
          sternEls.get(e.feld)?.classList.add("weg");
          klang("stern");
          await warte(150);
        } else if (e.art === "gefangen") {
          const def = aufgabe.woelfe[e.wi];
          wolfEls[e.wi].classList.add("flieht");
          klang("fang");
          if (def.gefangen) sage("wolf", def.gefangen, def.name);
          else sage("eichhoernchen", "Gefangen! Ab in den Wald mit dir!");
          await warte(500);
        } else if (e.art === "wolfzug") {
          await warte(120);
          wolfEls[e.wi].classList.remove("schlaeft");
          setzePos(wolfEls[e.wi], e.nach);
          await warte(420);
        } else if (e.art === "schlaeft") {
          wolfEls[e.wi].classList.add("schlaeft");
        }
      }
      if (!aktiv) return;
      zeigeSpuren();

      if (z.entwischt) {
        const wi = ereignisse.find((e) => e.art === "entwischt").wi;
        const def = aufgabe.woelfe[wi];
        wolfEls[wi].classList.add("flieht");
        klang("wolf");
        sage("wolf", def.entwischt || "Hihi, zu langsam!", def.name);
        await warte(900);
        zeigeNochmal(`${def.name || "Der Wolf"} ist entwischt!`);
        return;
      }
      if (geschafft(z)) {
        await warte(550);
        beenden(sterneFuerZuege(z.zuege, optimal), { zuege: z.zuege, optimal });
        return;
      }
      gesperrt = false;
      zeigeZiele();
    };
  }

  function zeigeNochmal(text) {
    bereich.insertAdjacentHTML("beforeend", `
      <div class="brett-hinweis">
        <p>${text}</p>
        <button class="knopf" data-aktion="nochmal">↺ Nochmal versuchen</button>
      </div>`);
  }

  if (aufgabe.art === "antippen") starteAntippen();
  else starteSammeln();

  return () => {
    aktiv = false;
    groesse.disconnect();
    stoppe();
  };
}
