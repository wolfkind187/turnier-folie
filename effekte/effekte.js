// Effekte: kurze Einblendungen über jedem Zustand. Das Cockpit macht aus jeder Zeile einen Knopf.
//
// Einen neuen Effekt dazulegen: eine Zeile nach dem Muster unten anhängen.
//   art: 'text'      → großer Schriftzug, text: was erscheint
//   art: 'konfetti'  → Konfetti von oben
//   art: 'bild'      → ein Bild aus diesem Ordner, bild: 'effekte/datei.png'
//   ton: 'effekte/datei.mp3' (freiwillig) → spielt nur, wenn im Cockpit „Ton bei Effekten“ an ist
//   farbe: 'violett' (Standard) oder 'gold' oder 'gruen'
// Danach die Folie neu veröffentlichen (siehe Projekt-Anleitung), sonst kennt sie der Streamer nicht.
window.EFFEKTE = [
  { id: 'schach',   knopf: 'Schach!',          art: 'text', text: 'Schach!' },
  { id: 'matt',     knopf: 'Matt!',            art: 'text', text: 'Matt!', farbe: 'gold' },
  { id: 'zug',      knopf: 'Was für ein Zug!', art: 'text', text: 'Was für ein Zug!', farbe: 'gruen' },
  { id: 'konfetti', knopf: 'Konfetti',         art: 'konfetti' }
];
