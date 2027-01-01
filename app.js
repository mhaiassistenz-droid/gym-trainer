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
  // Neue Version im Hintergrund geladen: einmal neu laden, siehe neueFassung(). Eingaben sind da schon gespeichert.
  let liegtBereit = false;
  const DEMO = new URLSearchParams(location.search).has('demo');   // Vorschau mit erfundenen Daten, siehe demo.js
  if (!DEMO) navigator.serviceWorker?.addEventListener('message', (e) => { if (e.data === 'neu') { liegtBereit = true; neueFassung(); } });
  // Nie mitten im Training, beim Tippen oder in einem Blatt. Dann holt es der nächste Seitenwechsel oder die nächste Rückkehr nach.
  function neueFassung() {
    if (!liegtBereit || document.querySelector('dialog[open], form.konto') || document.body.classList.contains('fokus') || document.activeElement?.matches('input, textarea')) return false;
    liegtBereit = false;
    location.reload();
    return true;
  }
  const INHALT = window.INHALT;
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
    achtung: '<path d="M12 4.500V13.500M12 18.700V19"/>', minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>', haken: '<path d="m5 13 4.500 4.500L19 7"/>', zu: '<path d="M6 6l12 12M18 6 6 18"/>', stift: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z"/>',
    teilen: '<path d="M12 15V3.500M8 7l4-4 4 4M8 10.500H6.500a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.500a2 2 0 0 0-2-2H16"/>', laden: '<path d="M12 3v11.500M8 11l4 4 4-4M8 8H6.500a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2H16"/>',
    raus: '<path d="M14 4.500H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7M11 12h9.500M17 8.500 20.500 12 17 15.500"/>',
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
  V.kamera = '<path fill-rule="evenodd" d="M9.700 4H14.300A1.500 1.500 0 0 1 15.500 4.600L16.800 6.400H18.500A3.500 3.500 0 0 1 22 9.900V16.500A3.500 3.500 0 0 1 18.500 20H5.500A3.500 3.500 0 0 1 2 16.500V9.900A3.500 3.500 0 0 1 5.500 6.400H7.200L8.500 4.600A1.500 1.500 0 0 1 9.700 4ZM12 8.700A4.300 4.300 0 1 0 12 17.300A4.300 4.300 0 1 0 12 8.700Z"/><circle cx="12" cy="13" r="2.500"/>';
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

  /* Vier Arten von Einträgen. Ohne Angabe ist es Kraft.
     kraft: Gewicht und Wiederholungen · zeit: Sprints, weniger ist besser · strecke: Strecke und Dauer · haken: nur erledigt.
     Auch ohne Gewicht stehen kg: 0 und wdh: 1 im Satz, damit ältere Fassungen den Stand noch lesen können. */
  const ART = {
    kraft: { felder: ['kg', 'wdh'], satz: 'Satz', saetze: 'Sätze', kurz: 'Gewicht' },
    zeit: { felder: ['zeit'], satz: 'Lauf', saetze: 'Läufe', kurz: 'Zeit' },
    strecke: { felder: ['weg', 'min'], kurz: 'Strecke' },
    haken: { felder: [], kurz: 'Abhaken' },
  };
  const FELD = {
    kg: { name: 'Gewicht in kg', fehlt: 'Gewicht fehlt noch', max: 999, komma: true, besser: 1 },
    wdh: { name: 'Wiederholungen', fehlt: 'Wiederholungen fehlen noch', max: 200, besser: 1 },
    zeit: { name: 'Zeit in Sekunden', fehlt: 'Zeit fehlt noch', max: 9999, komma: true, besser: -1 },
    weg: { name: 'Strecke', fehlt: 'Strecke fehlt noch', max: 99999, komma: true, besser: 1 },
    min: { name: 'Dauer in Minuten', fehlt: 'Dauer fehlt noch', max: 1440, komma: true, besser: 0 },
  };
  const artVon = (u) => u?.art || 'kraft';
  const istKraft = (u) => artVon(u) === 'kraft';
  const hatSaetze = (u) => !!ART[artVon(u)].satz;
  // Was außer dem Namen zu einer Übung gehört und im Verlauf mitgespeichert wird.
  const merkmale = (u) => Object.fromEntries(['art', 'einheit', 'kmh'].filter((k) => u?.[k]).map((k) => [k, u[k]]));

  /* Speicher: nur auf diesem Handy, nach jeder Aktion gesichert. */
  // Der Stand auf dem Handy gehört dem Konto, das sich hier zuerst angemeldet hat. Meldet sich jemand anderes an, bekommt er einen eigenen.
  const BESITZER = 'gym-trainer-konto';
  const keyFuer = (id) => { let b = null; try { b = localStorage.getItem(BESITZER); } catch { /* gesperrt */ } return id && b && b !== id ? `gym-trainer-1-${id}` : 'gym-trainer-1'; };
  const KEY = keyFuer(window.Konto?.wer()?.id);
  const leererStand = () => ({ v: 1, plan: null, trainings: [], laufend: null, ziele: {}, koerpergewicht: null, wiegen: [], wiegeZiele: {}, seite: 'home', modus: 'monat', uebung: null, planTag: null });
  let stand = leererStand();
  const roh = DEMO ? null : (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();   // die Vorschau liest und speichert nichts
  if (DEMO) await new Promise((ok) => { const s = el('script'); s.src = 'demo.js'; s.onload = s.onerror = ok; document.head.append(s); });
  if (roh) {
    try { stand = pruefeStand(JSON.parse(roh)); } catch { try { localStorage.setItem(KEY + '-defekt', roh); } catch { /* voll */ } }
  } else if (DEMO) {
    stand.plan = window.DEMO_PLAN?.(INHALT.tage) || null;
    stand.trainings = window.DEMO?.(stand.plan) || [];
    stand.wiegen = window.DEMO_WIEGEN?.() || [];
    stand.wiegeZiele = Object.fromEntries([-3, -2, -1, 0].map((n) => [monatPlus(monatVon(Date.now()), n), { plus: 1 }]));
    window.DEMO_START?.(stand);
  }
  const abgleich = DEMO ? window.DEMO_ABGLEICH : window.Abgleich;   // bringt alles ins Konto, siehe abgleich.js. Fehlt er, läuft die App ohne
  function speichern(still) {
    if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch { melde('Speichern geht nicht. Speicher voll oder privater Modus?'); }
    if (!still) abgleich?.bald();
  }
  // Wirft bei allem, was die App später zum Absturz bringen würde.
  function pruefeStand(s) {
    const gut = (b) => { if (!b) throw new Error('Format'); };
    const zahlen = (o, ...n) => n.every((k) => Number.isFinite(o[k]) && o[k] >= 0);
    const saetzeOk = (l) => Array.isArray(l) && l.every((x) => x && zahlen(x, 'kg', 'wdh'));
    const artOk = (u) => Object.hasOwn(ART, artVon(u));
    const werteOk = (u) => u.saetze.every((x) => zahlen(x, ...ART[artVon(u)].felder));
    gut(s && s.v === 1 && Array.isArray(s.trainings));
    s.trainings.forEach((t) => gut(t && zahlen(t, 'start', 'ende') && typeof t.name === 'string' && Array.isArray(t.uebungen) && t.uebungen.every((u) => u && u.id && u.name && artOk(u) && saetzeOk(u.saetze) && u.saetze.length && werteOk(u))));
    if (s.plan) {
      gut(Array.isArray(s.plan) && s.plan.length);
      s.plan.forEach((t) => gut(t.id && t.name && Array.isArray(t.uebungen) && t.uebungen.every((u) => u.id && u.name && artOk(u) && zahlen(u, 'saetze', 'von', 'bis', 'schritt'))));
    }
    if (s.laufend) gut(s.laufend.tag && zahlen(s.laufend, 'start', 'pos') && s.laufend.saetze && Object.values(s.laufend.saetze).every(saetzeOk));
    if (s.ziele) Object.values(s.ziele).forEach((z) => gut(z && z.name && artOk(z) && zahlen(z, 'kg', 'wdh', 'trainings', 'basis', ...{ zeit: ['zeit'], strecke: ['weg'] }[artVon(z)] || [])));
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
  const umfang = (u) => (istKraft(u) ? `${u.saetze} × ${u.von === u.bis ? u.von : `${u.von}–${u.bis}`}` : hatSaetze(u) ? `${u.saetze} ${u.saetze === 1 ? ART[u.art].satz : ART[u.art].saetze}` : ART[u.art].kurz);
  // Der Wochentag steht im Namen, z. B. „Oberkörper (Montag)“. Dran ist der Tag, der im Kalender als Erstes kommt.
  // Heute schon gemacht: dann der nächste. Ohne Wochentage im Plan: einfach der Tag nach dem letzten Training.
  const tagText = (t) => { const d = new Date(t); return `${monatVon(t)}-${String(d.getDate()).padStart(2, '0')}`; };
  const kurzName = (name) => (ohneTage(name) || name).slice(0, 60);   // so heißt der Tag in Grow, ohne Wochentage
  const WOCHENTAGE = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
  function alsNaechstes() {
    const heute_ = new Date().toDateString(), fertig = new Set(stand.trainings.filter((t) => new Date(t.ende).toDateString() === heute_).map((t) => t.tag));
    const verlegt = abgleich?.verlegt() || [], am = (t, tag) => t.name.toLowerCase().includes(WOCHENTAGE[new Date(`${tag}T12:00`).getDay()]);
    for (let n = 0; n <= 7; n++) {
      const d = tagText(tagePlus(Date.now(), n));
      // In Grow verlegt: zählt am neuen Tag statt am alten
      const dran = (t) => (am(t, d) && !verlegt.some((v) => v.tag === d && v.plan === kurzName(t.name))) || verlegt.some((v) => v.auf === d && v.plan === kurzName(t.name) && am(t, v.tag));
      const tag = plan().find((t) => dran(t) && (n || !fertig.has(t.id)));
      if (tag) return { tag, wann: ['heute', 'morgen', 'übermorgen'][n] || `in ${n} Tagen` };
    }
    const i = plan().findIndex((t) => t.id === stand.trainings.at(-1)?.tag);
    return { tag: plan()[(i + 1) % plan().length], wann: '' };
  }
  // Vorschlag fürs Monatsziel: vier Wochen nach Plan. Steht an einem Tag kein Wochentag, zählt er einmal pro Woche.
  const proMonat = () => Math.min(31, 4 * Math.max(1, plan().filter((t) => t.uebungen.length).reduce((n, t) => n + (WOCHENTAGE.filter((w) => t.name.toLowerCase().includes(w)).length || 1), 0)));
  const naechsterTag = () => alsNaechstes().tag;
  const mitWann = () => { const { tag, wann } = alsNaechstes(); return tag.name + (wann && `, ${wann}`); };

  // Gerechnet wird in kraft.js, gleich wie in Grow
  const gewicht = () => stand.wiegen.at(-1)?.kg ?? stand.koerpergewicht ?? INHALT.koerpergewicht;
  const leistung = (s, u) => Kraft.leistung(s, u, gewicht());
  const besterSatz = (saetze, u) => Kraft.besterSatz(saetze, u, gewicht());
  const rund = (v) => Math.round(v * 100) / 100;
  const uhr = (sek) => { const s = Math.round(sek); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const zeitText = (s) => (s < 60 ? `${zahl(s)} s` : `${uhr(s)} min`);
  const einheit = (u) => u.einheit || 'km';
  // Tempo als [Zahl, Einheit]: Laufen pro km, Schwimmen pro 100 m, Radfahren in km/h.
  const tempo = (s, u) => (u.kmh ? [zahl(s.weg / (s.min / 60), 1), 'km/h'] : einheit(u) === 'm' ? [uhr((s.min * 60) / (s.weg / 100)), 'pro 100 m'] : [uhr((s.min * 60) / s.weg), 'pro km']);
  function satzText(s, u) {
    const art = artVon(u);
    if (art === 'haken') return 'Erledigt';
    if (art === 'zeit') return zeitText(s.zeit);
    if (art === 'strecke') return `${zahl(s.weg)} ${einheit(u)}${s.min ? ` in ${zahl(s.min)} min` : ''}`;
    return `${u.koerper ? (s.kg ? `+${zahl(s.kg)} kg` : 'Körper') : `${zahl(s.kg)} kg`} × ${s.wdh}`;
  }
  function verlauf(id) {
    return stand.trainings.flatMap((t) => {
      const u = t.uebungen.find((x) => x.id === id);
      if (!u) return [];
      const satz = besterSatz(u.saetze, u);
      return [{ t: t.ende, satz, saetze: u.saetze, v: leistung(satz, u) }];
    });
  }
  // Was ist zwischen zwei Sätzen dazugekommen?
  const mitZeichen = (v, einheit) => `${v > 0 ? '+' : '−'}${zahl(Math.abs(v))} ${einheit}`;
  function plusText(a, b, u) {
    const art = artVon(u);
    if (art === 'haken') return 'gleich';
    if (art === 'zeit') { const d = rund(b.zeit - a.zeit); return d ? mitZeichen(d, 's') : 'gleich'; }
    if (art === 'strecke') { const d = rund(b.weg - a.weg), m = rund(b.min - a.min); return d ? mitZeichen(d, einheit(u)) : m ? mitZeichen(m, 'min') : 'gleich'; }
    const kg = b.kg - a.kg, wdh = b.wdh - a.wdh;
    return [kg && mitZeichen(kg, 'kg'), wdh && mitZeichen(wdh, 'Wdh.')].filter(Boolean).join(', ') || 'gleich';
  }
  // Gesteigert heißt: mehr Gewicht, bei gleichem Gewicht mehr Wiederholungen, oder zusammen mehr Kraft.
  // Sprints: schneller. Strecke: weiter, oder gleich weit in weniger Zeit.
  function gesteigert(a, b, u) {
    if (istKraft(u)) return b.kg > a.kg || (b.kg === a.kg && b.wdh > a.wdh) || leistung(b, u) > leistung(a, u) + 1e-9;
    return u.art === 'zeit' ? b.zeit < a.zeit : u.art === 'strecke' && (b.weg > a.weg || (b.weg === a.weg && b.min < a.min));
  }
  function plus(a, b, u, dazu = '') {
    const ja = gesteigert(a, b, u), text = plusText(a, b, u), n = el('span', 'plus' + (ja ? '' : ' gleich'));
    if (ja) n.append(zeichen(text[0] === '−' && !istKraft(u) ? Z.tief : Z.hoch));
    n.append(text + dazu);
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
  const mitKraft = () => [...alleUebungen().values()].some(istKraft);
  const zielbar = () => [...alleUebungen().values()].some((u) => artVon(u) !== 'haken');
  // Gesamtstärke in % seit dem Start, nur Kraftübungen
  const gesamtstaerke = () => Kraft.gesamtstaerke(stand.trainings, gewicht());
  const bis = (liste, t) => liste.filter((p) => p.t < t);
  const imMonat = (m) => stand.trainings.filter((t) => monatVon(t.ende) === m);
  const monatsPlus = (m) => Kraft.zuwachs(gesamtstaerke(), monatStart(m), monatStart(monatPlus(m, 1)))?.v ?? 0;
  // Übungen im Vergleich: Bestes in diesem Monat gegen das Beste davor (im ersten Monat: gegen das erste Mal).
  function monatsVergleich(m) {
    const a = monatStart(m), e = monatStart(monatPlus(m, 1));
    return [...alleUebungen().values()].flatMap((u) => {
      const v = verlauf(u.id), hier = v.filter((p) => p.t >= a && p.t < e);
      if (!hier.length) return [];
      const vorher = bester(bis(v, a)), jetzt = bester(hier);
      const basis = vorher || hier[0];
      return [{ u, hier, jetzt, basis, bestwert: !!vorher && jetzt.v > vorher.v + 1e-9, plus: basis.v ? (jetzt.v / basis.v - 1) * 100 : 0, erst: !vorher && hier.length < 2 }];
    }).sort((x, y) => istKraft(y.u) - istKraft(x.u) || y.plus - x.plus);
  }
  const zielTitel = (z) => (istKraft(z) && z.uebung ? 'Kraftziel' : 'Monatsziel');
  function zielStand(m) {
    const z = stand.ziele[m], trainings = imMonat(m).length;
    if (!z) return null;
    if (!z.uebung) return { z, geschafft: trainings >= z.trainings, anteil: Math.min(1, trainings / z.trainings), trainings }; // nur die Anzahl Trainings
    const saetze = imMonat(m).flatMap((t) => t.uebungen.filter((u) => u.id === z.uebung).flatMap((u) => u.saetze));
    const geschafft = saetze.some((s) => (istKraft(z) ? s.kg >= z.kg && s.wdh >= z.wdh : leistung(s, z) >= leistung(z, z) - 1e-9));
    const jetzt = saetze.length ? besterSatz(saetze, z) : null;
    const v = verlauf(z.uebung), basis = (bester(bis(v, monatStart(m))) || v[0])?.v || 0; // Stand am Monatsanfang
    const soll = leistung(z, z), ist = jetzt ? leistung(jetzt, z) : 0;
    const anteil = geschafft ? 1 : Math.min(0.95, Math.max(0, soll > basis ? (ist - basis) / (soll - basis) : ist / soll));
    return { z, geschafft, jetzt, anteil, trainings };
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
  function satzZahl(s, u, klasse) {
    const art = artVon(u);
    if (art !== 'kraft') return zahlText([art === 'haken' ? ['Erledigt'] : art === 'strecke' ? [zahl(s.weg), einheit(u)] : zeitText(s.zeit).split(' ')], klasse);
    return zahlText(u.koerper && !s.kg ? [['Körper'], [` × ${s.wdh}`]] : [[`${u.koerper ? '+' : ''}${zahl(s.kg)}`, 'kg'], [` × ${s.wdh}`]], klasse);
  }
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
  // Der zweite Ring braucht etwas Messbares. Wer nur abhakt, sieht ihn nicht.
  const zielRing = (z) => !!z?.z.uebung || zielbar();
  function ringe() {
    const level = stand.trainings.length, m = monatVon(Date.now()), da = imMonat(m).length, z = zielStand(m), g = wiegeStand(m);
    const n = stand.ziele[m]?.trainings ?? proMonat();
    const ring = ([anteil, farbe], i) => {
      const r = 118 - 23 * i, u = 2 * Math.PI * r, a = Math.min(1, anteil);
      return `<circle class="bahn" cx="130" cy="130" r="${r}" stroke="${farbe}"/>` + (a > 0 ? `<circle class="voran" cx="130" cy="130" r="${r}" stroke="${farbe}" stroke-dasharray="${u}" stroke-dashoffset="${u * (1 - a)}" style="--u:${u};--w:${120 * i}ms"/>` : '');
    };
    const alle = [[da / n, 'var(--akzent)'], zielRing(z) && [z?.anteil || 0, 'var(--akzent-2)'], [g?.anteil || 0, 'var(--akzent-3)']].filter(Boolean);
    const h = el('div');
    h.innerHTML = `<svg class="ringe" viewBox="0 0 260 260" role="img" aria-label="Level ${level}. ${da} von ${n} Trainings in diesem Monat${z?.z.uebung ? `, ${zielTitel(z.z)} zu ${Math.round(z.anteil * 100)} Prozent erreicht` : ''}${g?.plus ? `, ${zielName(g.plus)} zu ${Math.round(g.anteil * 100)} Prozent erreicht` : ''}">
      ${Array.from({ length: 18 }, (_, i) => `<g transform="translate(130 130)"><path class="funken" style="--i:${i};--g:${i * 20}deg" d="M0-140v-${i % 2 ? 8 : 15}"/></g>`).join('')}
      ${alle.map(ring).join('')}
      <g class="mitte"><text class="klein" x="130" y="110">Level</text><text x="130" y="160"${level > 99 ? ' style="font-size:44px"' : ''}>${level}</text></g></svg>`;
    return h.firstChild;
  }
  function ringWerte(m) {
    const z = zielStand(m), box = el('div', 'zwei'), n = stand.ziele[m]?.trainings ?? proMonat();
    const wert = (farbe, name, zahl_, klein, aktion) => {
      const b = knopf('', null, aktion), k = el('div', 'name');
      k.append(el('i', farbe), el('span', '', name));
      b.append(k, zahl_, el('p', '', klein));
      return b;
    };
    const zumMonat = () => { stand.modus = 'monat'; stand.uebung = null; oeffne('fortschritt'); }, zumGewicht = () => oeffne('gewicht');
    const g = wiegeStand(m), n1 = monatPlus(m, 1), offen = (geplant, klein) => (geplant ? [zahlText([['Geplant']]), `ab ${monatName(n1, { month: 'long' })}`] : [zahlText([['Setzen']], 'setzen'), klein]);
    const zweit = zielRing(z), kraftRing = z?.z.uebung ? istKraft(z.z) : mitKraft();
    box.classList.toggle('drei', zweit);
    box.append(wert('', 'Trainings', zahlText([[String(imMonat(m).length), `/ ${n}`]]), monatName(m, { month: 'long' }), zumMonat),
      ...!zweit ? [] : [z?.z.uebung ? wert('zwo', kraftRing ? 'Kraft' : 'Ziel', zahlText([[String(Math.round(z.anteil * 100)), '%']]), satzText(z.z, z.z), zumMonat)
        : wert('zwo', kraftRing ? 'Kraft' : 'Ziel', ...offen(stand.ziele[n1], 'Monatsziel'), () => (stand.ziele[n1] ? zumMonat() : zielBlatt(z ? m : zielMonat(stand.ziele))))],
      // Groß steht, was man wiegt, darunter die Veränderung in diesem Monat
      stand.wiegen.length ? wert('drei', 'Gewicht', zahlText([[zahl(stand.wiegen.at(-1).kg, 1), 'kg']]), g?.plus ? `${g.diff ? mitZeichen(g.diff, 'kg').split(' ')[0] : '0'} von ${mitZeichen(g.plus, 'kg')}`.replaceAll(' ', '\u00a0') : stand.wiegeZiele[n1] ? `Ziel ab ${monatName(n1, { month: 'long' })}` : 'Ziel setzen', zumGewicht)
        : g?.plus ? wert('drei', 'Gewicht', zahlText([['Wiegen']], 'setzen'), `Ziel ${mitZeichen(g.plus, 'kg')}`, zumGewicht)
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
      return b && gesteigert(a.satz, b.satz, u) ? [[u.name, plus(a.satz, b.satz, u), () => zurUebung(u.id), satzText(b.satz, u)]] : [];
    });
  }
  // iPhone: Safari und die App auf dem Home-Bildschirm haben getrennte Speicher.
  const imBrowser = () => navigator.standalone === false && navigator.maxTouchPoints > 1;
  function installBlatt() {
    const l = el('ol');
    ['In Safari auf Teilen tippen', '„Zum Home-Bildschirm“ wählen', 'App ab dann nur noch über das neue Symbol öffnen'].forEach((t) => l.append(el('li', '', t)));
    oeffneBlatt('Auf den Home-Bildschirm', l, el('p', 'leise', 'Mach das vor deinem ersten Eintrag. Safari und die App auf dem Home-Bildschirm speichern getrennt.'), knopf('haupt', 'Verstanden', schliessen));
  }
  // Fehlt das Bild für diesen Monat, führt eine Zeile auf Home direkt dorthin
  function physikZeile() {
    if (!abgleich?.laeuft() || abgleich.form()[0]?.monat.startsWith(monatVon(Date.now()))) return null;
    const n = gruppe(tunZeile(voll(V.kamera), `Physik-Bild für ${monatName(monatVon(Date.now()), { month: 'long' })}`, () => { oeffne('gewicht'); document.querySelector('.formknopf')?.scrollIntoView({ block: 'center' }); }));
    n.style.marginTop = '12px';
    return n;
  }
  function zeigeHome() {
    kopf('Home');
    const m = monatVon(Date.now()), karte = platte(ringe(), ringWerte(m)), mehr = zuletztGesteigert();
    karte.classList.add('ringkarte');
    let install = null;
    if (!DEMO && imBrowser()) { install = gruppe(tunZeile(zeichen(Z.teilen), 'App auf den Home-Bildschirm legen', installBlatt)); install.style.marginBottom = '12px'; }
    zeigeSeite('home', datum(Date.now(), { weekday: 'long' }), datum(Date.now(), { day: 'numeric', month: 'long' }), install, karte, physikZeile(), platte(wochenLeiste()),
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
    if (!tag.uebungen.length) { stand.planTag = tagId; oeffne('plan'); melde('Füge zuerst etwas hinzu', Z.achtung); return; }
    stand.laufend = { tag: tagId, name: tag.name, start: Date.now(), pos: 0, saetze: {}, extra: {}, entwurf: null, pause: null };
    oeffne('training');
  }
  const heute = (id) => stand.laufend.saetze[id] || [];
  const soll = (u) => Math.max(1, u.saetze + (stand.laufend.extra?.[u.id] || 0), heute(u.id).length);   // extra kann negativ sein: heute gelöschte Sätze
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
        k.append(el('h2', '', t.name), r, el('p', '', !t.uebungen.length ? 'Noch leer' : [t.uebungen.length > 1 && `${t.uebungen.length} Übungen`, zuletzt && `zuletzt ${datum(zuletzt.ende)}`].filter(Boolean).join(', ').replace(/^z/, 'Z')));
        if (t === dran && t.uebungen.length > 1) k.append(el('p', 'vorschau', t.uebungen.map((u) => u.name).join(', ')));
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
    if (!istKraft(u)) return (l.entwurf = { id: u.id, i, ...Object.fromEntries(ART[u.art].felder.map((f) => [f, vorlage?.[f] ?? 0])) });
    return (l.entwurf = { id: u.id, i, kg: vorlage?.kg ?? 0, wdh: h[i]?.wdh ?? alt?.[i]?.wdh ?? vorlage?.wdh ?? u.von });
  }
  function zeigeKarte(richtung = 0) {
    const l = stand.laufend, uebungen = tagMit(l.tag).uebungen, u = uebungen[l.pos];
    const art = artVon(u), viele = hatSaetze(u), h = heute(u.id), alt = letztesMal(u.id), n = soll(u), fertig = fertigMit(u) && bearbeitet === null;
    const punkte = buehne.querySelector('.punkte');
    punkte.replaceChildren(...uebungen.map((x, i) => el('i', (fertigMit(x) ? 'fertig ' : '') + (i === l.pos ? 'hier' : ''))));
    const [zur, , wei] = buehne.querySelector('.fuss').children;
    zur.disabled = !l.pos; wei.disabled = l.pos === uebungen.length - 1;

    const karte = el('article', 'karte'), oben = el('div', 'oben'), reihe = el('div', 'gruppe'), dran = bearbeitet ?? h.length;
    oben.append(el('p', '', [uebungen.length > 1 && `Übung ${l.pos + 1} von ${uebungen.length}`, viele ? `Ziel ${umfang(u)}` : alt && `Zuletzt ${datum(alt.t)}`].filter(Boolean).join(', ') || 'Heute zum ersten Mal'), el('h2', '', u.name));
    const satzName = (i) => (viele ? `${ART[art].satz} ${i + 1}` : 'Heute');
    if (art !== 'haken') for (let i = 0; i < n; i++) {
      const c = h[i] ? knopf('reihe satz fertig', null, () => { bearbeitet = i; zeigeKarte(); }) : el('div', `reihe satz ${i === dran ? '' : 'offen'}`), k = el('span', 'kreis'), b = el('b', '', satzName(i));
      if (i === dran) c.classList.add('dran');
      if (h[i]) k.append(zeichen(Z.haken)); else k.textContent = viele ? i + 1 : '';
      if (alt?.saetze[i]) b.append(el('small', '', `Letztes Mal ${satzText(alt.saetze[i], u)}`));
      c.append(k, b, el('span', 'wert-rechts', h[i] ? satzText(h[i], u) : i === dran ? 'Jetzt' : 'Offen'));
      if (h[i]) { c.append(zeichen(Z.stift)); c.setAttribute('aria-label', `${satzName(i)} ändern: ${satzText(h[i], u)}`); }
      else if (n > 1) { const x = knopf('satzweg', null, () => satzWeg(u, i)); x.append(zeichen(Z.zu)); x.setAttribute('aria-label', `${satzName(i)} löschen`); c.append(x); }
      reihe.append(c);
    }
    karte.append(oben, art === 'haken' ? '' : reihe);

    const e = el('div', 'eingabe');
    if (fertig) {
      const best = besterSatz(h, u), g = el('div', 'geschafft'), k = el('span', 'kreis');
      k.append(zeichen(Z.haken));
      g.append(k, satzZahl(best, u, 'riesig'));
      if (art === 'strecke') g.append(el('p', 'leise', `${zahl(best.min)} min, ${tempo(best, u).join(' ')}`));
      if (alt && art !== 'haken') g.append(plusText(alt.satz, best, u) === 'gleich' ? el('span', 'plus gleich', 'Wie letztes Mal') : plus(alt.satz, best, u, ' zum letzten Mal'));
      karte.append(g);
      const letzte = l.pos === uebungen.length - 1, offen = uebungen.findIndex((x) => !fertigMit(x));
      e.append(offen < 0 ? knopf('haupt', 'Training abschließen', beenden)
        : letzte ? knopf('haupt', 'Zur offenen Übung', () => geh(offen - l.pos)) : knopf('haupt', 'Nächste Übung', () => geh(1)));
      e.append(viele ? knopf('still', `Noch ein ${ART[art].satz}`, () => { (l.extra ||= {})[u.id] = n + 1 - u.saetze; speichern(); zeigeKarte(); })
        : art === 'haken' ? knopf('still', 'Doch nicht erledigt', () => { delete l.saetze[u.id]; zeigeKarte(); }) : knopf('still', 'Ändern', () => { bearbeitet = 0; zeigeKarte(); }));
    } else if (art === 'haken') {
      const g = el('div', 'geschafft'), k = el('span', 'kreis offen');
      k.append(zeichen(Z.haken));
      g.append(k);
      karte.append(g);
      e.append(knopf('haupt', 'Erledigt', () => abhaken(u)));
    } else {
      const d = entwurfFuer(u), altSatz = alt?.saetze[d.i] || alt?.saetze.at(-1);
      const mehr = art === 'kraft' && !h.length && alt && alt.saetze.length >= u.saetze && alt.saetze.every((s) => s.wdh >= u.bis) && u.schritt ? Math.max(...alt.saetze.map((s) => s.kg)) + u.schritt : null;
      if (mehr !== null && d.kg < mehr) {
        const t = knopf('tipp', null, () => { d.kg = mehr; d.wdh = u.von; speichern(); zeigeKarte(); });
        t.append(zeichen(Z.hoch), `Letztes Mal alles geschafft. Heute ${u.koerper ? '+' : ''}${zahl(mehr)} kg nehmen`);
        e.append(t);
      }
      const teile = { kg: [u.koerper ? 'kg extra' : 'kg', u.schritt || 1], wdh: ['Wdh.', 1], zeit: ['s', 0.1], weg: [einheit(u), u.schritt || 1], min: ['min', 1] };
      const felder = Object.fromEntries(ART[art].felder.map((f) => [f, steller(teile[f][0], d, f, teile[f][1], altSatz)]));
      e.append(gruppe(...Object.values(felder)), knopf('haupt', `${viele ? `${satzName(dran)} ` : ''}${bearbeitet === null ? 'eintragen' : 'ändern'}`.replace(/^./, (x) => x.toUpperCase()), () => eintragen(u, d, felder)));
      if (bearbeitet !== null) {
        const nb = el('div', 'nebenbei');
        nb.append(knopf('still rot', viele ? `${ART[art].satz} löschen` : 'Löschen', () => satzWeg(u, bearbeitet)), knopf('still', 'Abbrechen', fertigGeaendert));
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
    // Viele Sätze oder Läufe: Der Eingabebereich bleibt unten stehen, die aktuelle Zeile rückt darüber.
    const zeile = karte.querySelector('.satz.dran'), unten = karte.clientHeight - e.offsetHeight;
    karte.scrollTop = zeile ? Math.max(rolle, zeile.getBoundingClientRect().bottom - karte.getBoundingClientRect().top + 14 - unten) : fertig ? karte.scrollHeight : rolle;
    wischen(karte);
    speichern();
  }
  function fertigGeaendert() { bearbeitet = null; stand.laufend.entwurf = null; zeigeKarte(); }
  // Ein gelöschter Satz ist für heute ganz weg, auch ein geplanter oder versehentlich hinzugefügter. Der Plan bleibt, wie er ist.
  function satzWeg(u, i) {
    const l = stand.laufend, h = heute(u.id), n = soll(u);
    if (h[i]) h.splice(i, 1);
    if (!h.length) delete l.saetze[u.id];
    (l.extra ||= {})[u.id] = n - 1 - u.saetze;
    ruck(220); fertigGeaendert(); melde(hatSaetze(u) ? `${ART[artVon(u)].satz} gelöscht` : 'Gelöscht');
  }
  /* Auf dem iPhone rutscht die Ansicht, wenn die Tastatur auf- oder zugeht. Wer dann schnell weitertippt, träfe an derselben
     Stelle auf einmal die Zeile darüber (Gewicht statt Wiederholungen) oder „eintragen“. Darum: Plus und Minus lassen die
     Tastatur offen, und was während des Rutschens beginnt, zählt nicht. */
  let ruheAb = 0, gilt = true, halteUhr = null;
  const ruck = (ms = 350) => { ruheAb = Math.max(ruheAb, performance.now() + ms); }, halt = () => { clearTimeout(halteUhr); halteUhr = null; };
  for (const n of ['focusin', 'focusout']) document.addEventListener(n, (e) => { if (e.target.matches?.('input, select')) { ruck(); if (n === 'focusout') setTimeout(() => { if (!document.activeElement?.matches('input, select')) scrollTo(0, 0); }, 60); } });
  window.visualViewport?.addEventListener('resize', () => ruck());
  document.addEventListener('pointerdown', () => { gilt = performance.now() > ruheAb; }, true);
  document.addEventListener('click', (e) => { if (e.detail && !gilt && e.target.closest('.eingabe, .satzweg, .wert')) { e.preventDefault(); e.stopPropagation(); } }, true);
  for (const n of ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur']) addEventListener(n, halt, true);
  function steller(einheit, d, was, schritt, alt, besser = FELD[was].besser) {
    const { name: feldName, max, komma } = FELD[was];
    const s = el('div', 'wert'), l = el('label'), i = el('input'), diff = el('span', 'diff'), mitte = el('div'), k = [];
    i.type = 'text'; i.inputMode = komma ? 'decimal' : 'numeric'; i.autocomplete = 'off'; i.enterKeyHint = 'done';
    i.setAttribute('aria-label', feldName);
    const vergleiche = () => {
      i.style.width = `${Math.max(1, i.value.replace(',', '').length) + (i.value.includes(',') ? 0.5 : 0) + 0.2}ch`;
      const v = alt ? Math.round((d[was] - alt[was]) * 100) / 100 : 0;
      diff.className = 'diff' + (v * besser > 0 ? ' hoch' : '');
      diff.replaceChildren(...(v * besser > 0 ? [zeichen(v > 0 ? Z.hoch : Z.tief)] : []), !alt ? '' : v ? mitZeichen(v, '').trim() : 'wie letztes Mal');
    };
    const zeige_ = () => { i.value = zahl(d[was]).replace(/\./g, ''); vergleiche(); };
    const setze = (v) => { d[was] = Math.min(max, Math.max(0, komma ? rund(v) : Math.round(v))); speichern(); };
    i.oninput = () => { const v = lies(i.value); setze(Number.isNaN(v) ? 0 : v); vergleiche(); };
    i.onfocus = () => i.select();
    i.onblur = zeige_;
    i.onkeydown = (e) => { if (e.key === 'Enter') i.blur(); };
    // Tippen: ein Schritt. Gedrückt halten: läuft weiter.
    for (const [r, name, bild] of [[-1, 'weniger', Z.minus], [1, 'mehr', Z.plus]]) {
      let gelaufen;
      const dreh = () => {
        setze(d[was] + r * schritt); zeige_();
        i.animate([{ transform: `translateY(${r * 14}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      };
      const b = knopf('', null, () => { if (!gelaufen) dreh(); gelaufen = false; });
      const weiter = () => { if (!b.isConnected) return; gelaufen = true; dreh(); halteUhr = setTimeout(weiter, 90); };
      b.append(zeichen(bild));
      b.setAttribute('aria-label', `${einheit} ${name}`);
      b.addEventListener('pointerdown', () => { halt(); gelaufen = false; if (gilt) halteUhr = setTimeout(weiter, 450); });
      b.addEventListener('mousedown', (e) => e.preventDefault());   // das Zahlenfeld bleibt aktiv, sonst geht die Tastatur zu
      b.addEventListener('pointerleave', halt);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      k.push(b);
    }
    zeige_();
    l.append(i, einheit);
    mitte.append(l, diff);
    s.append(k[0], mitte, k[1]);
    return s;
  }
  function abhaken(u) {
    const l = stand.laufend, uebungen = tagMit(l.tag).uebungen;
    l.saetze[u.id] = [{ kg: 0, wdh: 1 }];
    const offen = uebungen.findIndex((x) => !fertigMit(x));
    // Ein Tag nur zum Abhaken ist mit dem letzten Haken fertig.
    if (offen < 0 && uebungen.every((x) => artVon(x) === 'haken')) { abschliessen(); return; }
    speichern();
    if (offen < 0) zeigeKarte(); else geh(offen - l.pos);
  }
  function eintragen(u, d, felder) {
    const fehlt = Object.keys(felder).find((f) => !(d[f] > 0) && !(f === 'kg' && u.koerper));
    if (fehlt) { const f = felder[fehlt]; f.classList.remove('ruf'); void f.offsetWidth; f.classList.add('ruf'); melde(FELD[fehlt].fehlt, Z.achtung); return; }
    const l = stand.laufend, h = (l.saetze[u.id] ||= []), satz = { kg: 0, wdh: 1 };
    Object.keys(felder).forEach((f) => { satz[f] = d[f]; });
    const neu = bearbeitet === null, i = d.i, v = leistung(satz, u);
    const frueher = verlauf(u.id), alt = frueher.at(-1)?.saetze[i];
    const max = Math.max(0, ...frueher.map((p) => p.v), ...h.filter((_, j) => j !== i).map((s) => leistung(s, u)));
    h[i] = satz;
    if (neu && hatSaetze(u)) l.pause = Date.now();
    if (frueher.length && v > max + 1e-9) melde('Neuer Bestwert', Z.hoch);
    else if (alt && gesteigert(alt, satz, u)) melde('Mehr als letztes Mal', Z.hoch);
    else melde(neu ? 'Eingetragen' : 'Geändert');
    ruck();   // ein Doppeltipp soll nicht gleich den nächsten Satz eintragen
    fertigGeaendert();
    ticke();
  }
  function geh(r) {
    const l = stand.laufend, ziel = l.pos + r;
    if (!r || ziel < 0 || ziel >= tagMit(l.tag).uebungen.length) return false;
    const u = tagMit(l.tag).uebungen[l.pos], d = l.entwurf, h = heute(u.id);
    if (bearbeitet !== null && h[bearbeitet] && d?.id === u.id && d.i === bearbeitet && ART[artVon(u)].felder.every((f) => d[f] > 0 || (f === 'kg' && u.koerper))) ART[artVon(u)].felder.forEach((f) => { h[bearbeitet][f] = d[f]; });
    l.pos = ziel; bearbeitet = null; l.entwurf = null;
    zeigeKarte(Math.sign(r));
    return true;
  }
  function wischen(karte) {
    let x0 = null, y0, dx = 0, t0, zieht;
    const federn = () => { const von = karte.style.transform || 'none'; karte.style.transform = ''; karte.animate([{ transform: von }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }); };
    karte.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button || e.target.closest('.wert button, input')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = e.timeStamp; zieht = false; });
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
    const ab = stand.laufend?.pause, s = ab ? Math.max(0, Math.floor((Date.now() - ab) / 1000)) : Infinity;
    p.textContent = s < PAUSE_ENDE ? `Pause ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '';
  }
  setInterval(ticke, 1000);

  function beenden() {
    const l = stand.laufend, uebungen = tagMit(l.tag)?.uebungen || [];
    const verwerfen = knopf('still rot', 'Training verwerfen', () => frage('Wirklich verwerfen?', 'Die Einträge von heute gehen verloren.', 'Verwerfen', () => { stand.laufend = null; bearbeitet = null; oeffne('home'); }));
    if (!Object.values(l.saetze).some((s) => s.length)) { oeffneBlatt('Noch nichts eingetragen', knopf('haupt', 'Weiter trainieren', schliessen), verwerfen); return; }
    const offen = uebungen.filter((u) => !fertigMit(u)).length;
    if (!offen) { abschliessen(); return; }
    oeffneBlatt('Training beenden?', el('p', 'leise', `${offen === 1 ? 'Eine Übung ist' : `${offen} Übungen sind`} noch offen. Dein Level steigt trotzdem.`),
      knopf('haupt', 'Beenden und speichern', () => { schliessen(); abschliessen(); }), knopf('neben', 'Weiter trainieren', schliessen), verwerfen);
  }
  function abschliessen() {
    const l = stand.laufend, bekannt = alleUebungen(), m = monatVon(Date.now());
    const reihe = [...new Set([...(tagMit(l.tag)?.uebungen || []).map((u) => u.id), ...Object.keys(l.saetze)])].filter((id) => heute(id).length);
    const uebungen = reihe.map((id) => ({ id, name: bekannt.get(id)?.name || 'Übung', koerper: !!bekannt.get(id)?.koerper, ...merkmale(bekannt.get(id)), saetze: l.saetze[id] }));
    const rekorde = uebungen.filter((u) => { const b = bester(verlauf(u.id)); return b && leistung(besterSatz(u.saetze, u), u) > b.v + 1e-9; }).length;
    const zielVorher = zielStand(m)?.geschafft;
    const staerker = uebungen.flatMap((u) => { const alt = letztesMal(u.id), s = besterSatz(u.saetze, u); return alt && gesteigert(alt.satz, s, u) ? [[u.name, plus(alt.satz, s, u), null, satzText(s, u)]] : []; });
    const erstes = !stand.trainings.length;
    stand.trainings.push({ id: neueId(), tag: l.tag, name: l.name, start: l.start, ende: Date.now(), uebungen });
    stand.laufend = null; bearbeitet = null; stand.seite = 'home';
    speichern(true); abgleich?.jetzt();   // gleich ins Konto, damit es in Grow steht
    $('meldung').classList.remove('da');
    kopf('');
    document.body.classList.remove('gescrollt', 'mit-zubehoer');
    $('zubehoer').hidden = true;
    leiste();
    ort = '';
    const box = el('section', 'ergebnis neu'), mitte = el('div', 'mittig'), raster = el('dl', 'raster');
    const von = (art) => uebungen.filter((u) => artVon(u) === art), anzahl = (l_) => l_.reduce((n, u) => n + u.saetze.length, 0);
    const kraftU = von('kraft'), laeufe = von('zeit'), strecken = von('strecke');
    const bewegt = kraftU.flatMap((u) => u.saetze).reduce((n, x) => n + x.kg * x.wdh, 0);
    // Strecken trägt man meist erst danach ein, dann zählt die eingetragene Dauer.
    const minuten = Math.max(1, Math.round((Date.now() - l.start) / 60000), Math.round(strecken.flatMap((u) => u.saetze).reduce((n, x) => n + x.min, 0)));
    const werte = kraftU.length + laeufe.length + strecken.length ? [['Dauer', String(minuten), 'Min.'], kraftU.length && ['Sätze', String(anzahl(kraftU))], laeufe.length && ['Läufe', String(anzahl(laeufe))],
      ...strecken.map((u) => [u.name, zahl(u.saetze[0].weg), einheit(u)]), strecken.length === 1 && ['Tempo', ...tempo(strecken[0].saetze[0], strecken[0])], bewegt > 0 && ['Bewegt', zahl(bewegt, 0), 'kg'], ['Bestwerte', String(rekorde)]].filter(Boolean) : [];
    if (werte.length % 2 && !rekorde) werte.pop(); // sonst bleibt eine Lücke im Raster
    mitte.append(ringe(), el('h2', '', `Level ${stand.trainings.length} erreicht`));
    if (!zielVorher && zielStand(m)?.geschafft) mitte.append(el('span', 'plus', 'Monatsziel geschafft'));
    werte.forEach(([k, v, e]) => { const d = el('div'), dd = el('dd'); dd.append(zahlText([[v, e]])); d.append(el('dt', '', k), dd); raster.append(d); });
    box.append(mitte);
    if (werte.length) box.append(platte(raster));
    if (staerker.length) box.append(abschnitt(`${staerker.length} ${staerker.length === 1 ? 'Übung' : 'Übungen'} gesteigert`, null, liste(staerker)));
    else if (erstes && werte.length) box.append(el('p', 'fussnote', 'Ab dem nächsten Mal siehst du hier, was du gesteigert hast.'));
    box.append(el('p', 'fussnote', `Als Nächstes: ${mitWann()}`), knopf('haupt', 'Fertig', () => oeffne('home')));
    buehne.replaceChildren(box);
    document.body.classList.add('fokus');
  }

  /* Konto: dasselbe wie in Grow. Der Baustein konto.js ist in beiden Apps gleich. Beim An- und Abmelden werden die
     Trainings auf dem Handy nie angefasst. Lädt der Baustein einmal nicht, startet die App trotzdem. */
  const brauchtKonto = () => !DEMO && !!window.Konto && !Konto.wer();
  function zeigeLogin(weiter) {
    kopf('');
    document.body.classList.add('fokus');
    const rolle = el('div', 'rolle'), platz = el('div');
    rolle.append(platz);
    if (imBrowser()) {   // Safari und Home-Bildschirm-App haben getrennte Speicher, sonst meldet man sich zweimal an
      const i = gruppe(tunZeile(zeichen(Z.teilen), 'Zuerst auf den Home-Bildschirm legen', installBlatt));
      i.style.marginTop = '18px';
      rolle.append(i);
    }
    buehne.replaceChildren(rolle);
    Konto.formular(platz, weiter);
  }
  function teilenBlatt() {
    const setze = (an) => async () => { try { await abgleich.setzeTeilen(an); schliessen(); if (stand.seite === 'plan') zeige(); melde(an ? 'Deine Freunde sehen es' : 'Nur du siehst es'); } catch { schliessen(); melde('Dafür brauchst du Internet', Z.achtung); } };
    oeffneBlatt('Gym-Daten mit Freunden teilen?', el('p', 'leise', 'Deine Freunde sehen in Grow dann dein Gewicht, deine Physik-Bilder und deine Trainings. Ändern kannst du das jederzeit unter Plan.'),
      knopf('haupt', 'Ja, teilen', setze(true)), knopf('neben', 'Nein, nur für mich', setze(false)));
  }
  function teilenZeile() {
    const li = el('li'), z = knopf('reihe', null, teilenBlatt), b = el('b', '', 'Mit Freunden teilen');
    b.append(el('small', '', 'Gewicht, Physik-Bilder und Trainings in Grow'));
    z.append(b, el('span', 'wert-rechts', abgleich.teilen() ? 'An' : 'Aus'), zeichen(Z.vor, 'pfeil'));
    li.append(z);
    return li;
  }
  function kontoTeil() {
    const ich = !DEMO && window.Konto?.wer();
    if (!ich) return el('div');
    const l = liste([[ich.name, null, null, ich.email]]), li = el('li');
    li.append(tunZeile(zeichen(Z.raus), 'Abmelden', () => frage('Abmelden?', 'Deine Trainings bleiben auf diesem Handy.', 'Abmelden', async () => { await abgleich?.leeren(); await Konto.abmelden(); location.reload(); })));
    if (abgleich?.laeuft()) l.append(teilenZeile());
    l.append(li);
    return abschnitt('Konto', null, l);
  }

  /* Plan */
  const zeigTag = () => $('offener-tag')?.scrollIntoView({ block: 'nearest' });
  function zeigePlan() {
    kopf('Plan', null, ['Tag hinzufügen', Z.plus, () => tagBlatt(null)]);
    // Immer nur ein Tag ist aufgeklappt, sonst wird die Seite bei vielen Tagen zu lang.
    const auf = tagMit(stand.planTag) || plan()[0];
    const tage = plan().map((t) => {
      if (t !== auf) {
        const g = liste([[t.name, null, () => { stand.planTag = t.id; speichern(); zeigePlan(); zeigTag(); }, t.uebungen.map((u) => u.name).join(', ') || 'Noch leer']]);
        g.classList.add('zugeklappt');
        g.querySelector('button').setAttribute('aria-expanded', false);
        return g;
      }
      const l = liste(t.uebungen.map((u, i) => [u.name, umfang(u), () => uebungBlatt(t.id, i)])), li = el('li'), aendern = knopf('link', 'Bearbeiten', () => tagBlatt(t.id));
      li.append(tunZeile(zeichen(Z.plus), 'Hinzufügen', () => waehleBlatt(t.id)));
      l.append(li);
      aendern.setAttribute('aria-label', `${t.name} bearbeiten`);
      const a = abschnitt(t.name, aendern, l);
      a.id = 'offener-tag';
      return a;
    });
    const datei = el('input'); datei.type = 'file'; datei.accept = '.json,application/json'; datei.hidden = true; datei.id = 'datei';
    datei.onchange = () => { if (datei.files[0]) einlesen(datei.files[0]); datei.value = ''; };
    zeigeSeite('plan', 'Plan', null, ...tage, kontoTeil(),
      abschnitt('Sicherung', null, gruppe(tunZeile(zeichen(Z.teilen), 'Exportieren', exportieren), tunZeile(zeichen(Z.laden), 'Einlesen', () => datei.click())), el('p', 'fussnote', !abgleich?.laeuft() ? 'Deine Trainings liegen nur auf diesem Handy. Sichere sie ab und zu als Datei.' : abgleich.offen() ? 'Noch nicht alles ist in deinem Konto. Sobald du Internet hast, geht es von selbst weiter.' : 'Alles ist auch in deinem Konto gesichert.'), datei));
  }
  function verschiebe(l, i, r) { [l[i], l[i + r]] = [l[i + r], l[i]]; }
  // Die Wochentage stehen im Namen des Tages, zum Beispiel „Laufen (Dienstag, Donnerstag)“. Angetippt werden sie hier.
  const TAGE = [...WOCHENTAGE.slice(1), WOCHENTAGE[0]].map((t) => t[0].toUpperCase() + t.slice(1));
  const tageIn = (text) => TAGE.filter((t) => text.toLowerCase().includes(t.toLowerCase()));
  const ohneTage = (text) => text.replace(/\s*\(([^)]*)\)\s*$/, (x, innen) => (innen.split(/,|und/).every((w) => TAGE.some((t) => t.toLowerCase() === w.trim().toLowerCase())) ? '' : x)).trim();
  function mitTagen(name, tage) {
    const drin = tageIn(name);
    if (drin.join() === tage.join()) return name;
    const n = drin.length ? name.replace(new RegExp(TAGE.join('|'), 'gi'), '').replace(/\(\s*,?\s*\)/g, '').replace(/\s+/g, ' ').trim() : name;
    return !n ? tage.join(', ') : tage.length ? `${n} (${tage.join(', ')})` : n;
  }
  function tagBlatt(id) {
    const i = plan().findIndex((t) => t.id === id), tag = plan()[i], an = new Set(tageIn(tag?.name || ''));
    const name = feld('Name', ohneTage(tag?.name || '')), fehler = el('p', 'fehler'), woche = el('div', 'tagewahl');
    const zeigTage = () => woche.replaceChildren(...TAGE.map((t) => { const b = knopf('', t.slice(0, 2), () => { if (!an.delete(t)) an.add(t); b.setAttribute('aria-pressed', an.has(t)); }); b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', an.has(t)); return b; }));
    name.i.oninput = () => { fehler.textContent = ''; const neu = tageIn(name.i.value).filter((t) => !an.has(t)); if (neu.length) { neu.forEach((t) => an.add(t)); zeigTage(); } };
    zeigTage();
    const rum = (r) => { const b = knopf('neben', r < 0 ? 'Weiter vor' : 'Weiter zurück', () => { verschiebe(planAendern(), i, r); speichern(); zeigePlan(); schliessen(); }); b.disabled = !plan()[i + r]; return b; };
    oeffneBlatt(tag ? 'Tag ändern' : 'Neuer Tag', gruppe(name.l), woche, el('p', 'leise', 'An diesen Tagen schlägt dir die App das Training vor. Du kannst es trotzdem jederzeit starten.'), fehler, knopf('haupt', 'Speichern', () => {
      const n = mitTagen(name.i.value.trim(), TAGE.filter((t) => an.has(t)));
      if (!n) { fehler.textContent = 'Der Tag braucht einen Namen.'; return; }
      const p = planAendern();
      if (tag) { p[i].name = n; if (stand.laufend?.tag === id) stand.laufend.name = n; } else { const t = { id: neueId(), name: n, uebungen: [] }; p.push(t); stand.planTag = t.id; }
      speichern(); zeigePlan(); schliessen();
      zeigTag();
    }), tag && plan().length > 1 && paar(rum(-1), rum(1)), tag && plan().length > 1 && knopf('still rot', 'Tag löschen', () => {
      if (stand.laufend?.tag === id) { fehler.textContent = 'Dieses Training läuft gerade. Erst beenden, dann löschen.'; return; }
      frage(`${tag.name} löschen?`, 'Dein Verlauf bleibt erhalten.', 'Löschen', () => { planAendern().splice(i, 1); stand.planTag = null; speichern(); zeigePlan(); });
    }));
  }
  // Was soll an dem Tag dazu? Bekannte Sportarten sind mit einem Tipp drin.
  function waehleBlatt(tagId) {
    const da = tagMit(tagId).uebungen;
    const sport = INHALT.sport.filter((x) => !da.some((u) => u.id === x.id)).map((x) => [x.titel || x.name, ART[x.art].kurz, () => (hatSaetze(x) ? uebungBlatt(tagId, null, x) : fuegeHinzu(tagId, x))]);
    oeffneBlatt('Hinzufügen', liste([['Kraftübung', ART.kraft.kurz, () => uebungBlatt(tagId, null)], ...sport, ['Etwas anderes', 'Du wählst', () => uebungBlatt(tagId, null, { art: 'haken', frei: true })]]));
  }
  const planWerte = (u) => ({ saetze: u.saetze || 1, von: 1, bis: 1, schritt: u.schritt || 1, ...merkmale(u) });
  function fuegeHinzu(tagId, x) {
    planAendern();
    tagMit(tagId).uebungen.push({ id: x.id, name: alleUebungen().get(x.id)?.name || x.name, ...planWerte(x) });
    speichern(); zeigePlan(); schliessen(); melde(`${x.name} ist dabei`);
  }
  // neu: Vorgaben für einen neuen Eintrag. frei: Name und Art wählt man selbst.
  function uebungBlatt(tagId, i, neu = {}) {
    const liste_ = tagMit(tagId).uebungen, u = i === null ? null : liste_[i], art = artVon(u || neu), kraftArt = art === 'kraft';
    const name = feld('Name', u?.name || neu.name || ''), fehler = el('p', 'fehler');
    const s = feld(kraftArt ? 'Sätze' : 'Läufe', u?.saetze ?? neu.saetze ?? (kraftArt ? 2 : 6), 'numeric'), schritt = feld('Schritt in kg', u?.schritt ?? 2.5, 'decimal');
    const was = !u && neu.frei && auswahl('Eintragen', [['haken', 'Nur abhaken'], ['zeit', 'Zeit'], ['strecke', 'Strecke und Dauer']], art);
    if (was) was.s.onchange = () => uebungBlatt(tagId, null, { ...neu, art: was.s.value, name: name.i.value });
    const mass = was && art === 'strecke' && auswahl('Strecke in', [['km', 'Kilometer'], ['m', 'Meter']], 'km');
    const von = feld('Wdh. von', u?.von ?? 6, 'numeric'), bisF = feld('Wdh. bis', u?.bis ?? 8, 'numeric');
    const haken = el('label', 'feld haken'), k = el('input'); k.type = 'checkbox'; k.checked = !!u?.koerper; haken.append(el('span', '', 'Mit dem eigenen Körper'), k);
    if (!u && kraftArt) {
      const dl = el('datalist'); dl.id = 'bekannte';
      dl.append(...[...alleUebungen().values()].filter(istKraft).map((x) => { const o = el('option'); o.value = x.name; return o; }));
      name.i.setAttribute('list', 'bekannte'); name.l.append(dl);
    }
    const rum = (r) => { const b = knopf('neben', r < 0 ? 'Nach oben' : 'Nach unten', () => { const l = stand.laufend; planAendern(); const ue = tagMit(tagId).uebungen; const hier = l?.tag === tagId ? ue[l.pos] : null; verschiebe(ue, i, r); if (hier) l.pos = ue.indexOf(hier); speichern(); zeigePlan(); schliessen(); }); b.disabled = !liste_[i + r]; return b; };
    oeffneBlatt(u ? `${kraftArt ? 'Übung' : 'Eintrag'} ändern` : kraftArt ? 'Neue Übung' : neu.titel || 'Etwas anderes', gruppe(name.l, was && was.l, mass && mass.l), u && (kraftArt || art === 'zeit') && el('p', 'leise', 'Willst du eine andere Übung machen? Dann lösche diese und lege eine neue an, sonst vermischt sich der Verlauf.'),
      kraftArt ? gruppe(s.l, von.l, bisF.l) : art === 'zeit' && gruppe(s.l), kraftArt && gruppe(schritt.l, haken), art === 'zeit' && !u && el('p', 'leise', 'Schreib die Strecke in den Namen, zum Beispiel „Sprint 40 m“. So werden nur gleiche Strecken verglichen.'), fehler, knopf('haupt', 'Speichern', () => {
        const n = name.i.value.trim(), w = kraftArt ? { saetze: s.zahl(), von: von.zahl(), bis: bisF.zahl(), schritt: schritt.zahl(), koerper: k.checked }
          : { ...planWerte(u || { ...neu, ...(mass && { einheit: mass.s.value, schritt: mass.s.value === 'm' ? 50 : 0.5 }) }), saetze: art === 'zeit' ? s.zahl() : 1, koerper: false };
        const ganz = (v, max) => Number.isInteger(v) && v >= 1 && v <= max;
        const bekannt = [...alleUebungen().values()].find((x) => x.name.toLowerCase() === n.toLowerCase());
        const f = !n ? (kraftArt ? 'Die Übung braucht einen Namen.' : 'Der Eintrag braucht einen Namen.') : bekannt && artVon(bekannt) !== art ? 'Den Namen gibt es schon bei einer anderen Art von Übung.' : !ganz(w.saetze, kraftArt ? 10 : 30) ? `${kraftArt ? 'Sätze: 1 bis 10' : 'Läufe: 1 bis 30'}.` : !ganz(w.von, 100) || !ganz(w.bis, 100) || w.von > w.bis ? 'Prüfe die Wiederholungen.' : !(w.schritt > 0 && w.schritt <= 50) ? 'Prüfe den Schritt.'
          : u && bekannt && bekannt.id !== u.id ? 'Diese Übung gibt es schon. Lösche diese und füge die andere hinzu.' : !u && bekannt && liste_.some((x) => x.id === bekannt.id) ? 'Diese Übung ist an dem Tag schon drin.' : '';
        fehler.textContent = f;
        if (f) return;
        const p = planAendern(), ue = p.find((t) => t.id === tagId).uebungen;
        const id = u?.id || bekannt?.id || neueId();
        if (u) Object.assign(ue[i], w); else ue.push({ id, ...w, ...merkmale(bekannt) });
        // Name und Art gelten überall, wo die Übung vorkommt.
        p.forEach((t) => t.uebungen.forEach((x) => { if (x.id === id) Object.assign(x, { name: u ? n : bekannt?.name || n, koerper: w.koerper }); }));
        stand.trainings.forEach((t) => t.uebungen.forEach((x) => { if (x.id === id) Object.assign(x, { name: u ? n : x.name, koerper: w.koerper }); }));
        speichern(); zeigePlan(); schliessen();
      }), u && paar(rum(-1), rum(1)), u && knopf('still rot', kraftArt ? 'Übung löschen' : 'Eintrag löschen', () => frage(`${u.name} löschen?`, 'Sie verschwindet aus diesem Tag. Dein Verlauf bleibt erhalten.', 'Löschen', () => {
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
    frage('Sicherung einlesen?', `In der Datei: ${neu.trainings.length} Trainings. Auf dem Handy: ${stand.trainings.length}. Der Stand auf dem Handy wird ersetzt.${abgleich?.laeuft() ? ' Was in deinem Konto liegt, bleibt und kommt dazu.' : ''}`, 'Ersetzen', () => { stand = neu; bearbeitet = null; oeffne('home'); abgleich?.neuEingelesen(); melde('Eingelesen'); });
  }

  /* Graphen: eine Reihe, eine Farbe, eine Achse */
  const svg = (tag, attr, text) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const a in attr) n.setAttribute(a, attr[a]); if (text != null) n.textContent = text; return n; };
  function schritte(min, max) {
    const roh_ = Math.max((max - min) / 3, 0.1), p = 10 ** Math.floor(Math.log10(roh_)), s = (p < 1 ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10]).map((x) => x * p).find((x) => x >= roh_);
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
  function saeulen(monat, zaehle = (m) => imMonat(m).length, was = 'Trainings') {
    const box = el('div', 'graph'), W = breite(), H = 150, u = 26, n = 6;
    const daten = Array.from({ length: n }, (_, i) => { const m = monatPlus(monat, i - n + 1); return { m, v: zaehle(m) }; });
    const max = Math.max(1, ...daten.map((d) => d.v)), feldB = W / n, b = 34;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': `${was} pro Monat: ` + daten.map((d) => `${monatName(d.m, { month: 'long' })} ${d.v}`).join(', ') });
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
  function wochenGraph(alleW, alles, u_, waehle) {
    const box = el('div', 'graph'), W = breite(), H = 292, letzte = alleW.at(-1).w;
    const spanne = wochenAbstand(alleW[0].w, letzte) + 1, n = alles ? Math.max(8, spanne) : 8;
    const start = spanne <= n ? alleW[0].w : tagePlus(letzte, -7 * (n - 1));
    const da = alleW.filter((p) => p.w >= start), sp = W / n;
    const x = (p) => sp * (wochenAbstand(start, p.w) + 0.5);
    const kg = da.map((p) => p.satz.kg), min = Math.min(...kg), max = Math.max(...kg), mw = Math.max(...da.map((p) => p.satz.wdh));
    const yk = (v) => (max === min ? 88 : 118 - ((v - min) / (max - min)) * 62), yw = (v) => (v / mw) * 58;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', tabindex: 0, 'aria-label': `Bester Satz pro Woche: ${da.map((p) => `${wochenText(p.w)} ${satzText(p.satz, u_)}`).join('; ')}` });
    const band = svg('rect', { class: 'band', y: 26, height: H - 26, width: Math.max(sp, 30), rx: 14 });
    s.append(band, svg('text', { class: 'titel', x: 0, y: 14 }, u_.koerper ? 'Zusatzgewicht in kg' : 'Gewicht in kg'), svg('text', { class: 'titel', x: 0, y: 160 }, 'Wiederholungen'),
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
    const erster = stand.trainings[0] ? monatVon(stand.trainings[0].ende) : jetzt;
    const nav = el('div', 'monat'), geheM = (n) => { monat = monatPlus(m, n); zeigeFortschritt(); };
    const zur = knopf('', null, () => geheM(-1)), vor = knopf('', null, () => geheM(1));
    zur.append(zeichen(Z.zurueck)); vor.append(zeichen(Z.vor));
    zur.setAttribute('aria-label', 'Voriger Monat'); vor.setAttribute('aria-label', 'Nächster Monat');
    zur.disabled = m <= erster; vor.disabled = m >= jetzt;
    nav.append(el('h2', '', monatName(m)), zur, vor);
    const hier = imMonat(m), vergleich = monatsVergleich(m), rekorde = vergleich.filter((v) => v.bestwert && istKraft(v.u)).length;
    const g = bis(gesamtstaerke(), monatStart(monatPlus(m, 1))), z = zielStand(m);
    const setzen = (name, fuer = m) => knopf(z ? 'link' : 'neben', name, () => zielBlatt(fuer));
    const teile = [nav];
    if (gesamtstaerke().length) {
      const [wert, einheit] = prozent(monatsPlus(m)).split(' ');
      teile.push(platte(marke(voll(V.blitz), 'Kraft'), zahlText([[wert, einheit]], 'riesig'), el('p', 'leise', m === erster ? 'seit deinem ersten Training' : `gegenüber ${monatName(monatPlus(m, -1), { month: 'long' })}${rekorde ? `, ${rekorde} ${rekorde === 1 ? 'Bestwert' : 'Bestwerte'}` : ''}`),
        linie(g, prozent, 'Kraft aller Übungen seit dem Start', (p) => `${prozent(p.v)} seit dem Start`)));
    } else if (mitKraft()) teile.push(platte(marke(voll(V.blitz), 'Kraft'), el('p', 'leise', 'Nach deinem ersten Training siehst du hier jeden Monat, wie viel stärker du geworden bist.')));
    const zielKarte = platte(marke(zeichen(Z.ziel), z ? zielTitel(z.z) : mitKraft() ? 'Kraftziel' : 'Monatsziel', z && m === jetzt ? setzen('Ziel ändern') : null));
    if (z) {
      const k = el('div', 'zielkopf'), b = el('div', 'balken'), f = el('span');
      f.style.transform = `scaleX(${z.anteil})`;
      b.append(f);
      k.append(el('b', '', z.z.name), zahlText([[String(Math.round(z.anteil * 100)), '%']]));
      zielKarte.append(k, b, el('p', 'leise', !z.z.uebung ? `${z.trainings} von ${z.z.trainings} geschafft` : z.geschafft ? `${satzText(z.z, z.z)} geschafft` : `Ziel ${satzText(z.z, z.z)}${z.jetzt ? `, bisher ${satzText(z.jetzt, z.z)}` : ''}`));
    } else if (m === jetzt) {
      zielKarte.append(el('p', 'leise', mitKraft() ? 'Such dir eine Übung und ein Gewicht aus, das du in einem Monat schaffen willst.' : 'Nimm dir vor, was du in einem Monat schaffen willst.'));
      const fuer = zielMonat(stand.ziele);
      if (!stand.ziele[fuer]) { const b = setzen(`Ziel für ${monatName(fuer, { month: 'long' })} setzen`, fuer); b.style.marginTop = '12px'; zielKarte.append(b); }
    }
    else zielKarte.append(el('p', 'leise', 'In diesem Monat gab es kein Ziel.'));
    const n1 = monatPlus(m, 1), kommt = m === jetzt && stand.ziele[n1];
    if (kommt) zielKarte.append(geplantZeile(n1, kommt.uebung ? `${kommt.name}, ${satzText(kommt, kommt)}` : `${kommt.trainings} Trainings`, () => zielBlatt(n1)));
    teile.push(zielKarte);
    if (stand.trainings.length) teile.push(platte(marke(voll(V.hantel), 'Trainings'), zahlText([[String(hier.length), stand.ziele[m] ? `von ${stand.ziele[m].trainings}` : `im ${mName}`]], 'riesig'), saeulen(m)));
    if (vergleich.length) teile.push(abschnitt(vergleich.every((v) => istKraft(v.u)) ? 'Kraft je Übung' : 'Übung für Übung', null, liste(vergleich.map(monatsZeile)), vergleich.some((v) => hatSaetze(v.u)) && el('p', 'fussnote', m === erster ? 'Verglichen mit deinem ersten Mal' : 'Verglichen mit deinem Bestwert davor')));
    if (hier.length) teile.push(abschnitt('Alle Trainings', null, liste([...hier].reverse().map((t) => [t.name, datum(t.ende), () => trainingBlatt(t)]))));
    return teile;
  }
  function monatsZeile({ u, hier, jetzt, basis, plus: mehr, erst }) {
    const zeile = (wert, klein) => [u.name, wert, () => zurUebung(u.id), klein], mal = `${hier.length}-mal`;
    if (u.art === 'haken') return zeile(mal);
    if (u.art === 'strecke') return zeile(`${zahl(hier.reduce((n, p) => n + p.saetze.reduce((k, s) => k + s.weg, 0), 0))} ${einheit(u)}`, `${mal}, am weitesten ${zahl(jetzt.satz.weg)} ${einheit(u)}`);
    return zeile(erst ? 'Neu' : u.art === 'zeit' ? plusText(basis.satz, jetzt.satz, u) : prozent(mehr), satzText(jetzt.satz, u));
  }
  function trainingBlatt(t) {
    oeffneBlatt(t.name, el('p', 'leise', datum(t.ende, { weekday: 'long', day: 'numeric', month: 'long' })), liste(t.uebungen.map((u, i) => [u.name, u.saetze.map((s) => satzText(s, u)).join('\n'), () => saetzeBlatt(t, i)])), el('p', 'fussnote', 'Vertippt? Tippe auf die Übung.'),
      knopf('still rot', 'Training löschen', () => frage('Training löschen?', 'Die Einträge sind dann weg und dein Level sinkt um eins.', 'Löschen', () => { stand.trainings = stand.trainings.filter((x) => x !== t); if (t.id) abgleich?.weg('app_trainings', t.id); speichern(); zeigeFortschritt(); })));
    blatt.querySelectorAll('.wert-rechts').forEach((s) => { s.style.whiteSpace = 'pre-line'; });
  }
  // Übung in einem fertigen Training ändern. Der Abgleich kann die Listen darin austauschen, darum immer über t.uebungen[i] gehen.
  const geaendert = (t, text) => { speichern(); zeige(); trainingBlatt(t); melde(text); };
  function saetzeBlatt(t, i) {
    const u = t.uebungen[i], viele = hatSaetze(u), satzName = (j) => `${ART[artVon(u)].satz} ${j + 1}`;
    if (!viele && artVon(u) !== 'haken') { satzBlatt(t, i, 0); return; }
    oeffneBlatt(u.name, el('p', 'leise', `${t.name}, ${datum(t.ende)}`), viele && liste(u.saetze.map((s, j) => [satzName(j), satzText(s, u), () => satzBlatt(t, i, j)])),
      viele && knopf('still', `Noch ein ${ART[artVon(u)].satz}`, () => satzBlatt(t, i, u.saetze.length)), uebungWeg(t, i), knopf('still', 'Zurück zum Training', () => trainingBlatt(t)));
  }
  const uebungWeg = (t, i) => t.uebungen.length > 1 && knopf('still rot', 'Übung löschen', () => frage(`${t.uebungen[i].name} löschen?`, 'Sie verschwindet nur aus diesem Training.', 'Löschen', () => { t.uebungen.splice(i, 1); geaendert(t, 'Gelöscht'); }));
  function satzBlatt(t, i, j) {
    const u = t.uebungen[i], art = artVon(u), alt = u.saetze[j], vorlage = alt || u.saetze.at(-1), viele = hatSaetze(u), fehler = el('p', 'fehler');
    const teile = { kg: [u.koerper ? 'kg extra' : 'kg', u.schritt || 1], wdh: ['Wdh.', 1], zeit: ['s', 0.1], weg: [einheit(u), u.schritt || 1], min: ['min', 1] }, d = Object.fromEntries(ART[art].felder.map((f) => [f, vorlage?.[f] ?? 0]));
    oeffneBlatt(viele ? `${u.name}, ${ART[art].satz} ${j + 1}` : u.name, el('p', 'leise', `${t.name}, ${datum(t.ende)}`), gruppe(...ART[art].felder.map((f) => steller(teile[f][0], d, f, teile[f][1]))), fehler, knopf('haupt', 'Speichern', () => {
      const fehlt = ART[art].felder.find((f) => !(d[f] > 0) && !(f === 'kg' && u.koerper));
      if (fehlt) { fehler.textContent = FELD[fehlt].fehlt; return; }
      t.uebungen[i].saetze[j] = { ...alt, ...(art === 'kraft' ? {} : { kg: 0, wdh: 1 }), ...d };
      geaendert(t, alt ? 'Geändert' : 'Eingetragen');
    }), viele && alt && u.saetze.length > 1 ? knopf('still rot', `${ART[art].satz} löschen`, () => { t.uebungen[i].saetze.splice(j, 1); geaendert(t, 'Gelöscht'); }) : !viele && uebungWeg(t, i));
  }
  function zielBlatt(m) {
    const alt = stand.ziele[m], alle = alleUebungen();
    if (alt?.uebung && !alle.has(alt.uebung)) alle.set(alt.uebung, { ...merkmale(alt), id: alt.uebung, name: alt.name, koerper: alt.koerper });
    const messbar = [...alle.values()].filter((u) => artVon(u) !== 'haken');
    const erste = alt?.uebung || plan().flatMap((t) => t.uebungen).find((u) => artVon(u) !== 'haken')?.id || messbar[0]?.id;
    const monatW = monatWahl(m, zielBlatt), w = erste && auswahl('Übung', messbar.map((u) => [u.id, u.name]), erste);
    const felder = { kg: feld('Gewicht in kg', 0, 'decimal'), wdh: feld('Wiederholungen', 8, 'numeric'), zeit: feld('Zeit in Sekunden', 0, 'decimal'), weg: feld('Strecke', 0, 'decimal') };
    const anz = feld('Trainings im Monat', alt?.trainings ?? proMonat(), 'numeric'), info = el('p', 'leise'), fehler = el('p', 'fehler');
    const gefragt = (u) => (u.art === 'strecke' ? ['weg'] : ART[artVon(u)].felder); // bei Strecken zählt nur, wie weit
    const fuelle = () => {
      const u = alle.get(w.s.value), b = bester(verlauf(u.id)), passt = alt?.uebung === u.id, { kg, wdh, zeit, weg } = felder;
      for (const f in felder) felder[f].l.hidden = !gefragt(u).includes(f);
      kg.l.firstChild.textContent = u.koerper ? 'Zusatzgewicht in kg' : 'Gewicht in kg';
      weg.l.firstChild.textContent = `Strecke in ${einheit(u)}`;
      const text = (v) => zahl(v).replace(/\./g, '');
      kg.i.value = passt ? text(alt.kg) : b ? text(b.satz.kg + (u.schritt || 2.5)) : u.koerper ? '0' : '';
      wdh.i.value = passt ? alt.wdh : u.bis || 8;
      zeit.i.value = passt ? text(alt.zeit) : b ? text(b.satz.zeit * 0.98) : '';
      weg.i.value = passt ? text(alt.weg) : b ? text(b.satz.weg + (u.schritt || 1)) : '';
      info.textContent = b ? `${istKraft(u) ? 'Dein Bestwert' : 'Bisher am besten'}: ${satzText(b.satz, u)}` : 'Zu dieser Übung hast du noch keine Einträge.';
    };
    if (w) { w.s.onchange = fuelle; fuelle(); }
    oeffneBlatt(`Ziel für ${monatName(m, { month: 'long' })}`, gruppe(monatW.l, w && w.l, ...(w ? Object.values(felder).map((f) => f.l) : [])), w && info, gruppe(anz.l), fehler, knopf('haupt', 'Speichern', () => {
      const u = w ? alle.get(w.s.value) : null, z = { uebung: u?.id || null, name: u?.name || 'Trainings', koerper: !!u?.koerper, kg: 0, wdh: 1, trainings: anz.zahl(), ...merkmale(u) };
      if (u) gefragt(u).forEach((f) => { z[f] = felder[f].zahl(); });
      const f = u && istKraft(u) && (!(z.kg >= 0 && z.kg <= 999) || (!z.kg && !z.koerper)) ? 'Trag ein Gewicht ein.' : !(Number.isInteger(z.wdh) && z.wdh >= 1 && z.wdh <= 200) ? 'Prüfe die Wiederholungen.'
        : 'zeit' in z && !(z.zeit > 0 && z.zeit <= FELD.zeit.max) ? 'Trag eine Zeit ein.' : 'weg' in z && !(z.weg > 0 && z.weg <= FELD.weg.max) ? 'Trag eine Strecke ein.' : !(Number.isInteger(z.trainings) && z.trainings >= 1 && z.trainings <= 31) ? 'Trainings: 1 bis 31.' : '';
      fehler.textContent = f;
      if (f) return;
      const v = u ? verlauf(u.id) : [];
      z.basis = (bester(bis(v, monatStart(m))) || v[0])?.v || 0; // Stand am Monatsanfang
      stand.ziele[m] = z;
      speichern(); schliessen(); zeige();
    }), alt && knopf('still rot', 'Ziel löschen', () => { delete stand.ziele[m]; speichern(); schliessen(); zeige(); }));
  }
  function uebungListe() {
    const alle = alleUebungen(), ids = [...new Set([...plan().flatMap((t) => t.uebungen.map((u) => u.id)), ...alle.keys()])];
    const verlaufDa = new Set(stand.trainings.flatMap((t) => t.uebungen.map((u) => u.id)));
    ids.sort((a, b) => verlaufDa.has(b) - verlaufDa.has(a)); // Übungen ohne Eintrag ans Ende
    if (!ids.length) return [platte(el('p', 'leise', 'Noch keine Übungen im Plan.'))];
    return [liste(ids.map((id) => {
      const u = alle.get(id), w = wochen(id);
      if (!w.length) return [u.name, null, () => zurUebung(id), 'Noch kein Eintrag'];
      if (u.art === 'haken') { const v = verlauf(id); return [u.name, `${v.length}-mal`, () => zurUebung(id), `Zuletzt ${vorTagen(v.at(-1).t)}`]; }
      return [u.name, w.length > 1 ? plusKurz(w[0].satz, w.at(-1).satz, u) : el('span', 'plus gleich', 'Neu'), () => zurUebung(id), satzText(w.at(-1).satz, u), funke(w)];
    })), el('p', 'fussnote', 'Steigerung seit deinem Start')];
  }
  // In der Liste nur das Wichtigste: kg, und nur wenn das Gewicht gleich ist, die Wiederholungen.
  const plusKurz = (a, b, u) => (a.kg !== b.kg ? plus({ kg: a.kg, wdh: b.wdh }, b, u) : plus(a, b, u));
  const fakt = (k, z, klein) => { const d = el('section', 'platte'); d.style.margin = 0; d.append(el('p', 'leise', k), z, el('p', 'leise', klein)); return d; };
  const zweiFakten = (...n) => { const z = el('div', 'zwei'); z.style.marginTop = '12px'; z.append(...n); return z; };
  // Alles außer Kraft: ein Graph über alle Trainings.
  function sportSeite(u, v, b) {
    const tag = (p) => datum(p.t, { day: 'numeric', month: 'long' }), letzter = v.at(-1), erster = v[0], neuer = v.length > 1;
    if (u.art === 'haken') {
      const zaehle = (m) => v.filter((p) => monatVon(p.t) === m).length, m = monatVon(Date.now());
      return [platte(marke(zeichen(Z.haken), monatName(m, { month: 'long' })), zahlText([[`${zaehle(m)}-mal`]], 'riesig'), saeulen(m, zaehle, u.name)),
        abschnitt('Zuletzt', null, liste(v.slice(-12).reverse().map((p) => [datum(p.t, { weekday: 'long', day: 'numeric', month: 'long' })])))];
    }
    const lauf = u.art === 'zeit', lesen = el('div', 'lesen');
    lesen.style.minHeight = 0;
    lesen.append(el('span', 'leise', `Zuletzt, ${tag(letzter)}`), satzZahl(letzter.satz, u, 'riesig'));
    if (!lauf) lesen.append(el('span', 'leise', `${zahl(letzter.satz.min)} min, ${tempo(letzter.satz, u).join(' ')}`));
    lesen.append(neuer ? plus(v.at(-2).satz, letzter.satz, u, ' zum letzten Mal') : el('span', 'plus gleich', 'Dein Start'));
    const schnell = lauf ? null : v.reduce((a, p) => (p.satz.weg / p.satz.min > a.satz.weg / a.satz.min ? p : a));
    return [platte(lesen, linie(v.map((p) => ({ t: p.t, v: lauf ? p.satz.zeit : p.satz.weg })), lauf ? zeitText : (x) => `${zahl(x)} ${einheit(u)}`, lauf ? 'Schnellster Lauf pro Training' : 'Strecke pro Training', (p) => (lauf ? zeitText(p.v) : `${zahl(p.v)} ${einheit(u)}`))),
      lauf ? zweiFakten(fakt('Bestzeit', satzZahl(b.satz, u), tag(b)), fakt('Seit dem Start', zahlText([[neuer ? plusText(erster.satz, letzter.satz, u) : 'Neu']]), `von ${satzText(erster.satz, u)}`))
        : zweiFakten(fakt('Am weitesten', satzZahl(b.satz, u), tag(b)), fakt('Bestes Tempo', zahlText([tempo(schnell.satz, u)]), tag(schnell))),
      abschnitt('Alle Trainings', null, liste(v.map((p, i) => [satzText(p.satz, u), lauf ? (i ? plus(v[i - 1].satz, p.satz, u) : el('span', 'plus gleich', 'Start')) : tempo(p.satz, u).join(' '), null, tag(p)]).reverse()),
        lauf && el('p', 'fussnote', 'Es zählt immer dein schnellster Lauf. Je tiefer die Linie, desto schneller bist du.'))];
  }
  function uebungSeite(u) {
    const w = wochen(u.id), v = verlauf(u.id), b = bester(v);
    if (b && !istKraft(u)) return sportSeite(u, v, b);
    if (!b) { const p = platte(el('p', '', istKraft(u) ? 'Nach dem ersten Training siehst du hier jede Woche dein Gewicht und deine Wiederholungen.' : 'Nach dem ersten Training siehst du hier deinen Verlauf.'), knopf('haupt', 'Zum Training', () => oeffne('training'))); p.classList.add('leer'); return [p]; }
    const lesen = el('div', 'lesen');
    const waehle = (p) => {
      const davor = w[w.indexOf(p) - 1];
      lesen.replaceChildren(el('span', 'leise', p.w === montag(Date.now()) ? 'Diese Woche' : `Woche ${wochenText(p.w)}`), satzZahl(p.satz, u, 'riesig'),
        davor ? plus(davor.satz, p.satz, u, wochenAbstand(davor.w, p.w) === 1 ? ' zur Vorwoche' : ' zum letzten Mal') : el('span', 'plus gleich', 'Dein Start'),
        el('span', 'leise', `Alle Sätze: ${p.saetze.map((s) => satzText(s, u)).join(' | ')}`));
    };
    const spanne = wochenAbstand(w[0].w, w.at(-1).w) + 1, graph = wochenGraph(w, graphAlles, u, waehle);
    const erster = w[0].satz, jetzt = w.at(-1).satz, dkg = jetzt.kg - erster.kg, dw = jetzt.wdh - erster.wdh, vz = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${zahl(Math.abs(n))}`;
    const zwei = zweiFakten(fakt('Bestwert', satzZahl(b.satz, u), datum(b.t, { day: 'numeric', month: 'long' })), fakt('Seit dem Start', zahlText(dkg || !dw ? [[vz(dkg), 'kg']] : [[vz(dw), 'Wdh.']]), `von ${satzText(erster, u)}`));
    return [spanne > 8 && umschalter({ acht: '8 Wochen', alles: 'Alle' }, graphAlles ? 'alles' : 'acht', (x) => { graphAlles = x === 'alles'; zeigeFortschritt(); }),
      platte(lesen, graph), zwei,
      abschnitt('Woche für Woche', null, liste(w.map((p, i) => [satzText(p.satz, u), i ? plus(w[i - 1].satz, p.satz, u) : el('span', 'plus gleich', 'Start'), null, wochenText(p.w)]).reverse())),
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
    const d = { kg: ziel?.kg ?? davor?.kg ?? gewicht() }, feld_ = steller('kg', d, 'kg', 0.1, davor, richtung(monatVon(ziel?.t ?? Date.now()))), fehler = el('p', 'fehler');
    oeffneBlatt(eintrag ? datum(eintrag.t, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Gewicht heute', gruppe(feld_), fehler, knopf('haupt', 'Speichern', () => {
      const kg = Math.round(d.kg * 10) / 10, m = monatVon(ziel?.t ?? Date.now()), vorher = wiegeStand(m)?.geschafft;
      if (!(kg >= 30 && kg <= 250)) { fehler.textContent = 'Trag 30 bis 250 kg ein.'; return; }
      if (ziel) ziel.kg = kg; else { const t = Date.now(), am = tagText(t); stand.wiegen.push({ t, kg, am }); abgleich?.zurueck('app_gewicht', am); }
      speichern(); schliessen(); zeige();
      const diff = davor ? Math.round((kg - davor.kg) * 10) / 10 : 0;
      if (!vorher && wiegeStand(m)?.geschafft) melde(`${zielName(wiegeStand(m).plus)} geschafft`);
      else if (diff * richtung(m) > 0) melde(mitZeichen(diff, 'kg'), diff > 0 ? Z.hoch : Z.tief);
      else melde('Eingetragen');
    }), ziel && knopf('still rot', 'Eintrag löschen', () => { stand.wiegen.splice(stand.wiegen.indexOf(ziel), 1); abgleich?.weg('app_gewicht', ziel.am || tagText(ziel.t)); speichern(); schliessen(); zeige(); }));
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
  function gewichtKarte(m) {
    const g = wiegeStand(m), n1 = monatPlus(m, 1), name = monatName(m, { month: 'long' });
    const karte = platte(marke(zeichen(Z.ziel), g?.plus ? zielName(g.plus) : 'Gewichtsziel', g?.plus ? knopf('link', 'Ziel ändern', () => wiegeZielBlatt(m)) : null));
    if (g?.start && g.plus) karte.append(zahlText([[g.diff ? mitZeichen(g.diff, 'kg').split(' ')[0] : '0', `von ${mitZeichen(g.plus, 'kg')}`]], 'riesig'));
    if (g?.plus) {
      const b = el('div', 'balken'), f = el('span');
      f.style.transform = `scaleX(${g.anteil})`; b.append(f);
      karte.append(b, el('p', 'leise', !g.start ? `${name}: ${mitZeichen(g.plus, 'kg')}. Trag dein Gewicht ein, dann geht es los.` : g.geschafft ? `${name} geschafft: von ${zahl(g.start.kg, 1)} auf ${kgText(g.jetzt.kg)}` : `${name}: von ${zahl(g.start.kg, 1)} auf ${kgText(g.start.kg + g.plus)}, jetzt ${kgText(g.jetzt.kg)}`));
      if (g.start && !g.geschafft) karte.append(el('p', 'leise', nochZeit(m, Math.abs(g.plus - g.diff))));
    } else {
      const fuer = zielMonat(stand.wiegeZiele);
      karte.append(el('p', 'leise', 'Nimm dir vor, wie viel du in einem Monat zunehmen oder abnehmen willst.'));
      if (!stand.wiegeZiele[fuer]) { const b = knopf('neben', `Ziel für ${monatName(fuer, { month: 'long' })} setzen`, () => wiegeZielBlatt(fuer)); b.style.marginTop = '12px'; karte.append(b); }
    }
    if (stand.wiegeZiele[n1]) karte.append(geplantZeile(n1, `${zahl(stand.wiegeZiele[n1].plus)} kg ${stand.wiegeZiele[n1].ab ? 'abnehmen' : 'zunehmen'}`, () => wiegeZielBlatt(n1)));
    return karte;
  }
  /* Formbild: eins im Monat. Zu sehen auch im Profil in Grow. */
  function bildWahl(klasse, text) {
    const l = el('label', klasse, text), i = el('input');
    i.type = 'file'; i.accept = 'image/*'; i.className = 'dateifeld';
    i.onchange = async () => {
      const d = i.files[0];
      if (!d) return;
      l.classList.add('wartet');
      try { await abgleich.formDazu(d); if (blatt.open) schliessen(); zeige(); melde('Gespeichert'); } catch { l.classList.remove('wartet'); i.value = ''; melde('Dieses Bild lässt sich nicht öffnen', Z.achtung); }
    };
    l.append(i);
    return l;
  }
  const formMonat = (b) => monatName(b.monat.slice(0, 7));
  function formBild(b, klasse) { const i = el('img', klasse); i.alt = `Physik ${formMonat(b)}`; abgleich.bildUrl(b.monat).then((u) => { if (u) i.src = u; }).catch(() => {}); return i; }
  function formBlatt(b) {
    oeffneBlatt(formMonat(b), formBild(b, 'formgross'), b.monat.startsWith(monatVon(Date.now())) && bildWahl('neben', 'Neues Bild nehmen'),
      knopf('still rot', 'Bild löschen', () => frage('Bild löschen?', 'Es verschwindet auch aus deinem Konto und aus Grow.', 'Löschen', async () => { await abgleich.formWeg(b.monat); zeige(); })));
  }
  function formTeil() {
    if (!abgleich?.laeuft()) return null;
    const l = abgleich.form(), fehlt = !l[0]?.monat.startsWith(monatVon(Date.now())), raster = el('div', 'formbilder');
    l.forEach((b) => { const k = knopf('formbild', null, () => formBlatt(b)); k.append(formBild(b), el('span', '', formMonat(b))); raster.append(k); });
    return abschnitt('Physik', null, fehlt && platte(marke(voll(V.kamera), `Für ${monatName(monatVon(Date.now()), { month: 'long' })}`), el('p', 'leise', 'Einmal im Monat, am besten immer am selben Ort und im selben Licht. Dann siehst du den Unterschied.'), bildWahl('neben formknopf', 'Bild aufnehmen oder auswählen')), l.length && raster);
  }
  // Jede Woche ein Gewicht, jeden Monat ein Formbild. Fehlt eins, steht ein Punkt an „Gewicht“.
  const faellig = () => !!abgleich?.laeuft() && (!(stand.wiegen.at(-1)?.t >= montag(Date.now())) || !abgleich.form()[0]?.monat.startsWith(monatVon(Date.now())));
  function punkt() { const b = $('leiste').querySelector('[data-b="gewicht"]'), an = faellig(); b.classList.toggle('punkt', an); if (an) b.setAttribute('aria-label', 'Gewicht, etwas fehlt noch'); else b.removeAttribute('aria-label'); }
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
    teile.push(formTeil(), gewichtKarte(jetzt));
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
  const zeige = () => { SEITEN[stand.seite][2](); zubehoer(); punkt(); };
  // richtung: 1 schiebt die neue Seite von rechts herein, -1 von links zurück.
  function oeffne(s, richtung = 0) {
    stand.seite = s; bearbeitet = null;
    if (s !== 'fortschritt') monat = null;
    speichern(); leiste();
    document.body.classList.toggle('fokus', s === 'training' && !!stand.laufend);
    if (!richtung) ort = '';
    if (neueFassung()) return;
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
  // Allererster Start: nur eine Frage. Gespeichert wird erst mit der Antwort.
  function zeigeStart() {
    kopf('');
    document.body.classList.add('fokus');
    const karte = (titel, text, aktion) => { const k = knopf('platte tagkarte', null, aktion), r = el('span', 'rundknopf'); r.append(zeichen(Z.vor)); k.append(el('h2', '', titel), r, el('p', '', text)); return k; };
    zeigeSeite('start', 'Womit willst du starten?', null,
      karte('Eigener Plan', 'Kraft, Laufen, Fußball oder was du willst', () => { stand.plan = [{ id: neueId(), name: 'Mein Training', uebungen: [] }]; oeffne('plan'); }),
      karte('Beispielplan', INHALT.tage.map((t) => t.name).join(' und '), () => oeffne('home')),
      el('p', 'fussnote', 'Du kannst später alles ändern.'));
  }
  /* Start: sofort aus dem Handy. Nur ein leeres Handy wartet kurz, ob im Konto schon etwas liegt. */
  const begonnen = () => { if (stand.plan || stand.trainings.length || stand.wiegen.length) return true; try { return !!localStorage.getItem(KEY); } catch { return false; } };
  const start = () => { if (begonnen() || DEMO) oeffne(SEITEN[stand.seite] ? stand.seite : 'home'); else zeigeStart(); };
  let gefragt = false;
  function nachAbgleich(anders) {
    const frei = !blatt.open && !document.body.classList.contains('fokus');
    if (anders && ort === 'start' && begonnen()) oeffne('home'); else if (frei && (anders || stand.seite === 'plan')) zeige();
    if (frei && !gefragt && stand.seite === 'home' && abgleich.zustand() === 'gut' && abgleich.teilen() === null) { gefragt = true; teilenBlatt(); }
  }
  async function los() {
    const ich = !DEMO && window.Konto?.wer();
    if (ich && keyFuer(ich.id) !== KEY) { location.reload(); return; }   // jemand anderes hat sich angemeldet: eigener Stand
    if (ich) try { if (!localStorage.getItem(BESITZER)) localStorage.setItem(BESITZER, ich.id); } catch { /* gesperrt */ }
    if (!ich || !abgleich) { start(); return; }
    const erster = abgleich.starte({ stand: () => stand, begonnen, sichern: () => { if (begonnen()) speichern(true); }, pruefe: pruefeStand, kurzName,
      wochenplan: () => plan().map((t) => ({ name: kurzName(t.name), tage: tageIn(t.name).map((x) => WOCHENTAGE.indexOf(x.toLowerCase())) })).filter((t) => t.tage.length) }, nachAbgleich).catch((f) => console.warn('Gym: Abgleich', f));
    if (!begonnen()) {
      kopf('');
      document.body.classList.add('fokus');
      zeigeSeite('laden', 'Einen Moment', null, el('p', 'leise', 'Deine Trainings werden aus deinem Konto geholt.'));
      await Promise.race([erster, new Promise((gut) => setTimeout(gut, 8000))]);
    }
    start();
    erster.then(() => nachAbgleich(false));
  }
  if (brauchtKonto()) zeigeLogin(los); else los();
  // Woanders ab- oder angemeldet. Ein laufendes Training wird dafür nie unterbrochen.
  if (!DEMO) window.Konto?.beiWechsel(() => { if (!stand.laufend) location.reload(); });
  // App lag im Hintergrund und inzwischen ist ein neuer Tag: Anzeige auffrischen.
  let gezeigt = new Date().toDateString();
  document.addEventListener('visibilitychange', () => {
    const jetzt = new Date().toDateString();
    if (document.hidden || jetzt === gezeigt || blatt.open || document.body.classList.contains('fokus')) return;
    gezeigt = jetzt;
    zeige();
  });
  navigator.storage?.persist?.().catch(() => {});
  if (!DEMO && 'serviceWorker' in navigator) {
    let zuletzt = Date.now();
    navigator.serviceWorker.register('sw.js').catch(() => {});
    document.addEventListener('visibilitychange', () => {   // Rückkehr aus dem Hintergrund: höchstens alle zehn Minuten nachsehen
      if (document.hidden || neueFassung() || Date.now() - zuletzt < 6e5) return;
      zuletzt = Date.now();
      navigator.serviceWorker.ready.then((s) => { s.active?.postMessage('pruefe'); s.update().catch(() => {}); });
    });
  }
})();
