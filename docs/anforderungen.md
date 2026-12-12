# Anforderungen – Kegelclub „Kegelkrampen“

Stand: aus den bisherigen Absprachen übernommen. Die Liste ist der fachliche Bezugspunkt für Änderungen an der App.

## Ausgangspunkt

- Die App entstand aus dem Google Sheet „Kegeln_zahlen_2026“ (Eingabemaske, Formeln, historische Daten als Datenbank).
- Erstes Tabellenblatt = Eingabemaske, deren Formeln übernommen wurden. Das zweite Tabellenblatt wird ignoriert.
- Weitere Tabellenblätter sind historische Spieltage. Der Tabellenname ist das Datum des Abends.
- Ältere Blätter (2013) werden in die neue Logik übernommen; fehlende Daten bleiben leer.

## Navigation und Startseite

- Navigation: Am Handy und Tablet (bis 1023 px) eine feste Tab-Leiste unten mit Icon und Text: Eingabe, Historie, Auswertung, Dortmunder, Mehr. „Mehr“ öffnet ein Bottom-Sheet mit Startseite, Mitglieder, Kegeltouren und dem Bereich „Konto“ (Anmeldestatus, Mit Google anmelden, Per Link anmelden, Abmelden). Am Desktop stehen alle Seiten in der Leiste oben; der Konto-Knopf oben rechts öffnet dasselbe Menü.
- Oben eine schmale App-Leiste mit dem Kegel-Logo (wie das Favicon, führt zur Startseite), Seitentitel und Konto-Knopf. Darunter die Sprungmarken der Seite; der gerade sichtbare Abschnitt ist markiert.
- Jede Ansicht hat eine eigene Adresse (`#/start`, `#/eingabe/<schritt>`, `#/historie/<datum>`, `#/auswertung`, `#/dortmunder`, `#/mitglieder`, `#/touren`). Zurück-Knopf, Neu laden und Links führen zur selben Ansicht.
- Startseite: Bild „Willingen 2026“ (`img/willingen-2026.jpg`, immer ganz und unverzerrt) und darunter (am Desktop daneben) eine Übersicht: Karten „Nächster Abend“ (Datum und Uhrzeit des nächsten Termins) und „Nächste Kegelabende“ (drei Termine, Datum und Uhrzeit) nebeneinander; der Besitzer trägt die Termine über „Termine bearbeiten“ mit Kalenderauswahl ein. Unter dem Datum steht der Umfrage-Stand (Dabei / Rein / Nein / offen) – auch ausgeloggt; angemeldete Mitglieder sehen dort ihre eigene Antwort und können sie setzen (ohne Antwort mit Hinweis „Du hast die Umfrage noch nicht ausgefüllt“, nach der Anmeldung zusätzlich als Meldung). Dazu Knopf „Abend erfassen“, Kontostand, offene Beträge des letzten Abends, Könige des letzten Abends, Schnellzugriff.
- Rückmeldungen (gespeichert, Fehler) erscheinen als kurze Meldung unten (Toast). Aktionen, die Daten löschen oder zurücksetzen (Gast entfernen, Umfrage zurücksetzen, Paare neu auslosen), fragen vorher nach.

## Zugriffsstufen und Anmeldung

- Stufe 0 (ausgeloggt): Es gibt nur die Startseite mit dem Bild, „Nächster Abend“ (nur Datum und Uhrzeit) und „Nächste Kegelabende“. Alle anderen Karten werden nicht gezeigt. Die Menüleiste ist sichtbar, aber gesperrt: Ein Klick auf einen Menüpunkt (oder ein direkter Link auf eine andere Seite) führt nicht dorthin, sondern öffnet die Anmeldung bzw. die Startseite.
- Stufe 1 „Lesen“: Mitglieder, die sich mit Namen und 4-stelliger PIN angemeldet haben, sehen alle Menüpunkte und Seiten (auch Eingabe mit dem aktuellen Entwurf), können aber nichts ändern: Felder und Aktionen der Eingabe sind gesperrt, es gibt keinen Speichern-Knopf.
- Stufe 2 „Speichern“: Wie Stufe 1, dazu die bisherigen Speicherrechte (neue Abende, Entwurf, Umfrage). Besitzer und per E-Mail Freigegebene (Google / E-Mail-Link, siehe „Freigabe“) haben diese Stufe weiterhin.
- Anmeldung der Mitglieder: Im Konto-Menü (Symbol oben rechts) den Namen aus der Mitgliederliste wählen und die PIN eingeben. Intern meldet sich der Browser anonym bei Firebase an und legt `access/<uid>` = `{name, pin, level}` an; die Firestore-Regeln lassen das nur zu, wenn PIN und Stufe zu `pins/<Name>` passen. Alle Leserechte (Spieltage, Touren, Entwurf, Umfrage, Fotos) hängen live an diesem Abgleich. Öffentlich lesbar sind nur die Mitgliederliste (Namen) und die Termine der Startseite.
- PIN-Verwaltung (nur Besitzer, Tab „Mitglieder“, Abschnitt „Zugang per PIN“): je Mitglied PIN (4 Ziffern, Knopf „Zufällige PIN“) und Stufe „Lesen“ / „Speichern“. Gespeichert in `pins/<Name>`. Wird die PIN geändert oder gelöscht, ist der Zugang des Mitglieds sofort ungültig.
- Einrichtung einmalig: Firebase-Konsole → Authentication → Anmeldemethode → „Anonym“ aktivieren; danach die Regeln neu veröffentlichen.

## Eingabe

- Die Eingabe ist in sechs Schritte gegliedert (Leiste oben, „Weiter“/„Zurück“ am Ende jedes Schritts): 1 Vorbereitung (Umfrage, Anwesenheit, Gäste), 2 Spiel (Zählwerte), 3 Dortmunder, 4 Berg & Tal, 5 König, 6 Abschluss (Zahlungen, Kasse, Könige, Rekorde). Unten steht eine feste Leiste mit Spieltag-Datum, PDF und „Abend speichern“; der Stand des Entwurfs steht in der Kopfzeile.
- Spiel: Tabelle im selben Aufbau wie Berg und Tal und Dortmunder: je anwesender Person eine Zeile, links der Name, dann 7 Eingabefelder (verl. Spiele, Pumpen, Klingel, Kugel Tisch, Alle Neune, Kranz Hand, Lotterie) und am Ende die Spalte „Summe“. Die Summe ist der Betrag der Person für diese 7 Felder in € (Summe aus der Berechnung ohne Beitrag und ohne „Runde bezahlt“) und rechnet beim Eintippen live mit. Gäste haben nur Alle Neune, Kranz Hand und Lotterie und keine Summe (sie zahlen nicht). Die Zählwerte (verl. Spiele bis Kranz Hand) haben Knöpfe − und + (nicht unter 0) und lassen sich auch eintippen; Enter springt zum nächsten Feld (Zeile für Zeile). Am Handy und Tablet (bis 1023 px) steht jede Person als Block mit beschrifteten Feldern. Die Preise stehen zugeklappt darüber (ändern nur der Besitzer).
- Zahlungen: je Mitglied eine Karte mit „Noch zu zahlen“ groß, „Runde bezahlt“ (nur Anzeige), Eingabe von „Hat gezahlt“ und den übrigen Werten; darunter die Summe. Der Beitrag wird dort nicht einzeln gezeigt, da er in „Summe“ enthalten ist (auch nicht in der Summen-Karte).
- Nach „Abend speichern“ werden außerdem die Tabellen Dortmunder, Berg & Tal und König geleert; ebenso werden Anwesenheit (inkl. Gäste), Umfrage und die Tabelle Spiel (alle Zählwerte und Lotterie) sowie die Zahlungen im Abschluss („Hat gezahlt“, „Runde bezahlt“) komplett auf 0 zurückgesetzt; der leere Entwurf wird sofort gesichert. Speichert der Besitzer, wird außerdem die Terminliste der Startseite fortgeschrieben: alle Termine bis einschließlich des gespeicherten Spieltags fallen weg (der nächste Termin steht dann in „Nächster Abend“), und die Liste „Nächste Kegelabende“ wird auf drei Termine aufgefüllt. Neuer Termin = zweiter Freitag des Monats nach dem letzten Termin der Liste (ohne Termin: nach dem Spieltag), 19:00 Uhr. Bei anderen freigegebenen Mitgliedern bleibt die Terminliste unverändert (nur der Besitzer darf Termine schreiben).
- Anwesenheit wird pro Abend ausgewählt; in die Eingabetabelle kommen nur die Anwesenden.
- Die Eingabe ist eine reine Eingabemaske (inkl. Spalte Lotterie). Die übrigen Spalten aller Mitglieder stehen unter „Statistik“.
- Lotterie und „Hat gezahlt“ werden in Euro eingegeben.
- Mitglieder, die nicht anwesend waren, zahlen als „Summe“ den Schnitt: Summe der Felder „Summe“ aller anwesenden Mitglieder (inklusive „Runde bezahlt“) geteilt durch die Anzahl der anwesenden Mitglieder. Gäste zählen dabei nicht mit, ihre Lotterie fließt nicht in den Schnitt ein. Ein Anteil in „Runde bezahlt“ eines Abwesenden fließt nicht in den Schnitt ein, wird dem Abwesenden aber zusätzlich zum Schnitt berechnet (Summe = Schnitt + eigene „Runde bezahlt“). So stimmen „Summe“ und „Noch zu zahlen“ mit der Historie (Google Sheet) überein und die Runde aus der Kasse ist vollständig bezahlt.
- Spieltag-Datum ist frei wählbar, muss aber nach dem letzten gespeicherten Termin liegen. In der Eingabe wird es automatisch mit dem Datum des nächsten Abends vorbelegt (erster Termin aus „Nächste Kegelabende“ nach dem letzten gespeicherten Spieltag), auch nach „Abend speichern“. Ein von Hand gewähltes Datum bleibt stehen.
- Speichern (neuer Abend, inkl. Dortmunder, Berg und Tal, Kasse) dürfen der Besitzer und freigegebene Mitglieder. Freigabe: Der Besitzer trägt E-Mail-Adressen (Google oder andere, z. B. aol.com) im Tab „Mitglieder“ unter „Freigabe“ ein (Firestore `editors/<mail>`). Anmeldung ohne Google-Konto per E-Mail-Link (Knopf „Mit E-Mail-Link anmelden“); in der Firebase-Konsole muss dafür Authentication → Anmeldemethode → „E-Mail/Passwort“ mit aktivierter „E-Mail-Link-Anmeldung“ eingeschaltet sein. Im Tab „Mitglieder“ zeigt „Angemeldete Adressen“ alle, die sich angemeldet haben (Firestore `logins/<mail>`, wird beim Anmelden automatisch geschrieben); „Übernehmen“ gibt eine Adresse zum Speichern frei. Freigegebene dürfen nur neue Abende speichern; Bearbeiten gespeicherter Abende, Rekorde, Mitgliederliste, Preise und Fotos bleiben beim Besitzer. Die Eingabe bleibt als Entwurf erhalten, bis gespeichert wird.
- PDF-Download (Eingabe, Knopf „PDF herunterladen“, für alle sichtbar): Eingabe und Statistik zusammen in einer einfachen schwarz-weißen Tabelle, DIN A4 quer, eine Seite, Aufbau nach „Vorlage Notizen“ (Spalten da, Pumpen, verl. Spiele, Alle Neune, Kranz Hand, Kugel Tisch, Klingel, Lotterie Extra-Spiel, Runde, Restzahlung, gezahlt; Summe der Restzahlung; darunter die Könige). Werte aus dem aktuellen Entwurf.
- Umfrage (Eingabe, über „Anwesenheit“): Liste aller Mitglieder; je Mitglied ein Umschalter „Dabei“ / „Schmeisse einen rein“ / „Kann leider nicht“ (am Handy kurz: Dabei / Rein / Nein; nochmal tippen entfernt die Antwort), darüber die Anzahl je Antwort. Der Knopf „Alle ‚Dabei‘ als anwesend markieren“ setzt diese Mitglieder in der Anwesenheit. Gespeichert in `state/umfrage` (Änderungen live bei allen sichtbar, lesbar auch ausgeloggt); nach „Abend speichern“ wird sie zurückgesetzt. Jedes angemeldete Mitglied (auch Stufe „Lesen“) setzt und ändert die eigene Antwort (Startseite oder Eingabe, Schritt Vorbereitung); die Antworten aller ändern Besitzer und Freigegebene, jeweils bis der Abend gespeichert wird.
- Werte vom gespeicherten Vorabend werden immer übernommen („Rest letztes Kegeln“, „Alter Konto“).
- „Noch zu zahlen“ des letzten Spieltags wird immer in „Rest letztes Kegeln“ übernommen.
- Gäste werden namentlich in Tabelle, Mitgliederliste und Statistik geführt, nicht in der Auswahl für neue Abende. Neue Gäste werden manuell angelegt und nach dem Speichern in die Mitgliederliste übernommen.
- Kasse: hinter „Runden (+Trinkgeld)“ und „Abgang Konto“ je ein Textfeld. Der Text wird mit dem Wert ausgegeben (auch in der Historie) und mit dem Abend gespeichert.
- „Runden (+Trinkgeld)“ wird automatisch zu gleichen Teilen (auf Cent gerundet) auf alle Mitglieder verteilt, die in der Umfrage „Schmeisse einen rein“ gewählt haben (auch ohne Anwesenheit), und in deren „Runde bezahlt“ eingetragen. Alle anderen Mitglieder bekommen 0. Die Verteilung wird bei jeder Änderung des Betrags und der „Rein“-Auswahl neu berechnet. „Runde bezahlt“ ist im Abschluss nicht editierbar und wird nur aus dieser Verteilung gefüllt.
- Rekorde sind in der Eingabe änderbar und speicherbar und erscheinen zusätzlich als erster Bereich unter Historie.

## Dortmunder

- Eigener Tab. Teilnehmer aus der Eingabe, als Tabelle wie bei Berg und Tal: 7 Eingabespalten plus Summenspalte. Tab und Enter springen spaltenweise zum nächsten Feld.
- Jeder Wert wird mit Multiplikator 1 bis 7 (links nach rechts) multipliziert und zur Summe addiert. In der Kopfzeile der Eingabe steht unter „n (×n)“ in einer zweiten Zeile die Höchstpunktzahl der Runde ohne Multiplikator („max. 9“, 8, 5, 5, 4, 4, 2); die Überschrift „Mögliches Gesamtergebnis“ ist zweizeilig. In der Eingabe ist pro Feld höchstens diese Punktzahl möglich: ein größerer Wert wird beim Eintippen auf das Maximum gesetzt (mit Hinweis). Beim Bearbeiten in der Historie gilt die Grenze nicht (Excel-Importe stehen als Gesamtwert in Spalte 1).
- Rechts neben der Summe stehen zwei nicht editierbare Infospalten (werden nicht mit dem Abend gespeichert und erscheinen nicht in der Historie):
  - „Aktueller Schnitt“: Schnitt des anwesenden Mitglieds aus allen Dortmunder-Ergebnissen des Jahres (Jahr des Spieltag-Datums, ohne Datum das aktuelle Jahr; gespeicherte Abende, ohne einen schon gespeicherten Abend mit demselben Datum) plus der Summe des aktuellen Abends, sobald diese größer als 0 ist. Rechnet beim Eintippen live mit. Gäste und Mitglieder ohne Ergebnis: leer.
  - „Mögliches Gesamtergebnis“: aktuelle Summe plus für jeden noch offenen Durchgang die Höchstpunktzahl × Spalte. Höchstpunktzahl je Durchgang (Spalte 1–7): 9, 8, 5, 5, 4, 4, 2 (maximal 118 Punkte). Offen ist ein Durchgang, dessen Feld leer ist; eine eingetragene 0 gilt als geworfen. Für alle Anwesenden inkl. Gäste; rechnet live mit.
- Werte und Summe werden mit dem Abend gespeichert und in der Historie angezeigt. Leere Felder und eingetragene 0 werden getrennt gespeichert (leer = `null`, im Entwurf wie im gespeicherten Abend); die Historie zeigt beides weiterhin leer an. Ein Entwurf von vor dieser Trennung (ohne Merkmal `blv`) wird beim Laden einmalig umgestellt: jede 0 im Dortmunder wird leer.
- Der Teilnehmer mit der höchsten Summe wird automatisch als Dortmunder-König eingetragen.
- Historie → Spieltage zeigt den Bereich „Dortmunder“ nur für Abende, deren Dortmunder über die Eingabe gespeichert wurde. Dortmunder aus dem Excel-Import (2013–2025, Abend 12.12.2025) stehen nur in der Auswertung; ändert man sie über „Bearbeiten“, erscheint der Bereich ebenfalls.
- Abend 12.12.2025 (fehlte in der Datenbank) steht in `js/abend-import-data.js` (aus „Kegeln_zahlen_2025.xls.xlsx“, Blatt „12.12.2026“ = 12.12.2025) und wird mit demselben Knopf angelegt. Die Reste passen zum 09.01.2026.
- Historische Dortmunder 2013–2025: Werte aus „Dortmunder_2000-2025.xlsx“ (Spalte Q = Jahr, Spalten B–N = Abende des Jahres) stehen in `js/dortmunder-import-data.js` und kommen je Abend als Wert in Spalte 1 (×1) ins Dortmunder-Blatt (Summe = Wert). Die Zuordnung Spalte → Datum erfolgt über die Anwesenheit der Abende in der Datenbank. Nur Abende, die es in der Datenbank gibt; nur Personen, die an dem Abend anwesend waren; „x“ = kein Wert. Import per Knopf in der Historie (nur Besitzer, wiederholbar, überschreibt nichts). Der Dortmunder-König richtet sich nach den Excel-Werten: leer oder abweichend (13.09.2013, 25.03.2016, 14.06.2024) wird angepasst.

- Unter der Tabelle steht der „Zwischenstand“ (live): Rangliste nach aktueller Summe mit Platz, Summe und möglichem Gesamtergebnis. Spalte „Chance“: „führt“ (Krone) für die höchste Summe, „kann noch König werden“ für alle, deren mögliches Gesamtergebnis mindestens die höchste Summe erreicht (Gleichstand zählt wie beim Dortmunder-König), sonst „keine Chance mehr“. Darüber: „Noch im Rennen um den Dortmunder-König: x von y“. Sind alle Runden gespielt, heißt es „Alle Runden gespielt.“ und der Führende „Dortmunder-König“. Gäste zählen mit.

## König (Eingabe)

- Eigener Schritt zwischen Berg & Tal und Abschluss. Tabelle im selben Aufbau und Design wie Dortmunder: je anwesender Person (inkl. Gäste) eine Zeile mit dem Namen und einer Eingabespalte „König“ (Ergebnis).
- Die anwesende Person mit dem höchsten Ergebnis wird automatisch mit Namen und Ergebnis unter Abschluss → Könige bei „Gross - König“ eingetragen, die mit dem niedrigsten bei „Klein - König“. Bei gleichem Ergebnis stehen die Namen mit „ / “ getrennt. Es zählen nur Anwesende mit eingetragenem Ergebnis; „Klein - König“ gibt es erst ab zwei Ergebnissen. Ein von Hand geänderter Eintrag wird beim nächsten Eintragen in der Tabelle überschrieben.
- Die Ergebnisse der Tabelle werden mit dem Abend gespeichert (`kon`: Name, Ergebnis; nur Anwesende mit eingetragenem Wert) und in der Historie als Bereich „König“ nach Berg und Tal angezeigt. Die Eingabetabelle selbst wird mit „Abend speichern“ wie Dortmunder und Berg & Tal geleert.

## Berg und Tal

- Anwesende werden zufällig zu Paaren gelost; bei ungerader Zahl spielt einer allein.
- Spalten Tal und Berg mit Werten, Summe über alle sieben Werte.
- Das Paar mit der höchsten Summe wird automatisch als König „TBTBBTB“ eingetragen.

## Historie und Bearbeitung

- Gespeicherte Abende sind nicht mehr änderbar, außer über „Bearbeiten“ durch den Besitzer.
- Anzeige: Die Punkte der Könige stehen ohne Komma (ganze Zahlen). Ergebnisse (verl. Spiele bis Kranz Hand) als ganze Zahlen; nur Preis, Summe und Lotterie in Euro; übrige Geldspalten mit Cent.
- Jahresauswahl: Standard ist das laufende Kalenderjahr (wird beim Öffnen aus dem heutigen Datum bestimmt), auch wenn es dafür noch keine Spieltage gibt.
- Eingabe und Statistik: Die Preise (Preiszeile, auch „Beitrag“ in der Statistik) kann nur der Besitzer ändern; für alle anderen wird sie nur angezeigt.

## Auswertung

- Zeitraum: Standard ist das laufende Kalenderjahr (aus dem heutigen Datum); gibt es dafür noch keine Spieltage, das neueste Jahr mit Daten. „Alle“ bleibt wählbar.
- Könige-Rangliste und Einzelergebnisse pro Spalte, wahlweise als Balken- oder Tortendiagramm.
- Verlaufsdiagramm über alle historischen Spieltage pro Spalte.
- Anwesenheiten, Jahresübersicht, Dortmunder-Auswertung.
- Kein CSV-Export mehr (die Schaltflächen „CSV Teilnahmen“ und „CSV Könige“ wurden entfernt).
- Auswertung: Alle Tabellenspalten lassen sich per Klick auf die Überschrift absteigend (groß nach klein, Text Z–A) sortieren; die Sortierung bleibt beim Neuaufbau der Seite erhalten. Summenzeilen (z. B. „Alle Beteiligten“ in der Dortmunder-Auswertung) werden nie mitsortiert und bleiben fest am Tabellenende; neue Summenzeilen bekommen die Klasse `sum`.

## Dortmunder (Hauptseite)

- Eigene Hauptseite „Dortmunder“ in der Navigation. Datenbasis: Excel „Dortmunder_2000-2025.xlsx“ (Blatt „Kegeln 2000-2025“; `js/dortmunder-historie-data.js`) für 2000–2025, ab 2026 die über die Eingabe gespeicherten Abende. „x“ = nicht dabei; Einträge mit 0 Punkten zählen nicht. „André“ = „Trunsen“.
- Tabelle je Jahr mit den Abenden 1–13, Summe und Schnitt je Kegler und der Zeile „Schnitt Club“; Jahr wählbar, Standard ist das laufende Kalenderjahr (ohne Daten dafür das neueste Jahr mit Daten).
- Alle Tabellen der Seite lassen sich per Klick auf die Spaltenüberschrift sortieren (bester/größter Wert oben, Rang: 1 oben; Summenzeilen bleiben unten). Die Gesamtübersicht „Schnitt gesamt pro Kegler“ wertet wahlweise alle Jahre („Alle“) oder einzeln angehakte Jahre (mehrere möglich); im Standard ist nur das laufende Kalenderjahr angehakt (ohne Daten dafür das neueste Jahr mit Daten).
- Auswertungen: Schnitt pro Jahr pro Kegler, Schnitt gesamt pro Kegler, Maximum und Minimum pro Kegler, Schnitt des Clubs pro Jahr (Durchschnitt aller Einzelergebnisse; dazu je Jahr der Beste mit Name und Schnitt, nur unter Keglern mit mindestens 4 Teilnahmen in dem Jahr, bei Gleichstand alle Namen; Jahre ohne solchen Kegler zeigen „–“), Rekorde (Top 10 Einzelwerte, Gleichstände zählen mit), Minusrekorde (niedrigste 10 Einzelwerte).

## Mitglieder

- Mitgliederliste entsteht aus allen jemals Anwesenden.
- Spalte „Funktion im Club“ (Tabelle der Mitgliederliste, ganz rechts): freier Text je Mitglied, z. B. Kassierer. Nur der Besitzer trägt sie ein (Speichern beim Verlassen des Feldes oder mit Enter); Freigegebene und Leser sehen den Text nur. Gäste haben keine Funktion („–“). Gespeichert im Dokument `state/mitglieder` unter `funktion`.
- Reihenfolge der Liste bestimmt die Reihenfolge der Anwesenheits-Knöpfe in der Eingabe.
- Buggy: Burkhard und Buggy sind dieselbe Person; überall „Buggy“. Buggy hat als einzige Ausnahme keinen Anwesenheits-Knopf.
- Trunsen: „André“/„Andre“ wird überall durch „Trunsen“ ersetzt.
- Pätzi: „Petzi“ und „Pätzi“ sind dieselbe Person; überall „Pätzi“.

## Kegeltouren

- Fotos getrennt nach Jahren: Es wird immer nur ein Jahr angezeigt, im Standard das neueste. Miniaturen in der Übersicht, Originale in voller Auflösung.
- Einzelansicht und Diashow im Vollbild.
- Upload, Verschieben und Löschen nur für den Besitzer.

## Offene Punkte

- Weitere ältere Tabellen (vor 2013) sollen später geliefert werden.
- Testabend 13.11.2026 soll gelöscht werden.

## App und Offline

- Die Seite ist eine installierbare Web-App (`public/manifest.webmanifest`, Symbole in `public/icons/`) und als Android-App (Trusted Web Activity, `android/`, siehe `android/README.md`) verfügbar. Adresse: https://kegelkrampen.de.
- Offline: Ein Service Worker (`public/sw.js`) legt die Seite beim ersten Aufruf im Zwischenspeicher ab; eigene Dateien werden immer zuerst aus dem Netz geholt (max. 4 Sekunden Wartezeit), sonst aus dem Zwischenspeicher. Firestore speichert gelesene Daten und noch nicht übertragene Änderungen im Browser (`enablePersistence`); ohne Netz wird direkt daraus gelesen.
- Ohne Netz: Der Entwurf wird auf dem Gerät gespeichert und übertragen, sobald wieder Netz da ist (Anzeige oben: „Offline – auf dem Handy gespeichert …“, Hinweis beim Verlust und bei Rückkehr der Verbindung). „Abend speichern“ geht nur online. PIN-Mitglieder bleiben offline mit ihrer zuletzt bekannten Stufe angemeldet.
