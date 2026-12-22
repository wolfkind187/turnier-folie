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
  logo: 'bilder/logo.png'
};
