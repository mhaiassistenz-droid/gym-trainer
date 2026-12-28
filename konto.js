'use strict';
/* Konto für Grow (Abendreport) und Gym-App. Diese Datei ist in beiden Apps gleich.
   Konto.wer()                 { id, name, email } oder null, sofort und auch ohne Netz
   Konto.formular(ort, fertig) zeigt Anmelden / Konto anlegen in ort und ruft danach fertig()
   Konto.abmelden()            meldet nur dieses Gerät ab
   Konto.beiWechsel(f)         f() läuft, wenn man woanders an- oder abgemeldet wurde
   Konto.umbenannt(name)       neuer Name, damit er auch ohne Netz stimmt
   Konto.db                    Verbindung zur Datenbank, angemeldet als diese Person */
window.Konto = (() => {
  const { url, schluessel } = window.ZUGANG;
  const MERKE = 'konto-1';
  const db = window.supabase.createClient(url, schluessel, { auth: { detectSessionInUrl: false } });
  const TEXT = {
    falsch: 'E-Mail oder Passwort stimmt nicht.',
    code: 'Der Einladungscode stimmt nicht. Schau, ob ein Zeichen fehlt.',
    voll: 'Alle Plätze sind belegt. Sag Matthias Bescheid.',
    name: 'Trag deinen Vornamen ein.',
    email: 'Die E-Mail-Adresse stimmt so nicht.',
    passwort: 'Das Passwort braucht mindestens 8 Zeichen.',
    vergeben: 'Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.',
    fremd: 'Dieses Konto gehört nicht zu dieser App.',
    viele: 'Zu viele Versuche. Warte ein paar Minuten.',
    netz: 'Kein Internet. Versuch es gleich noch mal.',
    angelegt: 'Dein Konto ist angelegt. Melde dich jetzt an.',
    sonst: 'Das hat nicht geklappt. Versuch es noch mal.',
  };

  /* Wer angemeldet ist, steht zusätzlich hier. So ist der Name beim Start sofort da, auch wenn die Sitzung
     abgelaufen und kein Netz da ist. Abgemeldet ist man erst, wenn der Server es sagt. */
  let person = null, beschaeftigt = false;
  const hoerer = [];
  try { person = JSON.parse(localStorage.getItem(MERKE)); } catch { /* leer oder gesperrt */ }
  const merke = (p) => {
    person = p;
    try { if (p) localStorage.setItem(MERKE, JSON.stringify(p)); else localStorage.removeItem(MERKE); } catch { /* voll oder privat */ }
  };
  const wechsel = (p) => { if ((p?.id || null) === (person?.id || null)) return; merke(p); hoerer.forEach((f) => f()); };

  const art = (f) => {
    if (f?.code === 'invalid_credentials') return 'falsch';
    if (f?.status === 429) return 'viele';
    if (!navigator.onLine || f instanceof TypeError || f?.name === 'AuthRetryableFetchError' || /fetch|network|load failed/i.test(f?.message || '')) return 'netz';
    return 'sonst';
  };
  async function profil(user) {
    const { data, error } = await db.from('app_profile').select('id,name').eq('id', user.id).maybeSingle();
    if (error) throw error;
    return data && { id: user.id, name: data.name, email: user.email };
  }
  async function anmelden(email, passwort) {
    const { data, error } = await db.auth.signInWithPassword({ email, password: passwort });
    if (error) return art(error);
    try {
      const p = await profil(data.user);
      if (p) { merke(p); return null; }
      await db.auth.signOut({ scope: 'local' });
      return 'fremd';
    } catch (f) {
      await db.auth.signOut({ scope: 'local' }).catch(() => {});
      return art(f);
    }
  }
  async function anlegen(daten) {
    let r;
    try {
      r = await fetch(`${url}/functions/v1/registrieren`, { method: 'POST', headers: { apikey: schluessel, 'Content-Type': 'application/json' }, body: JSON.stringify(daten) });
    } catch { return 'netz'; }
    if (r.status === 429) return 'viele';
    const a = await r.json().catch(() => ({}));
    if (!a.ok) return TEXT[a.fehler] ? a.fehler : 'sonst';
    return (await anmelden(daten.email, daten.passwort)) && 'angelegt';
  }
  async function abmelden() {
    beschaeftigt = true;
    await db.auth.signOut({ scope: 'local' }).catch(() => {});
    merke(null);
    beschaeftigt = false;
  }
  // In dieser Rückmeldung nie direkt auf die Datenbank warten, sonst blockiert sich die Bibliothek selbst.
  db.auth.onAuthStateChange((ereignis, sitzung) => {
    if (beschaeftigt) return;
    if (ereignis === 'SIGNED_OUT') { wechsel(null); return; }
    if (sitzung?.user && sitzung.user.id !== person?.id) setTimeout(() => { if (!beschaeftigt) profil(sitzung.user).then((p) => p && wechsel(p)).catch(() => {}); });
  });

  const el = (tag, klasse, text) => { const n = document.createElement(tag); if (klasse) n.className = klasse; if (text != null) n.textContent = text; return n; };
  const link = (text, aktion) => { const b = el('button', 'still', text); b.type = 'button'; b.onclick = aktion; return b; };
  function feld(name, id, eigenschaften) {
    const l = el('label', 'feld'), i = el('input');
    i.id = `konto-${id}`; i.name = id; i.required = true;
    Object.entries(eigenschaften).forEach(([k, v]) => i.setAttribute(k, v));
    l.append(el('span', '', name), i);
    if (id === 'password') {
      const b = el('button', 'zeigen', 'Anzeigen');
      b.type = 'button';
      b.onclick = (e) => { e.preventDefault(); const auf = i.type === 'password'; i.type = auf ? 'text' : 'password'; b.textContent = auf ? 'Verbergen' : 'Anzeigen'; };
      l.append(b);
    }
    return { l, i };
  }

  function formular(ort, fertig, neu = false, email = '', hinweis = '') {
    const f = el('form', 'konto'), kopf = el('header', 'gross'), gruppe = el('div', 'gruppe');
    f.noValidate = true;
    kopf.append(el('h2', '', neu ? 'Konto anlegen' : 'Anmelden'), el('p', 'leise', neu ? 'Den Code bekommst du von Matthias.' : 'Ein Konto für Grow und Gym.'));
    const code = neu && feld('Code', 'code', { type: 'text', placeholder: 'Einladungscode', autocomplete: 'off', autocapitalize: 'characters', autocorrect: 'off', spellcheck: 'false', maxlength: 40 });
    const name = neu && feld('Vorname', 'name', { type: 'text', autocomplete: 'given-name', autocapitalize: 'words', maxlength: 40 });
    const mail = feld('E-Mail', 'email', { type: 'email', inputmode: 'email', autocomplete: 'username', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', maxlength: 160 });
    const pass = feld('Passwort', 'password', { type: 'password', autocomplete: neu ? 'new-password' : 'current-password', autocapitalize: 'none', enterkeyhint: 'go', ...(neu && { placeholder: '8+ Zeichen' }) });
    mail.i.value = email;
    const felder = [code, name, mail, pass].filter(Boolean);
    gruppe.append(...felder.map((x) => x.l));
    const meldung = el('p', 'konto-meldung', hinweis), los = el('button', 'haupt', neu ? 'Konto anlegen' : 'Anmelden'), unten = el('div', 'konto-unten');
    meldung.setAttribute('role', 'alert');
    los.type = 'submit';
    const zeige = (art, x) => { meldung.textContent = TEXT[art]; x?.i.focus(); };
    if (neu) unten.append(link('Ich habe schon ein Konto', () => formular(ort, fertig, false, mail.i.value.trim())));
    else unten.append(link('Konto anlegen', () => formular(ort, fertig, true, mail.i.value.trim())), link('Passwort vergessen?', () => { meldung.textContent = 'Sag Matthias Bescheid, dann bekommst du ein neues.'; }));
    f.append(kopf, gruppe, meldung, los, unten);
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (los.disabled) return;
      meldung.textContent = '';
      const m = mail.i.value.trim(), p = pass.i.value;
      if (neu && !code.i.value.trim()) return zeige('code', code);
      if (neu && !name.i.value.trim()) return zeige('name', name);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) return zeige('email', mail);
      if (neu ? p.length < 8 : !p) return zeige(neu ? 'passwort' : 'falsch', pass);
      los.disabled = beschaeftigt = true;
      los.textContent = 'Einen Moment …';
      let fehler;
      try { fehler = neu ? await anlegen({ code: code.i.value, name: name.i.value.trim(), email: m, passwort: p }) : await anmelden(m, p); } catch (x) { fehler = art(x); }
      beschaeftigt = false;
      // Erst weg mit dem Formular, dann weiter: daran erkennt das iPhone, dass es das Passwort sichern soll.
      if (!fehler) { ort.replaceChildren(); fertig(); return; }
      if (fehler === 'angelegt' || (neu && fehler === 'vergeben')) { formular(ort, fertig, false, m, TEXT[fehler]); return; }
      los.disabled = false;
      los.textContent = neu ? 'Konto anlegen' : 'Anmelden';
      zeige(fehler, { code, name, email: mail, passwort: pass, falsch: pass }[fehler]);
    };
    ort.replaceChildren(f);
    // Tastatur offen: unten Platz lassen, damit der Knopf erreichbar bleibt.
    const sicht = window.visualViewport;
    const platz = () => { if (f.isConnected) f.style.paddingBottom = `${Math.max(0, innerHeight - sicht.height)}px`; else sicht.removeEventListener('resize', platz); };
    sicht?.addEventListener('resize', platz);
    return f;
  }
  return { db, wer: () => person, umbenannt: (name) => merke({ ...person, name }), formular, abmelden, beiWechsel: (f) => hoerer.push(f) };
})();
