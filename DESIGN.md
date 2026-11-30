# RISKⁱ · verbindlicher Produktstandard

**Classic Mobility ist die Referenz.** Die Marke ist `RISK` mit hochgestelltem kleinem `i` und separatem Terrakottapunkt. Keine Ersatzschriftmarke. `design-tokens.css` ist die Quelle für Hintergrund `#F7F5F0`, Oberfläche `#FBFAF7`, Sekundärfläche `#F0EEE8`, Schrift `#23231F`, Sekundärtext `#5F5D56`, Rahmen `#D4D0C6`, Akzent `#C63C25`, Hover `#A93220` und Radius `4px`. Workspace-CSS bleibt unter `.workspace`; Classic erhält keine Workspace-Regeln.

## Lesereihenfolge
- Eine betriebliche Frage je Ansicht. Overview zeigt Betrieb, Reserve und Aufmerksamkeitspunkte. Plant zeigt den Prozess und das ausgewählte Equipment. Analysis erklärt Ursachen. Scenarios vergleicht Annahmen und Folgen. Downloads und Formeldetails brauchen keine eigenen Hauptseiten.
- IBM Plex Sans mit vorhandenen System-Fallbacks für Sprache; IBM Plex Mono für technische IDs und Datenspalten. Maximal eine dominante Zahl pro Befund. Einheiten kleiner unmittelbar neben dem Wert, nie nur in Tooltips. Tabellen nach Spalte ausrichten, tabellarische Ziffern, Dezimaltrennzeichen gemäß DE/EN. Ausgabegenauigkeit ist kein Nachweis von Messgenauigkeit.
- Fehlend ist `—`, nicht null. Beschriftung, Bezugszeit, Quelle, Bedeutung und Einschränkung müssen zugänglich sein. Aktueller Modellwert, Normalreferenz und Prognose dürfen nicht als Messhistorie erscheinen. Für kumulierte Werte den Integrationszeitraum nennen. Prozentpunkte und Prozentänderungen unterscheiden.
- Rhythmus: 4/8/16/24/48 px als Ausgangspunkt; gemeinsame Achsen, ruhige Trennlinien, keine Karte je Messwert. Anlagenbild vor Tabelle, seitliche Inspektion auf Desktop, darunter auf Tablet. Breite Datentabellen erhalten lokalen Scrollbereich, niemals horizontales Scrollen der gesamten Anwendung.

## Interaktion und Evidenz
- Asset-IDs, Auswahl, Betriebszustände und Inspektionstag stammen aus einer Quelle. Auswahl ist kein Alarm. Status mit Text/Glyph und Farbe tragen; Blockierung ist keine Risikowahrscheinlichkeit. Klickbare Geräte und Links müssen per Tastatur erreichbar sein; nach Neuzeichnung Fokus wiederherstellen.
- Zeitreihen benötigen Größe, Einheit, Zeitachse, Legende, Inspektion und Basisvergleich. Keine erfundenen Daten, Bands oder dekorativen Sparklines. Bei unvollständiger Abdeckung kein Gesamtwert. Unsicherheit und Modellgrenzen gehören an die fachliche Entscheidung.
- Bewegung darf Zustandswechsel erklären, nicht kontinuierlich Aufmerksamkeit fordern. Kurze Farb-/Fokusübergänge; keine zufälligen Partikel, Zähleranimationen oder ständig fließenden Medien bei Stillstand. `prefers-reduced-motion` respektieren.
- Sprachregel: Substantiv für die Ansicht, Verb für die Aktion, Befund mit Konsequenz. „Kühlreserve unter Bedarf“ statt „kritische Insights“. Erst Befund, dann Quelle und Detail. Keine Marketing-Untertitel, Gradienten-Dashboards, KPI-Kachelwände oder Schatten als Informationsersatz.
- Freigabe: Modell-/Interaktionstests plus echte Desktop-/Tablet- und Tastaturprüfung. DOM-Testdoubles sind kein Screenshot und keine visuelle Abnahme.
