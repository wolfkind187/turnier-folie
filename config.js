// Öffentliche Einstellungen der Folie. Hier steht KEIN Sende-Schlüssel.
// Der Folie-Schlüssel kann bei Ably nur lesen (Rechte: Subscribe, History).
window.TURNIER_CONFIG = {
  kanal: 'turnier:live',
  folieSchluessel: 'HIER-FOLIE-SCHLUESSEL',
  rest: 'https://rest.ably.io',
  realtime: 'https://realtime.ably.io',
  // Fester Link der Folie (für den Streamer). Wird nach dem Veröffentlichen eingetragen.
  folienLink: 'https://wolfkind187.github.io/turnier-folie/',
  // Club-Logo (nur mit Einverständnis des Clubs), z. B. 'bilder/logo.png'. Leer = gezeichnete Krone.
  logo: 'bilder/logo.png',
  // Szenen in der OBS-Datei des Streamers (FAB-071-03: je Ansicht mit und ohne Co-Moderator).
  // Die Folie schaltet nur zwischen diesen Szenen und nur, wenn OBS gerade auf einer davon steht.
  // „alt“: Namen aus der ersten OBS-Datei (FAB-071-02), damit eine noch nicht neu importierte Sammlung weiter geht.
  obsSzenen: {
    turnier: 'Chess Cup – Turnier', turnierOhne: 'Chess Cup – Turnier ohne Co-Mod',
    start: 'Chess Cup – Startseite', startOhne: 'Chess Cup – Startseite ohne Co-Mod',
    alt: { turnier: "Royal Rocky's Chess Cup", start: 'Chess Cup – Startseite' }
  }
};
