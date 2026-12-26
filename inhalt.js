/* DER STARTPLAN. Gilt, bis du den Plan in der App änderst. Danach zählt der Plan auf dem Handy.

   id       eigener Name, nie ändern: daran hängt der Verlauf.
            Gleiche id an zwei Tagen = gemeinsamer Verlauf (z. B. Seitenhebemaschine).
   saetze   Anzahl Sätze · von / bis: Wiederholungen
   schritt  um so viel kg ändern Plus und Minus das Gewicht
   koerper  true bei Übungen mit dem eigenen Körper. Eingetragen wird dann nur das Zusatzgewicht. */
window.INHALT = {
  koerpergewicht: 75,   // Platzhalter, bis du in der App dein Gewicht einträgst
  trainingsProMonat: 8, // Vorschlag fürs Monatsziel
  tage: [
    { id: 'montag', name: 'Oberkörper (Montag)', uebungen: [
      { id: 'bankdruecken', name: 'Bankdrücken mit Langhantel', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'latzug', name: 'Latzug mit breitem Griff', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'schulterdruecken', name: 'Schulterdrücken an der Multipresse im Sitzen', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'tbar', name: 'Brustgestütztes T-Bar Rudern', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'bizepscurls', name: 'Abwechselnde Bizepscurls mit Kurzhantel', saetze: 2, von: 6, bis: 8, schritt: 1 },
      { id: 'trizeps-ueberkopf', name: 'Trizepsstrecker über Kopf mit Kabel', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'seitheben', name: 'Seitenhebemaschine', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'dips', name: 'Brust Dips', saetze: 2, von: 6, bis: 8, schritt: 2.5, koerper: true },
    ] },
    { id: 'freitag', name: 'Oberkörper (Freitag)', uebungen: [
      { id: 'schraegbrustpresse', name: 'Schrägbrustpresse', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'klimmzuege', name: 'Klimmzüge', saetze: 2, von: 6, bis: 8, schritt: 2.5, koerper: true },
      { id: 'kabelrudern', name: 'Kabelrudern im Sitzen', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'scottcurls', name: 'Scottcurls Maschine', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'trizeps-seil', name: 'Trizepsdrücken am Kabelzug mit Seil', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'shrugs', name: 'Kurzhantel-Shrugs auf der Schrägbank', saetze: 2, von: 6, bis: 8, schritt: 2 },
      { id: 'seitheben', name: 'Seitenhebemaschine', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
      { id: 'butterfly', name: 'Butterfly', saetze: 2, von: 6, bis: 8, schritt: 2.5 },
    ] },
  ],
};
