// Schachfiguren als eigene, einfache SVG-Zeichnungen (weiße Figuren des Kindes).

const STIL = 'fill="#fffdf6" stroke="#3b2f22" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';

const FORMEN = {
  turm: `
    <rect x="10" y="35" width="25" height="5.5" rx="2"/>
    <path d="M13 35l1.5-4h16l1.5 4z"/>
    <rect x="14.5" y="17" width="16" height="14" rx="1"/>
    <path d="M11.5 8.5h5v3.5h3.5V8.5h5v3.5h3.5V8.5h5V17h-22z"/>`,
  laeufer: `
    <rect x="10" y="35" width="25" height="5.5" rx="2"/>
    <path d="M15 35c0-4 2-7 3.5-9h8c1.5 2 3.5 5 3.5 9z"/>
    <path d="M22.5 8.5c-5 3.5-8.5 8.5-8.5 12.5 0 3.5 3.5 5 8.5 5s8.5-1.5 8.5-5c0-4-3.5-9-8.5-12.5z"/>
    <circle cx="22.5" cy="6.5" r="2.6"/>
    <path d="M25.5 13.5l-4.5 6" fill="none"/>`,
};

export function figurSvg(typ) {
  return `<svg class="figur-svg" viewBox="0 0 45 45" aria-hidden="true"><g ${STIL}>${FORMEN[typ] || ""}</g></svg>`;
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
