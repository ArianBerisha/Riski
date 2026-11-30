# AP1 – Referenzlauf des Mobility-Kerns v8.2

**Verifiziert, 2026-11-30:** Der vollständige Originaltext von `app.js` lief als klassisches Skript in Node `v24.22.3`, V8 `13.6.233.17-node.63`, Linux/x64. Der Normalmodus verglich in einem eigenen Prozess 5 direkte `pr()`-Aufrufe, 15 `calc()`-Fälle und 20 `total()`-Szenarien mit vorher aufgezeichneten Beobachtungen: PASS. Eine isolierte Negativkontrolle (nur im temporären Soll-Ist-Vergleich den gespeicherten `calc.tiny`-Todeswert auf 0 gesetzt) führte zu `AssertionError`, Exitcode 1. Keine fachlichen Sollwerte, keine Parameterkorrektur.

## Reproduzieren

Vom Root dieses Branches: `node tests/ap1/reference.mjs`. Keine Paketinstallation, kein Netzwerk, kein Server. Für lesbare Rohbeobachtungen: `node tests/ap1/reference.mjs --observe` (nur stdout, kein automatisches Überschreiben der Referenz). Die Zuordnung von Fallnamen zu vollständigen Recheneingaben steht in [reference.mjs](../tests/ap1/reference.mjs); alle Rückgaben stehen in [observed.json](../tests/ap1/observed.json). Bei `calc` und `total` ist die Spaltenfolge immer `crash, minor, serious, death`; Rohwahrscheinlichkeiten, keine µMort.

Fixierter Implementierungscommit `2857d774c75f0a89ab00f789dac920001f570baf`, Registry `8.2.0-full-focused-navigation`. Vor jedem Lauf vergleicht der Test die Git-Blob-IDs der vollständigen Bytes: `app.js` = `0b9f44eb1f9299af1ea2c0ddd711577092c41f58`, `data/registry.json` = `a01bb3904a486fb5598c1415782817e6f45f517f`. Bei abweichenden Bytes (auch CRLF) Abbruch. Numerische Toleranz ist null: AP1 charakterisiert genau diesen Code- und Laufzeitstand. Abweichungen anderer Engines sind zu untersuchen, kein Grund, den Snapshot automatisch zu erneuern.

## Technischer Aufbau und Grenzen

Die Datei setzt beim Laden DOM-Handler und liest `localStorage`. Die VM stellt nur leeren Speicher und Objekte für diese Handler bereit. Der Registry-Fetch bleibt absichtlich offen, damit weder UI-Rendering noch Service Worker anlaufen. Danach wird der verifizierte Registry-Inhalt in `D` geparst und je Tagesfall `A` gesetzt. Direkte Aufrufe im selben Skriptkontext erreichen die Originalfunktionen inklusive `mode()`; keine Extraktion, Quelltextänderung oder nachgebildete Formel. Dies belegt die Kernberechnung, nicht Browserstart, UI, Persistenz oder Deployment. Ein direkter Checkout war hier nicht verfügbar; die bytegeprüften Dateien wurden für den lokalen Lauf im Arbeitsverzeichnis materialisiert, nicht als Kopien ins Repository aufgenommen.

## Beobachtungen, keine fachliche Freigabe

- **Modellnull und fehlende Rate:** Pkw mit `n=0` und Fahrrad mit `n=20` liefern in `calc()` jeweils `[0,0,0,0]`. Auch die beiden Einzelfalltage und die leere Aktivitätsliste liefern in `total()` je vier Nullen. Die Eingaben unterscheiden sich, der Ergebnisvektor nicht.
- **Teilabdeckung:** Für `urban` und `mixed` (derselbe Pkw plus Fahrrad) sind alle vier Tagesendpunkte identisch. Für beide beträgt `total().death` exakt `3.999999920178965e-8`. Es wird kein Abdeckungsstatus zurückgegeben.
- **Nicht-Pkw mit Rate:** Beim Bus mit `n=20` ergibt `calc().death` im Sinne des Felds `calc(activity).death` den Wert `4.79999998848e-9`; die übrigen drei Felder sind null.
- **Numerischer Effekt:** Beim sehr kleinen Pkw-Fall (`n=1e-12`) ist `calc(activity).death = 2.0000000000000002e-21`, `total().death = 0`. Bei `n=1e15` sind alle vier Werte beider Funktionen `1`. Das sind synthetische Grenzfälle, keine plausiblen Tagesexpositionen.
- **Aufteilung und Reihenfolge:** Zwei urbane Teilstrecken zu je 10 ergeben `total().death = 3.9999999090767346e-8`, eine Strecke zu 20 ergibt `3.999999920178965e-8`. Für die konkret geprüfte Dreierfolge und ihre Umkehr stimmen alle vier Werte überein; keine Aussage über beliebige Reihenfolgen.

**Noch ungeprüft:** empirische Validität, adäquate fachliche Ergebniszustände, andere Laufzeiten und visuelle Darstellung. AP2 ist nicht Bestandteil dieses Nachweises. Bezug: [AP1-Prüfauftrag](DEVELOPMENT_STATUS.md) und [O-005](DECISIONS.md).
