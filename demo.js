// Nur für die Vorschau (demo.html zum Weiterschicken, oder ?demo): erfundene Trainings, berührt echte Daten nie. LAGE kommt aus demo-uhr.js.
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
// Immer sonntags. Heute fehlt noch, damit man es ausprobieren kann.
window.DEMO_WIEGEN = () => Array.from({ length: 17 }, (_, i) => {
  const t = new Date(Date.now() - 864e5); t.setDate(t.getDate() - t.getDay() - (16 - i) * 7); t.setHours(8, 0, 0, 0);
  return { t: +t, kg: Math.round((70.6 + i * 0.24 + [0, 0.3, -0.2, 0.1, -0.3][i % 5]) * 10) / 10 };
});
// Je Situation: welche Seite offen ist, und ob gerade ein Training läuft
window.DEMO_START = (stand) => {
  const seite = { kurven: 'fortschritt', wiegen: 'gewicht' }[window.LAGE], jetzt = Date.now();
  if (seite) stand.seite = seite;
  if (window.LAGE !== 'mitte') return;
  const tag = stand.plan[0], davor = (id) => stand.trainings.flatMap((t) => t.uebungen).filter((u) => u.id === id).at(-1).saetze, [a, b] = tag.uebungen;
  stand.seite = 'training';
  stand.laufend = { tag: tag.id, name: tag.name, start: jetzt - 14 * 6e4, pos: 1, saetze: { [a.id]: davor(a.id).map((s) => ({ kg: s.kg, wdh: s.wdh + 1 })), [b.id]: [davor(b.id)[0]] }, extra: {}, entwurf: null, pause: jetzt - 35e3 };
};
// Steht hier für abgleich.js: Physik-Bilder und „Mit Freunden teilen“ gehen, aber nur, solange die Seite offen ist
window.DEMO_ABGLEICH = (() => {
  const figur = (grund, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="${grund}"/><rect y="330" width="300" height="70" fill="#000" opacity=".12"/><g fill="#d9a47e"><circle cx="150" cy="78" r="33"/><path d="M136 100h28v28h-28z"/><path d="M${150 - b} 142q${b - 14}-22 ${b} -22t${b} 22l-${b * 0.36} 118h-${b * 1.28}z"/><path d="M${150 - b} 138q-24 8-26 44l-4 78h20l12-84zM${150 + b} 138q24 8 26 44l4 78h-20l-12-84z"/></g><path d="M${150 - b * 0.68} 254h${b * 1.36}l6 72h-${b * 0.68 - 4}l-8-34-8 34h-${b * 0.68 - 4}z" fill="#2d3440"/></svg>`;
  const monat = (n) => { const d = new Date(); return `${new Date(d.getFullYear(), d.getMonth() + n, 1).toLocaleDateString('sv').slice(0, 7)}-01`; };
  const gemalt = (n, i) => ({ monat: monat(n), blob: new Blob([figur(['#c9d3da', '#d5d0c4', '#cdd6cd', '#d8ccd2'][i], 45 + i * 3)], { type: 'image/svg+xml' }) });
  let bilder = [-3, -2, -1, 0].map(gemalt).filter((b) => b.monat !== monat(0) || new Date().getDate() > 1), teilen = true;
  const nichts = () => {};
  return {
    laeuft: () => true, zustand: () => 'gut', offen: () => 0, verlegt: () => [], teilen: () => teilen, setzeTeilen: async (an) => { teilen = an; },
    form: () => [...bilder].reverse(), bildUrl: async (m) => { const b = bilder.find((x) => x.monat === m); return b && (b.url ||= URL.createObjectURL(b.blob)); },
    formDazu: async (blob) => { await createImageBitmap(blob); bilder = [...bilder.filter((b) => b.monat !== monat(0)), { monat: monat(0), blob }]; }, formWeg: async (m) => { bilder = bilder.filter((b) => b.monat !== m); },
    bald: nichts, jetzt: nichts, weg: nichts, zurueck: nichts, neuEingelesen: nichts, leeren: async () => {},
  };
})();
