// Logo-Intro: etwa 7 Sekunden, drei Schläge. Nutzt das echte Club-Logo, zerlegt in Ebenen (werkzeug/logo-zerlegen.js).
// 0–1 s Figuren fallen aufs Brett (Schlag 1 bei 1,0 s) und bleiben stehen · ab 1,2 s stürzt der Block von oben herab, die Figuren beben
// · der Einschlag des Blocks (Schlag 2 bei 2,45 s) schleudert die Figuren nach außen weg
// 3,5 s Krone fällt auf ihren Platz, violetter Blitz (Schlag 3 bei 4,15 s) · ab 4,7 s Goldglanz, Logo steht ruhig · 6,2–6,9 s Ausblenden.
(function () {
  const BASIS = 'einspieler/';
  const T = { schlag1: 1000, blockStart: 1200, beben: 1450, schlag2: 2450, krone: 3500, schlag3: 4150, glanz: 4700, aus: 6200, ende: 6900 };
  // Ebenen im 1024er Original (aus ebenen.json), von hinten nach vorn
  const EBENEN = [
    { n: 'lorbeer-links', x: 151, y: 250, w: 222, h: 525 },
    { n: 'lorbeer-rechts', x: 651, y: 250, w: 220, h: 525 },
    { n: 'ring', x: 272, y: 272, w: 480, h: 418 },
    { n: 'koenig', x: 338, y: 292, w: 351, h: 565 },
    { n: 'band', x: 150, y: 690, w: 724, h: 251 },
    { n: 'krone', x: 356, y: 82, w: 311, h: 190 }
  ];
  // Figuren: Bild, Mitte x, Höhe auf der Bühne
  const FIGUREN = [
    { n: 'turm', x: 590, h: 250 }, { n: 'springer', x: 750, h: 262 }, { n: 'dame', x: 900, h: 345 },
    { n: 'koenig', x: 1040, h: 392 }, { n: 'laeufer', x: 1185, h: 298 }, { n: 'bauer', x: 1335, h: 222 }
  ];
  const BODEN = 830; // Standlinie der Figuren
  const SEITEN = { turm: 253 / 408, springer: 249 / 428, dame: 266 / 563, koenig: 272 / 642, laeufer: 240 / 485, bauer: 220 / 361 };

  let wurzel, inhalt, brettDunkel, logo, welle, blitz, blitzVoll, glanz;
  const ebenenEl = {}, figurenEl = [];
  const toene = [];
  let bereit = false;

  function el(tag, cls, eltern) { const e = document.createElement(tag); if (cls) e.className = cls; (eltern || inhalt).appendChild(e); return e; }

  function aufbauen() {
    const buehne = document.getElementById('buehne');
    wurzel = document.createElement('div');
    wurzel.id = 'einspieler';
    buehne.appendChild(wurzel);
    inhalt = el('div', 'es-inhalt', wurzel);
    el('div', 'es-grund');
    const bh = el('div', 'es-brett-huelle');
    el('div', 'es-brett', bh);
    FIGUREN.forEach(f => {
      const breite = Math.round(f.h * SEITEN[f.n]);
      const schatten = el('div', 'es-schatten');
      Object.assign(schatten.style, { left: (f.x - breite * .55) + 'px', top: (BODEN - 14) + 'px', width: breite * 1.1 + 'px' });
      const d = el('div', 'es-figur');
      Object.assign(d.style, { left: (f.x - breite / 2) + 'px', top: (BODEN - f.h) + 'px', width: breite + 'px', height: f.h + 'px', opacity: 0 });
      const img = document.createElement('img'); img.src = BASIS + 'figuren/' + f.n + '.png'; img.alt = '';
      d.appendChild(img);
      figurenEl.push({ f, d, schatten, breite });
    });
    brettDunkel = el('div', 'es-abdunkeln');
    logo = el('div', 'es-logo');
    welle = el('div', 'es-welle', logo);
    blitz = el('div', 'es-blitz', logo);
    EBENEN.forEach(e => {
      const img = document.createElement('img');
      img.className = 'es-ebene'; img.alt = '';
      img.src = BASIS + 'logo/' + e.n + '.png';
      Object.assign(img.style, { left: e.x + 'px', top: e.y + 'px', width: e.w + 'px', height: e.h + 'px',
        transformOrigin: (512 - e.x) + 'px ' + (508 - e.y) + 'px' });
      logo.appendChild(img);
      ebenenEl[e.n] = img;
    });
    // Goldglanz: heller Streifen, nur innerhalb der Logo-Form (die echten Ebenen dienen als Schablone).
    // Vom USB-Stick (file://) lässt der Browser keine Bild-Schablone zu: dort ohne Glanz.
    if (location.protocol !== 'file:') {
      const huelle = el('div', 'es-glanz-huelle', logo);
      const masken = EBENEN.map(e => 'url(' + BASIS + 'logo/' + e.n + '.png)').join(', ');
      const pos = EBENEN.map(e => e.x + 'px ' + e.y + 'px').join(', ');
      const gr = EBENEN.map(e => e.w + 'px ' + e.h + 'px').join(', ');
      for (const p of ['webkitMask', 'mask']) {
        huelle.style[p + 'Image'] = masken; huelle.style[p + 'Position'] = pos; huelle.style[p + 'Size'] = gr; huelle.style[p + 'Repeat'] = 'no-repeat';
      }
      glanz = el('div', 'es-glanz', huelle);
    }
    blitzVoll = el('div', 'es-blitz-voll');
    // Töne: drei verschiedene Schläge
    for (let i = 1; i <= 2; i++) { const a = new Audio(BASIS + 'ton/schlag-' + i + '.mp3'); a.preload = 'auto'; toene.push(a); }
    Promise.all(Object.values(ebenenEl).map(i => i.decode ? i.decode().catch(() => {}) : null)).then(() => { bereit = true; });
  }

  function ani(e, keyframes, start, dauer, easing, extra) {
    return e.animate(keyframes, Object.assign({ delay: start, duration: dauer, easing: easing || 'linear', fill: 'both' }, extra || {}));
  }

  // Schlag 1: schlag-1 · Schlag 2: schlag-2 · Schlag 3 (Finale): beide übereinander, tiefer gestimmt
  const TONPLAN = [
    [{ datei: 0, tempo: 1.0, laut: 0.85 }],
    [{ datei: 1, tempo: 1.0, laut: 0.95 }],
    [{ datei: 0, tempo: 0.86, laut: 0.8 }, { datei: 1, tempo: 0.86, laut: 0.8 }]
  ];
  // Wann der Knall in der Datei kommt (gemessen 2026-12-23: lautester Punkt). So viel früher wird der Ton gestartet,
  // damit der Knall genau im Bild des Aufschlags liegt. Bei tieferem Tempo kommt er entsprechend später.
  const KNALL_MS = [33, 140];
  const vorlauf = t => KNALL_MS[t.datei] / t.tempo;
  function tonStarten(t, halten, aus) {
    const a = toene[t.datei].cloneNode();
    a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false;
    a.playbackRate = t.tempo; // kleiner als 1 = tiefer
    a.volume = t.laut;
    a.play().catch(() => {});
    // Jeder Ton ist 3 s lang: nach gut 1 s sanft ausklingen (das Finale etwas länger), damit sich die Schläge nicht stauen
    setTimeout(() => {
      const start = performance.now();
      const leiser = setInterval(() => {
        const p = (performance.now() - start) / aus;
        if (p >= 1) { clearInterval(leiser); a.pause(); return; }
        a.volume = t.laut * (1 - p);
      }, 40);
    }, halten);
  }
  // Töne an der Bild-Uhr der Animation ausrichten, nicht an einer eigenen Uhr: Startet das Bild (z. B. in OBS) später,
  // kommen die Töne genauso später. Jedes Bild prüfen, ob ein Ton fällig ist.
  function toeneTakten(takt, nr, mitTon) {
    if (!mitTon) return;
    const faellig = [];
    [T.schlag1, T.schlag2, T.schlag3].forEach((zeit, i) => TONPLAN[i].forEach(t =>
      faellig.push({ ab: zeit - vorlauf(t), t, halten: i === 2 ? 1300 : 1000, aus: i === 2 ? 1000 : 700 })));
    (function bild() {
      if (nr !== laufNr || !faellig.length) return;
      const jetzt = takt.currentTime;
      if (jetzt !== null && takt.playState !== 'paused') {
        for (let k = faellig.length - 1; k >= 0; k--) {
          if (jetzt >= faellig[k].ab) { const f = faellig.splice(k, 1)[0]; if (jetzt - f.ab < 400) tonStarten(f.t, f.halten, f.aus); }
        }
      }
      requestAnimationFrame(bild);
    })();
  }

  function funken(x, y, anzahl, start, staerke) {
    for (let i = 0; i < anzahl; i++) {
      const s = el('i', 'es-funke');
      s.style.left = x + 'px'; s.style.top = y + 'px';
      const w = (Math.random() * Math.PI) + Math.PI; // nach oben
      const v = (60 + Math.random() * 140) * staerke;
      const dx = Math.cos(w) * v * 1.6, dy = Math.sin(w) * v;
      ani(s, [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * .6}px,${dy}px) scale(.9)`, opacity: 1, offset: .45 },
        { transform: `translate(${dx}px,${dy * .2 + 40}px) scale(.3)`, opacity: 0 }
      ], start, 420 + Math.random() * 220, 'cubic-bezier(.2,.7,.4,1)', { fill: 'forwards' });
      setTimeout(() => s.remove(), start + 800);
    }
  }
  function staub(x, y, start) {
    [-1, 1].forEach(r => {
      const p = el('div', 'es-staub');
      p.style.left = (x - 110) + 'px'; p.style.top = (y - 60) + 'px';
      ani(p, [{ transform: 'translate(0,0) scale(.3,.25)', opacity: .85 }, { transform: `translate(${r * 70}px,-24px) scale(1.4,1)`, opacity: 0 }],
        start, 620, 'cubic-bezier(.1,.7,.3,1)', { fill: 'forwards' });
      setTimeout(() => p.remove(), start + 700);
    });
  }
  function wackeln(start, staerke) {
    ani(inhalt, [
      { transform: 'translate(0,0)' }, { transform: `translate(${-3 * staerke}px,${4 * staerke}px)`, offset: .2 },
      { transform: `translate(${3 * staerke}px,${-2 * staerke}px)`, offset: .45 }, { transform: `translate(${-1 * staerke}px,${1 * staerke}px)`, offset: .7 },
      { transform: 'translate(0,0)' }], start, 260, 'linear', { fill: 'none' });
  }

  let laufNr = 0;
  function spielen(optionen) {
    if (!wurzel) aufbauen();
    const mitTon = !!(optionen && optionen.ton);
    const nr = ++laufNr;
    wurzel.getAnimations({ subtree: true }).forEach(a => a.cancel());
    wurzel.classList.add('laeuft');

    // Einblenden
    const takt = ani(wurzel, [{ opacity: 0 }, { opacity: 1, offset: .03 }, { opacity: 1, offset: T.aus / T.ende }, { opacity: 0 }], 0, T.ende);

    // 1) Figuren fallen (alle landen zugleich bei Schlag 1)
    figurenEl.forEach(({ f, d, schatten, breite }, i) => {
      const fallStart = 120 + i * 60, fall = T.schlag1 - fallStart, nach = 200, ges = fall + nach;
      ani(d, [
        { transform: 'translateY(-1150px) scale(1,1)', opacity: 1, easing: 'cubic-bezier(.55,.06,.68,.53)' },
        { transform: 'translateY(0) scale(1.05,.94)', opacity: 1, offset: fall / ges, easing: 'cubic-bezier(.3,.7,.4,1)' },
        { transform: 'translateY(0) scale(1,1)', opacity: 1 }
      ], fallStart, ges);
      ani(schatten, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], fallStart, fall, 'cubic-bezier(.55,.06,.68,.53)');
      staub(f.x, BODEN, T.schlag1);
      funken(f.x, BODEN - 6, 7, T.schlag1, 1);
      // Warten auf den Block: die Figuren beben immer stärker, je näher er kommt
      const r = i % 2 ? 1 : -1, bild = d.firstChild;
      ani(bild, [
        { transform: 'translateY(0) rotate(0deg)' }, { transform: `translateY(-2px) rotate(${r * .8}deg)`, offset: .15 },
        { transform: `translateY(0) rotate(${-r * .8}deg)`, offset: .3 }, { transform: `translateY(-4px) rotate(${r * 1.6}deg)`, offset: .45 },
        { transform: `translateY(0) rotate(${-r * 1.8}deg)`, offset: .6 }, { transform: `translateY(-7px) rotate(${r * 2.8}deg)`, offset: .75 },
        { transform: `translateY(-2px) rotate(${-r * 3.2}deg)`, offset: .9 }, { transform: `translateY(-9px) rotate(${r * 3.6}deg)` }
      ], T.beben, T.schlag2 - T.beben, 'linear', { fill: 'none' });
      // 2) Der Einschlag schleudert die Figuren nach außen weg (die mittleren zuerst)
      const richtung = f.x < 1040 ? -1 : 1;
      const weit = (420 + Math.abs(f.x - 1000) * 1.3) * richtung;
      const los = T.schlag2 + Math.round(Math.abs(f.x - 1040) / 12);
      ani(d, [
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.15,.8,.4,1)' },
        { transform: `translate(${weit * .55}px,-300px) rotate(${richtung * 30}deg)`, opacity: 1, offset: .45, easing: 'cubic-bezier(.5,0,.8,.5)' },
        { transform: `translate(${weit}px,180px) rotate(${richtung * 70}deg)`, opacity: 0 }
      ], los, 700, 'linear', { fill: 'forwards' });
      ani(schatten, [{ opacity: 1 }, { opacity: 0 }], T.schlag2, 200, 'linear', { fill: 'forwards' });
      staub(f.x, BODEN, los);
      funken(f.x, BODEN - 40, 5, los, 1.1);
    });
    wackeln(T.schlag1, 1.2);
    // Brett dunkelt ab, während der Block kommt, und nach dem Einschlag ganz
    ani(brettDunkel, [{ opacity: 0 }, { opacity: .3, offset: (T.schlag2 - T.blockStart) / (T.schlag2 + 700 - T.blockStart) }, { opacity: .55 }], T.blockStart, T.schlag2 + 700 - T.blockStart, 'ease-out');

    // 2) Logo: König mit Stein schlägt aus der Mitte ein
    const E = ebenenEl;
    // Der Block stürzt von oben herab, erst langsam, dann immer schneller, und setzt genau bei Schlag 2 auf
    { const s = T.blockStart, rein = T.schlag2 - s, ges = rein + 180;
      ani(E.koenig, [{ transform: 'translateY(-950px) scale(1.35) rotate(-6deg)', easing: 'cubic-bezier(.45,0,.9,.5)' },
        { transform: 'translateY(0) scale(.96) rotate(0deg)', offset: rein / ges, easing: 'cubic-bezier(.3,.7,.4,1)' }, { transform: 'translateY(0) scale(1) rotate(0deg)' }], s, ges);
      ani(E.koenig, [{ opacity: 0 }, { opacity: 1 }], s, 200, 'ease-out'); }
    ani(welle, [{ transform: 'scale(.25)', opacity: .9 }, { transform: 'scale(1.9)', opacity: 0 }], T.schlag2, 850, 'cubic-bezier(.1,.6,.3,1)', { fill: 'forwards' });
    wackeln(T.schlag2, 1.6);
    funken(960, 760, 16, T.schlag2, 1.4);
    // Ring, Lorbeer und Band fahren aus
    ani(E.ring, [{ transform: 'scale(.55) rotate(-25deg)', opacity: 0 }, { transform: 'scale(1.02) rotate(2deg)', opacity: 1, offset: .75 }, { transform: 'scale(1) rotate(0)', opacity: 1 }],
      T.schlag2 + 60, 620, 'cubic-bezier(.2,.8,.3,1)');
    ani(E['lorbeer-links'], [{ transform: 'translateX(170px) rotate(18deg) scale(.7)', opacity: 0 }, { transform: 'translateX(0) rotate(0) scale(1)', opacity: 1 }],
      T.schlag2 + 220, 700, 'cubic-bezier(.2,.8,.3,1)');
    ani(E['lorbeer-rechts'], [{ transform: 'translateX(-170px) rotate(-18deg) scale(.7)', opacity: 0 }, { transform: 'translateX(0) rotate(0) scale(1)', opacity: 1 }],
      T.schlag2 + 220, 700, 'cubic-bezier(.2,.8,.3,1)');
    ani(E.band, [{ transform: 'translateY(30px) scaleX(.15)', opacity: 0 }, { transform: 'translateY(0) scaleX(1.02)', opacity: 1, offset: .8 }, { transform: 'translateY(0) scaleX(1)', opacity: 1 }],
      T.schlag2 + 420, 640, 'cubic-bezier(.2,.8,.3,1)');

    // 3) Krone fällt auf ihren Platz
    { const rein = T.schlag3 - T.krone, ges = rein + 240;
      ani(E.krone, [
        { transform: 'translateY(-760px)', opacity: 1, easing: 'cubic-bezier(.55,.06,.68,.53)' },
        { transform: 'translateY(0)', opacity: 1, offset: rein / ges, easing: 'cubic-bezier(.2,.6,.4,1)' },
        { transform: 'translateY(-12px)', opacity: 1, offset: (rein + 100) / ges, easing: 'cubic-bezier(.6,0,.8,.4)' },
        { transform: 'translateY(0)', opacity: 1 }
      ], T.krone, ges); }
    ani(blitz, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .15 }, { transform: 'scale(1.25)', opacity: 0 }], T.schlag3, 650, 'ease-out');
    ani(blitzVoll, [{ opacity: 0 }, { opacity: .22, offset: .12 }, { opacity: 0 }], T.schlag3, 360, 'ease-out');
    wackeln(T.schlag3, 1);
    funken(960, 190, 10, T.schlag3, .8);

    // Töne im Takt der Bilder
    toeneTakten(takt, nr, mitTon);

    // 4) Goldglanz über das Logo
    const SCHRAEG = 'skewX(-18deg)';
    if (glanz) ani(glanz, [{ transform: 'translateX(-200px) ' + SCHRAEG, opacity: 1 }, { transform: 'translateX(1150px) ' + SCHRAEG, opacity: 1 }], T.glanz, 950, 'cubic-bezier(.45,.05,.55,.95)', { fill: 'none' });

    setTimeout(() => {
      if (nr !== laufNr || wurzel.getAnimations().some(a => a.playState === 'paused')) return;
      wurzel.classList.remove('laeuft');
      wurzel.getAnimations({ subtree: true }).forEach(a => a.cancel());
    }, T.ende + 50);
  }

  // Bilder schon beim Laden der Folie holen, damit der Einspieler nicht ruckelt
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aufbauen); else aufbauen();
  // Zum Prüfen: Standbild bei Millisekunde t (hält alles an)
  function standbild(t) { spielen({ ton: false }); wurzel.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = t; }); laufNr += 0; }
  const laeuft = () => !!(wurzel && wurzel.classList.contains('laeuft'));
  window.Einspieler = { spielen, standbild, laeuft, T, bereit: () => bereit };
})();
