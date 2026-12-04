// Fortschritt auf dem Gerät speichern (localStorage). Es gibt nur ein Kind, also keine Profile.

const SCHLUESSEL = "schach-ueben";

const STANDARD = {
  sterne: {}, // "turm-0": 3, …  (beste Sternzahl je Aufgabe)
  geschichteGesehen: false,
  vorlesen: true,
  toene: true,
};

export function lade() {
  try {
    const gespeichert = JSON.parse(localStorage.getItem(SCHLUESSEL) || "{}");
    return { ...STANDARD, ...gespeichert, sterne: { ...(gespeichert.sterne || {}) } };
  } catch {
    return { ...STANDARD, sterne: {} };
  }
}

export function speichere(daten) {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(daten));
  } catch {
    // z. B. privater Modus – dann eben ohne Speichern
  }
}

export function loesche() {
  try {
    localStorage.removeItem(SCHLUESSEL);
  } catch {}
  return lade();
}
