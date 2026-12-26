// Nur für die Vorschau mit ?demo: erfundene Trainings, eigener Speicher, berührt echte Daten nie.
window.DEMO = (tage) => {
  const start = { bankdruecken: 60, latzug: 50, schulterdruecken: 35, tbar: 40, bizepscurls: 12, 'trizeps-ueberkopf': 20, seitheben: 25, dips: 0, schraegbrustpresse: 50, klimmzuege: 0, kabelrudern: 50, scottcurls: 25, 'trizeps-seil': 22.5, shrugs: 20, butterfly: 45 };
  const form = {}, trainings = [], TAG = 864e5;
  let n = 0;
  for (let d = 112; d > 0; d--) {
    const t = new Date(Date.now() - d * TAG); t.setHours(18, 0, 0, 0);
    if (![1, 5].includes(t.getDay()) || n % 9 === 7 && n++) continue;
    const tag = tage[t.getDay() === 1 ? 0 : 1];
    trainings.push({ id: +t, tag: tag.id, name: tag.name, start: +t, ende: +t + 3.6e6, uebungen: tag.uebungen.map((u, i) => {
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
