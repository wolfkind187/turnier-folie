// Rangliste sortieren (FAB-071-02 Nachtrag). Gemeinsam für Folie, Cockpit und Siegerbild.
// Punkte absteigend; bei Gleichstand höhere Feinwertung oben; fehlt sie bei einem davon, bleibt die Eintrage-Reihenfolge.
// Gleiche Punkte und gleiche Feinwertung = gleicher Platz (1, 1, 3). Ungültige Zahlen zählen als leer.
(function (wurzel) {
  function zahl(x) {
    const s = String(x == null ? '' : x).trim().replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(s) || /^-?\.\d+$/.test(s) ? parseFloat(s) : null;
  }
  // Anzeige: Zahl mit Komma, ganze Zahlen ohne Nachkommastellen
  function zeigen(n) { return n === null ? '' : String(n).replace('.', ','); }

  function sortieren(liste) {
    const zeilen = (Array.isArray(liste) ? liste : [])
      .map((r, i) => ({ name: String((r && r.name) || '').trim(), p: zahl(r && r.punkte), f: zahl(r && r.fein), i }))
      .filter(r => r.name);
    // Gruppen mit gleichen Punkten: nur wenn alle eine Feinwertung haben, danach sortieren,
    // sonst bleibt die ganze Gruppe in Eintrage-Reihenfolge (so bleibt die Sortierung eindeutig).
    const alleFein = new Map();
    zeilen.forEach(r => alleFein.set(r.p, (alleFein.has(r.p) ? alleFein.get(r.p) : true) && r.f !== null));
    zeilen.sort((a, b) => {
      if (a.p === null || b.p === null) return (a.p === null) - (b.p === null) || a.i - b.i; // ohne Punkte ganz unten
      if (a.p !== b.p) return b.p - a.p;
      if (alleFein.get(a.p) && a.f !== b.f) return b.f - a.f;
      return a.i - b.i;
    });
    let platz = 0;
    return zeilen.map((r, n) => {
      const v = zeilen[n - 1];
      const gleich = v && r.p !== null && v.p === r.p && r.f !== null && v.f === r.f;
      if (!gleich) platz = n + 1;
      return { name: r.name, punkte: zeigen(r.p), fein: zeigen(r.f), platz };
    });
  }

  const api = { sortieren, zahl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else wurzel.Rangliste = api;
})(typeof window !== 'undefined' ? window : globalThis);
