# RISKⁱ – Produkt-Roadmap

## Ziel

Für jedes Szenario beantwortet RISKⁱ drei Fragen: Was können wir bewerten? Worauf stützt sich die Bewertung? Welcher Teil bleibt offen? Die Suite bietet einen gemeinsamen Einstieg. Endpunkte, Berechnung und fachliche Freigabe bleiben bei der jeweiligen Domäne. Ein domänenübergreifender Risikoscore ist kein Produktziel.

## Reihenfolge und Abnahme

| Phase | Paket | Voraussetzung | Liefergegenstand und Abnahme |
|---|---|---|---|
| A · Mobility absichern | AP1 – v8.2 charakterisieren | Keine | Ein dokumentierter Befehl führt die tatsächlichen `pr()`, `calc()` und `total()` aus der aktiven `app.js` mit dem fixierten v8.2-Datenstand aus. Referenz ist ausschließlich reproduzierbares Ist-Verhalten; kein Nachbau, keine Sollwerte oder Korrekturen. |
| A | AP2 – Ergebnis- und Evidenzregeln | Regelentwurf nach Start von AP1 parallel möglich | Entscheidungstabelle pro Aktivität und Endpunkt: Modellnull, Schätzwert, Teilergebnis, nicht bestimmbar, fehlende oder ungültige Eingabe. Zulässige Einheiten und offene Herkunftsfragen dokumentieren. |
| A | AP3 – Kern isolieren und Ergebnis korrigieren | AP1 und AP2 | Zuerst für unveränderte Fälle numerische Parität bei der Extraktion nachweisen. Erst danach die Statuslogik mit eigenen Solltests ändern. Keine stillen Parameteränderungen. |
| A | AP4 – Ergebnis bis zum Export durchreichen | AP3 | Tageswert, Endpunktkarten, Skala, Einblicke, Verlauf, Heatmap und Export verwenden dieselben Zustände. Alte Einträge bleiben lesbar, ohne Behauptung über ihre Abdeckung. |
| A | AP5 – Freigabe absichern | Testaufbau ab AP1, Abschluss nach AP4 | Modell-, Daten- und Browsertests prüfen den zu veröffentlichenden Stand unter dem Pages-Projektpfad. Fehlgeschlagene Prüfungen verhindern die Freigabe. |
| B · Suite etablieren | AP6 – Oberfläche und Modulvertrag | AP1–AP5 abgenommen | Mobility läuft als erstes registriertes Modul. Profile, Kalenderzuordnungen und Verlauf überstehen die Migration. |
| C · Plant Safety integrieren | AP7 – Kühlkreislauf-Demonstrator | AP6 | Hauptpumpenausfall mit verfügbarer bzw. nicht verfügbarer Reservepumpe anhand von Schutzfunktion, Annahmen und möglichen Folgen vergleichen, ohne erfundene Wahrscheinlichkeit. |

**Abnahmebeispiel für Phase A (nicht AP1):** Bei Pkw-Fahrt plus Fahrradfahrt ohne belastbare Rate darf nur der berechenbare Pkw-Beitrag beziffert werden. Er ist weder der vollständige Tageswert noch Grundlage einer Risikoklasse für den ganzen Tag.

Siehe [Architektur](ARCHITECTURE.md), [Entwicklungsstatus und AP1-Abnahme](DEVELOPMENT_STATUS.md) sowie [Entscheidungen und offene Fragen](DECISIONS.md).
