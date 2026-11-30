# RISKⁱ – Architektur

## Aktiver Einstieg in v8.2

[`index.html`](../index.html) lädt [`app.js`](../app.js); dieses lädt [`data/registry.json`](../data/registry.json). `pr()` wandelt Hazard in Wahrscheinlichkeit um, `calc()` berechnet Aktivitätsendpunkte, `total()` kombiniert je Endpunkt Gegenwahrscheinlichkeiten. Aktuell beziehen die Funktionen Daten und Aktivitäten aus dem Anwendungszustand. `update()` verbindet das Ergebnis mit dem DOM. Eingabe, Navigation, lokale Speicherung und Export befinden sich ebenfalls in `app.js`. Die historischen `pkw-model-v34.js` und `pkw-model-v37.js` sind nicht Teil dieses Einstiegs und kein Ersatz für die AP1-Referenz.

## Zielstruktur (Vorschlag, noch nicht implementiert)

| Bereich | Verantwortung | Grenze |
|---|---|---|
| `src/shell/` | Übersicht, Modulregistrierung, Hash-Routing, Sprache und Fokusführung | Kennt weder Pkw-Faktoren noch Pumpenzustände. |
| `src/shared/` | Quellen- und Statusanzeige, zugängliche UI-Bausteine, technische Speicher- und Exporthilfen | Keine gemeinsame Risikoskala, Rechenformel oder fachliche Freigabe. |
| `src/modules/mobility/` | `model/`, `data/`, `views/`, `storage/`: Aktivitäten, Endpunkte, Aggregation, µMort, Profile, Kalender und Verlauf | Ziel: Kern mit expliziten Eingaben, ohne DOM und ohne direkten Zugriff auf `localStorage`. Die Extraktion gehört zu AP3, nicht zu AP1. |
| `src/modules/plant-safety/` | Komponenten, auslösender Zustand, betroffene Ausrüstung, Exposition, Schutzfunktionen, mögliche Folgen, Endpunkte und Evidenzgrenzen | Eigene qualitative Bewertung; kein Import des Mobility-Kerns. |
| `tests/`, `docs/`, `.github/workflows/` | Referenzfälle, fachliche Vertragstests, Browserprüfungen, Entscheidungen und Freigabe | Historische Releaseprüfungen getrennt vom aktuellen Stand halten. |

Bevorzugt: native ES-Module, relative Ressourcenpfade, statische Auslieferung auf GitHub Pages. Jedes Modul meldet Kennung, Titel, Route und Einstiegspunkt. Es besitzt seinen Zustand und räumt Ereignisbehandler beim Verlassen auf. Verzeichnisnamen sind Vorschläge, keine Voraussetzung für AP1.

## Mobility-Ergebnisvertrag (Entwurf für AP2, kein v8.2-Befund)

| Zustand | Bedeutung | Darstellung |
|---|---|---|
| Bestimmbar, einschließlich 0 | Ein im Kontext zulässiger Rechenweg liefert eine Zahl. Modellnull bedeutet nicht allgemeine Risikofreiheit. | Zahl, Endpunkt, Einheit, Modell- und Datenversion sowie Evidenzstatus. |
| Nicht bestimmbar | Modell, kompatible Einheit oder zulässiger Parameter fehlt bei relevanter Exposition. | Kein Wert, kein Skalenpunkt, keine Risikoklasse; stattdessen Grund. |
| Teilweise bestimmbar | Für denselben Endpunkt gibt es einbezogene und fehlende Beiträge. | Gesamtwert unbestimmt; Teilwert getrennt benennen und Aktivitäten sowie Ausschlussgründe kenntlich machen. |
| Keine oder ungültige Eingabe | Ein bewertbares Szenario fehlt. Ein leeres Feld bestätigt keine Null-Exposition. | Eingabehinweis statt Zahl. Ladefehler separat als technischen Fehler darstellen. |

Berechenbarkeit ist nicht Evidenzqualität: `research` bedeutet nicht validiert. Aleatorische Ereignisvariation und epistemische Parameterunsicherheit getrennt behandeln; fehlende Evidenz nicht durch einen Nullwert oder ein erfundenes Intervall ersetzen. UI, Verlauf und Export lesen denselben fachlichen Ergebniszustand. Die Regeln für bestätigte Null-Exposition und historische Werte sind [offen](DECISIONS.md).

Plant Safety ist ein Lehr- und Engineering-Demonstrator. Eine qualitative Begründung ist ein vollständiges Modulergebnis und braucht weder Prozentwert noch µMort.
