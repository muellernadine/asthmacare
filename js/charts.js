/* =========================================================
   AsthmaCare – Chart.js-Konfiguration (FR-39, FR-78)
   - Gemeinsame Grundeinstellungen
   - Balkendiagramme der Detailansichten
   - Liniendiagramm des Verlaufs mit hellem Band für den gewählten Tag
   Lädt Chart.js nicht, zeigt jede Diagrammfläche einen Hinweis (NFR-02).
   ========================================================= */
"use strict";

/** true, wenn Chart.js vom CDN geladen wurde (NFR-02). */
function chartsAvailable() {
  return typeof window.Chart === "function";
}

const Charts = (() => {
  const C = {
    primary: "#0F766E",
    primarySoft: "#E3F0EE",
    slate: "#64748B",
    light: "#B6C2C0",
    muted: "#C9D4D2",
    text: "#1F2937",
    textMuted: "#6B7280",
  };

  /** Linienarten der Merkmale (Kap. 5): Farbe + Strichmuster */
  const FEATURE_STYLES = Object.freeze({
    husten: { color: C.primary, dash: [] },
    pollen: { color: C.slate, dash: [] },
    symptome: { color: C.primary, dash: [7, 5] },
    feuchte: { color: C.slate, dash: [7, 5] },
    ventolin: { color: C.primary, dash: [1, 5] },
    temp: { color: C.slate, dash: [1, 5] },
    aktivitaet: { color: C.light, dash: [] },
  });

  let defaultsApplied = false;
  function applyDefaults() {
    if (defaultsApplied) return;
    const d = window.Chart.defaults;
    d.font.family = '-apple-system, BlinkMacSystemFont, "SF Pro Text", Roboto, "Segoe UI", sans-serif';
    d.font.size = 11;
    d.color = C.textMuted;
    d.responsive = true;
    d.maintainAspectRatio = false;          // Höhe kommt vom Container (CSS)
    d.animation.duration = 300;             // ≤ 400 ms
    d.plugins.legend.display = false;       // die Chips übernehmen die Legende
    Object.assign(d.plugins.tooltip, {
      backgroundColor: "#1F2937", displayColors: false, padding: 8, cornerRadius: 8,
      titleFont: { weight: "600" }, caretSize: 5,
    });
    defaultsApplied = true;
  }

  function fallback(container) {
    container.innerHTML = '<div class="chart-fallback">Diagramm konnte nicht geladen werden</div>';
    return null;
  }

  /** Legt ein Diagramm in container an. Rückgabe: Chart-Instanz oder null (Fallback). */
  function create(container, config) {
    if (!container) return null;
    if (!chartsAvailable()) return fallback(container);
    try {
      applyDefaults();
      container.innerHTML = "";
      const canvas = document.createElement("canvas");
      container.append(canvas);
      return new window.Chart(canvas, config);
    } catch (e) {
      return fallback(container);
    }
  }

  const destroy = (chart) => { if (chart) chart.destroy(); };

  /* ---------- Balkendiagramm (Detailansichten) ---------- */
  function barColors(o) {
    const n = o.values.length;
    const bg = [], border = [], width = [];
    for (let i = 0; i < n; i++) {
      if (i === o.previewIndex) { bg.push(C.primarySoft); border.push(C.primary); width.push(1.5); }
      else { bg.push(o.activeIndex < 0 || i === o.activeIndex ? C.primary : C.muted); border.push("transparent"); width.push(0); }
    }
    return { bg, border, width };
  }

  /**
   * opts: { labels, values, activeIndex (-1 = alle Petrol), previewIndex, tooltip: { title(i), label(i) }, floating }
   * values: Zahlen oder bei floating [min, max]
   */
  function bar(container, opts) {
    const o = { activeIndex: -1, previewIndex: -1, floating: false, ...opts };
    const col = barColors(o);
    const chart = create(container, {
      type: "bar",
      data: {
        labels: o.labels,
        datasets: [{
          data: o.values, backgroundColor: col.bg, borderColor: col.border, borderWidth: col.width,
          borderRadius: 4, borderSkipped: false, maxBarThickness: 28, categoryPercentage: 0.8, barPercentage: 0.85,
        }],
      },
      options: {
        layout: { padding: { top: 4 } },
        scales: {
          x: {
            grid: { display: false }, border: { display: false },
            ticks: {
              autoSkip: false, maxRotation: 0,
              color: (ctx) => (ctx.index === o.activeIndex || ctx.index === o.previewIndex ? C.primary : C.textMuted),
              font: (ctx) => ({ weight: ctx.index === o.activeIndex ? "700" : "400" }),
            },
          },
          y: { display: false, beginAtZero: !o.floating, grace: "8%" },
        },
        plugins: {
          tooltip: {
            callbacks: {
              title: (items) => (o.tooltip && o.tooltip.title ? o.tooltip.title(items[0].dataIndex) : o.labels[items[0].dataIndex]),
              label: (item) => (o.tooltip && o.tooltip.label ? o.tooltip.label(item.dataIndex) : String(o.values[item.dataIndex])),
            },
          },
        },
      },
    });
    if (chart) chart.$o = o;   // dasselbe Objekt, das die Callbacks lesen
    return chart;
  }

  /** Aktualisiert ein Balkendiagramm ohne es neu anzulegen (chart.update()). */
  function updateBar(chart, opts) {
    if (!chart) return;
    const o = Object.assign(chart.$o, opts);
    const col = barColors(o);
    chart.data.labels = o.labels;
    Object.assign(chart.data.datasets[0], { data: o.values, backgroundColor: col.bg, borderColor: col.border, borderWidth: col.width });
    chart.update();
  }

  /* ---------- Liniendiagramm (Verlauf) ---------- */

  /** Helles Band hinter dem gewählten Punkt (FR-35) */
  const selectionBand = (ref) => ({
    id: "selectionBand",
    beforeDatasetsDraw(chart) {
      const o = ref.o;
      if (!o || o.selected === null || o.selected < 0) return;
      const x = chart.scales.x, area = chart.chartArea, n = chart.data.labels.length;
      const px = x.getPixelForValue(o.selected);
      const step = n > 1 ? Math.abs(x.getPixelForValue(1) - x.getPixelForValue(0)) : area.right - area.left;
      const w = Math.max(Math.min(step * 0.8, 40), 6);
      const ctx = chart.ctx;
      ctx.save();
      ctx.fillStyle = C.primarySoft;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(px - w / 2, area.top, w, area.bottom - area.top, Math.min(6, w / 2));
      else ctx.rect(px - w / 2, area.top, w, area.bottom - area.top);
      ctx.fill();
      ctx.restore();
    },
  });

  function lineDatasets(o) {
    const radius = { woche: 3, monat: 1.5, jahr: 0 }[o.period] ?? 2;
    return o.series.map((s) => {
      const st = FEATURE_STYLES[s.key];
      return {
        $key: s.key, label: s.key, data: s.norm,
        borderColor: st.color, backgroundColor: st.color, pointBackgroundColor: st.color,
        borderDash: st.dash, borderWidth: 2.5, borderCapStyle: "round", borderJoinStyle: "round",
        pointRadius: radius, pointHoverRadius: 4, pointBorderWidth: 0,
        tension: 0.3, spanGaps: false, fill: false,
      };
    });
  }

  /**
   * opts: {
   *   period, labels, titles, selected,
   *   series: [{ key, norm, raw, pollenTypes }],
   *   tickFilter(i) → bool, formatValue(key, raw, pollenType) → string, onSelect(i)
   * }
   */
  function line(container, opts) {
    const ref = { o: opts };     // Callbacks lesen immer ref.o (updateLine ersetzt es)
    const chart = create(container, {
      type: "line",
      data: { labels: opts.labels, datasets: lineDatasets(opts) },
      plugins: [selectionBand(ref)],
      options: {
        interaction: { mode: "index", intersect: false },
        layout: { padding: { top: 8, left: 6, right: 6 } },
        scales: {
          x: {
            offset: true, grid: { display: false }, border: { display: false },
            ticks: {
              autoSkip: false, maxRotation: 0,
              callback: (v, i) => (ref.o.tickFilter(i) ? ref.o.labels[i] : ""),
              color: (ctx) => (ctx.index === ref.o.selected ? C.primary : C.textMuted),
              font: (ctx) => ({ weight: ctx.index === ref.o.selected ? "700" : "400" }),
            },
          },
          y: { display: false, min: -0.06, max: 1.06 },
        },
        plugins: {
          tooltip: {
            callbacks: {
              title: (items) => ref.o.titles[items[0].dataIndex],
              label: (item) => {
                const s = ref.o.series[item.datasetIndex];
                return ref.o.formatValue(s.key, s.raw[item.dataIndex], s.pollenTypes[item.dataIndex]);
              },
            },
          },
        },
        onClick: (evt, els, ch) => {
          const n = ch.data.labels.length;
          const i = Math.round(ch.scales.x.getValueForPixel(evt.x));
          if (Number.isFinite(i)) ref.o.onSelect(Math.max(0, Math.min(n - 1, i)));
        },
      },
    });
    if (chart) chart.$ref = ref;
    return chart;
  }

  /** Aktualisiert das Liniendiagramm (Zeitraum, Merkmale, Auswahl) mit chart.update(). */
  function updateLine(chart, opts) {
    if (!chart) return;
    chart.$ref.o = opts;
    chart.data.labels = opts.labels;
    chart.data.datasets = lineDatasets(opts);
    chart.update();
  }

  return { bar, updateBar, line, updateLine, destroy, FEATURE_STYLES };
})();
