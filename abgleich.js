'use strict';
/* Bringt Trainings, Gewicht, Plan und Formbilder ins Konto. Von dort liest sie Grow, und ein neues Handy holt sie zurück.
   Das Handy bleibt die Hauptsache: Die App liest und schreibt weiter nur ihren eigenen Stand, dieser Baustein vergleicht
   ihn im Hintergrund mit dem Konto. Ohne Netz oder ohne diese Datei läuft alles wie immer.
   Grundregel: Fehlt hier etwas, das im Konto liegt, wird es geholt, nie dort gelöscht. Gelöscht wird nur, was über weg() kommt.
   Schreiben läuft wie in Grow (lager.js): stand = neue Nummer, vorher = letzte bekannte. Passt vorher nicht, nimmt die
   Datenbank die Zeile nicht an, dann erst holen und noch mal. */
window.Abgleich = (() => {
  const { db, wer } = window.Konto, EIMER = 'app-medien';
  let app, ich = null, meta = null, bilder = new Map(), idb = null, melde = () => {}, zustand = 'neu';

  const zwei = (n) => String(n).padStart(2, '0');
  const tagText = (t) => { const d = new Date(t); return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`; };
  // gleicher Inhalt ergibt den gleichen Text, egal in welcher Reihenfolge die Felder stehen
  const kanon = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v));
  const kurz = (text) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };

  /* Was hier liegt, als Zeilen für die Datenbank: Schlüssel → { tab, teile, felder, h } */
  const TAB = { app_trainings: 'konto,id', app_gewicht: 'konto,tag', app_gym: 'konto' };
  const schluessel = (tab, z) => `${tab}|${tab === 'app_trainings' ? z.id : tab === 'app_gewicht' ? z.tag : ''}`;
  // Nach Mitternacht beendet zählt für den Abend davor. Länger als sechs Stunden offen: dann hat jemand das Beenden vergessen.
  const lang = (t) => t.ende - t.start > 6 * 36e5;
  function dauer(t) {
    const strecke = t.uebungen.filter((u) => u.art === 'strecke').flatMap((u) => u.saetze).reduce((n, x) => n + (x.min || 0), 0);
    return Math.max(lang(t) ? 0 : Math.max(1, Math.round((t.ende - t.start) / 60000)), Math.round(strecke)) || null;
  }
  let ergaenzt = false;
  function hier() {
    const s = app.stand(), m = new Map(), dazu = (tab, teile, felder) => m.set(schluessel(tab, teile), { tab, teile, felder, h: kurz(kanon(felder)) });
    for (const t of s.trainings) {
      if (typeof t.id !== 'string' || !t.id || !t.am) ergaenzt = true;
      t.id = String(t.id || 'x' + t.start.toString(36));
      t.am ||= tagText(lang(t) ? t.ende : t.start);   // bleibt fest, auch wenn man später in einer anderen Zeitzone ist
      dazu('app_trainings', { id: t.id }, { tag: t.am, inhalt: { name: app.kurzName(t.name), minuten: dauer(t), voll: t.name, plan: t.tag ?? null, start: t.start, ende: t.ende, uebungen: t.uebungen } });
    }
    for (const w of s.wiegen) { if (!w.am) { w.am = tagText(w.t); ergaenzt = true; } dazu('app_gewicht', { tag: w.am }, { inhalt: { kg: w.kg, t: w.t } }); }
    if (app.begonnen()) dazu('app_gym', {}, { inhalt: { plan: app.wochenplan(), sicherung: { plan: s.plan, ziele: s.ziele, wiegeZiele: s.wiegeZiele, koerpergewicht: s.koerpergewicht } } });
    return m;
  }
  // Eine Zeile aus dem Konto übernehmen. Wirft, wenn die App damit nicht umgehen könnte.
  function uebernimm(tab, z) {
    const s = app.stand(), i = z.inhalt;
    if (tab === 'app_trainings') {
      const neu = { id: z.id, tag: i.plan, name: i.voll, start: i.start, ende: i.ende, uebungen: i.uebungen, am: z.tag }, alt = s.trainings.find((t) => t.id === z.id);
      app.pruefe({ v: 1, trainings: [neu] });
      if (alt) Object.assign(alt, neu); else s.trainings.push(neu);
      s.trainings.sort((a, b) => a.ende - b.ende);
    } else if (tab === 'app_gewicht') {
      const neu = { t: i.t ?? +new Date(`${z.tag}T12:00`), kg: Number(i.kg), am: z.tag }, alt = s.wiegen.find((w) => w.am === z.tag);
      app.pruefe({ v: 1, trainings: [], wiegen: [neu] });
      if (alt) Object.assign(alt, neu); else s.wiegen.push(neu);
      s.wiegen.sort((a, b) => a.t - b.t);
    } else {
      const d = i.sicherung || {};
      app.pruefe({ v: 1, trainings: [], plan: d.plan, ziele: d.ziele, wiegeZiele: d.wiegeZiele });
      Object.assign(s, { plan: d.plan ?? null, ziele: d.ziele || {}, wiegeZiele: d.wiegeZiele || {}, koerpergewicht: d.koerpergewicht ?? null });
    }
  }
  function entferne(tab, k) {
    const s = app.stand();
    if (tab === 'app_trainings') s.trainings = s.trainings.filter((t) => schluessel(tab, t) !== k);
    else s.wiegen = s.wiegen.filter((w) => `app_gewicht|${w.am}` !== k);
  }

  /* Was das Konto zuletzt kannte: da = { Schlüssel: [stand, Kurzform] }, ab = bis wohin geholt, weg = gelöscht, noch nicht gemeldet */
  const leer = () => ({ ab: {}, da: {}, weg: [], teilen: null, verlegt: [] });
  const sichern = () => { try { localStorage.setItem(`gym-abgleich|${ich}`, JSON.stringify(meta)); } catch { /* voll: beim nächsten Start noch mal vergleichen */ } };

  const NETZ = new Error('netz');
  const pruefe = ({ data, error, status }) => { if (error) { if (!error.code || status >= 500 || status === 429 || status === 401 || status === 0) throw NETZ; throw error; } return data; };

  async function holenTab(tab) {
    const alle = [];
    let ab = meta.ab[tab];
    for (;;) {
      let f = db.from(tab).select('*').eq('konto', ich).order('geaendert_am').limit(1000);
      if (ab) f = f.gte('geaendert_am', ab);
      const l = pruefe(await f);
      alle.push(...l);
      if (l.length < 1000) { if (l.length) ab = new Date(Date.parse(l.at(-1).geaendert_am) - 5000).toISOString(); break; }
      if (l.at(-1).geaendert_am === ab) throw new Error('hängt');
      ab = l.at(-1).geaendert_am;
    }
    return { zeilen: alle, ab };
  }
  async function holen() {
    const vorhanden = hier(), fehlt = Object.keys(meta.da).some((k) => !vorhanden.has(k) && !meta.weg.includes(k));
    if (fehlt) { meta.ab = {}; delete meta.da['app_gym|']; }   // Speicher war leer oder kaputt: alles noch einmal holen
    const [t, g, p, form, verlegt, ich_] = await Promise.all([holenTab('app_trainings'), holenTab('app_gewicht'), db.from('app_gym').select('*').eq('konto', ich).then(pruefe),
      db.from('app_form').select('monat,tag,bild,geloescht,stand').eq('konto', ich).then(pruefe), db.from('app_verlegt').select('tag,plan,auf').eq('konto', ich).gte('tag', tagText(Date.now() - 14 * 864e5)).not('auf', 'is', null).then(pruefe),
      db.from('app_profile').select('gym_teilen').eq('id', ich).maybeSingle().then(pruefe)]);
    // Ab hier ohne Warten: der Stand kann sich dazwischen nicht ändern
    const da = hier(), s = app.stand(), genommen = [], anzahl = s.trainings.length, dort = t.zeilen.filter((z) => !z.geloescht).length;
    let anders = false;
    const nimm = (tab, z) => {
      const k = schluessel(tab, z), l = da.get(k), b = meta.da[k];
      if (z.geloescht) {
        if (l && !(b && l.h === b[1])) { meta.da[k] = [z.stand, '']; return; }   // hier geändert oder aus einer Sicherung zurückgeholt: bleibt
        if (l) { entferne(tab, k); anders = true; }
        delete meta.da[k]; meta.weg = meta.weg.filter((x) => x !== k);
        return;
      }
      const h = kurz(kanon(tab === 'app_trainings' ? { tag: z.tag, inhalt: z.inhalt } : { inhalt: z.inhalt }));
      if (meta.weg.includes(k) || l?.h === h) { meta.da[k] = [z.stand, h]; return; }
      const planWeg = tab === 'app_gym' && !s.plan && !!z.inhalt.sicherung?.plan;   // ein leerer Plan überschreibt nie einen echten
      if (l && b?.[0] === z.stand && !planWeg) return;   // nichts Neues dort, nur hier geändert
      let nimmDort = !l || planWeg || (b && l.h === b[1]);
      if (l && !b && tab === 'app_gym') {   // zwei Geräte lernen sich kennen: der Plan von dem mit mehr Trainings zählt
        nimmDort ||= anzahl <= dort;
        try { localStorage.setItem('gym-plan-davor', JSON.stringify(nimmDort ? l.felder.inhalt.sicherung : z.inhalt.sicherung)); } catch { /* nur zur Sicherheit */ }
      }
      if (nimmDort) { try { uebernimm(tab, z); genommen.push(k); anders = true; } catch (f) { console.warn('Gym: Zeile passt nicht', k, f.message); if (!l) return; } }
      meta.da[k] = [z.stand, h];
    };
    for (const z of t.zeilen) nimm('app_trainings', z);
    for (const z of g.zeilen) nimm('app_gewicht', z);
    for (const z of p) nimm('app_gym', z);
    if (genommen.length) { const neu = hier(); for (const k of genommen) if (neu.has(k)) meta.da[k][1] = neu.get(k).h; }
    meta.ab = { app_trainings: t.ab, app_gewicht: g.ab };
    if (kanon(verlegt) !== kanon(meta.verlegt) || (ich_ && ich_.gym_teilen !== meta.teilen)) anders = true;
    meta.verlegt = verlegt; if (ich_) meta.teilen = ich_.gym_teilen;
    if (anders || ergaenzt) { app.sichern(); ergaenzt = false; }   // erst der Stand, dann der Merkzettel dazu
    sichern();
    return await formNehmen(form) || anders;
  }
  async function schicken() {
    const da = hier(), stapel = new Map(Object.keys(TAB).map((t) => [t, []]));
    let aelter = false;
    for (const [k, l] of da) { const b = meta.da[k]; if (b?.[1] !== l.h && !meta.weg.includes(k)) stapel.get(l.tab).push([k, l.h, { konto: ich, ...l.teile, ...l.felder, ...(l.tab !== 'app_gym' && { geloescht: false }), stand: Math.max(Date.now(), (b?.[0] || 0) + 1), vorher: b?.[0] ?? null }]); }
    for (const k of meta.weg) {
      const b = meta.da[k], [tab, wert] = k.split('|');
      if (!b) { meta.weg = meta.weg.filter((x) => x !== k); continue; }   // war nie im Konto
      stapel.get(tab).push([k, null, { konto: ich, ...(tab === 'app_trainings' ? { id: wert, tag: tagText(Date.now()) } : { tag: wert }), inhalt: {}, geloescht: true, stand: Math.max(Date.now(), b[0] + 1), vorher: b[0] }]);
    }
    const stueck = async (tab, l) => {
      const a = await db.from(tab).upsert(l.map((x) => x[2]), { onConflict: TAB[tab], defaultToNull: false }).select(`${TAB[tab]},stand`);
      let ok;
      try { ok = new Map(pruefe(a).map((z) => [schluessel(tab, z), z.stand])); } catch (f) {
        if (f === NETZ) throw f;
        if (l.length > 1) { for (const x of l) await stueck(tab, [x]); return; }   // eine kaputte Zeile hält die anderen nicht auf
        console.warn('Gym: nicht angenommen', l[0][0], f.message);
        return;
      }
      for (const [k, h, z] of l) {
        if (ok.get(k) !== z.stand) { aelter = true; meta.ab = {}; } else if (h === null) { delete meta.da[k]; meta.weg = meta.weg.filter((x) => x !== k); } else meta.da[k] = [z.stand, h];
      }
      sichern();
    };
    for (const [tab, l] of stapel) for (let i = 0; i < l.length; i += 50) await stueck(tab, l.slice(i, i + 50));
    return await formSchicken() || aelter;
  }

  /* Formbilder: eins je Monat, liegt auch auf dem Handy (IndexedDB), damit es ohne Netz da ist.
     { monat, tag, pfad, blob, vorher, offen: noch nicht im Konto, weg: gelöscht, alt: Dateien, die danach wegkönnen } */
  const auf = (konto) => new Promise((gut) => {
    const uhr = setTimeout(() => gut(null), 4000), fertig = (x) => { clearTimeout(uhr); gut(x); };
    try { const r = indexedDB.open(`gym-${konto}`, 1); r.onupgradeneeded = () => r.result.createObjectStore('form', { keyPath: 'monat' }); r.onsuccess = () => { r.result.onclose = r.result.onversionchange = () => { r.result.close(); idb = null; }; fertig(r.result); }; r.onerror = () => fertig(null); } catch { fertig(null); }
  });
  async function ablegen(tun, nochmal = true) {
    if (!idb && ich) idb = await auf(ich);
    const klappt = idb && await new Promise((gut) => { try { const t = idb.transaction('form', 'readwrite'); tun(t.objectStore('form')); t.oncomplete = () => gut(true); t.onerror = t.onabort = () => gut(false); } catch { gut(false); } });
    if (klappt || !nochmal) return !!klappt;
    idb = null;   // iPhones schließen die Verbindung im Hintergrund manchmal: einmal neu öffnen
    return ablegen(tun, false);
  }
  // Bilder liegen als reine Bytes im Speicher: Dateien (Blob) nimmt Safari im privaten Modus nicht an
  const lege = async (b) => { bilder.set(b.monat, b); const { blob, ...z } = b; if (blob) z.puffer = await blob.arrayBuffer(); return bilder.get(b.monat) !== b || ablegen((f) => f.put(z)); };
  async function formNehmen(zeilen) {
    let anders = false;
    for (const z of zeilen) {
      const b = bilder.get(z.monat);
      if (b?.offen) { if (b.vorher !== z.stand && !(z.bild === b.pfad && !b.weg)) await lege({ ...b, vorher: z.stand }); else if (z.bild === b.pfad && !b.weg && !z.geloescht) await lege({ ...b, vorher: z.stand, offen: false }); continue; }
      if (z.geloescht) { if (b) { bilder.delete(z.monat); await ablegen((f) => f.delete(z.monat)); anders = true; } continue; }
      if (b?.vorher === z.stand) continue;
      await lege({ monat: z.monat, tag: z.tag, pfad: z.bild, blob: b?.pfad === z.bild ? b.blob : null, vorher: z.stand, offen: false, alt: [] }); anders = true;
    }
    return anders;
  }
  async function formSchicken() {
    const ort = db.storage.from(EIMER);
    let aelter = false;
    for (const b of [...bilder.values()]) {
      if (!b.offen && !b.alt?.length) continue;
      if (b.offen) {
        if (!b.weg) {
          const { error } = await ort.upload(b.pfad, b.blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '31536000' });
          if (error) { const s = Number(error.statusCode || error.status || 0); if (!s || s >= 500 || s === 429 || s === 401) throw NETZ; console.warn('Gym: Bild nicht angenommen', error.message); continue; }
        } else if (b.vorher === null) { await formFertig(b); continue; }   // war nie im Konto
        const stand = Math.max(Date.now(), (b.vorher || 0) + 1);
        const l = pruefe(await db.from('app_form').upsert([{ konto: ich, monat: b.monat, tag: b.tag, bild: b.pfad, geloescht: !!b.weg, stand, vorher: b.vorher }], { onConflict: 'konto,monat', defaultToNull: false }).select('stand'));
        if (l[0]?.stand !== stand) { aelter = true; continue; }
        if (bilder.get(b.monat) !== b) { const x = bilder.get(b.monat); if (x) await lege({ ...x, vorher: stand }); aelter = true; continue; }   // inzwischen noch einmal geändert
        b.vorher = stand; b.offen = false;
      }
      await formFertig(b);
    }
    return aelter;
  }
  async function formFertig(b) {   // Dateien aufräumen, erst wenn die Zeile stimmt
    const pfade = [...(b.alt || []), ...(b.weg ? [b.pfad] : [])];
    if (pfade.length) { const { error } = await db.storage.from(EIMER).remove(pfade); if (bilder.get(b.monat) !== b) return null; if (error) return lege(b); }
    if (b.weg) { bilder.delete(b.monat); return ablegen((f) => f.delete(b.monat)); }
    return lege({ ...b, alt: [] });
  }
  // Kleiner und ohne Ortsangabe: durch das Neuzeichnen fallen alle Zusatzdaten des Fotos weg
  const verkleinern = (datei) => new Promise((gut, schlecht) => {
    const b = new Image(), u = URL.createObjectURL(datei);
    b.onload = () => { const f = Math.min(1, 1600 / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(b.naturalWidth * f); c.height = Math.round(b.naturalHeight * f); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob((x) => (x ? gut(x) : schlecht(new Error('bild'))), 'image/jpeg', 0.86); };
    b.onerror = () => { URL.revokeObjectURL(u); schlecht(new Error('bild')); };
    b.src = u;
  });
  const urls = new Map();
  async function bildUrl(monat) {
    const b = bilder.get(monat);
    if (!b) return null;
    if (urls.has(b.pfad)) return urls.get(b.pfad);
    let blob = b.blob;
    if (!blob) { const { data } = await db.storage.from(EIMER).download(b.pfad); if (!data) return null; blob = data; if (bilder.get(monat) === b) { b.blob = blob; await lege(b); } }
    if (!urls.has(b.pfad)) urls.set(b.pfad, URL.createObjectURL(blob));
    return urls.get(b.pfad);
  }

  /* Ablauf */
  let laeuft = null, nochmal = false, uhr, pause = 4000;
  function jetzt() {
    if (!ich) return Promise.resolve();
    if (laeuft) { nochmal = true; return laeuft; }
    clearTimeout(uhr);
    laeuft = (async () => {
      let anders = false;
      const vor = zustand;
      try {
        for (let i = 0; i < 5; i++) {
          nochmal = false;
          if (!(await db.auth.getSession()).data.session) throw NETZ;   // abgemeldet oder Sitzung gerade nicht erneuerbar: später
          anders = await holen() || anders;
          if (!(await schicken()) && !nochmal) break;
        }
        zustand = 'gut'; pause = 4000;
      } catch (f) {
        if (f !== NETZ) console.warn('Gym: Abgleich', f);
        zustand = 'netz';
        uhr = setTimeout(jetzt, pause); pause = Math.min(pause * 2, 60000);
      }
      if (anders || vor !== zustand) melde(anders);
    })().finally(() => { laeuft = null; if (nochmal && zustand === 'gut') bald(); });
    return laeuft;
  }
  // Nach jedem Speichern aufgerufen. Ins Netz geht es nur, wenn sich etwas fürs Konto geändert hat, nicht bei jedem Satz im Training.
  const offen = () => { if (!ich) return 0; let n = meta.weg.length + [...bilder.values()].filter((b) => b.offen).length; for (const [k, l] of hier()) if (meta.da[k]?.[1] !== l.h) n++; return n; };
  function bald() { if (!ich) return; clearTimeout(uhr); uhr = setTimeout(() => { if (offen()) jetzt(); }, 700); }

  async function starte(a, beiNeuem) {
    const p = wer();
    if (!p) return;
    app = a; melde = beiNeuem;
    try { meta = { ...leer(), ...JSON.parse(localStorage.getItem(`gym-abgleich|${p.id}`)) }; } catch { meta = leer(); }
    ich = p.id;
    idb = await auf(ich);
    if (idb) await new Promise((gut) => { try { const r = idb.transaction('form').objectStore('form').getAll(); r.onsuccess = () => { bilder = new Map(r.result.map(({ puffer, ...b }) => [b.monat, { ...b, blob: puffer ? new Blob([puffer], { type: 'image/jpeg' }) : null }])); gut(); }; r.onerror = gut; } catch { gut(); } });
    if (bilder.size) melde(true);
    addEventListener('online', () => { pause = 4000; jetzt(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' || offen()) jetzt(); });
    setInterval(() => { if (document.visibilityState === 'visible') jetzt(); }, 300000);
    await jetzt();
  }
  return {
    starte, bald, jetzt, offen, bildUrl, tagText,
    laeuft: () => !!ich, zustand: () => zustand,
    weg: (tab, wert) => { if (!ich) return; const k = `${tab}|${wert}`; if (!meta.weg.includes(k)) meta.weg.push(k); sichern(); },
    zurueck: (tab, wert) => { if (ich) { meta.weg = meta.weg.filter((k) => k !== `${tab}|${wert}`); sichern(); } },   // gelöscht und am selben Tag neu eingetragen
    neuEingelesen: () => { if (!ich) return; meta.ab = {}; meta.weg = []; sichern(); jetzt(); },
    verlegt: () => meta?.verlegt || [], teilen: () => (meta ? meta.teilen : null),
    async setzeTeilen(an) { pruefe(await db.from('app_profile').update({ gym_teilen: an }).eq('id', ich)); meta.teilen = an; sichern(); },
    form: () => [...bilder.values()].filter((b) => !b.weg).sort((a, b) => (a.monat < b.monat ? 1 : -1)),
    async formDazu(datei) {
      const blob = await verkleinern(datei), tag = tagText(Date.now()), monat = `${tag.slice(0, 8)}01`, b = bilder.get(monat);
      const fest = await lege({ monat, tag, pfad: `${ich}/form/${crypto.randomUUID()}.jpg`, blob, vorher: b?.vorher ?? null, offen: true, alt: b ? [...(b.alt || []), b.pfad] : [] });
      jetzt();
      return fest;
    },
    async formWeg(monat) { const b = bilder.get(monat); if (!b) return; await lege({ ...b, blob: null, weg: true, offen: true }); jetzt(); },
    // Beim Abmelden: Formbilder verschwinden vom Gerät, sobald sie im Konto liegen. Trainings bleiben.
    async leeren() { if (!ich) return; const konto = ich; if (offen()) await Promise.race([jetzt(), new Promise((gut) => setTimeout(gut, 6000))]); const rest = [...bilder.values()].some((b) => b.offen); ich = null; clearTimeout(uhr); idb?.close(); idb = null; if (!rest) await new Promise((gut) => { const r = indexedDB.deleteDatabase(`gym-${konto}`); r.onsuccess = r.onerror = r.onblocked = gut; }); },
  };
})();
