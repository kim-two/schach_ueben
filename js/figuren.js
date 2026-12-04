// Schachfiguren als eigene, einfache SVG-Zeichnungen.
// Weiß = Figuren des Kindes, Schwarz = Figuren der Wölfe (mit kleinem Wolfsabzeichen).

const STIL = {
  w: 'fill="#fffdf6" stroke="#3b2f22" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"',
  s: 'fill="#3d3f4a" stroke="#15161b" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"',
};
const LINIE = { w: "#3b2f22", s: "#c9ccd6" };

const SOCKEL = `<rect x="10" y="35" width="25" height="5.5" rx="2"/>`;

const FORMEN = {
  turm: (l) => `${SOCKEL}
    <path d="M13 35l1.5-4h16l1.5 4z"/>
    <rect x="14.5" y="17" width="16" height="14" rx="1"/>
    <path d="M11.5 8.5h5v3.5h3.5V8.5h5v3.5h3.5V8.5h5V17h-22z"/>`,
  laeufer: (l) => `${SOCKEL}
    <path d="M15 35c0-4 2-7 3.5-9h8c1.5 2 3.5 5 3.5 9z"/>
    <path d="M22.5 8.5c-5 3.5-8.5 8.5-8.5 12.5 0 3.5 3.5 5 8.5 5s8.5-1.5 8.5-5c0-4-3.5-9-8.5-12.5z"/>
    <circle cx="22.5" cy="6.5" r="2.6"/>
    <path d="M25.5 13.5l-4.5 6" fill="none" stroke="${l}"/>`,
  dame: (l) => `${SOCKEL}
    <path d="M13 35c0-5 2-9 4-12h11c2 3 4 7 4 12z"/>
    <path d="M10 13l5 11h15l5-11-6.5 6-2.5-9-3.5 8-3.5-8-2.5 9z"/>
    <circle cx="10" cy="11.5" r="2.3"/><circle cx="17" cy="8.5" r="2.3"/><circle cx="22.5" cy="7" r="2.3"/>
    <circle cx="28" cy="8.5" r="2.3"/><circle cx="35" cy="11.5" r="2.3"/>
    <path d="M15.5 24h14" fill="none" stroke="${l}"/>`,
  koenig: (l) => `${SOCKEL}
    <path d="M13 35c0-5 2-9 4-12h11c2 3 4 7 4 12z"/>
    <path d="M12 23c-3-4-1-9 4-9 3 0 5 2 6.5 4 1.5-2 3.5-4 6.5-4 5 0 7 5 4 9z"/>
    <path d="M22.5 4v9M19 7.5h7" fill="none"/>
    <path d="M15.5 23h14" fill="none" stroke="${l}"/>`,
  springer: (l) => `${SOCKEL}
    <path d="M14 35c0-6 3-9 6-12-4 1-6 3-8 2-2-1-1-4 1-6 3-3 6-6 8-10l1.5 3c5 0 10 5 10 13 0 4-1 7-1.5 10z"/>
    <circle cx="20" cy="13.5" r="1.3" fill="${l}" stroke="none"/>
    <path d="M25 9.5l1.5-4" fill="none"/>`,
  bauer: (l) => `${SOCKEL}
    <path d="M15 35c0-5 3-8 5-9.5h5c2 1.5 5 4.5 5 9.5z"/>
    <path d="M17.5 25.5h10l-1.5-3h-7z"/>
    <circle cx="22.5" cy="16" r="5.5"/>`,
};

const BUCHSTABE = { K: "koenig", D: "dame", T: "turm", L: "laeufer", S: "springer", B: "bauer" };

/**
 * typ: "turm", "laeufer", … oder Buchstabe "T", "L", …
 * farbe: "w" (Kind) oder "s" (Wolf)
 */
export function figurSvg(typ, farbe = "w") {
  const name = BUCHSTABE[typ] || typ;
  const form = FORMEN[name];
  const abzeichen = farbe === "s" ? `<text x="39" y="10" font-size="9" text-anchor="middle">🐺</text>` : "";
  return `<svg class="figur-svg" viewBox="0 0 45 45" aria-hidden="true"><g ${STIL[farbe]}>${form ? form(LINIE[farbe]) : ""}</g>${abzeichen}</svg>`;
}

/** Kleines Schachbrett-Symbol für die Karte */
export function brettSvg() {
  let felder = "";
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++)
      if ((x + y) % 2 === 1) felder += `<rect x="${6 + x * 8.25}" y="${6 + y * 8.25}" width="8.25" height="8.25"/>`;
  return `<svg class="figur-svg" viewBox="0 0 45 45" aria-hidden="true">
    <rect x="6" y="6" width="33" height="33" rx="2" fill="#f0d9b5" stroke="#3b2f22" stroke-width="1.8"/>
    <g fill="#b58863">${felder}</g>
    <rect x="6" y="6" width="33" height="33" rx="2" fill="none" stroke="#3b2f22" stroke-width="1.8"/></svg>`;
}
