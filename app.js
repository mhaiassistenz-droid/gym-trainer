'use strict';
(async () => {
  const INHALT = window.INHALT;
  const DEMO = new URLSearchParams(location.search).has('demo');
  const PAUSE_ENDE = 600;   // Sekunden, danach verschwindet die Pausenzeit
  const $ = (id) => document.getElementById(id);
  const buehne = $('buehne'), blatt = $('blatt');
  const el = (tag, klasse, text) => {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (text != null) n.textContent = text;
    return n;
  };
  const knopf = (klasse, text, aktion) => { const b = el('button', klasse, text); b.type = 'button'; b.onclick = aktion; return b; };
  const zeichen = (pfad, klasse = '') => { const h = el('div'); h.innerHTML = `<svg class="zeichen ${klasse}" viewBox="0 0 24 24" aria-hidden="true">${pfad}</svg>`; return h.firstChild; };
  const Z = { hoch: '<path d="M7 17 17 7M9 7h8v8"/>', rechts: '<path d="M5 12h14M13 6l6 6-6 6"/>', zurueck: '<path d="m15 5-7 7 7 7"/>', vor: '<path d="m9 5 7 7-7 7"/>', runter: '<path d="m5 9 7 7 7-7"/>', minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>', haken: '<path d="m5 13 4 4L19 7"/>' };
  const zahl = (v, stellen = 2) => v.toLocaleString('de-DE', { maximumFractionDigits: stellen });
  const prozent = (v) => `${v > 0.049 ? '+' : ''}${zahl(Math.abs(v) < 0.05 ? 0 : v, 1)} %`;
  const lies = (text) => { const v = parseFloat(String(text).replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
  const datum = (t, o = { day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('de-DE', o);
  const monatVon = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const monatPlus = (m, n) => { const [j, k] = m.split('-').map(Number); return monatVon(new Date(j, k - 1 + n, 1)); };
  const monatStart = (m) => { const [j, k] = m.split('-').map(Number); return +new Date(j, k - 1, 1); };
  const monatName = (m, o = { month: 'long', year: 'numeric' }) => datum(monatStart(m), o);
  const neueId = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* Speicher: nur auf diesem Handy, nach jeder Aktion gesichert. */
  const KEY = DEMO ? 'gym-trainer-demo' : 'gym-trainer-1';
  const leererStand = () => ({ v: 1, plan: null, trainings: [], laufend: null, ziele: {}, koerpergewicht: null, seite: 'home', modus: 'monat', uebung: null, planTag: null });
  let stand = leererStand();
  const roh = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
  if (roh) {
    try { stand = pruefeStand(JSON.parse(roh)); } catch { try { localStorage.setItem(KEY + '-defekt', roh); } catch { /* voll */ } }
  } else if (DEMO) {
    await new Promise((ok) => { const s = el('script'); s.src = 'demo.js'; s.onload = s.onerror = ok; document.head.append(s); });
    stand.trainings = window.DEMO?.(INHALT.tage) || [];
  }
  function speichern() {
    try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch { melde('Speichern geht nicht. Speicher voll oder privater Modus?'); }
  }
  // Wirft bei allem, was die App später zum Absturz bringen würde.
  function pruefeStand(s) {
    const gut = (b) => { if (!b) throw new Error('Format'); };
    const zahlen = (o, ...n) => n.every((k) => Number.isFinite(o[k]) && o[k] >= 0);
    const saetzeOk = (l) => Array.isArray(l) && l.every((x) => x && zahlen(x, 'kg', 'wdh'));
    gut(s && s.v === 1 && Array.isArray(s.trainings));
    s.trainings.forEach((t) => gut(t && zahlen(t, 'start', 'ende') && typeof t.name === 'string' && Array.isArray(t.uebungen) && t.uebungen.every((u) => u && u.id && u.name && saetzeOk(u.saetze) && u.saetze.length)));
    if (s.plan) {
      gut(Array.isArray(s.plan) && s.plan.length);
      s.plan.forEach((t) => gut(t.id && t.name && Array.isArray(t.uebungen) && t.uebungen.every((u) => u.id && u.name && zahlen(u, 'saetze', 'von', 'bis', 'schritt'))));
    }
    if (s.laufend) gut(s.laufend.tag && zahlen(s.laufend, 'start', 'pos') && s.laufend.saetze && Object.values(s.laufend.saetze).every(saetzeOk));
    if (s.ziele) Object.values(s.ziele).forEach((z) => gut(z && z.name && zahlen(z, 'kg', 'wdh', 'trainings', 'basis')));
    const n = { ...leererStand(), ...s, ziele: s.ziele || {} };
    if (!['monat', 'uebung'].includes(n.modus)) n.modus = 'monat';
    n.trainings.sort((a, b) => a.ende - b.ende);
    return n;
  }

  /* Plan */
  const plan = () => stand.plan || INHALT.tage;
  const planAendern = () => (stand.plan ||= structuredClone(INHALT.tage)); // erst ab der ersten Änderung zählt das Handy
  const tagMit = (id) => plan().find((t) => t.id === id);
  const umfang = (u) => `${u.saetze} × ${u.von === u.bis ? u.von : `${u.von}–${u.bis}`}`;
  function naechsterTag() {
    const i = plan().findIndex((t) => t.id === stand.trainings.at(-1)?.tag);
    return plan()[(i + 1) % plan().length];
  }

  /* Stärke messen: geschätztes Maximalgewicht für eine Wiederholung (Epley).
     So sind 60 kg × 8 und 65 kg × 5 vergleichbar. Bei Körperübungen zählt der Körper mit. */
  const gewicht = () => stand.koerpergewicht ?? INHALT.koerpergewicht;
  const kraft = (s, koerper) => { const kg = s.kg + (koerper ? gewicht() : 0); return s.wdh < 1 ? 0 : s.wdh === 1 ? kg : kg * (1 + s.wdh / 30); };
  const besterSatz = (saetze, koerper) => saetze.reduce((a, b) => (kraft(b, koerper) > kraft(a, koerper) ? b : a));
  const satzText = (s, koerper) => `${koerper ? (s.kg ? `+${zahl(s.kg)} kg` : 'Körper') : `${zahl(s.kg)} kg`} × ${s.wdh}`;
  function verlauf(id) {
    return stand.trainings.flatMap((t) => {
      const u = t.uebungen.find((x) => x.id === id);
      if (!u) return [];
      const satz = besterSatz(u.saetze, u.koerper);
      return [{ t: t.ende, satz, saetze: u.saetze, koerper: u.koerper, v: kraft(satz, u.koerper) }];
    });
  }
  // Was ist zwischen zwei Sätzen dazugekommen?
  const mitZeichen = (v, einheit) => `${v > 0 ? '+' : '−'}${zahl(Math.abs(v))} ${einheit}`;
  function plusText(a, b) {
    const kg = b.kg - a.kg, wdh = b.wdh - a.wdh;
    return [kg && mitZeichen(kg, 'kg'), wdh && mitZeichen(wdh, 'Wdh.')].filter(Boolean).join(', ') || 'gleich';
  }
  // Gesteigert heißt: mehr Gewicht, bei gleichem Gewicht mehr Wiederholungen, oder zusammen mehr Kraft.
  const gesteigert = (a, b, koerper) => b.kg > a.kg || (b.kg === a.kg && b.wdh > a.wdh) || kraft(b, koerper) > kraft(a, koerper) + 1e-9;
  function plus(a, b, koerper, dazu = '') {
    const ja = gesteigert(a, b, koerper), n = el('span', 'plus' + (ja ? '' : ' gleich'));
    if (ja) n.append(zeichen(Z.hoch));
    n.append(plusText(a, b) + dazu);
    return n;
  }
  /* Wochen von Montag bis Sonntag, je Woche zählt der beste Satz. */
  const montag = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return +d; };
  const tagePlus = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return +d; };
  const wochenAbstand = (a, b) => Math.round((b - a) / 6048e5);
  function wochenText(w) {
    const so = tagePlus(w, 6);
    return `${new Date(w).getMonth() === new Date(so).getMonth() ? `${new Date(w).getDate()}.` : datum(w)} bis ${datum(so)}`;
  }
  function wochen(id) {
    const m = new Map();
    verlauf(id).forEach((p) => {
      const w = montag(p.t), e = m.get(w);
      if (!e) m.set(w, { w, t: p.t, satz: p.satz, v: p.v, saetze: [...p.saetze] });
      else { e.saetze.push(...p.saetze); if (p.v > e.v) Object.assign(e, { satz: p.satz, v: p.v, t: p.t }); }
    });
    return [...m.values()];
  }
  const bester = (liste) => liste.reduce((a, b) => (!a || b.v > a.v ? b : a), null);
  // Alle je trainierten Übungen, Name nach dem neuesten Stand.
  function alleUebungen() {
    const m = new Map();
    stand.trainings.forEach((t) => t.uebungen.forEach((u) => m.set(u.id, u)));
    plan().forEach((t) => t.uebungen.forEach((u) => m.set(u.id, u)));
    return m;
  }
  // Gesamtstärke in % seit dem Start. Jede Übung zählt gleich, neue Übungen verfälschen nichts:
  // verglichen wird immer nur mit dem letzten Mal derselben Übung.
  function gesamtstaerke() {
    const zuletzt = new Map();
    let log = 0;
    return stand.trainings.map((t) => {
      let plus = 0;
      t.uebungen.forEach((u) => {
        const v = kraft(besterSatz(u.saetze, u.koerper), u.koerper);
        if (!v) return;
        if (zuletzt.has(u.id)) plus += Math.log(v / zuletzt.get(u.id));
        zuletzt.set(u.id, v);
      });
      if (zuletzt.size) log += plus / zuletzt.size;
      return { t: t.ende, v: (Math.exp(log) - 1) * 100 };
    });
  }
  const bis = (liste, t) => liste.filter((p) => p.t < t);
  const imMonat = (m) => stand.trainings.filter((t) => monatVon(t.ende) === m);
  function monatsPlus(m) {
    const g = gesamtstaerke();
    const ende = bis(g, monatStart(monatPlus(m, 1))).at(-1), vorher = bis(g, monatStart(m)).at(-1);
    return ende ? ((1 + ende.v / 100) / (1 + (vorher?.v || 0) / 100) - 1) * 100 : 0;
  }
  // Übungen im Vergleich: Bestes in diesem Monat gegen das Beste davor (im ersten Monat: gegen das erste Mal).
  function monatsVergleich(m) {
    const a = monatStart(m), e = monatStart(monatPlus(m, 1));
    return [...alleUebungen().values()].flatMap((u) => {
      const v = verlauf(u.id), hier = v.filter((p) => p.t >= a && p.t < e);
      if (!hier.length) return [];
      const vorher = bester(bis(v, a)), jetzt = bester(hier);
      const basis = vorher || hier[0];
      return [{ u, jetzt, bestwert: !!vorher && jetzt.v > vorher.v + 1e-9, plus: basis.v ? (jetzt.v / basis.v - 1) * 100 : 0, erst: !vorher && hier.length < 2 }];
    }).sort((x, y) => y.plus - x.plus);
  }
  function zielStand(m) {
    const z = stand.ziele[m];
    if (!z) return null;
    const saetze = imMonat(m).flatMap((t) => t.uebungen.filter((u) => u.id === z.uebung).flatMap((u) => u.saetze));
    const geschafft = saetze.some((s) => s.kg >= z.kg && s.wdh >= z.wdh);
    const jetzt = saetze.length ? besterSatz(saetze, z.koerper) : null;
    const soll = kraft(z, z.koerper), ist = jetzt ? kraft(jetzt, z.koerper) : 0;
    const anteil = geschafft ? 1 : Math.min(0.95, Math.max(0, soll > z.basis ? (ist - z.basis) / (soll - z.basis) : ist / soll));
    return { z, geschafft, jetzt, anteil, trainings: imMonat(m).length };
  }

  /* Kleine Helfer für die Anzeige */
  let meldeUhr;
  function melde(text, stark) {
    const m = $('meldung');
    m.textContent = text;
    m.classList.toggle('stark', !!stark);
    m.classList.add('da');
    clearTimeout(meldeUhr);
    meldeUhr = setTimeout(() => m.classList.remove('da'), 1900);
  }
  function kopf(titel, text, aktion, zurueck) {
    $('titel').replaceChildren(titel);
    const k = $('kopfknopf'), z = $('zurueck');
    k.hidden = !text; k.textContent = text || ''; k.onclick = aktion || null;
    z.hidden = !zurueck;
    if (zurueck) { z.replaceChildren(zeichen(zurueck[1])); z.setAttribute('aria-label', zurueck[0]); z.onclick = zurueck[2]; }
  }
  function umschalter(namen, aktiv, aktion) {
    const um = el('span', 'umschalter');
    Object.entries(namen).forEach(([id, name]) => { const b = knopf('', name, () => aktion(id)); b.setAttribute('aria-pressed', id === aktiv); um.append(b); });
    return um;
  }
  function abschnitt(titel, ...inhalt) { const a = el('section', 'abschnitt'); a.append(el('h2', '', titel), ...inhalt.filter(Boolean)); return a; }
  // Zeile: Name, Wert, Aktion, kleiner Text unter dem Namen, Bild über dem Wert
  function liste(zeilen) {
    const u = el('ul', 'liste');
    zeilen.forEach(([name, wert, aktion, klein, bild]) => {
      const li = el('li'), z = aktion ? knopf('', null, aktion) : el('div', 'fest'), b = el('b', '', name);
      if (klein) b.append(el('small', '', klein));
      z.append(b);
      const w = wert instanceof Node ? wert : el('span', 'grau', wert);
      if (bild) { const r = el('span', 'seitlich'); r.append(bild, w); z.append(r); } else z.append(w);
      li.append(z); u.append(li);
    });
    return u;
  }
  const schliessen = () => blatt.close();
  blatt.addEventListener('click', (e) => { if (e.target === blatt) schliessen(); });
  blatt.addEventListener('close', () => { if (!blatt.open) blatt.replaceChildren(); });
  function oeffneBlatt(titel, ...inhalt) {
    const f = el('form', 'form');
    f.noValidate = true;
    f.onsubmit = (e) => e.preventDefault();
    f.append(el('h2', '', titel), ...inhalt.filter(Boolean));
    blatt.replaceChildren(f);
    if (!blatt.open) blatt.showModal();
    blatt.scrollTop = 0;
    return f;
  }
  function frage(titel, text, ja, aktion) {
    oeffneBlatt(titel, text && el('p', 'leise', text), knopf('haupt', ja, () => { schliessen(); aktion(); }), knopf('still', 'Abbrechen', schliessen));
  }
  function feld(name, wert, art = 'text') {
    const l = el('label', 'feld'), i = el('input');
    i.type = 'text'; i.value = typeof wert === 'number' ? zahl(wert).replace(/\./g, '') : wert; i.inputMode = art; i.autocomplete = 'off';
    if (art !== 'text') i.onfocus = () => i.select();
    l.append(el('span', '', name), i);
    return { l, i, zahl: () => lies(i.value) };
  }
  function auswahl(name, eintraege, aktiv) {
    const l = el('label', 'feld'), s = el('select');
    eintraege.forEach(([id, text]) => { const o = el('option', '', text); o.value = id; o.selected = id === aktiv; s.append(o); });
    l.append(el('span', '', name), s);
    return { l, s };
  }
  const paar = (...n) => { const p = el('div', 'paar'); p.append(...n); return p; };

  /* Home: eine Hantelscheibe. In der Mitte das Level, am Rand ein Stück pro geplantem Training im Monat. */
  function scheibe() {
    const level = stand.trainings.length, m = monatVon(Date.now()), da = imMonat(m).length;
    const n = Math.max(1, Math.min(31, stand.ziele[m]?.trainings ?? INHALT.trainingsProMonat));
    const punkt = (r, grad) => { const a = ((grad - 90) * Math.PI) / 180; return `${(160 + r * Math.cos(a)).toFixed(2)} ${(160 + r * Math.sin(a)).toFixed(2)}`; };
    const bogen = (r, von, bis_) => `M${punkt(r, von)}A${r} ${r} 0 ${bis_ - von > 180 ? 1 : 0} 1 ${punkt(r, bis_)}`;
    const luecke = n > 1 ? Math.min(9, 360 / n / 2.4) : 0.01;
    const rand = Array.from({ length: n }, (_, i) => `<path class="seg${i < da ? ' an' : ''}${i === Math.min(da, n) - 1 ? ' neuestes' : ''}" style="--i:${i}" d="${bogen(151, (i * 360) / n + luecke / 2, ((i + 1) * 360) / n - luecke / 2)}"/>`).join('');
    const rahmen = el('div', 'rahmen');
    rahmen.innerHTML = `<svg class="scheibe" viewBox="0 0 320 320" role="img" aria-label="Level ${level}. ${da} von ${n} Trainings in diesem Monat">${rand}${Array.from({ length: 16 }, (_, i) => `<g transform="translate(160 160)"><path class="funken" style="--i:${i};--w:${i * 22.5}deg" d="M0-172v-${i % 2 ? 10 : 18}"/></g>`).join('')}
      <g class="rad"><circle cx="160" cy="160" r="134" fill="var(--tinte)"/>
      <g fill="none" stroke="var(--tinte-2)" stroke-width="2.5"><circle cx="160" cy="160" r="126"/><circle cx="160" cy="160" r="73"/></g>
      <g fill="none" stroke="#fff" stroke-width="21" stroke-linecap="round"><path d="${bogen(99, 66, 114)}"/><path d="${bogen(99, 246, 294)}"/></g>
      <path id="b1" fill="none" d="${bogen(93, -90, 90)}"/><path id="b2" fill="none" d="M${punkt(106, 270)}A106 106 0 0 0 ${punkt(106, 90)}"/>
      <text><textPath href="#b1" startOffset="50%">LEVEL</textPath></text>
      <text><textPath href="#b2" startOffset="50%">${monatName(m, { month: 'long' }).toUpperCase()} ${da}/${n}</textPath></text>
      <circle cx="160" cy="160" r="62" fill="#fff"/><text class="nummer" x="160" y="187"${level > 99 ? ' style="font-size:60px" dy="-6"' : ''}>${level}</text></g></svg>`;
    return rahmen;
  }
  function zielZeile(m, aktion) {
    const s = zielStand(m);
    if (!s) return null;
    const z = knopf('ziel', null, aktion), b = el('span', 'balken'), f = el('span');
    f.style.transform = `scaleX(${s.anteil})`;
    b.append(f);
    z.append(el('b', '', s.z.name), el('span', 'anteil', `${Math.round(s.anteil * 100)} %`),
      el('small', '', s.geschafft ? `${satzText(s.z, s.z.koerper)} geschafft` : `Ziel ${satzText(s.z, s.z.koerper)}${s.jetzt ? `, bisher ${satzText(s.jetzt, s.z.koerper)}` : ''}`), b);
    return z;
  }
  function wochenLeiste() {
    const mo = montag(Date.now()), heute_ = new Date().toDateString(), box = el('div', 'woche');
    const da = new Set(stand.trainings.filter((t) => t.ende >= mo).map((t) => new Date(t.ende).toDateString()));
    ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].forEach((n, i) => {
      const tag = new Date(tagePlus(mo, i)).toDateString(), s = el('span', (da.has(tag) ? 'da ' : '') + (tag === heute_ ? 'heute' : ''), n), p = el('i');
      if (da.has(tag)) p.append(zeichen(Z.haken));
      s.append(p); box.append(s);
    });
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', `Diese Woche an ${da.size} ${da.size === 1 ? 'Tag' : 'Tagen'} trainiert`);
    return box;
  }
  function losKnopf(titel, klein, aktion, klasse = '') {
    const b = knopf('haupt los ' + klasse, null, aktion), t = el('span'), p = el('i');
    t.append(el('b', '', titel), el('small', '', klein));
    p.append(zeichen(Z.rechts));
    b.append(t, p);
    return b;
  }
  // iPhone: Safari und die App auf dem Home-Bildschirm haben getrennte Speicher.
  const imBrowser = () => navigator.standalone === false && navigator.maxTouchPoints > 1;
  function installBlatt() {
    const l = el('ol');
    ['Unten oder oben in Safari auf Teilen tippen', '„Zum Home-Bildschirm“ wählen', 'App ab dann nur noch über das neue Symbol öffnen'].forEach((t) => l.append(el('li', '', t)));
    oeffneBlatt('Auf den Home-Bildschirm', l, el('p', 'leise', 'Mach das vor deinem ersten Eintrag. Safari und die App auf dem Home-Bildschirm speichern getrennt.'), knopf('haupt', 'Verstanden', schliessen));
  }
  function zeigeHome() {
    const m = monatVon(Date.now()), l = stand.laufend, box = el('section', 'home');
    kopf(datum(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' }));
    const ziel = zielZeile(m, () => { stand.modus = 'monat'; oeffne('fortschritt'); }) || knopf('neben', `Ziel für ${monatName(m, { month: 'long' })} setzen`, () => zielBlatt(m));
    box.append(wochenLeiste(), scheibe(), ziel,
      l ? losKnopf('Weiter trainieren', l.name, () => oeffne('training')) : losKnopf('Training starten', naechsterTag().name, () => starte(naechsterTag().id)));
    if (DEMO) box.append(el('p', 'leise hinweis', 'Vorschau mit erfundenen Daten'));
    else if (imBrowser()) box.append(knopf('still hinweis', 'App auf den Home-Bildschirm legen', installBlatt));
    buehne.replaceChildren(box);
  }

  /* Training */
  let bearbeitet = null; // Satz, der nachträglich geändert wird
  function starte(tagId) {
    const tag = tagMit(tagId);
    if (!tag.uebungen.length) { stand.planTag = tagId; oeffne('plan'); melde('Dieser Tag hat noch keine Übungen'); return; }
    stand.laufend = { tag: tagId, name: tag.name, start: Date.now(), pos: 0, saetze: {}, extra: {}, entwurf: null, pause: null };
    oeffne('training');
  }
  const heute = (id) => stand.laufend.saetze[id] || [];
  const soll = (u) => Math.max(u.saetze + (stand.laufend.extra?.[u.id] || 0), heute(u.id).length);
  const fertigMit = (u) => heute(u.id).length >= soll(u);
  const letztesMal = (id) => verlauf(id).at(-1);

  function zeigeTraining() {
    const l = stand.laufend;
    if (!l) {
      kopf('Training');
      const box = el('section', 'rolle'), w = el('div', 'wahl-tag'), dran = naechsterTag();
      const karte = (t) => {
        const zuletzt = stand.trainings.filter((x) => x.tag === t.id).at(-1);
        return losKnopf(t.name, `${t.uebungen.length} ${t.uebungen.length === 1 ? 'Übung' : 'Übungen'}${zuletzt ? `, zuletzt ${datum(zuletzt.ende)}` : ''}`, () => starte(t.id), t === dran ? '' : 'ruhig');
      };
      w.append(karte(dran));
      const rest = plan().filter((t) => t !== dran);
      if (rest.length) w.append(el('h2', '', 'Oder ein anderer Tag'), ...rest.map(karte));
      box.append(w);
      buehne.replaceChildren(box);
      return;
    }
    const tag = tagMit(l.tag);
    kopf(l.name, 'Beenden', beenden, ['Training verkleinern', Z.runter, () => oeffne('home')]);
    const box = el('section', 'lauf'), fuss = el('div', 'fuss');
    const pause = el('span'); pause.id = 'pause';
    fuss.append(knopf('still', 'Zurück', () => geh(-1)), pause, knopf('still', 'Weiter', () => geh(1)));
    box.append(el('div', 'punkte'), el('div', 'stapel'), fuss);
    buehne.replaceChildren(box);
    if (!tag?.uebungen.length) { box.children[1].append(el('p', 'leer', 'Dieser Tag hat keine Übungen mehr. Füge im Plan eine hinzu.')); return; }
    l.pos = Math.min(l.pos, tag.uebungen.length - 1);
    zeigeKarte();
    ticke();
  }
  function entwurfFuer(u) {
    const l = stand.laufend, h = heute(u.id), i = bearbeitet ?? h.length;
    if (l.entwurf?.id === u.id && l.entwurf.i === i) return l.entwurf;
    const alt = letztesMal(u.id)?.saetze, vorlage = h[i] || h[i - 1] || alt?.[i] || alt?.at(-1);
    return (l.entwurf = { id: u.id, i, kg: vorlage?.kg ?? 0, wdh: h[i]?.wdh ?? alt?.[i]?.wdh ?? vorlage?.wdh ?? u.von });
  }
  function zeigeKarte(richtung = 0) {
    const l = stand.laufend, uebungen = tagMit(l.tag).uebungen, u = uebungen[l.pos];
    const h = heute(u.id), alt = letztesMal(u.id), n = soll(u), fertig = fertigMit(u) && bearbeitet === null;
    const punkte = buehne.querySelector('.punkte');
    punkte.replaceChildren(...uebungen.map((x, i) => el('i', (fertigMit(x) ? 'fertig ' : '') + (i === l.pos ? 'hier' : ''))));
    const [zur, , wei] = buehne.querySelector('.fuss').children;
    zur.disabled = !l.pos; wei.disabled = l.pos === uebungen.length - 1;

    const karte = el('article', 'karte'), oben = el('div'), reihe = el('div', 'saetze'), dran = bearbeitet ?? h.length;
    oben.append(el('p', 'leise', `Übung ${l.pos + 1} von ${uebungen.length}, Ziel ${umfang(u)}`), el('h2', '', u.name));
    for (let i = 0; i < n; i++) {
      const c = h[i] ? knopf('satz fertig', null, () => { bearbeitet = i; zeigeKarte(); }) : el('div', 'satz');
      if (i === dran) c.classList.add('dran');
      c.append(el('small', '', `Satz ${i + 1}`), el('b', '', h[i] ? satzText(h[i], u.koerper).replace(' kg', '') : i === dran ? 'Jetzt' : 'Offen'));
      if (h[i]) c.setAttribute('aria-label', `Satz ${i + 1} ändern: ${satzText(h[i], u.koerper)}`);
      reihe.append(c);
    }
    karte.append(oben, reihe);

    const e = el('div', 'eingabe');
    if (fertig) {
      const best = besterSatz(h, u.koerper), g = el('div', 'geschafft');
      g.append(el('p', 'leise', 'Bester Satz heute'), el('strong', '', satzText(best, u.koerper)));
      if (alt) g.append(plus(alt.satz, best, u.koerper, ' gegenüber letztem Mal'));
      karte.append(g);
      const letzte = l.pos === uebungen.length - 1, offen = uebungen.findIndex((x) => !fertigMit(x));
      e.append(offen < 0 ? knopf('haupt', 'Training abschließen', beenden)
        : letzte ? knopf('haupt', 'Zur offenen Übung', () => geh(offen - l.pos)) : knopf('haupt', 'Nächste Übung', () => geh(1)));
      e.append(knopf('still', 'Noch ein Satz', () => { (l.extra ||= {})[u.id] = n + 1 - u.saetze; speichern(); zeigeKarte(); }));
    } else {
      const d = entwurfFuer(u), altSatz = alt?.saetze[d.i] || alt?.saetze.at(-1);
      const mehr = !h.length && alt && alt.saetze.length >= u.saetze && alt.saetze.every((s) => s.wdh >= u.bis) && u.schritt ? Math.max(...alt.saetze.map((s) => s.kg)) + u.schritt : null;
      if (mehr !== null && d.kg < mehr) {
        const t = knopf('tipp', null, () => { d.kg = mehr; d.wdh = u.von; speichern(); zeigeKarte(); });
        t.append(zeichen(Z.hoch), `Letztes Mal alles geschafft. Heute ${u.koerper ? '+' : ''}${zahl(mehr)} kg nehmen`);
        e.append(t);
      } else if (altSatz) {
        const z = el('p', 'zuletzt', 'Letztes Mal '); z.append(el('b', '', satzText(altSatz, u.koerper))); e.append(z);
      }
      const kg = steller(u.koerper ? 'kg extra' : 'kg', d, 'kg', u.schritt || 1, altSatz), wdh = steller('Wdh.', d, 'wdh', 1, altSatz), werte = el('div', 'werte');
      werte.append(kg, wdh);
      e.append(werte, knopf('haupt', bearbeitet === null ? `Satz ${dran + 1} eintragen` : `Satz ${dran + 1} ändern`, () => eintragen(u, d, kg, wdh)));
      if (bearbeitet !== null) {
        const nb = el('div', 'nebenbei');
        nb.append(knopf('still', 'Satz löschen', () => { h.splice(bearbeitet, 1); if (!h.length) delete l.saetze[u.id]; fertigGeaendert(); }), knopf('still', 'Abbrechen', fertigGeaendert));
        e.append(nb);
      }
    }
    karte.append(e);
    const stapel = buehne.querySelector('.stapel'), vorige = stapel.querySelector('.karte:not(.weg)');
    const rolle = !richtung && vorige ? vorige.scrollTop : 0;
    if (vorige) {
      if (richtung) {
        vorige.classList.add('weg'); vorige.inert = true; vorige.style.zIndex = 2;
        vorige.animate([{ transform: vorige.style.transform || 'none' }, { transform: `translateX(${-richtung * 100}%)` }], { duration: 380, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }).onfinish = () => vorige.remove();
      } else vorige.remove();
    }
    stapel.prepend(karte);
    if (richtung) karte.animate([{ transform: `translateX(${richtung * 100}%)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    karte.scrollTop = rolle;
    wischen(karte);
    speichern();
  }
  function fertigGeaendert() { bearbeitet = null; stand.laufend.entwurf = null; zeigeKarte(); }
  function steller(einheit, d, was, schritt, alt) {
    const s = el('div', 'wert'), l = el('label'), i = el('input'), diff = el('span', 'diff'), k = el('div');
    i.type = 'text'; i.inputMode = was === 'kg' ? 'decimal' : 'numeric'; i.autocomplete = 'off'; i.enterKeyHint = 'done';
    i.setAttribute('aria-label', was === 'kg' ? 'Gewicht in kg' : 'Wiederholungen');
    const vergleiche = () => {
      i.style.width = `${Math.max(2, i.value.length) + 0.3}ch`;
      const v = alt ? Math.round((d[was] - alt[was]) * 100) / 100 : 0;
      diff.className = 'diff' + (v > 0 ? ' hoch' : '');
      diff.replaceChildren(...(v > 0 ? [zeichen(Z.hoch)] : []), !alt ? '' : v ? mitZeichen(v, '').trim() : 'wie letztes Mal');
    };
    const zeige_ = () => { i.value = zahl(d[was]).replace(/\./g, ''); vergleiche(); };
    const setze = (v) => { d[was] = Math.min(was === 'kg' ? 999 : 200, Math.max(0, was === 'kg' ? Math.round(v * 100) / 100 : Math.round(v))); speichern(); };
    i.oninput = () => { const v = lies(i.value); setze(Number.isNaN(v) ? 0 : v); vergleiche(); };
    i.onfocus = () => i.select();
    i.onblur = zeige_;
    i.onkeydown = (e) => { if (e.key === 'Enter') i.blur(); };
    // Tippen: ein Schritt. Gedrückt halten: läuft weiter.
    for (const [r, name, bild] of [[-1, 'weniger', Z.minus], [1, 'mehr', Z.plus]]) {
      let uhr, gelaufen;
      const dreh = () => { setze(d[was] + r * schritt); zeige_(); };
      const halt = () => { clearTimeout(uhr); uhr = null; };
      const b = knopf('', null, () => { if (!gelaufen) dreh(); gelaufen = false; });
      const weiter = () => { if (!b.isConnected) return; gelaufen = true; dreh(); uhr = setTimeout(weiter, 90); };
      b.append(zeichen(bild));
      b.setAttribute('aria-label', `${einheit} ${name}`);
      b.addEventListener('pointerdown', () => { halt(); gelaufen = false; uhr = setTimeout(weiter, 450); });
      ['pointerup', 'pointercancel', 'pointerleave', 'contextmenu'].forEach((n) => b.addEventListener(n, (e) => { if (n === 'contextmenu') e.preventDefault(); else halt(); }));
      k.append(b);
    }
    zeige_();
    l.append(i, einheit);
    s.append(l, diff, k);
    return s;
  }
  function eintragen(u, d, kgFeld, wdhFeld) {
    const falsch = d.wdh < 1 ? wdhFeld : d.kg <= 0 && !u.koerper ? kgFeld : null;
    if (falsch) { falsch.classList.remove('ruf'); void falsch.offsetWidth; falsch.classList.add('ruf'); melde(falsch === kgFeld ? 'Gewicht fehlt noch' : 'Wiederholungen fehlen noch'); return; }
    const l = stand.laufend, h = (l.saetze[u.id] ||= []), satz = { kg: d.kg, wdh: d.wdh };
    const neu = bearbeitet === null, i = d.i, v = kraft(satz, u.koerper);
    const frueher = verlauf(u.id), alt = frueher.at(-1)?.saetze[i];
    const max = Math.max(0, ...frueher.map((p) => p.v), ...h.filter((_, j) => j !== i).map((s) => kraft(s, u.koerper)));
    h[i] = satz;
    if (neu) l.pause = Date.now();
    if (frueher.length && v > max + 1e-9) melde('Neuer Bestwert', true);
    else if (alt && gesteigert(alt, satz, u.koerper)) melde('Mehr als letztes Mal', true);
    else melde(neu ? 'Eingetragen' : 'Geändert');
    fertigGeaendert();
    ticke();
  }
  function geh(r) {
    const l = stand.laufend, ziel = l.pos + r;
    if (!r || ziel < 0 || ziel >= tagMit(l.tag).uebungen.length) return false;
    l.pos = ziel; bearbeitet = null; l.entwurf = null;
    zeigeKarte(Math.sign(r));
    return true;
  }
  function wischen(karte) {
    let x0 = null, y0, dx = 0, t0, zieht;
    const federn = () => { const von = karte.style.transform || 'none'; karte.style.transform = ''; karte.animate([{ transform: von }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }); };
    karte.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button) return; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = e.timeStamp; zieht = false; });
    karte.addEventListener('pointermove', (e) => {
      if (x0 === null || !e.isPrimary) return;
      dx = e.clientX - x0;
      if (!zieht) {
        const dy = Math.abs(e.clientY - y0);
        if (Math.max(Math.abs(dx), dy) < 10) return;
        if (dy > Math.abs(dx)) { x0 = null; return; }
        zieht = true;
        karte.setPointerCapture(e.pointerId);
      }
      karte.style.transform = `translateX(${dx}px)`;
    });
    karte.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      x0 = null;
      if (!zieht) return;
      const schnell = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > 0.45 && Math.abs(dx) > 30;
      if (!((Math.abs(dx) > 90 || schnell) && geh(-Math.sign(dx)))) federn();
    });
    karte.addEventListener('pointercancel', () => { if (x0 !== null && zieht) federn(); x0 = null; });
  }
  function ticke() {
    const p = $('pause');
    if (!p) return;
    const ab = stand.laufend?.pause, s = ab ? Math.floor((Date.now() - ab) / 1000) : Infinity;
    p.textContent = s < PAUSE_ENDE ? `Pause ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '';
  }
  setInterval(ticke, 1000);

  function beenden() {
    const l = stand.laufend, uebungen = tagMit(l.tag)?.uebungen || [];
    const verwerfen = knopf('still', 'Training verwerfen', () => frage('Wirklich verwerfen?', 'Die Sätze von heute gehen verloren.', 'Verwerfen', () => { stand.laufend = null; bearbeitet = null; oeffne('home'); }));
    if (!Object.values(l.saetze).some((s) => s.length)) { oeffneBlatt('Noch kein Satz eingetragen', knopf('haupt', 'Weiter trainieren', schliessen), verwerfen); return; }
    const offen = uebungen.filter((u) => !fertigMit(u)).length;
    if (!offen) { abschliessen(); return; }
    oeffneBlatt('Training beenden?', el('p', 'leise', `${offen === 1 ? 'Eine Übung ist' : `${offen} Übungen sind`} noch offen. Dein Level steigt trotzdem.`),
      knopf('haupt', 'Beenden und speichern', () => { schliessen(); abschliessen(); }), knopf('neben', 'Weiter trainieren', schliessen), verwerfen);
  }
  function abschliessen() {
    const l = stand.laufend, bekannt = alleUebungen(), m = monatVon(Date.now());
    const reihe = [...new Set([...(tagMit(l.tag)?.uebungen || []).map((u) => u.id), ...Object.keys(l.saetze)])].filter((id) => heute(id).length);
    const uebungen = reihe.map((id) => ({ id, name: bekannt.get(id)?.name || 'Übung', koerper: !!bekannt.get(id)?.koerper, saetze: l.saetze[id] }));
    const rekorde = uebungen.filter((u) => { const b = bester(verlauf(u.id)); return b && kraft(besterSatz(u.saetze, u.koerper), u.koerper) > b.v + 1e-9; }).length;
    const zielVorher = zielStand(m)?.geschafft;
    const staerker = uebungen.flatMap((u) => { const alt = letztesMal(u.id), s = besterSatz(u.saetze, u.koerper); return alt && gesteigert(alt.satz, s, u.koerper) ? [[u.name, plus(alt.satz, s, u.koerper), null, satzText(s, u.koerper)]] : []; });
    const erstes = !stand.trainings.length;
    stand.trainings.push({ id: neueId(), tag: l.tag, name: l.name, start: l.start, ende: Date.now(), uebungen });
    stand.laufend = null; bearbeitet = null; stand.seite = 'home';
    speichern();
    kopf(l.name); leiste();
    const saetze = uebungen.flatMap((u) => u.saetze), box = el('section', 'ergebnis neu'), text = el('div');
    const bewegt = saetze.reduce((s, x) => s + x.kg * x.wdh, 0);
    text.append(el('h2', '', `Level ${stand.trainings.length} erreicht`), el('p', '', [`${saetze.length} ${saetze.length === 1 ? 'Satz' : 'Sätze'}`, `${zahl(bewegt, 0)} kg bewegt`, rekorde && `${rekorde} ${rekorde === 1 ? 'Bestwert' : 'Bestwerte'}`].filter(Boolean).join(', ')));
    if (!zielVorher && zielStand(m)?.geschafft) text.append(el('p', '', 'Monatsziel geschafft'));
    box.append(scheibe(), text);
    if (staerker.length) { const d = el('div'); d.append(el('h3', '', `${staerker.length} ${staerker.length === 1 ? 'Übung' : 'Übungen'} gesteigert`), liste(staerker)); box.append(d); }
    else if (erstes) box.append(el('p', '', 'Ab dem nächsten Mal siehst du hier, was du gesteigert hast.'));
    box.append(el('p', '', `Als Nächstes: ${naechsterTag().name}`), knopf('haupt', 'Fertig', () => oeffne('home')));
    buehne.replaceChildren(box);
    document.body.classList.add('fokus');
  }

  /* Plan */
  function zeigePlan() {
    kopf('Plan');
    const box = el('section', 'rolle'), tag = tagMit(stand.planTag) || plan()[0], tage = el('div', 'tage');
    plan().forEach((t) => { const b = knopf('', t.name, () => { stand.planTag = t.id; speichern(); zeigePlan(); }); b.setAttribute('aria-pressed', t === tag); tage.append(b); });
    tage.append(knopf('', '+ Tag', () => tagBlatt(null)));
    box.append(tage, tag.uebungen.length ? liste(tag.uebungen.map((u, i) => [u.name, umfang(u), () => uebungBlatt(tag.id, i)])) : el('p', 'leer', 'Noch keine Übungen.'),
      paar(knopf('neben', '+ Übung', () => uebungBlatt(tag.id, null)), knopf('neben', 'Tag ändern', () => tagBlatt(tag.id))));
    const kg = feld('kg, zählt bei Klimmzügen und Dips mit', gewicht(), 'decimal');
    kg.i.onchange = () => { const v = kg.zahl(); if (v >= 30 && v <= 250) { stand.koerpergewicht = v; speichern(); melde('Gespeichert'); } else { kg.i.value = zahl(gewicht()); melde('Bitte 30 bis 250 kg'); } };
    const datei = el('input'); datei.type = 'file'; datei.accept = '.json,application/json'; datei.hidden = true; datei.id = 'datei';
    datei.onchange = () => { if (datei.files[0]) einlesen(datei.files[0]); datei.value = ''; };
    box.append(abschnitt('Körpergewicht', kg.l),
      abschnitt('Sicherung', el('p', '', 'Deine Daten liegen nur auf diesem Handy. Sichere sie ab und zu als Datei.'), paar(knopf('neben', 'Exportieren', exportieren), knopf('neben', 'Einlesen', () => datei.click())), datei));
    buehne.replaceChildren(box);
  }
  function verschiebe(l, i, r) { [l[i], l[i + r]] = [l[i + r], l[i]]; }
  function tagBlatt(id) {
    const i = plan().findIndex((t) => t.id === id), tag = plan()[i];
    const name = feld('Name', tag?.name || ''), fehler = el('p', 'fehler');
    const rum = (r) => { const b = knopf('neben', r < 0 ? 'Weiter vor' : 'Weiter zurück', () => { verschiebe(planAendern(), i, r); speichern(); zeigePlan(); schliessen(); }); b.disabled = !plan()[i + r]; return b; };
    oeffneBlatt(tag ? 'Tag ändern' : 'Neuer Tag', name.l, fehler, knopf('haupt', 'Speichern', () => {
      const n = name.i.value.trim();
      if (!n) { fehler.textContent = 'Der Tag braucht einen Namen.'; return; }
      const p = planAendern();
      if (tag) { p[i].name = n; if (stand.laufend?.tag === id) stand.laufend.name = n; } else { const t = { id: neueId(), name: n, uebungen: [] }; p.push(t); stand.planTag = t.id; }
      speichern(); zeigePlan(); schliessen();
    }), tag && paar(rum(-1), rum(1)), tag && plan().length > 1 && knopf('still', 'Tag löschen', () => {
      if (stand.laufend?.tag === id) { fehler.textContent = 'Dieses Training läuft gerade. Erst beenden, dann löschen.'; return; }
      frage(`${tag.name} löschen?`, 'Dein Verlauf bleibt erhalten.', 'Löschen', () => { planAendern().splice(i, 1); stand.planTag = null; speichern(); zeigePlan(); });
    }));
  }
  function uebungBlatt(tagId, i) {
    const liste_ = tagMit(tagId).uebungen, u = i === null ? null : liste_[i];
    const name = feld('Name', u?.name || ''), fehler = el('p', 'fehler');
    const s = feld('Sätze', u?.saetze ?? 2, 'numeric'), schritt = feld('Schritt in kg', u?.schritt ?? 2.5, 'decimal');
    const von = feld('Wdh. von', u?.von ?? 6, 'numeric'), bisF = feld('Wdh. bis', u?.bis ?? 8, 'numeric');
    const haken = el('label', 'haken'), k = el('input'); k.type = 'checkbox'; k.checked = !!u?.koerper; haken.append(k, 'Mit dem eigenen Körper');
    if (!u) {
      const dl = el('datalist'); dl.id = 'bekannte';
      dl.append(...[...alleUebungen().values()].map((x) => { const o = el('option'); o.value = x.name; return o; }));
      name.i.setAttribute('list', 'bekannte'); name.l.append(dl);
    }
    const rum = (r) => { const b = knopf('neben', r < 0 ? 'Nach oben' : 'Nach unten', () => { const l = stand.laufend; planAendern(); const ue = tagMit(tagId).uebungen; const hier = l?.tag === tagId ? ue[l.pos] : null; verschiebe(ue, i, r); if (hier) l.pos = ue.indexOf(hier); speichern(); zeigePlan(); schliessen(); }); b.disabled = !liste_[i + r]; return b; };
    oeffneBlatt(u ? 'Übung ändern' : 'Neue Übung', name.l, u && el('p', 'leise', 'Willst du eine andere Übung machen? Dann lösche diese und lege eine neue an, sonst vermischt sich der Verlauf.'),
      paar(s.l, schritt.l), paar(von.l, bisF.l), haken, fehler, knopf('haupt', 'Speichern', () => {
        const n = name.i.value.trim(), w = { saetze: s.zahl(), von: von.zahl(), bis: bisF.zahl(), schritt: schritt.zahl(), koerper: k.checked };
        const ganz = (v, max) => Number.isInteger(v) && v >= 1 && v <= max;
        const bekannt = [...alleUebungen().values()].find((x) => x.name.toLowerCase() === n.toLowerCase());
        const f = !n ? 'Die Übung braucht einen Namen.' : !ganz(w.saetze, 10) ? 'Sätze: 1 bis 10.' : !ganz(w.von, 100) || !ganz(w.bis, 100) || w.von > w.bis ? 'Prüfe die Wiederholungen.' : !(w.schritt > 0 && w.schritt <= 50) ? 'Prüfe den Schritt.'
          : u && bekannt && bekannt.id !== u.id ? 'Diese Übung gibt es schon. Lösche diese und füge die andere hinzu.' : !u && bekannt && liste_.some((x) => x.id === bekannt.id) ? 'Diese Übung ist an dem Tag schon drin.' : '';
        fehler.textContent = f;
        if (f) return;
        const p = planAendern(), ue = p.find((t) => t.id === tagId).uebungen;
        const id = u?.id || bekannt?.id || neueId();
        if (u) Object.assign(ue[i], w); else ue.push({ id, ...w });
        // Name und Art gelten überall, wo die Übung vorkommt.
        p.forEach((t) => t.uebungen.forEach((x) => { if (x.id === id) Object.assign(x, { name: u ? n : bekannt?.name || n, koerper: w.koerper }); }));
        stand.trainings.forEach((t) => t.uebungen.forEach((x) => { if (x.id === id) Object.assign(x, { name: u ? n : x.name, koerper: w.koerper }); }));
        speichern(); zeigePlan(); schliessen();
      }), u && paar(rum(-1), rum(1)), u && knopf('still', 'Übung löschen', () => frage(`${u.name} löschen?`, 'Sie verschwindet aus diesem Tag. Dein Verlauf bleibt erhalten.', 'Löschen', () => {
        planAendern(); tagMit(tagId).uebungen.splice(i, 1);
        const l = stand.laufend; if (l?.tag === tagId && i < l.pos) l.pos--;
        speichern(); zeigePlan();
      })));
  }

  /* Sicherung */
  async function exportieren() {
    const d = new Date(), name = `gym-trainer-${monatVon(d)}-${String(d.getDate()).padStart(2, '0')}.json`;
    const datei = new File([JSON.stringify(stand, null, 1)], name, { type: 'application/json' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [datei] })) {
      try { await navigator.share({ files: [datei] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = el('a'); a.href = URL.createObjectURL(datei); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  async function einlesen(datei) {
    let neu;
    try { neu = pruefeStand(JSON.parse(await datei.text())); } catch { oeffneBlatt('Das ist keine Sicherung', el('p', 'leise', 'Die Datei passt nicht zu dieser App. Es wurde nichts geändert.'), knopf('haupt', 'Verstanden', schliessen)); return; }
    frage('Sicherung einlesen?', `In der Datei: ${neu.trainings.length} Trainings. Auf dem Handy: ${stand.trainings.length}. Der Stand auf dem Handy wird ersetzt.`, 'Ersetzen', () => { stand = neu; bearbeitet = null; oeffne('home'); melde('Eingelesen'); });
  }

  /* Graphen: eine Reihe, eine Farbe, eine Achse */
  const svg = (tag, attr, text) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const a in attr) n.setAttribute(a, attr[a]); if (text != null) n.textContent = text; return n; };
  function schritte(min, max) {
    const roh_ = Math.max((max - min) / 3, 0.1), p = 10 ** Math.floor(Math.log10(roh_)), s = [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= roh_);
    const l = []; for (let k = Math.floor(min / s + 1e-9); ; k++) { l.push(Math.round(k * s * 1000) / 1000); if (k * s >= max - 1e-9) break; }
    if (l.length < 2) l.push(l[0] + s);
    return l;
  }
  const breite = () => Math.min(520, innerWidth) - 40;
  function linie(punkte, format, beschreibung, text, innen = 0) {
    if (!punkte.length) return el('p', 'leer', 'Nach deinem ersten Training siehst du hier etwas.');
    const box = el('div', 'graph'), W = breite() - innen, H = 180, o = 16, u = 28, re = 14;
    const werte = punkte.map((p) => p.v), st = schritte(Math.min(...werte), Math.max(...werte));
    const li = Math.max(...st.map((s) => format(s).length)) * 7 + 8;
    const t0 = punkte[0].t, t1 = punkte.at(-1).t;
    const x = (t) => (t1 === t0 ? (li + W - re) / 2 : li + ((t - t0) / (t1 - t0)) * (W - li - re));
    const y = (v) => H - u - ((v - st[0]) / (st.at(-1) - st[0])) * (H - o - u);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': `${beschreibung}: von ${format(werte[0])} auf ${format(werte.at(-1))}` });
    st.forEach((v) => s.append(svg('line', { class: 'gitter', x1: li, x2: W, y1: y(v), y2: y(v) }), svg('text', { x: li - 8, y: y(v) + 4, 'text-anchor': 'end' }, format(v))));
    if (t1 === t0) s.append(svg('text', { x: x(t0), y: H - 6, 'text-anchor': 'middle' }, datum(t0)));
    else s.append(svg('text', { x: li, y: H - 6 }, datum(t0)), svg('text', { x: W - 2, y: H - 6, 'text-anchor': 'end' }, datum(t1)));
    const zeiger = svg('line', { class: 'zeiger', y1: o, y2: H - u });
    const punkt = svg('circle', { class: 'punkt', r: 7 });
    s.append(zeiger, svg('path', { class: 'weg', d: punkte.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join('') }), punkt);
    const lesen = el('p', 'ablesen');
    const auf = (p, aktiv) => { punkt.setAttribute('cx', x(p.t)); punkt.setAttribute('cy', y(p.v)); zeiger.setAttribute('x1', x(p.t)); zeiger.setAttribute('x2', x(p.t)); zeiger.style.opacity = aktiv ? 1 : 0; lesen.textContent = `${datum(p.t, { day: 'numeric', month: 'long' })}: ${text(p)}`; };
    auf(punkte.at(-1));
    const suche = (e) => { const px = ((e.clientX - s.getBoundingClientRect().left) / s.getBoundingClientRect().width) * W; auf(punkte.reduce((a, b) => (Math.abs(x(b.t) - px) < Math.abs(x(a.t) - px) ? b : a)), true); };
    s.addEventListener('pointerdown', suche); s.addEventListener('pointermove', suche);
    s.addEventListener('pointerleave', () => auf(punkte.at(-1)));
    box.append(lesen, s);
    if (punkte.length === 1) box.append(el('p', 'leise', 'Ab dem zweiten Mal entsteht hier deine Linie.'));
    return box;
  }
  function saeulen(monat) {
    const box = el('div', 'graph'), W = breite(), H = 150, u = 26, n = 6;
    const daten = Array.from({ length: n }, (_, i) => { const m = monatPlus(monat, i - n + 1); return { m, v: imMonat(m).length }; });
    const max = Math.max(1, ...daten.map((d) => d.v)), feldB = W / n, b = 34;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': 'Trainings pro Monat: ' + daten.map((d) => `${monatName(d.m, { month: 'long' })} ${d.v}`).join(', ') });
    s.append(svg('line', { class: 'gitter', x1: 0, x2: W, y1: H - u, y2: H - u }));
    daten.forEach((d, i) => {
      const mx = feldB * (i + 0.5), h = Math.max(10, (d.v / max) * (H - u - 24)), oben = H - u - h, hier = d.m === monat;
      if (d.v) s.append(svg('path', { class: 'saeule' + (hier ? '' : ' blass'), d: `M${mx - b / 2} ${H - u}V${oben + 8}q0-8 8-8h${b - 16}q8 0 8 8V${H - u}z` }), svg('text', { class: 'stark', x: mx, y: oben - 6, 'text-anchor': 'middle' }, d.v));
      s.append(svg('text', { class: hier ? 'stark' : '', x: mx, y: H - 6, 'text-anchor': 'middle' }, monatName(d.m, { month: 'short' }).replace('.', '')));
    });
    box.append(s);
    return box;
  }

  // Gewicht und Wiederholungen untereinander, eine Spalte pro Woche. Tippen oder ziehen wählt eine Woche.
  function wochenGraph(alleW, alles, koerper, waehle) {
    const box = el('div', 'graph'), W = breite(), H = 292, letzte = alleW.at(-1).w;
    const spanne = wochenAbstand(alleW[0].w, letzte) + 1, n = alles ? Math.max(8, spanne) : 8;
    const start = spanne <= n ? alleW[0].w : tagePlus(letzte, -7 * (n - 1));
    const da = alleW.filter((p) => p.w >= start), sp = W / n;
    const x = (p) => sp * (wochenAbstand(start, p.w) + 0.5);
    const kg = da.map((p) => p.satz.kg), min = Math.min(...kg), max = Math.max(...kg), mw = Math.max(...da.map((p) => p.satz.wdh));
    const yk = (v) => (max === min ? 88 : 118 - ((v - min) / (max - min)) * 62), yw = (v) => (v / mw) * 58;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', tabindex: 0, 'aria-label': `Bester Satz pro Woche: ${da.map((p) => `${wochenText(p.w)} ${satzText(p.satz, koerper)}`).join('; ')}` });
    const band = svg('rect', { class: 'band', y: 26, height: H - 26, width: Math.max(sp, 30), rx: 14 });
    s.append(band, svg('text', { class: 'titel', x: 0, y: 14 }, koerper ? 'Zusatzgewicht in kg' : 'Gewicht in kg'), svg('text', { class: 'titel', x: 0, y: 160 }, 'Wiederholungen'),
      svg('path', { class: 'weg', d: da.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${yk(p.satz.kg).toFixed(1)}`).join('') }));
    const b = Math.min(30, sp * 0.68), r = Math.min(8, b / 2), eng = n > 10, jede = Math.ceil(n / 6);
    const teile = da.map((p, i) => {
      const mx = x(p), h = yw(p.satz.wdh), t = [
        svg('circle', { class: 'punkt', cx: mx, cy: yk(p.satz.kg), r: eng ? 4 : 6 }),
        svg('text', { class: 'stark', x: mx, y: yk(p.satz.kg) - 13, 'text-anchor': 'middle' }, zahl(p.satz.kg)),
        svg('path', { class: 'saeule', d: `M${mx - b / 2} 260V${260 - h + r}q0-${r} ${r}-${r}h${b - 2 * r}q${r} 0 ${r} ${r}V260z` }),
        svg('text', { class: 'stark', x: mx, y: 260 - h - 7, 'text-anchor': 'middle' }, p.satz.wdh)];
      s.append(...t);
      return { p, t, neu: !i || p.satz.kg !== da[i - 1].satz.kg };
    });
    for (let i = 0; i < n; i++) if (!eng || i % jede === 0) { const d = new Date(tagePlus(start, i * 7)); s.append(svg('text', { x: sp * (i + 0.5), y: H - 10, 'text-anchor': eng && !i ? 'start' : 'middle' }, `${d.getDate()}.${d.getMonth() + 1}.`)); }
    let jetzt;
    const auf = (p) => {
      if (p === jetzt) return;
      jetzt = p;
      band.setAttribute('x', Math.min(W - Math.max(sp, 30), Math.max(0, x(p) - Math.max(sp, 30) / 2)));
      teile.forEach(({ p: q, t, neu }) => {
        const hier = q === p;
        t[1].style.display = hier || (!eng && neu) || (eng && q === da[0] && x(p) - x(q) > 56) ? '' : 'none';
        t[2].classList.toggle('blass', !hier);
        t[3].style.display = hier || !eng ? '' : 'none';
      });
      waehle(p);
    };
    const suche = (e) => { const f = s.getBoundingClientRect(), px = ((e.clientX - f.left) / f.width) * W; auf(da.reduce((a, c) => (Math.abs(x(c) - px) < Math.abs(x(a) - px) ? c : a))); };
    s.addEventListener('pointerdown', suche); s.addEventListener('pointermove', suche);
    s.addEventListener('keydown', (e) => { const r_ = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (r_ && da[da.indexOf(jetzt) + r_]) auf(da[da.indexOf(jetzt) + r_]); });
    auf(da.at(-1));
    box.append(s);
    return box;
  }
  // Kleine Kurve in der Liste: Kraft pro Woche, höchstens die letzten 12.
  function funke(w) {
    const v = w.slice(-12).map((p) => p.v), min = Math.min(...v), max = Math.max(...v);
    const s = svg('svg', { class: 'funke graph', viewBox: '0 0 64 30', 'aria-hidden': 'true' });
    const x = (i) => (v.length < 2 ? 58 : 2 + (i / (v.length - 1)) * 56), y = (k) => (max === min ? 15 : 26 - ((k - min) / (max - min)) * 22);
    s.append(svg('path', { d: v.map((k, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(k).toFixed(1)}`).join(''), fill: 'none', stroke: 'var(--akzent)', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), svg('circle', { cx: x(v.length - 1), cy: y(v.at(-1)), r: 4, fill: 'var(--akzent)' }));
    return s;
  }

  /* Fortschritt */
  let monat = null, graphAlles = false;
  const zurUebung = (id) => { stand.uebung = id; stand.modus = 'uebung'; graphAlles = false; oeffne('fortschritt'); };
  function zeigeFortschritt() {
    const box = el('section', 'rolle'), u = stand.modus === 'uebung' && stand.uebung ? alleUebungen().get(stand.uebung) : null;
    if (u) { kopf('', null, null, ['Alle Übungen', Z.zurueck, () => { stand.uebung = null; oeffne('fortschritt'); }]); uebungSeite(box, u); }
    else {
      kopf(umschalter({ monat: 'Monat', uebung: 'Übungen' }, stand.modus, (m) => { stand.modus = m; stand.uebung = null; monat = null; oeffne('fortschritt'); }));
      (stand.modus === 'uebung' ? uebungListe : monatSeite)(box);
    }
    buehne.replaceChildren(box);
  }
  function monatSeite(box) {
    const jetzt = monatVon(Date.now()), m = monat || jetzt;
    const erster = stand.trainings[0] ? monatVon(stand.trainings[0].ende) : jetzt;
    const nav = el('div', 'monat'), geheM = (n) => { monat = monatPlus(m, n); zeigeFortschritt(); };
    const zur = knopf('', null, () => geheM(-1)), vor = knopf('', null, () => geheM(1));
    zur.append(zeichen(Z.zurueck)); vor.append(zeichen(Z.vor));
    zur.setAttribute('aria-label', 'Voriger Monat'); vor.setAttribute('aria-label', 'Nächster Monat');
    zur.disabled = m <= erster; vor.disabled = m >= jetzt;
    nav.append(el('h2', '', monatName(m)), zur, vor);
    const hier = imMonat(m), vergleich = monatsVergleich(m), rekorde = vergleich.filter((v) => v.bestwert).length;
    const tafel = el('section', 'tafel'), g = bis(gesamtstaerke(), monatStart(monatPlus(m, 1)));
    tafel.append(el('strong', '', prozent(monatsPlus(m))), el('p', '', m === erster ? 'Kraft seit deinem ersten Training' : `Kraft gegenüber ${monatName(monatPlus(m, -1), { month: 'long' })}${rekorde ? `, ${rekorde} ${rekorde === 1 ? 'Bestwert' : 'Bestwerte'}` : ''}`),
      linie(g, prozent, 'Kraft aller Übungen seit dem Start', (p) => `${prozent(p.v)} seit dem Start`, 40));
    if (!stand.trainings.length) tafel.replaceChildren(el('strong', '', 'Start'), el('p', '', 'Nach deinem ersten Training siehst du hier jeden Monat, wie viel stärker du geworden bist.'));
    const ziel = zielZeile(m, () => { if (m === jetzt) zielBlatt(m); });
    box.append(nav, tafel, abschnitt('Monatsziel', ziel, m === jetzt ? knopf('neben', ziel ? 'Ziel ändern' : `Ziel für ${monatName(m, { month: 'long' })} setzen`, () => zielBlatt(m)) : !ziel && el('p', '', 'In diesem Monat gab es kein Ziel.')),
      ...(stand.trainings.length ? [abschnitt(`${hier.length} ${hier.length === 1 ? 'Training' : 'Trainings'}${stand.ziele[m] ? ` von ${stand.ziele[m].trainings}` : ''}`,saeulen(m))] : []));
    if (vergleich.length) box.append(abschnitt('Kraft je Übung', el('p', '', m === erster ? 'Verglichen mit deinem ersten Mal' : 'Verglichen mit deinem Bestwert davor'), liste(vergleich.map((v) => [v.u.name, v.erst ? 'Neu' : prozent(v.plus), () => zurUebung(v.u.id), satzText(v.jetzt.satz, v.u.koerper)]))));
    if (hier.length) box.append(abschnitt('Alle Trainings', liste([...hier].reverse().map((t) => [t.name, datum(t.ende), () => trainingBlatt(t)]))));
  }
  function trainingBlatt(t) {
    oeffneBlatt(t.name, el('p', 'leise', datum(t.ende, { weekday: 'long', day: 'numeric', month: 'long' })), liste(t.uebungen.map((u) => { const k = u.saetze.map((s) => satzText(s, u.koerper)).join('\n'); return [u.name, k]; })),
      knopf('haupt', 'Schließen', schliessen), knopf('still', 'Training löschen', () => frage('Training löschen?', 'Die Sätze sind dann weg und dein Level sinkt um eins.', 'Löschen', () => { stand.trainings = stand.trainings.filter((x) => x !== t); speichern(); zeigeFortschritt(); })));
    blatt.querySelectorAll('.liste span').forEach((s) => { s.style.whiteSpace = 'pre-line'; });
  }
  function zielBlatt(m) {
    const alt = stand.ziele[m], alle = alleUebungen(), geplant = plan().flatMap((t) => t.uebungen);
    if (!geplant.length) { oeffne('plan'); melde('Lege zuerst eine Übung an'); return; }
    if (alt && !alle.has(alt.uebung)) alle.set(alt.uebung, { id: alt.uebung, name: alt.name, koerper: alt.koerper });
    const w = auswahl('Übung', [...alle.values()].map((u) => [u.id, u.name]), alt?.uebung || geplant[0].id);
    const kg = feld('', 0, 'decimal'), wdh = feld('Wiederholungen', 8, 'numeric'), anz = feld('Trainings im Monat', alt?.trainings ?? INHALT.trainingsProMonat, 'numeric');
    const info = el('p', 'leise'), fehler = el('p', 'fehler');
    const fuelle = () => {
      const u = alle.get(w.s.value), b = bester(verlauf(u.id));
      kg.l.firstChild.textContent = u.koerper ? 'Zusatzgewicht in kg' : 'Gewicht in kg';
      const passt = alt?.uebung === u.id;
      kg.i.value = passt ? zahl(alt.kg) : b ? zahl(b.satz.kg + (u.schritt || 2.5)) : u.koerper ? '0' : '';
      wdh.i.value = passt ? alt.wdh : u.bis || 8;
      info.textContent = b ? `Dein Bestwert: ${satzText(b.satz, u.koerper)}` : 'Zu dieser Übung hast du noch keine Einträge.';
    };
    w.s.onchange = fuelle;
    fuelle();
    oeffneBlatt(`Ziel für ${monatName(m, { month: 'long' })}`, w.l, info, paar(kg.l, wdh.l), anz.l, fehler, knopf('haupt', 'Speichern', () => {
      const u = alle.get(w.s.value), z = { uebung: u.id, name: u.name, koerper: !!u.koerper, kg: kg.zahl(), wdh: wdh.zahl(), trainings: anz.zahl() };
      const f = !(z.kg >= 0 && z.kg <= 999) || (!z.kg && !z.koerper) ? 'Trag ein Gewicht ein.' : !(Number.isInteger(z.wdh) && z.wdh >= 1 && z.wdh <= 200) ? 'Prüfe die Wiederholungen.' : !(Number.isInteger(z.trainings) && z.trainings >= 1 && z.trainings <= 31) ? 'Trainings: 1 bis 31.' : '';
      fehler.textContent = f;
      if (f) return;
      const v = verlauf(u.id);
      z.basis = (bester(bis(v, monatStart(m))) || v[0])?.v || 0; // Stand am Monatsanfang
      stand.ziele[m] = z;
      speichern(); schliessen(); zeige();
    }), alt && knopf('still', 'Ziel löschen', () => { delete stand.ziele[m]; speichern(); schliessen(); zeige(); }));
  }
  function uebungListe(box) {
    const alle = alleUebungen(), ids = [...new Set([...plan().flatMap((t) => t.uebungen.map((u) => u.id)), ...alle.keys()])];
    if (!ids.length) { box.append(el('p', 'leer', 'Noch keine Übungen im Plan.')); return; }
    box.append(liste(ids.map((id) => {
      const u = alle.get(id), w = wochen(id);
      if (!w.length) return [u.name, '', () => zurUebung(id), 'Noch kein Eintrag'];
      return [u.name, w.length > 1 ? plusKurz(w[0].satz, w.at(-1).satz, u.koerper) : el('span', 'plus gleich', 'Neu'), () => zurUebung(id), satzText(w.at(-1).satz, u.koerper), funke(w)];
    })));
  }
  // In der Liste nur das Wichtigste: kg, und nur wenn das Gewicht gleich ist, die Wiederholungen.
  const plusKurz = (a, b, koerper) => (a.kg !== b.kg ? plus({ kg: a.kg, wdh: b.wdh }, b, koerper) : plus(a, b, koerper));
  function uebungSeite(box, u) {
    const w = wochen(u.id), v = verlauf(u.id), b = bester(v);
    box.append(el('h2', 'seite-titel', u.name));
    if (!b) { box.append(el('p', 'leer', 'Noch keine Einträge. Nach dem ersten Training siehst du hier jede Woche dein Gewicht und deine Wiederholungen.'), knopf('haupt', 'Zum Training', () => oeffne('training'))); return; }
    const lesen = el('div', 'lesen');
    const waehle = (p) => {
      const davor = w[w.indexOf(p) - 1];
      lesen.replaceChildren(el('span', 'leise', p.w === montag(Date.now()) ? 'Diese Woche' : `Woche ${wochenText(p.w)}`), el('strong', '', satzText(p.satz, u.koerper)),
        davor ? plus(davor.satz, p.satz, u.koerper, wochenAbstand(davor.w, p.w) === 1 ? ' zur Vorwoche' : ' zum letzten Mal') : el('span', 'plus gleich', 'Dein Start'),
        el('span', 'leise', `Alle Sätze: ${p.saetze.map((s) => satzText(s, u.koerper)).join(' | ')}`));
    };
    box.append(lesen);
    const spanne = wochenAbstand(w[0].w, w.at(-1).w) + 1;
    box.append(wochenGraph(w, graphAlles, u.koerper, waehle));
    if (spanne > 8) { const um = umschalter({ acht: 'Letzte 8 Wochen', alles: 'Alle' }, graphAlles ? 'alles' : 'acht', (x) => { graphAlles = x === 'alles'; const y = box.scrollTop; zeigeFortschritt(); buehne.firstChild.scrollTop = y; }); um.style.marginTop = '14px'; box.append(um); }
    const fakten = el('dl', 'fakten');
    [['Bestwert', satzText(b.satz, u.koerper)], ['Seit dem Start', plusText(w[0].satz, w.at(-1).satz)]].forEach(([k, x]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', x)); fakten.append(d); });
    box.append(fakten,
      abschnitt('Woche für Woche', liste(w.map((p, i) => [satzText(p.satz, u.koerper), i ? plus(w[i - 1].satz, p.satz, u.koerper) : el('span', 'plus gleich', 'Start'), null, wochenText(p.w)]).reverse())),
      abschnitt('Kraft', el('p', '', `Gewicht und Wiederholungen zusammengerechnet: So viel würdest du geschätzt einmal schaffen${u.koerper ? ', mit Körpergewicht' : ''}.`), linie(v, (x) => `${zahl(x, 1)} kg`, `Kraft ${u.name}`, (p) => `${zahl(p.v, 1)} kg`)));
  }

  /* Leiste */
  const SEITEN = {
    home: ['Home', '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', zeigeHome],
    training: ['Training', '<path d="M7 6v12M17 6v12M4 9v6M20 9v6M7 12h10"/>', zeigeTraining],
    plan: ['Plan', '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>', zeigePlan],
    fortschritt: ['Fortschritt', '<path d="M4 4v16h16"/><path d="m8 15 4-4 3 2 5-6"/>', zeigeFortschritt],
  };
  function leiste() { document.querySelectorAll('#leiste button').forEach((b) => { if (b.dataset.b === stand.seite) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }
  const zeige = () => SEITEN[stand.seite][2]();
  function oeffne(s) {
    stand.seite = s; bearbeitet = null;
    if (s !== 'fortschritt') monat = null;
    speichern(); leiste();
    document.body.classList.toggle('fokus', s === 'training' && !!stand.laufend);
    zeige();
    buehne.firstChild?.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  }
  for (const [b, [name, icon]] of Object.entries(SEITEN)) {
    const k = knopf('', null, () => { if (b === 'fortschritt') { monat = null; stand.uebung = null; } oeffne(b); });
    k.dataset.b = b;
    k.append(zeichen(icon), name);
    $('leiste').append(k);
  }
  oeffne(SEITEN[stand.seite] ? stand.seite : 'home');
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
