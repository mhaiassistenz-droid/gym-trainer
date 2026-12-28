'use strict';
/* Vorschau für Freunde: die echte App im Handyrahmen, daneben „Situation wählen“. Diese Datei, demo-rahmen.css und demo-uhr.js
   sind in Grow und in der Gym-App gleich. In der App selbst (demo-app.html) kommen Uhr und Daten aus demo-uhr.js und den Beispieldaten.
   Der Rahmen sperrt sie ein (sandbox ohne allow-same-origin): Sie kommt an kein Konto und an nichts, was auf dem Gerät gespeichert ist.
   Ein Link auf eine bestimmte Situation geht mit #name, z. B. demo.html#woche */
(() => {
  const APPS = {
    grow: { name: 'Grow', satz: 'Unser Abendreport. Tipp dich einfach durch.', lagen: {
      abend: ['Abend, 20:40 Uhr', 'Der Abendreport ist dran', '2027-01-13T20:40'],
      tag: ['Tagsüber, 14:10 Uhr', 'Säulen und Ziele abhaken', '2027-01-13T14:10'],
      gestern: ['Gestern vergessen', 'Nachholen geht bis 20 Uhr', '2027-01-13T14:10'],
      woche: ['Sonntag, 12:30 Uhr', 'Der Wochenrückblick ist dran', '2027-01-17T12:30'],
      beides: ['Sonntag, und Samstag fehlt', 'Beides steht untereinander', '2027-01-17T12:30'],
      monat: ['1. Februar, 12:30 Uhr', 'Der Monatsrückblick ist dran', '2027-02-01T12:30'],
      jahr: ['1. Januar 2028, 12:30 Uhr', 'Der Jahresrückblick ist dran', '2028-01-01T12:30'],
    } },
    gym: { name: 'Gym-App', satz: 'Trainings eintragen und sehen, wie du stärker wirst.', lagen: {
      training: ['Trainingstag', 'Training starten und eintragen', '2027-01-15T17:30'],
      mitte: ['Mitten im Training', 'Der nächste Satz wartet', '2027-01-11T17:50'],
      kurven: ['Stärker werden', 'Kurven für Kraft und Sprints', '2027-01-13T14:10'],
      wiegen: ['Sonntag, wiegen', 'Einmal in der Woche', '2027-01-17T09:30'],
      form: ['1. Februar, Physik-Bild', 'Einmal im Monat', '2027-02-01T09:30'],
    } },
  };
  const lokal = location.hostname === 'localhost', ORT = { grow: lokal ? 'http://localhost:8767/' : '/grow/', gym: lokal ? 'http://localhost:8766/' : '/gym-trainer/' };
  const app = document.body.dataset.app, { name, satz, lagen } = APPS[app], schmal = matchMedia('(max-width: 799px), (max-height: 559px)');
  const el = (tag, klasse, text) => { const n = document.createElement(tag); if (klasse) n.className = klasse; if (text != null) n.textContent = text; return n; };
  const knopf = (klasse, aktion) => { const b = el('button', klasse); b.type = 'button'; b.onclick = aktion; return b; };

  const text = el('header'), wechsel = el('nav'), rahmen = el('div', 'rahmen'), wahl = el('aside'), liste = el('div', 'liste'), offen = knopf('offen', () => auf(document.body.classList.contains('zu')));
  text.append(el('h1', '', name), el('p', '', satz), el('p', 'leise', 'Alles hier ist erfunden, und nichts wird gespeichert.'));
  wechsel.setAttribute('aria-label', 'App wählen');
  for (const [k, a] of Object.entries(APPS)) { const l = el('a', '', a.name); l.href = `${ORT[k]}demo.html`; if (k === app) l.setAttribute('aria-current', 'page'); wechsel.append(l); }
  wahl.append(el('h2', '', 'Situation wählen'), el('p', 'leise', 'Die App springt dann an diesen Tag.'), liste);
  wahl.id = 'wahl'; offen.setAttribute('aria-controls', 'wahl');

  // Auf dem Handy klappt die Auswahl von oben herunter, am Computer steht sie immer da
  function auf(an) { document.body.classList.toggle('zu', !an); offen.setAttribute('aria-expanded', String(an)); wahl.inert = schmal.matches && !an; }
  const knoepfe = Object.entries(lagen).map(([k, [titel, info]]) => {
    const b = knopf('lage', () => zeige(k));
    b.dataset.lage = k; b.append(el('b', '', titel), el('small', '', info)); liste.append(b);
    return b;
  });
  function zeige(k) {
    const [titel, , zeit] = lagen[k], f = el('iframe');
    knoepfe.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lage === k)));
    offen.replaceChildren(el('small', '', 'Situation'), el('b', '', titel));
    f.title = `${name}: ${titel}`;
    f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox');
    f.src = `demo-app.html?demo&lage=${k}&zeit=${zeit}`;
    rahmen.replaceChildren(f);   // immer ein neuer Rahmen: So fängt die Situation frisch an, und „Zurück“ im Browser bleibt heil
    history.replaceState(null, '', `#${k}`);
    auf(false);
  }
  // Die App darf nur um eins bitten: in die andere App zu wechseln, z. B. zum Wiegen
  addEventListener('message', (e) => { const z = e.data?.app; if (e.source === rahmen.firstChild?.contentWindow && Object.hasOwn(APPS, z) && Object.hasOwn(APPS[z].lagen, e.data.lage)) location.href = `${ORT[z]}demo.html#${e.data.lage}`; });
  const ausAdresse = () => { const k = location.hash.slice(1); return Object.hasOwn(lagen, k) ? k : null; };
  addEventListener('hashchange', () => { const k = ausAdresse(); if (k) zeige(k); });
  schmal.addEventListener('change', () => auf(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') auf(false); });

  const schleier = el('div', 'schleier'); schleier.onclick = () => auf(false);
  document.body.append(text, wechsel, offen, rahmen, schleier, wahl);
  zeige(ausAdresse() || Object.keys(lagen)[0]);
})();
