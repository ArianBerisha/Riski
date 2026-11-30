# RISKⁱ – Entwicklungsstatus

Stand: 2026-11-30. **Verifiziert** = direkt am benannten Quellstand oder am Umfang dieses Dokumentationsschritts festgestellt. **Abgeleitet** = Schlussfolgerung aus dem Quellcode, nicht durch einen Lauf nachgewiesen. **Noch ungeprüft** = kein entsprechender Nachweis liegt diesem Bericht zugrunde. Ein Plan ist kein Implementierungsnachweis.

## Nachweisstand

| Einstufung | Bereich | Aussage und Grundlage |
|---|---|---|
| Verifiziert | Referenz | Geprüfter Implementierungsstand: `2857d774c75f0a89ab00f789dac920001f570baf`. [`registry.json`](../data/registry.json) trägt `8.2.0-full-focused-navigation`. |
| Verifiziert | Aktiver Code | [`app.js`](../app.js): Im Pkw-Zweig gibt `calc()` vier Endpunkte zurück. Der Nicht-Pkw-Zweig setzt Unfall und beide Verletzungsendpunkte auf `0`; fehlt die Todesrate, gibt er auch dort `0` zurück. `total()` führt keinen Abdeckungsstatus. |
| Verifiziert | Evidenz | 23 Modi in der Laufzeit-Registry: fünf allgemeine Modusraten mit Status `research`, 18 ohne Rate. Der Pkw-Sonderzweig verwendet eigene Faktoren, nicht die allgemeine Pkw-Rate. Siehe auch [Evidence Gate](../data/evidence_gate.csv). |
| Abgeleitet | Interpretation | Ein Pkw mit explizit null Exposition und eine Fahrradfahrt mit positiver Strecke ohne Rate können numerisch gleich erscheinen. Aus dem Zahlenwert allein lässt sich der Grund nicht rekonstruieren. Das ist eine statische Ableitung, kein ausgeführter AP1-Test. |
| Verifiziert | Prüfstruktur | Unter [`tests/`](../tests/) liegen am Referenzstand 13 Python-Prüfskripte. `validate_v82.py` und `validate_full.py` rufen die aktiven JS-Funktionen nicht auf. Der [Pages-Workflow](../.github/workflows/static.yml) enthält keinen vorgeschalteten Testschritt. |
| Noch ungeprüft | Laufzeit und Veröffentlichung | Kein AP1-Testlauf, numerischer Paritätsbericht, Browsernachweis oder Nachweis des tatsächlich ausgelieferten Commits in diesem Dokumentationsschritt. |
| Verifiziert | Arbeitsstand | Der vorliegende Schritt dokumentiert die Arbeitsgrundlage. Er implementiert weder AP1 noch AP2–AP7. Nächster geplanter Schritt: AP1 nach Prüfung des Dokumentations-PR. |

## AP1: geplanter Prüfauftrag (noch ungeprüft)

**Gegenstand:** Die unveränderte aktive `app.js` des Referenzcommits laden und deren tatsächliche Funktionen `pr()`, `calc()` und `total()` ausführen. Für `calc()` und `total()` den zugehörigen Registry-Snapshot und definierte Aktivitäten im benötigten Zustand bereitstellen. Testhilfen dürfen die Browserumgebung bereitstellen, aber keine Rechenfunktion ersetzen. Keine kopierten Formeln, keine vereinfachte Implementierung, kein alternatives historisches Skript. Wahl des Testrahmens: [O-005](DECISIONS.md).

| Referenzfall | Zu erfassendes v8.2-Ist-Verhalten |
|---|---|
| Pkw mit positiver Strecke | Alle vier Endpunkte; Straße, Gurt, Sitz, Fahrzeugalter und ESC variieren. |
| Pkw mit ausdrücklich 0 Exposition | Tatsächliche Rückgaben separat erfassen. |
| Nicht-Pkw mit numerischer Rate | Todesendpunkt und drei weitere Rückgabewerte erfassen. |
| Fahrrad mit positiver Strecke und fehlender Rate | Tatsächliche Ausgabe separat vom Null-Expositionsfall protokollieren. |
| Pkw plus Fahrrad | Einzelbeiträge und tatsächliche Aggregation festhalten. |
| Mehrere berechenbare Aktivitäten | Ausgaben bei Aufteilung und unterschiedlicher Reihenfolge vergleichen und aufzeichnen. |
| Leere Liste, sehr kleine und große Expositionen | Rückgaben einschließlich etwaiger Auslöschung, Rundung oder Sättigung unverändert dokumentieren. |

**Geplante Abnahme:** Ein dokumentierter Befehl reproduziert Ergebnisse aus dem Originalcode. Commit, Datenstand, Eingaben, Laufumgebung und beobachtete Ausgaben sind festgehalten. Für Regressionen werden unabhängig vom jeweiligen Testlauf gespeicherte Beobachtungen verglichen; Toleranzen sind begründet und verdecken nicht den Unterschied zwischen einer gespeicherten Null und einem beobachteten kleinen positiven Wert. Eine veränderte Ausgabe wird gemeldet. Keine fachlichen Sollwerte oder Modellkorrekturen in AP1. Ein erfolgreicher Vergleich bedeutet ausschließlich „v8.2 reproduziert“.

Offene methodische und technische Fragen werden im [Entscheidungsprotokoll](DECISIONS.md) geführt; die Reihenfolge der späteren Arbeiten steht in der [Roadmap](PRODUCT_ROADMAP.md).
