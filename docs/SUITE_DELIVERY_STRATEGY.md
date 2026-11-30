# RISKⁱ – technische Produktstrategie

Stand 2026-11-30. Diese Produktentscheidung ergänzt die bisherige Foundation-/Mobility-Strategie: PlantLife Optimizer ist ein zentrales eigenständiges Modul neben Mobility Risk und Plant Safety. Die frühere Bezeichnung „Plant-Modul“ ist dafür nicht eindeutig genug.

## Produktgrenzen

| Modul | Nutzerfrage | Fachlicher Ausgabevertrag |
|---|---|---|
| Mobility Risk | Welcher Anteil meines beschriebenen Tages ist pro Endpunkt bestimmbar? | Numerischer Wert, ausdrücklich begrenzter Teilwert oder kein Wert mit Grund; Version und Abdeckung bis in den Export. |
| PlantLife Optimizer | Wie verändern Zustand, Last und Wartungsoption die nutzbare Betriebsdauer und die Systembilanz? | Asset-/Gruppenkontext, Simulationsbasis, Schwellenhorizont, Belastung, Ressourcen, Stillstand, Kapazitätsreserve und vorgelagerte Zulässigkeitsprüfung. |
| Plant Safety | Wie verändert sich eine qualitative Konsequenz, wenn Schutzfunktionen verfügbar, unbekannt oder ausgefallen sind? | Ereignis, Barrieren, mögliche Folgen, Begründung und Evidenzlücken. Keine Optimierungskennzahl. |

Foundation darf Shell, Router, Sprache, Asset-Identitäten, UI-Bausteine und Darstellung von Quellen-/Versionsmetadaten anbieten. Kein Fachmodul importiert Berechnungen eines anderen. Gemeinsame Anlagenkennzeichen bedeuten keine gemeinsamen Modellparameter. Ein späterer Austausch von Safety-Nachweisen braucht einen explizit versionierten Vertrag (Herkunft, Szenario, Gültigkeit, Status, fehlende Nachweise), keine direkte Kopplung an eine Plant-Safety-Rechenfunktion. Bis dahin verwendet PlantLife ausschließlich lokale, klar markierte synthetische Prüffälle.

## PlantLife: heute bedienbar, fachlich begrenzt

Lokal den bestehenden HTTP-Start verwenden und `plantlife.html` öffnen. Beispiel: **Pumpengruppe → HX-01 → Reinigung** wählen, Last und Prognosemonat ändern. `unknown` und `failed` lassen keinen Pareto-Kandidaten zu. `demo-pass` ist eine hypothetische Testbedingung, keine Benutzerfreigabe einer Anlage. Auch in diesem Testfall sperren unzureichender Durchfluss, negative Kühlreserve und unzureichende geplante Verfügbarkeit einzeln. Gesperrte Alternativen bleiben zur Erklärung sichtbar, aber außerhalb der Pareto-Menge. Weder Energie noch CO₂e können eine Sperre aufwiegen.

- Visualisierung: Behälter, Haupt-/Reservepumpe, Wärmetauscher, Ventil, Rohrleitung und drei synthetische Messstellen; Auswahl einzeln oder als funktionale Gruppe. Positionsschema ist kein R&I-Fließbild zur Anlagenplanung.
- Zustand: lineare synthetische Trends für Behälter, Hauptpumpe und Tauscher; für übrige Bauteile keine erfundene Restlebensdauer. Last und Zeit beeinflussen Zustand, Widerstand, Durchfluss und Kühlreserve. Mechanismen sind Hypothesen, keine Diagnosen.
- Physik: stationäre Ersatzmodelle für Pumpen-/Leitungsdruckverlust und wasserbasierte Wärmebilanz; keine Reaktionskinetik, kein Transienten- oder Ausfallmodell. Ausgegeben wird eine illustrative Temperatur aus Wärmelast und Durchfluss, keine proprietäre Solver-Lösung.
- Vergleich: fünf feste, technisch zugeordnete Eingriffe plus unveränderte Referenz. Reinigung verbessert den Tauscherindex, Overhaul den Pumpenindex, Drehzahländerung beeinflusst Förderstrom und Leistung, Retrofit/Ersatz ändern synthetische Parameter. Kein generatives oder gelerntes Wartungsmodell.
- Bilanz: einheitliche 4000 geplante Stunden, Betriebsenergie nach Abzug der Eingriffsstunden. Material nur für den Eingriff, CO₂e nur aus angenommenen Strom- und Materialfaktoren. Kein vollständiger Lebenszyklusvergleich. Systemhorizont bis zum ersten Index 0,4 von drei modellierten Assets; Trendvariation mit Faktoren 0,75 und 1,25 ist eine Sensitivität, kein statistisches Konfidenzintervall. Deterministische Datenqualität: vollständig synthetisch, nicht empirisch kalibriert.

## Mobility bleibt Freigabepriorität

AP1-Ergebnisse ([Referenzbericht](AP1_REFERENCE_V82.md)) bleiben historische Beobachtungen: 5 direkte pr-, 15 calc-, 20 total-Fälle. Null bei fehlender Rate und Auslöschung kleiner Werte sind keine fachlichen Sollwerte. Neue Ergebnisse und beabsichtigte Abweichungen separat prüfen. `partial` ohne `totalValue`, mit `coveredValue` und expliziten Ausschlüssen. Bei unvereinbarem Nenner keine Zahl. Lokale Altdaten nicht überschreiben; stabile Profil-IDs, reproduzierbare Katalogexporte und Cache-Isolation vor Ablösung der alten Hauptansicht. O-005 ist technisch für den fixierten Kern beantwortet; O-001/O-002/O-003/O-004/O-006 werden nicht durch PlantLife entschieden. Der nächste Freigabenachweis gehört zum Mobility-Branch: echter Browserlauf mit gespeicherten Daten und tatsächlichem Download, keine Übernahme eines simulierten DOM-Tests als Ersatz.

## Nachweis und nächster Integrationsschritt

`node --test tests/plantlife/*.test.mjs` prüft Demo-Modell, Safety-Vorrang, Kapazität/Verfügbarkeit, Szenariogrenzen, Sensitivität sowie DE/EN- und Auswahlhandler in einem isolierten DOM-Test. Dies ist keine Browser-, Prozess- oder wissenschaftliche Validierung. Erst nach Mobility-Abnahme die sichtbare Suite-Navigation für alle drei Module integrieren; keine Abhängigkeit des laufenden Mobility-PR vom PlantLife-Prototyp. Keine reale Messdatenquelle, Predictive-Maintenance- oder Simcenter-Integration implementiert. Keine Betriebsanweisung, Sicherheitsfreigabe oder Alternative zu HAZOP, LOPA, QRA oder SIL-Bewertung.

[Roadmap](PRODUCT_ROADMAP.md) · [Foundation-Architektur](ARCHITECTURE.md) · [Entwicklungsstatus](DEVELOPMENT_STATUS.md) · [Entscheidungen](DECISIONS.md)
