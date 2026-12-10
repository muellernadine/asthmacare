# AsthmaCare – Klickbarer Demo-Mockup (HTML/CSS/JS)

Anforderungen an einen interaktiven Mockup der App AsthmaCare für die Präsentation des Businessplans.

| | |
|---|---|
| **Zweck** | Den Ablauf der App live auf dem Handy zeigen: erfassen, Übersicht, Verlauf, Basis vs. Pro |
| **Technik** | Nur HTML, CSS und Vanilla-JavaScript, Diagramme mit Chart.js (CDN). Kein Backend, kein Build-Schritt |
| **Daten** | Fest eingebaute Beispieldaten (siehe Kapitel 6), Änderungen nur im Browser |
| **Sprache** | Deutsch (Schweizer Schreibweise, «ss» statt «ß») |
| **Status** | v0.3. Offene Fragen geklärt (Kapitel 8), Layout nach Feedback vom 10.12. überarbeitet |

Prioritäten: **MUSS** = für die Präsentation nötig · **SOLL** = wenn Zeit bleibt · **KANN** = optional

---

## 1. Abgrenzung

**Im Umfang**
- Alle Bildschirme des MVP aus Kapitel 3.2 des Businessplans: Anmeldung, Symptome, Medikamente, Aktivitäten, Umweltinformationen, grafischer Verlauf
- Die Pro-Funktion «nächtliche Hustenerkennung», simuliert mit Beispieldaten, inklusive Starten und Beenden einer Nachtaufnahme (Kap. 4.6)
- Umschalten zwischen Basis und Pro für die Demo

**Nicht im Umfang**
- Echte Anmeldung, Datenbank (Supabase), Synchronisation
- Echte MeteoSchweiz-Daten oder Standortabfrage
- Luftqualitätsdaten
- Echte Hustenerkennung (kein Mikrofonzugriff, keine Resmonics-Anbindung)
- Asthma Control Test (ACT) als Alternative ohne Resmonics
- Zahlungen und App-Store-Käufe
- Medizinische Bewertungen, Diagnosen oder Dosierungsempfehlungen (wie im Businessplan, Kap. 3.4)

---

## 2. Nicht-funktionale Anforderungen

| ID | Anforderung | Prio |
|---|---|---|
| NFR-01 | Mobile-first, optimiert für 360–430 px Breite im Hochformat. Auf dem Desktop wird die App mittig in einem Handyrahmen (max. 430 px) angezeigt. | MUSS |
| NFR-02 | Während der Präsentation ist Internet vorhanden. Diagramme werden mit **Chart.js 4.x** umgesetzt, eingebunden über das CDN mit fixer Version (z. B. `https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js`). Weitere Bibliotheken sind nicht nötig. Lädt Chart.js nicht, zeigt jede Diagrammfläche «Diagramm konnte nicht geladen werden», der Rest der App funktioniert weiter. | MUSS |
| NFR-03 | Dateistruktur: `index.html`, `css/style.css`, `js/data.js` (Beispieldaten), `js/app.js` (Logik), `js/charts.js` (Chart.js-Konfiguration). | SOLL |
| NFR-04 | Single-Page-App: Navigation per Hash-Routing (`#/heute`, `#/erfassen`, `#/verlauf`, `#/profil`, `#/detail/<punkt>`, `#/tag/<datum>`), kein Neuladen der Seite. | MUSS |
| NFR-05 | Startet als «App»: `<meta name="viewport">`, Theme-Color, App-Icon. Mit «Zum Home-Bildschirm hinzufügen» öffnet sie sich ohne Browserleiste (`manifest.json`, `display: standalone`). | SOLL |
| NFR-06 | Neue Einträge werden in `localStorage` gespeichert (alle Zugriffe in `try/catch`). Ohne `localStorage` läuft die App mit den Daten im Speicher weiter. | SOLL |
| NFR-07 | «Demo zurücksetzen» stellt jederzeit den Ausgangszustand mit den Beispieldaten wieder her. | MUSS |
| NFR-08 | Gut lesbar auf dem Beamer bzw. bei Bildschirmspiegelung: Grundschrift ≥ 16 px, Kontrast nach WCAG AA, Touch-Ziele ≥ 44 × 44 px. | MUSS |
| NFR-09 | Hosting für die Präsentation: als statische Seite (z. B. GitHub Pages) oder lokal über `python -m http.server`. Eine per `file://` geöffnete Seite verhält sich auf iOS und Android unzuverlässig. | SOLL |
| NFR-10 | Kein Tracking, keine Cookies, keine Anfragen an Drittserver. | MUSS |

---

## 3. Navigation und Bildschirme

**Grundprinzip: Überblick zuerst, Details auf Antippen.** Jeder Hauptbildschirm passt ohne Scrollen auf ein Handy (390 × 844 px). Jede Kachel, jeder Diagrammpunkt und jeder Listeneintrag öffnet eine Detailansicht (Kap. 4.7).

Untere Tab-Leiste mit vier Einträgen, auf allen Haupt- und Detailbildschirmen sichtbar:

| Tab | Route | Inhalt |
|---|---|---|
| Heute | `#/heute` | Tagesübersicht mit 6 Kacheln |
| Verlauf | `#/verlauf` | Langzeitübersicht Woche / Monat / Jahr |
| Nacht | `#/detail/husten` | Detailansicht Husten mit Nachtaufnahme (nur Pro, sonst gesperrt) |
| Profil | `#/profil` | Abo, Einstellungen, Demo-Steuerung |

Erfassen hat keinen eigenen Tab. Es wird über den Button «Eintrag erfassen» auf «Heute» und über die Detailansichten geöffnet (`#/erfassen`). Vor der Tab-Leiste kommen Onboarding und Anmeldung (`#/start`, `#/login`).

Detailansichten haben oben links einen Zurück-Button mit dem Namen der Herkunftsseite («‹ Heute», «‹ Verlauf»).

## 4. Funktionale Anforderungen

### 4.1 Start, Registrierung und Anmeldung

| ID | Anforderung | Prio |
|---|---|---|
| FR-01 | Startbildschirm mit Logo, Claim «Dein Asthma im Blick» und den Buttons «Konto erstellen» und «Anmelden». | MUSS |
| FR-02 | Anmeldung mit E-Mail und Passwort. Jede nicht leere Eingabe wird akzeptiert. Die Felder sind mit den Demo-Zugangsdaten vorausgefüllt (Kap. 6.1). | MUSS |
| FR-03 | Registrierung in 3 Schritten: (1) Name, E-Mail, Passwort; (2) Wohnort/PLZ für die Umweltdaten; (3) Einwilligung in die Bearbeitung von Gesundheitsdaten (Checkbox, Pflicht) und Hinweis «AsthmaCare ersetzt keine ärztliche Diagnose oder Behandlung». | SOLL |
| FR-04 | Nach Anmeldung oder Registrierung: Wechsel auf «Heute». Der Anmeldestatus bleibt bis zum Abmelden erhalten (NFR-06). | MUSS |
| FR-05 | Kostenlose Testphase: Nach der Registrierung startet eine 14-tägige Testphase der Basis-Version. Auf «Heute» erscheint ein Banner «Testphase: noch 14 Tage · Abo wählen», das zur Abo-Seite (FR-52) führt. Für die Demo-Benutzerin (bereits Pro-Abonnentin) erscheint das Banner nicht. | SOLL |

### 4.2 Heute (Tagesübersicht)

| ID | Anforderung | Prio |
|---|---|---|
| FR-10 | Kopfzeile mit Begrüssung («Guten Tag, Laura»), Datum (Format «Mi, 15. April 2026»), Standort («Zürich») und Avatar mit Initialen (führt zum Profil). | MUSS |
| FR-11 | **Wochenleiste:** die letzten 7 Tage bis `DEMO_TODAY`, der gewählte Tag hervorgehoben. Ein roter Punkt unter dem Datum markiert Tage mit mindestens einem kritischen Wert. Ein Tipp auf einen Tag zeigt die Kacheln für diesen Tag. | MUSS |
| FR-12 | **Sechs Kacheln** im 2-Spalten-Raster, alle gleich gross. Jede Kachel zeigt Symbol, Titel, einen Hauptwert, eine Zusatzzeile und einen Pfeil (›) als Hinweis, dass sie antippbar ist: | MUSS |
| | · **Husten** (Pro): Anzahl Ereignisse letzte Nacht, Veränderung ggü. 7-Nächte-Ø (z. B. «22 × · ▲ 47 %») | |
| | · **Pollen:** stärkste Pollenart und Stufe, Wert in Pollen/m³ («Birke stark · 280 /m³») | |
| | · **Wetter:** Temperatur max/min, Luftfeuchtigkeit («21° / 10° · 45 %») | |
| | · **Symptome:** höchste Borg-Stärke des Tages und Namen der Symptome («4 / 10 · Husten, Engegefühl»), leer: «Keine erfasst» | |
| | · **Medikamente:** Summe Hübe/Dosen und Aufteilung («3 Hübe · Symbicort 2 · Ventolin 1») | |
| | · **Aktivität:** Summe Minuten und letzte Aktivität («25 min · Gehen · 12:20») | |
| FR-13 | **Kritisch-Markierung:** Kacheln mit einem Wert über einer Schwelle aus Kap. 6.3 erhalten einen roten Rahmen und den Text «● kritisch». Rot wird ausschliesslich dafür verwendet. Die Markierung ist neutral formuliert und enthält keine Therapieempfehlung. | MUSS |
| FR-14 | Ein Tipp auf eine Kachel öffnet ihre Detailansicht (Kap. 4.7). Der Link «Alle Einträge» öffnet das Tagesprotokoll (FR-77). | MUSS |
| FR-15 | Unter den Kacheln ein Hauptbutton «+ Eintrag erfassen», der die Auswahl Symptom / Medikament / Aktivität öffnet (Kap. 4.3). | MUSS |
| FR-16 | Darunter ein einzeiliger Disclaimer (Kap. 6.8, Kurzfassung). | SOLL |
| FR-17 | In der Basis-Version zeigt die Husten-Kachel ein Schloss, den Text «Mit Pro» und keinen Wert. Ein Tipp führt zur Abo-Seite (FR-52). | MUSS |
| FR-18 | Zeigt die Wochenleiste einen vergangenen Tag, wird «Heute» in der Kopfzeile durch das gewählte Datum ersetzt und ein Link «Zurück zu heute» eingeblendet. | SOLL |

### 4.3 Erfassen

Einstieg über «+ Eintrag erfassen» (FR-15) als Bottom-Sheet mit drei grossen Kacheln: **Symptom**, **Medikament**, **Aktivität**. Aus einer Detailansicht heraus öffnet sich direkt das passende Formular. Für jedes Formular gilt: Datum/Uhrzeit sind mit «jetzt» vorbelegt und änderbar. «Speichern» zeigt eine Bestätigung (Toast «Gespeichert») und kehrt zu «Heute» zurück, wo der neue Eintrag sofort sichtbar ist.

| ID | Anforderung | Prio |
|---|---|---|
| FR-20 | **Symptom erfassen:** Mehrfachauswahl aus Husten, Atemnot, Engegefühl in der Brust, Pfeifendes Atemgeräusch. | MUSS |
| FR-21 | Pro gewähltem Symptom optional die Stärke auf der Borg-Skala 0–10 (Slider mit Beschriftung 0 = «keine», 5 = «stark», 10 = «maximal»). | MUSS |
| FR-22 | Freitext-Notiz (optional, max. 200 Zeichen). | SOLL |
| FR-23 | **Medikament erfassen:** Auswahl aus den hinterlegten Medikamenten des Profils (Kap. 6.2) als Chips. Anzahl Hübe/Dosen mit Stepper (– 1 +). Ein Schnellbutton «Wie letztes Mal» übernimmt den letzten Eintrag dieses Medikaments. Für das schnelle Erfassen ohne Formular gibt es zusätzlich die Stepper in der Detailansicht Medikamente (FR-72). | MUSS |
| FR-24 | Neues Medikament hinzufügen (Name, Typ «Dauer-» oder «Bedarfsmedikament», Einheit). Die App gibt keine Dosierung vor. | KANN |
| FR-25 | **Aktivität erfassen:** Art (Gehen, Joggen, Velo, Schwimmen, Fitness, Wandern, Andere), Startzeit, Dauer in Minuten (Stepper in 5er-Schritten oder Schnellwahl 15/30/45/60), optional Intensität (leicht/mittel/intensiv). | MUSS |
| FR-26 | Validierung: Pflichtfelder (mind. 1 Symptom bzw. 1 Medikament bzw. Art + Dauer). Liegt der Zeitpunkt in der Zukunft, erscheint ein Fehler. Der Speichern-Button bleibt deaktiviert, bis das Formular gültig ist. | MUSS |
| FR-27 | Offline-Hinweis simulieren: Eine Statuszeile «Offline gespeichert · wird synchronisiert» erscheint 2 s lang und wechselt dann zu «Synchronisiert ✓». Damit wird das Offline-Konzept (Kap. 3.1) illustriert. | KANN |

### 4.4 Verlauf und Auswertung

Der Bildschirm passt bei der Wochenansicht ohne Scrollen auf das Handy: Zeitraum-Umschalter, Diagrammkarte, Merkmal-Chips, drei Kennzahlen, Beobachtung.

| ID | Anforderung | Prio |
|---|---|---|
| FR-30 | Umschalter (Segmented Control) **Jahr / Monat / Woche** (in dieser Reihenfolge). Standard: Woche. Darunter der gewählte Zeitraum («9.–15. April 2026») mit Pfeilen ‹ ›. Nach `DEMO_TODAY` ist der Pfeil › deaktiviert. | MUSS |
| FR-31 | **Ein Liniendiagramm** (Chart.js `type: "line"`) für alle Merkmale. Jedes Merkmal wird auf seine eigene Skala normiert (0 = Minimum, 1 = Maximum im Zeitraum), deshalb zeigt das Diagramm keine Y-Achsenwerte. Die echten Werte stehen im Tooltip und in der Tagesvorschau (FR-35). | MUSS |
| FR-32 | **Merkmale ein-/ausblenden** über Chips unter dem Diagramm: Husten (Pro), Pollen, Symptome, Luftfeuchtigkeit, Temperatur, Ventolin, Aktivität. Standardmässig aktiv: Husten und Pollen. Höchstens 3 Merkmale gleichzeitig. Beim 4. wird das zuerst aktivierte automatisch ausgeblendet und ein kurzer Hinweis eingeblendet. | MUSS |
| FR-33 | **Datenbasis je Zeitraum:** Woche = 7 Tageswerte. Monat = 31 Tageswerte. Jahr = 52 Wochendurchschnitte, mit dem Hinweis «Ein Punkt entspricht einem Wochendurchschnitt» unter dem Diagramm. | MUSS |
| FR-34 | In der Basis-Version ist der Chip «Husten» mit Schloss dargestellt. Ein Tipp darauf führt zur Abo-Seite. | MUSS |
| FR-35 | **Tagesvorschau:** Ein Tipp auf einen Punkt im Diagramm hebt den Tag mit einem hellen Band hervor. Unter dem Diagramm erscheint eine Zeile mit Datum und den Werten der aktiven Merkmale («Di, 14. April · Husten 24 · Birke 320 · Borg 6 ›»). Ein Tipp auf diese Zeile öffnet die Tagesdetailansicht (FR-76). Standardmässig ist der Tag mit dem höchsten Hustenwert gewählt. In der Jahresansicht zeigt die Zeile die Woche, ein Tipp öffnet die Wochenansicht dieser Woche. | MUSS |
| FR-36 | **Drei Kennzahlen** für den Zeitraum mit Veränderung zur Vorperiode (▲/▼): «Ø Husten/Nacht» (Pro, in Basis: «Ø Symptomstärke»), «Symptomtage», «Hübe Ventolin». | SOLL |
| FR-37 | **Beobachtung** (beschreibend, nicht medizinisch), in JS aus den Daten des Zeitraums berechnet, z. B. «An 4 von 6 Tagen mit starker Birkenpollenbelastung hast du nachts mehr als 15-mal gehustet.» Darunter immer: «Beschreibende Auswertung, ersetzt keine ärztliche Beurteilung.» | SOLL |
| FR-38 | Bildschirm «Bericht für Arzttermin»: eine druckfreundliche Zusammenfassung des Monats. Beschriftet als «Geplante Funktion», Ausgabe über `window.print()`. Veranschaulicht die Weiterentwicklung aus Kap. 2.4. | KANN |
| FR-39 | Gemeinsame Chart.js-Grundeinstellungen in `js/charts.js`: `responsive: true`, `maintainAspectRatio: false` (Diagrammhöhe 170 px), Farben und Linienarten aus Kap. 5, keine Chart.js-Legende (die Chips übernehmen das), deutsche Datumsformate («Mo», «13.», «Apr»), Animation ≤ 400 ms. Beim Wechsel des Zeitraums, beim Ein-/Ausblenden und nach neuen Einträgen werden die Diagramme mit `chart.update()` aktualisiert, ohne sie neu anzulegen. | MUSS |

### 4.5 Profil, Abo und Demo-Steuerung

| ID | Anforderung | Prio |
|---|---|---|
| FR-50 | Profilkopf: Name, E-Mail, Standort, aktuelles Abo als Badge («Basis» grau / «Pro» akzentfarbig). | MUSS |
| FR-51 | Liste «Meine Medikamente» (aus Kap. 6.2) mit Typ. | SOLL |
| FR-52 | **Abo-Seite:** Vergleichstabelle Basis vs. Pro mit Funktionen und Preisen aus Kap. 6.5. Umschalter monatlich/jährlich mit Ersparnis-Badge («CHF 11.80 sparen»). Der Button «Pro abonnieren» schaltet nach einer simulierten Bestätigung (Dialog «Kauf über App Store – Demo») auf Pro um. | MUSS |
| FR-53 | **Demo-Schalter Basis ⇄ Pro:** auch direkt im Profil als Toggle, damit man während der Präsentation ohne Kaufdialog wechseln kann. Alle Pro-Elemente (FR-17, FR-34, FR-36, Kap. 4.6, FR-74) reagieren sofort. | MUSS |
| FR-54 | **Einstellungen Nachtaufnahme** (nur Pro): Toggle «Automatisch starten» mit Uhrzeit (Standard 23:00) und Toggle «Nur während des Ladens aufnehmen». Die Einstellungen werden nur gespeichert, sie lösen keine echte Aufnahme aus. | KANN |
| FR-55 | Seite «Datenschutz & Hinweise»: Kurztexte zu Datenminimierung, Verschlüsselung, keine Weitergabe zu Werbezwecken, Konto löschen. Dazu die medizinische Abgrenzung aus Kap. 3.4. | SOLL |
| FR-56 | «Konto löschen» zeigt einen Bestätigungsdialog und setzt danach die Demo zurück (wie NFR-07), mit Rückkehr zum Startbildschirm. | KANN |
| FR-57 | «Abmelden» führt zum Startbildschirm. Die Daten bleiben erhalten. | MUSS |
| FR-58 | «Demo zurücksetzen» (siehe NFR-07). Der Button ist dezent am Ende der Profilseite platziert. | MUSS |

### 4.6 Nächtliche Hustenaufnahme (nur Pro)

Die Aufnahme wird so dargestellt, als gäbe es die Funktion bereits. Technisch ist sie vollständig simuliert: Das Mikrofon wird nicht angesprochen, es werden keine Audiodaten erzeugt oder gespeichert.

| ID | Anforderung | Prio |
|---|---|---|
| FR-60 | **Start:** Der Button «Nachtaufnahme starten» in der Detailansicht Husten (FR-74) öffnet ein Bottom-Sheet mit Hinweisen: «Lege dein Handy in der Nähe des Kopfkissens hin (ca. 1 m)», «Schliesse das Ladekabel an», «Die Analyse läuft auf deinem Gerät. Audiodaten verlassen es nicht.» Darunter die Buttons «Aufnahme starten» und «Abbrechen». | MUSS |
| FR-61 | **Mikrofon-Berechtigung (simuliert):** Beim allerersten Start erscheint ein nachgebauter Dialog «AsthmaCare möchte auf das Mikrofon zugreifen» mit «Erlauben» / «Nicht erlauben». Bei «Nicht erlauben» erscheint ein Hinweis, dass die Hustenerkennung ohne Mikrofon nicht möglich ist. Die Entscheidung wird gemerkt und mit «Demo zurücksetzen» zurückgesetzt. Der Dialog ist im Stil der App gestaltet und als Teil der App erkennbar, nicht als echter System-Dialog. | SOLL |
| FR-62 | **Aufnahme-Bildschirm** (Vollbild, dunkles Design, `#0B1220` Hintergrund, gedimmte Schrift): Mondsymbol, Status «Aufnahme läuft», laufende Uhr der Dauer (hh:mm:ss), Startzeit, Zähler «Erkannte Hustenereignisse: n», animierte Pegelanzeige (rein dekorativ, z. B. pulsierende Balken). Die Tab-Leiste ist ausgeblendet. | MUSS |
| FR-63 | **Ereignisse simulieren:** Ein Button «Husten simulieren» erhöht den Zähler um 1 und zeigt kurz eine Markierung («Husten erkannt · 01:23»). So kann die vortragende Person live husten und dabei tippen. Zusätzlich erhöht ein Zufallstimer den Zähler etwa alle 20–40 Sekunden um 1. | SOLL |
| FR-64 | **Beenden:** «Aufnahme beenden» (mit kurzem Halten oder einer Bestätigung, um versehentliches Beenden zu verhindern) führt zum Ergebnis-Bildschirm. Er zeigt Dauer, Anzahl Hustenereignisse, die Ereignisse als Zeitleiste und den Hinweis «Die Hustenerkennung dokumentiert Ereignisse und bewertet sie nicht medizinisch.» | MUSS |
| FR-65 | **«Nacht vorspulen» (Demo):** Auf dem Aufnahme-Bildschirm springt ein dezenter Button «⏩ Nacht vorspulen» direkt zum Ergebnis einer ganzen Nacht mit den Beispieldaten aus Kap. 6.4.3. So lässt sich in der Präsentation ein realistisches Ergebnis zeigen, ohne eine Nacht lang aufzunehmen. | MUSS |
| FR-66 | **Speichern:** Das Ergebnis wird als Aufnahme gespeichert (NFR-06) und erscheint in der Liste «Bisherige Aufnahmen» (Datum, Dauer, Anzahl), erreichbar über die Detailansicht Husten (FR-74). Eine vorgespulte Nacht gilt als Nacht 15./16.04. und wird im Wochenverlauf (FR-34) als heller markierter Vorschau-Balken «16.04. (Demo)» angezeigt. `DEMO_TODAY` ändert sich dadurch nicht. | SOLL |
| FR-67 | **Laufende Aufnahme:** Verlässt man den Aufnahme-Bildschirm (z. B. Zurück-Geste), läuft die simulierte Aufnahme weiter. Oben in der App erscheint ein Banner «Nachtaufnahme läuft · 00:12:34», ein Tipp darauf öffnet den Aufnahme-Bildschirm wieder. Wird während einer Aufnahme auf Basis umgeschaltet, endet sie ohne Ergebnis. | KANN |
| FR-68 | Optional, wenn unterstützt: Während der Aufnahme bleibt der Bildschirm an (Wake Lock API, Fehler werden ignoriert). | KANN |

### 4.7 Detailansichten

Jeder Punkt aus dem Überblick hat eine eigene Detailansicht. Aufbau immer gleich, von oben nach unten: Zurück-Button, Titel mit Datum, **Hauptwert** gross, **Diagramm des Tages**, **Verlauf der letzten 7 Tage** (der gewählte Tag in Petrol, die anderen grau) mit Link «Im Verlauf ansehen», **Aktion** (Button), kurzer Hinweistext. Die Detailansicht zeigt immer den Tag, der auf «Heute» in der Wochenleiste gewählt ist.

| ID | Detailansicht | Inhalt | Prio |
|---|---|---|---|
| FR-70 | **Pollen** (`#/detail/pollen`) | Alle Pollenarten des Tages mit Wert und Stufe (Tabelle Kap. 6.4.4), stärkste Art hervorgehoben. Balken der stärksten Art der letzten 7 Tage. Schwellen als kleine Legende. Quelle MeteoSchweiz. | MUSS |
| FR-71 | **Wetter** (`#/detail/wetter`) | Temperatur min/max und Luftfeuchtigkeit gross. Kritische Werte (Kap. 6.3) markiert. Verlauf Temperatur und Luftfeuchtigkeit der letzten 7 Tage. Quelle MeteoSchweiz. | MUSS |
| FR-72 | **Medikamente** (`#/detail/medikamente`) | Liste aller Medikamente mit Typ und **Stepper (− Anzahl +)** für schnelles Erfassen: + erzeugt einen Eintrag mit aktueller Uhrzeit, − entfernt den letzten Eintrag dieses Medikaments von heute. Darunter «Heute erfasst» (Uhrzeit, Medikament, Menge), Balken Ventolin der letzten 7 Tage und Button «Medikament hinzufügen» (FR-24). | MUSS |
| FR-73 | **Symptome** (`#/detail/symptome`) | Alle Symptomeinträge des Tages mit Uhrzeit, Symptom, Borg-Stärke und Notiz. Höchste Stärke der letzten 7 Tage als Balken. Button «Symptom erfassen» (FR-20). | MUSS |
| FR-74 | **Husten** (`#/detail/husten`, auch Tab «Nacht», nur Pro) | Anzahl Ereignisse gross, Aufnahmezeitraum, Vergleich zum 7-Nächte-Ø, ggf. «● kritisch». Balken pro Stunde (Kap. 6.4.2), Balken der letzten 7 Nächte, Liste «Bisherige Aufnahmen» (FR-66), Button «Nachtaufnahme starten» (Kap. 4.6), Hinweis zu Resmonics und Datenschutz. In Basis: gesperrter Zustand mit Pro-Teaser (Kap. 6.8) und Link zur Abo-Seite. | MUSS |
| FR-75 | **Aktivität** (`#/detail/aktivitaet`) | Aktivitäten des Tages (Uhrzeit, Art, Dauer, Intensität), Minuten der letzten 7 Tage als Balken, Button «Aktivität erfassen» (FR-25). | MUSS |
| FR-76 | **Tagesdetails** (`#/tag/JJJJ-MM-TT`, aus dem Verlauf, FR-35) | Alle Werte eines Tages auf einen Blick: dieselben 6 Kacheln wie auf «Heute» für diesen Tag, darunter das Tagesprotokoll (FR-77). Zurück-Button «‹ Verlauf». | MUSS |
| FR-77 | **Tagesprotokoll** (`#/protokoll`) | Chronologische Liste aller Einträge des Tages (Uhrzeit, Symbol, Text). Ein Tipp auf einen Eintrag öffnet Bearbeiten/Löschen (mit Bestätigung). Leer: «Noch keine Einträge» + Button «Eintrag erfassen». | SOLL |
| FR-78 | Diagramme in Detailansichten sind einfache Chart.js-Balkendiagramme (`type: "bar"`) ohne Achsenbeschriftung links, mit Wert im Tooltip. | SOLL |

---

## 5. Gestaltung (Richtwerte)

**Farbkonzept: eine Markenfarbe plus Grautöne.** Unterschiede entstehen über Helligkeit, Linienart und Text, nicht über viele Farben. Rot steht ausschliesslich für «kritisch».

| Element | Vorgabe |
|---|---|
| Markenfarbe | Petrol `#0F766E`, dunkel `#115E59`, hell `#E3F0EE` (aktive Chips, Hervorhebungen, Pro-Tag) |
| Neutral | Hintergrund `#F4F6F5`, Karten `#FFFFFF`, Text `#1F2937`, sekundär `#6B7280`, Linien `#E5E9E8` |
| Kritisch | `#DC2626` (Rahmen, Punkt, Text «kritisch»), Hintergrund hell `#FDECEC`, sonst nirgends |
| Pollen-Stufen | Als Text («gering», «mässig», «stark»), keine eigenen Ampelfarben. Ab «stark» gilt die Kritisch-Markierung. |
| Diagramm-Linien | Petrol und Schiefergrau `#64748B`, unterschieden durch Linienart: Husten = Petrol durchgezogen · Pollen = Grau durchgezogen · Symptome = Petrol gestrichelt · Luftfeuchtigkeit = Grau gestrichelt · Ventolin = Petrol gepunktet · Temperatur = Grau gepunktet · Aktivität = Hellgrau `#B6C2C0` durchgezogen. Die Chips zeigen dieselbe Linienart als Mini-Legende. |
| Balkendiagramme (Detail) | Gewählter Tag Petrol, übrige Tage Grau `#C9D4D2` |
| Symbole | Einheitliche Linien-Icons (Inline-SVG, 2 px Strich, Petrol), keine Emoji, keine Icon-Bibliotheken |
| Schrift | Systemschrift (`-apple-system, Roboto, "Segoe UI", sans-serif`), Hauptwerte fett 28 px, Text 13–16 px |
| Komponenten | Karten mit 16 px Radius und weichem Schatten, Tab-Leiste unten fix, Bottom-Sheets für Formulare |
| Nachtaufnahme | Einzige Ausnahme vom hellen Design: dunkler Hintergrund `#0B1220` (Kap. 4.6) |

Farbe ist nie das einzige Merkmal: Kritische Werte tragen zusätzlich den Text «kritisch», Diagrammlinien unterscheiden sich zusätzlich durch die Linienart.

---

## 6. Beispieldaten

Alle Daten liegen in `js/data.js` als JavaScript-Objekte. **Demo-Datum («heute»): Mittwoch, 15. April 2026.** Im April erreichen die Birkenpollen ihren Höhepunkt, so dass der Zusammenhang zwischen Pollen und Beschwerden gut sichtbar wird.

Das Demo-Datum wird als Konstante `DEMO_TODAY = "2026-04-15"` gesetzt. Die App verwendet nie die echte Systemzeit für «heute», ausser für die Vorbelegung der Uhrzeit beim Erfassen.

### 6.1 Benutzerin

```js
const user = {
  firstName: "Laura",
  lastName: "Meier",
  email: "laura.meier@example.ch",
  password: "demo1234",          // nur für Vorbelegung, keine Prüfung
  location: { plz: "8004", city: "Zürich", station: "Zürich / Fluntern" },
  memberSince: "2025-04-20",     // damit der Jahresverlauf (Kap. 6.6) vollständig ist
  plan: "pro",                   // "basis" | "pro"
  billing: "yearly",             // "monthly" | "yearly"
  micPermission: null,           // null = noch nicht gefragt | "granted" | "denied" (FR-61)
  nightRecording: { autoStart: false, autoStartTime: "23:00", onlyWhileCharging: true } // FR-54
};
```

### 6.2 Medikamente

Fiktive Einträge einer Beispielperson zur Dokumentation. Das sind keine Empfehlungen.

| id | Name | Typ | Einheit | Übliche Einnahme laut Profil |
|---|---|---|---|---|
| `med1` | Symbicort 200/6 | Dauermedikament | Hub | morgens und abends je 2 Hübe |
| `med2` | Ventolin 100 µg | Bedarfsmedikament | Hub | bei Bedarf |
| `med3` | Cetirizin 10 mg | Antiallergikum | Tablette | während der Pollensaison 1× abends |

### 6.3 Schwellen für «kritisch» (Demo-Annahmen)

Die Werte sind vereinfachte Annahmen für den Mockup und keine medizinisch validierten Grenzwerte. Im Code als Konstanten definieren.

| Grösse | gering | mässig | stark | sehr stark | «kritisch» ab |
|---|---|---|---|---|---|
| Birkenpollen (Pollen/m³) | < 10 | 10–69 | 70–299 | ≥ 300 | stark |
| Haselpollen (Pollen/m³) | < 10 | 10–69 | 70–299 | ≥ 300 | stark |
| Eschenpollen (Pollen/m³) | < 10 | 10–69 | 70–299 | ≥ 300 | stark |
| Gräserpollen (Pollen/m³) | < 10 | 10–49 | 50–149 | ≥ 150 | stark |
| Luftfeuchtigkeit | – | – | – | – | < 30 % |
| Temperatur (Tagesminimum) | – | – | – | – | < –5 °C |
| Nächtlicher Husten (Ereignisse/Nacht) | – | – | – | – | ≥ 20 oder ≥ 50 % über 7-Tage-Ø |

### 6.4 Tagesdaten 2.–15. April 2026 (detailliert)

Die Werte dieser 14 Tage werden im Code eins zu eins übernommen. Pollenwerte in Pollen/m³ (Tagesmittel), Temperatur in °C, Luftfeuchtigkeit in % (Tagesmittel).

| Datum | Birke | Esche | Gräser | T min/max | Feuchte | Husten Nacht (Pro) | Symptome (Borg) | Medikamente | Aktivität |
|---|---|---|---|---|---|---|---|---|---|
| Do 02.04. | 18 | 12 | 0 | 4 / 13 | 68 | 4 | – | Symbicort 2+2 | Gehen 30 min, 12:15 |
| Fr 03.04. | 25 | 15 | 0 | 5 / 15 | 62 | 5 | – | Symbicort 2+2 | – |
| Sa 04.04. | 41 | 20 | 1 | 6 / 17 | 55 | 6 | Husten 2 | Symbicort 2+2 | Velo 60 min, 10:00 |
| So 05.04. | 12 | 8 | 0 | 7 / 12 | 85 (Regen) | 3 | – | Symbicort 2+2 | – |
| Mo 06.04. | 64 | 28 | 1 | 5 / 16 | 58 | 7 | Husten 3 | Symbicort 2+2 | Gehen 20 min, 17:40 |
| Di 07.04. | 110 | 35 | 2 | 6 / 18 | 50 | 12 | Husten 4, Engegefühl 3 | Symbicort 2+2, Ventolin 1 | – |
| Mi 08.04. | 185 | 42 | 2 | 7 / 19 | 46 | 16 | Husten 5, Atemnot 4 | Symbicort 2+2, Ventolin 2, Cetirizin 1 | – |
| Do 09.04. | 240 | 51 | 3 | 8 / 20 | 44 | 19 | Husten 6, Atemnot 5, Engegefühl 4 | Symbicort 2+2, Ventolin 3, Cetirizin 1 | – |
| Fr 10.04. | 95 | 30 | 2 | 9 / 14 | 78 (Regen) | 10 | Husten 3 | Symbicort 2+2, Ventolin 1, Cetirizin 1 | Fitness 45 min, 18:30 |
| Sa 11.04. | 30 | 14 | 1 | 6 / 11 | 88 (Regen) | 6 | Husten 2 | Symbicort 2+2, Cetirizin 1 | – |
| So 12.04. | 150 | 38 | 3 | 7 / 19 | 52 | 13 | Husten 4, Atemnot 3 | Symbicort 2+2, Ventolin 1, Cetirizin 1 | Wandern 120 min, 09:30 |
| Mo 13.04. | 210 | 44 | 4 | 8 / 21 | 47 | 17 | Husten 5, Atemnot 6 (nach Joggen) | Symbicort 2+2, Ventolin 3, Cetirizin 1 | Joggen 35 min, 07:00 |
| Di 14.04. | 320 | 55 | 5 | 9 / 22 | 42 | 24 | Husten 6, Atemnot 5, Engegefühl 5 | Symbicort 2+2, Ventolin 3, Cetirizin 1 | – |
| **Mi 15.04. (heute)** | **280** | **48** | **5** | **10 / 21** | **45** | **22** | siehe 6.4.1 | siehe 6.4.1 | siehe 6.4.1 |

Lesart von «Symbicort 2+2»: 2 Hübe morgens (07:30) und 2 Hübe abends (21:30). Ventolin-Einträge auf die Tageszeit verteilen, an der die stärksten Symptome erfasst wurden (Nachmittag/Abend). Symptome werden als ein Eintrag pro Tag um 18:00 erfasst. Ausnahme ist der 13.04.: Atemnot um 07:45, direkt nach dem Joggen.

#### 6.4.1 Einträge «heute» (15.04.2026)

Bis zur Präsentation sind folgende Einträge vorhanden. Weitere werden live dazu erfasst.

```js
const todayEntries = [
  { time: "07:30", type: "medication", medId: "med1", amount: 2 },
  { time: "08:10", type: "symptom", symptoms: [
      { name: "Husten", borg: 4 },
      { name: "Engegefühl in der Brust", borg: 3 } ],
    note: "Schlecht geschlafen, viel gehustet" },
  { time: "12:20", type: "activity", kind: "Gehen", durationMin: 25, intensity: "leicht" },
  { time: "12:50", type: "medication", medId: "med2", amount: 1 }
];
```

**Vorschlag für die Live-Demo:** Ein Symptom «Atemnot, Borg 5» und eine Aktivität «Velo, 30 min» erfassen. Beides erscheint danach sofort auf «Heute» und im Wochenverlauf.

#### 6.4.2 Nächtlicher Husten, Nacht 14./15.04. (Pro)

```js
const coughLastNight = {
  date: "2026-04-15",
  sleepStart: "23:10", sleepEnd: "06:45",
  total: 22,
  avg7d: 15.0,                       // Durchschnitt der Nächte 08.–14.04. (105 / 7)
  perHour: [                         // Ereignisse pro Stunde
    { hour: "23", count: 1 }, { hour: "00", count: 2 }, { hour: "01", count: 3 },
    { hour: "02", count: 5 }, { hour: "03", count: 6 }, { hour: "04", count: 3 },
    { hour: "05", count: 1 }, { hour: "06", count: 1 }
  ]
};
```

Die Stundenwerte der anderen Nächte werden in `data.js` ähnlich verteilt (Spitze zwischen 02 und 04 Uhr, Summe = Wert aus Tabelle 6.4).

#### 6.4.3 Ergebnis «Nacht vorspulen», Nacht 15./16.04. (FR-65)

```js
const fastForwardNight = {
  date: "2026-04-16",
  label: "16.04. (Demo)",
  recordingStart: "23:05", recordingEnd: "06:50",   // Dauer 07:45:00
  total: 18,
  perHour: [
    { hour: "23", count: 1 }, { hour: "00", count: 1 }, { hour: "01", count: 2 },
    { hour: "02", count: 4 }, { hour: "03", count: 5 }, { hour: "04", count: 3 },
    { hour: "05", count: 1 }, { hour: "06", count: 1 }
  ],
  events: [   // Zeitpunkte für die Zeitleiste im Ergebnis-Bildschirm (FR-64)
    "23:41", "00:37", "01:12", "01:58", "02:09", "02:26", "02:44", "02:51",
    "03:03", "03:15", "03:22", "03:40", "03:57", "04:11", "04:30", "04:48",
    "05:36", "06:22"
  ]
};
```

Wird die Aufnahme ohne Vorspulen beendet, besteht das Ergebnis aus der tatsächlichen Dauer und den live gezählten Ereignissen (FR-63). Liegt der Wert unter 1, zeigt der Ergebnis-Bildschirm «Keine Hustenereignisse erkannt».

#### 6.4.4 Pollen-Detail «heute» (FR-13)

| Pollenart | Pollen/m³ | Stufe |
|---|---|---|
| Hasel | 3 | gering |
| Erle | 6 | gering |
| Birke | 280 | stark ⚠️ kritisch |
| Esche | 48 | mässig |
| Gräser | 5 | gering |

### 6.5 Abo und Preise

| Angebot | Preis | Funktionen |
|---|---|---|
| Testphase | kostenlos (14 Tage), danach Basis oder Pro wählen | wie Basis |
| Basis monatlich | CHF 2.90 | Symptome, Medikamente, Aktivitäten, Umweltdaten, Tagesübersicht, Verlauf Woche/Monat/Jahr |
| Basis jährlich | CHF 29.00 (spart CHF 5.80) | wie Basis monatlich |
| Pro monatlich | CHF 5.90 | alles aus Basis + automatische nächtliche Hustenerkennung + Husten im Verlauf |
| Pro jährlich | CHF 59.00 (spart CHF 11.80) | wie Pro monatlich |

### 6.6 Monats- und Jahresdaten (für Verlauf «Monat» und «Jahr»)

**Monat (16.03.–15.04.2026):** Die 14 detaillierten Tage aus 6.4 werden ergänzt durch die Tage 16.03.–01.04. Diese erzeugt `data.js` mit einem festen Seed (gleiche Werte bei jedem Laden) nach folgenden Regeln:
- Birke steigt linear von 0 auf ca. 20 Pollen/m³, Hasel sinkt von ca. 40 auf 5, Gräser bleiben 0
- Temperatur min 0–5 °C, max 8–14 °C, Feuchte 55–85 %
- Symptome nur an 3 zufälligen Tagen (Husten, Borg 1–2), Ventolin an 1 Tag (1 Hub)
- Husten pro Nacht 2–6
- Aktivität an 40 % der Tage (Gehen 20–40 min oder Velo 45–60 min)

**Jahr (Mai 2025 – April 2026), Monatswerte:**

| Monat | Ø stärkste Pollen (Pollen/m³) | Haupt-Pollenart | Tage mit Symptomen | Ø Borg (an Symptomtagen) | Hübe Ventolin | Aktive Minuten | Ø Husten/Nacht (Pro) |
|---|---|---|---|---|---|---|---|
| Mai 25 | 95 | Gräser | 14 | 4.1 | 18 | 1'250 | 13 |
| Jun 25 | 120 | Gräser | 17 | 4.6 | 24 | 1'400 | 15 |
| Jul 25 | 40 | Gräser | 7 | 2.9 | 6 | 1'550 | 8 |
| Aug 25 | 15 | Gräser | 3 | 2.0 | 2 | 1'300 | 5 |
| Sep 25 | 5 | – | 2 | 1.5 | 1 | 1'100 | 4 |
| Okt 25 | 2 | – | 4 | 2.5 | 3 | 900 | 6 |
| Nov 25 | 0 | – | 6 | 3.0 | 5 | 700 | 8 |
| Dez 25 | 0 | – | 8 | 3.4 | 7 | 600 | 9 |
| Jan 26 | 1 | – | 7 | 3.2 | 6 | 650 | 9 |
| Feb 26 | 35 | Hasel | 6 | 2.8 | 4 | 750 | 7 |
| Mär 26 | 30 | Hasel/Erle | 5 | 2.2 | 3 | 900 | 5 |
| Apr 26 (bis 15.) | 150 | Birke | 10 | 4.4 | 17 | 520 | 13 |

Zu sehen sind zwei Spitzen, Gräser im Frühsommer und Birke im April, sowie eine leichte Zunahme im Winter (Kälte, Infekte). Daran lässt sich in der Präsentation erklären, warum die Langzeitbeobachtung wertvoll ist.

### 6.7 Bisherige Aufnahmen (FR-66)

Die Liste «Bisherige Aufnahmen» wird aus den Hustenwerten in Tabelle 6.4 befüllt (eine Aufnahme pro Nacht, Aufnahmezeit ca. 23:00–06:45). Live erstellte oder vorgespulte Aufnahmen kommen oben dazu.

### 6.8 Texte und Hinweise (fix)

- Disclaimer (Profil, Verlauf, Registrierung): «AsthmaCare unterstützt die Selbstbeobachtung. Die App stellt keine Diagnosen und gibt keine Therapie- oder Dosierungsempfehlungen. Bei Beschwerden wende dich an deine Ärztin oder deinen Arzt.»
- Pro-Teaser: «Wie oft hustest du nachts? AsthmaCare Pro erkennt nächtliche Hustenereignisse automatisch – direkt auf deinem Handy, ohne dass Audiodaten das Gerät verlassen.»
- Quellenhinweis Umwelt: «Wetter- und Pollendaten: MeteoSchweiz, opendata.swiss (im Mockup: Beispieldaten)»
- Quellenhinweis Husten: «Hustenerkennung: ResGuard Med, Resmonics AG (im Mockup: simuliert)»

---

## 7. Abnahmekriterien (Demo-Durchlauf)

Der Mockup gilt als fertig, wenn sich folgender Ablauf auf einem iPhone (Safari) und einem Android-Gerät (Chrome) ohne Fehler zeigen lässt:

1. Startbildschirm → «Anmelden» → mit vorausgefüllten Daten anmelden → «Heute» erscheint.
2. Auf «Heute» sind ohne Scrollen alle 6 Kacheln sichtbar, Husten (22, kritisch) und Pollen (Birke stark, kritisch) rot markiert. Ein Tipp auf jede Kachel öffnet die passende Detailansicht, «‹ Heute» führt zurück.
3. «Eintrag erfassen» → Symptom «Atemnot, Borg 5» → Toast → die Kachel Symptome zeigt «5 / 10».
4. Detailansicht Medikamente → Ventolin + → Kachel Medikamente zeigt «4 Hübe». Aktivität «Velo, 30 min» erfassen → Kachel Aktivität zeigt «55 min».
5. Verlauf «Woche» zeigt die Linien Husten und Pollen, die Spitze am 14.04. ist gewählt. Chip «Symptome» einblenden → dritte Linie erscheint. Antippen des 13.04. → Tagesvorschau → Tipp → Tagesdetails des 13.04.
6. Wechsel auf «Jahr» → beide Pollensaisons sind erkennbar.
7. Profil → Toggle auf Basis → Husten-Kachel, Chip «Husten» und Tab «Nacht» sind gesperrt → Tipp auf die gesperrte Kachel → Abo-Seite → «Pro abonnieren» → wieder Pro.
8. Tab «Nacht» → «Nachtaufnahme starten» → Hinweise → Mikrofon «Erlauben» → Aufnahme-Bildschirm läuft, «Husten simulieren» erhöht den Zähler → «Nacht vorspulen» → Ergebnis mit 18 Ereignissen und Zeitleiste → im Wochenverlauf erscheint der Vorschau-Balken «16.04. (Demo)».
9. «Demo zurücksetzen» → alle live erfassten Einträge und Aufnahmen sind weg, die Mikrofon-Abfrage erscheint wieder.

---

## 8. Entscheide (geklärt am 10.12.2026)

| # | Frage | Entscheid |
|---|---|---|
| F1 | Ist Basis kostenpflichtig oder gratis? | Beide Versionen kostenpflichtig: Basis (günstiger) und Pro (teurer, mit Hustenerkennung). Davor eine kostenlose Testphase (FR-05, Kap. 6.5). *Kap. 9.3 des Businessplans («Basisversion bleibt kostenlos») entsprechend anpassen.* |
| F2 | Demo-Datum fix oder echtes Datum? | Fix: 15.04.2026 (`DEMO_TODAY`) |
| F3 | ACT-Alternative ohne Resmonics im Mockup? | Nein, vorerst weggelassen. Stattdessen lässt sich die Nachtaufnahme starten, als gäbe es die Funktion bereits (Kap. 4.6) |
| F4 | Luftqualität anzeigen? | Nein, weggelassen |
| F5 | Diagramme selbst zeichnen oder Bibliothek? | Chart.js 4.x per CDN, Internet während der Präsentation vorausgesetzt (NFR-02, FR-39) |
| F6 | Feedback zum ersten HTML/CSS-Entwurf | Weniger Farben (Petrol + Grau, Rot nur für «kritisch»), mehr auf einen Blick: Hauptbildschirme ohne Scrollen, Details erst auf Antippen (Kap. 3, 4.2, 4.4, 4.7, 5) |
