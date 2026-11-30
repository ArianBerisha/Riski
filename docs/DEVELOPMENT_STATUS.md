# RISKⁱ – Entwicklungsstatus

Stand: 2026-11-30. **Verifiziert** = direkt am benannten Quellstand oder durch den angegebenen Lauf festgestellt. **Abgeleitet** = Schlussfolgerung, kein eigenständiger Nachweis. **Noch ungeprüft** = kein entsprechender Nachweis liegt diesem Bericht zugrunde.

## AP1 – Stand auf dem Feature-Branch, zur Prüfung

| Einstufung | Aussage |
|---|---|
| Verifiziert | [`tests/ap1/reference.mjs`](../tests/ap1/reference.mjs) hat die tatsächlichen `pr()`, `calc()` und `total()` aus der vollständigen, bytegeprüften v8.2-`app.js` ausgeführt. Der Vergleich mit den separat gespeicherten [Ist-Ausgaben](../tests/ap1/observed.json) bestand für 5 direkte Hazard-Eingaben, 15 Aktivitäten und 20 Tagesfälle. Eine absichtlich veränderte Beobachtung wurde in einer isolierten Negativkontrolle erkannt. |
| Verifiziert | Eine Pkw-Aktivität mit bestätigter Null-Exposition und eine Fahrradaktivität ohne Rate ergaben je vier numerische Nullen. Der gemischte Tag aus Pkw und Fahrrad war numerisch identisch mit dem entsprechenden Pkw-Tag. Bei der kleinsten geprüften positiven Pkw-Exposition war der Todeswert aus `calc()` positiv und der aus `total()` null. |
| Abgeleitet | Ein numerisches Null-Ergebnis unterscheidet in diesen Fällen nicht zwischen den verschiedenen Ursachen. Der Befund begründet noch keine fachliche Korrektur. |
| Noch ungeprüft | Andere Laufzeiten, Browseroberfläche und echtes Laden der Web-App, gespeicherte Nutzerdaten, Deployment und empirische Gültigkeit. AP2–AP7 wurden nicht implementiert. |

**Reproduzieren:** `node tests/ap1/reference.mjs`. [Laufbericht, technische Grenzen und Einzelbefunde](AP1_REFERENCE_V82.md). O-005: Die Ausführung im Node-VM-Kontext ist für diesen Referenzstand nachgewiesen; die fachlichen Fragen im [Entscheidungsprotokoll](DECISIONS.md) bleiben unberührt.

## Ausgangslage vor AP1 (historisch)

| Einstufung | Bereich | Aussage und Grundlage |
|---|---|---|
| Verifiziert | Referenz | Implementierungsstand `2857d774c75f0a89ab00f789dac920001f570baf`. [`registry.json`](../data/registry.json) trägt `8.2.0-full-focused-navigation`. |
| Verifiziert | Aktiver Code | [`app.js`](../app.js): Im Pkw-Zweig gibt `calc()` vier Endpunkte zurück. Der Nicht-Pkw-Zweig setzt Unfall und beide Verletzungsendpunkte auf `0`; fehlt die Todesrate, gibt er auch dort `0` zurück. `total()` führt keinen Abdeckungsstatus. |
| Verifiziert | Evidenz | 23 Modi in der Laufzeit-Registry: fünf allgemeine Modusraten mit Status `research`, 18 ohne Rate. Der Pkw-Sonderzweig verwendet eigene Faktoren, nicht die allgemeine Pkw-Rate. Siehe auch [Evidence Gate](../data/evidence_gate.csv). |
| Verifiziert | Prüfstruktur | Unter [`tests/`](../tests/) lagen am Referenzstand 13 Python-Prüfskripte. `validate_v82.py` und `validate_full.py` rufen die aktiven JS-Funktionen nicht auf. Der [Pages-Workflow](../.github/workflows/static.yml) enthält keinen vorgeschalteten Testschritt. |

## AP1-Prüfauftrag und Abnahmegrenze

Die unveränderte aktive `app.js` des Referenzcommits laden und deren tatsächliche Funktionen `pr()`, `calc()` und `total()` ausführen. Für `calc()` und `total()` den zugehörigen Registry-Snapshot und definierte Aktivitäten im benötigten Zustand bereitstellen. Testhilfen dürfen die Browserumgebung bereitstellen, aber keine Rechenfunktion ersetzen. Keine kopierten Formeln, keine vereinfachte Implementierung, kein alternatives historisches Skript.

| Referenzfall | Zu erfassendes v8.2-Ist-Verhalten |
|---|---|
| Pkw mit positiver Strecke | Alle vier Endpunkte; Straße, Gurt, Sitz, Fahrzeugalter und ESC variieren. |
| Pkw mit ausdrücklich 0 Exposition | Tatsächliche Rückgaben separat erfassen. |
| Nicht-Pkw mit numerischer Rate | Todesendpunkt und drei weitere Rückgabewerte erfassen. |
| Fahrrad mit positiver Strecke und fehlender Rate | Tatsächliche Ausgabe separat vom Null-Expositionsfall protokollieren. |
| Pkw plus Fahrrad | Einzelbeiträge und tatsächliche Aggregation festhalten. |
| Mehrere berechenbare Aktivitäten | Ausgaben bei Aufteilung und unterschiedlicher Reihenfolge vergleichen und aufzeichnen. |
| Leere Liste, sehr kleine und große Expositionen | Rückgaben einschließlich etwaiger Auslöschung, Rundung oder Sättigung unverändert dokumentieren. |

**Abnahme:** Ein dokumentierter Befehl reproduziert Ergebnisse aus dem Originalcode. Commit, Datenstand, Eingaben, Laufumgebung und beobachtete Ausgaben sind festgehalten. Für Regressionen werden unabhängig vom jeweiligen Testlauf gespeicherte Beobachtungen verglichen; Toleranzen sind begründet und verdecken nicht den Unterschied zwischen einer gespeicherten Null und einem beobachteten kleinen positiven Wert. Eine veränderte Ausgabe wird gemeldet. Keine fachlichen Sollwerte oder Modellkorrekturen in AP1. Ein erfolgreicher Vergleich bedeutet ausschließlich „v8.2 reproduziert“.

Die Reihenfolge der späteren Arbeiten steht in der [Roadmap](PRODUCT_ROADMAP.md).
