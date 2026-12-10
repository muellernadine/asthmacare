# AsthmaCare – Demo-Mockup

Klickbarer Mockup der App AsthmaCare (HTML, CSS, Vanilla-JS, Chart.js per CDN).
Anforderungen: [REQUIREMENTS.md](REQUIREMENTS.md) · Meilensteine: [MILESTONES.md](MILESTONES.md) · Entwürfe: [mock-ups/](mock-ups/)

## Lokal starten (NFR-09)

```sh
cd asthmacare
python3 -m http.server 8000 --bind 0.0.0.0
```

- Am Computer: <http://localhost:8000>
- Auf dem Handy (gleiches WLAN): `http://<IP-des-Computers>:8000`
  IP auf dem Mac herausfinden: `ipconfig getifaddr en0`

Die Seite nicht per `file://` öffnen, das ist auf iOS und Android unzuverlässig.

## Struktur (NFR-03)

| Datei | Inhalt |
|---|---|
| `index.html` | einzige HTML-Seite, App-Shell mit Tab-Leiste |
| `css/style.css` | Gestaltung (aus dem Mockup übernommen) |
| `js/data.js` | Beispieldaten und Berechnungen |
| `js/charts.js` | Chart.js-Konfiguration |
| `js/app.js` | Routing, Zustand, Bildschirme |
| `manifest.json`, `icons/` | «Zum Home-Bildschirm hinzufügen» |
