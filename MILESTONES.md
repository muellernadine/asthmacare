# AsthmaCare – Meilensteine Demo-Mockup

Grundlage: `REQUIREMENTS.md` v0.3, Mockups `index.html`, `verlauf.html`, `css/style.css`.

**Leitidee:** Zuerst alles bauen, was der Demo-Durchlauf (Kap. 7) braucht (MUSS), danach SOLL und KANN. Nach **M8** ist der Mockup präsentationsfähig. M9 und M10 kommen dazu, wenn Zeit bleibt.

| # | Meilenstein | Inhalt (Kurzform) | Prio | Grösse | Abhängig von |
|---|---|---|---|---|---|
| M0 | Projektgerüst | Dateistruktur, CSS übernehmen, Hosting lokal | MUSS | S | – |
| M1 | Daten und Berechnungen | `data.js`, Generatoren, Schwellen, Abfragefunktionen | MUSS | L | M0 |
| M2 | App-Shell, Routing, Zustand | Hash-Router, Tab-Leiste, State, `localStorage`, Start und Anmeldung | MUSS | M | M0, M1 |
| M3 | Heute | Kopfzeile, Wochenleiste, 6 Kacheln, Kritisch-Markierung | MUSS | M | M2 |
| M4 | Erfassen | Bottom-Sheet, Formulare Symptom / Medikament / Aktivität, Validierung | MUSS | M | M3 |
| M5 | Detailansichten | 6 Detailansichten, Tagesdetails, Chart.js-Balken | MUSS | L | M3, M4 |
| M6 | Verlauf | Chart.js-Liniendiagramm, Woche / Monat / Jahr, Chips, Tagesvorschau | MUSS | L | M1, M5 |
| M7 | Profil, Abo, Basis ⇄ Pro | Profil, Abo-Seite, Demo-Schalter, Sperrzustände, Reset | MUSS | M | M3–M6 |
| M8 | Nachtaufnahme | Start-Sheet, Mikrofon-Dialog, Aufnahme, Vorspulen, Ergebnis | MUSS | L | M5, M7 |
| M9 | Ergänzungen | Registrierung, Testphase, Kennzahlen, Beobachtung, Protokoll, PWA | SOLL | M | M8 |
| M10 | Extras | Bericht für Arzttermin, Offline-Hinweis, Wake Lock usw. | KANN | M | M9 |
| M11 | Test, Abnahme, Hosting | Demo-Durchlauf auf iPhone und Android, GitHub Pages | MUSS | S | M8 (danach nach M9/M10 wiederholen) |

Grösse: S ≈ ½ Tag · M ≈ 1 Tag · L ≈ 1½–2 Tage (Richtwerte für eine Person)

---

## M0 – Projektgerüst

**Ziel:** Leeres Grundgerüst, das lokal über HTTP läuft und das bestehende Design übernimmt.

**Aufgaben**
- Struktur gemäss NFR-03 anlegen: `index.html`, `css/style.css`, `js/data.js`, `js/app.js`, `js/charts.js`, `manifest.json`, `icons/`
- `style.css` aus dem Mockup übernehmen. Diese Teile beim Umbau entfernen bzw. ersetzen:
  - Platzhalter-SVG des Liniendiagramms und die `.app:has(#s-…:checked)`-Regeln (werden durch Chart.js ersetzt)
  - `.bars` (CSS-Balken, werden durch Chart.js ersetzt)
  - `.chart-area { height: 190px }` auf **170 px** setzen (FR-39)
- `index.html` wird die einzige HTML-Seite. Die Links auf `detail-husten.html`, `verlauf.html`, `index.html` werden zu Hash-Routen (NFR-04)
- Chart.js 4.4.1 per CDN mit fixer Version einbinden (NFR-02)
- Start lokal mit `python -m http.server` (NFR-09)

**Fertig, wenn:** Die Seite über `http://localhost:8000` und über die IP im WLAN auf dem Handy öffnet, ohne Fehler in der Konsole.

---

## M1 – Daten und Berechnungen

**Ziel:** Alle Beispieldaten aus Kap. 6 liegen in `data.js`, alle abgeleiteten Werte kommen aus Funktionen und nicht aus festem HTML.

**Aufgaben**
- Konstanten: `DEMO_TODAY = "2026-04-15"`, `user`, Medikamente (6.2), Preise (6.5), fixe Texte (6.8)
- **Schwellen** (6.3) als Konstanten plus Funktionen `pollenLevel(art, wert)` und `isCritical(tag, merkmal)`
- **Tagesdaten 02.–15.04.** (6.4) eins zu eins als Einträge erfassen. Regeln der Lesart umsetzen:
  - Symbicort 2+2 → 07:30 und 21:30
  - Symptome um 18:00, Ausnahme 13.04. Atemnot um 07:45
  - Ventolin am Nachmittag/Abend
- **Heute** (6.4.1) als `todayEntries`, Husten letzte Nacht (6.4.2), Vorspul-Nacht (6.4.3), Pollen-Detail heute (6.4.4)
- **Generator mit festem Seed** (z. B. mulberry32) für 16.03.–01.04. nach den Regeln in 6.6
- **Stundenverteilung Husten** für alle anderen Nächte (Spitze 02–04 Uhr, Summe = Tabellenwert)
- **Jahresdaten:** 52 Wochenwerte aus den Monatswerten (6.6) ableiten, mit Seed leicht streuen, so dass die Monatsmittel ungefähr stimmen
- **Abfragefunktionen** (reine Funktionen, keine DOM-Zugriffe):
  - `getDay(date)` → alle Werte eines Tages (Pollen, Wetter, Husten, Symptome, Medikamente, Aktivität)
  - `getTileSummary(date)` → Texte der 6 Kacheln
  - `getSeries(merkmal, zeitraum, ende)` → Rohwerte und normierte Werte (0–1) fürs Diagramm
  - `getPeriodStats(zeitraum, ende)` → Kennzahlen inkl. Vorperiode
  - `coughAvg7d(date)`, `criticalDays(von, bis)`
- Datumshilfen mit deutschem Format («Mi, 15. April 2026», «Mo», «13.», «Apr»). Nie `new Date()` für «heute» (Ausnahme: Uhrzeit-Vorbelegung beim Erfassen)

**Fertig, wenn:** Ein kleiner Selbsttest in der Konsole die Werte aus den Mockups und der Abnahme bestätigt, z. B.:
- Ø Husten 08.–14.04. = 15.0, Husten 15.04. = 22 → kritisch (≥ 20)
- Hübe Ventolin 09.–15.04. = 12, Symptomtage = 7 / 7
- Beobachtung «4 von 6 Tagen» stimmt mit den Daten überein

> **Hinweis Datumslogik:** Der Hustenwert eines Datums gehört zur Nacht, die an diesem Morgen endet (15.04. = Nacht 14./15.04.). Das einmal festlegen und überall gleich verwenden.

---

## M2 – App-Shell, Routing, Zustand

**Ziel:** Single-Page-App mit Navigation, gemeinsamem Zustand und Persistenz. Anmeldung funktioniert.

**Aufgaben**
- **Hash-Router** für `#/start`, `#/login`, `#/heute`, `#/erfassen`, `#/verlauf`, `#/profil`, `#/detail/<punkt>`, `#/tag/<datum>`, `#/protokoll`, `#/abo` (NFR-04). Unbekannte Route → `#/heute`
- Jede Route rendert in einen Container. Die Tab-Leiste bleibt bestehen und markiert den aktiven Tab
- **Zurück-Button** mit dem Namen der Herkunftsseite («‹ Heute», «‹ Verlauf»), Herkunft im State merken
- **Zentraler State:** Plan (basis/pro), gewählter Tag, Einträge, Aufnahmen, Mikrofon-Entscheid, Anmeldestatus
- **Persistenz** in `localStorage`, alle Zugriffe in `try/catch`, Fallback auf Speicher (NFR-06)
- **Demo zurücksetzen** als Funktion `resetDemo()` (NFR-07), Button kommt in M7
- Startbildschirm mit Logo, Claim und zwei Buttons (FR-01)
- Anmeldung mit vorausgefüllten Demo-Daten, jede nicht leere Eingabe gilt (FR-02), danach `#/heute`, Status bleibt bis zum Abmelden (FR-04)
- Gemeinsame Bausteine: Toast, Bottom-Sheet, Bestätigungsdialog

**Fertig, wenn:** Abnahme Schritt 1 läuft. Neu laden behält Anmeldung und Route. Ohne `localStorage` (privater Modus) läuft die App weiter.

---

## M3 – Heute

**Ziel:** Der Hauptbildschirm wird aus den Daten erzeugt und passt ohne Scrollen auf 390 × 844 px.

**Aufgaben**
- Kopfzeile mit Begrüssung, Datum, Standort, Avatar → Profil (FR-10)
- **Wochenleiste** 09.–15.04., roter Punkt aus `criticalDays()`, Tipp wählt den Tag (FR-11)
- **6 Kacheln** aus `getTileSummary()` (FR-12), Kritisch-Markierung mit Rahmen und Text «kritisch» (FR-13)
- Kacheln verlinken auf `#/detail/<punkt>`, «Alle Einträge» auf `#/protokoll` (FR-14)
- Button «+ Eintrag erfassen» (FR-15), einzeiliger Disclaimer (FR-16)
- Vergangener Tag gewählt: Datum statt «Heute», Link «Zurück zu heute» (FR-18)
- Leere Kacheln: «Keine erfasst»
- Husten-Kachel im gesperrten Zustand vorbereiten (FR-17), Umschalten kommt in M7

**Fertig, wenn:** Abnahme Schritt 2 ohne Scrollen, auch auf 360 px Breite. Für jeden Tag der Woche stimmen die Kacheln mit Tabelle 6.4 überein.

---

## M4 – Erfassen

**Ziel:** Live-Erfassung während der Präsentation, Ergebnis sofort sichtbar.

**Aufgaben**
- Bottom-Sheet mit drei grossen Kacheln Symptom / Medikament / Aktivität. Aus einer Detailansicht öffnet direkt das passende Formular
- **Symptom:** Mehrfachauswahl, Borg-Slider 0–10 je Symptom mit Beschriftung (FR-20, FR-21), Notiz max. 200 Zeichen (FR-22)
- **Medikament:** Chips aus dem Profil, Stepper, «Wie letztes Mal» (FR-23)
- **Aktivität:** Art, Startzeit, Dauer (5er-Stepper und 15/30/45/60), Intensität (FR-25)
- Datum/Uhrzeit mit «jetzt» vorbelegt. Gespeichert wird auf `DEMO_TODAY` mit der echten Uhrzeit
- **Validierung:** Pflichtfelder, keine Zukunft, Speichern-Button deaktiviert bis gültig (FR-26)
- Speichern → Toast «Gespeichert» → zurück zu «Heute»

**Fertig, wenn:** Abnahme Schritt 3 und der Aktivitätsteil von Schritt 4 laufen (Symptome «5 / 10», Aktivität «55 min»).

> **Offener Punkt:** Erfassen am 15.04. um z. B. 23:00 echter Zeit ist «Zukunft» nur, wenn man mit Systemzeit vergleicht. Vorschlag: Uhrzeit nur gegen die echte aktuelle Uhrzeit prüfen, Datum gegen `DEMO_TODAY`.

---

## M5 – Detailansichten

**Ziel:** Jede Kachel hat ihre Detailansicht mit einheitlichem Aufbau (Kap. 4.7) und Chart.js-Balken.

**Aufgaben**
- **`charts.js`:** gemeinsame Grundeinstellungen (FR-39): `responsive`, `maintainAspectRatio: false`, keine Legende, Animation ≤ 400 ms, deutsche Labels. Funktion `barChart(canvas, labels, values, activeIndex)`, gewählter Tag Petrol, übrige `#C9D4D2` (FR-78)
- **Fallback**, wenn `window.Chart` fehlt: «Diagramm konnte nicht geladen werden» (NFR-02)
- Gemeinsames Gerüst: Zurück-Button, Titel mit Datum, Hauptwert, Tagesdiagramm, 7-Tage-Balken mit Link «Im Verlauf ansehen», Aktion, Hinweistext
- Detailansicht zeigt immer den in der Wochenleiste gewählten Tag
- **Pollen** (FR-70), **Wetter** (FR-71), **Symptome** (FR-73), **Aktivität** (FR-75)
- **Medikamente** mit Stepper + / − direkt in der Liste (FR-72): + legt Eintrag mit aktueller Uhrzeit an, − entfernt den letzten Eintrag dieses Medikaments von heute
- **Husten** (FR-74) ohne Aufnahme-Teil: Hauptwert, Vergleich zum 7-Nächte-Ø, Balken pro Stunde, Balken letzte 7 Nächte, Liste «Bisherige Aufnahmen» aus 6.7, Quellenhinweis. Button «Nachtaufnahme starten» als Platzhalter für M8
- **Tagesdetails** `#/tag/JJJJ-MM-TT` mit denselben 6 Kacheln (FR-76)
- Diagramme beim Wechsel aktualisieren statt neu anlegen (Chart-Instanzen beim Verlassen der Route sauber zerstören)

**Fertig, wenn:** Jede Kachel öffnet die passende Ansicht und «‹ Heute» führt zurück. Abnahme Schritt 4 (Ventolin + → «4 Hübe») läuft. Mit blockiertem CDN zeigt jede Diagrammfläche den Fallback-Text, der Rest funktioniert.

---

## M6 – Verlauf

**Ziel:** Langzeitansicht mit einem normierten Liniendiagramm, Woche ohne Scrollen.

**Aufgaben**
- Segmented Control Jahr / Monat / Woche, Standard Woche (FR-30)
- Zeitraum-Label mit Pfeilen ‹ ›, › nach `DEMO_TODAY` deaktiviert. Grenze links: Beginn der Daten (16.03. für Tag, Mai 2025 für Jahr)
- **Ein Liniendiagramm** (FR-31): pro Merkmal ein Dataset, auf 0–1 normiert, keine Y-Achse, Tooltip mit Rohwerten
- Linienarten aus Kap. 5 (`borderDash`, Farben). Die Chips zeigen dieselbe Linienart als Mini-Legende (bestehendes Chip-CSS)
- **Chips** (FR-32): Standard Husten + Pollen, max. 3, beim 4. wird das zuerst aktivierte ausgeblendet + Hinweis
- **Datenbasis** Woche 7 / Monat 31 / Jahr 52 Punkte, Hinweis bei Jahr (FR-33)
- **Tagesvorschau** (FR-35): Tipp auf Punkt → helles Band (eigenes kleines Chart.js-Plugin), Zeile mit Werten, Tipp → `#/tag/…`. Standard = Tag mit höchstem Husten. In der Jahresansicht öffnet ein Tipp die Woche
- Updates nur über `chart.update()` (FR-39)

**Fertig, wenn:** Abnahme Schritte 5 und 6 laufen (Spitze 14.04. gewählt, dritte Linie «Symptome», Tipp 13.04. → Tagesdetails, Jahr zeigt Gräser- und Birkensaison).

---

## M7 – Profil, Abo, Basis ⇄ Pro

**Ziel:** Während der Präsentation jederzeit zwischen Basis und Pro wechseln können.

**Aufgaben**
- Profilkopf mit Abo-Badge (FR-50)
- **Abo-Seite** `#/abo` (FR-52): Vergleichstabelle, Umschalter monatlich/jährlich mit Ersparnis-Badge, simulierter Kaufdialog «Kauf über App Store – Demo» → Pro
- **Demo-Toggle** im Profil (FR-53). Alle Pro-Elemente reagieren sofort:
  - Husten-Kachel gesperrt mit Schloss und «Mit Pro» → Abo-Seite (FR-17)
  - Chip «Husten» gesperrt → Abo-Seite (FR-34). Ist er aktiv, wird er beim Wechsel auf Basis ausgeblendet
  - Tab «Nacht» und Detail Husten zeigen Pro-Teaser (FR-74)
- «Abmelden» → Startbildschirm, Daten bleiben (FR-57)
- «Demo zurücksetzen» dezent am Ende (FR-58), ruft `resetDemo()` auf
- Diese SOLL-Punkte mitnehmen, weil sie klein sind: «Meine Medikamente» (FR-51), Disclaimer im Profil

**Fertig, wenn:** Abnahme Schritt 7 läuft. Reset stellt alle Ausgangswerte wieder her.

---

## M8 – Nachtaufnahme (Pro)

**Ziel:** Die Pro-Funktion wirkt echt, ist aber vollständig simuliert (kein Mikrofon, keine Audiodaten).

**Aufgaben**
- Start-Sheet mit den drei Hinweisen und «Aufnahme starten» / «Abbrechen» (FR-60)
- **Mikrofon-Dialog** im App-Stil beim ersten Start, Entscheid merken, bei «Nicht erlauben» Hinweis (FR-61)
- **Aufnahme-Bildschirm** `#/aufnahme`, dunkles Design `#0B1220`, Tab-Leiste aus (FR-62): Mond, Status, laufende Uhr, Startzeit, Zähler, pulsierende Balken (CSS-Animation)
- **«Husten simulieren»** +1 mit kurzer Markierung, zusätzlich Zufallstimer alle 20–40 s (FR-63)
- **Beenden** mit Halten oder Bestätigung → Ergebnis mit Dauer, Anzahl, Zeitleiste, Hinweis (FR-64). 0 Ereignisse → «Keine Hustenereignisse erkannt»
- **«⏩ Nacht vorspulen»** → Ergebnis aus 6.4.3, 18 Ereignisse (FR-65)
- **Speichern** in «Bisherige Aufnahmen», vorgespulte Nacht als heller Vorschau-Balken «16.04. (Demo)» im 7-Nächte-Verlauf, `DEMO_TODAY` bleibt (FR-66)
- Reset löscht Aufnahmen und Mikrofon-Entscheid
- Timer über Startzeitstempel berechnen (nicht über Intervall-Zähler), damit die Uhr nach Hintergrund/Sperrbildschirm stimmt

**Fertig, wenn:** Abnahme Schritte 8 und 9 laufen. **Damit ist der Mockup präsentationsfähig.**

---

## M9 – Ergänzungen (SOLL)

Reihenfolge nach Nutzen für die Präsentation:

1. **Kennzahlen** im Verlauf mit ▲/▼ zur Vorperiode, in Basis «Ø Symptomstärke» statt Husten (FR-36)
2. **Beobachtung** aus den Daten berechnet + fixer Hinweis (FR-37)
3. **Tagesprotokoll** `#/protokoll` mit Bearbeiten/Löschen und Leerzustand (FR-77)
4. **Registrierung** in 3 Schritten mit Pflicht-Einwilligung (FR-03) und **Testphase-Banner** (FR-05, nicht für die Demo-Benutzerin)
5. **«Datenschutz & Hinweise»** (FR-55)
6. **Als App starten:** `manifest.json` mit `display: standalone`, Icons, Theme-Color, Apple-Meta-Tags (NFR-05)

> Bei 1. und 2. ist zu prüfen, dass der Bildschirm Verlauf in der Wochenansicht weiterhin ohne Scrollen auf 390 × 844 px passt.

---

## M10 – Extras (KANN)

- Neues Medikament hinzufügen, ohne Dosierungsvorgabe (FR-24)
- Offline-Statuszeile «Offline gespeichert · wird synchronisiert» → «Synchronisiert ✓» (FR-27)
- Bericht für Arzttermin mit `window.print()` und Print-CSS, beschriftet als «Geplante Funktion» (FR-38)
- Einstellungen Nachtaufnahme (FR-54)
- Konto löschen mit Bestätigung → Reset → Startbildschirm (FR-56)
- Laufende Aufnahme im Hintergrund mit Banner, Abbruch beim Wechsel auf Basis (FR-67)
- Wake Lock während der Aufnahme, Fehler ignorieren (FR-68)

---

## M11 – Test, Abnahme, Hosting

**Aufgaben**
- Deployment auf GitHub Pages (relative Pfade, Hash-Routing funktioniert dort ohne Zusatzkonfiguration)
- Demo-Durchlauf Kap. 7, Schritte 1–9 auf **iPhone/Safari** und **Android/Chrome**, jeweils im Browser und vom Home-Bildschirm
- Prüfliste nicht-funktionale Anforderungen:
  - 360 / 390 / 430 px Breite, Desktop im Handyrahmen (NFR-01)
  - Grundschrift ≥ 16 px, Kontrast WCAG AA (u. a. `--c-faint #9CA3AF` auf Weiss ist zu hell für Text, z. B. beim Disclaimer), Touch-Ziele ≥ 44 px (u. a. Stepper 38 px, Periodenpfeile 34 px, Chips 36 px) (NFR-08)
  - Keine Anfragen ausser Chart.js-CDN, keine Cookies (NFR-10)
  - CDN blockiert → Fallback-Texte (NFR-02)
- Bildschirmspiegelung/Beamer einmal real ausprobieren
- Generalprobe: kompletter Ablauf mit Zeitmessung, danach «Demo zurücksetzen»

**Fertig, wenn:** Alle 9 Abnahmeschritte auf beiden Geräten fehlerfrei laufen.

---

## Anhang A – Zuordnung Anforderungen → Meilensteine

| Meilenstein | Anforderungen |
|---|---|
| M0 | NFR-02 (Einbindung), NFR-03, NFR-09 |
| M1 | Kap. 6 vollständig, Schwellen 6.3 |
| M2 | NFR-04, NFR-06, NFR-07 (Funktion), FR-01, FR-02, FR-04 |
| M3 | FR-10 bis FR-18 (ohne Umschaltung FR-17) |
| M4 | FR-20 bis FR-23, FR-25, FR-26 |
| M5 | FR-70 bis FR-76, FR-78, FR-39 (Basis), NFR-02 (Fallback) |
| M6 | FR-30 bis FR-35, FR-39 |
| M7 | FR-17, FR-34, FR-50 bis FR-53, FR-57, FR-58 |
| M8 | FR-60 bis FR-66 |
| M9 | FR-03, FR-05, FR-36, FR-37, FR-55, FR-77, NFR-05 |
| M10 | FR-24, FR-27, FR-38, FR-54, FR-56, FR-67, FR-68 |
| M11 | NFR-01, NFR-08, NFR-10, Kap. 7 |

## Anhang B – Unstimmigkeiten zum Klären

Beim Abgleich von Anforderungen, Daten und Mockups aufgefallen:

1. **Rote Punkte in der Wochenleiste:** Laut Schwellen (Birke «stark» ab 70 = kritisch) sind auch der **10.04.** (Birke 95) und der **12.04.** (Birke 150) kritisch. Der Mockup zeigt dort keinen Punkt. Entweder die Punkte aus den Daten berechnen (empfohlen) oder die Schwelle anpassen.
2. **Pollenstufe am 14.04.:** Birke 320 ist laut 6.3 «sehr stark», nicht «stark». Die Kachel muss die Stufe also aus der Tabelle berechnen.
3. **Kennzahlen im Mockup Verlauf:** Aus den Daten ergibt sich für Ø Husten «▲ 8» (15.9 vs. 7.6) statt «▲ 9», und für Ventolin «▲ 9» (12 vs. 3) statt «▲ 11». Werte aus den Daten berechnen, nicht aus dem Mockup übernehmen.
4. **FR-66** verweist für den Vorschau-Balken auf «Wochenverlauf (FR-34)». Gemeint ist wohl der 7-Nächte-Balken in der Detailansicht Husten (FR-74) bzw. der Verlauf (FR-31). Abnahme Schritt 8 sagt «Wochenverlauf». Festlegen, wo genau der Balken erscheint.
5. **Husten-Kachel:** FR-12 nennt das Format «22 × · ▲ 47 %», der Mockup zeigt «+47 % ggü. Ø». Ein Format wählen.
6. **Disclaimer auf «Heute»:** Die Kurzfassung im Mockup ist nicht in 6.8 definiert. Kurzfassung in die Anforderungen aufnehmen.
7. **Verlauf-Layout:** FR-32 sieht die Chips unter dem Diagramm vor, der Mockup hat sie in einer eigenen Karte. Beides ist möglich, wichtig ist, dass die Wochenansicht ohne Scrollen passt.
8. **Zeitraum Woche:** Die Wochenansicht im Verlauf zeigt «9.–15. April» (rollende 7 Tage), keine Kalenderwoche Mo–So. Für das Blättern mit ‹ › gilt dann jeweils −7 Tage.
