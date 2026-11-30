# Foundation + Mobility Day: erster durchgängiger Ablauf

Lokal per HTTP starten (wie v8.2), dann `suite.html#mobility` öffnen. HTTPS oder Loopback ist für Web Crypto erforderlich. Der bestehende Einstieg `index.html` bleibt unverändert. Die Preview liest und schreibt keine v8.2-Benutzerdaten. Der Browser speichert hinzugefügte Aktivitäten und eingefrorene Tage ausschließlich unter `riski.suite.mobility.v1`. Nicht gespeicherte Formularfelder sind kein Bestandteil der Bewertung. Sprachwechsel baut die Ansicht neu auf. Kein Backend, kein Build.

## Ergebnisvertrag und bewusste Unterschiede

`mobility-day/2-preview.1` nutzt unveränderte numerische Koeffizienten aus der SHA-256-geprüften Registry v8.2. Der Datenstand ist ein Forschungsstand, keine Freigabe. Die vier Endpunkte werden getrennt bewertet. Bei vollständiger Abdeckung gibt es `totalValue`, bei Teilabdeckung ausschließlich `coveredValue`, bei fehlender Abdeckung keine Zahl. Jeder Ausschluss verweist auf Aktivitäts-ID und Ursache. Leere Listen und invalide Eingaben sind keine Null. Nicht unterstützte Endpunkte bleiben auch bei Strecke null unbestimmt; O-001 wird nicht durch einen allgemeinen Null-Sonderfall entschieden. Motorrad bleibt wegen des ungelösten Einheitenkonflikts gesperrt. Exporte enthalten Eingaben, Berechnungsstand, Registry-Digest, Einzelergebnisse und Ausschlüsse. Ein Katalog- oder Ladefehler ist kein Tagesergebnis.

Die Komplementaggregation bleibt erhalten, außer wenn ein positiver Einzelbeitrag numerisch auf Tagesnull ausgelöscht würde. Nur dann nutzt die neue Modellversion die äquivalente `log1p`/`expm1`-Auswertung. Bei Pkw `n=1e-12` bleibt dadurch der Tageswert für Tod `2.0000000000000002e-21` statt `0`. Keine Neukalibrierung, kein neuer Sicherheitsgrenzwert. Der AP1-Snapshot wird nicht aktualisiert.

## Nachweis – 2026-11-30, PR #6

- **Bestanden:** `node --test tests/suite/*.test.mjs` (6/6). Statusprüfung für alle 23 Modi, Direktvergleich der unveränderten Pfade für 108 Pkw-Kombinationen und generische Modi. Kein UI-Nachweis.
- **Nur Syntax geprüft:** `python -m py_compile tests/suite/browser_acceptance.py`.
- **Blockiert vor Browserstart:** Der Playwright-Runner endete mit `ModuleNotFoundError: No module named 'playwright'`. Weder ein nutzbares Chromium/Firefox noch pip/npm waren verfügbar. Der reguläre `venv`-Versuch scheiterte an `ensurepip`, `plotly_get_chrome` am fehlenden Kaleido; Paket-/Browser-Hosts waren nicht per DNS auflösbar. Die vorhandene Edge-Installation ist für den Prozess nicht ausführbar. Kein Ausweichen auf privilegierte Identitäten oder entfernte Browserdienste.
- **Nicht abgenommen:** Alle acht Browserkriterien unten. Es gibt keinen Chromium-Versionsnachweis, Screenshot oder erfolgreichen Download dieses Laufs. Kein bestätigter Produktfehler aus diesem Versuch. Die bisherige Smoke-Seite prüft nur einen abgefangenen Blob, keinen Dateidownload; der zusätzliche Abnahmetest schließt diese Testlücke auf einem geeigneten Runner.

## Reproduzierbare Browserabnahme (kein GitHub-Workflow erforderlich)

Aus dem Checkout von `feature/suite-mobility-day`, auf einem autorisierten Rechner mit Python, pip und Chromium-Systembibliotheken, ohne Python-Optimierung (`-O`):

```sh
python3 -m venv .venv-browser
.venv-browser/bin/python -m pip install playwright==1.56.0
.venv-browser/bin/python -m playwright install chromium
.venv-browser/bin/python tests/suite/browser_acceptance.py
```

Der Test startet selbst einen HTTP-Server auf einem freien Loopback-Port mit Projektpräfix `/Riski/`, einen neuen Chromium-Kontext und ein temporäres Downloadverzeichnis. Keine fremden Browserprofile, kein Deployment, keine Anwendungsdaten an Dritte. Exitcode 0 und die abschließende `PASS Chromium ...`-Zeile sind erforderlich. Bei einem Fehler gilt der Lauf als nicht bestanden. Commit-SHA, Kommando, Exitcode und Versionszeile bzw. ersten Fehler im PR festhalten.

| Schritt | Abnahmekriterium (nicht als beobachtetes Ergebnis lesen) |
|---|---|
| 1 Einstieg | `/Riski/suite.html#mobility` antwortet erfolgreich; Überschrift und leerer Zustand erscheinen. |
| 2 Pkw | Leeres Feld wird nicht übernommen; bestätigte 0 km ergeben 0 µMort. Standard-Pkw mit 20 km zeigt 0,04 µMort. |
| 3 Fahrrad | 20 km ohne Rate nennen den Ausschlussgrund; Fahrrad allein hat keinen Todesgesamtwert. |
| 4 Teilwert | Gemischter Tag zeigt ausdrücklich nur den berechenbaren Anteil. Export enthält `coveredValue`, aber kein `totalValue`. |
| 5 Speichern | Ein gespeicherter Tag mit beiden Aktivitäten. |
| 6 Reload | Beide Aktivitäten, Teilwert und gespeicherter Tag bleiben erhalten. |
| 7 Sprache | DE → EN → DE; Dokumentensprache und sichtbare Ergebnisse wechseln. |
| 8 Export | Tatsächliche Datei `riski-mobility-day.json` für beide Sprachen empfangen und parsen. IDs, Ursachen, Rohwert für Tod, Verlauf und sichtbare Werte aller vier Endpunkte im jeweiligen Zahlenformat vergleichen. Keine Überschreibung der Download-API. |

## CI-403: Diagnose, keine Rechteänderung

Beobachtet: GitHub lehnte das Anlegen des Git-Trees mit `.github/workflows/suite-checks.yml` mit `403 Resource not accessible by personal access token` ab. Reguläre Code-/Dokumentations-Commits auf demselben Branch ohne Workflow waren erfolgreich. Das geschah **vor** einer Actions-Ausführung. GitHubs [REST-Diagnose](https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api#resource-not-accessible) ordnet die Meldung unzureichenden Token-Berechtigungen zu. Wahrscheinlich fehlt die wirksame Berechtigung zum Schreiben von Workflow-Dateien. Der Connector zeigt weder konkrete Token-Grants noch den Antwortheader `X-Accepted-GitHub-Permissions`; Tokenkonfiguration und mögliche Richtlinien sind daher nicht abschließend unterscheidbar. Ein Repository-Verantwortlicher kann die Berechtigung der vorhandenen Integration regulär prüfen. Weder erneuter Schreibversuch auf einen Workflow-Pfad noch Tokenwechsel oder Änderung einer Richtlinie.

Profile/Kalender/Heatmap verbleiben im klassischen Einstieg. Keine Migration oder Offline-Freigabe der Preview, kein Plant-Safety-Modul. Vor Ablösung der alten Hauptansicht: Browserabnahme und separate Heatmap-Integration.
