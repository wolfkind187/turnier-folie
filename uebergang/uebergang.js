// Übergang (Stinger) beim Umschalten, 1,5 s, ohne Ton (2026-12-23 von 1 s gestreckt, ✔ Owner).
// 0–0,45 s dunkler Vorhang mit Goldkante fährt schräg herein · um 0,75 s ganz bedeckt, Logo dreht sich einmal mit Goldblitz,
// genau dann schaltet die Folie darunter um (UMSCHALTEN) · 0,8–1,5 s Vorhang fährt auf der anderen Seite hinaus.
(function () {
  const F = 1.5; // Streckung gegenüber der ersten Fassung (1 s)
  const UMSCHALTEN = 500 * F, DAUER = 1000 * F;
  let wurzel, vorhang, logo, blitz, nr = 0;

  function aufbauen() {
    if (wurzel) return;
    wurzel = document.createElement('div');
    wurzel.id = 'uebergang';
    vorhang = document.createElement('div'); vorhang.className = 'ue-vorhang';
    const mitte = document.createElement('div'); mitte.className = 'ue-mitte';
    blitz = document.createElement('div'); blitz.className = 'ue-blitz';
    logo = document.createElement('img'); logo.className = 'ue-logo'; logo.alt = '';
    logo.src = (window.TURNIER_CONFIG || {}).logo || 'bilder/logo.png';
    mitte.appendChild(logo);
    wurzel.append(vorhang, blitz, mitte);
    document.getElementById('buehne').appendChild(wurzel);
  }

  function ani(el, kf, dauer, extra) {
    return el.animate(kf, Object.assign({ duration: dauer, fill: 'both' }, extra || {}));
  }

  // Spielt den Übergang. umschalten() wird bei 0,75 s aufgerufen, wenn alles bedeckt ist.
  function spielen(umschalten) {
    aufbauen();
    const meinNr = ++nr;
    wurzel.getAnimations({ subtree: true }).forEach(a => a.cancel());
    wurzel.classList.add('laeuft');
    const S = 'skewX(-14deg)';
    ani(vorhang, [
      { transform: 'translateX(-3000px) ' + S, easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: 'translateX(0) ' + S, offset: .3, easing: 'linear' },
      { transform: 'translateX(0) ' + S, offset: .55, easing: 'cubic-bezier(.6,0,.8,.3)' },
      { transform: 'translateX(3000px) ' + S }
    ], DAUER);
    // Eine ganze Drehung, die genau beim Umschalten (0,75 s) mit der Vorderseite endet
    ani(logo, [
      { transform: 'rotateY(-360deg) scale(.85)', opacity: 0, easing: 'cubic-bezier(.2,.65,.3,1)' },
      { opacity: 1, offset: .1 },
      { transform: 'rotateY(0deg) scale(1)', opacity: 1, offset: .46 },
      { transform: 'rotateY(0deg) scale(1)', opacity: 1, offset: .74, easing: 'ease-in' },
      { transform: 'rotateY(0deg) scale(.94)', opacity: 0 }
    ], 630 * F, { delay: 220 * F, easing: 'linear' });
    ani(blitz, [
      { transform: 'scale(.4)', opacity: 0 },
      { transform: 'scale(1)', opacity: 1, offset: .35 },
      { transform: 'scale(1.3)', opacity: 0 }
    ], 380 * F, { delay: 380 * F, easing: 'ease-out' });
    setTimeout(() => { if (meinNr === nr && umschalten) umschalten(); }, UMSCHALTEN);
    setTimeout(() => {
      if (meinNr !== nr || wurzel.getAnimations({ subtree: true }).some(a => a.playState === 'paused')) return;
      wurzel.classList.remove('laeuft');
      wurzel.getAnimations({ subtree: true }).forEach(a => a.cancel());
    }, DAUER + 40);
  }

  // Zum Prüfen: Standbild bei Millisekunde t
  function standbild(t) { spielen(null); wurzel.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = t; }); }
  const laeuft = () => !!(wurzel && wurzel.classList.contains('laeuft'));

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aufbauen); else aufbauen();
  window.Uebergang = { spielen, standbild, laeuft, UMSCHALTEN, DAUER };
})();
