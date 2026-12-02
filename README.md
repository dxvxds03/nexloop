# NEXLOOP · Prototyp Recycling-Datenbank

Klickbarer Prototyp (Interaction Prototype) für Kundeninterviews mit Recyclern.
Er zeigt die Sicht eines Recyclers mit eigener Demontage: Batterie-ID eingeben und sofort sehen, was drinsteckt und wie man vorgeht.

**Alle Hersteller, Modelle und Werte sind fiktiv.** Die Datenfelder orientieren sich an den Interviews (v. a. A15, A10, A2).

## Starten

Kein Build nötig. `index.html` im Browser öffnen (Doppelklick).
Zum Teilen per Link: im Repo unter *Settings → Pages* GitHub Pages auf den Branch `main` setzen.

## Was drin ist

| Ansicht | Zweck im Test |
| --- | --- |
| Wareneingang | ID eingeben, Scan simulieren, Liste der heutigen Anlieferungen |
| Batterie-Steckbrief | Handlungsanweisungen oben, darunter Zusammensetzung, Zustand, Demontage mit Öffnungsskizze, Datenquelle |
| Chargenbildung | Vorschlag, welche Anlieferungen zusammen verarbeitet werden (nach Binder/Chemie) |
| Keine Daten | z. B. `ABC-123` eingeben: was passiert ohne Daten? |
| Daten melden | Recycler melden fehlende oder falsche Angaben (Co-Creation) |
| Testleitfaden (`#/test`, Link im Footer) | Aufgaben, Fragen, Klick-Log mit Zeitstempeln zum Kopieren |

Die vier Beispielbatterien decken bewusst verschiedene Fälle ab:
Herstellerdaten mit hoher Restladung (LFP, wässriger Binder), PVDF/LMFP mit geblähter Zelle,
Altbatterie ohne Pass (nur Rückmeldungen anderer Recycler) und Natrium-Ionen (kein Wasserkontakt).

## Dateien

- `index.html`: Grundgerüst
- `styles.css`: Gestaltung nach Markenbuch (Tiefgrün, Lime, Nebel, Blau für Daten; Bricolage Grotesque, IBM Plex Mono)
- `data.js`: Beispieldaten, hier Batterien ergänzen oder ändern
- `app.js`: Ansichten, Navigation, Klick-Log

## Offene Punkte

- Bewusst offen: Wie viel sieht der Mensch am Bildschirm, wie viel geht nur in die Anlage? Der Prototyp zeigt Materialklassen (z. B. Binder) und Handlungsanweisungen. Genau das im Interview fragen.
- Die Herstellerseite (Siegel, Rücklauf) ist nicht abgebildet, bis das Team entschieden hat, ob sie zum Kern gehört.
- Das Klick-Log liegt nur im Browser (localStorage) des Testgeräts.
