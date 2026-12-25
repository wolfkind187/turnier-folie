// Skizzen für die Einrichtung: vereinfachtes OBS-Fenster (dunkel), rote Kreise zeigen, wo man klickt.
// Gemeinsam genutzt von anleitung.html und kurzanleitung.html. Nur Zeichnungen, keine echten Bildschirmfotos.
(function () {
  const F = "font-family='Segoe UI, Inter, Arial, sans-serif'";
  const ROT = '#ff3b3b';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const txt = (x, y, s, o) => `<text x="${x}" y="${y}" ${F} font-size="${(o && o.g) || 15}" fill="${(o && o.f) || '#dfe3e8'}"${o && o.m ? ' text-anchor="middle"' : ''}${o && o.b ? ' font-weight="700"' : ''}>${esc(s)}</text>`;
  const kreis = (x, y, w, h) => `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2 + 14}" ry="${h / 2 + 10}" fill="none" stroke="${ROT}" stroke-width="5"/>`;
  const pfeil = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ROT}" stroke-width="5" stroke-linecap="round" marker-end="url(#spitze)"/>`;
  const MENUE = ['Datei', 'Bearbeiten', 'Ansicht', 'Docks', 'Profil', 'Szenensammlung', 'Werkzeuge', 'Hilfe'];
  const QUELLEN = ['Turnier-Folie', 'Discord Pegel', 'Kamera', 'chess.com'];

  // Grundfenster 800 × 500. o: { menue: index offen, eintraege: [...], quellen: true, vorschau: 'leer'|'folie', kreise: [[x,y,w,h]], dialog: svg }
  function obs(o) {
    o = o || {};
    let s = `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img">
<defs><marker id="spitze" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${ROT}"/></marker></defs>
<rect width="800" height="500" rx="10" fill="#1f2228"/><rect width="800" height="30" rx="10" fill="#2b2e35"/>
${txt(14, 20, 'OBS Studio', { f: '#9aa3ad', g: 13 })}`;
    // Menüleiste
    let x = 10; const pos = [];
    s += `<rect y="30" width="800" height="28" fill="#25282e"/>`;
    MENUE.forEach((m, i) => { const w = m.length * 8 + 14; pos.push([x, 33, w, 22]);
      if (o.menue === i) s += `<rect x="${x}" y="33" width="${w}" height="22" rx="4" fill="#3d6bd6"/>`;
      s += txt(x + 7, 49, m, { g: 14 }); x += w + 4; });
    // Vorschau
    s += `<rect x="20" y="70" width="560" height="250" fill="#0c0d10" stroke="#3a3e46"/>`;
    if (o.vorschau === 'folie') s += folieMini(20, 70, 560, 250);
    else s += txt(300, 200, '(leer)', { f: '#555c66', m: true });
    // Docks unten
    const dock = (dx, titel, w) => `<rect x="${dx}" y="332" width="${w}" height="156" rx="4" fill="#272a31" stroke="#3a3e46"/>${txt(dx + 8, 350, titel, { g: 13, f: '#9aa3ad', b: true })}`;
    s += dock(20, 'Szenen', 170) + dock(198, 'Quellen', 220) + dock(426, 'Audio-Mixer', 200) + dock(634, 'Steuerung', 146);
    if (o.quellen) {
      s += `<rect x="26" y="358" width="158" height="22" rx="3" fill="#3d6bd6"/>` + txt(32, 374, "Royal Rocky's Chess Cup", { g: 12 });
      QUELLEN.forEach((q, i) => { const y = 358 + i * 26;
        s += `<rect x="204" y="${y}" width="208" height="22" rx="3" fill="${o.markiert === i ? '#3d6bd6' : '#30343c'}"/>` +
          augeIcon(210, y + 4, o.augeAus === i) + txt(234, y + 16, q, { g: 13 }) + schloss(392, y + 5); });
    }
    s += `<rect x="644" y="360" width="126" height="24" rx="4" fill="#3a3e46"/>${txt(707, 377, 'Stream starten', { g: 12, m: true })}`;
    // offenes Menü
    if (o.menue !== undefined && o.eintraege) {
      const [mx] = pos[o.menue]; const w = 270;
      s += `<rect x="${mx}" y="56" width="${w}" height="${o.eintraege.length * 28 + 8}" rx="5" fill="#2f333b" stroke="#4a4f59"/>`;
      o.eintraege.forEach((e, i) => { if (e === '-') { s += `<line x1="${mx + 8}" x2="${mx + w - 8}" y1="${68 + i * 28}" y2="${68 + i * 28}" stroke="#4a4f59"/>`; return; }
        s += txt(mx + 14, 79 + i * 28, e, { g: 14 }); });
      if (o.menueKreis) s += kreis(...pos[o.menue]);
      if (o.eintragKreis !== undefined) s += kreis(mx + 8, 63 + o.eintragKreis * 28, w - 16, 22);
    }
    if (o.dialog) s += o.dialog;
    (o.kreise || []).forEach(k => { s += kreis(...k); });
    (o.pfeile || []).forEach(p => { s += pfeil(...p); });
    return s + '</svg>';
  }
  function augeIcon(x, y, aus) {
    return `<g transform="translate(${x},${y})"><path d="M1,7 Q9,-1 17,7 Q9,15 1,7 z" fill="none" stroke="#cfd5dc" stroke-width="1.6"/><circle cx="9" cy="7" r="3" fill="#cfd5dc"/>${aus ? '<line x1="1" y1="14" x2="17" y2="0" stroke="#ff6b6b" stroke-width="2"/>' : ''}</g>`;
  }
  const schloss = (x, y) => `<g transform="translate(${x},${y})" opacity=".55"><rect x="0" y="5" width="10" height="8" rx="1.5" fill="#cfd5dc"/><path d="M2,5 V3 a3,3 0 0 1 6,0 V5" fill="none" stroke="#cfd5dc" stroke-width="1.5"/></g>`;
  // Kleine Folie in der Vorschau (grüner Rahmen, Kamera links, Brett Mitte, Discord rechts)
  function folieMini(x, y, w, h) {
    const k = w / 1920, X = v => x + v * k, Y = v => y + v * (h / 1080);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0E1A13"/>` +
      `<rect x="${X(40)}" y="${Y(128)}" width="${516 * k}" height="${330 * h / 1080}" fill="#4a5560"/>` +
      `<rect x="${X(576)}" y="${Y(128)}" width="${768 * k}" height="${864 * h / 1080}" fill="#b58863"/>` +
      `<rect x="${X(1364)}" y="${Y(128)}" width="${516 * k}" height="${330 * h / 1080}" fill="#2a2140"/>` +
      `<circle cx="${X(1622)}" cy="${Y(293)}" r="${26}" fill="none" stroke="#6B45C9" stroke-width="4"/>` +
      txt(X(298), Y(310), 'Kamera', { m: true, g: 12 }) + txt(X(960), Y(560), 'chess.com', { m: true, g: 13, f: '#1b1b1b', b: true }) +
      `<rect x="${X(40)}" y="${Y(526)}" width="${516 * k}" height="${466 * h / 1080}" fill="#132A1D"/><rect x="${X(1364)}" y="${Y(526)}" width="${516 * k}" height="${466 * h / 1080}" fill="#132A1D"/>` +
      txt(X(40), Y(80), "Royal Rocky's Chess Cup", { g: 13, f: '#C9A24E', b: true });
  }
  // Dialog-Kasten
  function dialog(x, y, w, h, titel, inhalt) {
    return `<rect x="${x + 6}" y="${y + 8}" width="${w}" height="${h}" rx="8" fill="#000" opacity=".35"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#2b2f37" stroke="#5a606b"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="30" rx="8" fill="#353a44"/>${txt(x + 12, y + 20, titel, { g: 13, f: '#cfd5dc' })}` + inhalt;
  }
  const knopf = (x, y, w, t, blau) => `<rect x="${x}" y="${y}" width="${w}" height="28" rx="5" fill="${blau ? '#3d6bd6' : '#454b56'}"/>${txt(x + w / 2, y + 19, t, { g: 14, m: true })}`;
  const auswahl = (x, y, w, t) => `<rect x="${x}" y="${y}" width="${w}" height="28" rx="4" fill="#1f2228" stroke="#5a606b"/>${txt(x + 10, y + 19, t, { g: 14 })}<path d="M${x + w - 20},${y + 11} l6,7 l6,-7" fill="none" stroke="#cfd5dc" stroke-width="2"/>`;

  const SKIZZEN = {
    // 1) Datei in Discord speichern
    discordDatei() {
      return `<svg viewBox="0 0 800 300" xmlns="http://www.w3.org/2000/svg" role="img"><defs><marker id="spitze" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${ROT}"/></marker></defs>
<rect width="800" height="300" rx="10" fill="#313338"/>${txt(20, 34, 'Discord · Direktnachricht', { f: '#b5bac1', g: 14 })}
<circle cx="50" cy="96" r="22" fill="#6B45C9"/>${txt(84, 90, 'Wolfkind', { b: true, g: 16 })}${txt(84, 112, 'Hier deine Datei für OBS 👍', { g: 15, f: '#dbdee1' })}
<rect x="84" y="128" width="430" height="70" rx="8" fill="#2b2d31" stroke="#1e1f22"/><rect x="100" y="142" width="34" height="42" rx="4" fill="#5865f2"/>
${txt(146, 160, 'Royal Rockys Chess Cup - OBS.json', { g: 15, f: '#00a8fc' })}${txt(146, 182, '18 KB', { g: 13, f: '#949ba4' })}
<g transform="translate(470,150)"><path d="M12,0 V18 M4,11 L12,19 L20,11 M2,24 H22" stroke="#dbdee1" stroke-width="3" fill="none" stroke-linecap="round"/></g>
${kreis(466, 148, 30, 30)}${txt(84, 250, 'Auf den Pfeil klicken: Die Datei landet in „Downloads“.', { g: 16, f: '#ffb3b3' })}</svg>`;
    },
    // 2) Szenensammlung → Importieren
    importieren() {
      return obs({ menue: 5, eintraege: ['Neu', 'Duplizieren', 'Umbenennen', 'Entfernen', '-', 'Importieren', 'Exportieren', '-', 'Unbenannt'],
        menueKreis: true, eintragKreis: 5 });
    },
    // 3) Import-Fenster: „…“, dann „Importieren“
    importFenster() {
      const d = dialog(110, 90, 580, 300, 'Szenensammlung importieren',
        `${txt(130, 146, 'Sammlungsname', { g: 13, f: '#9aa3ad' })}${txt(330, 146, 'Sammlungspfad', { g: 13, f: '#9aa3ad' })}` +
        `<rect x="126" y="156" width="548" height="30" fill="#1f2228" stroke="#5a606b"/>` +
        `<rect x="134" y="164" width="14" height="14" rx="2" fill="#3d6bd6"/>${txt(156, 176, "Royal Rocky's Chess Cup", { g: 13 })}${txt(330, 176, 'C:\\…\\Downloads\\Royal Rockys…json', { g: 13 })}` +
        `<rect x="636" y="160" width="32" height="22" rx="4" fill="#454b56"/>${txt(652, 176, '…', { g: 15, m: true, b: true })}` +
        knopf(470, 344, 100, 'Importieren', true) + knopf(580, 344, 96, 'Schließen'));
      return obs({ dialog: d, kreise: [[636, 160, 32, 22], [470, 344, 100, 28]],
        pfeile: [] });
    },
    // 4) Szenensammlung wählen
    sammlungWaehlen() {
      return obs({ menue: 5, eintraege: ['Neu', 'Duplizieren', 'Umbenennen', 'Entfernen', '-', 'Importieren', 'Exportieren', '-', 'Unbenannt', "Royal Rocky's Chess Cup"],
        eintragKreis: 9 });
    },
    // 5) Kamera wählen
    kamera() {
      const d = dialog(150, 80, 500, 220, "Eigenschaften für 'Kamera'",
        txt(176, 150, 'Gerät', { g: 14, f: '#9aa3ad' }) + auswahl(250, 132, 360, 'Deine Kamera auswählen') +
        knopf(430, 256, 90, 'OK', true) + knopf(530, 256, 100, 'Abbrechen'));
      return obs({ quellen: true, markiert: 2, dialog: d, kreise: [[204, 410, 208, 22], [250, 132, 360, 28], [430, 256, 90, 28]] });
    },
    // 6) chess.com-Fenster wählen
    brett() {
      const d = dialog(150, 80, 500, 220, "Eigenschaften für 'chess.com'",
        txt(176, 150, 'Fenster', { g: 14, f: '#9aa3ad' }) + auswahl(250, 132, 360, '[chrome.exe]: … - Chess.com') +
        knopf(430, 256, 90, 'OK', true) + knopf(530, 256, 100, 'Abbrechen'));
      return obs({ quellen: true, markiert: 3, dialog: d, kreise: [[204, 436, 208, 22], [250, 132, 360, 28], [430, 256, 90, 28]] });
    },
    // 7a) StreamKit-Seite im Browser
    streamkitStart() {
      return `<svg viewBox="0 0 800 300" xmlns="http://www.w3.org/2000/svg" role="img">
<rect width="800" height="300" rx="10" fill="#e9ebee"/><rect width="800" height="44" rx="10" fill="#d4d7dc"/>
<rect x="60" y="10" width="520" height="24" rx="12" fill="#fff" stroke="#b9bec6"/>${txt(78, 27, 'streamkit.discord.com/overlay', { g: 14, f: '#202225' })}
${txt(400, 96, 'OVERLAY FOR OBS & XSPLIT', { g: 20, b: true, m: true, f: '#2b2d31' })}
<rect x="150" y="116" width="150" height="70" rx="6" fill="#5865f2" opacity=".35"/><rect x="325" y="116" width="150" height="70" rx="6" fill="#5865f2" opacity=".35"/><rect x="500" y="116" width="150" height="70" rx="6" fill="#5865f2" opacity=".35"/>
<rect x="240" y="212" width="150" height="36" rx="4" fill="#5865f2"/>${txt(315, 235, 'Install for OBS', { g: 15, m: true, b: true, f: '#fff' })}
<rect x="410" y="212" width="150" height="36" rx="4" fill="#5865f2"/>${txt(485, 235, 'Install for XSplit', { g: 15, m: true, b: true, f: '#fff' })}
${kreis(240, 212, 150, 36)}${kreis(60, 10, 520, 24)}</svg>`;
    },
    // 8a) Voice Widget: Server, Channel, weißes Adressfeld (kein Copy-Knopf)
    streamkitAdresse() {
      return `<svg viewBox="0 0 800 330" xmlns="http://www.w3.org/2000/svg" role="img">
<rect width="800" height="330" rx="10" fill="#e9ebee"/>
<rect x="20" y="16" width="130" height="30" rx="4" fill="#d4d7dc"/>${txt(85, 36, 'STATUS WIDGET', { g: 12, m: true, f: '#4f545c' })}
<rect x="156" y="16" width="130" height="30" rx="4" fill="#d4d7dc"/>${txt(221, 36, 'CHAT WIDGET', { g: 12, m: true, f: '#4f545c' })}
<rect x="292" y="16" width="130" height="30" rx="4" fill="#5865f2"/>${txt(357, 36, 'VOICE WIDGET', { g: 12, m: true, b: true, f: '#fff' })}
${txt(24, 84, 'Server', { g: 14, b: true, f: '#2b2d31' })}<rect x="24" y="92" width="250" height="30" rx="4" fill="#fff" stroke="#b9bec6"/>${txt(34, 112, 'unser Server', { g: 14, f: '#202225' })}
${txt(24, 150, 'Channel', { g: 14, b: true, f: '#2b2d31' })}<rect x="24" y="158" width="250" height="30" rx="4" fill="#fff" stroke="#b9bec6"/>${txt(34, 178, 'Moderatoren-Channel', { g: 14, f: '#202225' })}
<rect x="310" y="76" width="470" height="30" rx="4" fill="#fff" stroke="#8e9297"/>${txt(320, 96, 'https://streamkit.discord.com/overlay/voice/…', { g: 13, f: '#202225' })}
<rect x="310" y="116" width="470" height="196" rx="6" fill="#36393f"/>
<circle cx="350" cy="160" r="20" fill="#7a6bd6"/>${txt(380, 166, 'Wolfkind', { g: 15, f: '#fff' })}<circle cx="350" cy="210" r="20" fill="#5b8f6e"/>${txt(380, 216, 'RockDLee', { g: 15, f: '#fff' })}
${kreis(292, 16, 130, 30)}${kreis(24, 92, 250, 30)}${kreis(24, 158, 250, 30)}${kreis(310, 76, 470, 30)}
<rect x="470" y="268" width="300" height="34" rx="6" fill="#ff3b3b"/>${txt(620, 291, 'ins weiße Feld: Strg+A, Strg+C', { g: 15, m: true, b: true, f: '#fff' })}</svg>`;
    },
    // 7) Discord erlauben
    discordErlauben() {
      return `<svg viewBox="0 0 800 300" xmlns="http://www.w3.org/2000/svg" role="img">
<rect width="800" height="300" rx="10" fill="#313338"/>${txt(20, 34, 'Discord', { f: '#b5bac1', g: 14 })}
<rect x="210" y="56" width="380" height="210" rx="10" fill="#2b2d31" stroke="#1e1f22"/>
${txt(400, 100, 'StreamKit Overlay', { g: 20, b: true, m: true })}${txt(400, 130, 'möchte auf dein Discord-Konto zugreifen', { g: 14, m: true, f: '#b5bac1' })}
<rect x="300" y="208" width="200" height="38" rx="6" fill="#5865f2"/>${txt(400, 233, 'Autorisieren', { g: 16, m: true, b: true })}
${kreis(300, 208, 200, 38)}</svg>`;
    },
    // 8) StreamKit-Adresse in „Discord Pegel“ einfügen
    discordUrl() {
      const d = dialog(130, 80, 540, 220, "Eigenschaften für 'Discord Pegel'",
        txt(152, 150, 'URL', { g: 14, f: '#9aa3ad' }) +
        `<rect x="200" y="132" width="440" height="28" rx="4" fill="#1f2228" stroke="#5a606b"/>` + txt(210, 151, 'https://streamkit.discord.com/overlay/voice/…', { g: 13 }) +
        knopf(450, 256, 90, 'OK', true) + knopf(550, 256, 100, 'Abbrechen'));
      return obs({ quellen: true, markiert: 1, dialog: d, kreise: [[204, 384, 208, 22], [200, 132, 440, 28], [450, 256, 90, 28]] });
    },
    // 9) Fertig: so sieht es aus
    fertig() { return obs({ quellen: true, vorschau: 'folie' }); },
    // Notfall: Auge aus
    notfall() { return obs({ quellen: true, vorschau: 'leer', augeAus: 0, kreise: [[208, 360, 22, 18]] }); }
  };

  window.Skizzen = Object.assign(SKIZZEN, { obs, folieMini });
})();
