'use strict';
/* Rechnet aus Trainings, ob jemand stärker oder schneller wird. Diese Datei ist in Grow und in der Gym-App gleich, damit beide
   dieselben Zahlen zeigen. Ohne Bildschirm und Datenbank, Test: node --test kraft.test.mjs
   training = { ende: Millisekunden, uebungen: [{ id, name, art, koerper, saetze }] }, nach ende sortiert. kg = Körpergewicht, zählt bei Körperübungen mit. */
const Kraft = (() => {
  const istKraft = (u) => !u.art || u.art === 'kraft', zahl = (x) => x.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  /* Leistung als eine Zahl, mehr ist immer besser.
     Kraft: geschätztes Maximalgewicht für eine Wiederholung (Epley). So sind 60 kg × 8 und 65 kg × 5 vergleichbar. Sprints: Tempo. Strecke: wie weit. */
  function leistung(s, u, kg = 75) {
    if (!istKraft(u)) return u.art === 'zeit' ? (s.zeit > 0 ? 100 / s.zeit : 0) : u.art === 'strecke' ? s.weg || 0 : 1;
    const last = s.kg + (u.koerper ? kg : 0);
    return s.wdh < 1 ? 0 : s.wdh === 1 ? last : last * (1 + s.wdh / 30);
  }
  const besterSatz = (saetze, u, kg) => saetze.reduce((a, b) => (leistung(b, u, kg) > leistung(a, u, kg) ? b : a));
  const satzText = (s, u) => (u.art === 'zeit' ? `${zahl(s.zeit)} s` : `${u.koerper ? (s.kg ? `+${zahl(s.kg)} kg` : 'Körper') : `${zahl(s.kg)} kg`} × ${s.wdh}`);
  // Zeilen aus app_trainings. Kaputtes fliegt raus, statt die ganze Kurve zu verderben.
  const lies = (zeilen) => zeilen.map((z) => z.inhalt).filter((i) => i?.ende > 0 && Array.isArray(i.uebungen)).map((i) => ({ ende: i.ende, uebungen: i.uebungen.filter((u) => u?.id && u.saetze?.length) })).sort((a, b) => a.ende - b.ende);

  /* Je Übung der beste Satz pro Training. Ein Wert über dem 1,5-Fachen seiner Nachbarn ist fast immer vertippt (800 statt 80 kg).
     Er zählt erst, wenn ihn eines der nächsten zwei Male bestätigt. */
  function verlaeufe(trainings, kg) {
    const m = new Map();
    for (const t of trainings) for (const u of t.uebungen) {
      if (!istKraft(u) && u.art !== 'zeit') continue;
      const satz = besterSatz(u.saetze, u, kg), v = leistung(satz, u, kg);
      if (v > 0) m.set(u.id, [...(m.get(u.id) || []), { t: t.ende, v, satz, u }]);
    }
    for (const [id, l] of m) m.set(id, l.filter((p, i) => { const da = [l[i - 2], l[i - 1], l[i + 1], l[i + 2]].filter(Boolean); return !da.length || p.v <= 1.5 * Math.max(...da.map((q) => q.v)); }));
    return m;
  }
  /* Gesamtstärke in % seit dem Start, jede Kraftübung zählt gleich viel. Verglichen wird nur mit derselben Übung, neue verfälschen also nichts.
     Es zählt das bessere der letzten zwei Male: Ein leichter Tag ist kein Rückschritt, zwei schon.
     Geteilt wird durch die Übungen der letzten zehn Trainings, damit alte Pläne den Fortschritt nicht verwässern. */
  function gesamtstaerke(trainings, kg) {
    const werte = new Map(), vorher = new Map();
    for (const [id, l] of verlaeufe(trainings, kg)) if (istKraft(l[0]?.u || { art: 'x' })) for (const p of l) werte.set(`${p.t}|${id}`, p.v);
    let log = 0, nr = 0;
    return trainings.flatMap((t) => {
      const da = t.uebungen.filter(istKraft);
      if (!da.length) return [];
      let plus = 0, n = 0; nr++;
      for (const u of da) {
        const v = werte.get(`${t.ende}|${u.id}`), alt = vorher.get(u.id);
        if (!v || alt?.nr === nr) continue;
        const wert = alt ? Math.max(v, alt.v) : v;
        if (alt) { plus += Math.log(wert / alt.wert); n++; }
        vorher.set(u.id, { v, wert, nr });
      }
      const aktiv = [...vorher.values()].filter((x) => nr - x.nr < 10).length;
      if (aktiv) log += plus / aktiv;
      return [{ t: t.ende, v: (Math.exp(log) - 1) * 100, n }];
    });
  }
  // Wie viel in einem Zeitraum dazukam, die Kurve beginnt bei 0. null = nichts zum Vergleichen. bis gehört nicht mehr dazu.
  function zuwachs(kurve, von, bis) {
    const hier = kurve.filter((p) => p.t >= von && p.t < bis), alt = kurve.filter((p) => p.t < von).at(-1);
    if (!hier.some((p) => p.n)) return null;
    const plus = (p) => ((1 + p.v / 100) / (1 + (alt?.v || 0) / 100) - 1) * 100;
    return { v: plus(hier.at(-1)), erster: !alt, punkte: [...(alt ? [{ t: von, v: 0 }] : []), ...hier.map((p) => ({ t: p.t, v: plus(p) }))] };
  }
  // Sprints: gestoppte Übungen mit 10 bis 400 Metern im Namen oder „Sprint“. Ein Plank wird sonst „schneller“. Zuletzt gelaufene zuerst.
  const istSprint = (u) => { const m = Number(/(?:^|\D)(\d{2,3})\s*m(?:eter)?(?![a-zäöü])/i.exec(u.name || '')?.[1]); return u.art === 'zeit' && ((m >= 10 && m <= 400) || /sprint/i.test(u.name || '')); };
  const sprints = (trainings) => [...verlaeufe(trainings).values()].filter((l) => l.length && istSprint(l.at(-1).u)).map((l) => ({ id: l[0].u.id, name: l.at(-1).u.name, punkte: l.map((p) => ({ t: p.t, v: p.satz.zeit })) })).sort((a, b) => b.punkte.at(-1).t - a.punkte.at(-1).t);
  /* Neue Bestleistungen in einem Zeitraum: besser als alles davor, und die Übung gab es davor schon mindestens zweimal.
     Sonst wäre am Anfang jede Übung eine. Sprints zuerst, dann die größte Steigerung. */
  function bestleistungen(trainings, kg, von, bis) {
    const bester = (l) => l.reduce((a, b) => (b.v > a.v ? b : a));
    return [...verlaeufe(trainings, kg).values()].flatMap((l) => {
      const alt = l.filter((p) => p.t < von), hier = l.filter((p) => p.t >= von && p.t < bis);
      if (alt.length < 2 || !hier.length || !(istKraft(hier[0].u) || istSprint(hier[0].u))) return [];
      const a = bester(alt), b = bester(hier);
      return b.v > a.v * (1 + 1e-9) ? [{ name: b.u.name, u: b.u, satz: b.satz, davor: a.satz, plus: (b.v / a.v - 1) * 100 }] : [];
    }).sort((a, b) => istKraft(a.u) - istKraft(b.u) || b.plus - a.plus);
  }
  // Gewicht: wiegen = [{ t, kg }], sortiert. Start ist der letzte Wert vor dem Zeitraum, sonst der erste darin.
  function gewicht(wiegen, von, bis) {
    const hier = wiegen.filter((w) => w.t >= von && w.t < bis), alt = wiegen.filter((w) => w.t < von).at(-1), start = alt || hier[0];
    if (!hier.length) return null;
    return { start: start.kg, jetzt: hier.at(-1).kg, diff: Math.round((hier.at(-1).kg - start.kg) * 10) / 10, punkte: [...(alt ? [{ t: von, v: alt.kg }] : []), ...hier.map((w) => ({ t: w.t, v: w.kg }))] };
  }
  return { istKraft, leistung, besterSatz, satzText, lies, verlaeufe, gesamtstaerke, zuwachs, istSprint, sprints, bestleistungen, gewicht };
})();
if (typeof module !== 'undefined') module.exports = Kraft;
