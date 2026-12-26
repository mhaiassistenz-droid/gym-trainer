'use strict';
(async () => {
  // Das Gerüst der Seite steht hier und nicht in index.html. So passt es immer zu diesem Code.
  document.body.innerHTML = `
    <header class="kopf">
      <button id="links" class="glas" type="button" hidden></button>
      <h1 id="titel"></h1>
      <button id="rechts" class="glas" type="button" hidden></button>
    </header>
    <main id="buehne"></main>
    <button id="zubehoer" type="button" hidden></button>
    <nav class="leiste glas" id="leiste" aria-label="Bereiche"></nav>
    <div id="meldung" role="status" aria-live="polite"></div>
    <dialog id="blatt"></dialog>`;
  // Neue Version im Hintergrund geladen: einmal neu laden. Eingaben sind da schon gespeichert.
  navigator.serviceWorker?.addEventListener('message', (e) => { if (e.data === 'neu' && !document.querySelector('dialog[open]')) location.reload(); });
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
  const Z = {
    hoch: '<path d="M12 20V5M5.500 11 12 4.500 18.500 11"/>', tief: '<path d="M12 4V19M5.500 13 12 19.500 18.500 13"/>', zurueck: '<path d="m15 5-7 7 7 7"/>', vor: '<path d="m9 5 7 7-7 7"/>', runter: '<path d="m5 9 7 7 7-7"/>',
    minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>', haken: '<path d="m5 13 4.500 4.500L19 7"/>', zu: '<path d="M6 6l12 12M18 6 6 18"/>',
    teilen: '<path d="M12 15V3.500M8 7l4-4 4 4M8 10.500H6.500a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.500a2 2 0 0 0-2-2H16"/>', laden: '<path d="M12 3v11.500M8 11l4 4 4-4M8 8H6.500a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2H16"/>',
    ziel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r="0.500"/>',
  };
  // Gefüllte Zeichen
  const V = {
    haus: '<path d="M10.700 3.400 3.900 9.300A2.600 2.600 0 0 0 3 11.300V18.400A2.600 2.600 0 0 0 5.600 21H8.700A.8.800 0 0 0 9.500 20.200V16A1.500 1.500 0 0 1 11 14.500H13A1.500 1.500 0 0 1 14.500 16V20.200A.8.800 0 0 0 15.300 21H18.400A2.600 2.600 0 0 0 21 18.400V11.300A2.600 2.600 0 0 0 20.100 9.300L13.300 3.400A2 2 0 0 0 10.700 3.400Z"/>',
    hantel: '<rect x="1.500" y="9" width="2.800" height="6" rx="1.300"/><rect x="5" y="5.500" width="4" height="13" rx="1.700"/><rect x="8" y="10.700" width="8" height="2.600"/><rect x="15" y="5.500" width="4" height="13" rx="1.700"/><rect x="19.700" y="9" width="2.800" height="6" rx="1.300"/>',
    liste: '<circle cx="4.500" cy="6" r="1.900"/><circle cx="4.500" cy="12" r="1.900"/><circle cx="4.500" cy="18" r="1.900"/><rect x="8.500" y="4.700" width="13" height="2.600" rx="1.300"/><rect x="8.500" y="10.700" width="13" height="2.600" rx="1.300"/><rect x="8.500" y="16.700" width="13" height="2.600" rx="1.300"/>',
    balken: '<rect x="3" y="12.500" width="4.800" height="8.500" rx="1.600"/><rect x="9.600" y="8" width="4.800" height="13" rx="1.600"/><rect x="16.200" y="3" width="4.800" height="18" rx="1.600"/>',
    start: '<path d="M7 5.200V18.800A1.600 1.600 0 0 0 9.400 20.200L20.600 13.400A1.600 1.600 0 0 0 20.600 10.600L9.400 3.800A1.600 1.600 0 0 0 7 5.200Z"/>',
    blitz: '<path d="M13.900 2.300 4.900 13.100A.9.900 0 0 0 5.600 14.600H10.700L9.200 21.100A.7.700 0 0 0 10.400 21.700L19.300 10.900A.9.900 0 0 0 18.600 9.400H13.600L15.100 2.900A.7.700 0 0 0 13.900 2.300Z"/>',
    waage: '<path fill-rule="evenodd" d="M7 3H17A4 4 0 0 1 21 7V17A4 4 0 0 1 17 21H7A4 4 0 0 1 3 17V7A4 4 0 0 1 7 3ZM12 6.200C9.300 6.200 7.100 7.300 5.900 9L8.700 12.200A1.200 1.200 0 0 0 9.600 12.600H14.400A1.200 1.200 0 0 0 15.300 12.200L18.100 9C16.900 7.300 14.700 6.200 12 6.200Z"/><path d="M11.200 12.200 12.700 8.100A.6.600 0 0 1 13.800 8.500L12.800 12.600Z"/>',
  };
  const voll = (pfad) => zeichen(pfad, 'voll');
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
  const KEY = DEMO ? 'gym-trainer-demo-2' : 'gym-trainer-1';
  const leererStand = () => ({ v: 1, plan: null, trainings: [], laufend: null, ziele: {}, koerpergewicht: null, wiegen: [], wiegeZiele: {}, seite: 'home', modus: 'monat', uebung: null, planTag: null });
  let stand = leererStand();
  const roh = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
  if (roh) {
    try { stand = pruefeStand(JSON.parse(roh)); } catch { try { localStorage.setItem(KEY + '-defekt', roh); } catch { /* voll */ } }
  } else if (DEMO) {
    await new Promise((ok) => { const s = el('script'); s.src = 'demo.js'; s.onload = s.onerror = ok; document.head.append(s); });
    stand.trainings = window.DEMO?.(INHALT.tage) || [];
    stand.wiegen = window.DEMO_WIEGEN?.() || [];
    stand.wiegeZiele = Object.fromEntries([-3, -2, -1, 0].map((n) => [monatPlus(monatVon(Date.now()), n), { plus: 1 }]));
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
    if (s.wiegen) gut(Array.isArray(s.wiegen) && s.wiegen.every((w) => w && zahlen(w, 't', 'kg')));
    if (s.wiegeZiele) Object.values(s.wiegeZiele).forEach((z) => gut(z && zahlen(z, 'plus')));
    const n = { ...leererStand(), ...s, ziele: s.ziele || {}, wiegen: s.wiegen || [], wiegeZiele: s.wiegeZiele || {} };
    n.wiegen.sort((a, b) => a.t - b.t);
    if (!['monat', 'uebung'].includes(n.modus)) n.modus = 'monat';
    n.trainings.sort((a, b) => a.ende - b.ende);
    return n;
  }

  /* Plan */
  const plan = () => stand.plan || INHALT.tage;
  const planAendern = () => (stand.plan ||= structuredClone(INHALT.tage)); // erst ab der ersten Änderung zählt das Handy
  const tagMit = (id) => plan().find((t) => t.id === id);
  const umfang = (u) => `${u.saetze} × ${u.von === u.bis ? u.von : `${u.von}–${u.bis}`}`;
  // Der Wochentag steht im Namen, z. B. „Oberkörper (Montag)“. Dran ist der Tag, der im Kalender als Erstes kommt.
  // Heute schon gemacht: dann der nächste. Ohne Wochentage im Plan: einfach der Tag nach dem letzten Training.
  const WOCHENTAGE = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
  function alsNaechstes() {
    const heute_ = new Date().toDateString(), fertig = new Set(stand.trainings.filter((t) => new Date(t.ende).toDateString() === heute_).map((t) => t.tag));
    for (let n = 0; n <= 7; n++) {
      const name = WOCHENTAGE[new Date(tagePlus(Date.now(), n)).getDay()];
      const tag = plan().find((t) => t.name.toLowerCase().includes(name) && (n || !fertig.has(t.id)));
      if (tag) return { tag, wann: ['heute', 'morgen', 'übermorgen'][n] || `in ${n} Tagen` };
    }
    const i = plan().findIndex((t) => t.id === stand.trainings.at(-1)?.tag);
    return { tag: plan()[(i + 1) % plan().length], wann: '' };
  }
  const naechsterTag = () => alsNaechstes().tag;
  const mitWann = () => { const { tag, wann } = alsNaechstes(); return tag.name + (wann && `, ${wann}`); };

  /* Stärke messen: geschätztes Maximalgewicht für eine Wiederholung (Epley).
     So sind 60 kg × 8 und 65 kg × 5 vergleichbar. Bei Körperübungen zählt der Körper mit. */
  const gewicht = () => stand.wiegen.at(-1)?.kg ?? stand.koerpergewicht ?? INHALT.koerpergewicht;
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
    const v = verlauf(z.uebung), basis = (bester(bis(v, monatStart(m))) || v[0])?.v || 0; // Stand am Monatsanfang
    const soll = kraft(z, z.koerper), ist = jetzt ? kraft(jetzt, z.koerper) : 0;
    const anteil = geschafft ? 1 : Math.min(0.95, Math.max(0, soll > basis ? (ist - basis) / (soll - basis) : ist / soll));
    return { z, geschafft, jetzt, anteil, trainings: imMonat(m).length };
  }

  /* Kleine Helfer für die Anzeige */
  let meldeUhr;
  function melde(text, bild = Z.haken) {
    const m = $('meldung');
    m.replaceChildren(zeichen(bild), text);
    m.classList.toggle('lang', text.length > 28);
    m.classList.add('da');
    clearTimeout(meldeUhr);
    meldeUhr = setTimeout(() => m.classList.remove('da'), text.length > 28 ? 3200 : 1700);
  }
  // Knöpfe im Kopf: [Beschriftung, Zeichen oder null für Text, Aktion]
  function kopf(titel, links, rechts) {
    $('titel').textContent = titel;
    for (const [id, k] of [['links', links], ['rechts', rechts]]) {
      const b = $(id);
      b.hidden = !k;
      if (!k) continue;
      b.replaceChildren(k[1] ? zeichen(k[1]) : k[0]);
      b.classList.toggle('breit', !k[1]);
      if (k[1]) b.setAttribute('aria-label', k[0]); else b.removeAttribute('aria-label');
      b.onclick = k[2];
    }
    document.body.classList.toggle('mit-knopf', !!links || !!rechts);
  }
  // Seite mit großem Titel. Beim Scrollen wandert er klein in den Kopf.
  let ort = '';
  function zeigeSeite(schluessel, titel, klein, ...inhalt) {
    const alt = ort === schluessel ? buehne.querySelector('.rolle')?.scrollTop || 0 : 0;
    const box = el('section', 'rolle'), g = el('div', 'gross'), h = el('h2', '', titel);
    if (klein) g.append(el('small', '', klein));
    g.append(h);
    box.append(g, ...inhalt.filter(Boolean));
    buehne.replaceChildren(box);
    box.scrollTop = alt;
    ort = schluessel;
    // Safari und Chrome rechnen beim IntersectionObserver mit Innenabstand verschieden, deshalb von Hand.
    const pruefe = () => document.body.classList.toggle('gescrollt', box.scrollTop > h.offsetTop + h.offsetHeight - document.querySelector('.kopf').offsetHeight + 24);
    box.addEventListener('scroll', pruefe, { passive: true });
    pruefe();
    return box;
  }
  function umschalter(namen, aktiv, aktion) {
    const um = el('div', 'umschalter'), ids = Object.keys(namen);
    um.style.setProperty('--n', ids.length);
    um.style.setProperty('--i', ids.indexOf(aktiv));
    ids.forEach((id) => { const b = knopf('', namen[id], () => { if (id !== aktiv) aktion(id); }); b.setAttribute('aria-pressed', id === aktiv); um.append(b); });
    return um;
  }
  const platte = (...n) => { const p = el('section', 'platte'); p.append(...n.filter(Boolean)); return p; };
  const gruppe = (...n) => { const p = el('div', 'gruppe'); p.append(...n.filter(Boolean)); return p; };
  function abschnitt(titel, neben, ...inhalt) {
    const a = el('section', 'abschnitt'), k = el('header');
    k.append(el('h2', '', titel));
    if (neben) k.append(neben);
    a.append(k, ...inhalt.filter(Boolean));
    return a;
  }
  const marke = (bild, text, rechts) => { const m = el('div', 'marke'); m.append(bild, el('span', '', text)); if (rechts) m.append(rechts); return m; };
  // Große Zahl, Einheit klein und grau
  function zahlText(teile, klasse = '') {
    const z = el('strong', 'zahl ' + klasse);
    teile.forEach(([t, einheit]) => { z.append(t); if (einheit) z.append(el('small', '', ` ${einheit}`)); });
    z.style.display = 'block';
    return z;
  }
  const satzZahl = (s, koerper, klasse) => zahlText(koerper && !s.kg ? [['Körper'], [` × ${s.wdh}`]] : [[`${koerper ? '+' : ''}${zahl(s.kg)}`, 'kg'], [` × ${s.wdh}`]], klasse);
  // Zeile: Name, Wert, Aktion, kleiner Text unter dem Namen, Bild neben dem Wert
  function liste(zeilen) {
    const u = el('ul', 'gruppe');
    zeilen.forEach(([name, wert, aktion, klein, bild]) => {
      const li = el('li'), z = aktion ? knopf('reihe', null, aktion) : el('div', 'reihe'), b = el('b', '', name);
      if (klein) b.append(el('small', '', klein));
      z.append(b);
      const w = wert && (wert instanceof Node ? wert : el('span', 'wert-rechts', wert));
      if (bild) { const g = el('span', 'seitlich'); g.append(bild, w); z.append(g); } else if (w) z.append(w);
      if (aktion) z.append(zeichen(Z.vor, 'pfeil'));
      li.append(z); u.append(li);
    });
    return u;
  }
  function tunZeile(bild, text, aktion) {
    const z = knopf('reihe tun', null, aktion);
    z.append(bild, el('b', '', text));
    return z;
  }
  const schliessen = () => blatt.close();
  blatt.addEventListener('click', (e) => { if (e.target === blatt) schliessen(); });
  blatt.addEventListener('close', () => { if (!blatt.open) blatt.replaceChildren(); });
  function oeffneBlatt(titel, ...inhalt) {
    const f = el('form', 'form'), k = el('header'), x = knopf('', null, schliessen);
    f.noValidate = true;
    f.onsubmit = (e) => e.preventDefault();
    x.append(zeichen(Z.zu));
    x.setAttribute('aria-label', 'Schließen');
    k.append(x, el('h2', '', titel));
    f.append(k, ...inhalt.filter(Boolean));
    blatt.className = '';
    blatt.replaceChildren(f);
    if (!blatt.open) blatt.showModal();
    blatt.scrollTop = 0;
    // Am Griff nach unten ziehen schließt das Blatt.
    let y0 = null, dy = 0;
    k.onpointerdown = (e) => { if (e.target.closest('button') || blatt.className) return; y0 = e.clientY; dy = 0; k.setPointerCapture(e.pointerId); };
    k.onpointermove = (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); blatt.style.transform = `translateY(${dy}px)`; };
    k.onpointerup = k.onpointercancel = () => {
      if (y0 === null) return;
      y0 = null;
      const weg = dy > 90, a = blatt.animate([{ transform: `translateY(${dy}px)` }, { transform: weg ? 'translateY(110%)' : 'none' }], { duration: 260, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      blatt.style.transform = '';
      if (weg) a.onfinish = schliessen;
    };
    return f;
  }
  function frage(titel, text, ja, aktion) {
    oeffneBlatt(titel, text && el('p', 'leise', text), paar(knopf('neben', 'Abbrechen', schliessen), knopf('neben rot', ja, () => { schliessen(); aktion(); })));
    blatt.className = 'alarm';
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

  /* Home: drei Ringe. Außen die Trainings im Monat, dann das Kraftziel, innen das Gewichtsziel, in der Mitte das Level. */
  function ringe() {
    const level = stand.trainings.length, m = monatVon(Date.now()), da = imMonat(m).length, z = zielStand(m), g = wiegeStand(m);
    const n = stand.ziele[m]?.trainings ?? INHALT.trainingsProMonat;
    const ring = (r, anteil, farbe, warten) => {
      const u = 2 * Math.PI * r, a = Math.min(1, anteil);
      return `<circle class="bahn" cx="130" cy="130" r="${r}" stroke="${farbe}"/>` + (a > 0 ? `<circle class="voran" cx="130" cy="130" r="${r}" stroke="${farbe}" stroke-dasharray="${u}" stroke-dashoffset="${u * (1 - a)}" style="--u:${u};--w:${warten}ms"/>` : '');
    };
    const h = el('div');
    h.innerHTML = `<svg class="ringe" viewBox="0 0 260 260" role="img" aria-label="Level ${level}. ${da} von ${n} Trainings in diesem Monat${z ? `, Kraftziel zu ${Math.round(z.anteil * 100)} Prozent erreicht` : ''}${g?.plus ? `, ${zielName(g.plus)} zu ${Math.round(g.anteil * 100)} Prozent erreicht` : ''}">
      ${Array.from({ length: 18 }, (_, i) => `<g transform="translate(130 130)"><path class="funken" style="--i:${i};--g:${i * 20}deg" d="M0-140v-${i % 2 ? 8 : 15}"/></g>`).join('')}
      ${ring(118, da / n, 'var(--akzent)', 0)}${ring(95, z?.anteil || 0, 'var(--akzent-2)', 120)}${ring(72, g?.anteil || 0, 'var(--akzent-3)', 240)}
      <g class="mitte"><text class="klein" x="130" y="110">Level</text><text x="130" y="160"${level > 99 ? ' style="font-size:44px"' : ''}>${level}</text></g></svg>`;
    return h.firstChild;
  }
  function ringWerte(m) {
    const z = zielStand(m), box = el('div', 'zwei'), n = stand.ziele[m]?.trainings ?? INHALT.trainingsProMonat;
    const wert = (farbe, name, zahl_, klein, aktion) => {
      const b = knopf('', null, aktion), k = el('div', 'name');
      k.append(el('i', farbe), el('span', '', name));
      b.append(k, zahl_, el('p', '', klein));
      return b;
    };
    const zumMonat = () => { stand.modus = 'monat'; stand.uebung = null; oeffne('fortschritt'); }, zumGewicht = () => oeffne('gewicht');
    const g = wiegeStand(m), n1 = monatPlus(m, 1), offen = (geplant, klein) => (geplant ? [zahlText([['Geplant']]), `ab ${monatName(n1, { month: 'long' })}`] : [zahlText([['Setzen']], 'setzen'), klein]);
    box.classList.add('drei');
    box.append(wert('', 'Trainings', zahlText([[String(imMonat(m).length), `/ ${n}`]]), monatName(m, { month: 'long' }), zumMonat),
      z ? wert('zwo', 'Kraft', zahlText([[String(Math.round(z.anteil * 100)), '%']]), satzText(z.z, z.z.koerper), zumMonat)
        : wert('zwo', 'Kraft', ...offen(stand.ziele[n1], 'Monatsziel'), () => (stand.ziele[n1] ? zumMonat() : zielBlatt(zielMonat(stand.ziele)))),
      g?.plus ? wert('drei', 'Gewicht', zahlText([[mitZeichen(g.diff, 'kg').split(' ')[0], 'kg']]), `Ziel ${mitZeichen(g.plus, 'kg')}`, zumGewicht)
        : wert('drei', 'Gewicht', ...offen(stand.wiegeZiele[n1], 'Monatsziel'), zumGewicht));
    return box;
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
  // Was im letzten Training mehr war als beim Mal davor.
  function zuletztGesteigert() {
    return (stand.trainings.at(-1)?.uebungen || []).flatMap((u) => {
      const [a, b] = verlauf(u.id).slice(-2);
      return b && gesteigert(a.satz, b.satz, u.koerper) ? [[u.name, plus(a.satz, b.satz, u.koerper), () => zurUebung(u.id), satzText(b.satz, u.koerper)]] : [];
    });
  }
  // iPhone: Safari und die App auf dem Home-Bildschirm haben getrennte Speicher.
  const imBrowser = () => navigator.standalone === false && navigator.maxTouchPoints > 1;
  function installBlatt() {
    const l = el('ol');
    ['In Safari auf Teilen tippen', '„Zum Home-Bildschirm“ wählen', 'App ab dann nur noch über das neue Symbol öffnen'].forEach((t) => l.append(el('li', '', t)));
    oeffneBlatt('Auf den Home-Bildschirm', l, el('p', 'leise', 'Mach das vor deinem ersten Eintrag. Safari und die App auf dem Home-Bildschirm speichern getrennt.'), knopf('haupt', 'Verstanden', schliessen));
  }
  function zeigeHome() {
    kopf('Home');
    const m = monatVon(Date.now()), karte = platte(ringe(), ringWerte(m)), mehr = zuletztGesteigert();
    karte.classList.add('ringkarte');
    let install = null;
    if (!DEMO && imBrowser()) { install = gruppe(tunZeile(zeichen(Z.teilen), 'App auf den Home-Bildschirm legen', installBlatt)); install.style.marginBottom = '12px'; }
    zeigeSeite('home', datum(Date.now(), { weekday: 'long' }), datum(Date.now(), { day: 'numeric', month: 'long' }), install, karte, platte(wochenLeiste()),
      mehr.length && abschnitt('Zuletzt gesteigert', null, liste(mehr.slice(0, 4))),
      DEMO && el('p', 'fussnote', 'Vorschau mit erfundenen Daten'));
  }
  // Knopf über der Leiste: Training starten oder zurück ins laufende Training.
  function zubehoer() {
    const wiegen = stand.seite === 'gewicht', z = $('zubehoer'), l = wiegen ? null : stand.laufend, da = wiegen || (l ? stand.seite !== 'training' : stand.seite === 'home');
    z.hidden = !da;
    document.body.classList.toggle('mit-zubehoer', da);
    if (!da) return;
    if (wiegen) {
      const t = el('span'), r = el('span', 'rundknopf'), w = stand.wiegen.at(-1);
      t.append(el('b', '', 'Gewicht eintragen'), el('small', '', w ? `Zuletzt ${kgText(w.kg)}, ${vorTagen(w.t)}` : 'Noch kein Eintrag'));
      r.append(zeichen(Z.plus));
      z.replaceChildren(t, r);
      z.onclick = () => wiegeBlatt();
      return;
    }
    const t = el('span'), r = el('span', 'rundknopf'), tag = l ? tagMit(l.tag) : naechsterTag();
    t.append(el('b', '', l ? 'Weiter trainieren' : 'Training starten'), el('small', '', l && tag ? `${l.name}, ${tag.uebungen.filter(fertigMit).length} von ${tag.uebungen.length}` : l ? l.name : mitWann()));
    r.append(voll(V.start));
    z.replaceChildren(t, r);
    z.onclick = () => (stand.laufend ? oeffne('training') : starte(naechsterTag().id));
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
      const { tag: dran, wann } = alsNaechstes(), rest = plan().filter((t) => t !== dran);
      const tagKarte = (t) => {
        const zuletzt = stand.trainings.filter((x) => x.tag === t.id).at(-1), k = knopf('platte tagkarte' + (t === dran ? ' dran' : ''), null, () => starte(t.id)), r = el('span', 'rundknopf');
        r.append(voll(V.start));
        if (t === dran) k.append(el('em', '', `Als Nächstes${wann && `, ${wann}`}`));
        k.append(el('h2', '', t.name), r, el('p', '', `${t.uebungen.length} ${t.uebungen.length === 1 ? 'Übung' : 'Übungen'}${zuletzt ? `, zuletzt ${datum(zuletzt.ende)}` : ''}`));
        if (t.uebungen.length) k.append(el('p', 'vorschau', t.uebungen.map((u) => u.name).join(', ')));
        return k;
      };
      zeigeSeite('training', 'Training', null, tagKarte(dran), ...rest.map(tagKarte));
      return;
    }
    const tag = tagMit(l.tag);
    ort = '';
    document.body.classList.remove('gescrollt');
    kopf(l.name, ['Training verkleinern', Z.runter, () => oeffne('home')], ['Beenden', null, beenden]);
    const box = el('section', 'lauf'), fuss = el('div', 'fuss');
    const pause = el('span'); pause.id = 'pause';
    const seitlich = (name, bild, r) => { const b = knopf('glas', null, () => geh(r)); b.append(zeichen(bild)); b.setAttribute('aria-label', name); return b; };
    fuss.append(seitlich('Vorige Übung', Z.zurueck, -1), pause, seitlich('Übung weiter', Z.vor, 1));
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

    const karte = el('article', 'karte'), oben = el('div', 'oben'), reihe = el('div', 'gruppe'), dran = bearbeitet ?? h.length;
    oben.append(el('p', '', `Übung ${l.pos + 1} von ${uebungen.length}, Ziel ${umfang(u)}`), el('h2', '', u.name));
    for (let i = 0; i < n; i++) {
      const c = h[i] ? knopf('reihe satz fertig', null, () => { bearbeitet = i; zeigeKarte(); }) : el('div', `reihe satz ${i === dran ? '' : 'offen'}`), k = el('span', 'kreis'), b = el('b', '', `Satz ${i + 1}`);
      if (i === dran) c.classList.add('dran');
      if (h[i]) k.append(zeichen(Z.haken)); else k.textContent = i + 1;
      if (alt?.saetze[i]) b.append(el('small', '', `Letztes Mal ${satzText(alt.saetze[i], u.koerper)}`));
      c.append(k, b, el('span', 'wert-rechts', h[i] ? satzText(h[i], u.koerper) : i === dran ? 'Jetzt' : 'Offen'));
      if (h[i]) c.setAttribute('aria-label', `Satz ${i + 1} ändern: ${satzText(h[i], u.koerper)}`);
      reihe.append(c);
    }
    karte.append(oben, reihe);

    const e = el('div', 'eingabe');
    if (fertig) {
      const best = besterSatz(h, u.koerper), g = el('div', 'geschafft'), k = el('span', 'kreis');
      k.append(zeichen(Z.haken));
      g.append(k, satzZahl(best, u.koerper, 'riesig'));
      if (alt) g.append(alt.satz.kg === best.kg && alt.satz.wdh === best.wdh ? el('span', 'plus gleich', 'Wie letztes Mal') : plus(alt.satz, best, u.koerper, ' zum letzten Mal'));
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
      }
      const kg = steller(u.koerper ? 'kg extra' : 'kg', d, 'kg', u.schritt || 1, altSatz), wdh = steller('Wdh.', d, 'wdh', 1, altSatz);
      e.append(gruppe(kg, wdh), knopf('haupt', bearbeitet === null ? `Satz ${dran + 1} eintragen` : `Satz ${dran + 1} ändern`, () => eintragen(u, d, kg, wdh)));
      if (bearbeitet !== null) {
        const nb = el('div', 'nebenbei');
        nb.append(knopf('still rot', 'Satz löschen', () => { h.splice(bearbeitet, 1); if (!h.length) delete l.saetze[u.id]; fertigGeaendert(); }), knopf('still', 'Abbrechen', fertigGeaendert));
        e.append(nb);
      }
    }
    karte.append(e);
    const stapel = buehne.querySelector('.stapel'), vorige = stapel.querySelector('.karte:not(.weg)');
    const rolle = !richtung && vorige ? vorige.scrollTop : 0;
    if (vorige) {
      if (richtung) {
        vorige.classList.add('weg'); vorige.inert = true; vorige.style.zIndex = 2;
        vorige.animate([{ transform: vorige.style.transform || 'none' }, { transform: `translateX(${-richtung * 100}%)` }], { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' }).onfinish = () => vorige.remove();
      } else vorige.remove();
    }
    stapel.prepend(karte);
    if (richtung) karte.animate([{ transform: `translateX(${richtung * 100}%)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
    karte.scrollTop = rolle;
    wischen(karte);
    speichern();
  }
  function fertigGeaendert() { bearbeitet = null; stand.laufend.entwurf = null; zeigeKarte(); }
  function steller(einheit, d, was, schritt, alt) {
    const s = el('div', 'wert'), l = el('label'), i = el('input'), diff = el('span', 'diff'), mitte = el('div'), k = [];
    i.type = 'text'; i.inputMode = was === 'kg' ? 'decimal' : 'numeric'; i.autocomplete = 'off'; i.enterKeyHint = 'done';
    i.setAttribute('aria-label', was === 'kg' ? 'Gewicht in kg' : 'Wiederholungen');
    const vergleiche = () => {
      i.style.width = `${Math.max(1, i.value.replace(',', '').length) + (i.value.includes(',') ? 0.5 : 0) + 0.2}ch`;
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
      const dreh = () => {
        setze(d[was] + r * schritt); zeige_();
        i.animate([{ transform: `translateY(${r * 14}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      };
      const halt = () => { clearTimeout(uhr); uhr = null; };
      const b = knopf('', null, () => { if (!gelaufen) dreh(); gelaufen = false; });
      const weiter = () => { if (!b.isConnected) return; gelaufen = true; dreh(); uhr = setTimeout(weiter, 90); };
      b.append(zeichen(bild));
      b.setAttribute('aria-label', `${einheit} ${name}`);
      b.addEventListener('pointerdown', () => { halt(); gelaufen = false; uhr = setTimeout(weiter, 450); });
      ['pointerup', 'pointercancel', 'pointerleave', 'contextmenu'].forEach((n) => b.addEventListener(n, (e) => { if (n === 'contextmenu') e.preventDefault(); else halt(); }));
      k.push(b);
    }
    zeige_();
    l.append(i, einheit);
    mitte.append(l, diff);
    s.append(k[0], mitte, k[1]);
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
    if (frueher.length && v > max + 1e-9) melde('Neuer Bestwert', Z.hoch);
    else if (alt && gesteigert(alt, satz, u.koerper)) melde('Mehr als letztes Mal', Z.hoch);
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
    const verwerfen = knopf('still rot', 'Training verwerfen', () => frage('Wirklich verwerfen?', 'Die Sätze von heute gehen verloren.', 'Verwerfen', () => { stand.laufend = null; bearbeitet = null; oeffne('home'); }));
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
    $('meldung').classList.remove('da');
    kopf('');
    document.body.classList.remove('gescrollt', 'mit-zubehoer');
    $('zubehoer').hidden = true;
    leiste();
    ort = '';
    const saetze = uebungen.flatMap((u) => u.saetze), box = el('section', 'ergebnis neu'), mitte = el('div', 'mittig'), raster = el('dl', 'raster');
    const bewegt = saetze.reduce((s, x) => s + x.kg * x.wdh, 0), minuten = Math.max(1, Math.round((Date.now() - l.start) / 60000));
    mitte.append(ringe(), el('h2', '', `Level ${stand.trainings.length} erreicht`));
    if (!zielVorher && zielStand(m)?.geschafft) mitte.append(el('span', 'plus', 'Monatsziel geschafft'));
    [['Dauer', String(minuten), 'Min.'], ['Sätze', String(saetze.length)], ['Bewegt', zahl(bewegt, 0), 'kg'], ['Bestwerte', String(rekorde)]].forEach(([k, v, e]) => { const d = el('div'), dd = el('dd'); dd.append(zahlText([[v, e]])); d.append(el('dt', '', k), dd); raster.append(d); });
    box.append(mitte, platte(raster));
    if (staerker.length) box.append(abschnitt(`${staerker.length} ${staerker.length === 1 ? 'Übung' : 'Übungen'} gesteigert`, null, liste(staerker)));
    else if (erstes) box.append(el('p', 'fussnote', 'Ab dem nächsten Mal siehst du hier, was du gesteigert hast.'));
    box.append(el('p', 'fussnote', `Als Nächstes: ${mitWann()}`), knopf('haupt', 'Fertig', () => oeffne('home')));
    buehne.replaceChildren(box);
    document.body.classList.add('fokus');
  }

  /* Plan */
  function zeigePlan() {
    kopf('Plan', null, ['Tag hinzufügen', Z.plus, () => tagBlatt(null)]);
    const tage = plan().map((t) => {
      const l = liste(t.uebungen.map((u, i) => [u.name, umfang(u), () => uebungBlatt(t.id, i)])), li = el('li'), aendern = knopf('link', 'Bearbeiten', () => tagBlatt(t.id));
      li.append(tunZeile(zeichen(Z.plus), 'Übung hinzufügen', () => uebungBlatt(t.id, null)));
      l.append(li);
      aendern.setAttribute('aria-label', `${t.name} bearbeiten`);
      return abschnitt(t.name, aendern, l);
    });
    const datei = el('input'); datei.type = 'file'; datei.accept = '.json,application/json'; datei.hidden = true; datei.id = 'datei';
    datei.onchange = () => { if (datei.files[0]) einlesen(datei.files[0]); datei.value = ''; };
    tage[0].style.marginTop = '4px';
    zeigeSeite('plan', 'Plan', null, ...tage,
      abschnitt('Sicherung', null, gruppe(tunZeile(zeichen(Z.teilen), 'Exportieren', exportieren), tunZeile(zeichen(Z.laden), 'Einlesen', () => datei.click())), el('p', 'fussnote', 'Deine Daten liegen nur auf diesem Handy. Sichere sie ab und zu als Datei.'), datei));
  }
  function verschiebe(l, i, r) { [l[i], l[i + r]] = [l[i + r], l[i]]; }
  function tagBlatt(id) {
    const i = plan().findIndex((t) => t.id === id), tag = plan()[i];
    const name = feld('Name', tag?.name || ''), fehler = el('p', 'fehler');
    const rum = (r) => { const b = knopf('neben', r < 0 ? 'Weiter vor' : 'Weiter zurück', () => { verschiebe(planAendern(), i, r); speichern(); zeigePlan(); schliessen(); }); b.disabled = !plan()[i + r]; return b; };
    oeffneBlatt(tag ? 'Tag ändern' : 'Neuer Tag', gruppe(name.l), el('p', 'leise', 'Steht ein Wochentag im Namen, schlägt dir die App das Training passend zum Kalender vor.'), fehler, knopf('haupt', 'Speichern', () => {
      const n = name.i.value.trim();
      if (!n) { fehler.textContent = 'Der Tag braucht einen Namen.'; return; }
      const p = planAendern();
      if (tag) { p[i].name = n; if (stand.laufend?.tag === id) stand.laufend.name = n; } else { const t = { id: neueId(), name: n, uebungen: [] }; p.push(t); stand.planTag = t.id; }
      speichern(); zeigePlan(); schliessen();
    }), tag && paar(rum(-1), rum(1)), tag && plan().length > 1 && knopf('still rot', 'Tag löschen', () => {
      if (stand.laufend?.tag === id) { fehler.textContent = 'Dieses Training läuft gerade. Erst beenden, dann löschen.'; return; }
      frage(`${tag.name} löschen?`, 'Dein Verlauf bleibt erhalten.', 'Löschen', () => { planAendern().splice(i, 1); stand.planTag = null; speichern(); zeigePlan(); });
    }));
  }
  function uebungBlatt(tagId, i) {
    const liste_ = tagMit(tagId).uebungen, u = i === null ? null : liste_[i];
    const name = feld('Name', u?.name || ''), fehler = el('p', 'fehler');
    const s = feld('Sätze', u?.saetze ?? 2, 'numeric'), schritt = feld('Schritt in kg', u?.schritt ?? 2.5, 'decimal');
    const von = feld('Wdh. von', u?.von ?? 6, 'numeric'), bisF = feld('Wdh. bis', u?.bis ?? 8, 'numeric');
    const haken = el('label', 'feld haken'), k = el('input'); k.type = 'checkbox'; k.checked = !!u?.koerper; haken.append(el('span', '', 'Mit dem eigenen Körper'), k);
    if (!u) {
      const dl = el('datalist'); dl.id = 'bekannte';
      dl.append(...[...alleUebungen().values()].map((x) => { const o = el('option'); o.value = x.name; return o; }));
      name.i.setAttribute('list', 'bekannte'); name.l.append(dl);
    }
    const rum = (r) => { const b = knopf('neben', r < 0 ? 'Nach oben' : 'Nach unten', () => { const l = stand.laufend; planAendern(); const ue = tagMit(tagId).uebungen; const hier = l?.tag === tagId ? ue[l.pos] : null; verschiebe(ue, i, r); if (hier) l.pos = ue.indexOf(hier); speichern(); zeigePlan(); schliessen(); }); b.disabled = !liste_[i + r]; return b; };
    oeffneBlatt(u ? 'Übung ändern' : 'Neue Übung', gruppe(name.l), u && el('p', 'leise', 'Willst du eine andere Übung machen? Dann lösche diese und lege eine neue an, sonst vermischt sich der Verlauf.'),
      gruppe(s.l, von.l, bisF.l), gruppe(schritt.l, haken), fehler, knopf('haupt', 'Speichern', () => {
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
      }), u && paar(rum(-1), rum(1)), u && knopf('still rot', 'Übung löschen', () => frage(`${u.name} löschen?`, 'Sie verschwindet aus diesem Tag. Dein Verlauf bleibt erhalten.', 'Löschen', () => {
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
  const breite = () => Math.min(520, innerWidth) - 32 - 36; // Seitenrand und Rand der Karte
  function linie(punkte, format, beschreibung, text, ziel) {
    if (!punkte.length) return el('p', 'leise', 'Nach deinem ersten Training siehst du hier etwas.');
    const box = el('div', 'graph'), W = breite(), H = 176, o = 14, u = 26;
    const werte = punkte.map((p) => p.v), mitZiel = ziel ? [...werte, ziel] : werte, st = schritte(Math.min(...mitZiel), Math.max(...mitZiel));
    const re = Math.max(...st.map((s) => format(s).length)) * 7.4 + 14;
    const t0 = punkte[0].t, t1 = punkte.at(-1).t, unten = H - u;
    const x = (t) => (t1 === t0 ? (W - re) / 2 : 2 + ((t - t0) / (t1 - t0)) * (W - re - 6));
    const y = (v) => unten - ((v - st[0]) / (st.at(-1) - st[0])) * (unten - o);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': `${beschreibung}: von ${format(werte[0])} auf ${format(werte.at(-1))}` });
    const verlauf_ = svg('linearGradient', { id: 'flaeche', x1: 0, y1: 0, x2: 0, y2: 1 });
    verlauf_.append(svg('stop', { offset: 0, 'stop-color': 'var(--akzent)', 'stop-opacity': 0.26 }), svg('stop', { offset: 1, 'stop-color': 'var(--akzent)', 'stop-opacity': 0 }));
    s.append(verlauf_);
    st.forEach((v) => s.append(svg('line', { class: 'gitter', x1: 0, x2: W - re + 6, y1: y(v), y2: y(v) }), svg('text', { x: W, y: y(v) + 4.5, 'text-anchor': 'end' }, format(v))));
    if (ziel) s.append(svg('line', { class: 'ziellinie', x1: 0, x2: W - re + 6, y1: y(ziel), y2: y(ziel) }), svg('text', { class: 'zieltext', x: 0, y: y(ziel) < o + 16 ? y(ziel) + 17 : y(ziel) - 7 }, `Ziel ${format(ziel)}`));
    if (t1 === t0) s.append(svg('text', { x: x(t0), y: H - 4, 'text-anchor': 'middle' }, datum(t0)));
    else s.append(svg('text', { x: 0, y: H - 4 }, datum(t0)), svg('text', { x: W - re + 6, y: H - 4, 'text-anchor': 'end' }, datum(t1)));
    const weg = punkte.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join('');
    const zeiger = svg('line', { class: 'zeiger', y1: o, y2: unten }), punkt = svg('circle', { class: 'punkt', r: 6.5 });
    if (t1 !== t0) s.append(svg('path', { d: `${weg}L${x(t1).toFixed(1)} ${unten}L${x(t0).toFixed(1)} ${unten}Z`, fill: 'url(#flaeche)' }));
    s.append(zeiger, svg('path', { class: 'weg', d: weg }), punkt);
    const lesen = el('p', 'ablesen');
    const auf = (p, aktiv) => { punkt.setAttribute('cx', x(p.t)); punkt.setAttribute('cy', y(p.v)); zeiger.setAttribute('x1', x(p.t)); zeiger.setAttribute('x2', x(p.t)); zeiger.style.opacity = aktiv ? 1 : 0; lesen.textContent = `${datum(p.t, { day: 'numeric', month: 'long' })}: ${text(p)}`; };
    auf(punkte.at(-1));
    const suche = (e) => { const f = s.getBoundingClientRect(), px = ((e.clientX - f.left) / f.width) * W; auf(punkte.reduce((a, b) => (Math.abs(x(b.t) - px) < Math.abs(x(a.t) - px) ? b : a)), true); };
    s.addEventListener('pointerdown', suche); s.addEventListener('pointermove', suche);
    s.addEventListener('pointerleave', () => auf(punkte.at(-1)));
    box.append(lesen, s);
    if (punkte.length === 1) box.append(el('p', 'ablesen', 'Ab dem zweiten Mal entsteht hier deine Linie.'));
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
    const b = Math.min(26, sp * 0.64), r = Math.min(7, b / 2), eng = n > 10, jede = Math.ceil(46 / sp);
    const teile = da.map((p, i) => {
      const mx = x(p), h = yw(p.satz.wdh), t = [
        svg('circle', { class: 'punkt', cx: mx, cy: yk(p.satz.kg), r: 6 }),
        svg('text', { class: 'stark', x: mx, y: yk(p.satz.kg) - 13, 'text-anchor': 'middle' }, zahl(p.satz.kg)),
        svg('path', { class: 'saeule', d: `M${mx - b / 2} 260V${260 - h + r}q0-${r} ${r}-${r}h${b - 2 * r}q${r} 0 ${r} ${r}V260z` }),
        svg('text', { class: 'stark', x: mx, y: 260 - h - 7, 'text-anchor': 'middle' }, p.satz.wdh)];
      s.append(...t);
      return { p, t, neu: !i || p.satz.kg !== da[i - 1].satz.kg };
    });
    for (let i = 0; i < n; i++) if ((n - 1 - i) % jede === 0) { const d = new Date(tagePlus(start, i * 7)); s.append(svg('text', { x: i === n - 1 ? Math.min(W, sp * (i + 0.5) + 17) : sp * (i + 0.5), y: H - 10, 'text-anchor': i === n - 1 ? 'end' : eng && sp * (i + 0.5) < 18 ? 'start' : 'middle' }, `${d.getDate()}.${d.getMonth() + 1}.`)); }
    let jetzt;
    const auf = (p) => {
      if (p === jetzt) return;
      jetzt = p;
      band.setAttribute('x', Math.min(W - Math.max(sp, 30), Math.max(0, x(p) - Math.max(sp, 30) / 2)));
      teile.forEach(({ p: q, t, neu }) => {
        const hier = q === p;
        t[0].style.display = hier || !eng ? '' : 'none';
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
    const s = svg('svg', { class: 'funke', viewBox: '0 0 64 30', 'aria-hidden': 'true' });
    const x = (i) => (v.length < 2 ? 58 : 2 + (i / (v.length - 1)) * 56), y = (k) => (max === min ? 15 : 26 - ((k - min) / (max - min)) * 22);
    s.append(svg('path', { d: v.map((k, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(k).toFixed(1)}`).join(''), fill: 'none', stroke: 'var(--akzent)', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), svg('circle', { cx: x(v.length - 1), cy: y(v.at(-1)), r: 4, fill: 'var(--akzent)' }));
    return s;
  }

  /* Fortschritt */
  let monat = null, graphAlles = false;
  const zurUebung = (id) => { stand.uebung = id; stand.modus = 'uebung'; graphAlles = false; oeffne('fortschritt', 1); };
  function zeigeFortschritt() {
    const u = stand.modus === 'uebung' && stand.uebung ? alleUebungen().get(stand.uebung) : null;
    if (u) {
      kopf(u.name, ['Alle Übungen', Z.zurueck, () => { stand.uebung = null; oeffne('fortschritt', -1); }]);
      zeigeSeite('uebung' + u.id, u.name, null, ...uebungSeite(u));
      return;
    }
    kopf('Fortschritt');
    zeigeSeite('fortschritt' + stand.modus, 'Fortschritt', null,
      umschalter({ monat: 'Monat', uebung: 'Übungen' }, stand.modus, (m) => { stand.modus = m; stand.uebung = null; monat = null; speichern(); zeigeFortschritt(); }),
      ...(stand.modus === 'uebung' ? uebungListe() : monatSeite()));
  }
  function monatSeite() {
    const jetzt = monatVon(Date.now()), m = monat || jetzt, mName = monatName(m, { month: 'long' });
    const erster = stand.trainings[0] ? monatVon(stand.trainings[0].ende) : jetzt, anfang = stand.wiegen[0] && monatVon(stand.wiegen[0].t) < erster ? monatVon(stand.wiegen[0].t) : erster;
    const nav = el('div', 'monat'), geheM = (n) => { monat = monatPlus(m, n); zeigeFortschritt(); };
    const zur = knopf('', null, () => geheM(-1)), vor = knopf('', null, () => geheM(1));
    zur.append(zeichen(Z.zurueck)); vor.append(zeichen(Z.vor));
    zur.setAttribute('aria-label', 'Voriger Monat'); vor.setAttribute('aria-label', 'Nächster Monat');
    zur.disabled = m <= anfang; vor.disabled = m >= jetzt;
    nav.append(el('h2', '', monatName(m)), zur, vor);
    const hier = imMonat(m), vergleich = monatsVergleich(m), rekorde = vergleich.filter((v) => v.bestwert).length;
    const g = bis(gesamtstaerke(), monatStart(monatPlus(m, 1))), z = zielStand(m);
    const setzen = (name, fuer = m) => knopf(z ? 'link' : 'neben', name, () => zielBlatt(fuer));
    const teile = [nav];
    if (stand.trainings.length) {
      const [wert, einheit] = prozent(monatsPlus(m)).split(' ');
      teile.push(platte(marke(voll(V.blitz), 'Kraft'), zahlText([[wert, einheit]], 'riesig'), el('p', 'leise', m === erster ? 'seit deinem ersten Training' : `gegenüber ${monatName(monatPlus(m, -1), { month: 'long' })}${rekorde ? `, ${rekorde} ${rekorde === 1 ? 'Bestwert' : 'Bestwerte'}` : ''}`),
        linie(g, prozent, 'Kraft aller Übungen seit dem Start', (p) => `${prozent(p.v)} seit dem Start`)));
    } else teile.push(platte(marke(voll(V.blitz), 'Kraft'), el('p', 'leise', 'Nach deinem ersten Training siehst du hier jeden Monat, wie viel stärker du geworden bist.')));
    const zielKarte = platte(marke(zeichen(Z.ziel), 'Kraftziel', z && m === jetzt ? setzen('Ziel ändern') : null));
    if (z) {
      const k = el('div', 'zielkopf'), b = el('div', 'balken'), f = el('span');
      f.style.transform = `scaleX(${z.anteil})`;
      b.append(f);
      k.append(el('b', '', z.z.name), zahlText([[String(Math.round(z.anteil * 100)), '%']]));
      zielKarte.append(k, b, el('p', 'leise', z.geschafft ? `${satzText(z.z, z.z.koerper)} geschafft` : `Ziel ${satzText(z.z, z.z.koerper)}${z.jetzt ? `, bisher ${satzText(z.jetzt, z.z.koerper)}` : ''}`));
    } else if (m === jetzt) {
      zielKarte.append(el('p', 'leise', 'Such dir eine Übung und ein Gewicht aus, das du in einem Monat schaffen willst.'));
      const fuer = zielMonat(stand.ziele);
      if (!stand.ziele[fuer]) { const b = setzen(`Ziel für ${monatName(fuer, { month: 'long' })} setzen`, fuer); b.style.marginTop = '12px'; zielKarte.append(b); }
    }
    else zielKarte.append(el('p', 'leise', 'In diesem Monat gab es kein Ziel.'));
    const n1 = monatPlus(m, 1), kommt = m === jetzt && stand.ziele[n1];
    if (kommt) zielKarte.append(geplantZeile(n1, `${kommt.name}, ${satzText(kommt, kommt.koerper)}`, () => zielBlatt(n1)));
    teile.push(zielKarte);
    if (wiegeStand(m)?.hier.length) teile.push(gewichtKarte(m, true));
    if (stand.trainings.length) teile.push(platte(marke(voll(V.hantel), 'Trainings'), zahlText([[String(hier.length), stand.ziele[m] ? `von ${stand.ziele[m].trainings}` : `im ${mName}`]], 'riesig'), saeulen(m)));
    if (vergleich.length) teile.push(abschnitt('Kraft je Übung', null, liste(vergleich.map((v) => [v.u.name, v.erst ? 'Neu' : prozent(v.plus), () => zurUebung(v.u.id), satzText(v.jetzt.satz, v.u.koerper)])), el('p', 'fussnote', m === erster ? 'Verglichen mit deinem ersten Mal' : 'Verglichen mit deinem Bestwert davor')));
    if (hier.length) teile.push(abschnitt('Alle Trainings', null, liste([...hier].reverse().map((t) => [t.name, datum(t.ende), () => trainingBlatt(t)]))));
    return teile;
  }
  function trainingBlatt(t) {
    oeffneBlatt(t.name, el('p', 'leise', datum(t.ende, { weekday: 'long', day: 'numeric', month: 'long' })), liste(t.uebungen.map((u) => { const k = u.saetze.map((s) => satzText(s, u.koerper)).join('\n'); return [u.name, k]; })),
      knopf('still rot', 'Training löschen', () => frage('Training löschen?', 'Die Sätze sind dann weg und dein Level sinkt um eins.', 'Löschen', () => { stand.trainings = stand.trainings.filter((x) => x !== t); speichern(); zeigeFortschritt(); })));
    blatt.querySelectorAll('.wert-rechts').forEach((s) => { s.style.whiteSpace = 'pre-line'; });
  }
  function zielBlatt(m) {
    const alt = stand.ziele[m], alle = alleUebungen(), geplant = plan().flatMap((t) => t.uebungen);
    if (!geplant.length) { oeffne('plan'); melde('Lege zuerst eine Übung an'); return; }
    if (alt && !alle.has(alt.uebung)) alle.set(alt.uebung, { id: alt.uebung, name: alt.name, koerper: alt.koerper });
    const monatW = monatWahl(m, zielBlatt);
    const w = auswahl('Übung', [...alle.values()].map((u) => [u.id, u.name]), alt?.uebung || geplant[0].id);
    const kg = feld('Gewicht in kg', 0, 'decimal'), wdh = feld('Wiederholungen', 8, 'numeric'), anz = feld('Trainings im Monat', alt?.trainings ?? INHALT.trainingsProMonat, 'numeric');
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
    oeffneBlatt(`Ziel für ${monatName(m, { month: 'long' })}`, gruppe(monatW.l, w.l, kg.l, wdh.l), info, gruppe(anz.l), fehler, knopf('haupt', 'Speichern', () => {
      const u = alle.get(w.s.value), z = { uebung: u.id, name: u.name, koerper: !!u.koerper, kg: kg.zahl(), wdh: wdh.zahl(), trainings: anz.zahl() };
      const f = !(z.kg >= 0 && z.kg <= 999) || (!z.kg && !z.koerper) ? 'Trag ein Gewicht ein.' : !(Number.isInteger(z.wdh) && z.wdh >= 1 && z.wdh <= 200) ? 'Prüfe die Wiederholungen.' : !(Number.isInteger(z.trainings) && z.trainings >= 1 && z.trainings <= 31) ? 'Trainings: 1 bis 31.' : '';
      fehler.textContent = f;
      if (f) return;
      const v = verlauf(u.id);
      z.basis = (bester(bis(v, monatStart(m))) || v[0])?.v || 0; // Stand am Monatsanfang
      stand.ziele[m] = z;
      speichern(); schliessen(); zeige();
    }), alt && knopf('still rot', 'Ziel löschen', () => { delete stand.ziele[m]; speichern(); schliessen(); zeige(); }));
  }
  function uebungListe() {
    const alle = alleUebungen(), ids = [...new Set([...plan().flatMap((t) => t.uebungen.map((u) => u.id)), ...alle.keys()])];
    if (!ids.length) return [platte(el('p', 'leise', 'Noch keine Übungen im Plan.'))];
    return [liste(ids.map((id) => {
      const u = alle.get(id), w = wochen(id);
      if (!w.length) return [u.name, null, () => zurUebung(id), 'Noch kein Eintrag'];
      return [u.name, w.length > 1 ? plusKurz(w[0].satz, w.at(-1).satz, u.koerper) : el('span', 'plus gleich', 'Neu'), () => zurUebung(id), satzText(w.at(-1).satz, u.koerper), funke(w)];
    })), el('p', 'fussnote', 'Steigerung seit deinem Start')];
  }
  // In der Liste nur das Wichtigste: kg, und nur wenn das Gewicht gleich ist, die Wiederholungen.
  const plusKurz = (a, b, koerper) => (a.kg !== b.kg ? plus({ kg: a.kg, wdh: b.wdh }, b, koerper) : plus(a, b, koerper));
  function uebungSeite(u) {
    const w = wochen(u.id), v = verlauf(u.id), b = bester(v);
    if (!b) { const p = platte(el('p', '', 'Nach dem ersten Training siehst du hier jede Woche dein Gewicht und deine Wiederholungen.'), knopf('haupt', 'Zum Training', () => oeffne('training'))); p.classList.add('leer'); return [p]; }
    const lesen = el('div', 'lesen');
    const waehle = (p) => {
      const davor = w[w.indexOf(p) - 1];
      lesen.replaceChildren(el('span', 'leise', p.w === montag(Date.now()) ? 'Diese Woche' : `Woche ${wochenText(p.w)}`), satzZahl(p.satz, u.koerper, 'riesig'),
        davor ? plus(davor.satz, p.satz, u.koerper, wochenAbstand(davor.w, p.w) === 1 ? ' zur Vorwoche' : ' zum letzten Mal') : el('span', 'plus gleich', 'Dein Start'),
        el('span', 'leise', `Alle Sätze: ${p.saetze.map((s) => satzText(s, u.koerper)).join(' | ')}`));
    };
    const spanne = wochenAbstand(w[0].w, w.at(-1).w) + 1, graph = wochenGraph(w, graphAlles, u.koerper, waehle);
    const fakt = (k, z, klein) => { const d = el('section', 'platte'); d.style.margin = 0; d.append(el('p', 'leise', k), z, el('p', 'leise', klein)); return d; };
    const erster = w[0].satz, jetzt = w.at(-1).satz, dkg = jetzt.kg - erster.kg, dw = jetzt.wdh - erster.wdh, vz = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${zahl(Math.abs(n))}`;
    const zwei = el('div', 'zwei');
    zwei.style.marginTop = '12px';
    zwei.append(fakt('Bestwert', satzZahl(b.satz, u.koerper), datum(b.t, { day: 'numeric', month: 'long' })), fakt('Seit dem Start', zahlText(dkg || !dw ? [[vz(dkg), 'kg']] : [[vz(dw), 'Wdh.']]), `von ${satzText(erster, u.koerper)}`));
    return [spanne > 8 && umschalter({ acht: '8 Wochen', alles: 'Alle' }, graphAlles ? 'alles' : 'acht', (x) => { graphAlles = x === 'alles'; zeigeFortschritt(); }),
      platte(lesen, graph), zwei,
      abschnitt('Woche für Woche', null, liste(w.map((p, i) => [satzText(p.satz, u.koerper), i ? plus(w[i - 1].satz, p.satz, u.koerper) : el('span', 'plus gleich', 'Start'), null, wochenText(p.w)]).reverse())),
      abschnitt('Kraft', null, platte(linie(v, (x) => `${zahl(x, 1)} kg`, `Kraft ${u.name}`, (p) => `${zahl(p.v, 1)} kg`)), el('p', 'fussnote', `Gewicht und Wiederholungen zusammengerechnet: So viel würdest du geschätzt einmal schaffen${u.koerper ? ', mit Körpergewicht' : ''}.`))];
  }

  /* Gewicht: eigenes Körpergewicht und ein Ziel pro Monat, zunehmen oder abnehmen. */
  const kgText = (v) => `${zahl(v, 1)} kg`;
  const tagStart = (t) => new Date(t).setHours(0, 0, 0, 0);
  function vorTagen(t) {
    const n = Math.round((tagStart(Date.now()) - tagStart(t)) / 864e5);
    return n <= 0 ? 'heute' : n === 1 ? 'gestern' : `vor ${n} Tagen`;
  }
  // Gespeichert ist die Menge ohne Vorzeichen: { plus: 1 } heißt zunehmen, { plus: 1, ab: true } abnehmen.
  const zielKg = (z) => z && (z.ab ? -z.plus : z.plus);
  const zielName = (kg) => (kg < 0 ? 'Abnehmziel' : 'Zunehmziel');
  // 1 zunehmen, -1 abnehmen, 0 noch kein Ziel. Ohne Ziel im Monat zählt das letzte davor, sonst das nächste.
  function richtung(m) {
    const alle = Object.keys(stand.wiegeZiele).sort(), k = alle.filter((x) => x <= m).at(-1) ?? alle[0];
    return k ? Math.sign(zielKg(stand.wiegeZiele[k])) : 0;
  }
  function nochZeit(m, kg) {
    const n = Math.round((monatStart(monatPlus(m, 1)) - tagStart(Date.now())) / 864e5);
    return `Noch ${kgText(kg)}, ${n === 1 ? 'heute ist der letzte Tag' : `${n} Tage Zeit`}.`;
  }
  // Startwert ist der letzte Eintrag vor dem Monat, sonst der erste im Monat.
  function wiegeStand(m) {
    const plus = zielKg(stand.wiegeZiele[m]), hier = stand.wiegen.filter((w) => monatVon(w.t) === m);
    const start = bis(stand.wiegen, monatStart(m)).at(-1) || hier[0];
    if (!start) return plus ? { plus, hier, diff: 0, anteil: 0 } : null;
    const jetzt = hier.at(-1) || start, diff = Math.round((jetzt.kg - start.kg) * 10) / 10;
    return { plus, hier, start, jetzt, diff, geschafft: !!plus && diff / plus >= 1 - 1e-9, anteil: plus ? Math.min(1, Math.max(0, diff / plus)) : 0 };
  }
  // In der letzten Woche des Monats lohnt sich nur noch ein Ziel für den nächsten.
  function zielMonat(ziele) {
    const m = monatVon(Date.now()), n = monatPlus(m, 1);
    return !ziele[m] && tagePlus(Date.now(), 7) >= monatStart(n) ? n : m;
  }
  function monatWahl(m, blattFuer) {
    const jetzt = monatVon(Date.now()), w = auswahl('Monat', [...new Set([m, jetzt, monatPlus(jetzt, 1)])].sort().map((x) => [x, monatName(x)]), m);
    w.s.onchange = () => blattFuer(w.s.value);
    return w;
  }
  function geplantZeile(m, text, aktion) {
    const z = knopf('geplant', null, aktion), b = el('b', '', `Geplant für ${monatName(m, { month: 'long' })}`);
    b.append(el('small', '', text));
    z.append(b, zeichen(Z.vor, 'pfeil'));
    return z;
  }
  // Blau mit Pfeil nur, wenn es in Richtung Ziel geht. Sonst neutral, nie negativ.
  const plusKg = (v, r, dazu = '') => { const gut = v * r > 0, n = el('span', 'plus' + (gut ? '' : ' gleich')); if (gut) n.append(zeichen(v > 0 ? Z.hoch : Z.tief)); n.append((v ? mitZeichen(v, 'kg') : 'gleich') + dazu); return n; };
  function wiegeBlatt(eintrag) {
    const heute_ = stand.wiegen.find((w) => tagStart(w.t) === tagStart(Date.now())), ziel = eintrag || heute_;
    const davor = stand.wiegen.filter((w) => w !== ziel && (!ziel || w.t < ziel.t)).at(-1);
    const d = { kg: ziel?.kg ?? davor?.kg ?? gewicht() }, feld_ = steller('kg', d, 'kg', 0.1, davor), fehler = el('p', 'fehler');
    oeffneBlatt(eintrag ? datum(eintrag.t, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Gewicht heute', gruppe(feld_), fehler, knopf('haupt', 'Speichern', () => {
      const kg = Math.round(d.kg * 10) / 10, m = monatVon(ziel?.t ?? Date.now()), vorher = wiegeStand(m)?.geschafft;
      if (!(kg >= 30 && kg <= 250)) { fehler.textContent = 'Trag 30 bis 250 kg ein.'; return; }
      if (ziel) ziel.kg = kg; else stand.wiegen.push({ t: Date.now(), kg });
      speichern(); schliessen(); zeige();
      const diff = davor ? Math.round((kg - davor.kg) * 10) / 10 : 0;
      if (!vorher && wiegeStand(m)?.geschafft) melde(`${zielName(wiegeStand(m).plus)} geschafft`);
      else if (diff * richtung(m) > 0) melde(mitZeichen(diff, 'kg'), diff > 0 ? Z.hoch : Z.tief);
      else melde('Eingetragen');
    }), ziel && knopf('still rot', 'Eintrag löschen', () => { stand.wiegen.splice(stand.wiegen.indexOf(ziel), 1); speichern(); schliessen(); zeige(); }));
  }
  function wiegeZielBlatt(m, ab, wert) {
    const alt = stand.wiegeZiele[m];
    ab ??= alt ? !!alt.ab : richtung(m) < 0;
    const w = monatWahl(m, (n) => (stand.wiegeZiele[n] ? wiegeZielBlatt(n) : wiegeZielBlatt(n, ab, menge.zahl())));
    const um = umschalter({ zu: 'Zunehmen', ab: 'Abnehmen' }, ab ? 'ab' : 'zu', (x) => wiegeZielBlatt(m, x === 'ab', menge.zahl()));
    const menge = feld(`${ab ? 'Abnehmen' : 'Zunehmen'} um (kg)`, wert > 0 ? wert : alt?.plus ?? stand.wiegeZiele[monatPlus(m, -1)]?.plus ?? 1, 'decimal');
    const info = el('p', 'leise'), fehler = el('p', 'fehler'), start = wiegeStand(m)?.start, hoechstens = ab ? 4 : 5;
    const zeig = () => { const v = menge.zahl(); info.textContent = !start ? 'Der Startwert ist dein erster Eintrag.' : v > 0 ? `Von ${kgText(start.kg)} auf ${kgText(start.kg + (ab ? -v : v))}${m > monatVon(Date.now()) ? ', gerechnet mit deinem letzten Eintrag' : ''}.` : ''; };
    menge.i.oninput = () => { fehler.textContent = ''; zeig(); };
    zeig();
    oeffneBlatt(`Gewichtsziel für ${monatName(m, { month: 'long' })}`, um, gruppe(w.l, menge.l), info, fehler, knopf('haupt', 'Speichern', () => {
      const v = Math.round(menge.zahl() * 10) / 10;
      if (!(v >= 0.1 && v <= hoechstens)) { fehler.textContent = `Trag 0,1 bis ${hoechstens} kg ein.`; return; }
      stand.wiegeZiele[m] = ab ? { plus: v, ab } : { plus: v };
      speichern(); schliessen(); zeige();
    }), alt && knopf('still rot', 'Ziel löschen', () => { delete stand.wiegeZiele[m]; speichern(); schliessen(); zeige(); }));
  }
  function gewichtKarte(m, uebersicht) {
    const g = wiegeStand(m), jetzt = monatVon(Date.now()), n1 = monatPlus(m, 1), name = monatName(m, { month: 'long' }), aendern = g?.plus && m === jetzt && !uebersicht;
    const karte = platte(marke(uebersicht ? voll(V.waage) : zeichen(Z.ziel), uebersicht ? 'Gewicht' : g?.plus ? zielName(g.plus) : 'Gewichtsziel', aendern ? knopf('link', 'Ziel ändern', () => wiegeZielBlatt(m)) : null));
    if (g?.start && (g.plus || uebersicht)) karte.append(zahlText([[g.diff ? mitZeichen(g.diff, 'kg').split(' ')[0] : '0', g.plus ? `von ${mitZeichen(g.plus, 'kg')}` : `kg im ${name}`]], 'riesig'));
    if (g?.plus) {
      const b = el('div', 'balken'), f = el('span');
      f.style.transform = `scaleX(${g.anteil})`; b.append(f);
      karte.append(b, el('p', 'leise', !g.start ? `${name}: ${mitZeichen(g.plus, 'kg')}. Trag dein Gewicht ein, dann geht es los.` : g.geschafft ? `${name} geschafft: von ${zahl(g.start.kg, 1)} auf ${kgText(g.jetzt.kg)}` : `${name}: von ${zahl(g.start.kg, 1)} auf ${kgText(g.start.kg + g.plus)}, jetzt ${kgText(g.jetzt.kg)}`));
      if (g.start && !g.geschafft && m === jetzt) karte.append(el('p', 'leise', nochZeit(m, Math.abs(g.plus - g.diff))));
    } else if (uebersicht) karte.append(el('p', 'leise', `Von ${kgText(g.start.kg)} auf ${kgText(g.jetzt.kg)}`));
    else {
      const fuer = zielMonat(stand.wiegeZiele);
      karte.append(el('p', 'leise', 'Nimm dir vor, wie viel du in einem Monat zunehmen oder abnehmen willst.'));
      if (!stand.wiegeZiele[fuer]) { const b = knopf('neben', `Ziel für ${monatName(fuer, { month: 'long' })} setzen`, () => wiegeZielBlatt(fuer)); b.style.marginTop = '12px'; karte.append(b); }
    }
    if (!uebersicht && stand.wiegeZiele[n1]) karte.append(geplantZeile(n1, `${zahl(stand.wiegeZiele[n1].plus)} kg ${stand.wiegeZiele[n1].ab ? 'abnehmen' : 'zunehmen'}`, () => wiegeZielBlatt(n1)));
    return karte;
  }
  let alleEintraege = false;
  function zeigeGewicht() {
    kopf('Gewicht');
    const w = stand.wiegen, jetzt = monatVon(Date.now()), letzter = w.at(-1), teile = [];
    if (letzter) {
      const g = wiegeStand(jetzt), k = el('div', 'lesen'), diff = Math.round((letzter.kg - w[0].kg) * 10) / 10;
      k.style.minHeight = 0;
      k.append(zahlText([[zahl(letzter.kg, 1), 'kg']], 'riesig'), w.length > 1 ? plusKg(diff, richtung(jetzt), ` seit ${datum(w[0].t)}`) : el('span', 'plus gleich', 'Dein Start'));
      teile.push(platte(marke(voll(V.waage), 'Körpergewicht'), k, w.length > 1 ? linie(w.map((p) => ({ t: p.t, v: p.kg })), kgText, 'Körpergewicht', (p) => kgText(p.v), g?.plus && g.start ? g.start.kg + g.plus : null) : el('p', 'ablesen', 'Ab dem zweiten Eintrag siehst du hier deine Kurve.')));
    } else teile.push(platte(marke(voll(V.waage), 'Körpergewicht'), el('p', 'leise', 'Trag dein Gewicht ein- bis zweimal pro Woche ein. Dann siehst du hier deine Kurve.')));
    teile.push(gewichtKarte(jetzt));
    const monate = [...new Set(w.map((p) => monatVon(p.t)))].reverse();
    if (monate.length > 1) teile.push(abschnitt('Monat für Monat', null, liste(monate.map((m) => { const g = wiegeStand(m); return [monatName(m), plusKg(g.diff, richtung(m)), null, g.plus ? `Ziel ${mitZeichen(g.plus, 'kg')}${g.geschafft ? ' geschafft' : ''}` : `Zuletzt ${kgText(g.jetzt.kg)}`]; }))));
    if (letzter) {
      const alle = w.map((p, i) => [datum(p.t, { weekday: 'short', day: 'numeric', month: 'short' }), i ? plusKg(Math.round((p.kg - w[i - 1].kg) * 10) / 10, richtung(monatVon(p.t))) : el('span', 'plus gleich', 'Start'), () => wiegeBlatt(p), kgText(p.kg)]).reverse();
      teile.push(abschnitt('Einträge', alle.length > 8 ? knopf('link', alleEintraege ? 'Weniger' : 'Alle zeigen', () => { alleEintraege = !alleEintraege; zeigeGewicht(); }) : null, liste(alleEintraege ? alle : alle.slice(0, 8))));
    }
    teile.push(el('p', 'fussnote', 'Wieg dich am besten morgens vor dem Essen, dann passen die Werte zusammen. Dein Gewicht zählt auch bei Klimmzügen und Dips mit.'));
    zeigeSeite('gewicht', 'Gewicht', null, ...teile);
  }

  /* Leiste */
  const SEITEN = {
    home: ['Home', V.haus, zeigeHome],
    training: ['Training', V.hantel, zeigeTraining],
    plan: ['Plan', V.liste, zeigePlan],
    fortschritt: ['Fortschritt', V.balken, zeigeFortschritt],
    gewicht: ['Gewicht', V.waage, zeigeGewicht],
  };
  function leiste() {
    $('leiste').style.setProperty('--i', Object.keys(SEITEN).indexOf(stand.seite));
    document.querySelectorAll('#leiste button').forEach((b) => { if (b.dataset.b === stand.seite) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  }
  const zeige = () => { SEITEN[stand.seite][2](); zubehoer(); };
  // richtung: 1 schiebt die neue Seite von rechts herein, -1 von links zurück.
  function oeffne(s, richtung = 0) {
    stand.seite = s; bearbeitet = null;
    if (s !== 'fortschritt') monat = null;
    speichern(); leiste();
    document.body.classList.toggle('fokus', s === 'training' && !!stand.laufend);
    if (!richtung) ort = '';
    zeige();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    buehne.firstChild?.animate(richtung ? [{ transform: `translateX(${richtung > 0 ? 100 : -30}%)`, opacity: richtung > 0 ? 1 : 0.4 }, { transform: 'none', opacity: 1 }] : [{ opacity: 0 }, { opacity: 1 }],
      { duration: richtung ? 420 : 180, easing: richtung ? 'cubic-bezier(0.32, 0.72, 0, 1)' : 'ease-out' });
  }
  for (const [b, [name, bild]] of Object.entries(SEITEN)) {
    const k = knopf('', null, () => {
      if (b === stand.seite && !stand.uebung) { buehne.querySelector('.rolle')?.scrollTo({ top: 0, behavior: 'smooth' }); if (!monat) return; }
      if (b === 'fortschritt') { monat = null; stand.uebung = null; }
      oeffne(b);
    });
    k.dataset.b = b;
    k.append(voll(bild), name);
    $('leiste').append(k);
  }
  oeffne(SEITEN[stand.seite] ? stand.seite : 'home');
  // App lag im Hintergrund und inzwischen ist ein neuer Tag: Anzeige auffrischen.
  let gezeigt = new Date().toDateString();
  document.addEventListener('visibilitychange', () => {
    const jetzt = new Date().toDateString();
    if (document.hidden || jetzt === gezeigt || blatt.open || document.body.classList.contains('fokus')) return;
    gezeigt = jetzt;
    zeige();
  });
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
