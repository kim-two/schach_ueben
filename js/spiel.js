// Der Spielbildschirm: Brett, Sprechblase und die Abläufe der Aufgaben.

import {
  xy, feld, LINIEN, FIGUR_NAME, aufBahn, hindernisse,
  startZustand, moeglicheZuege, ziehe, geschafft, besteZugzahl,
  sterneFuerZuege, sterneFuerFehler, gefahrFelder,
} from "./regeln.js";
import { figurSvg } from "./figuren.js";
import {
  stellung as baueStellung, taktikStart, zuege as legaleZuege, ziehe as schachZug, angriffeVon,
  zielwert, zugErfuellt, erreicht, wolfsAntwort, imSchach, koenigFeld, grundFuerVerbot, FIGUR_WORT, alleAngriffe, istPatt, zugText,
} from "./schach.js";
import { sprich, stoppe, vorladen } from "./sprache.js";
import { klang } from "./klang.js";
import { zufallsSpruch, naechsterSpruch } from "./sprueche.js";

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
const fehlerSpeicher = new WeakMap();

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
        <button class="knopf leise klein-knopf" data-aktion="angriffe" hidden>👀 Was greifen die Wölfe an?</button>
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

  let textNummer = 0;
  /** Zeigt einen Text in der Sprechblase. vorlesen: true (sofort), "anhaengen" (nach dem aktuellen Text) oder false */
  function zeigeText(t, vorlesen = true) {
    textNummer++;
    const s = SPRECHER[t.wer] || SPRECHER.erzaehler;
    $(".sprecher-bild").textContent = s.bild;
    $(".sprecher-name").textContent = t.name || s.name;
    $(".blase-text").textContent = t.text;
    blase.dataset.wer = t.wer;
    blase.classList.remove("neu");
    void blase.offsetWidth;
    blase.classList.add("neu");
    letzterText = t;
    if (vorlesen) sprich(t.text, t.wer, vorlesen === "anhaengen");
  }
  function aktualisiereWeiter() {
    weiterKnopf.hidden = textIndex >= texte.length - 1;
  }
  /** Ein Hinweis zwischendurch (unterbricht die Reihe der Texte nicht) */
  function sage(wer, text, name) {
    zeigeText({ wer, text, name });
  }
  /**
   * Nach einem Fehler: Ole oder Flitz muntert auf, danach gibt Flitz den konkreten Tipp.
   * Die Sprechblase wechselt erst, wenn der jeweilige Text wirklich zu hören ist.
   * nachAktuellem: erst nach dem gerade laufenden Text (z. B. nach einem Wolfs-Spruch).
   */
  // Beim Neustart nach einem Fehler weiterzählen
  let fehlerZahl = opt.neustart ? fehlerSpeicher.get(aufgabe) || 0 : 0;
  function ermutige(tipp, wer = "eichhoernchen", nachAktuellem = false) {
    // Den konkreten Tipp nur beim 1., 4., 7. … Fehler – dazwischen nur aufmuntern, sonst wirkt es mechanisch
    const mitTipp = fehlerZahl++ % 3 === 0;
    fehlerSpeicher.set(aufgabe, fehlerZahl);
    const spruch = zufallsSpruch();
    vorladen([naechsterSpruch().text]);
    let erwartet = textNummer;
    const zeige = (t) => {
      if (!aktiv || textNummer !== erwartet) return; // inzwischen ist etwas anderes passiert
      zeigeText(t, false);
      erwartet = textNummer;
    };
    if (nachAktuellem) sprich(spruch.text, spruch.wer, true, () => zeige(spruch));
    else {
      zeigeText(spruch);
      erwartet = textNummer;
    }
    if (tipp && mitTipp) sprich(tipp, wer, true, () => zeige({ wer, text: tipp }));
  }
  // Nur die Aufnahmen dieser Aufgabe vorladen (alle auf einmal wären für iOS zu viel)
  vorladen([naechsterSpruch().text, ...texte.map((t) => t.text), aufgabe.hinweis, aufgabe.lob?.text, aufgabe.danach?.text].filter(Boolean));
  // Beim Neustart nach einem Fehler nicht wieder vorlesen – sonst wird der Aufmunterungs-Spruch abgeschnitten
  if (texte.length) zeigeText(texte[0], !opt.neustart);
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
    (aufgabe.baeume || []).forEach((f) => stueck("🌳", f, "hindernis"));
    if (aufgabe.stellung) {
      const { brett: b } = baueStellung(aufgabe.stellung.weiss, aufgabe.stellung.schwarz);
      for (const [f, st] of Object.entries(b)) stueck(figurSvg(st[1], st[0]), f, "figur" + (st[0] === "s" ? " schwarz" : ""));
      const k = koenigFeld(b, "w");
      if (k && imSchach({ brett: b, am: "w" })) feldEl(k).classList.add("schach");
    }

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
        ermutige(aufgabe.hinweis || "Das passt leider nicht. Versuch es nochmal!");
      }
    };
  }

  // ---------- Aufgabe: Figur ziehen, Sterne sammeln, Wölfe fangen ----------
  function starteSammeln() {
    let typ = aufgabe.figur.typ;
    let name = FIGUR_NAME[typ];
    const optimal = besteZugzahl(aufgabe);
    const sperren = hindernisse(aufgabe);
    let z = startZustand(aufgabe);
    let gesperrt = false;

    (aufgabe.baeume || []).forEach((f) => stueck("🌳", f, "hindernis"));
    (aufgabe.steine || []).forEach((f) => stueck("🪨", f, "hindernis"));
    (aufgabe.woelfe || []).forEach((w) => w.weg && !w.rundweg && !w.sammelt && stueck(w.zielBild || "🌲", w.weg[w.weg.length - 1], "hindernis wald"));
    const sternEls = new Map(z.sterne.map((f) => [f, stueck("⭐", f, "stern")]));
    const wolfEls = (aufgabe.woelfe || []).map((w, wi) =>
      stueck(`${w.figur ? figurSvg(w.figur, "s") : '<span class="wolf-bild">🐺</span>'}${w.name ? `<span class="name">${w.name}</span>` : ""}`,
        z.woelfe[wi].feld, "wolf" + (w.weg ? " laeuft" : "") + (w.figur ? " figur schwarz" : "")));
    const gegnerEls = z.gegner.map((g) => stueck(figurSvg(g.stein[1], "s"), g.feld, "figur schwarz"));
    const figurEl = stueck(figurSvg(typ), z.pos, "figur aktiv");

    function zeigeStatus() {
      statusEl.innerHTML = `Züge: <b>${z.zuege}</b>` + (optimal ? ` <span class="ziel-zuege">⭐⭐⭐ mit ${optimal} ${optimal === 1 ? "Zug" : "Zügen"}</span>` : "");
    }
    function zeigeSpuren() {
      felderEl.querySelectorAll(".spur").forEach((el) => el.classList.remove("spur"));
      (aufgabe.woelfe || []).forEach((w, wi) => {
        if (!w.weg || z.woelfe[wi].gefangen) return;
        const spur = w.rundweg ? w.weg.filter((f) => f !== z.woelfe[wi].feld)
          : w.sammelt ? w.weg.slice(z.woelfe[wi].i + 1) : w.weg.slice(z.woelfe[wi].i + 1, -1);
        spur.forEach((f) => feldEl(f).classList.add("spur"));
      });
      felderEl.querySelectorAll(".gefahr").forEach((el) => el.classList.remove("gefahr"));
      gefahrFelder(aufgabe, z).forEach((f) => feldEl(f).classList.add("gefahr"));
    }
    function zeigeZiele() {
      felderEl.querySelectorAll(".ziel, .schlag").forEach((el) => el.classList.remove("ziel", "schlag"));
      if (gesperrt) return;
      const { ziele, schlaege } = moeglicheZuege(aufgabe, z);
      ziele.forEach((f) => feldEl(f).classList.add("ziel"));
      schlaege.forEach((f) => feldEl(f).classList.add("schlag"));
    }
    function hinweisFuer(f) {
      if (typ === "koenig") {
        if (sperren.has(f) || z.woelfe.some((w) => w.unfangbar && w.feld === f)) return "Dort steht etwas im Weg. Da kann der König nicht hin.";
        if (aufBahn(typ, z.pos, f)) return "Vorsicht! Dieses Feld greift ein Wolf an. Dorthin darf der König nicht.";
        return "Der König geht immer nur einen Schritt. Schau auf die grünen Felder!";
      }
      if (sperren.has(f)) return `Dort steht etwas im Weg. Da kann ${name.der} nicht hin.`;
      if (typ !== "springer" && typ !== "bauer" && aufBahn(typ, z.pos, f)) return `Da ist etwas im Weg! ${name.Der} kann nicht darüber springen.`;
      if (typ === "springer") return "Da kann der Springer nicht hin. Er springt immer zwei Felder geradeaus und eins zur Seite. Schau auf die grünen Felder!";
      if (typ === "bauer") {
        if (aufBahn("turm", z.pos, f) && f[0] === z.pos[0] && f > z.pos) return "Da ist etwas im Weg! Der Bauer kann nicht darüber springen und geradeaus nicht schlagen.";
        return "Der Bauer geht nur geradeaus nach vorn. Schlagen kann er nur schräg nach vorn. Schau auf die grünen Felder!";
      }
      if (typ === "turm") return "Da kann der Turm nicht hin. Er fährt nur geradeaus. Schau auf die grünen Felder!";
      if (typ === "laeufer") return "Da kann der Läufer nicht hin. Er fährt nur schräg. Schau auf die grünen Felder!";
      return `Da kann ${name.der} nicht hin. Schau auf die grünen Felder!`;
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
        ermutige(hinweisFuer(f));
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
        } else if (e.art === "umwandlung") {
          typ = z.typ;
          name = FIGUR_NAME[typ];
          figurEl.innerHTML = figurSvg(typ);
          figurEl.classList.remove("huepf");
          void figurEl.offsetWidth;
          figurEl.classList.add("huepf");
          klang("sieg");
          sage("eichhoernchen", "Umwandlung! Dein Bauer ist jetzt eine Dame!");
          await warte(700);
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
        } else if (e.art === "gefressen") {
          sternEls.get(e.feld)?.classList.add("gefressen");
          klang("wolf");
          await warte(300);
        } else if (e.art === "gegner-geschlagen") {
          gegnerEls[e.gi].classList.add("flieht");
          klang("fang");
          sage("eichhoernchen", "Geschlagen! Ab in den Wald mit dir!");
          await warte(400);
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
        ermutige(aufgabe.hinweis, "eichhoernchen", true);
        await warte(900);
        zeigeNochmal(`${def.name || "Der Wolf"} ist entwischt!`);
        return;
      }
      if (z.gefressen) {
        const wi = ereignisse.find((e) => e.art === "gefressen").wi;
        const def = aufgabe.woelfe[wi];
        sage("wolf", def.frisst || "Mjam! Lecker Stern!", def.name);
        ermutige(aufgabe.hinweis, "eichhoernchen", true);
        await warte(1200);
        zeigeNochmal(`${def.name || "Der Wolf"} hat einen Stern gefressen!`);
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

  // ---------- Aufgabe: Taktik (echte Stellung, die Wölfe antworten) ----------
  function starteTaktik() {
    const start = taktikStart(aufgabe);
    const ziel = zielwert(aufgabe, start);
    let pos, rest, auswahl, gesperrt, ersterZug;
    let fehler = 0;
    let els = new Map();

    const folge = aufgabe.ziel.art === "folge";
    let schritt = 0;
    const zielText = aufgabe.auftrag ||
      (folge ? "Ziel: Finde einen guten Zug!" :
      aufgabe.ziel.art === "matt" ? `Ziel: Schachmatt${aufgabe.zuege > 1 ? ` in ${aufgabe.zuege} Zügen` : ""}`
        : aufgabe.ziel.art === "sicher" ? "Ziel: Nichts verlieren!" : "Ziel: Gewinne eine Figur!");

    function aufbauen(quelle = start) {
      ebene.innerHTML = "";
      els = new Map();
      bereich.querySelector(".brett-hinweis")?.remove();
      pos = { brett: { ...quelle.brett }, am: "w", rechte: quelle.rechte || "" };
      if (quelle === start) schritt = 0;
      rest = aufgabe.zuege || 1;
      auswahl = null;
      gesperrt = false;
      ersterZug = true;
      for (const [f, st] of Object.entries(pos.brett)) {
        const name = aufgabe.namen?.[f] ? `<span class="name">${aufgabe.namen[f]}</span>` : "";
        const el = st[1] === "X" ? stueck("🌳", f, "hindernis")
          : stueck(figurSvg(st[1], st[0]) + name, f, "figur" + (st[0] === "s" ? " schwarz" : "") + (name ? " wolf" : ""));
        els.set(f, el);
      }
      const eigene = Object.entries(pos.brett).filter(([, st]) => st[0] === "w");
      if (eigene.length === 1) waehle(eigene[0][0]);
      markiere();
    }
    function zeigeStatus() {
      statusEl.innerHTML = `${zielText}` + (fehler ? ` <span class="ziel-zuege">Versuche: ${fehler + 1}</span>` : "");
    }
    function markiere() {
      felderEl.querySelectorAll(".ziel, .schlag, .auswahl, .schach").forEach((el) => el.classList.remove("ziel", "schlag", "auswahl", "schach"));
      for (const farbe of ["w", "s"]) {
        const k = koenigFeld(pos.brett, farbe);
        if (k && imSchach(pos, farbe)) feldEl(k).classList.add("schach");
      }
      if (!auswahl || gesperrt) return;
      feldEl(auswahl).classList.add("auswahl");
      for (const z of legaleZuege(pos).filter((z) => z.von === auswahl))
        feldEl(z.nach).classList.add(z.geschlagen ? "schlag" : "ziel");
    }
    function waehle(f) {
      auswahl = f;
      markiere();
    }
    function zeigeAngriffe(f) {
      const felder = angriffeVon(pos.brett, f, pos.brett[f]);
      felder.forEach((g) => feldEl(g).classList.add("bedroht"));
      setTimeout(() => felder.forEach((g) => feldEl(g)?.classList.remove("bedroht")), 1600);
    }
    async function bewege(zug) {
      const el = els.get(zug.von);
      const opfer = els.get(zug.nach);
      if (opfer) {
        opfer.classList.add("flieht");
        setTimeout(() => opfer.remove(), 700);
      }
      els.delete(zug.von);
      els.set(zug.nach, el);
      setzePos(el, zug.nach);
      if (zug.rochade) {
        const turm = els.get(zug.rochade.von);
        els.delete(zug.rochade.von);
        els.set(zug.rochade.nach, turm);
        setTimeout(() => setzePos(turm, zug.rochade.nach), 150);
      }
      if (zug.umwandlung) el.innerHTML = figurSvg("D", zug.stein[0]);
      klang(opfer ? "fang" : "zug");
      pos = schachZug(pos, zug);
      await warte(450);
    }

    beiTipp = async (f) => {
      if (gesperrt) return;
      const stein = pos.brett[f];
      if (stein && stein[0] === "w") {
        if (!legaleZuege(pos).some((z) => z.von === f)) {
          blinkeFalsch(f);
          sage("eichhoernchen", imSchach(pos) ? "Dein König steht im Schach! Diese Figur kann das nicht verhindern."
            : "Diese Figur kann gerade nicht ziehen. Sonst stünde dein König im Schach.");
          return;
        }
        waehle(f);
        return;
      }
      if (stein && stein[0] === "s" && !auswahl) {
        zeigeAngriffe(f);
        sage("eichhoernchen", "Dieser Wolf greift die roten Felder an.");
        return;
      }
      if (!auswahl) {
        sage("eichhoernchen", "Tippe zuerst eine deiner weißen Figuren an.");
        return;
      }
      const zug = legaleZuege(pos).find((z) => z.von === auswahl && z.nach === f);
      if (!zug) {
        if (stein && stein[0] === "s") {
          zeigeAngriffe(f);
        }
        blinkeFalsch(f);
        klang("falsch");
        const grund = grundFuerVerbot(pos, auswahl, f);
        const wort = FIGUR_WORT[pos.brett[auswahl][1]];
        sage("eichhoernchen",
          grund === "koenig-gefahr" ? "Vorsicht! Dieses Feld greift ein Wolf an. Dein König darf da nicht hin."
            : grund === "schach" ? "Dein König steht im Schach! Du musst zuerst das Schach abwehren."
              : grund === "fesselung" ? `Wenn ${wort.der} zieht, steht dein König im Schach. ${wort.der[0].toUpperCase() + wort.der.slice(1)} ist gefesselt!`
                : `Da kann ${wort.der} nicht hin. Schau auf die grünen Felder!`);
        return;
      }

      gesperrt = true;
      const vorher = pos;
      if (folge) return folgeZug(zug, vorher);
      const richtig = (!ersterZug || !aufgabe.mitFigur || zug.stein[1] === aufgabe.mitFigur) && zugErfuellt(vorher, zug, ziel, rest);
      ersterZug = false;
      auswahl = null;
      markiere();
      await bewege(zug);
      markiere();
      if (!aktiv) return;

      if (!richtig) {
        fehler++;
        zeigeStatus();
        const antwort = wolfsAntwort(pos, rest - 1);
        let text = aufgabe.hinweis || "Das hat leider nicht geklappt.";
        if (istPatt(pos)) {
          text = "Patt! Der Wolfskönig steht nicht im Schach, kann aber nicht mehr ziehen. Das ist unentschieden! " + text;
        } else if (antwort) {
          await warte(300);
          const opfer = antwort.geschlagen;
          await bewege(antwort);
          markiere();
          if (opfer) text = `Oh nein! Der Wolf schnappt sich ${FIGUR_WORT[opfer[1]].dein}. ${text}`;
          else if (aufgabe.ziel.art === "matt") text = `Das ist noch kein Schachmatt. ${text}`;
        }
        klang("wolf");
        ermutige(text);
        await warte(700);
        zeigeNochmal("Versuch es nochmal!", true);
        return;
      }

      rest--;
      if (erreicht(pos, ziel, rest)) {
        klang("gut");
        if (aufgabe.erfolg) sage(aufgabe.erfolg.wer, aufgabe.erfolg.text);
        await warte(aufgabe.erfolg ? 1400 : 700);
        beenden(sterneFuerFehler(fehler), { fehler });
        return;
      }
      // Die Wölfe antworten
      await warte(350);
      const antwort = wolfsAntwort(pos, rest);
      if (antwort) {
        const schach = imSchach(schachZug(pos, antwort), "w");
        await bewege(antwort);
        markiere();
        if (schach) sage("eichhoernchen", "Schach! Pass auf deinen König auf!");
      }
      if (aufgabe.danach) sage(aufgabe.danach.wer, aufgabe.danach.text, aufgabe.danach.name);
      else sage("eichhoernchen", "Und jetzt? Finde den nächsten Zug!");
      gesperrt = false;
      // Die zuletzt gezogene Figur bleibt ausgewählt (wenn sie noch ziehen kann)
      if (legaleZuege(pos).some((z) => z.von === zug.nach)) waehle(zug.nach);
      else {
        const eigene = Object.entries(pos.brett).filter(([, st]) => st[0] === "w");
        if (eigene.length === 1) waehle(eigene[0][0]);
      }
    };

    const angriffKnopf = wurzel.querySelector('[data-aktion="angriffe"]');
    angriffKnopf.hidden = false;
    angriffKnopf.addEventListener("click", () => {
      const felder = [...alleAngriffe(pos.brett, "s")];
      felder.forEach((g) => feldEl(g).classList.add("bedroht"));
      setTimeout(() => felder.forEach((g) => feldEl(g)?.classList.remove("bedroht")), 2500);
      sage("eichhoernchen", "Die roten Kreise zeigen, welche Felder die Wölfe angreifen.");
    });

    // Eröffnungsfolge: Schritt für Schritt, der Wolf antwortet mit festen Zügen
    async function folgeZug(zug, vorher) {
      const st = aufgabe.ziel.schritte[schritt];
      auswahl = null;
      markiere();
      await bewege(zug);
      markiere();
      if (!aktiv) return;
      const t = zugText(zug);
      if (!st.richtig.includes(t)) {
        fehler++;
        zeigeStatus();
        klang("falsch");
        ermutige((st.falsch && st.falsch[t]) || st.hinweis || aufgabe.hinweis || "Das ist hier kein guter Zug. Versuch einen anderen!");
        await warte(1600);
        if (!aktiv) return;
        aufbauen(vorher);
        gesperrt = false;
        return;
      }
      klang("gut");
      if (st.lob) sage(st.lob.wer, st.lob.text, st.lob.name);
      schritt++;
      // Antwort des Wolfs: für diesen Zug oder "*" (für alle); bei einer Liste der erste erlaubte Zug.
      // Auch nach dem letzten Schritt möglich (z. B. um einen Rücktausch zu zeigen).
      const wunsch = st.antwort?.[t] ?? st.antwort?.["*"];
      if (wunsch) {
        await warte(st.lob ? 1600 : 500);
        const liste = [].concat(wunsch);
        const antwort = liste.map((w) => legaleZuege(pos).find((z) => zugText(z) === w)).find(Boolean);
        if (antwort) await bewege(antwort);
        markiere();
        if (st.danach) sage(st.danach.wer, st.danach.text, st.danach.name);
      }
      if (schritt >= aufgabe.ziel.schritte.length) {
        await warte(st.danach ? 1800 : st.lob ? 1600 : 700);
        beenden(sterneFuerFehler(fehler), { fehler });
        return;
      }
      const naechster = aufgabe.ziel.schritte[schritt];
      if (naechster.text) sage(naechster.text.wer, naechster.text.text, naechster.text.name);
      gesperrt = false;
    }

    neustartIntern = () => {
      aufbauen();
      zeigeStatus();
      // Text nur anzeigen, nicht neu vorlesen – Spruch und Tipp laufen weiter
      if (texte.length) zeigeText(texte[Math.min(textIndex, texte.length - 1)], false);
    };
    aufbauen();
    zeigeStatus();
  }

  let neustartIntern = null;
  wurzel.addEventListener("click", (e) => {
    if (e.target.closest('[data-aktion="nochmal-intern"]') && neustartIntern) neustartIntern();
  });

  function zeigeNochmal(text, intern = false) {
    bereich.insertAdjacentHTML("beforeend", `
      <div class="brett-hinweis">
        <p>${text}</p>
        <button class="knopf" data-aktion="${intern ? "nochmal-intern" : "nochmal"}">↺ Nochmal versuchen</button>
      </div>`);
  }

  if (aufgabe.art === "antippen") starteAntippen();
  else if (aufgabe.art === "taktik") starteTaktik();
  else starteSammeln();

  // weiterSprechen: beim Neustart nach einem Fehler laufen Spruch und Tipp zu Ende
  return (weiterSprechen = false) => {
    aktiv = false;
    groesse.disconnect();
    if (!weiterSprechen) stoppe();
  };
}
