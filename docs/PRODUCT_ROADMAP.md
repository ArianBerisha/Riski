# RISKⁱ – Produkt-Roadmap

RISKⁱ ist die Plattform. **Mobility Risk**, **PlantLife Optimizer** und **Plant Safety** sind eigenständige Fachmodule. Foundation liefert gemeinsame technische Dienste, kein viertes Fachprodukt und keinen universellen Risikoscore. Ein Kühlkreislauf kann in zwei Modulen als Beispiel erscheinen; die Fragestellungen und die Ergebnisse bleiben verschieden.

| Priorität | Liefergegenstand | Abnahme und Grenze |
|---|---|---|
| Jetzt: Mobility Risk / Foundation | Aktuellen Tag von Eingabe über endpunktweise Abdeckung bis zum gespeicherten Stand und Export fertigstellen. | [PR #6](https://github.com/ArianBerisha/Riski/pull/6) bleibt separat. Im echten Browser DE/EN, Null vs. nicht bestimmbar, gemischter Tag, Reload und tatsächlichen JSON-Download prüfen. Kein Ersatz der klassischen App vor Abnahme. |
| Parallel: PlantLife-Fundament | Isolierter statischer [Reactor Cooling Loop](../plantlife.html) mit Asset-/Gruppenauswahl, Last, Prognosemonat und transparentem synthetischem Modell. | Zustandskontext und Wirkungen einer Maßnahme werden sichtbar; Annahmen und Grenzen bleiben am Ergebnis zugänglich. Kein Import aus Mobility oder Plant Safety. |
| Danach: sichtbar integrierter PlantLife-Demonstrator | Twin an den freigegebenen Shell-Vertrag anbinden. Gemeinsame Szenarien für Zustand, Prognose und hydraulisch-thermische Kopplung; Reinigung, Overhaul, Drehzahl, Retrofit, Replacement gegen Referenz vergleichen. | Systemhorizont, Energie, Material, Stillstand, CO₂e und Machbarkeit pro Variante nachvollziehbar. Unbekannte oder nicht bestandene Safety-Prüfung sperrt die Optimierung. Browserabnahme für Maus/Tastatur, mobile Ansicht, Gruppenwechsel und Vergleich. |
| Nachgelagert: PlantLife-Modelltiefe | Synthetische Messreihen, explizite Sensorqualität, zustandsabhängige Wartungsauslöser, reproduzierbare Variantenberichte und zeitabhängige statt stationärer Bilanzierung. | Zeitreihe, Prognoseannahme und echte Messung unterscheidbar. Keine behauptete echte Predictive Maintenance. Eine künftige Verbindung zu Simcenter benötigt eigenen Adapter, Datensatz und Integrationsnachweis. |
| Eigenständige Linie: Plant Safety | Qualitative Szenarien und Barrieren, z. B. Hauptpumpenausfall bei verfügbarer, fehlender oder unbekannter Reserve. | Nachvollziehbare Konsequenz und Evidenzgrenzen; keine simulierte Sicherheitsfreigabe. Kein Optimierungsranking, keine SIL- oder Ausfallraten ohne Nachweis. |

## Frühere APs bleiben als Abnahmeanforderungen erhalten

AP1 fixiert die tatsächlichen v8.2-Ergebnisse. AP2 regelt Einheiten, Evidenz und Ergebnisstatus; AP3 trennt Parität von Korrekturen. AP4 führt Zustände durch alle Ansichten bis zum Export; AP5 ergänzt Modell-, Daten- und Browserprüfungen. AP6 etabliert die Foundation ohne Verlust von Profilen, Kalenderzuordnungen und Verlauf. AP7 bezeichnet weiterhin den qualitativen Plant-Safety-Demonstrator, **nicht** PlantLife. Diese Nummern legen keine starre Reihenfolge für die parallele Prototypentwicklung fest.

[Produktstrategie und Modulgrenzen](SUITE_DELIVERY_STRATEGY.md) · [AP1-Referenz](AP1_REFERENCE_V82.md) · [Entscheidungen und offene Fragen](DECISIONS.md)
