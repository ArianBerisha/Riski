# RISKⁱ – Entscheidungen und offene Fragen

Stand: 2026-11-30. Vereinbarte Leitlinien und ungeklärte Fragen werden getrennt geführt. Bei einer späteren Entscheidung den betroffenen Eintrag, die Begründung, Quellen bzw. Tests und den gültigen Modellstand ergänzen. Historische Entscheidungen nicht stillschweigend überschreiben.

## Vereinbarte Leitlinien

| ID | Entscheidung | Begründung und Folge |
|---|---|---|
| D-001 | Mobility vor Suite-Umbau, Suite vor Plant Safety. | Erst die Aussagekraft bestehender Ergebnisse absichern, dann die Oberfläche teilen. |
| D-002 | Modellnull und „nicht bestimmbar“ sind verschiedene Aussagen. | Fehlende Daten dürfen nicht als Sicherheit erscheinen. Die künftige Unterscheidung gilt je Endpunkt bis zum Export. |
| D-003 | Referenzsicherung und Modellkorrektur trennen. | AP1 führt ausschließlich die tatsächlichen `pr()`, `calc()` und `total()` der aktiven v8.2-`app.js` aus und dokumentiert reproduzierbares Ist-Verhalten. Keine nachgebaute oder vereinfachte Implementierung. Fachliche Sollregeln in AP2; Korrekturen und eigene Solltests danach. |
| D-004 | Gemeinsame Plattform, getrennte Fachmodelle. | Navigation, Sprache und Evidenzdarstellung können gemeinsam sein; Endpunkte, Einheiten und Verfahren bleiben domänenspezifisch. |
| D-005 | Plant Safety startet qualitativ. | Der Demonstrator erklärt Szenarien und Schutzfunktionen. Keine Betriebsfreigabe und kein Ersatz für HAZOP, LOPA, QRA, SIL-Bewertung oder professionelle Prozesssicherheitsarbeit. |

## Offene Fragen (keine Beschlüsse)

| ID | Frage und Evidenzlücke | Klärungsweg / Zeitpunkt |
|---|---|---|
| O-001 | Wann ist eine Modellnull ohne bekannte Rate zulässig? Vorschlag: nur bei ausdrücklich bestätigter Null-Exposition und einem ausschließlich expositionsabhängigen Endpunkt. Leere Eingabe und nicht modellierter Endpunkt sind gesonderte Fälle. | In AP2 je Endpunkt entscheiden. Blockiert die Beobachtung in AP1 nicht. |
| O-002 | Welche Forschungswerte sind in welchem Kontext verwendbar? Beim Motorrad steht `passenger-km` im [Parameterkatalog](../data/parameters.csv), `vehicle_km` in der [Laufzeit-Registry](../data/registry.json). Die Herkunft der Pkw-Sonderfaktoren ist gesondert zu prüfen. | In AP2 Einheit, Population, Zeitraum, Endpunkt, Quellenkette und Übertragbarkeit prüfen. Keine stillschweigende Umrechnung oder Freigabe. |
| O-003 | Welche Datenquelle ist langfristig führend? [DATA_MODEL.md](DATA_MODEL.md) nennt SQLite; im Repository liegen `riskai.sqlite` und `riskai_registry.sqlite`, der Browser lädt `registry.json`. | Für AP1 den aktiven Laufzeit-Snapshot fixieren. Vor einem Wechsel Schema, Inhalte und Reproduzierbarkeit des Exports vergleichen. |
| O-004 | Wie belastbar sind Aggregation und Unsicherheitsaussagen? `total()` kombiniert Gegenwahrscheinlichkeiten. Die Registry weist für die Modi keine Unsicherheitsverteilungen aus. | Implementierungsverhalten in AP1 erfassen. Annahmen zur Kombination der Expositionen, zufällige Ereignisvariation und fehlendes Parameterwissen anschließend fachlich getrennt bewerten. |
| O-005 | Wie kann der unveränderte JS-Kern ausführbar getestet werden? `app.js` greift bereits beim Laden auf DOM und Browserzustand zu. | In AP1 minimalen Browser-Testrahmen oder kontrollierte Testumgebung erproben. Entscheidend ist die nachweisbare Ausführung der Originalfunktionen, nicht ein zweiter Rechner. |
| O-006 | Wie werden Altdaten ohne bekannte Abdeckung dargestellt? Historische Einträge enthalten `at` und `v`, aber keinen damaligen Szenario- oder Parametersnapshot. | Vor AP4 ein lesekompatibles Format festlegen. Historische Nullwerte nicht nachträglich als bestätigte Modellnull klassifizieren. |
