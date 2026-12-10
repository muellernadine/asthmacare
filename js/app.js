/* =========================================================
   AsthmaCare – App-Logik (Routing, Zustand, Bildschirme)
   Noch Gerüst: Router und State folgen in M2.
   ========================================================= */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const view = document.getElementById("view");
  const test = Data.selfTest();   // Ergebnis-Tabelle erscheint in der Konsole
  const t = Data.getTileSummary(DEMO_TODAY);
  view.innerHTML = `
    <header class="topbar">
      <div>
        <h1 class="topbar__title">AsthmaCare</h1>
        <p class="topbar__sub">Zwischenstand M1 · Daten und Berechnungen</p>
      </div>
    </header>
    <section class="card">
      <p class="card__title">Status</p>
      <p>Demo-Datum: <b>${Data.fmt.dateLong(DEMO_TODAY)}</b></p>
      <p>Chart.js: <b>${chartsAvailable() ? "geladen (v" + Chart.version + ")" : "nicht geladen"}</b></p>
      <p>Selbsttest: <b>${test.failed ? test.failed + " von " + (test.passed + test.failed) + " fehlgeschlagen" : "alle " + test.passed + " bestanden"}</b></p>
    </section>
    <section class="card">
      <p class="card__title">Kacheln heute (Rohtexte)</p>
      ${Object.entries(t).map(([k, v]) => `<p>${k}: <b>${v.value} ${v.unit}</b> · ${v.meta}${v.critical ? ' · <span class="flag">kritisch</span>' : ""}</p>`).join("")}
    </section>`;
});
