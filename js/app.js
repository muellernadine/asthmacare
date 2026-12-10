/* =========================================================
   AsthmaCare – App-Logik
   1. Hilfen und Symbole
   2. Speicher (localStorage mit Fallback, NFR-06)
   3. Zustand (State), Demo zurücksetzen (NFR-07)
   4. Bausteine: Toast, Bottom-Sheet, Bestätigungsdialog
   5. Gemeinsame Bausteine der Bildschirme (Kacheln, Listen)
   6. Bildschirme: Start, Anmeldung, Heute, Erfassen, Details,
      Tag, Protokoll, Verlauf, Profil, Abo, Nachtaufnahme
   7. Router (Hash-Routing, NFR-04) mit Zurück-Verlauf
   ========================================================= */
"use strict";

/* =========================================================
   1. Hilfen und Symbole
   ========================================================= */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = Data.fmt;

/** Einheitliche Linien-Icons (Inline-SVG, 2 px Strich, Kap. 5) */
const ICON_PATHS = {
  back: '<path d="m15 18-6-6 6-6"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pollen: '<path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-4 16-9 16z"/><path d="M4 20l9-9"/>',
  wetter: '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>',
  symptome: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  medikamente: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z"/><path d="m8.5 8.5 7 7"/>',
  aktivitaet: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  ff: '<path d="m13 19 9-7-9-7z"/><path d="m2 19 9-7-9-7z"/>',
};
const icon = (name, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name]}</svg>`;

const LOGO_SVG = `<svg viewBox="0 0 512 512" aria-hidden="true">
  <rect width="512" height="512" rx="112" fill="#0f766e"/>
  <g fill="none" stroke="#fff" stroke-width="28" stroke-linecap="round" stroke-linejoin="round">
    <path d="M256 104v152"/><path d="M256 216c-24 0-40 16-40 40"/><path d="M256 216c24 0 40 16 40 40"/>
    <path d="M216 176c-56 8-100 76-100 172 0 34 22 52 52 46l48-10V176z"/>
    <path d="M296 176c56 8 100 76 100 172 0 34-22 52-52 46l-48-10V176z"/>
  </g></svg>`;

/** Die sechs Punkte des Überblicks (Kap. 4.2 / 4.7) */
const POINTS = Object.freeze({
  husten: { title: "Husten", detailTitle: "Nächtlicher Husten", icon: "moon", pro: true },
  pollen: { title: "Pollen", detailTitle: "Pollen", icon: "pollen" },
  wetter: { title: "Wetter", detailTitle: "Wetter", icon: "wetter" },
  symptome: { title: "Symptome", detailTitle: "Symptome", icon: "symptome", form: "symptom" },
  medikamente: { title: "Medikamente", detailTitle: "Medikamente", icon: "medikamente", form: "medikament" },
  aktivitaet: { title: "Aktivität", detailTitle: "Aktivität", icon: "aktivitaet", form: "aktivitaet" },
});
const FORMS = Object.freeze({
  symptom: { title: "Symptom", icon: "symptome" },
  medikament: { title: "Medikament", icon: "medikamente" },
  aktivitaet: { title: "Aktivität", icon: "aktivitaet" },
});
const ENTRY_ICON = { medication: "medikamente", symptom: "symptome", activity: "aktivitaet" };

/** Kurztext eines Eintrags für Listen («Symbicort 200/6 · 2 Hübe») */
function entryText(e) {
  if (e.type === "medication") {
    const med = Data.getMed(e.medId) || { name: e.medId, unit: "Dosis", unitPlural: "Dosen" };
    return `${med.name} · ${e.amount} ${e.amount === 1 ? med.unit : med.unitPlural}`;
  }
  if (e.type === "symptom") return e.symptoms.map((s) => (s.borg !== null && s.borg !== undefined ? `${s.name} ${s.borg}` : s.name)).join(", ");
  if (e.type === "activity") return `${e.kind} · ${e.durationMin} min${e.intensity ? " · " + e.intensity : ""}`;
  return "";
}

const isPro = () => state.user.plan === "pro";
const pad2 = (n) => String(n).padStart(2, "0");
/** Echte Uhrzeit – nur für die Vorbelegung beim Erfassen und für die Aufnahme (Kap. 6) */
const nowTime = () => { const d = new Date(); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const clockOf = (ms) => { const d = new Date(ms); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const newId = () => "u-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
/** «7 h 45 min» · «3 min» · «42 s» */
function durationText(sec) {
  if (sec < 60) return `${Math.round(sec)} s`;
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60;
  return h ? `${h} h ${pad2(m)} min` : `${m} min`;
}

/** Kleiner, stabiler Hash (für den Abgleich gespeicherter Beispieldaten) */
function hashString(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (Math.imul(h, 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/* =========================================================
   2. Speicher: localStorage, alle Zugriffe in try/catch.
      Ohne localStorage läuft die App mit dem Zustand im Speicher weiter.
   ========================================================= */
const Storage = (() => {
  const KEY = "asthmacare.demo";
  let available = true;
  return {
    load() {
      try {
        const raw = window.localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { available = false; return null; }
    },
    save(obj) {
      try { window.localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) { available = false; }
    },
    clear() {
      try { window.localStorage.removeItem(KEY); } catch (e) { available = false; }
    },
    get available() { return available; },
  };
})();

/* =========================================================
   3. Zustand
   ========================================================= */
const STATE_VERSION = 1;
/** Ändern sich die Beispieldaten in data.js, werden gespeicherte Einträge verworfen. */
const BASE_STAMP = hashString(JSON.stringify([Data.baseEntries(), Data.defaultMedications()]));
/** Die vorgespulte bzw. live aufgenommene Nacht gilt als Nacht 15./16.04. (FR-66) */
const DEMO_NIGHT = Data.FAST_FORWARD_NIGHT.date;

const defaultVerlauf = () => ({ period: "woche", end: DEMO_TODAY, features: ["husten", "pollen"], selected: null });

function defaultState() {
  return {
    version: STATE_VERSION,
    baseStamp: BASE_STAMP,
    loggedIn: false,
    user: Data.defaultUser(),            // inkl. plan, billing, micPermission
    medications: Data.defaultMedications(),
    entries: Data.baseEntries(),
    recordings: [],                      // live aufgenommene / vorgespulte Nächte, neueste zuerst
    activeRecording: null,               // { startedAt, events: [ms seit Start] }
    selectedDate: DEMO_TODAY,            // in der Wochenleiste gewählter Tag
    verlauf: defaultVerlauf(),
    nav: [],                             // Zurück-Verlauf: [{ path }]
  };
}

function loadState() {
  const saved = Storage.load();
  const fresh = defaultState();
  if (!saved || typeof saved !== "object" || saved.version !== STATE_VERSION) return fresh;
  const s = { ...fresh, ...saved, user: { ...fresh.user, ...(saved.user || {}) }, verlauf: { ...fresh.verlauf, ...(saved.verlauf || {}) } };
  if (saved.baseStamp !== BASE_STAMP) {          // Beispieldaten geändert → Daten neu, Anmeldung behalten
    Object.assign(s, { baseStamp: BASE_STAMP, entries: fresh.entries, medications: fresh.medications, recordings: [], activeRecording: null });
  }
  if (!Array.isArray(s.entries)) s.entries = fresh.entries;
  if (!Array.isArray(s.medications)) s.medications = fresh.medications;
  if (!Array.isArray(s.recordings)) s.recordings = [];
  if (!Array.isArray(s.nav)) s.nav = [];
  if (!Array.isArray(s.verlauf.features)) s.verlauf = defaultVerlauf();
  if (!Data.hasData(s.selectedDate)) s.selectedDate = DEMO_TODAY;
  return s;
}

let state = loadState();

/** Übergibt den Zustand an data.js und speichert ihn. */
function commit() {
  Data.setEntries(state.entries);
  Data.setMedications(state.medications);
  Storage.save(state);
}

/**
 * Zustand ändern: setState(s => { s.selectedDate = "2026-04-14"; })
 * Danach wird die aktuelle Ansicht aktualisiert (render: false unterdrückt das).
 */
function setState(mutator, { render = true } = {}) {
  mutator(state);
  commit();
  if (render) Router.refresh();
}

/** Basis ⇄ Pro (FR-53). Alle Pro-Elemente reagieren sofort. */
function setPlan(plan, billing) {
  if (plan === "basis") Recorder.cancel();     // laufende Aufnahme endet ohne Ergebnis
  setState((s) => {
    s.user.plan = plan;
    if (billing) s.user.billing = billing;
    if (plan === "basis") s.verlauf.features = s.verlauf.features.filter((k) => k !== "husten");
    s.verlauf.selected = null;
  });
}

/** «Demo zurücksetzen» (NFR-07): Ausgangszustand mit den Beispieldaten. Die Anmeldung bleibt erhalten. */
function resetDemo({ keepLogin = true } = {}) {
  const loggedIn = keepLogin && state.loggedIn;
  Recorder.cancel();
  Storage.clear();
  state = defaultState();
  state.loggedIn = loggedIn;
  commit();
}

/* =========================================================
   4. Bausteine
   ========================================================= */
const UI = (() => {
  let toastTimer = null;
  const open = [];   // offene Overlays, oberstes zuletzt

  function toast(message, { duration = 2000 } = {}) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), duration);
  }

  /** Legt ein Overlay an. close(result) schliesst es mit Animation und ruft onClose(result). */
  function createOverlay(html, { center = false, onClose, dismissible = true } = {}) {
    const el = document.createElement("div");
    el.className = "overlay" + (center ? " overlay--center" : "");
    el.innerHTML = `<div class="backdrop"${dismissible ? " data-close" : ""}></div>${html}`;
    $("#overlays").append(el);
    document.body.classList.add("has-overlay");
    const lastFocus = document.activeElement;
    let closed = false;

    const handle = {
      el, dismissible,
      close(result, { silent = false } = {}) {
        if (closed) return;
        closed = true;
        open.splice(open.indexOf(handle), 1);
        if (!open.length) document.body.classList.remove("has-overlay");
        if (silent) el.remove();
        else {
          el.classList.remove("is-open");
          setTimeout(() => el.remove(), 230);
        }
        if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
        if (!silent && onClose) onClose(result);
      },
    };
    el.addEventListener("click", (ev) => { if (ev.target.closest("[data-close]")) handle.close(undefined); });
    open.push(handle);
    requestAnimationFrame(() => {
      el.classList.add("is-open");
      const focusable = el.querySelector("[autofocus], .dialog button, [data-close].icon-btn");
      if (focusable) focusable.focus({ preventScroll: true });
    });
    return handle;
  }

  /** Bottom-Sheet: UI.sheet({ title, html, onClose }) → { el, body, close } */
  function sheet({ title, html, onClose }) {
    const id = "sheet-" + Math.random().toString(36).slice(2, 8);
    const handle = createOverlay(`
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="${id}">
        <div class="sheet__handle"></div>
        <div class="sheet__head">
          <h2 class="sheet__title" id="${id}">${esc(title)}</h2>
          <button class="icon-btn" data-close aria-label="Schliessen">${icon("close")}</button>
        </div>
        <div class="sheet__body">${html}</div>
      </div>`, { onClose });
    handle.body = $(".sheet__body", handle.el);
    return handle;
  }

  /** Bestätigungsdialog im App-Stil: await UI.confirm({ title, text }) → true | false */
  function confirm({ title, text = "", confirmLabel = "OK", cancelLabel = "Abbrechen", iconName = null, dismissible = true }) {
    return new Promise((resolve) => {
      const id = "dlg-" + Math.random().toString(36).slice(2, 8);
      const handle = createOverlay(`
        <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="${id}">
          ${iconName ? `<div class="dialog__icon">${icon(iconName)}</div>` : ""}
          <h2 class="dialog__title" id="${id}">${esc(title)}</h2>
          ${text ? `<p class="dialog__text">${esc(text)}</p>` : ""}
          <div class="dialog__actions">
            ${cancelLabel ? `<button class="btn btn--secondary" data-result="0">${esc(cancelLabel)}</button>` : ""}
            <button class="btn btn--primary" data-result="1">${esc(confirmLabel)}</button>
          </div>
        </div>`, { center: true, dismissible, onClose: (r) => resolve(r === true) });
      handle.el.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-result]");
        if (b) handle.close(b.dataset.result === "1");
      });
    });
  }

  /** Schliesst alle Overlays (beim Routenwechsel ohne Rückruf). */
  function closeAll({ silent = true } = {}) {
    [...open].reverse().forEach((h) => h.close(undefined, { silent }));
  }

  document.addEventListener("keydown", (ev) => {
    const top = open[open.length - 1];
    if (ev.key === "Escape" && top && top.dismissible) top.close(undefined);
  });

  return { toast, sheet, confirm, closeAll, get hasOpen() { return open.length > 0; } };
})();

/* =========================================================
   5. Gemeinsame Bausteine der Bildschirme
   ========================================================= */

/** Zurück-Button mit dem Namen der Herkunftsseite («‹ Heute») */
const backButton = () => {
  const back = Router.backTarget();
  return back ? `<header class="topbar topbar--detail"><a class="back" href="#/${back.path}">${icon("back")}${esc(back.label)}</a></header>` : "";
};
const pageHead = (titleHtml, sub = "") =>
  `<div class="page-head"><h1 class="topbar__title">${titleHtml}</h1>${sub ? `<p class="topbar__sub">${esc(sub)}</p>` : ""}</div>`;
const proTag = ' <span class="pro-tag">PRO</span>';
const flag = '<span class="flag">kritisch</span>';

/** Eine Kachel des Überblicks (FR-12, FR-13, FR-17) */
function tileHtml(key, t) {
  const p = POINTS[key];
  const head = `<span class="tile__head">${icon(p.icon)}${p.title}${p.pro ? proTag : ""}${icon("chev", "chev")}</span>`;
  if (key === "husten" && !isPro()) {
    return `<a class="tile tile--locked" href="#/abo" data-point="husten">${head}
      <span class="tile__value tile__value--text">${icon("lock")}Mit Pro</span>
      <span class="tile__meta">Nächtlicher Husten</span></a>`;
  }
  const meta = t.critical ? `${flag}${t.meta ? " · " + esc(t.meta) : ""}` : esc(t.meta);
  return `<a class="tile${t.critical ? " is-critical" : ""}" href="#/detail/${key}" data-point="${key}">${head}
    <span class="tile__value${t.text ? " tile__value--text" : ""}">${esc(t.value)}${t.unit ? ` <small>${esc(t.unit)}</small>` : ""}</span>
    <span class="tile__meta">${meta}</span></a>`;
}
function tilesHtml(date) {
  const t = Data.getTileSummary(date);
  return `<div class="tiles">${Object.keys(POINTS).map((k) => tileHtml(k, t[k])).join("")}</div>`;
}

/** Chronologische Liste von Einträgen (Uhrzeit, Symbol, Text) */
function entryListHtml(list, { emptyText = "Noch keine Einträge" } = {}) {
  if (!list.length) return `<p class="empty">${esc(emptyText)}</p>`;
  return `<ul class="list">${list.map((e) => `
    <li>
      <span class="list__time">${esc(e.time)}</span>
      ${icon(ENTRY_ICON[e.type], "list__icon")}
      <span class="list__main">${esc(entryText(e))}${e.note ? `<small>${esc(e.note)}</small>` : ""}</span>
    </li>`).join("")}</ul>`;
}

/**
 * Tag der Detailansicht: der auf «Heute» gewählte Tag – ausser die Detailansicht
 * wurde aus den Tagesdetails (#/tag/…) geöffnet, dann dieser Tag.
 */
function detailDate() {
  const top = state.nav[state.nav.length - 1];
  const m = top && /^tag\/(\d{4}-\d{2}-\d{2})$/.exec(top.path);
  return m && Data.hasData(m[1]) ? m[1] : state.selectedDate;
}

/** 7-Tage-Fenster der Detailansichten: Wochenleiste, oder die 7 Tage bis zum gewählten Tag */
function weekWindow(date) {
  const stripStart = Data.addDays(DEMO_TODAY, -6);
  const end = date >= stripStart ? DEMO_TODAY : date;
  const dates = Data.dateRange(Data.addDays(end, -6), end);
  return { dates, labels: dates.map((d) => fmt.weekday(d)), activeIndex: dates.indexOf(date) };
}

const chartCard = (title, chartName, { size = "", link = true, extra = "" } = {}) => `
  <section class="card">
    <p class="card__title">${esc(title)}${link ? ' <a class="section__link" href="#/verlauf">Im Verlauf ansehen</a>' : ""}</p>
    <div class="bar-area ${size}" data-chart="${chartName}"></div>
    ${extra}
  </section>`;

/* =========================================================
   6. Bildschirme
   Jede View: render(params) → HTML, optional mount(root, params),
   update(params) (statt neu zeichnen) und unmount().
   ========================================================= */

/* ---------- Start (FR-01). Ohne Registrierung: Demo-Zweck ---------- */
const StartView = {
  render: () => `
    <div class="start">
      <div class="start__brand">
        <div class="logo">${LOGO_SVG}</div>
        <h1 class="start__name">AsthmaCare</h1>
        <p class="start__claim">${esc(Data.TEXTS.claim)}</p>
      </div>
      <div class="start__actions">
        <a class="btn btn--primary" href="#/login">Anmelden</a>
      </div>
      <p class="disclaimer">${esc(Data.TEXTS.disclaimerShort)}</p>
    </div>`,
};

/* ---------- Anmeldung (FR-02, FR-04) ---------- */
const LoginView = {
  render: () => `
    <header class="topbar topbar--detail"><a class="back" href="#/start">${icon("back")}Zurück</a></header>
    ${pageHead("Anmelden", "Die Demo-Zugangsdaten sind vorausgefüllt.")}
    <form class="card form" novalidate>
      <label class="field">
        <span class="field__label">E-Mail</span>
        <input class="input" type="email" name="email" autocomplete="username" inputmode="email" value="${esc(state.user.email)}">
      </label>
      <label class="field">
        <span class="field__label">Passwort</span>
        <input class="input" type="password" name="password" autocomplete="current-password" value="${esc(Data.defaultUser().password)}">
      </label>
      <p class="field__error" hidden>Bitte E-Mail und Passwort eingeben.</p>
      <button class="btn btn--primary" type="submit">Anmelden</button>
    </form>`,
  mount(root) {
    const form = $("form", root);
    const btn = $('button[type="submit"]', form);
    const { email, password } = form.elements;
    const valid = () => email.value.trim() !== "" && password.value !== "";
    const sync = () => { btn.disabled = !valid(); if (valid()) $(".field__error", form).hidden = true; };
    form.addEventListener("input", sync);
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (!valid()) { $(".field__error", form).hidden = false; return; }
      setState((s) => { s.loggedIn = true; s.selectedDate = DEMO_TODAY; s.nav = []; }, { render: false });
      location.hash = "#/heute";
    });
    sync();
  },
};

/* ---------- Heute (FR-10 bis FR-18) ---------- */
const HeuteView = {
  render() {
    const u = state.user;
    const d = state.selectedDate;
    const isToday = d === DEMO_TODAY;
    const strip = Data.dateRange(Data.addDays(DEMO_TODAY, -6), DEMO_TODAY);
    const critical = new Set(Data.criticalDays(strip[0], DEMO_TODAY, { includeCough: isPro() }));
    return `
      <header class="topbar">
        <div>
          <h1 class="topbar__title">Guten Tag, ${esc(u.firstName)}</h1>
          <p class="topbar__sub">${fmt.dateLong(d)} · ${esc(u.location.city)}</p>
          ${isToday ? "" : `<button class="today-link" data-action="today">Zurück zu heute</button>`}
        </div>
        <a class="avatar" href="#/profil" aria-label="Profil">${esc(u.firstName[0] + u.lastName[0])}</a>
      </header>

      <nav class="weekstrip" aria-label="Tag wählen">
        ${strip.map((x) => {
          const on = x === d, crit = critical.has(x);
          return `<button class="weekstrip__day${on ? " is-active" : ""}${crit ? " has-critical" : ""}" data-date="${x}"
            ${on ? 'aria-current="date"' : ""} aria-label="${fmt.dateLong(x)}${crit ? ", mit kritischem Wert" : ""}">
            ${x === DEMO_TODAY ? "Heute" : fmt.weekday(x)}<b>${Number(x.slice(8))}</b></button>`;
        }).join("")}
      </nav>

      <section class="section">
        <div class="section__head">
          <h2 class="section__title">Überblick</h2>
          <a class="section__link" href="#/protokoll">Alle Einträge</a>
        </div>
        ${tilesHtml(d)}
      </section>

      <div class="section">
        <a class="btn btn--primary" href="#/erfassen">${icon("plus")}Eintrag erfassen</a>
      </div>
      <p class="disclaimer">${esc(Data.TEXTS.disclaimerShort)}</p>`;
  },
  mount(root) {
    root.addEventListener("click", (ev) => {
      const day = ev.target.closest("[data-date]");
      if (day) setState((s) => { s.selectedDate = day.dataset.date; });
      if (ev.target.closest('[data-action="today"]')) setState((s) => { s.selectedDate = DEMO_TODAY; });
    });
  },
};

/* ---------- Erfassen (Kap. 4.3): Auswahl und Formulare im Bottom-Sheet ---------- */

/** Prüft den Zeitpunkt: nicht in der Zukunft (Datum gegen DEMO_TODAY, Uhrzeit gegen die echte Uhrzeit). */
function timeError(date, time) {
  if (!date || !time) return "Bitte Datum und Uhrzeit angeben.";
  if (date < Data.DATA_START) return "Das Datum liegt vor Beginn der Aufzeichnung.";
  if (date > DEMO_TODAY || (date === DEMO_TODAY && time > nowTime())) return "Der Zeitpunkt liegt in der Zukunft.";
  return "";
}
const timeFields = (timeLabel = "Uhrzeit") => `
  <div class="field-row">
    <label class="field"><span class="field__label">Datum</span>
      <input class="input" type="date" name="date" min="${Data.DATA_START}" max="${DEMO_TODAY}" value="${DEMO_TODAY}"></label>
    <label class="field"><span class="field__label">${timeLabel}</span>
      <input class="input" type="time" name="time" value="${nowTime()}"></label>
  </div>`;
const formFoot = () => `
  <p class="field__error" hidden></p>
  <button class="btn btn--primary" type="submit" disabled>Speichern</button>`;

/** Verdrahtet Validierung und Speichern eines Formulars. getEntry() → Eintrag oder null (ungültig). */
function wireForm(form, getEntry, { onChange } = {}) {
  const btn = $('button[type="submit"]', form);
  const err = $(".field__error", form);
  const sync = () => {
    if (onChange) onChange();
    const { date, time } = form.elements;
    const tErr = timeError(date.value, time.value);
    const entry = getEntry();
    err.textContent = tErr;
    err.hidden = !tErr;
    btn.disabled = !!tErr || !entry;
  };
  form.addEventListener("input", sync);
  form.addEventListener("change", sync);
  form.addEventListener("click", (ev) => { if (ev.target.closest("button[type=button]")) setTimeout(sync); });
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    sync();
    if (btn.disabled) return;
    const { date, time } = form.elements;
    const entry = { id: newId(), date: date.value, time: time.value, ...getEntry() };
    setState((s) => { s.entries.push(entry); s.selectedDate = entry.date; }, { render: false });
    UI.toast("Gespeichert");
    Router.finishOverlay("heute");
  });
  sync();
}
const pressed = (el, on) => el.setAttribute("aria-pressed", on ? "true" : "false");

const SymptomForm = {
  html: () => `
    <form class="form" novalidate>
      <div class="field">
        <span class="field__label">Symptome (mehrere möglich)</span>
        <div class="toggle-grid">${Data.SYMPTOMS.map((s) =>
          `<button type="button" class="toggle" aria-pressed="false" data-sym="${esc(s.name)}">${esc(s.name)}</button>`).join("")}</div>
      </div>
      <div data-borgs></div>
      <label class="field"><span class="field__label">Notiz (optional)</span>
        <textarea class="input input--area" name="note" maxlength="200" rows="2"></textarea>
        <span class="form__hint counter" data-counter>0 / 200</span></label>
      ${timeFields()}
      ${formFoot()}
    </form>`,
  mount(root) {
    const form = $("form", root);
    const selected = new Map();     // Name → Borg (null = nicht angegeben)
    const borgs = $("[data-borgs]", form);
    const drawBorgs = () => {
      borgs.innerHTML = [...selected].map(([name, val]) => `
        <div class="borg${val === null ? " is-unset" : ""}" data-borg="${esc(name)}">
          <div class="borg__head"><span>${esc(name)}</span><output>${val === null ? "Stärke wählen" : `Borg ${val}`}</output></div>
          <input type="range" min="0" max="10" step="1" value="${val ?? 0}" aria-label="Stärke ${esc(name)} auf der Borg-Skala">
          <div class="borg__scale"><span>0 keine</span><span>5 stark</span><span>10 maximal</span></div>
        </div>`).join("");
    };
    form.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-sym]");
      if (!b) return;
      const name = b.dataset.sym;
      if (selected.has(name)) selected.delete(name); else selected.set(name, null);
      pressed(b, selected.has(name));
      drawBorgs();
    });
    borgs.addEventListener("input", (ev) => {
      const box = ev.target.closest("[data-borg]");
      if (!box) return;
      const val = Number(ev.target.value);
      selected.set(box.dataset.borg, val);
      box.classList.remove("is-unset");
      $("output", box).textContent = `Borg ${val}`;
    });
    form.elements.note.addEventListener("input", () => { $("[data-counter]", form).textContent = `${form.elements.note.value.length} / 200`; });
    wireForm(form, () => selected.size
      ? { type: "symptom", symptoms: [...selected].map(([name, borg]) => ({ name, borg })), note: form.elements.note.value.trim().slice(0, 200) }
      : null);
  },
};

const MedForm = {
  html: () => `
    <form class="form" novalidate>
      <div class="field">
        <span class="field__label">Medikament</span>
        <div class="toggle-grid">${Data.getMedications().map((m) =>
          `<button type="button" class="toggle" aria-pressed="false" data-med="${m.id}">${esc(m.name)}</button>`).join("")}</div>
      </div>
      <div class="field">
        <span class="field__label">Anzahl <span data-unit>Hübe / Dosen</span></span>
        <div class="stepper-row">
          <span class="stepper">
            <button type="button" class="stepper__btn" data-step="-1" aria-label="Weniger">−</button>
            <span class="stepper__value" data-amount>1</span>
            <button type="button" class="stepper__btn" data-step="1" aria-label="Mehr">+</button>
          </span>
          <button type="button" class="link-btn" data-last disabled>Wie letztes Mal</button>
        </div>
        <p class="form__hint" data-last-hint></p>
      </div>
      ${timeFields()}
      ${formFoot()}
    </form>`,
  mount(root, preselect) {
    const form = $("form", root);
    let medId = preselect || null, amount = 1;
    const draw = () => {
      $$("[data-med]", form).forEach((b) => pressed(b, b.dataset.med === medId));
      $("[data-amount]", form).textContent = amount;
      $('[data-step="-1"]', form).disabled = amount <= 1;
      const med = medId && Data.getMed(medId);
      $("[data-unit]", form).textContent = med ? `(${med.unitPlural})` : "Hübe / Dosen";
      const last = medId && Data.lastMedicationEntry(medId);
      $("[data-last]", form).disabled = !last;
      $("[data-last-hint]", form).textContent = last
        ? `Letztes Mal: ${last.amount} ${last.amount === 1 ? med.unit : med.unitPlural} · ${fmt.dateShort(last.date)} ${last.time}` : "";
    };
    form.addEventListener("click", (ev) => {
      const m = ev.target.closest("[data-med]");
      const st = ev.target.closest("[data-step]");
      if (m) { medId = m.dataset.med; amount = 1; }
      if (st) amount = Math.min(20, Math.max(1, amount + Number(st.dataset.step)));
      if (ev.target.closest("[data-last]")) { const last = Data.lastMedicationEntry(medId); if (last) amount = last.amount; }
      draw();
    });
    draw();
    wireForm(form, () => (medId ? { type: "medication", medId, amount } : null));
  },
};

const ActivityForm = {
  html: () => `
    <form class="form" novalidate>
      <div class="field">
        <span class="field__label">Art</span>
        <div class="toggle-grid">${Data.ACTIVITY_KINDS.map((k) =>
          `<button type="button" class="toggle" aria-pressed="false" data-kind="${k}">${k}</button>`).join("")}</div>
      </div>
      <div class="field">
        <span class="field__label">Dauer</span>
        <div class="stepper-row">
          <span class="stepper">
            <button type="button" class="stepper__btn" data-step="-5" aria-label="5 Minuten weniger">−</button>
            <span class="stepper__value" data-dur style="min-width:4.5ch">– min</span>
            <button type="button" class="stepper__btn" data-step="5" aria-label="5 Minuten mehr">+</button>
          </span>
          <span class="quick">${[15, 30, 45, 60].map((m) => `<button type="button" class="toggle" aria-pressed="false" data-quick="${m}">${m}</button>`).join("")}</span>
        </div>
      </div>
      <div class="field">
        <span class="field__label">Intensität (optional)</span>
        <div class="toggle-grid">${Data.INTENSITIES.map((i) =>
          `<button type="button" class="toggle" aria-pressed="false" data-int="${i}">${i}</button>`).join("")}</div>
      </div>
      ${timeFields("Startzeit")}
      ${formFoot()}
    </form>`,
  mount(root) {
    const form = $("form", root);
    let kind = null, dur = null, intensity = null;
    const draw = () => {
      $$("[data-kind]", form).forEach((b) => pressed(b, b.dataset.kind === kind));
      $$("[data-int]", form).forEach((b) => pressed(b, b.dataset.int === intensity));
      $$("[data-quick]", form).forEach((b) => pressed(b, Number(b.dataset.quick) === dur));
      $("[data-dur]", form).textContent = dur ? `${dur} min` : "– min";
      $('[data-step="-5"]', form).disabled = !dur || dur <= 5;
    };
    form.addEventListener("click", (ev) => {
      const k = ev.target.closest("[data-kind]"), st = ev.target.closest("[data-step]");
      const q = ev.target.closest("[data-quick]"), it = ev.target.closest("[data-int]");
      if (k) kind = k.dataset.kind;
      if (st) dur = Math.min(600, Math.max(5, (dur || 0) + Number(st.dataset.step)));
      if (q) dur = Number(q.dataset.quick);
      if (it) intensity = intensity === it.dataset.int ? null : it.dataset.int;
      draw();
    });
    draw();
    wireForm(form, () => (kind && dur ? { type: "activity", kind, durationMin: dur, intensity } : null));
  },
};

const FORM_VIEWS = { symptom: SymptomForm, medikament: MedForm, aktivitaet: ActivityForm };

const ErfassenOverlay = {
  open([form]) {
    if (!form) {
      const sheet = UI.sheet({
        title: "Eintrag erfassen",
        html: `<div class="choice-grid">${Object.entries(FORMS).map(([key, f]) =>
          `<button class="choice" data-form="${key}">${icon(f.icon)}${f.title}</button>`).join("")}</div>`,
        onClose: () => Router.closeOverlay(),
      });
      sheet.el.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-form]");
        if (b) location.replace(`#/erfassen/${b.dataset.form}`);
      });
      return;
    }
    const view = FORM_VIEWS[form];
    const sheet = UI.sheet({ title: `${FORMS[form].title} erfassen`, html: view.html(), onClose: () => Router.closeOverlay() });
    view.mount(sheet.body);
  },
};

/* ---------- Detailansichten (Kap. 4.7) ---------- */
const DETAILS = {
  /* FR-70 */
  pollen: {
    render(date, day) {
      const p = day.pollen;
      const type = Data.POLLEN_TYPES.find((t) => t.key === p.key);
      const [b1, b2, b3] = type.bounds;
      return `
        ${backButton()}
        ${pageHead("Pollen", fmt.dateLong(date))}
        <section class="card">
          <div class="hero"><span class="hero__value hero__value--text">${p.name} ${p.label}</span></div>
          <p class="hero__sub">${p.critical ? flag + " · " : ""}${fmt.number(p.value)} Pollen/m³ · stärkste Pollenart</p>
        </section>
        <section class="card card--flush"><ul class="list">
          ${day.pollenList.map((x) => `
            <li class="${x.key === p.key ? "is-strongest" : ""}">
              <span class="list__main">${x.name}</span>
              <span class="list__end">${fmt.number(x.value)} /m³ · ${x.label}${x.critical ? flag : ""}</span>
            </li>`).join("")}
        </ul></section>
        ${chartCard(`${p.name} – letzte 7 Tage`, "week", { size: "bar-area--sm",
          extra: `<p class="legend">Stufen ${p.name} (Pollen/m³): gering &lt; ${b1} · mässig ${b1}–${b2 - 1} · stark ${b2}–${b3 - 1} · sehr stark ≥ ${b3}. «Kritisch» ab stark.</p>` })}
        <p class="disclaimer">${esc(Data.TEXTS.sourceEnvironment)}</p>`;
    },
    charts(root, date, day) {
      const w = weekWindow(date), key = day.pollen.key, name = day.pollen.name;
      const values = w.dates.map((d) => Data.getDay(d).pollenList.find((x) => x.key === key).value);
      return [Charts.bar($('[data-chart="week"]', root), {
        labels: w.labels, values, activeIndex: w.activeIndex,
        tooltip: { title: (i) => fmt.dateMedium(w.dates[i]), label: (i) => `${name} ${fmt.number(values[i])} /m³` },
      })];
    },
  },

  /* FR-71 */
  wetter: {
    render(date, day) {
      const w = day.weather;
      return `
        ${backButton()}
        ${pageHead("Wetter", fmt.dateLong(date))}
        <section class="card">
          <div class="hero"><span class="hero__value">${w.tMax}°</span><span class="hero__unit">/ ${w.tMin}° · Höchst- / Tiefstwert</span></div>
          ${w.tempCritical ? `<p class="hero__sub">${flag} · Tagesminimum unter ${fmt.number(Data.THRESHOLDS.tempMinBelow)} °C</p>` : ""}
          <div class="hero"><span class="hero__value">${w.humidity} %</span><span class="hero__unit">Luftfeuchtigkeit${w.rain ? " · Regen" : ""}</span></div>
          ${w.humidityCritical ? `<p class="hero__sub">${flag} · unter ${Data.THRESHOLDS.humidityBelow} %</p>` : ""}
        </section>
        ${chartCard("Temperatur – letzte 7 Tage", "temp", { size: "bar-area--sm" })}
        ${chartCard("Luftfeuchtigkeit – letzte 7 Tage", "hum", { size: "bar-area--sm", link: false,
          extra: `<p class="legend">«Kritisch»: Luftfeuchtigkeit unter ${Data.THRESHOLDS.humidityBelow} % oder Tagesminimum unter ${fmt.number(Data.THRESHOLDS.tempMinBelow)} °C (Demo-Annahmen).</p>` })}
        <p class="disclaimer">${esc(Data.TEXTS.sourceEnvironment)}</p>`;
    },
    charts(root, date) {
      const w = weekWindow(date);
      const days = w.dates.map((d) => Data.getDay(d).weather);
      return [
        Charts.bar($('[data-chart="temp"]', root), {
          labels: w.labels, values: days.map((x) => [x.tMin, x.tMax]), activeIndex: w.activeIndex, floating: true,
          tooltip: { title: (i) => fmt.dateMedium(w.dates[i]), label: (i) => `${days[i].tMax}° / ${days[i].tMin}°` },
        }),
        Charts.bar($('[data-chart="hum"]', root), {
          labels: w.labels, values: days.map((x) => x.humidity), activeIndex: w.activeIndex,
          tooltip: { title: (i) => fmt.dateMedium(w.dates[i]), label: (i) => `Luftfeuchtigkeit ${days[i].humidity} %` },
        }),
      ];
    },
  },

  /* FR-73 */
  symptome: {
    render(date, day) {
      const s = day.symptoms;
      return `
        ${backButton()}
        ${pageHead("Symptome", fmt.dateLong(date))}
        <section class="card">
          ${s.entries.length
            ? `<div class="hero"><span class="hero__value">${s.maxBorg ?? "–"}</span><span class="hero__unit">/ 10 höchste Stärke</span></div>
               <p class="hero__sub">${esc(s.names.join(", "))}</p>`
            : `<div class="hero"><span class="hero__value hero__value--text">Keine erfasst</span></div>`}
        </section>
        <section class="card card--flush">${entryListHtml(s.entries, { emptyText: "Keine Symptome erfasst" })}</section>
        ${chartCard("Höchste Stärke – letzte 7 Tage", "week", { size: "bar-area--sm" })}
        <div class="section"><a class="btn btn--secondary" href="#/erfassen/symptom">${icon("plus")}Symptom erfassen</a></div>
        <p class="disclaimer">Stärke auf der Borg-Skala: 0 = keine, 5 = stark, 10 = maximal.</p>`;
    },
    charts(root, date) {
      const w = weekWindow(date);
      const values = w.dates.map((d) => Data.getDay(d).symptoms.maxBorg ?? 0);
      return [Charts.bar($('[data-chart="week"]', root), {
        labels: w.labels, values, activeIndex: w.activeIndex,
        tooltip: { title: (i) => fmt.dateMedium(w.dates[i]), label: (i) => (values[i] ? `Borg ${values[i]}` : "Keine Symptome") },
      })];
    },
  },

  /* FR-72: Stepper für schnelles Erfassen */
  medikamente: {
    medRows(date, day) {
      return `<ul class="list">${Data.getMedications().map((m) => {
        const n = day.medications.byMed[m.id] || 0;
        return `<li>
          <span class="list__main">${esc(m.name)}<small>${esc(m.type)} · ${esc(m.unitPlural)}</small></span>
          <span class="stepper">
            <button class="stepper__btn" data-med="${m.id}" data-op="-1" aria-label="${esc(m.short)}: ${m.unit === "Tablette" ? "eine Tablette" : "einen Hub"} weniger" ${n ? "" : "disabled"}>−</button>
            <span class="stepper__value" aria-live="polite">${n}</span>
            <button class="stepper__btn" data-med="${m.id}" data-op="1" aria-label="${esc(m.short)}: ${m.unit === "Tablette" ? "eine Tablette" : "einen Hub"} mehr">+</button>
          </span>
        </li>`;
      }).join("")}</ul>`;
    },
    logHtml(date, day) {
      const title = date === DEMO_TODAY ? "Heute erfasst" : `Erfasst am ${fmt.dateShort(date)}`;
      return `<p class="card__title" style="margin:10px 0 0">${title}</p>
        ${day.medications.entries.length ? `<ul class="list">${day.medications.entries.map((e) => {
          const m = Data.getMed(e.medId);
          return `<li><span class="list__time">${esc(e.time)}</span><span class="list__main">${esc(m ? m.name : e.medId)}</span>
            <span class="list__end">${e.amount} ${m ? (e.amount === 1 ? m.unit : m.unitPlural) : ""}</span></li>`;
        }).join("")}</ul>` : '<p class="empty">Noch nichts erfasst</p>'}`;
    },
    ventolin(date) {
      const w = weekWindow(date);
      return { w, values: w.dates.map((d) => Data.getDay(d).medications.byMed[Data.RESCUE_MED_ID] || 0) };
    },
    render(date, day) {
      return `
        ${backButton()}
        ${pageHead("Medikamente", fmt.dateLong(date))}
        <section class="card card--flush" data-part="meds">${this.medRows(date, day)}</section>
        <section class="card card--flush" data-part="log">${this.logHtml(date, day)}</section>
        ${chartCard("Ventolin – letzte 7 Tage", "week", { size: "bar-area--xs" })}
        <div class="section"><a class="btn btn--secondary" href="#/erfassen/medikament">${icon("plus")}Medikament erfassen</a></div>
        <p class="disclaimer">${esc(Data.TEXTS.medicationNote)}</p>`;
    },
    charts(root, date) {
      const { w, values } = this.ventolin(date);
      return [Charts.bar($('[data-chart="week"]', root), {
        labels: w.labels, values, activeIndex: w.activeIndex,
        tooltip: { title: (i) => fmt.dateMedium(w.dates[i]), label: (i) => `Ventolin ${values[i]} ${values[i] === 1 ? "Hub" : "Hübe"}` },
      })];
    },
    mount(root, date) {
      root.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-med][data-op]");
        if (!b || b.disabled) return;
        const medId = b.dataset.med;
        if (b.dataset.op === "1") {
          setState((s) => { s.entries.push({ id: newId(), date, time: date === DEMO_TODAY ? nowTime() : "12:00", type: "medication", medId, amount: 1 }); });
        } else {
          setState((s) => {
            const mine = s.entries.filter((e) => e.date === date && e.type === "medication" && e.medId === medId)
              .sort((a, c) => a.time.localeCompare(c.time));
            const last = mine[mine.length - 1];
            if (!last) return;
            if (last.amount > 1) last.amount -= 1;
            else s.entries.splice(s.entries.indexOf(last), 1);
          });
        }
      });
    },
    /** Aktualisiert Liste, Protokoll und Diagramm ohne Neuaufbau */
    update(root, date, charts) {
      const day = Data.getDay(date);
      $('[data-part="meds"]', root).innerHTML = this.medRows(date, day);
      $('[data-part="log"]', root).innerHTML = this.logHtml(date, day);
      Charts.updateBar(charts[0], { values: this.ventolin(date).values });
    },
  },

  /* FR-75 */
  aktivitaet: {
    render(date, day) {
      const a = day.activity;
      return `
        ${backButton()}
        ${pageHead("Aktivität", fmt.dateLong(date))}
        <section class="card">
          ${a.entries.length
            ? `<div class="hero"><span class="hero__value">${a.totalMin}</span><span class="hero__unit">Minuten aktiv</span></div>
               <p class="hero__sub">Zuletzt: ${esc(a.last.kind)} um ${esc(a.last.time)}</p>`
            : `<div class="hero"><span class="hero__value hero__value--text">Keine erfasst</span></div>`}
        </section>
        <section class="card card--flush">${entryListHtml(a.entries, { emptyText: "Keine Aktivitäten erfasst" })}</section>
        ${chartCard("Minuten – letzte 7 Tage", "week", { size: "bar-area--sm" })}
        <div class="section"><a class="btn btn--secondary" href="#/erfassen/aktivitaet">${icon("plus")}Aktivität erfassen</a></div>`;
    },
    charts(root, date) {
      const w = weekWindow(date);
      const values = w.dates.map((d) => Data.getDay(d).activity.totalMin);
      return [Charts.bar($('[data-chart="week"]', root), {
        labels: w.labels, values, activeIndex: w.activeIndex,
        tooltip: { title: (i) => fmt.dateMedium(w.dates[i]), label: (i) => `${values[i]} min` },
      })];
    },
  },

  /* FR-74 (nur Pro) mit Nachtaufnahme (Kap. 4.6) */
  husten: {
    recTitle(r) {
      if (r.source === "demo") return `Nacht ${fmt.night(r.date)} (Demo)`;
      if (r.source === "live") return "Live-Aufnahme";
      return `Nacht ${fmt.night(r.date)}`;
    },
    allRecordings: () => [...state.recordings, ...Data.baseRecordings()],
    recList(all, limit) {
      return `<ul class="list">${all.slice(0, limit).map((r) => `
        <li>
          <span class="list__main">${esc(this.recTitle(r))}<small>${esc(r.start)}–${esc(r.end)} · ${durationText(r.durationSec)}</small></span>
          <span class="list__end">${r.total} ×</span>
        </li>`).join("")}</ul>`;
    },
    render(date, day) {
      const c = day.cough;
      const avg = c.avg7d;
      const cmp = avg === null ? "" : c.deltaPct > 0 ? `${c.deltaPct} % über dem 7-Nächte-Schnitt (Ø ${fmt.number(avg)})`
        : c.deltaPct < 0 ? `${-c.deltaPct} % unter dem 7-Nächte-Schnitt (Ø ${fmt.number(avg)})` : `gleich wie der 7-Nächte-Schnitt (Ø ${fmt.number(avg)})`;
      const all = this.allRecordings();
      const running = !!state.activeRecording;
      return `
        ${backButton()}
        ${pageHead("Nächtlicher Husten" + proTag, `Nacht ${fmt.night(date)} · ${c.sleepStart}–${c.sleepEnd}`)}
        <section class="card">
          <div class="hero"><span class="hero__value">${c.total}</span><span class="hero__unit">Hustenereignisse</span></div>
          <p class="hero__sub">${c.critical ? flag + " · " : ""}${cmp}</p>
        </section>
        ${chartCard("Pro Stunde", "hours", { link: false })}
        ${chartCard("Letzte 7 Nächte", "nights", { size: "bar-area--sm", extra: '<p class="legend" data-preview hidden>Heller Balken: Nacht 15./16. April (Demo)</p>' })}
        <div class="section">
          ${running
            ? `<a class="btn btn--dark" href="#/aufnahme">${icon("moon")}Aufnahme läuft · öffnen</a>`
            : `<button class="btn btn--dark" data-action="record">${icon("moon")}Nachtaufnahme starten</button>`}
        </div>
        <section class="card card--flush">
          <p class="card__title" style="margin:10px 0 0">Bisherige Aufnahmen</p>
          <div data-recs>${this.recList(all, 5)}</div>
          ${all.length > 5 ? `<div style="text-align:center"><button class="link-btn" data-action="all-recs">Alle ${all.length} anzeigen</button></div>` : ""}
        </section>
        <p class="disclaimer">Die Analyse läuft auf dem Gerät, Audiodaten verlassen es nicht. Hustenereignisse werden dokumentiert, nicht medizinisch bewertet. ${esc(Data.TEXTS.sourceCough)}</p>`;
    },
    charts(root, date, day) {
      const per = day.cough.perHour;
      const hours = Charts.bar($('[data-chart="hours"]', root), {
        labels: per.map((h) => h.hour), values: per.map((h) => h.count), activeIndex: -1,
        tooltip: { title: (i) => `${per[i].hour}–${pad2((Number(per[i].hour) + 1) % 24)} Uhr`, label: (i) => `${per[i].count} Hustenereignisse` },
      });
      const w = weekWindow(date);
      const labels = [...w.labels];
      const titles = w.dates.map((d) => `Nacht ${fmt.night(d)}`);
      const values = w.dates.map((d) => Data.getDay(d).cough.total);
      let previewIndex = -1;
      const demo = state.recordings.find((r) => r.date === DEMO_NIGHT);
      if (demo && w.dates[w.dates.length - 1] === DEMO_TODAY) {      // Vorschau-Balken «16.04. (Demo)» (FR-66)
        labels.push(fmt.dateShort(DEMO_NIGHT));
        titles.push(Data.FAST_FORWARD_NIGHT.label);
        values.push(demo.total);
        previewIndex = values.length - 1;
        $("[data-preview]", root).hidden = false;
      }
      const nights = Charts.bar($('[data-chart="nights"]', root), {
        labels, values, activeIndex: w.activeIndex, previewIndex,
        tooltip: { title: (i) => titles[i], label: (i) => `${values[i]} Hustenereignisse` },
      });
      return [hours, nights];
    },
    mount(root) {
      root.addEventListener("click", (ev) => {
        if (ev.target.closest('[data-action="record"]')) openRecordingSheet();
        const more = ev.target.closest('[data-action="all-recs"]');
        if (more) { $("[data-recs]", root).innerHTML = this.recList(this.allRecordings(), Infinity); more.remove(); }
      });
    },
  },
};

/** Gesperrter Zustand Husten in Basis (FR-74) */
const coughLockedHtml = () => `
  ${backButton()}
  ${pageHead("Nächtlicher Husten" + proTag)}
  <section class="card locked">
    <div class="locked__icon">${icon("lock")}</div>
    <p>${esc(Data.TEXTS.proTeaser)}</p>
    <a class="btn btn--primary" href="#/abo">Pro freischalten</a>
  </section>
  <p class="disclaimer">${esc(Data.TEXTS.sourceCough)}</p>`;

const DetailView = {
  charts: [],
  root: null,
  render([point]) {
    if (point === "husten" && !isPro()) return coughLockedHtml();
    const date = detailDate();
    return DETAILS[point].render(date, Data.getDay(date));
  },
  mount(root, [point]) {
    this.root = root;
    if (point === "husten" && !isPro()) return;
    const d = DETAILS[point], date = detailDate();
    this.charts = d.charts ? d.charts(root, date, Data.getDay(date)) : [];
    if (d.mount) d.mount(root, date);
  },
  update([point]) {
    const d = DETAILS[point];
    if (!d.update || (point === "husten" && !isPro())) return false;
    d.update(this.root, detailDate(), this.charts);
    return true;
  },
  unmount() { this.charts.forEach(Charts.destroy); this.charts = []; },
};

/* ---------- Tagesdetails (FR-76) ---------- */
const TagView = {
  render: ([date]) => `
    ${backButton()}
    ${pageHead(fmt.dateLong(date))}
    <section class="section">${tilesHtml(date)}</section>
    <section class="section">
      <div class="section__head"><h2 class="section__title">Tagesprotokoll</h2></div>
    </section>
    <section class="card card--flush" style="margin-top:0">${entryListHtml(Data.getEntries(date))}</section>`,
};

/* ---------- Tagesprotokoll (FR-14: «Alle Einträge») ---------- */
const ProtokollView = {
  render() {
    const list = Data.getEntries(state.selectedDate);
    return `
      ${backButton()}
      ${pageHead("Alle Einträge", fmt.dateLong(state.selectedDate))}
      <section class="card card--flush">${entryListHtml(list)}</section>
      ${list.length ? "" : `<div class="section"><a class="btn btn--primary" href="#/erfassen">${icon("plus")}Eintrag erfassen</a></div>`}`;
  },
};

/* ---------- Verlauf (FR-30 bis FR-35, FR-39) ---------- */
const VerlaufView = {
  chart: null,
  root: null,

  /** Alles, was Diagramm und Beschriftung brauchen, aus state.verlauf berechnet */
  model() {
    const v = state.verlauf;
    const features = v.features.filter((k) => k !== "husten" || isPro());
    const ref = Data.getSeries("pollen", v.period, v.end);           // Punkte, Beschriftung, Datum
    const series = features.map((k) => {
      const s = Data.getSeries(k, v.period, v.end);
      return { key: k, norm: s.norm, raw: s.raw, pollenTypes: s.points.map((p) => p.pollenType) };
    });
    let selected = v.selected;
    if (selected === null || selected >= ref.points.length) {
      if (isPro()) selected = Data.maxCoughIndex(v.period, v.end);
      else { const r = Data.getSeries("symptome", v.period, v.end).raw; selected = r.indexOf(Math.max(...r.filter((x) => x !== null))); }
      if (selected < 0) selected = ref.points.length - 1;
    }
    const n = ref.points.length;
    const nonEmpty = ref.labels.map((l, i) => (l ? i : -1)).filter((i) => i >= 0);
    const yearTicks = new Set(nonEmpty.filter((_, k) => (nonEmpty.length - 1 - k) % 2 === 0));
    const tickFilter = v.period === "woche" ? () => true
      : v.period === "monat" ? (i) => (n - 1 - i) % 5 === 0
      : (i) => yearTicks.has(i);
    const { from, to } = Data.periodBounds(v.period, v.end);
    const label = v.period === "jahr"
      ? `${fmt.monthShort(from)} ${from.slice(0, 4)} – ${fmt.monthShort(to)} ${to.slice(0, 4)}`
      : fmt.range(from, to);
    const step = v.period === "woche" ? 7 : 31;
    return {
      v, features, ref, series, selected, tickFilter, label, from,
      prevDisabled: v.period === "jahr" || from <= Data.DATA_START,
      nextDisabled: v.end >= DEMO_TODAY,
      step,
    };
  },

  chartOpts(m) {
    return {
      period: m.v.period, labels: m.ref.labels, titles: m.ref.points.map((p) => p.title),
      selected: m.selected, series: m.series, tickFilter: m.tickFilter,
      formatValue: Data.formatFeature,
      onSelect: (i) => setState((s) => { s.verlauf.selected = i; }),
    };
  },

  peekHtml(m) {
    const p = m.ref.points[m.selected];
    const hasData = p && p.raw !== null;
    const vals = !hasData ? ["Keine Daten"]
      : m.series.map((s) => Data.formatFeature(s.key, s.raw[m.selected], s.pollenTypes[m.selected]));
    const title = m.v.period === "jahr" ? `Woche ${p.title}` : fmt.dateMedium(p.date);
    return `
      <button class="day-peek" data-action="peek" ${hasData ? "" : "disabled"}
        aria-label="${esc(title)}: ${m.v.period === "jahr" ? "Woche anzeigen" : "Tagesdetails öffnen"}">
        <span class="day-peek__date">${esc(title)}</span>
        <span class="day-peek__vals">${esc(vals.join(" · "))}</span>
        ${icon("chev", "chev")}
      </button>`;
  },

  /** Drei Kennzahlen mit Veränderung zur Vorperiode (FR-36). Basis: Ø Symptomstärke statt Husten. */
  statsHtml(m) {
    const st = Data.getPeriodStats(m.v.period, m.v.end);
    const c = st.cur;
    if (!c) return "";
    const vs = { woche: "ggü. Vorw.", monat: "ggü. Vorm." }[m.v.period];
    const delta = (d, decimals = 0) => {
      if (m.v.period === "jahr") return "in 52 Wochen";
      if (d === null || d === undefined) return "ohne Vergleich";
      const n = decimals ? Math.round(d * 10) / 10 : d;
      return `${n > 0 ? "▲" : n < 0 ? "▼" : "±"} ${fmt.number(Math.abs(n), Number.isInteger(n) ? 0 : 1)} ${vs}`;
    };
    const first = isPro()
      ? { label: "Ø\u00a0Husten/Nacht", value: fmt.number(Math.round(c.coughAvg)), delta: delta(st.delta.coughAvg) }
      : { label: "Ø\u00a0Symptomstärke", value: c.symptomAvg === null ? "–" : fmt.number(c.symptomAvg, 1), delta: delta(st.delta.symptomAvg, 1) };
    const stat = (x) => `<div class="stat"><p class="stat__label">${x.label}</p><p class="stat__value">${x.value}</p><p class="stat__delta">${esc(x.delta)}</p></div>`;
    return [
      first,
      { label: "Symptomtage", value: m.v.period === "jahr" ? fmt.number(c.symptomDays) : `${c.symptomDays} / ${c.daysWithData}`, delta: delta(st.delta.symptomDays) },
      { label: "Hübe Ventolin", value: fmt.number(c.ventolin), delta: delta(st.delta.ventolin) },
    ].map(stat).join("");
  },

  /** Beschreibende Beobachtung aus den Daten des Zeitraums (FR-37) */
  insightHtml(m) {
    const o = Data.getObservation(m.v.period, m.v.end, { plan: state.user.plan });
    const text = esc(o.text).replace(esc(o.highlight), `<b>${esc(o.highlight)}</b>`);
    return `<p>${text}</p><p class="insight__note">${esc(Data.TEXTS.observationNote)}</p>`;
  },

  chipsHtml(m) {
    return Data.FEATURES.map((f) => {
      const locked = f.key === "husten" && !isPro();
      const on = !locked && m.features.includes(f.key);
      const ln = f.key === "aktivitaet" ? "aktiv" : f.key;
      return `<button class="chip-btn${locked ? " is-locked" : ""}" data-feature="${f.key}" aria-pressed="${on}">
        ${locked ? icon("lock") : `<svg viewBox="0 0 22 8" aria-hidden="true"><line class="ln ln--${ln}" x1="1" y1="4" x2="21" y2="4"/></svg>`}
        ${f.label}</button>`;
    }).join("");
  },

  render() {
    const m = this.model();
    const seg = (key, label) => `<input type="radio" name="period" id="p-${key}" value="${key}" ${m.v.period === key ? "checked" : ""}><label for="p-${key}">${label}</label>`;
    return `
      <header class="topbar"><div><h1 class="topbar__title">Verlauf</h1></div></header>
      <span class="verlauf-marker" hidden></span>

      <div class="segmented" role="radiogroup" aria-label="Zeitraum">
        ${seg("jahr", "Jahr")}${seg("monat", "Monat")}${seg("woche", "Woche")}
      </div>

      <section class="card">
        <div class="chart-head">
          <span class="chart-head__label" data-part="label">${esc(m.label)}</span>
          <div class="period-nav">
            <button data-action="prev" aria-label="Vorheriger Zeitraum" ${m.prevDisabled ? "disabled" : ""}>${icon("back")}</button>
            <button data-action="next" aria-label="Nächster Zeitraum" ${m.nextDisabled ? "disabled" : ""}>${icon("chev")}</button>
          </div>
        </div>
        <div class="chart-area" data-chart="trend" role="img" aria-label="Verlauf der gewählten Merkmale, auf ihre eigene Skala normiert"></div>
        <p class="info-note" data-part="note" ${m.v.period === "jahr" ? "" : "hidden"}>${esc(Data.TEXTS.yearNote)}</p>
        <div data-part="peek">${this.peekHtml(m)}</div>
        <div class="chips chips--row" data-part="chips" role="group" aria-label="Merkmale anzeigen, höchstens 3 gleichzeitig">${this.chipsHtml(m)}</div>
      </section>

      <div class="stats stats--verlauf" data-part="stats">${this.statsHtml(m)}</div>
      <section class="card insight insight--verlauf" data-part="insight">${this.insightHtml(m)}</section>`;
  },

  mount(root) {
    this.root = root;
    this.chart = Charts.line($('[data-chart="trend"]', root), this.chartOpts(this.model()));
    root.addEventListener("change", (ev) => {
      if (ev.target.name === "period") setState((s) => { s.verlauf.period = ev.target.value; s.verlauf.end = DEMO_TODAY; s.verlauf.selected = null; });
    });
    root.addEventListener("click", (ev) => {
      const t = ev.target;
      const m = this.model();
      if (t.closest('[data-action="prev"]') && !m.prevDisabled) {
        setState((s) => { s.verlauf.end = Data.addDays(s.verlauf.end, -m.step); s.verlauf.selected = null; });
      }
      if (t.closest('[data-action="next"]') && !m.nextDisabled) {
        setState((s) => {
          const e = Data.addDays(s.verlauf.end, m.step);
          s.verlauf.end = e > DEMO_TODAY ? DEMO_TODAY : e;
          s.verlauf.selected = null;
        });
      }
      const chip = t.closest("[data-feature]");
      if (chip) this.toggleFeature(chip.dataset.feature);
      const peek = t.closest('[data-action="peek"]');
      if (peek && !peek.disabled) {
        const p = m.ref.points[m.selected];
        if (m.v.period === "jahr") {        // Jahr: Wochenansicht dieser Woche
          setState((s) => { s.verlauf.period = "woche"; s.verlauf.end = p.to > DEMO_TODAY ? DEMO_TODAY : p.to; s.verlauf.selected = null; });
          const r = $('input[value="woche"]', root); if (r) r.checked = true;
        } else location.hash = `#/tag/${p.date}`;
      }
    });
  },

  toggleFeature(key) {
    if (key === "husten" && !isPro()) { location.hash = "#/abo"; return; }       // FR-34
    let removed = null;
    setState((s) => {
      const f = s.verlauf.features.filter((k) => k !== "husten" || isPro());
      if (f.includes(key)) f.splice(f.indexOf(key), 1);
      else {
        f.push(key);
        if (f.length > 3) removed = f.shift();     // FR-32: das zuerst aktivierte weicht
      }
      s.verlauf.features = f;
    });
    if (removed) UI.toast(`Höchstens 3 Merkmale – «${Data.FEATURES.find((x) => x.key === removed).label}» ausgeblendet`, { duration: 2600 });
  },

  /** Aktualisiert Beschriftung, Chips und Diagramm (chart.update(), FR-39) */
  update() {
    const root = this.root, m = this.model();
    $('[data-part="label"]', root).textContent = m.label;
    $('[data-action="prev"]', root).disabled = m.prevDisabled;
    $('[data-action="next"]', root).disabled = m.nextDisabled;
    $('[data-part="note"]', root).hidden = m.v.period !== "jahr";
    $('[data-part="peek"]', root).innerHTML = this.peekHtml(m);
    $('[data-part="chips"]', root).innerHTML = this.chipsHtml(m);
    $('[data-part="stats"]', root).innerHTML = this.statsHtml(m);
    $('[data-part="insight"]', root).innerHTML = this.insightHtml(m);
    $$('input[name="period"]', root).forEach((r) => { r.checked = r.value === m.v.period; });
    Charts.updateLine(this.chart, this.chartOpts(m));
    return true;
  },

  unmount() { Charts.destroy(this.chart); this.chart = null; },
};

/* ---------- Profil (FR-50, FR-51, FR-53, FR-57, FR-58) ---------- */
const ProfilView = {
  render() {
    const u = state.user;
    const pro = isPro();
    return `
      <header class="topbar"><div><h1 class="topbar__title">Profil</h1></div></header>
      <section class="card profile">
        <span class="avatar">${esc(u.firstName[0] + u.lastName[0])}</span>
        <div>
          <p class="profile__name">${esc(u.firstName)} ${esc(u.lastName)} <span class="badge ${pro ? "badge--pro" : ""}">${pro ? "Pro" : "Basis"}</span></p>
          <p class="topbar__sub">${esc(u.email)}</p>
          <p class="topbar__sub">${esc(u.location.plz)} ${esc(u.location.city)} · Station ${esc(u.location.station)}</p>
        </div>
      </section>

      <section class="card card--flush">
        <ul class="list">
          <li><label class="switch-row" style="flex:1">
            <span class="list__main">Pro-Funktionen<small>Demo-Schalter Basis ⇄ Pro, ohne Kaufdialog</small></span>
            <input type="checkbox" class="switch" role="switch" data-action="plan" ${pro ? "checked" : ""} aria-label="Pro-Funktionen aktiv">
          </label></li>
          <li><a class="list__row" href="#/abo">
            <span class="list__main">Abo<small>${pro ? "Pro" : "Basis"} · ${u.billing === "yearly" ? "jährlich" : "monatlich"}</small></span>${icon("chev", "chev")}
          </a></li>
        </ul>
      </section>

      <section class="card card--flush">
        <p class="card__title" style="margin:10px 0 0">Meine Medikamente</p>
        <ul class="list">${Data.getMedications().map((m) =>
          `<li><span class="list__main">${esc(m.name)}<small>${esc(m.type)} · ${esc(m.usual)}</small></span></li>`).join("")}</ul>
      </section>

      <section class="card"><p class="text-block">${esc(Data.TEXTS.disclaimer)}</p></section>

      <div class="section"><button class="btn btn--secondary" data-action="logout">Abmelden</button></div>
      <div class="section" style="text-align:center;margin-top:8px"><button class="link-btn" data-action="reset">Demo zurücksetzen</button></div>
      ${Storage.available ? "" : '<p class="disclaimer">Speichern im Browser nicht möglich – Änderungen gelten bis zum Neuladen.</p>'}`;
  },
  mount(root) {
    $('[data-action="plan"]', root).addEventListener("change", (ev) => {
      setPlan(ev.target.checked ? "pro" : "basis");
      UI.toast(isPro() ? "Pro ist aktiv" : "Basis ist aktiv");
    });
    $('[data-action="logout"]', root).addEventListener("click", () => {
      setState((s) => { s.loggedIn = false; s.nav = []; }, { render: false });
      location.hash = "#/start";
    });
    $('[data-action="reset"]', root).addEventListener("click", async () => {
      const ok = await UI.confirm({
        title: "Demo zurücksetzen?",
        text: "Alle live erfassten Einträge, Aufnahmen und Einstellungen werden auf die Beispieldaten zurückgesetzt.",
        confirmLabel: "Zurücksetzen",
      });
      if (!ok) return;
      resetDemo();
      UI.toast("Demo zurückgesetzt");
      if (location.hash === "#/heute") Router.refresh(); else location.hash = "#/heute";
    });
  },
};

/* ---------- Abo (FR-52) ---------- */
const AboView = {
  billing: null,
  render() {
    const billing = this.billing || state.user.billing;
    const yearly = billing === "yearly";
    const P = Data.PRICES;
    const plan = (key, name) => {
      const p = P[key];
      const current = state.user.plan === key;
      return `<div class="plan${current ? " is-current" : ""}">
        <p class="plan__name">${name}${current ? ' <span class="badge badge--pro">Aktuell</span>' : ""}</p>
        <p class="plan__price">${fmt.chf(yearly ? p.yearly : p.monthly)}</p>
        <p class="plan__per">pro ${yearly ? "Jahr" : "Monat"}</p>
        ${yearly ? `<span class="save-badge">${fmt.chf(p.yearlySaving)} sparen</span>` : ""}
      </div>`;
    };
    return `
      ${backButton()}
      ${pageHead("Abo", "Basis oder Pro – nach einer kostenlosen Testphase von 14 Tagen")}
      <div class="card" style="padding:3px;background:#e4e9e7;box-shadow:none">
        <div class="segmented segmented--inline" role="group" aria-label="Zahlungsweise" style="margin:0;padding:0;background:none">
          <button data-billing="monthly" aria-pressed="${!yearly}">Monatlich</button>
          <button data-billing="yearly" aria-pressed="${yearly}">Jährlich</button>
        </div>
      </div>
      <div class="plans">${plan("basis", "Basis")}${plan("pro", "Pro")}</div>
      <section class="card">
        <table class="compare">
          <thead><tr><th>Funktion</th><th>Basis</th><th>Pro</th></tr></thead>
          <tbody>${Data.PLAN_FEATURES.map((f) => `<tr><td>${esc(f.label)}</td>
            <td class="${f.basis ? "" : "is-no"}">${f.basis ? "✓" : "–"}</td>
            <td class="${f.pro ? "" : "is-no"}">${f.pro ? "✓" : "–"}</td></tr>`).join("")}</tbody>
        </table>
      </section>
      <div class="section">
        ${isPro()
          ? `<p class="text-block" style="text-align:center">Du nutzt AsthmaCare Pro. Den Wechsel zu Basis gibt es für die Demo im Profil.</p>`
          : `<button class="btn btn--primary" data-action="buy">Pro abonnieren · ${fmt.chf(yearly ? P.pro.yearly : P.pro.monthly)}</button>`}
      </div>
      <p class="disclaimer">Abos werden in der App über den App Store bzw. Google Play abgeschlossen. In dieser Demo wird nichts verrechnet.</p>`;
  },
  mount(root) {
    this.root = root;
    this.billing = this.billing || state.user.billing;
    root.addEventListener("click", async (ev) => {
      const b = ev.target.closest("[data-billing]");
      if (b) { this.billing = b.dataset.billing; this.update(); return; }
      if (ev.target.closest('[data-action="buy"]')) {
        const yearly = this.billing === "yearly";
        const ok = await UI.confirm({
          title: "Kauf über App Store – Demo",
          text: `AsthmaCare Pro, ${fmt.chf(yearly ? Data.PRICES.pro.yearly : Data.PRICES.pro.monthly)} pro ${yearly ? "Jahr" : "Monat"}. In dieser Demo wird nichts verrechnet.`,
          confirmLabel: "Kaufen (Demo)",
        });
        if (!ok) return;
        setPlan("pro", this.billing);
        UI.toast("Pro ist aktiv");
      }
    });
  },
  update() { this.root.innerHTML = this.render(); return true; },
  unmount() { this.billing = null; },
};

/* ---------- Nachtaufnahme (Kap. 4.6) – vollständig simuliert ---------- */

/**
 * Simulierte Aufnahme: kein Mikrofon, keine Audiodaten.
 * Die Uhr rechnet mit dem Startzeitstempel, damit sie nach Sperrbildschirm/Hintergrund stimmt.
 */
const Recorder = {
  randomTimer: null,
  listeners: new Set(),

  start() {
    setState((s) => { s.activeRecording = { startedAt: Date.now(), events: [] }; }, { render: false });
    this.scheduleRandom();
    location.hash = "#/aufnahme";
  },
  /** Zufallstimer: etwa alle 20–40 Sekunden ein Ereignis (FR-63) */
  scheduleRandom() {
    clearTimeout(this.randomTimer);
    if (!state.activeRecording) return;
    this.randomTimer = setTimeout(() => { this.addEvent(); this.scheduleRandom(); }, (20 + Math.random() * 20) * 1000);
  },
  addEvent() {
    const r = state.activeRecording;
    if (!r) return;
    const offset = Date.now() - r.startedAt;
    r.events.push(offset);
    Storage.save(state);
    this.listeners.forEach((fn) => fn(offset));
  },
  /** Beendet die Aufnahme und speichert das Ergebnis (FR-64, FR-65, FR-66) */
  finish({ fastForward = false } = {}) {
    const r = state.activeRecording;
    if (!r) return;
    clearTimeout(this.randomTimer);
    let rec;
    if (fastForward) {
      const n = Data.FAST_FORWARD_NIGHT;
      const startMin = Data.timeToMin(n.recordingStart);
      const toSec = (t) => (((Data.timeToMin(t) - startMin) + 1440) % 1440) * 60;
      rec = {
        id: newId(), date: n.date, source: "demo", start: n.recordingStart, end: n.recordingEnd,
        durationSec: toSec(n.recordingEnd), total: n.total, eventTimes: [...n.events], eventOffsets: n.events.map(toSec),
        perHour: n.perHour.map((h) => ({ ...h })),
      };
    } else {
      const end = Date.now();
      const times = r.events.map((o) => clockOf(r.startedAt + o));
      const perHour = [];
      times.forEach((t) => {
        const h = t.slice(0, 2), slot = perHour.find((x) => x.hour === h);
        if (slot) slot.count++; else perHour.push({ hour: h, count: 1 });
      });
      rec = {
        id: newId(), date: DEMO_NIGHT, source: "live", start: clockOf(r.startedAt), end: clockOf(end),
        durationSec: Math.round((end - r.startedAt) / 1000), total: r.events.length,
        eventTimes: times, eventOffsets: r.events.map((o) => Math.round(o / 1000)), perHour,
      };
    }
    setState((s) => { s.recordings.unshift(rec); s.activeRecording = null; }, { render: false });
    location.replace("#/ergebnis");
  },
  /** Bricht ab, ohne Ergebnis (z. B. Wechsel auf Basis) */
  cancel() {
    clearTimeout(this.randomTimer);
    if (state.activeRecording) { state.activeRecording = null; Storage.save(state); }
  },
};

/** Start-Sheet mit Hinweisen (FR-60), danach Mikrofon-Dialog (FR-61) */
function openRecordingSheet() {
  const sheet = UI.sheet({
    title: "Nachtaufnahme starten",
    html: `
      <ul class="hint-list">
        <li>${icon("phone")}<span>Lege dein Handy in der Nähe des Kopfkissens hin (ca. 1 m).</span></li>
        <li>${icon("plug")}<span>Schliesse das Ladekabel an.</span></li>
        <li>${icon("shield")}<span>Die Analyse läuft auf deinem Gerät. Audiodaten verlassen es nicht.</span></li>
      </ul>
      <div class="sheet__actions">
        <button class="btn btn--primary" data-action="go">Aufnahme starten</button>
        <button class="btn btn--ghost" data-close>Abbrechen</button>
      </div>`,
  });
  $('[data-action="go"]', sheet.el).addEventListener("click", async () => {
    sheet.close(undefined, { silent: true });
    if (state.user.micPermission === null) {
      const ok = await UI.confirm({
        iconName: "mic",
        title: "AsthmaCare möchte auf das Mikrofon zugreifen",
        text: "Die Hustenerkennung nutzt das Mikrofon während der Nacht. Die Analyse läuft auf deinem Gerät, Audiodaten verlassen es nicht.",
        confirmLabel: "Erlauben", cancelLabel: "Nicht erlauben", dismissible: false,
      });
      setState((s) => { s.user.micPermission = ok ? "granted" : "denied"; }, { render: false });
    }
    if (state.user.micPermission === "denied") {
      const retry = await UI.confirm({
        iconName: "mic",
        title: "Kein Zugriff auf das Mikrofon",
        text: "Ohne Mikrofon ist die Hustenerkennung nicht möglich. Du kannst den Zugriff jederzeit erlauben.",
        confirmLabel: "Zugriff erlauben", cancelLabel: "Schliessen",
      });
      if (!retry) return;
      setState((s) => { s.user.micPermission = "granted"; }, { render: false });
    }
    Recorder.start();
  });
}

/* Aufnahme-Bildschirm (FR-62, FR-63, FR-64, FR-65) */
const AufnahmeView = {
  tick: null, markerTimer: null, onEvent: null,
  render() {
    const r = state.activeRecording;
    return `
      <div class="rec">
        <div class="rec__top"><a class="rec__min" href="#/detail/husten">${icon("back")}Zur App</a></div>
        <div class="rec__moon">${icon("moon")}</div>
        <p class="rec__status"><span class="rec__dot"></span>Aufnahme läuft</p>
        <p class="rec__clock" data-clock>${fmt.duration((Date.now() - r.startedAt) / 1000)}</p>
        <p class="rec__meta">Gestartet um ${clockOf(r.startedAt)}</p>
        <div class="rec__level" aria-hidden="true">${"<span></span>".repeat(11)}</div>
        <p class="rec__count">Erkannte Hustenereignisse: <b data-count>${r.events.length}</b></p>
        <p class="rec__marker" data-marker hidden aria-live="polite"></p>
        <div class="rec__actions">
          <button class="btn rec__btn" data-action="cough">Husten simulieren</button>
          <button class="btn rec__btn--ghost" data-action="stop">Aufnahme beenden</button>
          <button class="link-btn rec__ff" data-action="ff">${icon("ff")}Nacht vorspulen</button>
        </div>
        <p class="rec__note">Demo: Das Mikrofon wird nicht verwendet, es entstehen keine Audiodaten.</p>
      </div>`;
  },
  mount(root) {
    const clock = $("[data-clock]", root);
    this.tick = setInterval(() => {
      if (state.activeRecording) clock.textContent = fmt.duration((Date.now() - state.activeRecording.startedAt) / 1000);
    }, 1000);
    this.onEvent = (offset) => {
      $("[data-count]", root).textContent = state.activeRecording.events.length;
      const m = $("[data-marker]", root);
      const s = Math.floor(offset / 1000);
      m.textContent = `Husten erkannt · ${s >= 3600 ? fmt.duration(s) : `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`}`;
      m.hidden = false;
      clearTimeout(this.markerTimer);
      this.markerTimer = setTimeout(() => { m.hidden = true; }, 2000);
    };
    Recorder.listeners.add(this.onEvent);
    root.addEventListener("click", async (ev) => {
      if (ev.target.closest('[data-action="cough"]')) Recorder.addEvent();
      if (ev.target.closest('[data-action="ff"]')) Recorder.finish({ fastForward: true });
      if (ev.target.closest('[data-action="stop"]')) {
        const ok = await UI.confirm({ title: "Aufnahme beenden?", text: "Das Ergebnis wird gespeichert.", confirmLabel: "Beenden", cancelLabel: "Weiter aufnehmen" });
        if (ok) Recorder.finish();
      }
    });
  },
  unmount() {
    clearInterval(this.tick);
    clearTimeout(this.markerTimer);
    Recorder.listeners.delete(this.onEvent);
  },
};

/* Ergebnis-Bildschirm (FR-64) */
const ErgebnisView = {
  render() {
    const r = state.recordings[0];
    const span = Math.max(r.durationSec, 1);
    const marks = (r.eventOffsets || []).map((o) =>
      `<span class="timeline__mark" style="left:${Math.min(100, (o / span) * 100).toFixed(2)}%"></span>`).join("");
    const title = r.source === "demo" ? `Nacht ${fmt.night(r.date)} (Demo)` : "Live-Aufnahme";
    return `
      <header class="topbar"><div><h1 class="topbar__title">Ergebnis der Nachtaufnahme</h1>
        <p class="topbar__sub">${esc(title)} · ${esc(r.start)}–${esc(r.end)}</p></div></header>
      <section class="card result-stats">
        <div><p>Dauer</p><p class="hero__value">${fmt.duration(r.durationSec)}</p></div>
        <div><p>Hustenereignisse</p><p class="hero__value">${r.total}</p></div>
      </section>
      <section class="card">
        <p class="card__title">Zeitleiste</p>
        ${r.total ? `<div class="timeline" role="img" aria-label="${r.total} Hustenereignisse zwischen ${esc(r.start)} und ${esc(r.end)}">${marks}</div>
          <div class="timeline__axis"><span>${esc(r.start)}</span><span>${esc(r.end)}</span></div>`
          : '<p class="empty">Keine Hustenereignisse erkannt</p>'}
      </section>
      <p class="disclaimer">${esc(Data.TEXTS.coughResultNote)}</p>
      <div class="section"><button class="btn btn--primary" data-action="done">Fertig</button></div>`;
  },
  mount(root) {
    $('[data-action="done"]', root).addEventListener("click", () => location.replace("#/detail/husten"));
  },
};

/* =========================================================
   7. Router
   ========================================================= */
const Router = (() => {
  /**
   * public:    ohne Anmeldung erreichbar (Start, Login)
   * main:      Haupt-Tab, setzt den Zurück-Verlauf zurück
   * parent:    Herkunft, wenn der Verlauf leer ist (z. B. nach direktem Aufruf)
   * overlay:   wird als Sheet über der vorherigen Seite angezeigt
   * guard:     liefert ein Umleitungsziel, wenn die Seite gerade nicht erreichbar ist
   * noHistory: erscheint nie als Ziel eines Zurück-Buttons
   */
  const ROUTES = [
    { name: "start", re: /^start$/, public: true, chrome: false, title: () => "Willkommen", view: StartView },
    { name: "login", re: /^login$/, public: true, chrome: false, title: () => "Anmelden", view: LoginView },
    { name: "heute", re: /^heute$/, main: true, tab: "heute", title: () => "Heute", view: HeuteView },
    { name: "verlauf", re: /^verlauf$/, main: true, tab: "verlauf", title: () => "Verlauf", view: VerlaufView },
    { name: "profil", re: /^profil$/, main: true, tab: "profil", title: () => "Profil", view: ProfilView },
    { name: "erfassen", re: /^erfassen(?:\/(symptom|medikament|aktivitaet))?$/, overlay: true, title: () => "Eintrag erfassen", view: ErfassenOverlay },
    { name: "detail", re: /^detail\/(husten|pollen|wetter|symptome|medikamente|aktivitaet)$/,
      tab: ([p]) => (p === "husten" ? "nacht" : "heute"),
      parent: ([p]) => (p === "husten" ? null : "heute"),
      title: ([p]) => POINTS[p].detailTitle, label: ([p]) => (p === "husten" ? "Nacht" : POINTS[p].title), view: DetailView },
    { name: "tag", re: /^tag\/(\d{4}-\d{2}-\d{2})$/, valid: ([d]) => Data.hasData(d), tab: "verlauf", parent: () => "verlauf",
      title: ([d]) => fmt.dateMedium(d), label: ([d]) => fmt.dateMedium(d), view: TagView },
    { name: "protokoll", re: /^protokoll$/, tab: "heute", parent: () => "heute", title: () => "Alle Einträge", label: () => "Einträge", view: ProtokollView },
    { name: "abo", re: /^abo$/, tab: "profil", parent: () => "profil", title: () => "Abo", label: () => "Abo", view: AboView },
    { name: "aufnahme", re: /^aufnahme$/, chrome: false, dark: true, noHistory: true, tab: "nacht",
      guard: () => (isPro() && state.activeRecording ? null : "detail/husten"), title: () => "Nachtaufnahme", view: AufnahmeView },
    { name: "ergebnis", re: /^ergebnis$/, chrome: false, noHistory: true, tab: "nacht",
      guard: () => (state.recordings.length ? null : "detail/husten"), title: () => "Ergebnis der Nachtaufnahme", view: ErgebnisView },
  ];
  const call = (v, params) => (typeof v === "function" ? v(params) : v);

  function resolve(path) {
    if (typeof path !== "string") return null;
    for (const route of ROUTES) {
      const m = path.match(route.re);
      if (!m) continue;
      const params = m.slice(1).filter((x) => x !== undefined);
      if (route.valid && !route.valid(params)) return null;
      return { route, params, path };
    }
    return null;
  }
  const labelOf = (match) => call(match.route.label, match.params) || call(match.route.title, match.params);

  let current = null;          // aktuelle Route (kann ein Overlay sein)
  let base = null;             // die im Hintergrund gezeichnete Seite
  let currentView = null;
  let overlayReturn = "heute"; // Seite unter dem Erfassen-Sheet
  let overlayFromApp = false;  // true: Schliessen per history.back()
  let tabClick = false;

  /** Pflegt den Zurück-Verlauf (state.nav) beim Routenwechsel. */
  function updateNav(next, prev) {
    let nav = state.nav;
    if (tabClick || next.route.main) nav = [];
    else {
      const idx = nav.findIndex((n) => n.path === next.path);
      if (idx >= 0) nav = nav.slice(0, idx);                         // zurück (auch mehrere Stufen)
      else if (prev && !prev.route.public && !prev.route.overlay && !prev.route.noHistory && prev.path !== next.path) {
        nav = [...nav, { path: prev.path }].slice(-8);                // vorwärts
      }
    }
    tabClick = false;
    state.nav = nav;
    Storage.save(state);
  }

  /** Ziel des Zurück-Buttons der aktuellen Seite: { path, label } oder null */
  function backTarget() {
    const top = state.nav[state.nav.length - 1];
    const path = top ? top.path : base && call(base.route.parent, base.params);
    const match = path && resolve(path);
    return match ? { path, label: labelOf(match) } : null;
  }

  function activeTab() {
    const root = state.nav[0] ? resolve(state.nav[0].path) : null;
    const m = root || (base && resolve(call(base.route.parent, base.params))) || base;
    return m ? call(m.route.tab, m.params) : null;
  }

  function renderNavbar() {
    const tab = activeTab();
    $$("#navbar [data-tab]").forEach((a) => {
      const on = a.dataset.tab === tab;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    // Tab «Nacht» in Basis gesperrt (FR-53)
    const night = $('#navbar [data-tab="nacht"]');
    const lock = $(".navbar__lock", night);
    if (!isPro() && !lock) night.insertAdjacentHTML("beforeend", `<span class="navbar__lock" aria-label="nur mit Pro">${icon("lock")}</span>`);
    if (isPro() && lock) lock.remove();
  }

  function renderBase(match, { keepScroll = false } = {}) {
    const view = $("#view");
    const scroll = keepScroll ? [window.scrollY, view.scrollTop] : [0, 0];
    if (currentView && currentView.unmount) currentView.unmount();
    base = match;
    currentView = match.route.view;
    const chrome = match.route.chrome !== false;
    $("#app").classList.toggle("is-chromeless", !chrome);
    $("#app").classList.toggle("is-dark", !!match.route.dark);
    $("#navbar").hidden = !chrome;
    // Jede Seite bekommt ein frisches Element, damit sich Event-Listener nicht ansammeln
    const screen = document.createElement("div");
    screen.className = "screen";
    screen.innerHTML = currentView.render(match.params);
    view.replaceChildren(screen);
    if (currentView.mount) currentView.mount(screen, match.params);
    renderNavbar();
    window.scrollTo(0, scroll[0]);
    view.scrollTop = scroll[1];
  }

  function handle() {
    const path = location.hash.replace(/^#\/?/, "");
    const match = resolve(path);
    if (!match) { location.replace(state.loggedIn ? "#/heute" : "#/start"); return; }
    if (!match.route.public && !state.loggedIn) { location.replace("#/start"); return; }
    if (match.route.public && state.loggedIn) { location.replace("#/heute"); return; }
    const redirect = match.route.guard && match.route.guard(match.params);
    if (redirect) { location.replace("#/" + redirect); return; }

    const prev = current;
    current = match;
    document.title = `AsthmaCare – ${call(match.route.title, match.params)}`;

    if (match.route.overlay) {
      if (!prev || !prev.route.overlay) {          // Sheet neu öffnen über der bisherigen Seite
        overlayFromApp = !!prev;
        overlayReturn = prev && !prev.route.public && !prev.route.noHistory ? prev.path : "heute";
      }
      UI.closeAll();
      if (!base || base.path !== overlayReturn) renderBase(resolve(overlayReturn));
      match.route.view.open(match.params);
      return;
    }

    UI.closeAll();
    updateNav(match, prev && prev.route.overlay ? null : prev);
    // Nach dem Schliessen eines Sheets ist die Seite schon gezeichnet: nur auffrischen
    if (prev && prev.route.overlay && base && base.path === match.path) { renderBase(match, { keepScroll: true }); return; }
    renderBase(match);
  }

  return {
    start() {
      $("#navbar").addEventListener("click", (ev) => { if (ev.target.closest("[data-tab]")) tabClick = true; });
      window.addEventListener("hashchange", handle);
      if (!location.hash || location.hash === "#" || location.hash === "#/") {
        location.replace(state.loggedIn ? "#/heute" : "#/start");   // löst hashchange aus → handle()
      } else handle();
    },
    /** Aktualisiert die aktuelle Seite nach Zustandsänderungen (update() oder neu zeichnen). */
    refresh() {
      if (!base) return;
      if (currentView && currentView.update && currentView.update(base.params) !== false) { renderNavbar(); return; }
      renderBase(base, { keepScroll: true });
    },
    /** Schliesst das Erfassen-Sheet und kehrt zur Herkunftsseite zurück. */
    closeOverlay() {
      if (!current || !current.route.overlay) return;
      if (overlayFromApp) history.back(); else location.replace("#/" + overlayReturn);
    },
    /** Schliesst das Sheet nach dem Speichern und geht zu path (z. B. «heute»). */
    finishOverlay(path) {
      if (!current || !current.route.overlay) { location.hash = "#/" + path; return; }
      if (overlayFromApp && overlayReturn === path) history.back(); else location.replace("#/" + path);
    },
    backTarget,
    resolve,
  };
})();

/* =========================================================
   Start
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  commit();
  if (state.activeRecording) Recorder.scheduleRandom();     // Aufnahme läuft nach Neuladen weiter
  if (/[?&]selftest\b/.test(location.search)) Data.selfTest();
  Router.start();
});
