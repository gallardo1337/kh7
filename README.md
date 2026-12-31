# KH7 Dashboard

Persönliche Startseite mit Google-Suche, Wetter und zentral gespeicherten Kacheln in einem geschützten Adminbereich. Kacheln lassen sich hinzufügen, bearbeiten, löschen, sortieren und nach farbigen Kategorien filtern. Neue Kacheln erhalten automatisch einen passenden Kategorie-Vorschlag, der im Dialog geändert werden kann.

## Supabase-Einrichtung

1. Ein eigenes Supabase-Projekt erstellen.
2. Unter **Authentication → URL Configuration** die veröffentlichte Seite als Site URL und erlaubte Redirect URL eintragen.
3. `supabase/schema.sql` als Migration ausführen.
4. Über „Erstes Admin-Konto einrichten“ genau das gewünschte Konto anlegen.
5. Die Nutzer-ID dieses Kontos einmal als Administrator eintragen:

   ```sql
   insert into public.admin_users (user_id)
   values ('NUTZER-ID-AUS-SUPABASE');
   ```

6. Danach `allowSignup` in `config.js` auf `false` setzen. Projekt-URL und Publishable Key dürfen dort stehen; niemals einen Secret- oder `service_role`-Key hinterlegen.

Die Datenbankrichtlinien geben unangemeldeten Besuchern keine Kacheln aus. Nur das explizit eingetragene Admin-Konto darf Kacheln sehen, anlegen, bearbeiten, löschen oder ihre Reihenfolge verändern.

## Persönliche Startseite

Nach der Anmeldung öffnet das Zahnrad oben rechts die Einstellungen. Die Akzentfarbe lässt sich über Farbfelder, die Farbauswahl des Browsers oder einen Hex-Code festlegen. „Layout bearbeiten“ übernimmt die Vorschau. Die Schaltfläche „Speichern“ übernimmt alle Änderungen ins Konto, „Abbrechen“ oder Escape verwirft den Entwurf.

Im Layout-Editor lassen sich die Module einzeln verschieben und über die Ecke oder den Regler skalieren. Auf Touchscreens haben große Module dafür einen Griff oben links. Über die Auswahlliste lassen sich auch verdeckte Module erreichen und mit dem Fadenkreuz in die Bildschirmmitte holen. Die Pfeiltasten bewegen das fokussierte Modul oder ändern am Eckgriff die Größe. Umschalt vergrößert den Schritt. Das Standardlayout gilt jeweils für die aktuelle Ansicht, bis 760 Pixel für Mobilgeräte und darüber für Desktop.

Das Auge schaltet den Privatsphäre-Modus direkt um. Es blendet Portfolio- und Inventarwerte samt Verlauf sowie den Tab „Privat“ und seine Favoriten im Raster und in der Suche aus. Die Daten bleiben im Konto. Der Modus dient als Sichtschutz auf dem Dashboard. Freitext, etwa in Notizen und Kalenderterminen, bleibt sichtbar.

## Module

Nach der Anmeldung über das Plus oben wählen, ob eine Link-Kachel, Notizen, ein Krypto-Portfolio oder CS2-Inventare hinzugefügt werden sollen. Weitere Notizen können jederzeit erneut über Plus → Notizen hinzugefügt werden (bis zu 50). Bereits aktivierte Portfolio- und Inventarmodule werden in der Auswahl kenntlich gemacht. Ausblenden löscht keine Eingaben. Notiztexte, individuelle Farben und Klappzustände werden pro Konto in Supabase gespeichert und beim Anmelden geladen. Auch Portfolio-Mengen, Steam-Profile, Währung und aktivierte Module werden im Konto gespeichert und auf anderen Geräten beim Anmelden geladen. Neue Dashboarddaten werden nicht in localStorage geschrieben.

Die Haftnotizen stehen links unter dem Wetter oder rechts neben den Kacheln. Am Griff im Kopfbereich lassen sie sich per Drag-and-drop zwischen den Seiten verschieben und durch Ablegen auf einer anderen Notiz davor einsortieren. Ein Klick auf den Griff wechselt die Seite; mit den Pfeiltasten links/rechts geht das ebenfalls. Seite und Reihenfolge werden im Konto gespeichert. Der Griff an der unteren inneren Ecke ändert Breite und Höhe; die Spalten wachsen innerhalb des verfügbaren Bildschirmplatzes mit. Die Größe liegt ebenfalls im Konto. Pfeiltasten oben/unten am Verschiebegriff sortieren innerhalb der jeweiligen Spalte, am Größen-Griff verändern Pfeiltasten die Abmessungen. Zugeklappte Notizen behalten ihre gespeicherte Größe für das erneute Öffnen. Jede Notiz lässt sich einzeln zu- und aufklappen; zugeklappt zeigt sie die erste Textzeile als Vorschau. Notizen werden beim Schreiben mit kurzer Verzögerung im Konto gespeichert; der Status zeigt Lade- und Speicherfehler an. Bei Verbindungsfehlern bleiben Änderungen nur im Arbeitsspeicher der geöffneten Seite; ein automatischer Neuversuch erfolgt alle 30 Sekunden und bei Rückkehr der Internetverbindung. Beim Schließen mit ungespeicherten Änderungen erscheint die normale Browser-Rückfrage. Bestehende Browserdaten werden einmalig übernommen und erst nach erfolgreicher Speicherung im Konto aus dem Browser entfernt. Bereits migrierte Kontodaten haben Vorrang vor alten Browserdaten. Bei gleichzeitigen Änderungen gewinnt die zuletzt gespeicherte Version. Für neue Installationen `supabase/notes.sql` und anschließend `supabase/multiple-notes.sql` ausführen. Für die Online-Modulkonfiguration zusätzlich `supabase/module-settings.sql` ausführen. Bestehende Installationen benötigen die fehlenden Erweiterungen; die bisherige Notiz bleibt erhalten. Rechts neben dem Wetter zeigt ein aufklappbarer Portfolio-Button den Gesamtwert; darin stehen die einzelnen Coins, Mengen und Werte als kompakte Liste im Stil der Wettervorhersage. Die Verwaltung von Coins, Mengen und Währung öffnet über das Zahnrad neben Krypto-Portfolio im oberen Plus-Menü. Das Portfolio akzeptiert Coin-Kürzel und Mengen mit Dezimalpunkt oder Dezimalkomma (ohne Tausendertrennzeichen). Erneutes Hinzufügen desselben Coins ersetzt die Menge. Kurse stammen von Kraken; nur Coins mit einem direkten EUR-/USD-Markt werden unterstützt. Preise werden beim Öffnen und alle fünf Minuten bei sichtbarer Seite aktualisiert. Bei Fehlern wird der letzte Stand kenntlich beibehalten; fehlende Kurse zählen nicht zur Teilsumme.

Rechts neben dem Portfolio steht für jedes gespeicherte Profil eine eigene CS2-Anzeige mit Profilname und Wert. Die Anzeigen stehen nebeneinander und brechen bei wenig Platz um. Ein Klick auf den Wert öffnet dessen SteamAnalyst-Inventar in einem neuen Tab. Jede Anzeige verlinkt direkt das zugehörige SteamAnalyst-Inventar. Das Zahnrad öffnet die Profilverwaltung und Bewertung. Der Direktlink benötigt eine SteamID64 oder einen numerischen /profiles/-Link; bei benutzerdefinierten /id/-Links wird zunächst die Verwaltung geöffnet. Vor dem ersten erfolgreichen Abruf zeigt KH7 „—“. SteamAnalyst kann trotzdem direkt geöffnet werden.

CS2 übernimmt ausschließlich den SA Price-Gesamtwert von der verlinkten SteamAnalyst-Inventarseite. Der Server liest das als SA Price gekennzeichnete value-amount-Feld; CS.Money und Premium-Schätzungen werden ignoriert. Der Wert erscheint wie auf SteamAnalyst in EUR zum EZB-Referenzkurs. Es gibt keine Einzelpreisberechnung und keinen Dateiimport mehr. Der SteamAnalyst-Stand wird angezeigt, wenn er auf der Seite erkennbar ist. Webseitenabrufe werden zehn Minuten zwischengespeichert. Der vorhandene API-Key wird hierfür nicht benötigt und bleibt unveröffentlicht in Supabase Secrets.

Der Dienst cs2-inventory ist im bestehenden Supabase-Projekt bereitgestellt. Er prüft Benutzer und aktive Admin-Sitzung, erlaubt nur feste SteamAnalyst-Inventar-URLs aus numerischen SteamIDs und ruft keine frei eingegebenen URLs ab. Änderungen am Seitenaufbau oder Schutzseiten ergeben einen Fehler statt eines geratenen Werts. Die alten Preis- und Budgettabellen sowie die PHP-Alternative werden von diesem Dienst nicht mehr verwendet.

### Prüfung

`node tests/modules.test.cjs` prüft die Moduloberfläche mit einem simulierten DOM und festen API-Antworten: einmalige Datenübernahme, ausschließlich Online-Schreibvorgänge, Wiederherstellung aller Module auf einem frischen Gerät, Dezimaleingabe, Mengenänderungen, mehrere Profile, Notizfarben, Klappzustände, Drag-and-drop, Löschen, automatische Neuversuche und Kontotrennung. Ergänzend `node --check app.js`, `node --check modules.js` und `git diff --check` ausführen. Die Tests inventory-function.test.cjs prüfen die Erkennung des SA-Price-Feldes, den Ausschluss anderer Werte, Anmeldung, Cache und Fehler. Ein echter Seitenabruf kann wegen Anbieter-Schutzmaßnahmen gesondert scheitern.

## Hostinger-Veröffentlichung

Die statischen Webdateien werden direkt in `public_html` entpackt. Die enthaltene `.htaccess` setzt `index.html` als Startseite. Vorhandene Verzeichnisse wie `public_html/uploads` bleiben dabei unverändert und dürfen beim Hochladen nicht gelöscht werden.

Coin-Icons stammen aus cryptocurrency-icons 0.18.1 (CC0): https://github.com/spothq/cryptocurrency-icons. Die Coin-Liste ist nach Positionswert absteigend sortiert; fehlende Kurse stehen zuletzt. Fehlende Icons lassen das lesbare Coin-Kürzel stehen.

Wertverläufe: `supabase/value-history.sql` anlegen. Die Tabelle speichert den letzten erfolgreich abgerufenen Tageswert pro Konto, Quelle, Währung und Berliner Kalendertag. Vollständige Portfolio-Kurse werden alle fünf Minuten bei sichtbarem KH7 erfasst, Inventarwerte bei erfolgreichen Aktualisierungen. Es läuft kein Hintergrundabruf bei geschlossener Seite. 7-/30-/90-Tage-Ansichten zeigen tatsächliche Tagespunkte; fehlende Tage werden nicht erfunden. Inventaränderungen vergleichen ausschließlich mit einem gespeicherten Wert des exakten Vortags in EUR. Änderungen des Bestands sind Teil des Gesamtwertverlaufs, keine bereinigte Rendite. Es werden keine früheren Tage rückwirkend rekonstruiert. RLS beschränkt Lesen und Schreiben auf das eigene Konto mit aktiver Admin-Sitzung.

Kalender: `supabase/calendar.sql` ausführen. Ein Klick auf das Datum öffnet die Monatsansicht. Termine haben Titel, Datum, optionale Uhrzeit und Notiz; ohne Uhrzeit gelten sie als ganztägig. Alle Einträge liegen im Konto, mit RLS auf Eigentümer und aktive Admin-Sitzung beschränkt. Löschen markiert den Eintrag als gelöscht; Rückgängig stellt den zuletzt gelöschten Termin wieder her. Die Monatsansicht lädt beim Öffnen/Wechseln neu. `node tests/calendar.test.cjs` prüft Terminverwaltung, Monatswechsel, Wiederherstellung auf anderen Geräten, Kontotrennung, Fehler und Datumseingaben.


Das BVB-Modul verwendet Daten von [OpenLigaDB](https://www.openligadb.de/) unter der [Open Database License (ODbL)](https://www.openligadb.de/lizenz).

Die SVGs in `images/bvb` werden direkt mit der Seite ausgeliefert. Die Wappen von [SC Paderborn 07](https://commons.wikimedia.org/wiki/File:SC_Paderborn_07_Logo_new.svg) und [1. FC Union Berlin](https://commons.wikimedia.org/wiki/File:1._FC_Union_Berlin_Logo.svg) stammen von Wikimedia Commons. [FootyLogos.com](https://www.footylogos.com/competition/bundesliga) ist die Quelle der übrigen 16 Bundesliga-Wappen, der Logos für [Aston Villa](https://www.footylogos.com/logos/aston-villa) und [AEK Athen](https://www.footylogos.com/logos/aek-athens) sowie der drei Wettbewerbslogos. Die Marken gehören den jeweiligen Rechteinhabern.

Sabah verwendet das Wappen der [offiziellen Vereinsseite](https://sabahfc.az/). Für weitere Gegner und als Ersatz bei Ladefehlern verwendet das Modul die HTTPS-Bilder oder eingebetteten PNG-, JPEG- und WebP-Bilder aus OpenLigaDB. `node tests/bvb.test.cjs` prüft Spielauswahl, Bilder, Tabelle und automatische Aktualisierung.
