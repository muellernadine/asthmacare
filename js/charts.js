/* =========================================================
   AsthmaCare – Chart.js-Konfiguration (FR-39, FR-78)
   Wird in M5 (Balken) und M6 (Liniendiagramm) ausgebaut.
   ========================================================= */
"use strict";

/** true, wenn Chart.js vom CDN geladen wurde (NFR-02). */
function chartsAvailable() {
  return typeof window.Chart === "function";
}
