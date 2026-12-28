'use strict';
/* Nur für die Vorschau (demo.html), in beiden Apps gleich: stellt die Uhr der App auf den Tag der gewählten Situation.
   Danach läuft sie normal weiter. LAGE = Name der Situation, danach richten sich die Beispieldaten. */
(() => {
  const p = new URLSearchParams(location.search), Echt = Date, v = new Echt(p.get('zeit')) - Echt.now() || 0;
  window.LAGE = p.get('lage') || '';
  window.Date = class extends Echt {
    constructor(...a) { if (a.length) super(...a); else super(Echt.now() + v); }
    static now() { return Echt.now() + v; }
  };
})();
