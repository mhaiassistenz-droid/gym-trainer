// Nur für die Vorschau mit ?demo: erfundene Trainings, eigener Speicher, berührt echte Daten nie.
window.DEMO_PLAN = (tage) => [...tage,
  { id: 'demo-mi', name: 'Sprints (Mittwoch)', uebungen: [{ id: 'sprint40', name: 'Sprint 40 m', art: 'zeit', saetze: 6, von: 1, bis: 1, schritt: 1 }, { id: 'dehnen', name: 'Dehnen', art: 'haken', saetze: 1, von: 1, bis: 1, schritt: 1 }] },
  { id: 'demo-sa', name: 'Fußball (Samstag)', uebungen: [{ id: 'fussball', name: 'Fußball', art: 'haken', saetze: 1, von: 1, bis: 1, schritt: 1 }] },
  { id: 'demo-so', name: 'Laufen (Sonntag)', uebungen: [{ id: 'laufen', name: 'Laufen', art: 'strecke', einheit: 'km', saetze: 1, von: 1, bis: 1, schritt: 0.5 }] }];
window.DEMO = (tage) => {
  const start = { bankdruecken: 60, latzug: 50, schulterdruecken: 35, tbar: 40, bizepscurls: 12, 'trizeps-ueberkopf': 20, seitheben: 25, dips: 0, schraegbrustpresse: 50, klimmzuege: 0, kabelrudern: 50, scottcurls: 25, 'trizeps-seil': 22.5, shrugs: 20, butterfly: 45 };
  const form = {}, trainings = [], TAG = 864e5;
  let n = 0;
  for (let d = 112; d > 0; d--) {
    const t = new Date(Date.now() - d * TAG); t.setHours(18, 0, 0, 0);
    const tag = tage[{ 1: 0, 5: 1, 3: 2, 6: 3, 0: 4 }[t.getDay()]];
    if (!tag || (n % 11 === 7 && n++)) continue;
    const woche = 16 - d / 7, wackel = [0, 0.05, -0.03, 0.02][n % 4], leer = { kg: 0, wdh: 1 };
    const sport = { zeit: () => Array.from({ length: 6 }, (_, i) => ({ ...leer, zeit: Math.round((5.95 - woche * 0.022 + wackel + [0.06, 0.02, 0, 0.03, 0.05, 0.09][i]) * 100) / 100 })),
      strecke: () => { const weg = 4 + Math.round(woche / 2.5 + wackel * 10) * 0.5; return [{ ...leer, weg, min: Math.round(weg * (6.2 - woche * 0.04)) }]; }, haken: () => [leer] };
    trainings.push({ id: +t, tag: tag.id, name: tag.name, start: +t, ende: +t + 3.6e6, uebungen: tag.uebungen.map((u, i) => {
      if (u.art) return { id: u.id, name: u.name, koerper: false, art: u.art, ...(u.einheit && { einheit: u.einheit }), saetze: sport[u.art]() };
      const f = form[u.id] ||= { kg: start[u.id] ?? 20, w: 6 };
      const satz = { kg: f.kg, wdh: f.w };
      if ((n + i) % 3 !== 0) f.w++;
      if (f.w > u.bis) { f.kg += u.schritt; f.w = u.von; }
      return { id: u.id, name: u.name, koerper: !!u.koerper, saetze: [satz, { kg: satz.kg, wdh: Math.max(5, satz.wdh - (n + i) % 2) }] };
    }) });
    n++;
  }
  return trainings;
};
// Erfundenes Körpergewicht: einmal pro Woche, mit normalen Schwankungen.
window.DEMO_WIEGEN = () => Array.from({ length: 17 }, (_, i) => {
  const t = new Date(Date.now() - (16 - i) * 6048e5); t.setHours(8, 0, 0, 0);
  return { t: +t, kg: Math.round((70.6 + i * 0.24 + [0, 0.3, -0.2, 0.1, -0.3][i % 5]) * 10) / 10 };
});
