/* =========================================================
   AsthmaCare – Beispieldaten und Berechnungen (Kap. 6)
   Reine Daten und Funktionen, keine DOM-Zugriffe.

   Datumslogik: Der Hustenwert eines Datums gehört zur Nacht,
   die an diesem Morgen endet (15.04. = Nacht 14./15.04.).

   Selbsttest in der Browser-Konsole: Data.selfTest()
   ========================================================= */
"use strict";

/** Demo-Datum («heute»). Die App verwendet nie die Systemzeit für «heute» (Kap. 6). */
const DEMO_TODAY = "2026-04-15";

const Data = (() => {

  /* =======================================================
     1. Datumshilfen (ISO-Strings "JJJJ-MM-TT", in UTC gerechnet)
     ======================================================= */
  const WEEKDAYS_SHORT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli",
    "August", "September", "Oktober", "November", "Dezember"];
  const MONTHS_SHORT = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

  const pad = (n) => String(n).padStart(2, "0");
  function parseDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }
  const toIso = (dt) => dt.toISOString().slice(0, 10);
  function addDays(iso, n) {
    const dt = parseDate(iso);
    dt.setUTCDate(dt.getUTCDate() + n);
    return toIso(dt);
  }
  /** Anzahl Tage von a bis b (b − a). */
  const diffDays = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 86400000);
  function dateRange(from, to) {
    const out = [];
    for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
    return out;
  }
  function parts(iso) {
    const dt = parseDate(iso);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: dt.getUTCDate(), wd: dt.getUTCDay() };
  }
  const daysInMonth = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const timeToMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const minToTime = (min) => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;

  const fmt = {
    /** «Mi, 15. April 2026» */
    dateLong(iso) { const p = parts(iso); return `${WEEKDAYS_SHORT[p.wd]}, ${p.d}. ${MONTHS[p.m]} ${p.y}`; },
    /** «Di, 14. April» */
    dateMedium(iso) { const p = parts(iso); return `${WEEKDAYS_SHORT[p.wd]}, ${p.d}. ${MONTHS[p.m]}`; },
    /** «14.04.» */
    dateShort(iso) { const p = parts(iso); return `${pad(p.d)}.${pad(p.m + 1)}.`; },
    /** «Mo» */
    weekday(iso) { return WEEKDAYS_SHORT[parts(iso).wd]; },
    /** «13.» */
    dayNum(iso) { return `${parts(iso).d}.`; },
    /** «Apr» */
    monthShort(iso) { return MONTHS_SHORT[parts(iso).m]; },
    /** «April 2026» */
    monthYear(iso) { const p = parts(iso); return `${MONTHS[p.m]} ${p.y}`; },
    /** «9.–15. April 2026» · «26. März – 1. April 2026» · «17. April 2025 – 15. April 2026» */
    range(from, to) {
      const a = parts(from), b = parts(to);
      if (a.y === b.y && a.m === b.m) return `${a.d}.–${b.d}. ${MONTHS[b.m]} ${b.y}`;
      if (a.y === b.y) return `${a.d}. ${MONTHS[a.m]} – ${b.d}. ${MONTHS[b.m]} ${b.y}`;
      return `${a.d}. ${MONTHS[a.m]} ${a.y} – ${b.d}. ${MONTHS[b.m]} ${b.y}`;
    },
    /** Nacht, die am Morgen von iso endet: «14./15. April» */
    night(iso) {
      const a = parts(addDays(iso, -1)), b = parts(iso);
      return a.m === b.m ? `${a.d}./${b.d}. ${MONTHS[b.m]}` : `${a.d}. ${MONTHS[a.m]}/${b.d}. ${MONTHS[b.m]}`;
    },
    /** Schweizer Zahlenformat: 1'250 · 15.9 */
    number(n, decimals = 0) {
      const [int, dec] = Math.abs(n).toFixed(decimals).split(".");
      const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
      return (n < 0 ? "–" : "") + grouped + (dec ? "." + dec : "");
    },
    /** CHF 59.00 */
    chf(n) { return `CHF ${n.toFixed(2)}`; },
    /** «00:12:34» */
    duration(seconds) {
      const s = Math.max(0, Math.floor(seconds));
      return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
    },
    /** ▲ / ▼ / ± mit Wert */
    delta(n, suffix = "") {
      if (n === null || n === undefined || Number.isNaN(n)) return "";
      if (n > 0) return `▲ ${fmt.number(n)}${suffix}`;
      if (n < 0) return `▼ ${fmt.number(-n)}${suffix}`;
      return `± 0${suffix}`;
    },
  };

  /* =======================================================
     2. Zufall mit festem Seed (gleiche Werte bei jedem Laden)
     ======================================================= */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  /** Eigener Zufallsstrom je Zweck, damit Änderungen an einem Generator die anderen nicht verschieben. */
  const rngFor = (name) => mulberry32(hashSeed("asthmacare:" + name));
  const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
  const randStep = (rng, min, max, step) => min + step * randInt(rng, 0, Math.floor((max - min) / step));
  function shuffled(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* =======================================================
     3. Stammdaten (Kap. 6.1, 6.2, 6.5, 6.8)
     ======================================================= */
  const USER_DEFAULT = Object.freeze({
    firstName: "Laura",
    lastName: "Meier",
    email: "laura.meier@example.ch",
    password: "demo1234",          // nur für Vorbelegung, keine Prüfung
    location: { plz: "8004", city: "Zürich", station: "Zürich / Fluntern" },
    memberSince: "2025-04-20",
    plan: "pro",                   // "basis" | "pro"
    billing: "yearly",             // "monthly" | "yearly"
    micPermission: null,           // null | "granted" | "denied" (FR-61)
    nightRecording: { autoStart: false, autoStartTime: "23:00", onlyWhileCharging: true }, // FR-54
  });

  /** Fiktive Einträge einer Beispielperson – keine Empfehlungen. */
  const MEDICATIONS_DEFAULT = Object.freeze([
    { id: "med1", name: "Symbicort 200/6", short: "Symbicort", type: "Dauermedikament", unit: "Hub", unitPlural: "Hübe", usual: "morgens und abends je 2 Hübe" },
    { id: "med2", name: "Ventolin 100 µg", short: "Ventolin", type: "Bedarfsmedikament", unit: "Hub", unitPlural: "Hübe", usual: "bei Bedarf" },
    { id: "med3", name: "Cetirizin 10 mg", short: "Cetirizin", type: "Antiallergikum", unit: "Tablette", unitPlural: "Tabletten", usual: "während der Pollensaison 1× abends" },
  ]);
  /** Medikament, dessen Hübe im Verlauf und in den Kennzahlen gezählt werden. */
  const RESCUE_MED_ID = "med2";

  const SYMPTOMS = Object.freeze([
    { name: "Husten", short: "Husten" },
    { name: "Atemnot", short: "Atemnot" },
    { name: "Engegefühl in der Brust", short: "Engegefühl" },
    { name: "Pfeifendes Atemgeräusch", short: "Pfeifen" },
  ]);
  const ACTIVITY_KINDS = Object.freeze(["Gehen", "Joggen", "Velo", "Schwimmen", "Fitness", "Wandern", "Andere"]);
  const INTENSITIES = Object.freeze(["leicht", "mittel", "intensiv"]);
  const BORG_LABELS = Object.freeze({ 0: "keine", 5: "stark", 10: "maximal" });

  const PRICES = Object.freeze({
    trialDays: 14,
    basis: { monthly: 2.90, yearly: 29.00, yearlySaving: 5.80 },
    pro: { monthly: 5.90, yearly: 59.00, yearlySaving: 11.80 },
  });
  /** Vergleichstabelle Abo-Seite (FR-52) */
  const PLAN_FEATURES = Object.freeze([
    { label: "Symptome, Medikamente, Aktivitäten erfassen", basis: true, pro: true },
    { label: "Wetter- und Pollendaten", basis: true, pro: true },
    { label: "Tagesübersicht", basis: true, pro: true },
    { label: "Verlauf Woche / Monat / Jahr", basis: true, pro: true },
    { label: "Automatische nächtliche Hustenerkennung", basis: false, pro: true },
    { label: "Husten im Verlauf", basis: false, pro: true },
  ]);

  const TEXTS = Object.freeze({
    claim: "Dein Asthma im Blick",
    disclaimer: "AsthmaCare unterstützt die Selbstbeobachtung. Die App stellt keine Diagnosen und gibt keine Therapie- oder Dosierungsempfehlungen. Bei Beschwerden wende dich an deine Ärztin oder deinen Arzt.",
    disclaimerShort: "AsthmaCare unterstützt die Selbstbeobachtung und ersetzt keine ärztliche Diagnose oder Behandlung.",
    proTeaser: "Wie oft hustest du nachts? AsthmaCare Pro erkennt nächtliche Hustenereignisse automatisch – direkt auf deinem Handy, ohne dass Audiodaten das Gerät verlassen.",
    sourceEnvironment: "Wetter- und Pollendaten: MeteoSchweiz, opendata.swiss (im Mockup: Beispieldaten)",
    sourceCough: "Hustenerkennung: ResGuard Med, Resmonics AG (im Mockup: simuliert)",
    observationNote: "Beschreibende Auswertung, ersetzt keine ärztliche Beurteilung.",
    coughResultNote: "Die Hustenerkennung dokumentiert Ereignisse und bewertet sie nicht medizinisch.",
    medicationNote: "Die App dokumentiert Einnahmen und gibt keine Dosierungsempfehlungen.",
    yearNote: "Ein Punkt entspricht einem Wochendurchschnitt.",
  });

  /* =======================================================
     4. Schwellen für «kritisch» (Kap. 6.3) – Demo-Annahmen,
        keine medizinisch validierten Grenzwerte
     ======================================================= */
  const POLLEN_LEVELS = Object.freeze(["gering", "mässig", "stark", "sehr stark"]);
  /** Untergrenzen der Stufen mässig / stark / sehr stark in Pollen/m³ */
  const POLLEN_TYPES = Object.freeze([
    { key: "hasel", name: "Hasel", bounds: [10, 70, 300] },
    { key: "erle", name: "Erle", bounds: [10, 70, 300] },   // Annahme: wie die übrigen Bäume
    { key: "birke", name: "Birke", bounds: [10, 70, 300] },
    { key: "esche", name: "Esche", bounds: [10, 70, 300] },
    { key: "graeser", name: "Gräser", bounds: [10, 50, 150] },
  ]);
  const THRESHOLDS = Object.freeze({
    pollenCriticalLevel: 2,       // ab «stark»
    humidityBelow: 30,            // Luftfeuchtigkeit < 30 %
    tempMinBelow: -5,             // Tagesminimum < –5 °C
    coughAbs: 20,                 // ≥ 20 Ereignisse/Nacht
    coughRel: 0.5,                // oder ≥ 50 % über dem 7-Nächte-Ø
    observationCough: 15,         // Beobachtung: «mehr als 15-mal gehustet»
  });

  function pollenLevel(typeKey, value) {
    const type = POLLEN_TYPES.find((t) => t.key === typeKey);
    let index = 0;
    while (index < 3 && value >= type.bounds[index]) index++;
    return { index, label: POLLEN_LEVELS[index], critical: index >= THRESHOLDS.pollenCriticalLevel };
  }

  /* =======================================================
     5. Tagesdaten 02.–15.04.2026 (Kap. 6.4, eins zu eins)
     ======================================================= */
  const DETAIL_TABLE = [
    { d: "2026-04-02", birke: 18,  esche: 12, graeser: 0, tMin: 4, tMax: 13, hum: 68, cough: 4,  sym: null,                                   ventolin: 0, cetirizin: 0, act: ["Gehen", 30, "12:15"] },
    { d: "2026-04-03", birke: 25,  esche: 15, graeser: 0, tMin: 5, tMax: 15, hum: 62, cough: 5,  sym: null,                                   ventolin: 0, cetirizin: 0, act: null },
    { d: "2026-04-04", birke: 41,  esche: 20, graeser: 1, tMin: 6, tMax: 17, hum: 55, cough: 6,  sym: [["Husten", 2]],                        ventolin: 0, cetirizin: 0, act: ["Velo", 60, "10:00"] },
    { d: "2026-04-05", birke: 12,  esche: 8,  graeser: 0, tMin: 7, tMax: 12, hum: 85, cough: 3,  sym: null,                                   ventolin: 0, cetirizin: 0, act: null, rain: true },
    { d: "2026-04-06", birke: 64,  esche: 28, graeser: 1, tMin: 5, tMax: 16, hum: 58, cough: 7,  sym: [["Husten", 3]],                        ventolin: 0, cetirizin: 0, act: ["Gehen", 20, "17:40"] },
    { d: "2026-04-07", birke: 110, esche: 35, graeser: 2, tMin: 6, tMax: 18, hum: 50, cough: 12, sym: [["Husten", 4], ["Engegefühl in der Brust", 3]], ventolin: 1, cetirizin: 0, act: null },
    { d: "2026-04-08", birke: 185, esche: 42, graeser: 2, tMin: 7, tMax: 19, hum: 46, cough: 16, sym: [["Husten", 5], ["Atemnot", 4]],         ventolin: 2, cetirizin: 1, act: null },
    { d: "2026-04-09", birke: 240, esche: 51, graeser: 3, tMin: 8, tMax: 20, hum: 44, cough: 19, sym: [["Husten", 6], ["Atemnot", 5], ["Engegefühl in der Brust", 4]], ventolin: 3, cetirizin: 1, act: null },
    { d: "2026-04-10", birke: 95,  esche: 30, graeser: 2, tMin: 9, tMax: 14, hum: 78, cough: 10, sym: [["Husten", 3]],                        ventolin: 1, cetirizin: 1, act: ["Fitness", 45, "18:30"], rain: true },
    { d: "2026-04-11", birke: 30,  esche: 14, graeser: 1, tMin: 6, tMax: 11, hum: 88, cough: 6,  sym: [["Husten", 2]],                        ventolin: 0, cetirizin: 1, act: null, rain: true },
    { d: "2026-04-12", birke: 150, esche: 38, graeser: 3, tMin: 7, tMax: 19, hum: 52, cough: 13, sym: [["Husten", 4], ["Atemnot", 3]],         ventolin: 1, cetirizin: 1, act: ["Wandern", 120, "09:30"] },
    { d: "2026-04-13", birke: 210, esche: 44, graeser: 4, tMin: 8, tMax: 21, hum: 47, cough: 17, sym: [["Husten", 5]],                        ventolin: 3, cetirizin: 1, act: ["Joggen", 35, "07:00"],
      symEarly: { time: "07:45", list: [["Atemnot", 6]], note: "Nach dem Joggen" } },
    { d: "2026-04-14", birke: 320, esche: 55, graeser: 5, tMin: 9, tMax: 22, hum: 42, cough: 24, sym: [["Husten", 6], ["Atemnot", 5], ["Engegefühl in der Brust", 5]], ventolin: 3, cetirizin: 1, act: null },
    // Heute: Einträge kommen aus TODAY_ENTRIES (6.4.1), Pollen-Detail aus 6.4.4
    { d: "2026-04-15", birke: 280, esche: 48, graeser: 5, tMin: 10, tMax: 21, hum: 45, cough: 22, today: true, hasel: 3, erle: 6 },
  ];

  /** Einträge «heute» (6.4.1) */
  const TODAY_ENTRIES = [
    { time: "07:30", type: "medication", medId: "med1", amount: 2 },
    { time: "08:10", type: "symptom", symptoms: [{ name: "Husten", borg: 4 }, { name: "Engegefühl in der Brust", borg: 3 }],
      note: "Schlecht geschlafen, viel gehustet" },
    { time: "12:20", type: "activity", kind: "Gehen", durationMin: 25, intensity: "leicht" },
    { time: "12:50", type: "medication", medId: "med2", amount: 1 },
  ];

  /** Husten Nacht 14./15.04. (6.4.2) */
  const COUGH_LAST_NIGHT = {
    date: "2026-04-15", sleepStart: "23:10", sleepEnd: "06:45", total: 22, avg7d: 15.0,
    perHour: [
      { hour: "23", count: 1 }, { hour: "00", count: 2 }, { hour: "01", count: 3 },
      { hour: "02", count: 5 }, { hour: "03", count: 6 }, { hour: "04", count: 3 },
      { hour: "05", count: 1 }, { hour: "06", count: 1 },
    ],
  };

  /** Ergebnis «Nacht vorspulen», Nacht 15./16.04. (6.4.3) */
  const FAST_FORWARD_NIGHT = Object.freeze({
    date: "2026-04-16",
    label: "16.04. (Demo)",
    recordingStart: "23:05", recordingEnd: "06:50",
    total: 18,
    perHour: [
      { hour: "23", count: 1 }, { hour: "00", count: 1 }, { hour: "01", count: 2 },
      { hour: "02", count: 4 }, { hour: "03", count: 5 }, { hour: "04", count: 3 },
      { hour: "05", count: 1 }, { hour: "06", count: 1 },
    ],
    events: [
      "23:41", "00:37", "01:12", "01:58", "02:09", "02:26", "02:44", "02:51",
      "03:03", "03:15", "03:22", "03:40", "03:57", "04:11", "04:30", "04:48",
      "05:36", "06:22",
    ],
  });

  /** Lesart der Tabelle 6.4: Uhrzeiten der Einträge */
  const TIMES = { symbicortMorning: "07:30", symbicortEvening: "21:30", cetirizin: "21:00", symptoms: "18:00" };
  /** Ventolin am Nachmittag/Abend, um die Symptome um 18:00 herum. 13.04.: zuerst direkt nach dem Joggen. */
  function ventolinTimes(n, row) {
    if (row.symEarly) return ["07:50", "18:15", "20:30"].slice(0, n);
    return ({ 0: [], 1: ["18:15"], 2: ["16:30", "19:00"], 3: ["15:00", "18:15", "20:30"] })[n];
  }
  const INTENSITY_BY_KIND = { Gehen: "leicht", Velo: "mittel", Fitness: "mittel", Wandern: "mittel", Joggen: "intensiv" };

  /** Monatswerte Mai 2025 – April 2026 (6.6). Klima-Spalten (T, Feuchte) sind ergänzte Annahmen für Zürich. */
  const MONTHLY = [
    { m: "2025-05", pollen: 95,  type: "Gräser",     symDays: 14, borg: 4.1, ventolin: 18, active: 1250, cough: 13, tMax: 19, tMin: 9,  hum: 70 },
    { m: "2025-06", pollen: 120, type: "Gräser",     symDays: 17, borg: 4.6, ventolin: 24, active: 1400, cough: 15, tMax: 24, tMin: 13, hum: 68 },
    { m: "2025-07", pollen: 40,  type: "Gräser",     symDays: 7,  borg: 2.9, ventolin: 6,  active: 1550, cough: 8,  tMax: 26, tMin: 15, hum: 67 },
    { m: "2025-08", pollen: 15,  type: "Gräser",     symDays: 3,  borg: 2.0, ventolin: 2,  active: 1300, cough: 5,  tMax: 25, tMin: 15, hum: 70 },
    { m: "2025-09", pollen: 5,   type: null,         symDays: 2,  borg: 1.5, ventolin: 1,  active: 1100, cough: 4,  tMax: 20, tMin: 11, hum: 76 },
    { m: "2025-10", pollen: 2,   type: null,         symDays: 4,  borg: 2.5, ventolin: 3,  active: 900,  cough: 6,  tMax: 14, tMin: 7,  hum: 82 },
    { m: "2025-11", pollen: 0,   type: null,         symDays: 6,  borg: 3.0, ventolin: 5,  active: 700,  cough: 8,  tMax: 8,  tMin: 3,  hum: 85 },
    { m: "2025-12", pollen: 0,   type: null,         symDays: 8,  borg: 3.4, ventolin: 7,  active: 600,  cough: 9,  tMax: 4,  tMin: -1, hum: 85 },
    { m: "2026-01", pollen: 1,   type: null,         symDays: 7,  borg: 3.2, ventolin: 6,  active: 650,  cough: 9,  tMax: 3,  tMin: -2, hum: 83 },
    { m: "2026-02", pollen: 35,  type: "Hasel",      symDays: 6,  borg: 2.8, ventolin: 4,  active: 750,  cough: 7,  tMax: 6,  tMin: -1, hum: 77 },
    { m: "2026-03", pollen: 30,  type: "Hasel/Erle", symDays: 5,  borg: 2.2, ventolin: 3,  active: 900,  cough: 5,  tMax: 11, tMin: 2,  hum: 70 },
    { m: "2026-04", pollen: 150, type: "Birke",      symDays: 10, borg: 4.4, ventolin: 17, active: 520,  cough: 13, tMax: 16, tMin: 5,  hum: 64, days: 15 },
  ];

  /* Datenbereich */
  const DATA_START = "2026-03-16";     // Beginn der Tageswerte (Monat 16.03.–15.04.)
  const DETAIL_START = "2026-04-02";   // Beginn der detaillierten Tabelle 6.4
  const YEAR_WEEKS = 52;

  /* =======================================================
     6. Generatoren
     ======================================================= */
  const COUGH_HOURS = ["23", "00", "01", "02", "03", "04", "05", "06"];
  const COUGH_WEIGHTS = [1, 2, 3, 5, 6, 3, 1, 1];   // Spitze zwischen 02 und 04 Uhr

  /** Verteilt total auf die Stunden 23–06 (Summe bleibt exakt total). */
  function distributeCough(total, rng) {
    const w = COUGH_WEIGHTS.map((x) => x * (0.75 + 0.5 * rng()));
    const sum = w.reduce((a, b) => a + b, 0);
    const exact = w.map((x) => (total * x) / sum);
    const counts = exact.map(Math.floor);
    let rest = total - counts.reduce((a, b) => a + b, 0);
    exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0])
      .forEach(([, i]) => { if (rest > 0) { counts[i]++; rest--; } });
    return COUGH_HOURS.map((hour, i) => ({ hour, count: counts[i] }));
  }

  function makeNight(date, total, rng) {
    if (date === COUGH_LAST_NIGHT.date) {
      const { sleepStart, sleepEnd, perHour } = COUGH_LAST_NIGHT;
      return { total, sleepStart, sleepEnd, perHour: perHour.map((h) => ({ ...h })) };
    }
    return {
      total,
      sleepStart: minToTime(22 * 60 + 50 + randInt(rng, 0, 30)),   // 22:50–23:20
      sleepEnd: minToTime(6 * 60 + 30 + randInt(rng, 0, 30)),      // 06:30–07:00
      perHour: distributeCough(total, rng),
    };
  }

  /**
   * Erzeugt alle Tageswerte 16.03.–15.04. und die Grund-Einträge.
   * Ergebnis: { days: Map(date → {pollen, weather, cough}), entries: [...] }
   */
  function buildBase() {
    const days = new Map();
    const entries = [];
    const nightRng = rngFor("naechte");
    let seq = 0;
    const add = (date, e) => entries.push({ id: `b-${date}-${++seq}`, date, ...e });
    const addSymbicort = (date, morning, evening) => {
      if (morning) add(date, { time: TIMES.symbicortMorning, type: "medication", medId: "med1", amount: 2 });
      if (evening) add(date, { time: TIMES.symbicortEvening, type: "medication", medId: "med1", amount: 2 });
    };

    /* --- 16.03.–01.04.: Generator nach den Regeln in 6.6 --- */
    const rng = rngFor("maerz");
    const genDates = dateRange(DATA_START, addDays(DETAIL_START, -1));   // 17 Tage
    const last = genDates.length - 1;
    const noise = (amp) => (rng() - 0.5) * 2 * amp;
    const symptomDays = new Set(shuffled(genDates, rng).slice(0, 3));
    const ventolinDay = [...symptomDays].sort()[1];
    const activityDays = new Set(shuffled(genDates, rng).slice(0, Math.round(genDates.length * 0.4)));

    genDates.forEach((date, i) => {
      const t = i / last;
      const hum = randInt(rng, 55, 85);
      days.set(date, {
        pollen: {
          hasel: Math.max(0, Math.round(40 - 35 * t + noise(3))),
          erle: Math.max(0, Math.round(25 - 15 * t + noise(3))),
          birke: i === 0 ? 0 : Math.max(0, Math.round(20 * t + noise(2))),
          esche: Math.max(0, Math.round(10 * t + noise(1.5))),
          graeser: 0,
        },
        weather: { tMin: randInt(rng, 0, 5), tMax: randInt(rng, 8, 14), humidity: hum, rain: hum >= 80 },
        cough: makeNight(date, randInt(rng, 2, 6), nightRng),
      });

      addSymbicort(date, true, false);
      if (activityDays.has(date)) {
        const velo = rng() < 0.5;
        add(date, velo
          ? { time: ["10:00", "14:00", "17:45"][randInt(rng, 0, 2)], type: "activity", kind: "Velo", durationMin: randStep(rng, 45, 60, 5), intensity: "mittel" }
          : { time: ["12:15", "12:30", "17:30", "18:00"][randInt(rng, 0, 3)], type: "activity", kind: "Gehen", durationMin: randStep(rng, 20, 40, 5), intensity: "leicht" });
      }
      if (symptomDays.has(date)) {
        add(date, { time: TIMES.symptoms, type: "symptom", symptoms: [{ name: "Husten", borg: randInt(rng, 1, 2) }], note: "" });
      }
      if (date === ventolinDay) add(date, { time: "18:15", type: "medication", medId: "med2", amount: 1 });
      addSymbicort(date, false, true);
    });

    /* --- 02.–15.04.: Tabelle 6.4 eins zu eins --- */
    const treeRng = rngFor("hasel-erle");
    DETAIL_TABLE.forEach((row, i) => {
      const t = i / (DETAIL_TABLE.length - 1);
      days.set(row.d, {
        pollen: {
          hasel: row.hasel ?? Math.max(1, Math.round(5 - 2 * t + (treeRng() - 0.5) * 2)),
          erle: row.erle ?? Math.max(1, Math.round(10 - 4 * t + (treeRng() - 0.5) * 2)),
          birke: row.birke, esche: row.esche, graeser: row.graeser,
        },
        weather: { tMin: row.tMin, tMax: row.tMax, humidity: row.hum, rain: !!row.rain },
        cough: makeNight(row.d, row.cough, nightRng),
      });

      if (row.today) {
        TODAY_ENTRIES.forEach((e) => add(row.d, JSON.parse(JSON.stringify(e))));
        return;
      }
      addSymbicort(row.d, true, false);
      if (row.act) {
        const [kind, durationMin, time] = row.act;
        add(row.d, { time, type: "activity", kind, durationMin, intensity: INTENSITY_BY_KIND[kind] || "mittel" });
      }
      if (row.symEarly) {
        add(row.d, { time: row.symEarly.time, type: "symptom",
          symptoms: row.symEarly.list.map(([name, borg]) => ({ name, borg })), note: row.symEarly.note });
      }
      if (row.sym) {
        add(row.d, { time: TIMES.symptoms, type: "symptom", symptoms: row.sym.map(([name, borg]) => ({ name, borg })), note: "" });
      }
      ventolinTimes(row.ventolin, row).forEach((time) =>
        add(row.d, { time, type: "medication", medId: "med2", amount: 1 }));
      if (row.cetirizin) add(row.d, { time: TIMES.cetirizin, type: "medication", medId: "med3", amount: row.cetirizin });
      addSymbicort(row.d, false, true);
    });

    return { days, entries };
  }

  const BASE = buildBase();

  /* =======================================================
     7. Veränderbarer Datenstand (Einträge, Medikamente)
        app.js übergibt hier seinen Zustand (M2).
     ======================================================= */
  let entries = [];
  let entriesByDate = new Map();
  let medications = MEDICATIONS_DEFAULT.map((m) => ({ ...m }));

  const byTime = (a, b) => a.time.localeCompare(b.time);
  const clone = (x) => JSON.parse(JSON.stringify(x));

  /** Frische Kopie der Beispiel-Einträge (Ausgangszustand für «Demo zurücksetzen»). */
  const baseEntries = () => clone(BASE.entries);
  const defaultMedications = () => clone(MEDICATIONS_DEFAULT);
  const defaultUser = () => clone(USER_DEFAULT);

  function setEntries(list) {
    entries = list;
    entriesByDate = new Map();
    for (const e of list) {
      if (!entriesByDate.has(e.date)) entriesByDate.set(e.date, []);
      entriesByDate.get(e.date).push(e);
    }
    entriesByDate.forEach((arr) => arr.sort(byTime));
  }
  const getEntries = (date) => entriesByDate.get(date) || [];
  function setMedications(list) { medications = list; }
  const getMedications = () => medications;
  const getMed = (id) => medications.find((m) => m.id === id);

  /** Letzter Eintrag eines Medikaments («Wie letztes Mal», FR-23). */
  function lastMedicationEntry(medId) {
    let best = null;
    for (const e of entries) {
      if (e.type !== "medication" || e.medId !== medId) continue;
      if (!best || e.date > best.date || (e.date === best.date && e.time > best.time)) best = e;
    }
    return best;
  }

  setEntries(baseEntries());

  /* =======================================================
     8. Abfragefunktionen
     ======================================================= */
  const hasData = (date) => BASE.days.has(date);
  const coughTotal = (date) => (BASE.days.has(date) ? BASE.days.get(date).cough.total : null);

  /** Ø der 7 Nächte vor date (bei 15.04.: Nächte 08.–14.04.). null ohne Daten. */
  function coughAvg7d(date) {
    const vals = [];
    for (let i = 7; i >= 1; i--) { const v = coughTotal(addDays(date, -i)); if (v !== null) vals.push(v); }
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  }

  function strongestPollen(pollen) {
    let best = null;
    for (const type of POLLEN_TYPES) {
      const value = pollen[type.key];
      const score = value / type.bounds[1];          // relativ zur Schwelle «stark»
      if (!best || score > best.score) best = { score, type };
    }
    const value = pollen[best.type.key];
    return { key: best.type.key, name: best.type.name, value, ...pollenLevel(best.type.key, value) };
  }

  /** Alle Werte eines Tages. */
  function getDay(date) {
    const base = BASE.days.get(date) || null;
    const list = getEntries(date);

    // Symptome
    const symEntries = list.filter((e) => e.type === "symptom");
    let maxBorg = null;
    const names = [];
    for (const e of symEntries) {
      for (const s of e.symptoms) {
        if (s.borg !== null && s.borg !== undefined) maxBorg = Math.max(maxBorg ?? 0, s.borg);
        const short = (SYMPTOMS.find((x) => x.name === s.name) || { short: s.name }).short;
        if (!names.includes(short)) names.push(short);
      }
    }

    // Medikamente
    const medEntries = list.filter((e) => e.type === "medication");
    const byMed = {};
    let puffs = 0, tablets = 0;
    for (const e of medEntries) {
      byMed[e.medId] = (byMed[e.medId] || 0) + e.amount;
      const med = getMed(e.medId);
      if (med && med.unit === "Hub") puffs += e.amount; else tablets += e.amount;
    }

    // Aktivität
    const actEntries = list.filter((e) => e.type === "activity");
    const totalMin = actEntries.reduce((a, e) => a + e.durationMin, 0);

    // Umwelt
    let pollen = null, pollenList = [], weather = null, cough = null;
    if (base) {
      pollen = strongestPollen(base.pollen);
      pollenList = POLLEN_TYPES.map((t) => ({ key: t.key, name: t.name, value: base.pollen[t.key], ...pollenLevel(t.key, base.pollen[t.key]) }));
      const w = base.weather;
      weather = { ...w, humidityCritical: w.humidity < THRESHOLDS.humidityBelow, tempCritical: w.tMin < THRESHOLDS.tempMinBelow };
      weather.critical = weather.humidityCritical || weather.tempCritical;
      const avg7d = coughAvg7d(date);
      const total = base.cough.total;
      const deltaPct = avg7d ? Math.round(((total - avg7d) / avg7d) * 100) : null;
      cough = {
        ...clone(base.cough), avg7d, deltaPct,
        critical: total >= THRESHOLDS.coughAbs || (avg7d !== null && avg7d > 0 && total >= avg7d * (1 + THRESHOLDS.coughRel)),
      };
    }

    return {
      date, hasData: !!base, entries: list,
      pollen, pollenList, weather, cough,
      symptoms: { entries: symEntries, maxBorg, names },
      medications: { entries: medEntries, byMed, puffs, tablets },
      activity: { entries: actEntries, totalMin, last: actEntries.length ? actEntries[actEntries.length - 1] : null },
      critical: { husten: !!(cough && cough.critical), pollen: !!(pollen && pollen.critical), wetter: !!(weather && weather.critical) },
    };
  }

  /** Kritisch-Markierung je Merkmal (husten | pollen | wetter; die übrigen haben keine Schwelle). */
  function isCritical(date, key) {
    return !!getDay(date).critical[key];
  }

  /** Tage mit mindestens einem kritischen Wert (rote Punkte der Wochenleiste). Husten nur in Pro. */
  function criticalDays(from, to, { includeCough = true } = {}) {
    return dateRange(from, to).filter((d) => {
      const c = getDay(d).critical;
      return c.pollen || c.wetter || (includeCough && c.husten);
    });
  }

  const plural = (n, med) => (n === 1 ? med.unit : med.unitPlural);

  /** Texte der 6 Kacheln (FR-12). */
  function getTileSummary(date) {
    const day = getDay(date);
    const NONE = "Keine erfasst";

    const husten = day.cough
      ? { value: String(day.cough.total), unit: "×", meta: fmt.delta(day.cough.deltaPct, " %"), critical: day.cough.critical, empty: false }
      : { value: "–", unit: "", meta: "Keine Aufnahme", critical: false, empty: true };

    const pollen = day.pollen
      ? { value: `${day.pollen.name} ${day.pollen.label}`, unit: "", meta: `${fmt.number(day.pollen.value)} /m³`, critical: day.pollen.critical, empty: false, text: true }
      : { value: "–", unit: "", meta: "Keine Daten", critical: false, empty: true, text: true };

    const wetter = day.weather
      ? { value: `${day.weather.tMax}°`, unit: `/ ${day.weather.tMin}°`, meta: `Luftfeuchtigkeit ${day.weather.humidity} %`, critical: day.weather.critical, empty: false }
      : { value: "–", unit: "", meta: "Keine Daten", critical: false, empty: true };

    const s = day.symptoms;
    const symptome = s.entries.length
      ? { value: s.maxBorg !== null ? String(s.maxBorg) : "–", unit: "/ 10", meta: s.names.join(", "), critical: false, empty: false }
      : { value: "–", unit: "", meta: NONE, critical: false, empty: true };

    const m = day.medications;
    let medikamente;
    if (!m.entries.length) {
      medikamente = { value: "0", unit: "Hübe", meta: NONE, critical: false, empty: true };
    } else {
      const meta = medications.filter((med) => m.byMed[med.id]).map((med) => `${med.short} ${m.byMed[med.id]}`).join(" · ");
      medikamente = m.puffs > 0 || m.tablets === 0
        ? { value: String(m.puffs), unit: m.puffs === 1 ? "Hub" : "Hübe", meta, critical: false, empty: false }
        : { value: String(m.tablets), unit: m.tablets === 1 ? "Tablette" : "Tabletten", meta, critical: false, empty: false };
    }

    const a = day.activity;
    const aktivitaet = a.entries.length
      ? { value: String(a.totalMin), unit: "min", meta: `${a.last.kind} · ${a.last.time}`, critical: false, empty: false }
      : { value: "0", unit: "min", meta: NONE, critical: false, empty: true };

    return { husten, pollen, wetter, symptome, medikamente, aktivitaet };
  }

  /* =======================================================
     9. Verlauf: Merkmale, Zeitreihen, Jahreswerte
     ======================================================= */
  const FEATURES = Object.freeze([
    { key: "husten", label: "Husten", pro: true },
    { key: "pollen", label: "Pollen" },
    { key: "symptome", label: "Symptome" },
    { key: "feuchte", label: "Luftfeuchtigkeit" },
    { key: "temp", label: "Temperatur" },
    { key: "ventolin", label: "Ventolin" },
    { key: "aktivitaet", label: "Aktivität" },
  ]);
  const PERIOD_DAYS = { woche: 7, monat: 31 };

  /** Tageswert eines Merkmals (null = keine Daten). */
  function dailyValue(key, date) {
    const day = getDay(date);
    if (!day.hasData) return { raw: null };
    switch (key) {
      case "husten": return { raw: day.cough.total };
      case "pollen": return { raw: day.pollen.value, pollenType: day.pollen.name };
      case "symptome": return { raw: day.symptoms.maxBorg ?? 0 };
      case "feuchte": return { raw: day.weather.humidity };
      case "temp": return { raw: day.weather.tMax };
      case "ventolin": return { raw: day.medications.byMed[RESCUE_MED_ID] || 0 };
      case "aktivitaet": return { raw: day.activity.totalMin };
      default: throw new Error("Unbekanntes Merkmal: " + key);
    }
  }

  /** Monatswerte, linear zwischen den Monatsmitten interpoliert (Tagesraten). */
  function monthlyRates(date) {
    const mids = MONTHLY.map((r) => `${r.m}-15`);
    let i = mids.findIndex((m) => m > date);
    let a, b, t;
    if (i === -1) { a = b = MONTHLY[MONTHLY.length - 1]; t = 0; }
    else if (i === 0) { a = b = MONTHLY[0]; t = 0; }
    else { a = MONTHLY[i - 1]; b = MONTHLY[i]; t = diffDays(mids[i - 1], date) / diffDays(mids[i - 1], mids[i]); }
    const rate = (r) => {
      const [y, m] = r.m.split("-").map(Number);
      const n = r.days || daysInMonth(y, m - 1);
      return { pollen: r.pollen, symProb: r.symDays / n, borg: r.borg, ventolin: r.ventolin / n,
        active: r.active / n, cough: r.cough, tMax: r.tMax, tMin: r.tMin, hum: r.hum };
    };
    const ra = rate(a), rb = rate(b), out = {};
    for (const k of Object.keys(ra)) out[k] = ra[k] + (rb[k] - ra[k]) * t;
    const mid = MONTHLY.find((r) => r.m === date.slice(0, 7)) || (date < MONTHLY[0].m ? MONTHLY[0] : MONTHLY[MONTHLY.length - 1]);
    out.type = mid.type;
    return out;
  }

  const round1 = (x) => Math.round(x * 10) / 10;

  /** Wochenwert aus den Tagesdaten (für Wochen ab DATA_START). */
  function weekFromDays(from, to) {
    const ds = dateRange(from, to).map(getDay);
    const mean = (f) => ds.reduce((a, d) => a + f(d), 0) / ds.length;
    const symDays = ds.filter((d) => d.symptoms.entries.length).length;
    const borgSum = ds.reduce((a, d) => a + (d.symptoms.maxBorg || 0), 0);
    const ventolinSum = ds.reduce((a, d) => a + (d.medications.byMed[RESCUE_MED_ID] || 0), 0);
    const aktivSum = ds.reduce((a, d) => a + d.activity.totalMin, 0);
    const typeSum = {};
    ds.forEach((d) => POLLEN_TYPES.forEach((t) => { typeSum[t.name] = (typeSum[t.name] || 0) + d.pollenList.find((p) => p.key === t.key).value; }));
    const topType = Object.entries(typeSum).sort((a, b) => b[1] - a[1])[0];
    return {
      husten: round1(mean((d) => d.cough.total)),
      pollen: Math.round(mean((d) => d.pollen.value)),
      pollenType: topType[1] > 0 ? topType[0] : null,
      symptome: round1(borgSum / 7),
      symptomDays: symDays,
      borgOnSymptomDays: symDays ? round1(borgSum / symDays) : null,
      feuchte: Math.round(mean((d) => d.weather.humidity)),
      temp: Math.round(mean((d) => d.weather.tMax)),
      tMin: Math.round(mean((d) => d.weather.tMin)),
      ventolin: round1(ventolinSum / 7), ventolinSum,
      aktivitaet: Math.round(aktivSum / 7), aktivSum,
      source: "tage",
    };
  }

  /** Wochenwert aus den Monatswerten (6.6), mit festem Seed leicht gestreut. */
  function weekFromMonthly(from, to, rng) {
    const rs = dateRange(from, to).map(monthlyRates);
    const mean = (k) => rs.reduce((a, r) => a + r[k], 0) / rs.length;
    const f = () => 1 + (rng() - 0.5) * 0.3;      // ±15 %
    const symDays = Math.min(7, mean("symProb") * 7 * f());
    const borg = mean("borg");
    const ventolin = mean("ventolin") * f();
    const aktiv = mean("active") * f();
    const tempNoise = (rng() - 0.5) * 3;
    return {
      husten: round1(mean("cough") * f()),
      pollen: Math.round(mean("pollen") * f()),
      pollenType: rs[3].type,
      symptome: round1((symDays / 7) * borg),
      symptomDays: round1(symDays),
      borgOnSymptomDays: round1(borg),
      feuchte: Math.round(mean("hum") + (rng() - 0.5) * 8),
      temp: Math.round(mean("tMax") + tempNoise) + 0,     // + 0: kein «-0»
      tMin: Math.round(mean("tMin") + tempNoise) + 0,
      ventolin: round1(ventolin), ventolinSum: round1(ventolin * 7),
      aktivitaet: Math.round(aktiv), aktivSum: Math.round(aktiv * 7),
      source: "monat",
    };
  }

  /** 52 Wochen bis end (letzte Woche = end−6 … end). Wochen ab DATA_START aus den Tagesdaten. */
  function yearWeeks(end = DEMO_TODAY) {
    const rng = rngFor("jahr");
    const weeks = [];
    let prevMonth = null;
    for (let k = 0; k < YEAR_WEEKS; k++) {
      const to = addDays(end, -7 * (YEAR_WEEKS - 1 - k));
      const from = addDays(to, -6);
      const values = from >= DATA_START ? weekFromDays(from, to) : weekFromMonthly(from, to, rng);
      const month = to.slice(0, 7);
      weeks.push({ from, to, label: month !== prevMonth ? fmt.monthShort(to) : "", title: fmt.range(from, to), ...values });
      prevMonth = month;
    }
    return weeks;
  }

  /** Normiert auf 0–1 (Minimum–Maximum im Zeitraum). Konstante Reihe → 0 (alle 0) bzw. 0.5. */
  function normalize(raw) {
    const vals = raw.filter((v) => v !== null);
    if (!vals.length) return raw.map(() => null);
    const min = Math.min(...vals), max = Math.max(...vals);
    return raw.map((v) => (v === null ? null : max === min ? (max === 0 ? 0 : 0.5) : (v - min) / (max - min)));
  }

  /** Erster/letzter Tag eines Zeitraums. */
  function periodBounds(period, end = DEMO_TODAY) {
    if (period === "jahr") return { from: addDays(end, -7 * YEAR_WEEKS + 1), to: end };
    return { from: addDays(end, -(PERIOD_DAYS[period] - 1)), to: end };
  }

  /**
   * Zeitreihe eines Merkmals fürs Diagramm.
   * period: "woche" (7 Tage) | "monat" (31 Tage) | "jahr" (52 Wochendurchschnitte)
   * Rückgabe: { key, period, from, to, labels, raw, norm, points: [{date|from,to, label, title, raw, norm, pollenType}] }
   */
  function getSeries(key, period, end = DEMO_TODAY) {
    let points;
    if (period === "jahr") {
      points = yearWeeks(end).map((w) => ({
        from: w.from, to: w.to, date: w.to, label: w.label, title: w.title,
        raw: w[key], pollenType: key === "pollen" ? w.pollenType : undefined,
      }));
    } else {
      const { from } = periodBounds(period, end);
      points = dateRange(from, end).map((date) => {
        const v = dailyValue(key, date);
        return {
          date,
          label: period === "woche" ? (date === DEMO_TODAY ? "Heute" : fmt.weekday(date)) : fmt.dayNum(date),
          title: fmt.dateMedium(date),
          raw: v.raw, pollenType: v.pollenType,
        };
      });
    }
    const raw = points.map((p) => p.raw);
    const norm = normalize(raw);
    points.forEach((p, i) => { p.norm = norm[i]; });
    const { from, to } = periodBounds(period, end);
    return { key, period, from, to, labels: points.map((p) => p.label), raw, norm, points };
  }

  /** Lesbarer Wert für Tooltip und Tagesvorschau: «Husten 24», «Birke 320», «Borg 6». */
  function formatFeature(key, raw, pollenType) {
    if (raw === null || raw === undefined) return `${FEATURES.find((f) => f.key === key).label} –`;
    const n = (v) => fmt.number(v, Number.isInteger(v) ? 0 : 1);
    switch (key) {
      case "husten": return `Husten ${n(raw)}`;
      case "pollen": return `${pollenType || "Pollen"} ${n(raw)}`;
      case "symptome": return `Borg ${n(raw)}`;
      case "feuchte": return `Feuchte ${n(raw)} %`;
      case "temp": return `Temp. ${n(raw)}°`;
      case "ventolin": return `Ventolin ${n(raw)}`;
      case "aktivitaet": return `Aktivität ${n(raw)} min`;
      default: return String(raw);
    }
  }

  /** Index des Punkts mit dem höchsten Hustenwert (Standardauswahl der Tagesvorschau, FR-35). */
  function maxCoughIndex(period, end = DEMO_TODAY) {
    const raw = getSeries("husten", period, end).raw;
    let best = -1;
    raw.forEach((v, i) => { if (v !== null && (best < 0 || v > raw[best])) best = i; });
    return best;
  }

  /* =======================================================
     10. Kennzahlen und Beobachtung (FR-36, FR-37)
     ======================================================= */
  function statsFor(period, end) {
    if (period === "jahr") {
      const ws = yearWeeks(end);
      const symDays = ws.reduce((a, w) => a + w.symptomDays, 0);
      const borgWeighted = ws.reduce((a, w) => a + (w.borgOnSymptomDays || 0) * w.symptomDays, 0);
      return {
        days: ws.length * 7, daysWithData: ws.length * 7,
        coughAvg: ws.reduce((a, w) => a + w.husten, 0) / ws.length,
        symptomAvg: symDays ? borgWeighted / symDays : null,
        symptomDays: Math.round(symDays),
        ventolin: Math.round(ws.reduce((a, w) => a + w.ventolinSum, 0)),
      };
    }
    const { from } = periodBounds(period, end);
    const ds = dateRange(from, end).map(getDay).filter((d) => d.hasData);
    if (!ds.length) return null;
    const sym = ds.filter((d) => d.symptoms.entries.length);
    const borgs = sym.map((d) => d.symptoms.maxBorg).filter((b) => b !== null);
    return {
      days: PERIOD_DAYS[period], daysWithData: ds.length,
      coughAvg: ds.reduce((a, d) => a + d.cough.total, 0) / ds.length,
      symptomAvg: borgs.length ? borgs.reduce((a, b) => a + b, 0) / borgs.length : null,
      symptomDays: sym.length,
      ventolin: ds.reduce((a, d) => a + (d.medications.byMed[RESCUE_MED_ID] || 0), 0),
    };
  }

  /** Kennzahlen eines Zeitraums inkl. Vorperiode und gerundeter Veränderung. */
  function getPeriodStats(period, end = DEMO_TODAY) {
    const cur = statsFor(period, end);
    const prev = period === "jahr" ? null : statsFor(period, addDays(end, -PERIOD_DAYS[period]));
    const d = (k, r = Math.round) => (cur && prev && cur[k] !== null && prev[k] !== null ? r(cur[k] - prev[k]) : null);
    return {
      period, cur, prev,
      delta: { coughAvg: d("coughAvg"), symptomAvg: d("symptomAvg", round1), symptomDays: d("symptomDays"), ventolin: d("ventolin") },
    };
  }

  /**
   * Beschreibende Beobachtung (nicht medizinisch).
   * Rückgabe: { text, highlight } – highlight ist der Teil, der fett dargestellt wird.
   */
  function getObservation(period, end = DEMO_TODAY, { plan = "pro" } = {}) {
    if (period === "jahr") {
      const byMonth = {};
      yearWeeks(end).forEach((w) => {
        const k = w.to.slice(0, 7);
        byMonth[k] = byMonth[k] || { pollen: 0, n: 0, sym: 0, date: w.to };
        byMonth[k].pollen += w.pollen; byMonth[k].n++; byMonth[k].sym += w.symptomDays;
      });
      const months = Object.values(byMonth);
      const topPollen = months.reduce((a, b) => (b.pollen / b.n > a.pollen / a.n ? b : a));
      const topSym = months.reduce((a, b) => (b.sym > a.sym ? b : a));
      const name = (m) => MONTHS[parts(m.date).m];
      if (name(topSym) === name(topPollen)) {
        const highlight = `Im ${name(topSym)}`;
        return { text: `${highlight} gab es die meisten Symptomtage und zugleich die höchste Pollenbelastung.`, highlight };
      }
      const highlight = `im ${name(topSym)}`;
      return { text: `Die meisten Symptomtage gab es ${highlight}, die höchste Pollenbelastung im ${name(topPollen)}.`, highlight };
    }
    const { from } = periodBounds(period, end);
    const ds = dateRange(from, end).map(getDay).filter((d) => d.hasData);
    const strong = ds.filter((d) => pollenLevel("birke", d.pollenList.find((p) => p.key === "birke").value).critical);
    if (strong.length >= 2) {
      if (plan === "pro") {
        const hits = strong.filter((d) => d.cough.total > THRESHOLDS.observationCough).length;
        const highlight = `${hits} von ${strong.length} Tagen`;
        return { text: `An ${highlight} mit starker Birkenpollenbelastung hast du nachts mehr als ${THRESHOLDS.observationCough}-mal gehustet.`, highlight };
      }
      const hits = strong.filter((d) => d.symptoms.entries.length).length;
      const highlight = `${hits} von ${strong.length} Tagen`;
      return { text: `An ${highlight} mit starker Birkenpollenbelastung hast du Symptome erfasst.`, highlight };
    }
    const sym = ds.filter((d) => d.symptoms.entries.length);
    const highlight = `${sym.length} von ${ds.length} Tagen`;
    return { text: `In diesem Zeitraum hast du an ${highlight} Symptome erfasst.`, highlight };
  }

  /* =======================================================
     11. Bisherige Aufnahmen (6.7)
     ======================================================= */
  /** Eine Aufnahme pro Nacht aus Tabelle 6.4, neueste zuerst. */
  function baseRecordings() {
    return DETAIL_TABLE.map((row) => {
      const c = BASE.days.get(row.d).cough;
      const start = c.sleepStart, end = c.sleepEnd;   // ca. 23:00–06:45
      return {
        id: `rec-${row.d}`, date: row.d, start, end,
        durationSec: ((timeToMin(end) + 24 * 60 - timeToMin(start)) % (24 * 60)) * 60,
        total: c.total, perHour: clone(c.perHour), source: "beispiel",
      };
    }).reverse();
  }

  /* =======================================================
     12. Selbsttest (Konsole: Data.selfTest())
     ======================================================= */
  function selfTest({ log = true } = {}) {
    const results = [];
    const check = (name, actual, expected) => {
      const ok = JSON.stringify(actual) === JSON.stringify(expected);
      results.push({ ok: ok ? "✓" : "✗", test: name, erwartet: JSON.stringify(expected), ist: JSON.stringify(actual) });
    };
    const saved = entries;
    setEntries(baseEntries());
    try {
      const sumRange = (from, to, f) => dateRange(from, to).reduce((a, d) => a + f(getDay(d)), 0);

      check("Ø Husten 08.–14.04.", coughAvg7d("2026-04-15"), 15);
      check("Husten 15.04.", coughTotal("2026-04-15"), 22);
      check("Husten 15.04. kritisch", isCritical("2026-04-15", "husten"), true);
      check("Hübe Ventolin 09.–15.04.", sumRange("2026-04-09", "2026-04-15", (d) => d.medications.byMed.med2 || 0), 12);
      check("Symptomtage 09.–15.04.", sumRange("2026-04-09", "2026-04-15", (d) => (d.symptoms.entries.length ? 1 : 0)), 7);
      check("Beobachtung Woche", getObservation("woche").highlight, "4 von 6 Tagen");

      const t = getTileSummary(DEMO_TODAY);
      check("Kachel Husten", [t.husten.value, t.husten.unit, t.husten.meta, t.husten.critical], ["22", "×", "▲ 47 %", true]);
      check("Kachel Pollen", [t.pollen.value, t.pollen.meta, t.pollen.critical], ["Birke stark", "280 /m³", true]);
      check("Kachel Wetter", [t.wetter.value, t.wetter.unit, t.wetter.meta, t.wetter.critical], ["21°", "/ 10°", "Luftfeuchtigkeit 45 %", false]);
      check("Kachel Symptome", [t.symptome.value, t.symptome.meta], ["4", "Husten, Engegefühl"]);
      check("Kachel Medikamente", [t.medikamente.value, t.medikamente.unit, t.medikamente.meta], ["3", "Hübe", "Symbicort 2 · Ventolin 1"]);
      check("Kachel Aktivität", [t.aktivitaet.value, t.aktivitaet.meta], ["25", "Gehen · 12:20"]);
      check("Pollenstufe 14.04.", getTileSummary("2026-04-14").pollen.value, "Birke sehr stark");
      check("Pollen-Detail heute", getDay(DEMO_TODAY).pollenList.map((p) => `${p.name} ${p.value} ${p.label}`),
        ["Hasel 3 gering", "Erle 6 gering", "Birke 280 stark", "Esche 48 mässig", "Gräser 5 gering"]);
      check("Rote Punkte 09.–15.04.", criticalDays("2026-04-09", DEMO_TODAY),
        ["2026-04-09", "2026-04-10", "2026-04-12", "2026-04-13", "2026-04-14", "2026-04-15"]);

      const st = getPeriodStats("woche");
      check("Kennzahl Ø Husten Woche (gerundet)", Math.round(st.cur.coughAvg), 16);
      check("Kennzahlen Veränderung ggü. Vorwoche", [st.delta.coughAvg, st.delta.symptomDays, st.delta.ventolin], [8, 3, 9]);

      check("Punkte Woche / Monat / Jahr", [getSeries("pollen", "woche").raw.length, getSeries("pollen", "monat").raw.length, getSeries("pollen", "jahr").raw.length], [7, 31, 52]);
      check("Monat ohne Lücken (16.03.–15.04.)", getSeries("husten", "monat").raw.every((v) => v !== null), true);
      check("Normierung 0–1", FEATURES.every((f) => ["woche", "monat", "jahr"].every((p) =>
        getSeries(f.key, p).norm.every((v) => v === null || (v >= 0 && v <= 1)))), true);
      check("Standardauswahl Woche = 14.04.", getSeries("husten", "woche").points[maxCoughIndex("woche")].date, "2026-04-14");
      check("Tagesvorschau 14.04.", ["husten", "pollen", "symptome"].map((k) => {
        const p = getSeries(k, "woche").points[5]; return formatFeature(k, p.raw, p.pollenType);
      }).join(" · "), "Husten 24 · Birke 320 · Borg 6");
      check("Wochenlabel", fmt.range("2026-04-09", "2026-04-15"), "9.–15. April 2026");
      check("Datum lang", fmt.dateLong(DEMO_TODAY), "Mi, 15. April 2026");

      const nights = [...BASE.days.entries()];
      check("Stundenwerte = Nachtsumme (alle Nächte)", nights.every(([, d]) => d.cough.perHour.reduce((a, h) => a + h.count, 0) === d.cough.total), true);
      check("Spitze 02–04 Uhr (alle Nächte ≥ 5)", nights.filter(([, d]) => d.cough.total >= 5).every(([, d]) => {
        const max = Math.max(...d.cough.perHour.map((h) => h.count));
        return d.cough.perHour.slice(3, 6).some((h) => h.count === max);
      }), true);
      check("Generator deterministisch", JSON.stringify(buildBase().entries) === JSON.stringify(BASE.entries), true);
      check("März-Regeln: 3 Symptomtage, 1× Ventolin, 7 Aktivitätstage", (() => {
        const ds = dateRange(DATA_START, "2026-04-01").map(getDay);
        return [ds.filter((d) => d.symptoms.entries.length).length, ds.reduce((a, d) => a + (d.medications.byMed.med2 || 0), 0), ds.filter((d) => d.activity.entries.length).length];
      })(), [3, 1, 7]);

      const yw = yearWeeks();
      const peak = (from, to) => Math.max(...yw.filter((w) => w.to >= from && w.to <= to).map((w) => w.pollen));
      check("Jahr: zwei Pollensaisons (Jun > 90, Apr > 90, Nov–Mitte Jan < 10)", [peak("2025-05-15", "2025-07-01") > 90, peak("2026-04-01", "2026-04-15") > 90, peak("2025-11-01", "2026-01-15") < 10], [true, true, true]);
      check("Bisherige Aufnahmen", [baseRecordings().length, baseRecordings()[0].total, baseRecordings()[0].start], [14, 22, "23:10"]);

      // Abnahme Schritte 3 und 4 (Live-Erfassung)
      setEntries([...baseEntries(),
        { id: "t1", date: DEMO_TODAY, time: "14:00", type: "symptom", symptoms: [{ name: "Atemnot", borg: 5 }], note: "" },
        { id: "t2", date: DEMO_TODAY, time: "14:05", type: "medication", medId: "med2", amount: 1 },
        { id: "t3", date: DEMO_TODAY, time: "14:10", type: "activity", kind: "Velo", durationMin: 30, intensity: "mittel" }]);
      const t2 = getTileSummary(DEMO_TODAY);
      check("Abnahme: Symptome «5 / 10»", `${t2.symptome.value} ${t2.symptome.unit}`, "5 / 10");
      check("Abnahme: Medikamente «4 Hübe»", `${t2.medikamente.value} ${t2.medikamente.unit}`, "4 Hübe");
      check("Abnahme: Aktivität «55 min»", `${t2.aktivitaet.value} ${t2.aktivitaet.unit}`, "55 min");
    } finally {
      setEntries(saved);
    }
    const failed = results.filter((r) => r.ok !== "✓").length;
    if (log && typeof console !== "undefined") {
      (console.table || console.log)(results);
      console.log(failed ? `Selbsttest: ${failed} von ${results.length} fehlgeschlagen` : `Selbsttest: alle ${results.length} bestanden`);
    }
    return { passed: results.length - failed, failed, results };
  }

  /* =======================================================
     Öffentliche Schnittstelle
     ======================================================= */
  return Object.freeze({
    // Konstanten
    DEMO_TODAY, DATA_START, DETAIL_START,
    THRESHOLDS, POLLEN_TYPES, POLLEN_LEVELS, SYMPTOMS, ACTIVITY_KINDS, INTENSITIES, BORG_LABELS,
    PRICES, PLAN_FEATURES, TEXTS, FEATURES, RESCUE_MED_ID, FAST_FORWARD_NIGHT,
    // Ausgangszustand
    defaultUser, defaultMedications, baseEntries, baseRecordings,
    // Datenstand
    setEntries, getEntries, setMedications, getMedications, getMed, lastMedicationEntry,
    // Abfragen
    hasData, getDay, getTileSummary, isCritical, criticalDays, pollenLevel, coughAvg7d,
    getSeries, periodBounds, yearWeeks, formatFeature, maxCoughIndex,
    getPeriodStats, getObservation,
    // Hilfen
    fmt, addDays, diffDays, dateRange, timeToMin, minToTime,
    selfTest,
  });
})();
