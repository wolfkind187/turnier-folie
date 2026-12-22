// Verbindung zu Ably: Uhr des Dienstes, Zuhören (Folie und Cockpit), Senden (nur Cockpit).
// Die Folie nutzt nur zuhoeren(). Senden braucht den Sende-Schlüssel aus geheim/zugang.js.
(function () {
  const C = window.TURNIER_CONFIG || {};
  const q = new URLSearchParams(location.search);

  function einstellungen() {
    const test = q.get('test');
    if (test) {
      const basis = test === '1' ? 'http://localhost:8787' : test;
      return { rest: basis, realtime: basis, kanal: C.kanal || 'turnier:live',
        folie: 'test.folie:lesen', sende: 'test.root:alles', test: true };
    }
    return { rest: C.rest, realtime: C.realtime, kanal: C.kanal,
      folie: q.get('k') || C.folieSchluessel,
      sende: (window.ZUGANG || {}).sendeSchluessel, test: false };
  }
  const E = einstellungen();
  const schluesselOk = s => typeof s === 'string' && /^[^:\s]+\.[^:\s]+:[^\s]+$/.test(s) && !s.startsWith('HIER');

  // Uhr des Dienstes: alle Rechner zählen den Countdown nach derselben Uhr.
  const uhr = { abstand: 0, sicher: false };
  async function uhrStellen() {
    let best = null;
    for (let i = 0; i < 3; i++) {
      try {
        const t0 = Date.now();
        const r = await fetch(E.rest + '/time', { cache: 'no-store' });
        const [server] = await r.json();
        const t1 = Date.now();
        const rtt = t1 - t0;
        if (!best || rtt < best.rtt) best = { rtt, abstand: server - (t0 + t1) / 2 };
      } catch (e) { /* nächster Versuch */ }
    }
    if (best) { uhr.abstand = best.abstand; uhr.sicher = true; }
    return uhr.sicher;
  }
  const jetzt = () => Date.now() + uhr.abstand;
  uhrStellen();
  setInterval(uhrStellen, 5 * 60 * 1000);

  // Ably verlangt bei diesem Tarif eine Kennung je Gerät. Feste Kennungen: alle Folien zählen als ein Nutzer, das Cockpit als einer.
  const kennung = s => (s && s === E.sende) ? 'cockpit' : 'folie';
  // Hört dieses Cockpit selbst zu? Dann zählt Ably es als Zuhörer mit; beim Folien-Zählen abziehen.
  let eigenesOhr = false;

  function lesen(nachricht) {
    let d = nachricht && nachricht.data;
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { return null; } }
    return d && typeof d === 'object' ? d : null;
  }

  // Zuhören. onZustand(zustand, nachricht) bei jeder Nachricht, onStatus('verbunden'|'getrennt'|'fehler', text).
  function zuhoeren(schluessel, onZustand, onStatus) {
    let quelle = null, wachhund = null, letzteNachricht = Date.now(), zu = false;
    const url = E.realtime + '/sse?v=1.2&key=' + encodeURIComponent(schluessel) + '&clientId=' + kennung(schluessel) +
      '&channels=' + encodeURIComponent('[?rewind=1]' + E.kanal);
    function auf() {
      if (quelle) quelle.close();
      quelle = new EventSource(url);
      quelle.onopen = () => { letzteNachricht = Date.now(); if (schluessel === E.sende) eigenesOhr = true; onStatus && onStatus('verbunden'); };
      quelle.onmessage = ev => {
        letzteNachricht = Date.now();
        let n; try { n = JSON.parse(ev.data); } catch (e) { return; }
        const z = lesen(n);
        if (z) onZustand(z, n);
      };
      quelle.addEventListener('error', ev => {
        if (ev && ev.data) {
          let t = ev.data; try { t = JSON.parse(ev.data).message; } catch (e) {}
          onStatus && onStatus('fehler', t);
        } else {
          if (schluessel === E.sende) eigenesOhr = false;
          onStatus && onStatus('getrennt');
        }
      });
    }
    auf();
    // Das Cockpit sendet alle 30 s den Zustand neu. Kommt 75 s nichts, neu verbinden.
    wachhund = setInterval(() => {
      if (zu) return;
      if (Date.now() - letzteNachricht > 75000) { onStatus && onStatus('getrennt'); letzteNachricht = Date.now(); auf(); }
    }, 5000);
    return { schliessen() { zu = true; clearInterval(wachhund); quelle && quelle.close(); } };
  }

  function basic(s) { return 'Basic ' + btoa(s); }

  async function senden(zustand) {
    const r = await fetch(E.rest + '/channels/' + encodeURIComponent(E.kanal) + '/messages?clientId=cockpit', {
      method: 'POST',
      headers: { Authorization: basic(E.sende), 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'zustand', data: JSON.stringify(zustand) })
    });
    if (!r.ok) {
      let t = r.status + ''; try { t = (await r.json()).error.message; } catch (e) {}
      throw new Error(t);
    }
  }

  // Wie viele Folien hören gerade zu? Zuhörer ohne Sende-Recht = Folien.
  async function folienZaehlen() {
    const r = await fetch(E.rest + '/channels/' + encodeURIComponent(E.kanal) + '?clientId=cockpit', {
      headers: { Authorization: basic(E.sende) }, cache: 'no-store'
    });
    if (!r.ok) throw new Error('Status ' + r.status);
    const j = await r.json();
    const m = (j.status && j.status.occupancy && j.status.occupancy.metrics) || {};
    // Echtes Ably zählt Zuhören nie als Sender: Folien = alle Zuhörer minus das eigene Ohr dieses Cockpits.
    // (Sind zwei Cockpits offen, zählt das zweite als eine Folie mit.)
    return Math.max(0, (m.subscribers || 0) - (m.publishers || 0) - (eigenesOhr ? 1 : 0));
  }

  window.Verbindung = { E, uhr, jetzt, uhrStellen, zuhoeren, senden, folienZaehlen, schluesselOk };
})();
