# Foundation + Mobility Day: erster durchgängiger Ablauf

Lokal per HTTP starten (wie v8.2), dann `suite.html#mobility` öffnen. HTTPS oder Loopback ist für Web Crypto erforderlich. Der bestehende Einstieg `index.html` bleibt unverändert. Die Preview liest und schreibt keine v8.2-Benutzerdaten. Der Browser speichert hinzugefügte Aktivitäten und eingefrorene Tage ausschließlich unter `riski.suite.mobility.v1`. Nicht gespeicherte Formularfelder sind kein Bestandteil der Bewertung. Sprachwechsel baut die Ansicht neu auf. Kein Backend, kein Build.

## Ergebnisvertrag und bewusste Unterschiede

`mobility-day/2-preview.1` nutzt unveränderte numerische Koeffizienten aus der SHA-256-geprüften Registry v8.2. Der Datenstand ist ein Forschungsstand, keine Freigabe. Die vier Endpunkte werden getrennt bewertet. Bei vollständiger Abdeckung gibt es `totalValue`, bei Teilabdeckung ausschließlich `coveredValue`, bei fehlender Abdeckung keine Zahl. Jeder Ausschluss verweist auf Aktivitäts-ID und Ursache. Leere Listen und invalide Eingaben sind keine Null. Nicht unterstützte Endpunkte bleiben auch bei Strecke null unbestimmt; O-001 wird nicht durch einen allgemeinen Null-Sonderfall entschieden. Motorrad bleibt wegen des ungelösten Einheitenkonflikts gesperrt. Exporte enthalten Eingaben, Berechnungsstand, Registry-Digest, Einzelergebnisse und Ausschlüsse. Ein Katalog- oder Ladefehler ist kein Tagesergebnis.

Die Komplementaggregation bleibt erhalten, außer wenn ein positiver Einzelbeitrag numerisch auf Tagesnull ausgelöscht würde. Nur dann nutzt die neue Modellversion die äquivalente `log1p`/`expm1`-Auswertung. Bei Pkw `n=1e-12` bleibt dadurch der Tageswert für Tod `2.0000000000000002e-21` statt `0`. Keine Neukalibrierung, kein neuer Sicherheitsgrenzwert. Der AP1-Snapshot wird nicht aktualisiert.

## Abnahme und Grenzen

`node --test tests/suite/day.test.mjs`: 5/5 bestanden unter Node v24.22.3, einschließlich aller 23 Modi, urbaner AP1-Referenz, kleiner positiver Werte, Ausschlüsse, leerer/ungültiger Eingaben und falscher Registry-Bytes. Historischer AP1-Runner auf seinem unveränderten Stand erneut bestanden (5 pr / 15 calc / 20 total). Syntax der Ansichts-/Shellmodule geprüft. Das ist noch kein vollständiger numerischer Vergleich aller Pkw-Varianten des Nachfolgers.

Browserabnahme: Repository aus seinem Elternverzeichnis unter dem Projektpfad `/Riski/` per `python3 -m http.server 8783 --bind 127.0.0.1` bereitstellen. In einem frischen, temporären Browserprofil `http://127.0.0.1:8783/Riski/tests/suite/smoke.html` öffnen und `SUITE_PASS` abwarten. Der Test prüft leere Eingabe, Null, unbekannt, Teilwert, Speichern, Reload, DE/EN und die JSON-Daten des Downloads, nicht das Speichern durch den Downloadmanager. Nur Loopback; der Test hinterlässt isolierte Testdaten im temporären Profil. Hier war der Browser nicht ausführbar. Das Einchecken eines automatischen GitHub-Workflows wurde mit HTTP 403 abgewiesen. Vor Übernahme Browserlauf nachweisen und die bestehende Release-CI getrennt ergänzen.

Bewusst separat: alte Profile/Kalender/Heatmap verbleiben im klassischen Einstieg. Keine Migration oder Offline-Freigabe der Preview, kein Plant-Safety-Modul. Nächste Abnahme: Browsernachweis, vergleichende Tests für alle unveränderten AP1-Rechenpfade und Integration der gespeicherten Tage in die neue Heatmap vor Ablösung der alten Hauptansicht.
