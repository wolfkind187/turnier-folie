// Turnier-Folie: zeigt, was das Cockpit schaltet. Kann selbst nichts senden.
(function () {
  const V = window.Verbindung;
  const q = new URLSearchParams(location.search);
  const VORSCHAU = q.get('vorschau') === '1';
  const buehne = document.getElementById('buehne');
  if (VORSCHAU || q.get('platzhalter') === '1') buehne.classList.add('platzhalter-an');
  if (q.get('messen') === '1') buehne.classList.add('messen');

  // ---- Bühne an das Fenster anpassen (in OBS 1920 × 1080: Maßstab 1) ----
  function einpassen() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    buehne.style.transform = s === 1 ? '' : 'scale(' + s + ')';
  }
  window.addEventListener('resize', einpassen);
  einpassen();

  // ---- Aussparungen (müssen zu folie.css passen) ----
  const AUS = {
    mitte: { x: 576, y: 128, w: 768, h: 864 },
    links: { x: 40, y: 128, w: 516, h: 330 },
    rechts: { x: 1364, y: 128, w: 516, h: 330 }
  };
  window.AUSSPARUNGEN = AUS;
  const R = 14;
  function rund(x, y, w, h, r) {
    return 'M' + (x + r) + ',' + y + 'H' + (x + w - r) + 'A' + r + ',' + r + ' 0 0 1 ' + (x + w) + ',' + (y + r) +
      'V' + (y + h - r) + 'A' + r + ',' + r + ' 0 0 1 ' + (x + w - r) + ',' + (y + h) +
      'H' + (x + r) + 'A' + r + ',' + r + ' 0 0 1 ' + x + ',' + (y + h - r) +
      'V' + (y + r) + 'A' + r + ',' + r + ' 0 0 1 ' + (x + r) + ',' + y + 'Z';
  }
  function rahmenZeichnen() {
    const svg = document.getElementById('rahmen-flaeche');
    const loecher = Object.values(AUS).map(a => rund(a.x, a.y, a.w, a.h, R)).join('');
    const rand = (a, farbe, sw) => {
      const d = sw / 2;
      return '<path d="' + rund(a.x - d, a.y - d, a.w + sw, a.h + sw, R + d) + '" fill="none" stroke="' + farbe + '" stroke-width="' + sw + '"/>';
    };
    svg.innerHTML =
      '<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1F15"/><stop offset=".35" stop-color="#0A110D"/><stop offset="1" stop-color="#09100C"/></linearGradient>' +
      '<radialGradient id="glanz" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#2E9E52" stop-opacity=".10"/><stop offset="1" stop-color="#2E9E52" stop-opacity="0"/></radialGradient></defs>' +
      '<path fill-rule="evenodd" fill="url(#hg)" d="M0,0H1920V1080H0Z' + loecher + '"/>' +
      '<path fill-rule="evenodd" fill="url(#glanz)" d="M0,0H1920V1080H0Z' + loecher + '"/>' +
      '<line x1="40" y1="104" x2="1880" y2="104" stroke="#B9A0F5" stroke-opacity=".55" stroke-width="1.5"/>' +
      rand(AUS.mitte, '#2E9E52', 4) + rand(AUS.links, '#B9A0F5', 2) + rand(AUS.rechts, '#B9A0F5', 2);
  }
  rahmenZeichnen();

  // ---- Wappen: Club-Logo, falls bilder/logo.png da ist, sonst gezeichnete Krone ----
  const KRONE = '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M8 58 L14 18 L38 40 L60 6 L82 40 L106 18 L112 58 Z" fill="none" stroke="#C9A24E" stroke-width="4" stroke-linejoin="round"/><circle cx="14" cy="16" r="5" fill="#C9A24E"/><circle cx="60" cy="5" r="5" fill="#C9A24E"/><circle cx="106" cy="16" r="5" fill="#C9A24E"/><rect x="8" y="60" width="104" height="6" rx="2" fill="#C9A24E"/></svg>';
  document.querySelectorAll('.wappen').forEach(w => (w.innerHTML = KRONE + '<div class="rr">RR</div>'));
  document.querySelectorAll('.wappen-krone').forEach(w => (w.innerHTML = KRONE));
  const logoDatei = (window.TURNIER_CONFIG || {}).logo;
  if (logoDatei) {
    const logo = new Image();
    logo.onload = () => {
      document.querySelectorAll('.wappen').forEach(w => { w.innerHTML = ''; const i = logo.cloneNode(); i.alt = ''; w.appendChild(i); });
      buehne.classList.add('logo-an');
    };
    logo.src = logoDatei;
  }

  // ---- Zustand anzeigen ----
  let zustand = null;
  let tick = null;
  const gesehen = new Set();
  const EBENEN = { intro: 'intro', turnier: 'rahmen', pause: 'rahmen', sieger: 'sieger', abschied: 'abschied', aus: null };
  // Standardtexte, falls ein älteres Cockpit die Felder noch nicht schickt
  const STANDARD = { abschiedTitel: 'Danke, dass ihr dabei wart', abschiedZeile: "Bis zum nächsten Royal Rocky's Chess Cup" };

  function wirksamerModus(z) {
    if (!z) return 'aus';
    if (z.modus === 'intro') {
      if (!z.introEnde || z.introEnde - V.jetzt() <= 0) return 'turnier';
    }
    return EBENEN.hasOwnProperty(z.modus) ? z.modus : 'aus';
  }

  function felderSetzen(d) {
    document.querySelectorAll('[data-feld]').forEach(el => {
      const wert = (d[el.dataset.feld] || STANDARD[el.dataset.feld] || '').toString().trim();
      el.textContent = wert;
      const hülle = el.closest('.preis') || (el.classList.contains('kopf-unter') ? el : null);
      if (hülle) hülle.dataset.leer = wert ? '0' : '1';
    });
    const s = d.sieger || [];
    document.querySelectorAll('[data-sieger]').forEach(el => {
      const wert = (s[+el.dataset.sieger] || '').trim();
      el.textContent = wert;
      el.closest('.platz').classList.toggle('leer', !wert);
    });
  }

  function countdownText(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    const zz = n => String(n).padStart(2, '0');
    return h > 0 ? h + ':' + zz(m) + ':' + zz(x) : zz(m) + ':' + zz(x);
  }

  let angezeigt = null;
  let umschaltenWartet = false;   // Übergang läuft, neues Bild kommt bei 0,5 s
  let felderVon = null;           // für welchen Zustand die Felder zuletzt gesetzt wurden
  function zeichnen(ohneUebergang) {
    const z = zustand;
    const modus = wirksamerModus(z);
    if (umschaltenWartet) return;
    // Übergang beim Umschalten: nicht beim ersten Bild, nicht während des Logo-Intros, nur wenn im Cockpit an
    const U = window.Uebergang, E = window.Einspieler;
    if (!ohneUebergang && angezeigt !== null && modus !== angezeigt && U && !(z && z.uebergang === false) &&
        !(E && E.laeuft && E.laeuft())) {
      umschaltenWartet = true;
      U.spielen(() => { umschaltenWartet = false; anwenden(); });
      return;
    }
    anwenden();
  }
  function anwenden() {
    const z = zustand;
    const modus = wirksamerModus(z);
    const d = (z && z.daten) || {};
    if (felderVon !== z) { felderSetzen(d); felderVon = z; }
    buehne.className = buehne.className.replace(/\bmodus-\S+/g, '').trim() + ' modus-' + modus;
    buehne.classList.toggle('pause-deckend', !d.pauseDurchsichtig);
    const ebene = EBENEN[modus];
    ['intro', 'rahmen', 'sieger', 'abschied'].forEach(id => {
      const el = document.getElementById(id);
      const an = id === ebene;
      if (an && !el.classList.contains('an') && id === 'sieger') { void el.offsetWidth; }
      el.classList.toggle('an', an);
    });
    if (modus === 'intro') {
      document.getElementById('countdown').textContent = countdownText(z.introEnde - V.jetzt());
      if (!tick) tick = setInterval(() => zeichnen(), 200);
    } else if (tick) { clearInterval(tick); tick = null; }
    angezeigt = modus;
  }

  function annehmen(z) {
    if (!z || typeof z !== 'object') return;
    const alt = zustand;
    zustand = z;
    // Sieger-Animation neu starten, wenn die Sieger neu eingeblendet werden
    if (wirksamerModus(z) === 'sieger' && (!alt || wirksamerModus(alt) !== 'sieger')) {
      const s = document.getElementById('sieger');
      s.classList.remove('an'); void s.offsetWidth;
    }
    zeichnen(!alt); // erster Zustand nach dem Laden: ohne Übergang
    effektPruefen(z);
  }

  // ---- Effekte ----
  function effektPruefen(z) {
    const e = z.effekt;
    if (!e || !e.id || gesehen.has(e.id)) return;
    gesehen.add(e.id);
    if (Math.abs(V.jetzt() - (e.um || 0)) > 6000) return; // alter Effekt (z. B. nach Neuladen): nicht wiederholen
    effektAbspielen(e.art, 'ton' in e ? !!e.ton : !!z.ton);
  }
  function effektAbspielen(id, tonAn) {
    if (id === 'einspieler') { if (window.Einspieler) window.Einspieler.spielen({ ton: tonAn && !VORSCHAU }); return; }
    const def = (window.EFFEKTE || []).find(x => x.id === id);
    if (!def) return;
    const ebene = document.getElementById('effekte');
    if (def.art === 'text') {
      const el = document.createElement('div');
      el.className = 'fx-text ' + (def.farbe || '');
      const span = document.createElement('span');
      span.textContent = def.text || def.knopf;
      el.appendChild(span);
      ebene.appendChild(el);
      setTimeout(() => el.remove(), 2600);
    } else if (def.art === 'bild' && def.bild) {
      const el = document.createElement('div');
      el.className = 'fx-bild';
      const img = document.createElement('img');
      img.src = def.bild;
      el.appendChild(img);
      ebene.appendChild(el);
      setTimeout(() => el.remove(), 2600);
    } else if (def.art === 'konfetti') {
      konfetti(ebene);
    }
    if (tonAn) ton(def);
  }
  function konfetti(ebene) {
    const c = document.createElement('canvas');
    c.width = 1920; c.height = 1080; c.className = 'fx-konfetti';
    ebene.appendChild(c);
    const g = c.getContext('2d');
    const farben = ['#C9A24E', '#7CEB9A', '#B9A0F5', '#6B45C9', '#ECE4CC', '#2E9E52'];
    const teile = Array.from({ length: 170 }, () => ({
      x: Math.random() * 1920, y: -20 - Math.random() * 500, vx: (Math.random() - .5) * 3,
      vy: 3 + Math.random() * 4, w: 8 + Math.random() * 10, h: 5 + Math.random() * 6,
      r: Math.random() * 6.3, vr: (Math.random() - .5) * .25, f: farben[(Math.random() * farben.length) | 0]
    }));
    const start = performance.now();
    (function bild(t) {
      const alter = t - start;
      g.clearRect(0, 0, 1920, 1080);
      g.globalAlpha = alter > 3000 ? Math.max(0, 1 - (alter - 3000) / 700) : 1;
      for (const p of teile) {
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= .995;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.f; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
      }
      if (alter < 3700) requestAnimationFrame(bild); else c.remove();
    })(start);
  }
  let audio = null;
  function ton(def) {
    try {
      if (def.ton) { new Audio(def.ton).play().catch(() => {}); return; }
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      [523.25, 783.99, 1046.5].forEach((f, i) => {
        const o = audio.createOscillator(), v = audio.createGain();
        o.type = 'sine'; o.frequency.value = f;
        v.gain.setValueAtTime(0, t + i * .06);
        v.gain.linearRampToValueAtTime(.12, t + i * .06 + .02);
        v.gain.exponentialRampToValueAtTime(.0001, t + i * .06 + 1.2);
        o.connect(v).connect(audio.destination); o.start(t + i * .06); o.stop(t + i * .06 + 1.3);
      });
    } catch (e) { /* ohne Ton weiter */ }
  }

  // ---- Messung (nur mit ?messen=1) ----
  const messungen = (window.__messungen = []);
  function messen(z, frisch, status) {
    const el = document.getElementById('messung');
    if (status) { el.dataset.status = status; }
    if (z && frisch && z.gesendetUm) {
      const ms = Math.round(V.jetzt() - z.gesendetUm);
      messungen.push({ ms, modus: z.modus, nr: z.nr });
      el.dataset.ms = ms;
    }
    el.textContent = (el.dataset.status || '…') + (el.dataset.ms ? ' · letzte Verzögerung ' + el.dataset.ms + ' ms' : '');
  }

  // ---- Start ----
  if (VORSCHAU) {
    // Vorschau im Cockpit: bekommt den Zustand vom Cockpit, keine eigene Verbindung.
    window.addEventListener('message', ev => {
      const m = ev.data || {};
      if (typeof m.abstand === 'number') V.uhr.abstand = m.abstand;
      if (m.typ === 'zustand') annehmen(m.zustand);
      if (m.typ === 'effekt') effektAbspielen(m.art, false);
    });
    zeichnen();
  } else {
    zeichnen();
    let ersteNachricht = true;
    V.zuhoeren(V.E.folie, (z) => {
      messen(z, !ersteNachricht);
      ersteNachricht = false;
      annehmen(z);
    }, (status, text) => messen(null, false, status + (text ? ': ' + text : '')));
  }
  window.Folie = { annehmen, effektAbspielen, wirksamerModus, countdownText };
})();
