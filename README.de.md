# Vier-Fächer-Fehlerheft

<!-- locale-links:start -->
[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md)
<!-- locale-links:end -->

> **Anleitung zur aktuellen Website** — Die Lernhilfe umfasst vier Fächer. Registrierung, Anmeldung und kontobasierte Cloud-Synchronisierung sind noch nicht freigeschaltet. Lernen ist ohne Konto möglich. Die Aufgabenbank enthält 15.010 Aufgaben und 118 Lösungsvorlagen; die vollständige Abdeckung in zehn Sprachen ist noch in Entwicklung.

## Schnellstart

1. **[https://lanzaihua.github.io](https://lanzaihua.github.io)** — Öffnen Sie die Online-Website. GitHub Pages wird über Actions aus dem Hauptbranch veröffentlicht. Lokal führen Sie `npm run build` aus und öffnen `dist/index.html`.
2. Wählen Sie ein Fach und erfassen Sie eine fehlerhaft gelöste Aufgabe manuell oder mit KI-Unterstützung.
3. Lösen Sie die Aufgabe zunächst selbst. Vergleichen Sie anschließend Musterlösung, ausführliche Erläuterung und Vorlage. Üben Sie ähnliche Aufgaben aus der Aufgabensammlung.

Versionsverlauf: [Release](https://github.com/lanzaihua/lanzaihua.github.io/releases/tag/v2027.01.02) · [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip).

Diese Ausgabe behält die einzige Tagesversion v2027.01.02 bei und enthält die folgenden Änderungen vom 2027-01-02. Tatsächliche Veröffentlichungszeit, Downloads und Prüfsummen stehen im GitHub-Release. Der Website-Build steht im obigen Abzeichen. Die ausführliche Anleitung wird aus dieser README erzeugt und innerhalb der Hauptwebsite geöffnet.

| Geeignet für | Enthalten | Datenspeicherung |
|---|---|---|
| Hochschulalgebra, Analysis, analytische Geometrie und Wirtschaft: Fehlernachbereitung und Prüfungsvorbereitung | **118** Lösungsvorlagen · **8350** prüfungsähnliche Aufgaben (davon 100 ergänzende Wirtschaftsaufgaben) + **1876** Lehrbuchaufgaben + **4784** Übungsbuchaufgaben · gemeinsames Notizbuch | Standardmäßig IndexedDB; JSON-Sicherungen exportieren/importieren |

## Vier Fächer

| Fach | Hauptthemen | Vorlagen | Aufgabenbank |
|---|---|---:|---:|
| Höhere Algebra | Determinanten, Matrizen, lineare Gleichungssysteme, Vektorräume, lineare Abbildungen, Eigenwerte, quadratische Formen, euklidische Räume | 52 | 2429 |
| Mathematische Analysis | Grenzwerte, Stetigkeit, Ableitungen, Integrale, Reihen, mehrdimensionale Analysis, Kurven- und Flächenintegrale | 29 | 8352 |
| Analytische Geometrie | Vektoren und Koordinaten, Ebenen und Geraden im Raum, Zylinder, Kegel, Rotationsflächen, Kegelschnitte und Quadriken | 13 | 1241 |
| Westliche Wirtschaftslehre | Angebot und Nachfrage, Elastizität, Konsumenten, Produzenten, Kosten, Marktstruktur, Marktversagen, BIP, IS–LM, AD–AS, Arbeitslosigkeit, Inflation, Wachstum | 24 | 2988 |
| **Gesamt** | | **118** | **15010** |

Jedes Fach hat ein eigenes Heft, eigene Nummerierung, Kapitel, Vorlagen und Aufgabenbank.

## Funktionen

### Fehler erfassen

- Jedes Heft hat eindeutige Kennungen wie <code>A-001</code> für Algebra, <code>M-001</code> für Analysis, <code>G-001</code> für Geometrie und <code>E-001</code> für Wirtschaftslehre.
- Erfassen Sie Originalaufgabe, prüfungsgerechte Lösung, ausführliche Analyse, Antwort, Vorlage, Kapitel, Lernziele, Schwierigkeit und Fehlerursache.
- Der Lernstand aktualisiert die Statistiken der Startseite und des Fachs.
- Nach Stichwort, Kapitel, Ursache, Vorlage, Schwierigkeit oder Status filtern. Einträge bearbeiten, löschen oder zum Lesen ausklappen.

### Vorlagen und Aufgabenbank

- 118 Vorlagen nach Fach und Kapitel durchsuchen oder über den Kapitelindex direkt aufrufen.
- Jede Vorlage nennt Erkennungsmerkmale, bevorzugte Methode, Lösungsschritte und typische Fehler.
- 8350 prüfungsnahe Aufgaben (darunter 100 Zusatzaufgaben zur Wirtschaftslehre), 1876 Lehrbuchübungen und 4784 Aufgaben aus Übungssammlungen. Aufklappen zeigt Musterlösung, Analyse, Antwort, Schlüsselschritte und Fehlerquellen.
- Markdown-Quelltext kopieren oder schreibgeschützte Links für Vorlagen, Aufgaben und Fehler erstellen.
- Die gemeinsame Zeichenfläche unterstützt Punkte, Strecken, Geraden, Kreise, Polygone, Vektoren, Funktionen, Parameterkurven, Kegelschnitte, Gebiete und Text. Abbildungen lassen sich in Aufgaben, Lösungen, Analysen, Fehler, Klausuren, Prüfungen und Freigaben einfügen. DOCX bettet PNG-Dateien ein. Die 8350 Basisaufgaben folgen je Kapitel und Stufe von 1–5★ einer Quote von 10 geschlossenen Aufgaben, 10 Lückentexten und 10 offenen Aufgaben. Im Grundbestand sind 100 Zusatzaufgaben zur Wirtschaftslehre enthalten. Die 1876 Lehrbuchübungen und 4784 Sammlungsaufgaben zählen separat.
- Analysisübungen zu Kapitel 1–23 wurden von Seitenbildern erfasst. Die Sammlung von Demidowitsch umfasst 3861 Aufgaben mit Originalnummern, davon 273/820 aus Band 1 sowie alle rekonstruierbaren Aufgaben aus Band 2–6. Algebraaufgaben sind den Lehrbuchnummern zugeordnet. Lernhilfen und ausgewählte Übungen enthalten die rekonstruierbaren Aufgaben. Die [Abdeckungsmatrix](docs/audit/BANK-INGEST-COVERAGE.md) führt jede Quelle auf.

### Gemeinsamer Notizbereich

- **Handschriftliche Hefte** bieten Stifte, Textmarker, Radierer, gerade Linien, Lasso, 10 Papiersorten, mehrere Seiten, Text und Bilder.
- **Wissensnotizen** unterstützen Markdown, <code>[[Links]]</code>, Rückverweise, Schlagwörter, Volltextsuche und einen Beziehungsgraphen.
- **Gemeinsame Suche** umfasst Alles, Hefte und Wissensnotizen.
- **Intelligentes Scannen** bietet automatischen Zuschnitt, Filter, Drehung, fortlaufendes mehrseitiges Scannen, OCR und PDF-Export nach dem Speichern.
- **Datenaustausch** macht Bilder und PDFs zu Seiten, exportiert PNG/PDF und übernimmt Daten in JSON-Sicherungen.

### KI-gestützte Erfassung

Modell einrichten und Aufgabe eingeben oder als Bild hochladen. Gemeinsam entstehen prüfungsgerechte Lösung, ausführliche Erklärung, Antwort, vier Vorlagenabschnitte und 1–2 Varianten.

- In den Einstellungen stehen OpenAI-kompatible Schnittstellen, DeepSeek (einschließlich der älteren Harness-Konfiguration), Claude, Gemini, Grok, Qwen und Moonshot Kimi zur Wahl. Die tatsächliche Verfügbarkeit hängt von Berechtigungen, Region und Netzverbindung ab.
- Bei optionaler Diagnose bestimmt das Modell zuerst den fehlerhaften Schritt, das Grundproblem, Korrektur und Vorbeugung. Danach folgt die Musterlösung.
- DeepSeek-Hinweise verwenden die offiziellen Spitzenzeiten an Arbeitstagen von 09:00–12:00 und 14:00–18:00. Wochenenden und gesetzliche Feiertage gelten ganztägig als Nebenzeit.
- Zu Spitzenzeiten Aufgaben und Bilder lokal vormerken und später zur Nebenzeit senden.
- Neue Fehler können in die lokale Ergänzungswarteschlange aufgenommen werden; sie bleibt beim Schließen erhalten und wird beim erneuten Öffnen fortgesetzt.



### Prüfungsvorbereitung

- In der Lernstatistik ein Fach nach Fehlerursache oder Kapitel öffnen und mit „Erneut üben“ die gefilterten Treffer bearbeiten. Fortschritt gilt nur für diese Runde. Tagesbestätigungen gehören zum Lernplan.
- Bei der Einzelwiederholung erscheinen Aufgabe und Originalabbildungen. Schreiben Sie Antwort oder Herleitung vor dem Aufklappen der Erklärung. Vergleichen Sie den Versuch mit ursprünglichem Fehler und Musterlösung. Bewerten Sie sich anhand des nächsten Termins je Stufe. Entwürfe bleiben für diese Runde erhalten.
- Lernplan, Klausurerstellung und Probeprüfung haben eigene Zugänge. Kapitel und Prüfungstermine bestimmen tägliche Lernziele, Lehrbuchabschnitte, sämtliche Antwortvorlagen, Beispiele mit Musterlösungen, Vorlagen, Analysen und Fehlerquellen sowie Merkhilfen und Prüfungstipps.
- Bei eingerichteter KI ordnet „Mit KI anpassen“ die Tageseinheiten nach Kapiteln, Termin und Dauer. Die lokale Bank prüft Kapitel, Vorlagen und Kennungen. Bei Fehler oder Zeitüberschreitung bleibt der lokale Plan. Ein Klick stellt ihn wieder her.
- Fehler und Bankaufgaben zum Lernmaterial hinzufügen. Klausuren nach Dauer und Kapiteln auswählen. Die intelligente Verteilung begrenzt geschlossene Aufgaben auf 7 Punkte, gewichtet offene nach Schwierigkeit und ergibt 100 Punkte. Manuelle Anpassung möglich.
- Aufgaben, Antworten und Punkte online bearbeiten. Aufgaben umsortieren, ergänzen oder entfernen.
- Markdown + LaTeX stellt von der KI festgestellte Fehler, Schlüsselschritte, Fehlerquellen und eigene Antworten dar. Fehlereinträge behalten Optionen, falsche Auswahl, Antworten und Schwierigkeiten ohne sichtbares $$...$$. Handschrift begleitet die Aufgabe als PNG auf weißem Grund und wird vor der Bewertung transkribiert. Unleserliche Arbeiten werden vorsichtig beurteilt.
- DOCX exportieren oder über „Drucken“ als PDF speichern.

### Schreibregeln

- **Fachinhalte** wie Aufgaben, Beweise, Lösungen, Analysen, Vorlagen und Begriffe sachlich, präzise und zurückhaltend formulieren. Lehrbücher und Zeitschriften der Zielsprache beachten. Umgangssprache, spielerische Wendungen, Ausrufe und Emoji vermeiden.
- **Begrüßungen, Erinnerungen und Rückfragen** sollen in Hinweisen, Bestätigungen und Leeransichten freundlich und konkret sein. Befehle, Schuldzuweisungen und übertriebene Versprechen vermeiden.
- Oberflächenübersetzung und KI-Generierung folgen denselben Sprachregeln; der Übersetzungscache hat Version 11.

### Daten, Sicherungen und Sprachen

- Ohne selbst betriebenen Synchronisierungsdienst bleiben Lerndaten in diesem Browser; exportieren Sie eine Sicherung vor Gerätewechsel oder Löschen der Websitedaten. Lange und kurze Freigabelinks sind unabhängig vom Konto; Inhaber eines öffentlichen Links können geteilte Inhalte lesen. Konfigurieren Sie Ihren KI-Dienst und Schlüssel selbst; Gebühren sind möglich. Prüfen Sie Antworten. Cloud-Schlüssel, Papierkorb und die zugehörigen Rechtsfassungen für Konten sind noch nicht freigegeben.
- JSON-Sicherungen enthalten standardmäßig eigene Fehler, Vorlagen, Aufgaben, Notizen und Einstellungen. Die Seite liefert 15010 integrierte Aufgaben und 118 Vorlagen. Diese fehlen in Sicherungen und werden beim Import nicht zurückgesetzt. Eigene Daten zusammenführen oder ersetzen.
- Sicherungen in der aktuellen Sprache übersetzen Inhalte gemäß bestehender Konfiguration vorab und exportieren komprimierte .json.gz-Dateien.
- Vereinfachtes Chinesisch ist eingebaut, traditionelles Chinesisch teilweise. Für die übrigen acht Oberflächensprachen sind konfigurierte KI-Generierung und Caching nötig; ohne KI bleibt vereinfachtes Chinesisch nutzbar. Die Sprachauswahl bleibt erhalten; Oberfläche, Aufgabenbank, Anleitung, Notizen und Dialoge nutzen den v11-Cache.
- Die ausführliche Anleitung in der App, README und Versionshinweise bieten zehn integrierte Sprachen, die unabhängig und ohne KI auswählbar sind. Exakt übereinstimmende Versionsmeldungen nutzen dieselben Übersetzungen. Die zehnsprachige Abdeckung weiterer Ansichten, Aufgaben, Lerninhalte und eigener Inhalte ist noch nicht vollständig.

- GitHub Pages benötigt beim ersten Besuch eine Verbindung. IndexedDB speichert Aufgaben je Fach, aktualisiert sie bei Buildwechsel und kann offline den vorigen Bestand nutzen. Lehrbuch-Skills werden beim ersten Lehrbuchbedarf der Begriffssuche oder KI geladen. Die Einzeldatei enthält sie bereits.

## Oberfläche

<p align="center"><sub>Übersicht · Notizen · Vorlagen · Richtlinien</sub></p>

<table>
<tr>
<td width="50%"><img src="assets/v2/20261127-overview.png" alt="Übersicht" width="100%"><br><sub><b>Übersicht</b> · Kapitel, Lernstand und Fehlerursachen</sub></td>
<td width="50%"><img src="assets/v2/20261127-notes.png" alt="Notizen" width="100%"><br><sub><b>Notizen</b> · Handschrift und Markdown-Wissensnotizen</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/v2/20261127-templates.png" alt="Vorlagen" width="100%"><br><sub><b>Vorlagen</b> · Kapitelindex und zweispaltige Karten</sub></td>
<td width="50%"><img src="assets/v2/20261127-guide.png" alt="Richtlinien" width="100%"><br><sub><b>Richtlinien</b> · Fünf Grundregeln, Nummerierung und Wiederholungsabstände</sub></td>
</tr>
</table>

<p align="center"><img src="assets/v2/20261127-final.png" alt="Prüfungsvorbereitung" width="860"><br><sub><b>Prüfungsvorbereitung</b> · Pläne, Klausuren und Prüfungen mit Zeitlimit</sub></p>

<p align="center"><img src="assets/v2/20261127-welcome.png" alt="Erster Hinweis" width="820"><br><sub><b>Erster Besuch</b> · Einmaliger Hinweis bei fehlender KI-Einrichtung</sub></p>

## Bildschirmgrößen

| Gerät | Ansichtsbereich | Layout |
|---|---|---|
| Smartphone | 390 × 844 | Eine Spalte, kompakte Leiste, umbrechende Aktionen, eingeklappte Bankfilter und im Dialog scrollbarer Inhalt |
| Tablet hochkant | 834 × 1112 | Ausgeblendete Seitenleiste, Einstellungsbreite 780 und zweispaltiger Verlauf |
| Tablet quer | 1112 × 834 | Einstellungsbreite 860 und zweispaltiger Verlauf |
| Desktop | 1440 × 1000 | Begrenzte Inhaltsbreite, Einstellungsbreite 860 und zwei Verlaufsspalten bei Breite 860 |

Lange Formeln scrollen im eigenen Bereich, ohne die Seite zu verbreitern. Auf Smartphones werden Zeilen in Richtlinien und Statistik zu Karten ohne seitliches Ziehen.

<details>
<summary><b>Befehle zur Prüfung responsiver Layouts</b></summary>

    npm ci
    npx playwright-core install --with-deps chromium
    npm run qa:responsive

In acht Ansichtsgrößen Startseite, Übersichten, Fehler, Vorlagen, Bank, Richtlinien, Notizen, Prüfungsvorbereitung, Einstellungen und Verlauf prüfen. Fachlinks, Quellen, Kapitel und Abschnitte, Prüfungsdialog zur Kapitelwahl, Notizerstellung und Import und Export von Sicherungen ausprobieren.

</details>

## Daten und Datenschutz

Ohne selbst betriebenen Synchronisierungsdienst bleiben Lerndaten in diesem Browser; exportieren Sie eine Sicherung vor Gerätewechsel oder Löschen der Websitedaten. Lange und kurze Freigabelinks sind unabhängig vom Konto; Inhaber eines öffentlichen Links können geteilte Inhalte lesen. Konfigurieren Sie Ihren KI-Dienst und Schlüssel selbst; Gebühren sind möglich. Prüfen Sie Antworten. Cloud-Schlüssel, Papierkorb und die zugehörigen Rechtsfassungen für Konten sind noch nicht freigegeben.

## Verwaltung und Zeit

Mitteilungen und Verwaltung sind von privaten Lerndaten getrennt; nur autorisierte Administratoren können Verwaltungsfunktionen nutzen. Mitteilungen werden in zehn Sprachen übersetzt, mit einem serverseitigen Tageslimit; der Administrator prüft und veröffentlicht selbst. Die Anzeige verwendet die Gerätezeitzone, Sicherheit und Ablauf die Serverzeit, Repository-Daten die Pekinger Zeit.

## Versionsverlauf

### 2027-01-02 · Notizen und Anleitung

**11 Einträge · 11 Gruppen**

Verbessert die Speicherbestätigung für Wissensnotizen, die ausführliche Anleitung und Mitteilungsübersetzung. Kontosynchronisierung bleibt geschlossen.

| Gruppe | Änderungen |
|---|---|
| **Darstellung** | Verwaltungszentrum und ursprünglicher Mitteilungszugang unterstützen System-, helle und dunkle Darstellung. Sitzungen und Übersetzungsentwürfe bleiben beim Wechsel erhalten; die Darstellungseinstellung wird lokal gespeichert. |
| **Übersetzungskontingent** | Zeigt serverbestätigte Restversuche und die nächste Rücksetzzeit in der Gerätezeitzone. Bei erschöpftem Kontingent ist automatische Übersetzung deaktiviert, manuelle Eingabe bleibt möglich. Aktualisieren erhält Entwürfe. Tageslimit und öffentliche Kontodienste bleiben unverändert. |
| **Verwaltung** | Nach Prüfung der Administratorsignatur stehen acht Module bereit: Mitteilungen verwalten, Mitteilungsstatus, Mitteilungsprotokoll, Versionen und Aufgabenbank, öffentliche Dienstprüfung, Wartungssteuerung, Wartungsaudit und Bankstrukturprüfung. Wartung pausiert nur neue Veröffentlichungen und automatische Übersetzung, nicht Lesen veröffentlichter Mitteilungen oder Notfallwiderruf. Kein Zugriff auf private Konten, Fehler oder API-Schlüssel. |
| **Mitteilungsübersetzung** | Das Mitteilungsbackend nutzt ein neues Übersetzungsmodell und prüft die Ergebnisse in zehn Sprachen streng. Das bisherige serverseitige Tageslimit bleibt bestehen; Administratoren prüfen und veröffentlichen selbst. |
| **Notizen speichern** | Wissensnotizen unterscheiden Speichern, gespeichert und noch nicht gespeichert. Beim Notizwechsel, Rückkehr zur Bibliothek oder Ausblenden der Seite wird sofortiges Speichern versucht. Bleibt die Schreibbestätigung aus, Seite geöffnet lassen. Dies bestätigt lokale Speicherung, keine Cloud-Synchronisierung. |
| **Interne Anleitung** | Die Detailbeschreibung unter Konventionen nutzt eine interne Leseseite aus derselben Repository-README. Nur dort ist das GitHub-Original verlinkt, nicht direkt auf der Startseite. |
| **Korrektur des Anleitungszugangs** | Die ausführliche Einführung an ihrer ursprünglichen Position und im ursprünglichen Stil auf der Startseite sowie der Zugang unter Richtlinien öffnen einen Dialog innerhalb der Website, ohne zu einer separaten Seite zu wechseln. Die Anleitung stammt direkt aus der README des Repositorys; ihr einziger Link zur GitHub-README befindet sich in der Anleitung. |
| **Dokumentation in zehn Sprachen** | README und Versionshinweise enthalten vereinfachtes und traditionelles Chinesisch, Englisch, Deutsch, Französisch, Japanisch, Koreanisch, Spanisch, Portugiesisch und Russisch mit unabhängiger Sprachauswahl innerhalb der Website. Alle historischen Änderungsgruppen wurden mit der Quelle abgeglichen. Die Kontosynchronisierung bleibt geschlossen. |
| **Navigationskorrekturen** | Behebt Abweichungen zwischen URL und angezeigter Seite beim langsamen Laden der Aufgabenbank oder bei lokalen Aktualisierungen aus einem anderen Tab. Der Leitfaden ändert die URL nicht mehr; Freigabeverwaltung, Fachnavigation, Zurück/Vor und Neuladen behalten die zugehörige Seite bei. |
| **Aufgabenbank und Grafiken** | Korrigiert Herleitungen und Randkonvergenz bei neun Potenzreihenaufgaben MA-6582–MA-6590 und ergänzt exakte Funktions- und Partialsummenkurven. Aufgaben und Antworten bleiben unverändert; nur Lösungen und Grafiken werden verbessert. |
| **Integrierte Aufgabenübersetzungen** | Ergänzt geprüfte Inhalte in zehn Sprachen für 843 Aufgaben mit exakt übereinstimmenden Quellprüfsummen. Unterstützt Anzeige, Suche, Lösungen, Markdown-Kopie, Teilen per Langlink und Offline-Lesen. Ohne geprüfte Übersetzung bleibt der Originaltext ausdrücklich gekennzeichnet. Originalaufgaben, Antworten, Produktionskonten und Synchronisierungsbackend bleiben unverändert. |

<details>
<summary>Frühere Versionen · 37</summary>

### 2027-01-01 · Datum und Synchronisierungsstatus

**3 Einträge · 3 Gruppen**

Korrigiert Datums- und Synchronisierungshinweise und ergänzt einen separaten Mitteilungszugang nur für autorisierte Administratoren.

| Gruppe | Änderungen |
|---|---|
| **Datum** | Für reine Datumsangaben wird keine Uhrzeit erfunden. Neu eingegebene ausdrückliche Uhrzeiten werden aus der Gerätezeitzone in ISO-Zeit umgerechnet und bezeichnen geräteübergreifend denselben Zeitpunkt. Bekannte historische Daten bleiben unverändert. |
| **Synchronisierung** | Die Hauptseite weist ausdrücklich darauf hin, dass Kontosynchronisierung noch geschlossen ist. Die Fußzeile meldet nicht mehr ständig lokale Speicherung; selbst betriebene Synchronisierung zeigt ihren tatsächlichen Status. Keine Freischaltung von Registrierung oder Kontosynchronisierung und keine Backendänderung. |
| **Mitteilungen** | Der separate Zugang /admin ist autorisierten Administratoren vorbehalten, entspricht dem Design der Hauptseite und trennt Mitteilungsverwaltung, Betriebsstatus und Protokolle. Zehnsprachige manuelle Eingabe, Prüfung, Veröffentlichung und Widerruf ohne Zugriff auf private Nutzerdaten. Der alte Zugang bleibt kompatibel; nur vorregistrierte Administratoren besitzen Zugangsdaten, öffentliche Seiten erstellen keine. Mitteilungen gelten sofort oder geplant; nach eindeutiger Ablehnung bearbeiten und erneut versuchen. Ein kostenloses Modell übersetzt in zehn Sprachen, erhält den Originaltext, teilt lange Inhalte, erklärt Fehler und schützt Entwürfe. Administratoren prüfen jede Übersetzung vor Veröffentlichung. Mitteilungen haben eine eigene Kategorie. |

### 2026-12-09 · Gezielt nach Fehlerursache üben und Lernziele selbst prüfen

**5 Einträge · 5 Gruppen**

Aus der Lernstatistik lassen sich Aufgaben nach Fehlerursache oder Kapitel einzeln wiederholen. Neu sind 3 vorrangige Aufgaben und Selbsttests zum selben Thema in der Analysis.

| Gruppe | Änderungen |
|---|---|
| **Fehler kennzeichnen** | Öffnen Sie einen Eintrag und markieren Sie die Ursache. Jedes Fach bietet gängige Schlagwörter. Statistik und Filter berücksichtigen fachspezifische und importierte Kennzeichnungen sowie Aufgaben ohne Zuordnung. |
| **Aus der Statistik üben** | Öffnen Sie die Fehler eines Faches über die Ursachen- oder Kapitelverteilung. Bearbeiten Sie die Treffer einzeln. Gleichnamige Kapitel zählen je Fach getrennt. Nach der Runde erscheint der ursprüngliche Filter. |
| **Lösungen vergleichen** | Schreiben Sie vor dem Einblenden des früheren Fehlers, der Abbildung und der Musterlösung Ihre Antwort oder Herleitung auf. Die vier täglichen Bewertungsstufen zeigen den voraussichtlichen nächsten Termin. |
| **Die wichtigsten 3 Aufgaben** | Der Tagesplan stellt bis zu 3 am frühesten fällige Fehler voran. Übersprungene Aufgaben und solche außerhalb der Runde bleiben in der Warteschlange. |
| **Selbsttest zum Lernziel** | Wählen Sie unter einer Analysis-Erklärung eine weitere Aufgabe zum selben Lernziel. Fehlt ein Treffer, erscheinen keine anderen Themen des Kapitels. Antworten bleiben zunächst verborgen. Die Bewertung ändert weder Lernstand noch Zeitplan der Ausgangsaufgabe. |

<img src="assets/v2/20261209-changelog.png" alt="Änderungen und eingeklappter Verlauf" width="820">

### 2026-12-07 · Schnellerer Start und korrigierte Aufgaben

**3 Einträge · 3 Gruppen**

Die Onlinefassung lädt Lehrbuchpakete bei Bedarf. 6 Algebraaufgaben und die Angaben zur Abdeckung wurden überarbeitet.

| Gruppe | Änderungen |
|---|---|
| **Erster Aufruf** | GitHub Pages lädt Lehrbuchpakete bei der ersten Wissenssuche oder KI-Funktion mit Lehrbuchbedarf. Die Einzeldatei enthält sie weiterhin. |
| **Korrekturen** | Bei 6 Aufgaben der höheren Algebra wurden Voraussetzungen ergänzt, mehrdeutige Auswahlfragen geklärt und Lösungen sowie Erläuterungen angepasst. |
| **Abdeckung** | Band 1 von Demidowitsch enthält 273 Aufgaben mit Originalnummern. Die rekonstruierbaren Aufgaben der Bände 2–6 sind erfasst. |

### 2026-11-30 · Wiederholung nach Datum und Korrekturen beim Teilen

**7 Einträge · 7 Gruppen**

Pläne und fällige Fehler lassen sich nach Datum ansehen. Doppelte Meldungen entfallen. Links, Rückmeldungen beim Teilen und Navigation im Fehlerheft wurden verbessert.

| Gruppe | Änderungen |
|---|---|
| **Gemeinsame Wiederholung** | Gerätedatum bestimmt Tagesplan und fällige Fehler. Zunächst ist nur heute geöffnet. Andere Termine und kommende Aufgaben erscheinen nach Datumswechsel. Pro Seite höchstens 8 Fehler. Kapitelverweise und Planeinstellungen sind eingeklappt. |
| **Meldungen** | Weitere Änderungen desselben Tages aktualisieren die vorhandene Meldung. Vier Kategorien lassen sich per Tastatur filtern. Gelöschte Versionshinweise bleiben nach Neuladen entfernt, bis neue Änderungen vorliegen. |
| **Teilen** | Kurzlinks umgehen veraltete Browserkopien. Beim schnellen Wechsel überschreiben verspätete Antworten weder aktuelle Freigabe noch Prüfergebnis. Lesevorschau und Import sind getrennt. Scheitert das Kopieren, ist manuelles Kopieren möglich. Die Bestätigung nennt den tatsächlichen Speicherstand. Bei Zeitüberschreitung des Antwortinhalts wird der Kurzlink erneut abgerufen. |
| **Start** | Zuerst erscheinen Startseite und vier Fächer. Die tatsächlichen Zahlen folgen nach Laden der Aufgabenbank. |
| **Doppelte Prüfungsaufgaben** | Standardklausuren vergleichen Aufgabentexte über Antwortformate hinweg, um Wiederholungen zwischen Auswahl- und offenen Aufgaben auszuschließen. |
| **Lokaler Dienst** | Auch ohne Auflistung der Netzwerkschnittstellen bleibt lokaler Zugriff möglich. Rechnernamen unbekannter Herkunft werden weiterhin abgewiesen. |
| **Fehlerliste** | Fehlerhafte Kennungen in Links verhindern nicht mehr das Öffnen und Durchsehen der Liste. |

### 2026-11-29 · Kurzlinks wieder verfügbar und neue Wiederholungsliste

**8 Einträge · 8 Gruppen**

GitHub Pages und Kurzlinks wurden wiederhergestellt. Verbesserungen betreffen die Verwaltung kurzer und langer Links, Wiederholungen, Prüfungsnavigation und Wissensgraphen.

| Gruppe | Änderungen |
|---|---|
| **Kurzlinks** | Nach Umstellung von GitHub Pages auf Actions ist der Hauptzugang wieder offen. Kurzlinks nutzen eine HTTPS-API. Bei der Erstellung gelten zeitlich begrenzter Arbeitsnachweis, serverseitige Signatur- und Herkunftsprüfung sowie Anfragelimits. |
| **Gültigkeit** | Wählbar sind feste oder eigene Fristen von 10 Sekunden bis 3 Jahren und dauerhafte Links. Die Erstellung zeigt den Ablauf an. Widerruf unter Meine Freigaben. |
| **Prüfung** | Vor dem Hochladen erscheinen Prüfstatus, Build-Kennung und Widerrufshinweise. Alte Millisekundenwerte werden vor der Statusprüfung vereinheitlicht. Netzwerkfehler erlauben erneute Versuche. Abgelaufene oder widerrufene Freigaben verbergen den Import. |
| **Meine Freigaben** | Nach Linklänge filtern und nach Ansicht zur ursprünglichen Liste zurückkehren. Lange Links benötigen keinen Upload. Auf einem anderen Gerät die vollständige Adresse öffnen. |
| **Wissensgraph** | Lange Beschreibungen umbrechen, Fächer erhalten eigene Legendenfarben. Dichte Graphen zeigen weniger abgeleitete Kanten und behalten ausdrückliche Wikilinks. |
| **Prüfungsnavigation** | Sprünge berücksichtigen die tatsächliche Höhe der fixierten Kopfzeile, damit der Aufgabentext sichtbar bleibt. |
| **Wiederholung** | Heute fällige und überfällige Fehler erscheinen mit Einzelbewertung und Tageszielen. Vier Stufen bestimmen das nächste Intervall. |
| **Sicherheit** | Farben von Graphen und Heften sowie Bildadressen in Dokumenten werden geprüft. Strengere Regeln für Maskierung beim Bauen, Cache-Schreibvorgänge und CI-Abhängigkeiten. |

### 2026-11-28 · Kurzlinks und Abbildungen

**5 Einträge · 5 Gruppen**

Sieben Inhaltstypen unterstützen optionale Kurzlinks mit 9 Zeichen. Neu sind Zeichnungen und Wissensgraphen. Verbessert wurden Dublettenprüfungen bei KI-Erfassung und Klausuren, untere Prüfungsaktionen und Meldungsfilter. 262 Tests bestanden. Die Veröffentlichung dieser Fassung über Pages stand noch aus.

| Gruppe | Änderungen |
|---|---|
| **Freigabelinks** | Links zu Bankaufgaben, Fehlern, Vorlagen, Übungsklausuren, Prüfungsprotokollen, handschriftlichen Heften und Wissensnotizen kopieren. Komprimierte URL-Inhalte öffnen Aufgaben, Lösungen, Klausuren oder Hefte schreibgeschützt und unabhängig von der IndexedDB des Absenders. Sie enthalten keine KI-Schlüssel und speichern keine Besucherdaten. |
| **Kurzlinks** | Alle sieben Typen unterstützen 9 Zeichen. Nach ausdrücklicher Zustimmung gelangen komprimierte Inhalte an Cloudflare Worker und D1 zum geräteübergreifenden Lesen. Der Widerrufscode bleibt lokal. Ein Widerruf löscht die Nutzdaten sofort aus der Cloud. Ohne Konfiguration bleiben nur lange Links aktiv. |
| **Zeichnungen** | Alle Fächer unterstützen Punkte, Strecken, Geraden, Kreise, Polygone, Vektoren, Funktionen, Parameterkurven, Kegelschnitte, Gebiete und Text. Abbildungen sind in Aufgaben, Musterlösungen, Analysen, Fehlern, Klausuren, Prüfungen und Freigaben möglich. DOCX bettet PNG ein. Die dreistufige Einführung lässt sich in den Einstellungen wiederholen. Bei den ersten 11 Beispielen zu Kegelschnitten, Analysisfunktionen und IS–LM wurden Gleichungsresiduen geprüft. 6 neue 3D-Drahtmodelle von Quadriken, darunter Rotationsparaboloid, Kegel, zweischaliges Hyperboloid sowie elliptische und hyperbolische Paraboloide, erhöhen die Zahl der 3D-Flächenaufgaben auf 8. |
| **Wissensgraph** | Notizen leiten Beziehungen aus Fächern, Kapiteln, 574 Lernzielen und Schlagwörtern ab. Explizite [[Wikilinks]] bleiben gerichtet. Für abgeleitete Kanten braucht es gemeinsame Lernziele, Kapitel, Tags oder starke Textähnlichkeit. Das Fach allein genügt nicht. Knoten ordnen sich um Beschriftungen an. Ziehen, per Mausrad zoomen, per Klick Belege anzeigen und per Doppelklick öffnen. Mobil öffnet sich die Zeichenfläche direkt mit einem Rückweg zum Editor. |
| **Bedienung** | Alle sieben Freigabetypen lassen sich mit einem Klick in die passende Bibliothek übernehmen. Integrierte Dubletten werden abgewiesen. Aufgaben zwischen Fehlerheft und Bank übertragen. KI-Erfassung und Klausurerstellung entfernen zuerst Aufgabentexte mit über 50% Ähnlichkeit. Untere Prüfungsaktionen erhalten Randabstand. Bei 360px stehen vier Filter im 2×2-Raster. Tagesänderungen aktualisieren vorhandene Gruppen in einer Meldung ohne erneuten Versand. Einstellungen ergänzen Zeichnen und Notizen. Hinweise stehen wieder richtig. Beide Notizarten übernehmen Zeichnungen direkt. Die 3D-Bank umfasst 8 Flächenaufgaben (GE-TX201/GE-TX188 und 6 Quadriken). |

<img src="assets/v2/20261128-changelog.png" alt="Freigabe, Zeichenfläche und Graphen" width="820">

### 2026-11-27 · Ergänzungen aus Band eins und Abschluss der Erfassung

**1 Einträge · 1 Gruppen**

Die Bank erreicht 15010 Aufgaben. 102 Ergänzungen aus Demidowitsch Band 1 erhöhen den Stand in Band 1 auf 273/820. Einzel- und Schwierigkeitsprüfung ergaben 0 Beanstandungen. 232 Tests bestanden.

| Gruppe | Änderungen |
|---|---|
| **Band 1** | Bei Demidowitsch stieg der Umfang von 171 auf 273 von 820 Aufgaben. Die 273 enthalten 102 Ergänzungen. Nur exakte Dubletten und nicht rekonstruierbare OCR-Stellen entfielen. Erläuterungen kennzeichnen Druckfehler im Original. |

<img src="assets/v2/20261127-changelog.png" alt="Ergänzungen zu Band eins und zur Aufgabenbank" width="820">

### 2026-11-22 · Meldungen, Schwierigkeit und Abschluss der Aufgabenerfassung

**9 Einträge · 9 Gruppen**

Die Bank erreicht 14908 Aufgaben mit 168 ausgewählten Algebraübungen, 3 Ergänzungen aus dem Begleitbuch und 1314 Aufgaben aus Demidowitsch 5–6 (3759 in sechs Bänden). Filter, Sterne, KI-Protokolle und DOCX korrigiert. Einzelprüfung abgeschlossen, 231 Tests bestanden.

| Gruppe | Änderungen |
|---|---|
| **Sechs Bände** | Bände 5–6 mit Seitenbildern verglichen. Hinzu kamen 1314 Aufgaben (753 aus Band 5 und 561 aus Band 6), insgesamt 3759. Dubletten übersprungen, Druckfehler erläutert. |
| **Aufgabenauswahl** | Die dritte Auswahl zur höheren Algebra ergänzt 168 Beispiele nach Prüfung aller zehn Kapitel. Dubletten und unvollständige OCR wurden ohne Spekulation ausgeschlossen. Algebra stieg von 2258 auf 2429, die gesamte Bank auf 14908. |
| **Begleitbuch** | Zusätze der vierten Auflage nummernweise geprüft. Kapitel 2 Aufgabe 5 sowie Kapitel 4 Aufgaben 3 und 8 lieferten 3 Aufgaben zu endlichen Differenzen einer Binomialdeterminante, einer Rangidentität für $A^2=E$ und der Scherungszerlegung einer unimodularen Matrix zweiter Ordnung. Die unleserliche Schaltung in Kapitel 2 Aufgabe 6 wurde als ausgelassen protokolliert. |
| **Meldungen** | Vier Kategorien stehen in einer festen Zeile, die lange Listen weder stauchen noch beschneiden. Filtern, Öffnen und Löschen verschiebt die Bedienelemente nicht. Gelöschte oder fehlende alte Versionsmeldungen erscheinen beim nächsten Aufruf wieder. |
| **Schwierigkeit** | Alle 14908 Aufgaben je Kapitel und Typ anhand von Text, Teilaufgaben, Schlüsselwörtern und Lösungslänge auf 1–5 Sterne eingestuft, mindestens 10 je Stufe. Karten, Filter und Klausurerstellung verwenden dieselbe Bewertung. |
| **Gesamtprüfung** | Unabhängige Prüfung der 14908 Aufgaben nach Segmenten korrigierte Antworten, Optionen und unklare Erklärungen. 148 mehrdeutige Fragen oder Optionen stehen im gesonderten Protokoll. Fehlerfreiheit wird nicht behauptet. |
| **Eigene Protokolle** | Für OpenAI- und Anthropic-kompatible Dienste lassen sich Basis-URL und Modellname eingeben. Leere Listen verhindern fremde Modellzuweisungen. Weitere kompatible APIs benötigen keine Codeänderung. |
| **Export** | DOCX unterstützt kalligrafische Buchstaben, Doppelpfeile, Binomialkoeffizienten, Akzente und große Operatoren. Mehrstellige Exponenten bleiben vollständig. Eine geschichtete Stichprobe von 71 Aufgaben ergab in Word und WPS jeweils 68 Seiten mit 0 verbliebenen LaTeX-Befehlen und 0 Überläufen bei Einzelkontrolle. |
| **Regressionstests** | Browsertests verlangen vier vollständig sichtbare Filter im Meldungsfenster und bei Versionshinweisen. Neue Schwierigkeitsprüfung und 231 Tests. Darstellung, strenge QA, LaTeX und Terminologie ergaben bei 14908 Aufgaben 0 Beanstandungen. |

<img src="assets/v2/20261122-changelog.png" alt="Meldungen, Schwierigkeit und Aufgabenbank" width="820">

### 2026-11-21 · Ergänzungen und Exportkorrekturen

**14 Einträge · 14 Gruppen**

Die Bank erreicht 11921 Aufgaben mit 943 aus Demidowitsch 1–2, 239 aus Analysis-Kapiteln 18–23, 157 ausgewählten Übungen und 26 Algebra-Lehrbuchaufgaben. ξ und ≥ in DOCX korrigiert. 154 Tests bestanden.

| Gruppe | Änderungen |
|---|---|
| **Analytische Geometrie** | Aus 325 Kapitelübungen des Geometriemoduls wurden 26 bisher fehlende Aufgaben ausgewählt, dazu 8 Auswahl- und 8 Lückenaufgaben aus der Wiederholung des ersten Kapitels. Geometrie stieg von 1199 auf 1241. Optionen vereinheitlicht, Aufgaben und Lösungen mit den Abschnitten abgeglichen. |
| **Wirtschaftslehre** | 160 leere Hüllen durch Originaltexte, Musterlösungen, ausführliche Erklärungen, Kernpunkte und Fehlerhinweise der zweiten Auflage der Westlichen Wirtschaftslehre ersetzt. 105 Aufnahmeprüfungsaufgaben aus der Begleitbank erhöhen den Bestand von 2883 auf 2988. |
| **Wettbewerbe** | 8 Scans mit 200 dpi zu den nationalen Hochschulmathematikwettbewerben 1–12, Vor- und Ergänzungsrunde des 13. sowie Varianten A/B der Durchgänge 15–17 ausgewertet. Nach Dublettenprüfung behielten 77 Fragen (29 Algebra, 48 Analysis) Durchgang und Variante A/B. |
| **Lehrbücher** | Analysis-Kapitel 1–23 erreichen 920 Übungen, davon diesmal 239 aus 18–23. Demidowitsch 1–2 erreicht 943 mit 772 aus Band 2 in dieser Runde. 26 Algebra-Lehrbuchaufgaben ergänzt. Dubletten, fehlende Abbildungen und unlesbare Formeln ohne Vermutungen als ausgelassen vermerkt. |
| **Tagesliste** | Fällige, erledigte und überfällige Aufgaben sowie Erledigungsquote beruhen auf dem nächsten offenen Termin je Fehler. Fokus auf den frühesten Termin. Mobil steht der Lernbereich vor den Fächern. Der Gesamtbestand ersetzt nicht mehr das Tagespensum. |
| **Bestand** | Gemeinsamer Bestand mit 11921 integrierten Aufgaben und 118 Vorlagen. Eigene und importierte Ressourcen nach eindeutiger Kennung zählen. Startseite, Statistik und Einstellungen markieren Dubletten ohne Löschung. Statistik zeigt verfügbare Aufgaben und Vorlagen, fällige Wiederholungen und abgegebene Prüfungen. |
| **Datenintegrität** | Der Export speichert die letzte Sicherungszeit. Einstellungen zeigen Sicherungsstatus, Datenumfang und Struktur. Prüfung von Kennungen, Pflichtfeldern, Wiederholungszeiten und doppelten Aufgaben- oder Vorlagenkennungen. Schlüssel bleiben AES-GCM-verschlüsselt in IndexedDB. Sicherungen und Hinweise enthalten keine Klartextschlüssel. |
| **Meldungskategorien** | Alle, Lernerinnerungen, Aktionen und Systemmeldungen haben eigene Zähler. Listen, Ungelesen-Anzeigen und Alles auswählen verwenden echte Einträge. Filter verändern nur die Anzeige und führen wichtige Aktionen weder zusammen noch löschen sie diese. |
| **KI-Status** | Einstellungen zeigen aktive Anfragen, letzten Erfolg, Zeitüberschreitung oder letzten Fehler. Nur die aktuelle Anfrage scheitert. Fehlerheft, lokale Pläne und manuelle Bearbeitung bleiben nutzbar. Fehlermeldungen enthalten weder Schlüssel noch Antworttexte des Anbieters. |
| **Gestaltung** | Startkarten unterscheiden integrierte von eigenen und importierten Ressourcen. Vier Fachzugänge zeigen verfügbare Vorlagen und Aufgaben. Vier mobile Karten stehen zweispaltig ohne Verdrängung der Zahlen. Filter passen bei 360–1440 ohne horizontalen Überlauf. |
| **Formelgröße** | Inline-Brüche von MathML-Standard 0,7× auf 0,92× vergrößert und dfrac ohne Reduktion auf frac beibehalten. Hohe Matrizen, Fallunterscheidungen und folgende Satzzeichen sind mittig ausgerichtet. qa:formulas prüft Bruchgröße und Satzzeichen nach hohen Formeln. |
| **Regressionstests** | qa:polish prüft Tageskennzahlen, mobile Reihenfolge, Statistikbestand und vier Meldungskategorien. Modultests für reviewQueueStats, libraryInventory, Kategorien und KI-Status ergänzt. Alle 154 Tests bestanden. |
| **Aufgabenauswahl** | 157 rekonstruierbare neue Aufgaben von Grundlagen bis zu umfassenden Vertiefungen aus Kapiteln 1–10 der Aufgabensammlung zur höheren Algebra mit ausführlichen Lösungen ergänzt. Auswahlfragen behalten vier Optionen und Antworten. Offene Aufgaben erhielten Musterlösungen und Analysen. Dubletten und unvollständige OCR als ausgelassen protokolliert. |
| **Export** | Griechische Buchstaben und Ungleichungen in DOCX korrigiert. xi, zeta, eta, kappa und chi erscheinen nicht mehr ausgeschrieben. Kurze Befehle kürzen geqslant/leqslant nicht mehr auf qslant. 7 Seiten in Word und WPS erneut exportiert und einzeln auf Befehlsreste geprüft. |

<img src="assets/v2/20261121-changelog.png" alt="Bankerweiterungen und Exportkorrekturen" width="820">

### 2026-11-19 · Planungsstatus

**2 Einträge · 2 Gruppen**

Nach erfolgreicher KI-Planung zeigt die Schaltfläche „Von KI geplant“. Während der Planung bleibt die Wiederherstellung verborgen. Bei Erfolg und Fehler endet der Beschäftigtstatus vor der Aktualisierung. 148 Tests bestanden.

| Gruppe | Änderungen |
|---|---|
| **Statuswechsel** | Vor Anzeige des erfolgreichen Plans als „Von KI geplant“ den Beschäftigtstatus löschen. Bei Fehlern „KI plant …“ vor der Fehlermeldung beenden. Lokale Planung während der Verarbeitung nicht zur Wiederherstellung anbieten. |
| **Regressionstests** | Tests zeigen beide Zustände. Nach Abschluss erscheinen „Von KI geplant“ und Wiederherstellen ohne laufende Planung. Während der Bearbeitung nur „KI plant …“. In beiden Fällen wird die Reihenfolge vor dem Neuzeichnen geprüft. Alle 148 Tests und bestehenden Prüfungen ausgeführt. |

<img src="assets/v2/20261119-changelog.png" alt="Planungsstatus" width="820">

### 2026-11-18 · Merkhilfen und Wiederherstellung der letzten Seite

**11 Einträge · 11 Gruppen**

Prüfungsvorbereitung nach Kapitel und Abschnitt planen. Die KI kann lokale Fehler, Klausuren und abgegebene Prüfungen lesen. Alle 574 Lernziele erhielten eigene Merkhilfen und Prüfungshinweise. Die Suche normalisiert informelles LaTeX aus KI und Lehrbüchern und nutzt bei HTML oder offenen Formeln die lokale Erklärung. Neuladen stellt die vorige Seite wieder her. 147 Tests bestanden.

| Gruppe | Änderungen |
|---|---|
| **Layout** | Am Desktop bleibt die Beschreibung des Lernbereichs mit dem Schlussausdruck einzeilig. Überzählige Trenner entfernt und Abstand zwischen Funktionsleiste und Fußbereich von 62px auf 36px verkürzt. Richtlinien zeigen nacheinander 01 Schreibweise, 02 Nummerierung, 05 Pflichtfelder und 20–32 Termine. Notizbeschreibungen halten Wissensnotizen, Scannen und Zähleinheiten zusammen. In Bank, Vorlagen, Fehlern und Übersicht bleiben Musterlösung, typische Fehler, zuerst selbst schreiben und Fehlereinträge ungeteilt. Vorlagenfilter passen in eine 560px-Zeile. Mobil steht die Zahl links und Zurücksetzen rechts. Heft-, Seiten- und Notizzahlen stehen am Desktop in einer Zeile, mobil in zwei. Statistik und Wiederholungskarte verwenden für die 30-Tage-Kennzahl die letzten 30 Tage. Planungshinweise beziehen sich auf Kapitel und Lernziele des Faches statt auf die Klausurerstellung. |
| **Planreihenfolge** | Abschnittsgruppen folgen der Lehrbuchreihenfolge von Kapitel eins bis sechs, auch wenn vier vor eins gewählt wird. Klausurtitel ebenso. Bei ≤560px stehen Kapitelbezeichnung und Auswahlzahl über Alle und den Kapitelschaltflächen. |
| **Planung nach Aufgabenlektüre** | Die KI liest lokale Fehler, Bank, Vorlagen, Klausuren und abgegebene Prüfungen. Sie filtert tatsächliche Fehler, Ursachen, Klausuraufgaben und falsche Antworten nach Kapitel und Abschnitt und priorisiert Schwächen. Eigene Beispiele tragen „Aus Ihrem Fehlerheft“. Jeder Tag begründet die Einteilung. Lokale Prüfung von Kapiteln, Vorlagen und Kennungen. Bei Lücken dienen lokale Beispiele oder ganze Kapitel als Ersatz. HTML, offene Formeln und unlesbare Antworten gelangen nicht in den Plan. Die 147 Tests prüfen auch das Lesen von Einträgen, persönliche Beispiele und Ersatz bei ungültigen Kennungen. |
| **Formeldetails** | In der Selbsttestvariante der Richtlinien erzeugen Leerzeichen hinter Matrixzeilentrennern keine schmalen Leerzeichen mit vorangestelltem Semikolon mehr. Matrixzeilen bleiben erhalten. sum, det und dim in details/summary bleiben Text. Die Schlusstags `</summary>` und `</details>` funktionieren wieder. qa:formulas beanstandet Formeln und spitze Klammern in summary sowie führende Semikola im ersten mtd eines mtr. Alle 14 Bereiche bestanden. |
| **Abstände** | Plantitel, Fach, Kapitel, intelligente Planung, Phasen und Tagesablauf haben gleichen linken Einzug. Umrandete Karten halten Randabstand. Mobile Fachschaltflächen stehen gleich breit im 2×2-Raster mit 42px Höhe. Kapitel stehen in 2 gleichen Spalten mit 44px Höhe und wachsen bei Umbruch. Kapitelfilter der Klausurerstellung haben wieder rund 20px Innenabstand. Bei 360px steht die Notizsuche über den Zahlen. Bei 360px prüft qa:polish Planeinzug, gleiche Breiten und Zähler sowie bei 360px den Klausureinzug. Ausgewogener Umbruch vermeidet Schlusszeilen mit zwei oder drei Zeichen. |
| **Typografie** | Der Schlussausdruck im Lernbereich verwendet wie der ganze Satz grauen Fließtext mit 12,5px statt orangefarbener Festbreitenschrift mit 10px. Abschnittszeichen (§) sind neutral grau. Die Begrüßung wechselte von Schriftstärke 600 auf 700. qa:polish prüft Farbe, Größe, Stärke und Lernzielfarben. |
| **Zeitbudget** | Ein Tag mit 60 Minuten umfasst 10 Minuten Abruf, 40 für Beispiele und 10 zum Abgleich. Zuvor überschritten 10 + 60 den Plan. Die Überschrift nennt die Summe. |
| **Merkhilfen und Prüfung** | Alle 574 Lernziele fassen Definitionen, Kriterien oder Formeln individuell zusammen und nennen ersten Schritt und Schlusskontrolle. Bei hebbarer Unstetigkeit ist der Funktionswert zu ergänzen oder zu ändern, anders als bei Sprüngen oder Unstetigkeiten zweiter Art. Karten zeigen zwei Zeilen. qa:memory prüft alle 574 Einträge auf Vollständigkeit, eigene Hinweise, paarige Begrenzer, HTML und Ersatzzeichen. |
| **Seiten wiederherstellen** | Neuladen öffnet Hauptseite und Unterseite der Prüfungsvorbereitung wieder, also Plan, Klausurerstellung oder Prüfung. Neueste Änderungen stehen in einem Absatz. README öffnet nur den jüngsten Block. CHANGELOG und Releases behalten einen Eintrag je Datum. qa:resume prüft beide Ebenen im Browser. |
| **Suchformeln** | Die Wissenssuche normalisiert KI- und Lehrbuchnotation. f(^{n}) wird f^{(n)}, C(n,k) wird \binom{n}{k}, sinx wird \sin x, 1/[x(1-x)] und n!/[...] werden Brüche. Wörtliche span/br und verwaiste class-Attribute entfernt. KI-Ergänzungen werden normalisiert und mit knowledgeContentIssues geprüft. HTML, offene $, LaTeX außerhalb von $ und Ersatzzeichen führen zur lokalen Lehrbucherklärung mit Begründung im Feld ohne Fehlermeldungsfenster. Analysis enthält Unstetigkeiten, gleichmäßige Stetigkeit und höhere Ableitungen, damit die Suche nach Unstetigkeit nicht zur Algebra führt. Auszüge enthalten den Treffer und zwei Einträge desselben Abschnitts. qa:search prüft lokale, gültige und ungültige KI-Ergebnisse bei 390/768/1440. CI führt diese Tests aus. |
| **Regressionstests** | qa:final wählt Kapitel zwei vor eins und prüft Reihenfolge und getrennte Zeilen für Bezeichnungen und Schaltflächen bei 390px. Bei 360/390/768/1440 prüft qa:polish Zeilen, Einzüge, Kapitel- und Fachbreiten, Leistenabstände, Reihenfolge der Richtlinien, Statistikdefinitionen, Notizumbrüche, Vorlagenzahlen und Filterbreiten. qa:formulas prüft erste Matrixzellen und summary. qa:memory prüft 574 Lernziele auf Merkhilfen und Prüfungsanwendung. Alle 147 Tests und CI-Prüfungen bestanden. |

<img src="assets/v2/20261118-changelog.png" alt="Merkhilfen und Neuladen" width="820">

### 2026-11-17 · Wiederholungspläne und Versionsverlauf

**6 Einträge · 6 Gruppen**

„Mit KI personalisieren“ verbindet die Prüfungsvorbereitung mit dem gewählten Modell. Kapitel, Prüfungstermin und Dauer bestimmen Tageseinheiten mit lokalen Lernzielen (insgesamt 574), Lehrbuchabschnitten, allen Vorlagen, Beispielen mit Prüfungslösung, Antwortschema, Analyse und Fehlerhinweisen sowie Merkhilfen und Prüfungstipps. Lokale Prüfungen ersetzen erfundene Kapitel, Lernziele, Vorlagen und Aufgaben. Bei Zeitüberschreitung, fehlender Konfiguration, ungültigem JSON und unvollständigen Formeln bleibt der lokale Plan erhalten. Planung, Klausurerstellung und Prüfung bleiben getrennt. Ein Klick stellt die lokale Planung wieder her. Mobile Filter hinterlassen keine leeren Karten. Vorlagenzahlen passen in die Leiste. Zurücksetzen erhält Abstand. Notizsuche und Reiter sind bündig, mobile Übersichten nutzen 2×2 und Namen die ganze Zeile. Kapitelhinweise nennen tatsächliche Zahlen (10 / 23 / 6 / 16). Willkommen erklärt KI-Planung. Je Kapitel beschränken eigene Abschnitte Module, Tagesaufgaben und KI-Planung. Alle 574 Lernziele haben eigene Hinweise. Alle 143 Tests und qa:final für vier Fächer und drei Breiten sowie Formel-, Terminologie-, Bank- und Freigabeprüfungen bestanden. Den vollständigen Eintrag vom 2026-11-15 wiederhergestellt. Doppelte Angaben zu Klausureditor, Filtern, Speicher und Bankaufteilung von 11-16 nach 11-15 zurückverschoben. README öffnet nur 11-17, 25 ältere Versionen sind eingeklappt. Ein Release je Datum. Veröffentlicht als v2026.11.17.

| Gruppe | Änderungen |
|---|---|
| **KI-Planung** | Ohne Konfiguration ist „Mit KI personalisieren“ deaktiviert und verweist auf Einstellungen. Das Modell erhält Kapitel, Termin, Dauer und Zusammenfassungen von 574 Lernzielen, Vorlagen und Beispielen. Tageseinheiten nennen lokale Lernziele, Lehrbuchkapitel und -abschnitte, Vorlagen, vollständige Beispiele mit Prüfungslösungen, Antwortvorlagen, Analyse und Fehlerhinweisen, Tagesaufgaben, Merkhilfen und Prüfungstipps. |
| **Lokale Prüfung** | Ausgewählte Kapitel, bekannte Lernziele sowie vorhandene Vorlagen- und Aufgabenkennungen prüfen. Fehlende Kennungen durch lokale Beispiele und ausgelassene Kapitel durch lokale Module ersetzen. HTML, offene $ und ungültiges JSON bereinigen oder abweisen. Fehlende Modelle, Zeitüberschreitungen und unlesbare Antworten lassen den lokalen Plan mit Begründung bestehen. KI-Pläne liegen in finalExam.aiPlan. Lokale Planung wiederherstellen macht sie rückgängig. |
| **Freigabeprüfung** | Plan, Klausurerstellung und Prüfung bleiben getrennt. tools/qa-final-review.js prüft sichtbare KI-Aktionen, vollständige Beschriftungen, Höhe, Karten und Tagesziele in vier Fächern bei 390/768/1440 sowie Formeln und Begriffe. Bedarfsgerechte Darstellung von Modulen und Details verkürzt den Wechsel über 23 Analysis-Kapitel von rund 12 auf unter 1 Sekunde. Mobil nutzen Details minmax(0,1fr) und eigenes Formelrollen. CI umfasst 143 Tests, KI-Validierung, drei Breiten, Bank-, Formel- und Freigabeprüfungen. |
| **Layout** | Mobile Filter hinterlassen eingeklappt keine leere Karte von 344×62. Offene Felder und Aufgaben behalten volle Breite. Vorlagenzahlen stehen innen, Zurücksetzen erhält Abstand, Kapitelauswahl am Desktop 340px. Notizsuche bündig mit Reitern ohne 60px Einzug. Vier mobile Aktionen im 2×2-Raster. Metadaten ohne führende Trenner. Namen nutzen volle Zeilen und Speichern bleibt innen. Kapitelzahlen 10/23/6/16 entsprechen dem Bestand. Willkommen erläutert KI-Planung. qa:polish prüft Beschriftungen, Abstände, geschlossene Filter, Suche und Dialogüberlauf bei 390/768/1440. Insgesamt 143 Tests. |
| **Verlauf ergänzen** | Vollständigen Block vom 2026-11-15 (32 Änderungen / 32 Gruppen) wiederhergestellt. Doppelte Angaben zu Klausurbearbeitung, Filterabstand, Speicher und Bankaufteilung von 11-16 nach 11-15 verlegt. README klappt 25 Versionen bis 2026-11-16 ein. Ein Release pro Tag. Tagesmeldungen ergänzen nur neue Punkte. |
| **Abschnittsplanung** | Mehrere Kapitel haben unabhängige Abschnittsfelder wie §1.1 oder §2.1. Wechsel erhält die Auswahl. Entfernen eines Kapitels löscht nur dessen Abschnitte. Alle Abschnitte hebt dessen Einschränkung auf. Module, Tagesziele, KI-Signaturen und Anweisungen schließen andere Abschnitte aus. Zurückgegebene Lernziele müssen zur Auswahl passen. qa:final prüft bei 390/768/1440 zwei Gruppen mit nur §1.1 im ersten und allen Abschnitten im zweiten Kapitel. Alle 574 Lernziele haben eigene Merkhilfen und Prüfungstipps. |

<img src="assets/v2/20261117-changelog.png" alt="Lernplan und Verlauf" width="820">

### 2026-11-16 · Einheitliche Ansichten und Freigabeprüfungen

**14 Einträge · 14 Gruppen**

Wiederholungstermine, Speicher- und Schlüsselhinweise vereinheitlicht. Alle 9651 Aufgaben geprüft. Prüfungsvorbereitung trennt Planung, Klausurerstellung und Prüfung mit Kapiteln und Beispielen für 574 Lernziele. README klappt ältere Einträge ein. Tagesveröffentlichungen zusammengeführt. Alle 138 Tests und acht Ansichtsgrößen bestanden.

| Gruppe | Änderungen |
|---|---|
| **Einheitlichkeit** | Richtlinien verwenden 20–32 Termine von D1–D1800 und beseitigen den Widerspruch zwischen D1–D365 und D1800. Richtlinien und Statistik nennen IndexedDB. Einstellungen erklären AES-GCM vor der Schlüsselspeicherung. Bankhinweise entsprechen 9651 Aufgaben. |
| **Notizzahlen** | Kopf, Reiter und Abschnitte zählen Hefte, handschriftliche Seiten und Wissensnotizen einheitlich. Reiter zeigen „Alle Inhalte 3 Einträge / 0 Hefte / 3 Wissensnotizen“ mit Einheiten. |
| **Leere Übersicht** | Ohne Fehler ersetzt „Noch keine Fehler“ mit Aufgabenauswahl die große 0%-Karte. Der tatsächliche Lernstand erscheint ab dem ersten Eintrag. |
| **Kopfzeilen und Mobilgeräte** | Titel, Hinweise, Aktionen und Karten mit einheitlichen Abständen und Höhen. Unter 430px rücken Begrüßung, Titel und vier Fächer zusammen. Lange Hinweise umbrechen ohne kleinere Schrift. |
| **Quellen** | Bank und Übersicht zeigen nur vorhandene Fachquellen, keine fehlenden Sammlungen. Die 9651 Aufgaben verteilen sich auf 2046 / 3523 / 1199 / 2883 entsprechend Quellen und Filtern. |
| **Formeln** | Matrixzeilen, mehrzeilige $$, Kleinerzeichen, senkrechte Striche und Mengenklammern bleiben unterstützt. Brüche, Wurzeln und Matrizen erhalten has-tall. Auszüge bewahren Formeln. Darstellung von 9651 Aufgaben, Begriffe in 104223 Feldern und 14 Formelbereiche ergaben 0 Probleme. |
| **Lange Titel** | Fehlertitel dürfen auch innerhalb langer englischer Wörter umbrechen. Mobil und auf Tablets nutzt .main 100%, damit Werkzeuge, Zeichenfläche und Seitennavigation sichtbar bleiben. |
| **Prüfungsvorbereitung** | Wiederholungsplan, Klausurerstellung und Prüfung getrennt. Tagesaufgaben folgen Kapiteln und Termin. Für 574 Lernziele aus vier Modulen gibt es Lehrbuchverweise, alle Kapitelvorlagen, Merkhilfen, Prüfungstipps und vollständige Beispiele mit Lösungen, Vorlagen, Erklärungen und Fehlerhinweisen. Klausuren wählen nach Kapitel. |
| **KI-Sicherheit** | Anbieteradresse einmal auflösen und festhalten, Weiterleitungen sperren und Antwortgröße begrenzen. AES-GCM schützt Schlüssel in IndexedDB ohne Klartext in localStorage. Tests für JSON in Codeblöcken, Host, JSON-Content-Type und bereinigte Fehler. |
| **Datenprüfung** | 0 Dubletten, eindeutige Kennungen und stimmige Antworten bei vier Optionen. 21 Geometrieplatzhalter durch Ergebnisse ersetzt, 22 formatübergreifende Wiederholungen unterschieden und 525 Schlussangaben an verbindliche Antworten angepasst. qa:latex, qa:bank-consistency und Bestandsprüfung ergänzt. |
| **Export** | Übungsklausur lokal aus DOCX mit Word und WPS nach PDF exportiert und 5 Seiten einzeln geprüft. Word zählte 2691 Wörter, WPS 2484. Musterlösungen, Analysen, Kernpunkte und Fehlerhinweise ohne verbliebene \frac, $$, U+FFFD, bloße mid oder doppelte B-Markierungen. |
| **Veröffentlichung** | source.zip nutzt git archive HEAD für versionierte Quellen. Statisches Paket enthält skills.js, _headers und Segmente. release-check prüft SHA256SUMS je Datei und scheitert bei fehlender Pages-Auskunft. CI entfernt das Nachladen alter Releases und ergänzt git diff für Artefakte und qa:pages. |
| **Verlauf** | README öffnet nur den neuesten Block. Einträge bis 2026-11-15 stehen in details. GitHub Releases behalten einen Eintrag je Datum ohne Suffix. Web, CHANGELOG und README stimmen bei Datum, Titel, Anzahl und Gruppen überein. |
| **Regressionstests** | 138 Tests prüfen vollständige Lernziele, getrennte Zugänge und Tagesbeispiele. CI prüft strenge QA, Bankbestand, Formeln, Begriffe, getrennte Pakete, 8 Ansichtsgrößen, Bearbeitungskarten, Filter und Prüfungsvorbereitung. Kritische Fehler verhindern die Freigabe. |

### 2026-11-15 · Mehr Aufgaben und höhere Zuverlässigkeit

**32 Einträge · 32 Gruppen**

Lokale Schreibkontrolle und Ersatz bei erschöpftem Speicher. Pages trennt Oberfläche und Banksegmente und erneuert den Cache pro Build. Verbesserte 404-Direktlinks, KI-Ersatz, Fokus und Freigabeprüfung. Am selben Tag Klausurbearbeitung, Filter und Sicherungsschlüssel korrigiert. 112 Tests und acht Ansichtsgrößen bestanden.

| Gruppe | Änderungen |
|---|---|
| **Lokaler Speicher** | Fehler und Notizen liegen primär in IndexedDB (sanke-cuotiben-store). localStorage behält eine 3MB-Kopie und Versionsdaten. Das Browserkontingent mit 20% Reserve ersetzt das Zeichenbudget von 4MB. Warnungen und Export bleiben. Chromium meldete 10,77GB Kontingent und 8,6GB nutzbar. Einstellungen zeigen Kapazität und erlauben dauerhafte Speicherung. Ein Zustand von 6MB blieb nach Neuladen erhalten. |
| **Banksegmente** | Pages nutzt bank-index.json und vier Fachdateien. Der Lader liest den Index, lädt fehlende Fächer parallel und speichert sie einzeln in IndexedDB. Bei Fehlern hilft bank.json. Erstaufruf 2046/3523/1199/2883, danach keine Bankanfragen. Auch mit einem fehlenden Segment vollständig. |
| **Übungen** | Fachmodule erfassten 192 ausgewählte Algebraaufgaben mit ausführlichen Lösungen (ch01–ch10 ohne Dubletten und beschädigte OCR), 69 aus der Aufgabensammlung Analysis I und 1 ChatGPT-Mathematikaufgabe mit GA-B/MA-TX-Kennungen, Musterlösungen, Fehlerhinweisen und SymPy-Prüfprotokollen. |
| **Gesamtprüfung** | Alle 9651 Aufgaben bestanden strenge QA mit 0 normalisierten Dubletten, eindeutigen Kennungen, passenden Kategorien und Typen sowie genau vier Optionen mit richtigem Lösungsbuchstaben bei Auswahlfragen. 9 fehlende correct-Felder, 3 defekte Maskierungen und Umbrüche an Formelbegrenzern korrigiert. |
| **Exportprüfung** | Abschlussklausur lokal in Word und WPS aus DOCX als PDF exportiert und 5 Seiten geprüft (Word 2691 Zeichen, WPS 2484). Tests sichern \mid gegen bloßes mid, doppeltes B und Leerzeilen nach der Lösungsüberschrift ab. |
| **Freigabeprüfung** | verify:release und täglicher release-check vergleichen sauberen Arbeitsbaum, HEAD, origin/main, Tages-Tag, Release-Dateien, Pages-Commit und aktive BUILD_ID. Zehn Schritte in docs/RELEASE.md verhindern ausstehende Übertragungen oder fehlende Tags. |
| **Klausureditor** | Meine Klausuren nutzt CSS Grid für Titel, Dauer, Anzahl und Aktionen. Mobil belegt der Titel eine Zeile, Dauer und Anzahl teilen die nächste. Sechs automatisch angeordnete Schaltflächen wachsen mit dem Text. CI prüft mit qa:paper im Browser bei 18 Breiten (320–1440) vollständige Titel und Texte, Abstände bis 40px und Kopfhöhe. Doppelte Implementierungen in 58/60 entfernt. |
| **Filterabstand** | Bei 1097px drängten sich Desktopfilter mit bloßen Leerzeichen. Das neue Raster nutzt ab 1301px vier, sonst 2–3 Spalten mit Umbruch. Mobil bleiben zwei einklappbare Spalten mit eingerücktem Zähler und Zurücksetzen. CI prüft qa:filters zusammen mit qa:paper bei 22 Breiten (320–1920) auf ≥8px Abstand, Überlappung, Überlauf und Beschnitt. |
| **Kartenabstand** | In den Einstellungen wächst der linke Innenabstand von 1px auf 18px (mobil 16/14px). Zwischen Abschnitten liegen 10px. Titel und Zeilen sind bündig. |
| **Prüfungsvorbereitung** | Plan- und Materialzeilen, Hinweise zu eigenen Klausuren, Prüfungszugang und letzte Prüfung erhalten seitlich 20px Platz für lange Titel und Aktionen. |
| **Aufgabennamen** | Tagespläne ersetzen interne Kennungen wie FX-AI-mvz8... und GA-B0001 durch nach 14 Zeichen gekürzte Titel. Fehlt der Titel, erscheint Bankaufgabe oder Fehler. Lange Plantexte dürfen zweizeilig sein. |
| **Materialnummern** | Links stehen 01/02 statt umbrechender Kennungen. Titel nutzen zwei Zeilen mit Tooltip. Typ und Entfernen bleiben rechtsbündig. |
| **KI-Hinweis** | aiConfigReady() zeigt bei der Erstellung nach Kapitel „KI eingerichtet“ oder „API einrichten“ passend zu den Einstellungen. |
| **Beispielkennungen** | Richtlinien ersetzen das unbekannte GA-001 durch GA-B0001 für Algebra und MA-0001 für Analysis. |
| **Regressionstests** | 112 Tests für finalPlanLabel, Materialnummern, KI-Hinweise, Beispiele, stille Speicherfehler, Paketgröße, Cache-Header, Direktlinks, Sicherungsschlüssel, Kennungssuche, Wiederholungsbestätigung, Speichergrenzen, Synchronisierungsversuche, DOCX-Optionen und Klausureditor. Screenshots bei 1440/390/820 zeigen ausreichende Ränder, vollständige Titel und Schaltflächen in Einstellungen, Prüfungsvorbereitung und Klausureditor. |
| **Schreibkontrolle** | localStorage.setItem wird sofort zurückgelesen und verglichen. Stille Fehler oder volles Kontingent führen zum Arbeitsspeicher mit Warnung und Sicherungsexport auf der Fehlerkarte. Keine falsche Speicherbestätigung. |
| **Paketaufteilung** | Pages-Startseite von 15,2MB auf 3,0MB verkleinert. 9651 Aufgaben liegen separat in data/bank.json (12,8MB). Offline-Einzeldatei in dist behält dieselbe Build-Kennung. |
| **Indexcache** | Beim ersten Bankaufruf vier Fächer in IndexedDB speichern. Build-Wechsel erneuert den Cache. Bei Netzwerkfehlern vor der Fehlermeldung die vorige Version versuchen. Fehlerheft und Notizen bleiben verfügbar. |
| **Direktlinks** | 404 nutzt /?spa_redirect=… und stellt den Hash auch bei geleertem sessionStorage wieder her. Nur unbekannte Pfade führen zur Startseite. |
| **Cache-Grenzen** | Erzwungene Cache-Control-Metaangabe entfernt. Service-Worker-Cache nach Build benannt und Registrierung mit ?v=. Nur Antworten mit 200 ohne Range, ausgenommen /api und eigenes Skript. |
| **KI und Fokus** | KI-Status ohne JSON gilt mit Begründung als unkonfiguriert. Filteraktualisierung stellt Fokus wieder her. Fällt er beim Schließen auf body, erhält ihn der Seitentitel. |
| **Freigabesperre** | CI führt vor Veröffentlichung build:pages aus. qa:pages prüft im Browser geteiltes Laden, erneuten IndexedDB-Zugriff und Direktlinks. Startseite über 4MB oder Einsparung unter 25% verhindert Freigabe. 98 Regressionstests. |
| **Cloudflare-Cache** | Pages-_headers und Migrationshinweise für sofortige HTML-Prüfung, 1 Stunde Bankcache mit stale-while-revalidate und Sicherheitsheader ergänzt. GitHub Pages lieferte die Seite weiterhin aus. |
| **Verlauf bündeln** | README öffnet nur den neuesten Block und fasst 23 Versionen bis 2026-11-14 in details zusammen. GitHub Releases nutzt Tages-Tags wie v2026.11.15 / v2026.11.14 ohne Zusätze. Web, CHANGELOG, README und Release teilen Kurzfassungen. |
| **Doppelte Meldungen** | Änderungen am selben Tag ergänzen nur neue Punkte und Zusammenfassungen. Start führt alte Dubletten nach Datum zusammen. Überschriften von Verlauf und Meldungen nennen Datum und Titel. |
| **Sicherungsschlüssel** | backupSafeState / backupSafeLibraries entfernen nur state.sync.token und oberste KI-Zugangsdaten. blocks[].key, Anhangsschlüssel und prefs.apiNoticeDismissed bleiben für Lösungsblöcke, Optionen und Wiederholung nach Import erhalten. |
| **Kennungssuche** | Alle Abfragen für #entry-, #bank- und #tpl- nutzen document.getElementById. Leerzeichen, Klammern und Punkte verursachen keine DOMException bei Navigation, Scrollen und Hervorheben nach dem Speichern. |
| **Wiederholung bestätigen** | Vor Rücknahme zählt toggleReview spätere erledigte Termine. Die Folgelöschung erfordert Bestätigung mit Anzahl. Ohne spätere Einträge genügt ein Klick. |
| **Speichergrenzen** | Nur ohne IndexedDB gilt weiterhin das Zeichenbudget von 4MB. Sonst zählt das Browserkontingent. Bei Überschreitung Export, erneuter Versuch und beforeunload. noteImageFits prüft jedes Notizbild, jede PDF-Seite, jeden Scan, Umschlag und Antwortscan und meldet Ablehnungen. |
| **Synchronisierung wiederholen** | pushSync versucht bei Netz- und 5xx-Fehlern höchstens dreimal mit 800ms/1600ms Pause. 409/401/413 und andere 4xx melden sofort den Grund. 413 empfiehlt das Entfernen von Notizbildern. PUT /api/state von 6MB auf 8MB erhöht. |
| **Klausurexport** | finalPaperDocxDocumentXml ausgelagert. Vier Optionen als key．text, Referenzantworten mit Musterlösung, Analyse, Kernpunkten und Fehlerhinweisen. Word und WPS öffneten debug/test-paper.docx auf 2 Seiten. |
| **Bankkorrekturen** | 21 Geometrieantworten wiederholten die Frage. Zunächst Verweis auf den Beweis, im nächsten Block konkrete Ergebnisse. 10 Platzhalter ersetzt. Fehlende oder null-Optionen wurden in allen Fächern []. 30 leere ^{} durch ^{\prime} ersetzt und 27 doppelte Ablenkungsgruppen neu formuliert. QA prüft Optionslisten und leere Exponenten. |

### 2026-11-14 · Robustheit und Veröffentlichung

**25 Einträge · 25 Gruppen**

Bei Schreibfehlern bleiben Arbeitsspeicherkopie und Sicherung beschädigter Daten. Direktlinks über 404, nur vollständige Antworten im Service-Worker-Cache. Fehlerkarten, Fokus, Touchbedienung, warmweiße Oberfläche, leere Ansichten und Statistikaussagen verbessert. 86 Tests und acht Ansichtsgrößen bestanden.

| Gruppe | Änderungen |
|---|---|
| **Ersatzspeicher** | Bei Schreibsperre oder vollem Kontingent bleiben Änderungen mit Exportwarnung im Arbeitsspeicher. Sobald Schreiben wieder gelingt, übernimmt localStorage. |
| **Beschädigte Sicherung** | Ungültiges JSON beim Start unverändert unter key-corrupted-backup sichern. Originalspeicher bleibt unangetastet. Vor Wiederherstellung oder Zurücksetzen Export empfehlen. |
| **Direktlinks** | Bei Pfaden ohne Dateiendung wie /gaodai und /shufen/bank stellt die 404-Seite die zugehörige #/-Route wieder her. |
| **Cache-Grenzen** | Service Worker v2 speichert nur Antworten mit 200 ohne Range, ausgenommen /api und eigenes Skript. Die letzte erfolgreiche Seite bleibt offline verfügbar. |
| **Fehler und Fokus** | Globale Karte fängt Fehler und unbehandelte Promises ab, erläutert Datenerhalt und bietet Neuladen. Hash-Navigation fokussiert den Titel für Vorleseprogramme. Escape schließt die Wissenssuche und fokussiert die Eingabe. aria-hidden folgt der Sichtbarkeit. Mobile Hauptaktionen bleiben 44px hoch. |
| **Oberfläche** | Warm Academic mit warmweißem Hintergrund, weißen Flächen, feinen Trennlinien und Ziegelrot verfeinert. Größen und Höhen für Titel, Text, Metadaten, Schaltflächen und Eingaben vereinheitlicht. Start, leeres Fehlerheft, Richtlinieneinführung, Bankumfang, Prüfungseinstieg und Statistikaussagen überarbeitet. Dunkles Design nutzt gemeinsame Stilvariablen. |
| **Mobiler Kopf** | Kopfhöhe auf Telefon und Tablet von 247px auf rund 146px reduziert. Marke, Suche, Einstellungen und Meldungen stehen über getrennten Fach- und Hauptreitern. Kennzahlen im 2×2-Raster, Fächer weiter oben. |
| **Hauptaktionen** | Mobile Aktionen wieder sichtbar mit Umbruch. Schaltflächen, Reiter und Schließen nutzen 40–44px. Lange Texte und Titel umbrechen. |
| **Bank durchsuchen** | Mobil zunächst Quelle und Anzahl, nach Öffnen Kapitel, Typ, Format, Vorlage und Schwierigkeit. Bank und Übersicht nennen nur tatsächliche Quellen. Am Desktop bleiben alle Filter. Erste Aufgabe von 787px auf rund 544px vorgezogen. |
| **Ergebnisse** | Standardmäßig offene, einzeln einklappbare Fragen. Alle, Nur Fehler und Unbeantwortet ermöglichen gezielte Prüfung ohne Durchsicht aller 27 Aufgaben. |
| **Mobile Tabellen** | Richtlinien und Statistik verwenden Karten mit Feldnamen, Inhalt und Position. Tabellen tragen Spaltennamen. Desktop behält Tabellenform. |
| **Lernbereich** | Letzte Einträge nutzen minmax(0,1fr) und kürzen lange Titel. Mobil stehen Fortschritt, letzte Einträge und Lernrhythmus vollständig untereinander. Desktop dreispaltig, Tablet zweispaltig mit Rhythmus über volle Breite, ohne Überlappung. |
| **Gliederung** | STUDY DESK unter der Begrüßung vereint Statistik, Fortschritt, letzte Einträge und Rhythmus. Fächer behalten Nummern und Farben. Leere Bestände zeigen keinen erfundenen Fortschritt. |
| **Richtlinien** | Vier Kernaussagen über 01/02/03 für Feldregeln, Beispiele und Pflege mit rechter Sprungnavigation. Dreispaltige Tabellen werden mobil zu beschrifteten Karten. |
| **Prüfungseinstieg** | FINAL WORKFLOW trennt Klausurerstellung und Prüfung in Phasenkarten. Bankprüfungen vor KI-Erstellung. Schmale Bildschirme einspaltig. |
| **Bankumfang** | Unter Filtern stehen Umfang, Bedingungen und Treffer. Eingeklappte Mobilfilter vermeiden doppelte Zähler. Geöffnet bleiben alle Filter verfügbar. |
| **Statistikaussagen** | Fünf Bereiche nennen aktivsten Tag, Gesamtwerte und führendes Fach, häufigste Ursache, häufigstes Kapitel sowie jüngsten Durchschnitt und Höchstwert. Fehlende Daten klar gekennzeichnet. |
| **KI-Zugang** | Fixierte Aktionszeile und rollbarer Erfassungsdialog halten Erstellen und speichern am Desktop sichtbar und auf schmalen Anzeigen erreichbar. |
| **Beschädigte Synchronisierung** | Defekte Serverdateien führen bei GET /api/state zu 500 STATE_CORRUPTED und beim Schreiben zu 409. health meldet stateCorrupted und Sicherungspfad. Der Client schützt lokale Daten und nennt das erhaltene Original. Startprotokolle ohne leere oder doppelte Passwörter. |
| **Erste Bildschirmseite** | Vertikale Abstände von Begrüßung und Lernbereich verringert (34→22 / 34→24). Fachkarte 4 endet bei 1440×1000 um 978px mit Reserve. Mobil bleiben Reihenfolge und Schriftgröße unverändert. |
| **Leerer Bestand** | Drei Einstiege bieten Bankauswahl, manuelle Erfassung und KI-Erfassung. Leere Trefferlisten empfehlen andere Filter oder Zurücksetzen ohne Beispieldaten. |
| **Dokumentation** | README, CHANGELOG, Website und GitHub Release stimmen bei 25 Änderungen / 25 Gruppen, 86 Tests und 8 Ansichtsgrößen überein. Versionsplakette verweist auf finalen Build. Neun unterschiedliche Farben. Verlauf bleibt in details. |
| **Veröffentlichungsstand** | Quellen, Webverlauf, README, CHANGELOG und GitHub Release gemeinsam mit identischer Build-Kennung veröffentlicht. Hinweise auf Entwurf oder ausstehende Veröffentlichung für diese Version entfernt. |
| **Testabschluss** | Windows-Hänger bei node --test durch commonjs-Markierung temporärer Verzeichnisse, Prüfung des Rückgabecodes vor exit in stopChild und Promise für SSRF-Abschluss behoben. 86 Tests endeten nach rund 3 Sekunden mit 0. |
| **Touchgrößen** | Bis 1112px verwenden Marke und Fachwechsel 42px und 42px, Suche, Einstellungen und Seitennavigation 40px, 40px und 40px. Auf Telefonen und Tablets einschließlich Querformat mindestens 40px. Desktop unverändert. |

<img src="assets/v2/20261114-changelog.png" alt="Versionsverlauf" width="820">

### 2026-11-13 · Warm Academic und einheitliche Gestaltung

**22 Einträge · 22 Gruppen**

Warm Academic vereinheitlicht warmweißes Papier, weiße Flächen, feine Rahmen und leichte Schatten über gemeinsame Stilvariablen und eine feste Hierarchie für Titel, Text, Aktionen, Eingaben, Karten und Dialoge. Neu sind Lernbereich, Lernserie, 7-Tage-Rhythmus, Prüfungsantwortbogen und graugrüne KI-Nebenzeitbalken nach Vorlage. Formeln, Grundlinien auf drei Geräteklassen, mobiler Kopf, Quellen, Kennungen und Verlauf überarbeitet. Fachzahlen 1559 / 3522 / 1199 / 2883 = 9163. Statistik zeigt aus lokalen Fehlern, Wiederholungen und Prüfungen den 14-Tage-Rhythmus, Fachvergleich, Ursachen und Kapitel mit eindeutigen Leerzuständen. 76 Tests, strenge QA, Konsistenz, Formeln, sechs Browsergrößen und Leistung bestanden. LaTeX in Wirtschaftsübungen und Lehrbuchaufgaben wiederhergestellt und abgesichert. README klappt den Verlauf ein und entspricht diesem Block mit 22 Änderungen / 22 Gruppen.

| Gruppe | Änderungen |
|---|---|
| **Gestaltung** | Warm Academic teilt Variablen für Papier, Flächen, Rahmen und Schatten. Fachfarben dienen nur Kennzeichnung und Diagrammen. Feste Stufen für Titel, Text, Hinweise, Aktionen, Eingaben, Karten und Dialoge. Dunkles Design vermeidet reines Schwarz. |
| **Lernbereich** | Unter der Begrüßung stehen Fehlerzahl, fällige und beherrschte Aufgaben, Fortschritt, Tagesempfehlungen, Fachfortschritt, letzte Einträge, Lernserie, 7-Tage-Rhythmus und KI-Erfassung ohne Seitenwechsel. |
| **Antwortbogen** | 27 Nummern mit 34px großen Zielen führen durch sanftes Scrollen zur Aufgabe. Beantwortete Nummern sind hervorgehoben. Restzeit, Anzahl und Abgabe bleiben oben. |
| **Nebenzeitfarben** | KI-Ablage und Preisbalken verwenden das Graugrün der Vorlage (#B7C1AF) in Legende, Leiste und ganztägiger Nebenzeit. Spitzenzeiten bleiben ziegelrot. |
| **Inline-Brüche** | Erzwungene große Brüche im Fließtext vor Darstellung in normale umwandeln. Blockformeln behalten ihre Größe. dy/dx in der Wissenssuche folgt der Grundlinie statt 21,7px Höhe bei 49,1px Absatzhöhe. |
| **Satzzeichen** | math-tail verbindet chinesische Kommas, Punkte und Doppelpunkte untrennbar mit der vorangehenden Formel. Lange Ausdrücke umbrechen mitsamt Satzzeichen. |
| **Hängende Optionen** | md-option verwendet Flex mit fester Breite für A/B und Restbreite für Text. exam-opt-text nutzt flex:1 und min-width:0, damit lange Fragen und Formeln neben der Kennzeichnung umbrechen. |
| **Inline-Layout** | Abschließende Regeln in styles.css halten .math-inline-scroll inline. Nur .is-wide nutzt rollbare Inline-Blöcke. MathML mrow/mstyle bleiben inline math mit 1em ohne alte Blockregeln. |
| **Grundlinien** | Bank, Fehler, Prüfungen und Wissenssuche bei 390 / 820 / 1440 geprüft. Optionen, Vorschau, Lösungen und Formeln sind bündig. text-wrap:pretty vermeidet einzelne Satzzeichen und halbe Zeilen. |
| **Mathematische Sprache** | question / answer / standardSolution / detailedAnalysis / options aller vier Fächer ohne bloßes LaTeX außerhalb der Formeln. Kapitel- und Abschnittsnamen bleiben Unicode-Text ohne sichtbare $...$. |
| **Wirtschaftsformeln** | Abgeflachte Schreibweisen x0.5, x1 und x2 in Sammlungen und Lehrbüchern wiederhergestellt. WE-9116 mit Nutzenfunktion, vier Bruchoptionen und Lösung, WE-9117 mit min-Nutzenfunktion und Substitutionsverhältnis sowie 13 weitere Gruppen von Fragen, Optionen oder Lösungen korrigiert. Fehlende Bildverweise entfernt und A hängend gesetzt. |
| **Statistik** | Sechs Kennzahlen für Fehler insgesamt, beherrschte und fällige Aufgaben, Bankumfang, Vorlagen, Wiederholungen in 30 Tagen und abgegebene Prüfungen. 14-Tage-Verlauf, Fachvergleich, Ursachen, Kapitel und letzte Ergebnisse aus lokalen Fehlern, Wiederholungen und Prüfungen. |
| **Leere Statistik** | Aktivität, Kapitel und Prüfungen geben Hinweise und nächste Schritte ohne leere Balken. Tatsächliche Werte von 0 bleiben sichtbar, ohne erfundenen Fortschritt. |
| **Regressionstests** | Unter 76 Tests neue Prüfungen für echte Statistikdaten, Leerzustände und Einbindung der Ansicht. Nach Änderungen an Formeln, Optionen oder Statistik verlangen Konsistenz und Build erneut strenge QA, Formeln, sechs Browsergrößen und Leistungstests. |
| **Hierarchie** | Titel, Text, Hilfen, Bedienelemente und Abstände vereinheitlicht. Gleich breite Prüfungszugänge. Einstellungen nach Design, Sprache, KI und Synchronisierung geordnet. Kapitelverzeichnisse auf Telefon und Tablet untereinander. Dunkle Variablen für Hintergrund, Flächen, Text und Rahmen sichern Kontrast. |
| **Mobiler Kopf** | Doppelte Untertitel, Design- und Sprachsymbole auf Telefon und Tablet verborgen. Suche eigene Zeile, Fußtext getrennt von Werkzeugen. Keine doppelte Notizsuche. Tablet-Startseite vertikal zentriert ohne bildschirmhohen Leerraum vor dem Fußbereich. |
| **Quellenfilter** | Nur belegte Quellen erscheinen. Algebra, Analysis und Geometrie zeigen keine Sammlungen mit 0 Aufgaben. Fachwechsel mit 0 Treffern setzt auf Alle zurück. Start und Übersicht unterscheiden prüfungstypische Aufgaben, Lehrbuch und Sammlung. |
| **Kennungen** | Fehlereinträge verwenden A / M / G / E, Bank und Vorlagen GA / MA / GE / WE. Beispiele und Regel zum Anwachsen der Nummern präzisiert. |
| **Verlauf** | Die jüngsten 8 Gruppen öffnen automatisch. Einstellungen beschreiben aktuelle offene und ältere geschlossene Einträge und entfernen die alte Angabe von 6 Gruppen. |
| **Synchronisierung** | LOCAL FIRST und Servereinstellungen erläutern lokale Standardspeicherung, Sicherungsexport und -import oder Synchronisierung nach lokalem Start von server.js und Verbindung. |
| **Repository-Abgleich** | README entspricht dem letzten Webblock und klappt 19 Versionen bis 2026-11-10 ein. 109/115 Aufgaben, 30/57 Einträge, drei undefined-Kurztexte und sieben historische Gruppenzahlen korrigiert. |
| **Veröffentlichungen** | GitHub Releases behält einen Eintrag je Inhaltsdatum ohne alte parallele Tags oder Teilveröffentlichungen. README, CHANGELOG, Website und Release teilen eine Kurzfassung. |

<img src="assets/v2/20261113-changelog.png" alt="Versionsverlauf" width="820">

### 2026-11-12 · Gesamtprüfung und Qualitätsanforderungen

**13 Einträge · 13 Gruppen**

Nach Importbestätigung verbliebenen Dialog, statische 404/MIME-Antworten, API-Authentifizierung, SSRF und Größenlimits korrigiert. CI prüft Build-Gleichheit, bytegenaue Fachpakete, sechs Ansichtsgrößen, Sicherungsrundlauf und Leistung. 71 Tests bestanden.

| Gruppe | Änderungen |
|---|---|
| **Statische Dateien** | Fehlende Ressourcen liefern 404.html und Status 404 statt der Startseite für JS/CSS/Bilder. MIME-Typen für webmanifest, txt, xml und json sowie nosniff, no-referrer, DENY und Berechtigungsrichtlinien für statische und JSON-Antworten ergänzt. |
| **API-Sicherheit** | Alle /api-Pfade einschließlich health erfordern Anmeldung. Außerhalb der Loopback-Adresse wird ohne NOTEBOOK_TOKEN ein Zufallspasswort erzeugt. DNS- und Adressprüfung sperren localhost, interne Netze und Cloud-Metadaten als KI-Ziele. Über 6MB / 26MB folgen 413 und Verbindungsabbruch. |
| **Cache-Trennung** | Service Worker überspringt /api. Private Zustände und KI-Antworten gelangen nicht in Cache Storage. Offline bleiben nur statische Seiten und öffentliche Ressourcen. |
| **Datenschutz** | Nach bestätigtem Zusammenführen schließen Konflikt- und Importdialog gemeinsam und geben Einstellungen frei. Eintragszahl sinkt nicht, vorhandene Daten bleiben erhalten. |
| **Sicherungsrundlauf** | Automatisierter Browserablauf von Bankübernahme ins Fehlerheft über Editorspeicherung, gzip-Export in Einstellungen und Prüfung von app / version / entries nach Entpacken bis zum erneuten Import mit gleicher Anzahl und geschlossenen Dialogen. |
| **Build-Gleichheit** | Identische Kennungen für Stammverzeichnis, dist und dist-pages, gleiche Bytes in Stammverzeichnis und dist-pages, statische Dateien wie in src/static und passender HTML-Export. Abweichungen brechen ab. |
| **Fachpakete** | skills.json und gzip aus skills/ neu erzeugen, byteweise mit vorhandenen Paketen vergleichen und alle vier SKILL.md und Kapiteldateien auf Existenz und Inhalt prüfen. |
| **Browserinteraktion** | Bei 390×844, 360×800, 430×932, 834×1112, 1112×834 und 1440×1000 echte Klicks auf Fächer, Quellen, Kapitel, Abschnitte, Alles auswählen und Zurücksetzen im Prüfungsdialog, neue Notiz, Einstellungen und Verlauf. |
| **Leistung** | Gemessen wurden FCP 528ms, DOMContentLoaded 605ms, load 610ms, Bankwechsel 583ms und JS-Speicher 27MB. CI erzwingt die hinterlegten Grenzen. |
| **CI-Prüfungen** | GitHub Actions führt Regressionstests, Chromium-Installation, Build, Freigabeabgleich, Fachpakete, sechs Browsergrößen, Formeln und Leistung nacheinander aus. Fehler in Pflichtschritten verhindern die Freigabe. |
| **Datenkontrolle** | 1559 / 3522 / 1199 / 2883 = 9163 bestätigt. Der Unterschied zu 8940 stammt von 223 Wirtschaftsübungen am 11-12, ohne Verlust von 115 Aufgaben. GA-B0868 enthält U\subset V. GA-B0157 gibt Matrix A und Vektor b vor und fragt nach x1. |
| **Sicherheitstests** | Fehlende Datei 404, Manifest-MIME, externe Bindung ohne Passwort 401, private KI-Adresse 400 ohne Anbieteranfrage sowie funktionierender Dienst nach 413 für eine Anfrage mit 7MB. |
| **Regressionstests** | Insgesamt 71 Tests. Konsistenz prüft Serversicherheit und SW-Cache. npm run check umfasst Build und Fachmodule. Nach Änderungen an Code, Bank, Modulen oder Build-Konfiguration alle Prüfungen wiederholen. |

<img src="assets/v2/20261112-changelog.png" alt="Versionsverlauf" width="820">

### 2026-11-11 · Erweiterte Aufgabenbank und Abschnittsfilter

**24 Einträge · 24 Gruppen**

343 Abschnitte in 55 Kapiteln der vier Fächer ergänzt. Bank, Vorlagen, Prüfungen und Vorbereitung wählen erst Kapitel, dann Abschnitt. 115 überprüfbare Aufgaben (Wirtschaft 100, Algebra 12, Analysis 3) ergeben 8940. 66 Tests bestanden.

| Gruppe | Änderungen |
|---|---|
| **Datenstrom** | KI nutzt standardmäßig Streaming mit OpenAI choices[0].delta.content und Anthropic content block delta. Erstes Byte löst Rückruf aus, Inhalte werden stückweise gesammelt. Normales JSON bleibt möglich. Leerer Datenstrom meldet fehlende Antwort. |
| **Feldfortschritt** | KI-Erfassung zählt 21 JSON-Felder in Eingangsreihenfolge und schätzt das letzte nach Zeichenzahl im Bereich 8–88%. Beispiel „5 / 21 Felder empfangen · 27%“. Auswertung, Schreiben und Abschluss erreichen 90%, 96%, 100%. |
| **Aufgabenzahl** | Im Datenstrom des questions-Arrays zählen vollständige Fragen. Die laufende wird nach Zeichen geschätzt, Bereich 5–87% mit X / N empfangen. Paketende, Zusammenführen ohne Dubletten und Klausurprüfung erreichen 92%, 96%, 100%. |
| **Bewertung** | Einzelergebnisse treiben die KI-Bewertung von 70% bis 97% vor der Ergebnisanzeige. Beim Warten auf das erste Paket bleibt der tatsächliche Stand zwischen 5–70%, ohne vorzeitigen Abschluss oder Stillstand nach Antwort. |
| **OCR-Zeichen** | Bildpunkte schätzen die erwartete Zeichenzahl pro Seite. Erkannte Zeichen bestimmen 8% bis 94% und die Anzeige „X Zeichen erkannt“. Die dokumentierte Serverschnittstelle ohne Streaming bleibt bis zur Antwort bei 8%. |
| **Ordnen** | Automatisches Ordnen, KI-Wissenssuche und Ergänzung teilen den Datenstrom. Erstes Byte 8%, Titel, Inhalt, Buchkapitel und Tags bis 85%, Rückgabe 90%, abgeschlossenes Schreiben 100%. |
| **Einheitlicher Prozentwert** | Balken, Text und aria-valuenow nutzen dieselbe gerundete Ganzzahl, ohne Abweichung zwischen 11,8% und 12%. Rückschritte abfangen und Abschluss explizit auf 100% setzen. |
| **Regressionstests** | Feldzählung, Aufgabenlisten, gemeinsame Prozentwerte, Monotonie, Abbruch und leere Antworten ergeben 66 Tests. Bei 390 / 820 / 1440 stimmten Breite, Text und aria für 6% → 12% → 27% → 39% ohne Überlauf oder Skriptfehler überein. |
| **Formelgrundlinie** | MathML nutzt inline math mit Zeilenhöhe und Grundlinie des Textes. Matrizen, Brüche und Indizes drängen Satzzeichen nicht mehr in eigene Zeilen. Nur überbreite Formeln rollen horizontal. |
| **Maskierte Dollarzeichen** | Paarig maskierte Dollarzeichen wieder als Formelbegrenzer verwenden, überzählige innerhalb von cases und pmatrix entfernen. Geldbeträge behalten das Dollarzeichen. Keine verstreuten $ oder rohen LaTeX-Absätze. |
| **Rückstriche** | Fehlende Befehlszeichen in Algebra Kapitel sechs GA-B0868 / GA-B0869 / GA-B0870 ergänzt (U\subset V, v\in V, V=\mathbb{R}^2). In Bank, Prüfungen und Fehlerheft erscheinen keine bloßen Usubset oder mathbb mehr. |
| **Englische Begriffe** | Der Formelscanner überspringt Ausdrücke wie one-sided derivative in Erklärungen. Bindestrich und gerade Schrift bleiben erhalten. |
| **Datenprüfung** | QA und Build erkennen fehlende Rückstriche. Die 66 Tests sichern englische Begriffe, Begrenzer, Breite und Grundlinie ab. |
| **Matrixsprache** | 599 Matrixaufgaben erhielten Namen. Aus „Sei $...$“ wird „Sei $A=...$“. Koeffizientenmatrix A wird benannt. Fragen nach Rang, Eigenwerten, Determinante oder Rest folgen nach Komma mit ausdrücklicher Aufforderung. QA und Build sperren namenlose Matrizen und fehlerhafte Satzübergänge. |
| **Sammlungsregister** | advanced-algebra ergänzt Kapitel-, Abschnitts- und Methodenregister der ausgewählten Algebraübungen. mathematical-analysis erschließt Demidowitsch mit 6 Bänden und 1401 Seiten nach Ort und Typ. Beide Scans nutzen OCR nur zum Auffinden und beanspruchen keine vollständige Abschrift. |
| **Erfassung** | 115 überprüfbare Aufgaben ergänzt, darunter Algebra GA-TX048/049/050 und Determinanten GA-9001–GA-9009, Analysis MA-TX070/071/072 sowie Wirtschaft WE-9001–WE-9100 aus der Begleitbank. Insgesamt 8940 (1559 / 3522 / 1199 / 2660), davon 590 Lehrbuchübungen. Felder, Lösungsanfänge, vier verschiedene Optionen und Kategorien bestanden strenge QA. |
| **Abschnittsregister** | Lehrbuchverzeichnisse ergeben Algebra 10 Kapitel und 72 Abschnitte, Analysis 23 und 81, Geometrie 6 und 44, Wirtschaft 16 und 146, zusammen 55 Kapitel und 343 Abschnitte. Je Kapitel bleibt Gemischtes und Sonstiges. Sterne und Rückstriche zur Codeformatierung aus Namen entfernt. |
| **Verknüpfte Filter** | Bank, Vorlagen, Prüfungsdialog und Vorbereitung zeigen erst nach Kapitelauswahl belegte Abschnitte. Kapitelwechsel setzt Abschnitt zurück und aktualisiert Treffer und Leerzustand ohne Überlauf auf Telefon, Tablet und Desktop. |
| **Erweiterung** | 100 Auswahlfragen der Wirtschaftslehre bereinigt (WE-9001–WE-9100 aus 16 Kapiteln mit Originalantworten und Erklärungen). 9 offene Algebraaufgaben zu Determinanten aus Kapitel zwei geprüft (GA-9001–GA-9009 über Cramersche Regel, Interpolation und Vandermonde-Determinanten) mit standardisierten Fragen, Lösungen, Lernzielen und Fehlerhinweisen. |
| **Mindestzahlen** | Strenge QA, Build, Konsistenz und Python-Prüfung ersetzen starre Summen, genau 10 pro Gruppe und 15 je Kapitelkategorie durch Untergrenzen. Gesamt- und Fachzahlen, 10 Aufgaben je Gruppe und zehn Typen bleiben beim Ausbau abgesichert. |
| **Repository-Aufbau** | README verschiebt Quellen, Build und Open Source hinter Technik vor Rückmeldung. 590 Lehrbuchübungen und 8940 insgesamt. Quellen und SHA256SUMS verweisen auf v2026.11.11. Start- und Oberflächenbilder verwenden 20261111. Testzahl 66. |
| **Touchgrößen** | Prüfungsvorbereitung und Notizen mindestens 34px am Desktop, 38px auf Tablets und 40px mobil. Fachrichtlinien und Beispiele 34 / 40px, Schließen von Dialogen und Meldungen 34 / 40px. |
| **Kleine Schrift** | LOCAL FIRST, Kapitelnummern und Vorlagenzahlen sowie D1/3/7/15/30 in Richtlinien verwenden 10px. MathML steuert Indizes selbst. |
| **Verlaufskontrolle** | 20 Daten mit Build-Tagen verglichen. Ein Block für 11-11, unveränderte historische Zahlen bis 11-10. GitHub Releases behält einen Eintrag pro Datum. |

<img src="assets/v2/20261111-changelog.png" alt="Versionsverlauf" width="820">

### 2026-11-10 · Rückkehr zur früheren Gestaltung und Geräteanpassung

**22 Einträge · 22 Gruppen**

Farben und Layout von 2ea474da mit cremefarbenem Papier, Ziegelrot, Serifengruß und Kartenschatten wiederhergestellt. Echter Fortschritt für Erfassung, KI-Aufgaben, Bewertung, Notizübertragung und OCR bleibt. Touchbedienung und Schrift auf drei Geräteklassen verbessert. 57 Tests bestanden.

| Gruppe | Änderungen |
|---|---|
| **Richtlinientabellen** | Der Formelscanner verwechselte Spaltentrenner und 2–4 mit Formeln. Dadurch rutschten Eintragsinformationen in die Anforderungsspalte und die Position blieb leer. Markdown verarbeitet ganze Zeilen mit drei bündigen Spalten und Inline-Formeln in Zellen. |
| **Mobile Leiste** | Auf Telefon und Tablet rollen Marke, Suche, Fächer, Reiter, Prüfungsvorbereitung und Notizen mit. Die 150–234px hohe Leiste verdeckt keine Aufgaben mehr. Desktop behält fixierte Navigation. |
| **Meldungsschwerpunkte** | Aus 3 Änderungen wurden 3 Schwerpunkte zur Unterscheidung von 28 Änderungen / 28 Gruppen. Signaturen enthalten notifyItems. Am selben Tag werden nur geänderte Gruppen gemeldet. Schnappschüsse erst nach Versand speichern, damit Neuladen nichts wiederholt. |
| **Prüfungsvorbereitung** | Datum, Dauer und Materialzahl erscheinen nur in Formular und Materialbereich. Bei fehlendem Material keine doppelten Zugänge für Fehler oder Bank. Ohne Termin entfällt der einzelne Strich. |
| **Einstellungen** | „Umfang des aktuellen Fachs“ unterscheidet Fach- von Gesamtzahlen. Irreführendes v1 entfernt. Erster Gruß heißt im Fehlerheft für vier Fächer willkommen. |
| **Touch und Lesbarkeit** | Mobile Kopf- und Fußsymbole 40×40px, Tablet und Desktop 36px. Zurücksetzen, Prüfungsfächer, Fachwechsel und Vorlagenkopie mindestens 34–40px. Nebenaktionen 34px statt 25–32px. Untertitel, Fußbeschriftung und Status 10,5–11px. |
| **Aufgabenkarten** | Bei Typangabe im Titel entfällt die doppelte Kennzeichnung für Auswahl-, Lücken- oder offene Aufgaben. Sonst bleibt sie erhalten. Filter und Typen unverändert. |
| **Verlaufskorrektur** | Defektes Rückschrittzeichen vom 11-02 entfernt, Geometrie auf 900 und 2751 auf 2750 berichtigt. Historische Angabe 8352 = 1500 + 3450 + 900 + 2400. Widersprüchliche README-Aussage vom 11-08 über Anzeige von nur 30 der 57 Punkte und Entfernen der Barrierefreiheit gestrichen. Quellstruktur, Sprachen und Werkzeuge sowie Build und Open Source zusammengeführt, doppelte Lizenz-, Build- und lokale Hinweise entfernt. |
| **Releases bündeln** | Ein GitHub Release pro Datum mit reinen Datums-Tags für 11-09 v2026.11.09, 11-08 v2026.11.08 und 10-25 v2026.10.25. Releases und Tags mit Zusätzen wie -2 bis -10 entfernt. |
| **Regressionstests** | Spaltentrenner, Meldungssignatur, Farben, Gruß, doppelte Prüfungsübersicht, mobile Kopfzeile und Geräteanpassung zusätzlich zu strenger QA, Konsistenz und 390 / 820 / 1440 geprüft. |
| **Farben zurücksetzen** | Cremefarbenes Papier, Ziegelrot, Schatten und Dekor gemäß 2026.11.10-2ea474da wiederhergestellt. Kühles Papier, Dunkelgrün, serifenlose Titel und Schattenunterdrückung entfernt. |
| **Begrüßung** | Startseite verwendet den eingestellten Namen und acht zeitabhängige Grüße für Morgengrauen, frühen Morgen, Vormittag, Mittag, Nachmittag, Abenddämmerung, Abend und späte Nacht. |
| **Willkommen** | Warmer Dialog mit rundem Siegel, Leistungskarten, Erläuterungen und „Erst umsehen / Einstellungen“ wiederhergestellt. Kühle Gestaltung und englische Beschriftungen entfernt. |
| **Symbole** | Marke, Fußwerkzeuge, Glocke, Schließen, Akzente und Statusfarben folgen wieder der warmen Palette aus 2ea ohne kühle Konturen oder dunkelgrüne Auswahl. |
| **Geräteprüfung** | Bei 390 / 820 / 1440 Begrüßung, Willkommen, Fehler, Bank, Vorlagen, Richtlinien, Notizen, Prüfung und Verlauf geprüft. Einheitliche warme Gestaltung, echter Fortschritt, kein Überlauf oder Skriptfehler. |
| **Späte Nacht** | Von 23:00–05:00 fragt die Fachauswahl, womit Sie morgen fortfahren möchten. Tagsüber fragt sie nach dem Einstieg. Die Nachtfrage passt zur Ruheempfehlung. |
| **Schriftstufen** | Auf allen Geräten Markenuntertitel 10,5px, Starthinweise, Zahlen, Filterzahlen und Fachsprünge 11px, Meldungszähler 10px, Notizabschnitte 10px. Kleine 8,5–9,5px entfallen. |
| **Prüfungshinweis** | Bei fehlendem Material verweist der Text mobil passend auf den Seitenanfang statt nach rechts oben. |
| **Echter Fortschritt** | KI-Erfassung, Erstellung und Bewertung, Notizübertragung und Scan-OCR zeigen erledigt / gesamt bei bekannter Menge, sonst Aktivität. Keine erfundenen Stufen von 33% oder 67%. |
| **Wartezeit** | Ab Anfrage alle 250 Millisekunden auf Zehntelsekunden aktualisieren, etwa 5,2 Sekunden. Pulsierender Punkt und rückrufgesteuerte Phasen zeigen Aktivität. Ergänzungsmeldungen desselben Tages verwenden lokale Uhrzeit statt UTC. |
| **Aufgabenfortschritt** | Erstellung zählt zurückgegebene Pakete, etwa 6 / 27 vor dem nächsten Abruf. Nach Modellantwort prüft die Bewertung einzeln, lässt Zeit zum Zeichnen und aktualisiert Phasen und Fortschritt bis zum Ergebnis. |
| **Fortschrittsprüfungen** | Tests verbieten feste Prozentsätze, verlangen 0,1 Sekunden Genauigkeit, ausdrücklichen Abschluss und Ausblenden nach Abbruch. Bei 390 / 820 / 1440 kein Überlauf und kein verdeckter Abbruch. Insgesamt 57 Tests. |

<img src="assets/v2/20261110-changelog.png" alt="Versionsverlauf" width="820">

### 2026-11-09 · Lange Vorgänge, Formeln und Repository-Sprachen

**28 Einträge · 28 Gruppen**

Meldungen, Prüfungen, längere Vorgänge und Filter um Formel- und Zahlenkorrekturen ergänzt. Die erzeugte 15MB-Datei ist linguist-generated, damit Sprachstatistiken die Quellen abbilden. Ausführbare Python-Prüfung und Paketierung, Shell-Prüfungen, Makefile und Sprachkontrolle ergänzt. 28 Änderungen / 28 Gruppen. 51 Tests, strenge QA, Konsistenz und drei Geräteklassen bestanden.

| Gruppe | Änderungen |
|---|---|
| **Alle als gelesen markieren** | Der neue Befehl ersetzt Alles löschen. Alle Meldungen bleiben gespeichert. Ohne ungelesene Meldungen ist die Aktion deaktiviert und weist darauf hin. |
| **Zählerposition** | Auf Telefon, Tablet und Desktop sitzt die rote Zahl oben rechts an der Glocke mit der Schaltfläche als Bezugspunkt statt am Seitenrand. |
| **Meldungsaufbau** | Aufgeklappte Meldungen zeigen Datum und Titel, Kurzfassung und nummerierte Gruppenkarten mit Namen und Text. Listen zeigen Zusammenfassung oder ersten Punkt. Titel umgehen die Formeldarstellung und bewahren Abstände um ·. |
| **Prüfungsregeln** | Nach Kapitelauswahl für Bankprüfungen erscheint „Aufgaben bereit“. Regeln erscheinen einmal beim Prüfungsstart und verlangen Zustimmung. |
| **Regeltext** | Standardprüfungen bewerten anhand lokaler Musterantworten. Handschrift wird nicht erkannt und kann vorsorglich 0 Punkte erhalten. Ergebnisse behalten Lösungen und Kernpunkte. |
| **Fortschrittskarte** | Gemeinsame Karte rechts unten zeigt Titel, vergangene Sekunden, Phasen, echten Fortschritt und Zahlen. Abschluss, Fehler und Abbruch ändern Aktionen und Status. Ohne Gesamtzahl nur Aktivität. |
| **KI-Erfassung** | Fehlereinträge durchlaufen 4 Phasen von Aufbereitung über KI-Anfrage und Speicherung bis Abschluss. Phase N / 4 und tatsächliche Wartezeit ersetzen allgemeinen Ladetext. |
| **Erstellen und bewerten** | Erstellung zeigt erzeugt / gesamt. Bewertung durchläuft 4 Phasen für Lesen, KI-Bewertung, Einzelkontrolle und Ergebnis mit Phase N / 4 und aktueller Erklärung. |
| **Notizübertragung** | PDF-Import, Sammelexport und Scans zählen Seiten, Dateiimport zählt Dateien. Bei bekannten Mengen erledigt / gesamt, sonst Aktivitätsanzeige. |
| **Scan-OCR** | Texterkennung der aktuellen Seite zeigt Bildvorbereitung, Erkennung und Schreiben mit vergangenen Sekunden und Zeichenzahl. Abbruch möglich, Fehlermeldung bleibt. Fortschritt liegt über dem Scandialog. |
| **Übersetzen und ergänzen** | KI-Übersetzung, Wissenssuche und Ergänzung teilen Phasen, erledigt / gesamt und Wartezeit und schließen bei Erfolg, Fehler und Abbruch korrekt ab. |
| **Abbruch und Tests** | Abbrechen beendet die Anfrage. Fehler behalten Hinweise und Schließen. Anbindung, bekannte und unbekannte Mengen, Abbruch, Dialoge und drei Layouts ergeben 51 Tests. |
| **Inline-Formeln** | Kurze einzeilige $$...$$ erscheinen im Text. Nur Matrizen, Fallunterscheidungen, mehrzeilige Herleitungen und sehr lange Ausdrücke stehen separat. |
| **Listen und Kernpunkte** | Der Scanner bewahrt Markdown-Zeichen wie -, * und 1. bei Lösungspunkten und Fehlerhinweisen. Einträge bleiben getrennt, kurze Formeln auf der Grundlinie. |
| **KI-Vorgaben** | Erfassung und Aufgabenerstellung verlangen vollständige Sätze in points / pitfalls und bevorzugen Inline-Formeln ohne einzelne Symbole oder halbe Gleichungen in eigenen Zeilen. Bestehende Inhalte bleiben unverändert. |
| **Geräteprüfung** | Fehler, Bank und Prüfungen bei 390 / 820 / 1440 mit Inline-Formeln ohne Überlauf oder Skriptfehler. Listen, kurze Ausdrücke, Matrizen und lange Formeln bringen den Stand auf 51 Tests. |
| **Leerzeichen** | Abstände um Text, zwischen Sprachen, Zahlen und Chinesisch und beiderseits von Schrägstrichen in Meldungen, Verlauf und Lösungen erhalten, etwa bei Markdown-Listen und 19 Änderungen / 19 Gruppen. |
| **Filter zurücksetzen** | Fehler, Bank und Vorlagen setzen Kapitel, Typ, Format, Vorlage, Schwierigkeit, Datum, Sterne, Reihenfolge und Quelle gemeinsam zurück. Ohne Filter deaktiviert. Trefferzahl sichtbar und vorgelesen. |
| **Bankquellen** | Alle, prüfungstypisch und Lehrbuch lassen sich mit Kapitel und Typ samt Trefferzahl kombinieren. Alte Filter starten mit Alle. Vorlagen- und Wissenslinks löschen alte Quellenwahl. |
| **Filtertests** | Zurücksetzen, Quelle, Vorlagenkapitel und Migration ergeben 51 Tests. Bei 390 / 820 / 1440 passen drei Filterleisten einzeilig ohne Überlauf mit korrekter Deaktivierung und ohne Skriptfehler. |
| **Überschriften** | Fehlende Leerzeichen nach ## und ### vor Darstellung ergänzen. Wissensabschnitte trennen sich korrekt und Hierarchie, Verzeichnis und Text stimmen überein. |
| **Chinesischer Fettdruck** | Schließende Fettzeichen auch vor chinesischem Text und Satzzeichen erkennen, etwa bei Anwendung 1. ** innerhalb von Formeln bleibt erhalten. |
| **Lange Formeln** | Inline-Ausdrücke in langen Beweisen bleiben trotz früherer Verwechslung mit fehlerhaften Dollarzeichen vollständig. Öffnende Klammern, λ, anschließende Punkte und horizontales Scrollen bleiben erhalten. |
| **Antwortoptionen** | Ungültige Zeilenwechsel als Rückstrich mit y in Option A von GA-B0328 und GA-B0388 durch zweizeilige cases entsprechend übrigen Optionen ersetzt. Antwort bleibt D. |
| **Satzwiederholungen** | 60 doppelte Schlusssätze entfernt. QA und Build prüfen ungültige dreifache Rückstriche, Satzdubletten, Überschriften ohne Abstand und chinesischen Fettdruck. 42 Markdown-Tests und alle 51 Tests bestanden. |
| **Repository-Sprachen** | Erzeugte index.html mit 15MB als linguist-generated markiert. GitHub Languages zählt die 32KB-Vorlage, JS, CSS, Python, Shell und Makefile statt nur HTML / JavaScript / CSS. |
| **Werkzeuge** | Python-Bankprüfung und Paketierung, Shell-Gesamtprüfung und Makefile laufen unabhängig von Autorenverzeichnissen über python tools/audit_bank.py --strict-difficulty, python tools/package-source.py --all, bash tools/check.sh und make check. |
| **Sprachprüfung** | npm run check und CI prüfen HTML, CSS, JavaScript, Python, Shell und Makefile, mindestens 12KB Python und die Kennzeichnung der erzeugten Datei, damit die Statistik nicht auf HTML allein zurückfällt. |

<img src="assets/v2/20261109e-changelog.png" alt="Versionsverlauf" width="820">

### 2026-11-08 · Formeln, Prüfungsseite und Fortschritt

**57 Einträge · 57 Gruppen**

Am 11-8 kamen zu 54 vorhandenen Punkten 3 Verbesserungen des KI-Fortschritts. Erfassung, Erstellung und Bewertung zeigen reale Phasen und Wartezeit. Erstellung zählt Aufgaben, Abbruch beendet die Anfrage ohne Prüfungsregeln. Abgebrochene Bewertung nutzt Musterantworten. 57 Änderungen / 57 Gruppen. 40 Tests, strenge QA und Konsistenz bestanden.

| Gruppe | Änderungen |
|---|---|
| **Echter Fortschritt** | KI-Erfassung, Erstellung und Bewertung teilen eine Fortschrittsanzeige. Erstellung zählt erhaltene Aufgaben gegen die Gesamtzahl. Erfassung und Bewertung zeigen Phasen und Wartezeit. Bei unbekannter Menge Schritt N / M ohne Prozentsatz. |
| **Abbruch und Fehler** | Erstellungsabbruch beendet die Netzwerkanfrage. Späte Ergebnisse öffnen keine Prüfungsregeln. Abgebrochene KI-Bewertung nutzt Musterantworten. Leere Objekte und fehlende Felder verursachen keine Nullzugriffe. |
| **Fortschrittsprüfung** | Komponente, drei Anbindungen, Abbruch und leere Bewertung ergeben 40 Tests neben strenger QA und Konsistenz. Veröffentlichter Code ohne Debug-Hilfen. |
| **Startwerkzeuge** | Verlauf, Sprache, Einstellungen und Meldungen stehen auf Telefon und Tablet wieder im umbrechenden Fußbereich. Prüfungskarte und Untertitel bleiben frei. 36px Touchgröße und Tastaturfokus bleiben. |
| **Verlauf bündeln** | Drei Blöcke vom 2026-11-08 mit Lesestatus, Oberflächenabgleich und Prüfkorrekturen zu 57 Punkten zusammengeführt. Barrierefreiheit und andere gültige Gruppen erhalten. Dubletten und Zwischenstände (28/30 Tests, 203/287 Dateien) entfernt. Build-Daten ersetzen keine historischen Daten. |
| **Datumsprüfung** | Erzwungene Datierung des ersten Blocks auf den Build-Tag entfernt. QA prüft einen Block je Tag, keine Zukunftsdaten und Zahlen je README/CHANGELOG-Block. Aufgeteilte oder zukünftige Einträge verhindern den Build. |
| **Plaketten** | Neun README-Plaketten in Orange, Rot, Grün, Blau, Bernstein, Violett, Magenta, Cyan und Graublau. RELEASE verweist auf den Tag und VERSION auf die Build-Kennung. |
| **Routenprüfung** | Bei 390 / 820 / 1440 Start, Übersicht, Fehler, Vorlagen, Bank, Richtlinien, Notizen, Prüfung und Verlauf geprüft. Werkzeugleiste verdeckt nichts. Kein Überlauf oder Skriptfehler. Lange Formeln rollen innerhalb ihres Blocks. |
| **Ausgabedateien** | dist, dist-pages, 四科错题本.html, statisches ZIP, source.zip und SHA256SUMS neu erstellt. Verlaufsbild 20261108e, README und Release zeigen denselben Build. |
| **Dokumentation** | README, CHANGELOG und GitHub Releases verwenden denselben Verlauf mit allen 57 Änderungen / 57 Gruppen geöffnet und älteren Blöcken erhalten. Repository-Zahlen, Links und Bilder mit dem aktiven Build verglichen. |
| **Teststand** | Fortschritt und Abbruch bei bekannten und unbekannten Mengen, drei Abläufen, Erstellungsabbruch und leerer Bewertung geprüft. 40 Tests ergänzen strenge QA und Konsistenz. |
| **Zulässige Elemente** | Textverlust in Markdown und als Formeln gelesene maskierte Tags behoben. Fett, Kursiv und wörtliche spitze Klammern bleiben. Unbekannte Tags entfernen und Text behalten. script und iframe samt Inhalt entfernen. Tests ergänzt. |
| **Tabellen** | Markdown-Zeilen in Bank, Fehlerheft und Notizen als Tabellen statt $...$ darstellen. Zellformeln bleiben inline. |
| **Barrierefreiheit** | Fachreiter mit role="tablist" und aria-label. Beschriftungen von Marke und Start entsprechen sichtbarem Text. --faint erfüllt Kontrast mit #5f665c hell und #9aa091 dunkel. |
| **PDF erneut laden** | Fehlgeschlagene Lade-Promises verlassen den Cache. Nach Netzfehler direkt ohne Neuladen erneut versuchen. |
| **LAN-Passwort** | Ohne NOTEBOOK_TOKEN erzeugt und zeigt node server.js --lan ein Zufallspasswort und verweigert im Fehlerfall den Zugriff. Ohne Passwort folgt 401. |
| **Zugangsdaten** | Lokaler Dienst liest ~/.dsh nur bei ausdrücklichem ALLOW_DSH_CREDENTIAL_REUSE=1. |
| **Druckhinweis** | LOCAL FIRST erscheint nicht im Druck. Startprotokoll von drei auf vier Fächer korrigiert. |
| **Kleinere Sicherungen** | Standardmäßig enthält v4 eigene Fehler, Vorlagen, Aufgaben, Notizen und Einstellungen. 8825 integrierte Aufgaben und 118 Vorlagen bleiben ausgeschlossen, damit Import den Bestand nicht zurücksetzt. |
| **Fachmodule** | Vier Module zuerst aus skills/ des Repositorys laden. Frische Kopien bauen ohne SKILLS_ROOT oder privates Autorenverzeichnis. |
| **Offline-Cache** | Ein Service Worker speichert die erste erfolgreiche Seite zum Offline-Neuladen. Statische Auslieferung bevorzugt weiterhin das Netz. |
| **Statische Ressourcen** | robots.txt, sitemap.xml, manifest.webmanifest, favicon.svg, 404.html und canonical/og/twitter-Metadaten ergänzt. Build und Veröffentlichung kopieren diese Dateien. |
| **Unbekannte Routen** | Ungültige #/-Links melden fehlende Seiten und berichtigen die Adresse auf Start oder aktuelle Fachübersicht. |
| **Vorlagenzahlen** | Start und Übersicht zählen wie die Bibliothek eigene Vorlagen mit. Wirtschaft verwendet keine feste 16 mehr. |
| **Schlüsselhinweis** | Einstellungen erklären lokale Speicherung in localStorage, Ausschluss vom Sicherungsexport und erneute Eingabe auf anderen Geräten. |
| **Sprachen** | README ersetzt die Angabe von 10 integrierten Sprachen durch vollständiges vereinfachtes Chinesisch, teilweise traditionelles Chinesisch und 8 über konfigurierte KI erzeugte Sprachen. Plakette „Chinesisch + KI“. |
| **QA-Skripte** | Drei Skripte nutzen dynamische Ports, vorübergehende Server, automatisches Schließen des Willkommens und isolierte Testdaten. i18n-Schlüssel aus Quellen lesen. Formelprüfung ohne Python. |
| **Seitenköpfe** | Start, Übersicht, Fehler, Bank, Vorlagen, Richtlinien, Notizen und Prüfung richten Titel, Untertitel und Aktionen am Desktop unten aus, mobil und auf Tablets untereinander. Begrenzte Untertitel, umbrechende Aktionen und bündige Trennlinien schützen Überschriften. |
| **Notizbreite** | Desktop-Regale und Wissenskarten folgen der allgemeinen Inhaltsbreite. Schriftgrößen für Text, Tags und Fußbereich neu gestaffelt. Mobil wieder einspaltig. |
| **Prüfungsphasen** | Gewählte Klausurerstellung oder Prüfung mit linkem Farbstreifen, hellem Hintergrund und Tastaturfokus. Inaktive Phase kontrastärmer. Mobil einspaltig. |
| **Verlaufsdetails** | 12 lange Einträge vom 11-02 in 26 Themen aufgeteilt. Prüfungsvorbereitung, Klausuren, Prüfungen, Lücken, Dokumentformeln, Gesamtpunktzahl, Exportumbrüche, Erhalt bei Löschung, Ausbau, Typen, Typbereinigung, Neuerstellung, Bewertungslayout, leere Antworten, Ergebnisschwierigkeit, Fragen, Auswahlantworten, Zufallsklausuren, KI-Bewertung, Wissenssuche, Formeln und Handschrift, Fächer und Module, Quellen, Open Source, Geräteanpassung und Repository-Abgleich. Drei Blöcke vom 11-08 ohne Dubletten zusammengeführt. |
| **Verlauf bereinigen** | Doppelten Absatz nach der Tabelle vom 11-01 entfernt. Überschriften vom 10-30 auf Datum · Thema vereinheitlicht. Einträge vom 11-08 zusammengeführt. Historische Endstände unabhängig vom Build-Datum bewahrt. |
| **Repository-Aufbau** | Bild 20261108c vom Ende des Blocks 10-31 zur passenden Version verschoben. Grundbestand 8352 mit je 10 Auswahl-, Lücken- und offenen Aufgaben pro Kapitel und Stufe 1–5★ plus 575 Lehrbuchübungen außerhalb der Quote. Einstellungsbreiten auf Tablet und Desktop 780 / 860. |
| **Verlaufskontrolle** | qa-site-consistency vergleicht README-Datum, Titel, Einträge, Gruppen und Tabellenzeilen je Block mit dem Verlauf und prüft die Zuordnung des neuesten Bildes. Abweichungen und fehlende Bilder stoppen den Build. |
| **Geräteprüfung** | Bei 390 / 820 / 1440 Start, alle Fachübersichten, Fehler, Vorlagen, Banken und Richtlinien sowie Notizen, Prüfung und Verlauf geprüft. Kein Überlauf oder Skriptfehler. Lange Formeln rollen blockweise. |
| **Lesestatus** | Nur Öffnen einer einzelnen Meldung markiert sie als gelesen. Öffnen und Schließen des Fensters ändern Ungelesen-Zahl und Plakette nicht. |
| **Sichtbarer Text** | Abweichende aria-label-Werte bei Marken- und Mobillinks durch title-Hinweise ersetzt. Heller Repository-Text auf 10,5px und kleine Schrift von 9–9,5px auf 10px erhöht. |
| **Umklassifizierung** | 150 Algebra-Anwendungen mit bloßer Standardfloskel und 100 Fehleranalysen ohne diagnostische Hinweise zu Rechenaufgaben umklassifiziert. Titel angepasst und 8825 / 55 / 825 sowie 10 pro Gruppe erhalten. |
| **Qualitätsregeln** | QA, Build und Tests sperren künstliche Anwendungsvorsätze, Algebra-Fehleranalysen ohne Fehlersignal und bei Aufgaben außerhalb des Lehrbuchs Titelkategorien, die von category abweichen. |
| **Quellpaket** | source.zip aus dem Arbeitsbaum ohne node_modules, dist, Sicherungen, debug und erzeugte Dateien neu gebaut. SHA256SUMS beigefügt. Entpacken, npm ci, 40 Tests, Build und strenge QA bestanden. |
| **Bekannte Grenzen** | README dokumentiert weiterhin die anfängliche Verarbeitung einer 14,9MB-Einzeldatei, leere verification/relatedEntries und teils fehlende templateId als offene Punkte. |
| **Doppelte Hinweise** | Bei beschädigtem Speicher oder blockierter Wiederherstellung bleibt trotz wiederholter Schreibvorgänge nur eine gleichlautende Meldung sichtbar. |
| **Optionen übernehmen** | Bankaufgaben behalten beim Übernehmen ins Fehlerheft Optionen A–D mit Leerzeilen und korrekt dargestellten Formeln in der Detailansicht. |
| **Formelbegrenzer** | Arithmetik wie 1/n < b-a in chinesischem Text erkennen. Dollarzeichen, Unicode-Indizes, lim und chinesische Brüche normalisieren. In 92837 Feldern aus Bank, Fehlern und Prüfungen raw=0 und Formeltokens=0. |
| **MathML** | display:inline durch display:inline math ersetzt, Kindelemente auf revert. Brüche, Matrizen und Indizes sind nicht mehr auf 15px Textzeilenhöhe begrenzt und bleiben mit Zahlen bündig. |
| **Teilaufgaben** | Beweise und Lösungen beginnen (1), (2) usw. in eigenen Absätzen. Lange Ausdrücke mit Abstand rollen mobil innerhalb ihres Blocks, ohne Folgezeilen zu verdrängen. |
| **Matrizen und Kernpunkte** | vmatrix-Zeilentrenner in 3 Analysisaufgaben ergänzt. In 62 Kernpunkten ungepaarte Backticks und in 7 hängende Operatoren entfernt. Formeln wieder vollständig. |
| **Banktitel** | Doppelte Endungen · N★ aus 2400 Wirtschaftstiteln entfernt. Sterne erscheinen nur im Abzeichen. Titel bleiben ungeteilt. |
| **Mathematische Sprache** | 6 gemischtsprachige Bezeichnungen der archimedischen Eigenschaft in Analysis vereinheitlicht und 4 Umbrüche davor berichtigt. |
| **Mobile Aktionen** | Bank- und Fehleraktionen einschließlich Markdown kopieren stehen zweispaltig. Matrizen, Brüche und Teilaufgaben in Bank, Fehlern und Prüfungen bei 390 / 820 / 1440 geprüft. |
| **Formeltests** | Chinesische Arithmetik, geschützte Daten und Kennungen, übernommene Optionen, MathML-Boxen und zwei mobile Spalten ergeben 40 Tests neben strenger QA und Konsistenz. |
| **Fixierte Leiste** | Eine feste Hülle hält Restzeit, Anzahl beantworteter Fragen und Abgabe über der gesamten Klausur sichtbar. Größenwechsel verschiebt den Text nicht. |
| **Automatisch verkleinern** | Nach einer Bildschirmhöhe wird die Leiste schmal und bleibt beim teilweisen Zurückrollen schmal. Erst ganz oben erscheinen wieder alle Informationen. |
| **Desktopbedienung** | Mauskontakt öffnet, Verlassen schließt, Klick schaltet um. Abgeben und Vorübergehend verlassen lösen keinen ungewollten Wechsel aus. Scrollposition bleibt erhalten. |
| **Touchbedienung** | Auf Telefon und Tablet durch Antippen umschalten. Herunterziehen der Leiste öffnet sie ohne Rückkehr zum Seitenanfang oder Verschieben der Berührungsposition. |
| **Flackern vermeiden** | Übergänge für Höhe und Abstände entfernt. Feste Hülle misst nach Sprachwechsel und langen Beschriftungen neu. Umbruch verhindert Überlauf und wiederholtes Umschalten. |
| **Prüfungsseitentests** | Fixierung, konstante Hülle, Schutz am Seitenanfang, automatische Erweiterung nur oben, Maus und Klick sowie Antippen und Herunterziehen geprüft. Bei 390 / 820 / 1440 in zehn Sprachen kein Überlauf oder Skriptfehler. |

<img src="assets/v2/20261108e-changelog.png" alt="Versionsverlauf" width="820">

### 2026-11-07 · Typografie und Repository-Abgleich

**9 Einträge · 9 Gruppen**

Kapitelnummern und Sterne von der Formelerkennung ausgenommen. Überschriften in Bank, Vorlagen und Fehlerliste ergänzt. 16 Daten geprüft und Verweis auf 11-06 aus 11-05 entfernt. README, CHANGELOG und Bilder abgeglichen. Layout und Formelrollen auf Telefon, Tablet und Desktop geprüft.

| Gruppe | Änderungen |
|---|---|
| **Banktitel** | Klartext verhindert dreizeiligen Umbruch von · 2★ in Wirtschaftstiteln. Seitentitel „Aufgabenbank“ mit Untertitel zu Prüfungstypen und Lehrbuchübungen. |
| **Überschriften** | Verborgene zweite Ebene in Bank, Vorlagen und Fehlerliste ergänzt. Vorlagenabschnitte von h5 auf h4 umgestellt. Schriftgröße unverändert, bessere Reihenfolge für Vorleseprogramme. |
| **Verlaufsdaten** | 16 Daten mit dem Build-Tag verglichen. Verweis auf 11-06 aus 11-05 entfernt. Jeder Block beschreibt seinen Tagesstand. |
| **Repository-Dokumente** | README, CHANGELOG und GitHub README für 11-07 mit 9 Änderungen / 9 Gruppen abgeglichen. Neun verschiedene Plakettenfarben bestätigt. Bilder von 20261107. |
| **Geräteprüfung** | Bei 390 / 820 / 1440 Startseite, vier Fachübersichten, Fehler, Vorlagen, Banken und Richtlinien, Notizen, Prüfung und Verlauf geprüft. Kein Überlauf oder Skriptfehler. Lange Formeln rollen lokal. |
| **Begrenzer** | Einzelne Dollarzeichen im Fehlertext legen nachfolgendes LaTeX nicht mehr offen. Inline- und Blockformeln sowie x in Codeblöcken erscheinen korrekt. |
| **Matrizen und Transposition** | Hochgestellte Transpositionszeichen, Indizes und lange Matrixbeweise korrigiert. Lange Blöcke rollen horizontal ohne sichtbare LaTeX-Befehle im Text. |
| **Kernpunkte** | Abgeschnittene Lösungspunkte in 23 Aufgaben (15 Algebra, 8 Geometrie) ergänzt und geteilte Formeln wieder zusammengefügt. |
| **Qualitätsprüfung** | Markdown-Tests prüfen einzelne Dollarzeichen, sichtbares LaTeX und Formelzahl. QA und Build stoppen bei abgeschnittenen Formeln oder ungepaarten Begrenzern. |

### 2026-11-06 · Datum, Build und Feiertage

**3 Einträge · 3 Gruppen**

Build-Kennungen folgen dem tatsächlichen lokalen Datum. Verlauf und Dokumentation verwenden nicht mehr fest 2026-11-05. Vor Veröffentlichung Build, drei Ansichten und Dokumente abgleichen. Offiziellen Feiertagsplan des chinesischen Staatsrats für 2027 zur Abrechnung von Feiertagen und verlegten Arbeitstagen eingebunden.

| Gruppe | Änderungen |
|---|---|
| **Datumsabgleich** | Lokales Datum ersetzt den festen Wert 2026.11.05. Dieser Build, Verlauf und Repository-Dokumentation verwenden 2026-11-06. |
| **Freigabeprüfung** | Vor Veröffentlichung Build-Kennung, Verlauf, README und aktive Seiten auf drei Geräteklassen vergleichen, damit Versions- und Dokumentdatum übereinstimmen. |
| **Feiertage 2027** | Offizieller Plan für 2027 in Monat/Tag. Neujahr 1/1–1/3, Frühlingsfest 2/5–2/13, Qingming 4/3–4/5, Arbeit 5/1–5/5, Drachenbootfest 6/9, Mondfest 9/15 und Nationalfeiertag 10/1–10/7. Verlegte Arbeitstage 1/31, 2/14, 5/8, 9/26 und 10/9 nutzen werktägliche Spitzenpreise. |

### 2026-11-05 · Datensicherheit, Formeln und offene Quellen

**47 Einträge · 47 Gruppen**

Vier Fachmodule aktualisiert, Wissenssuche und Formeldarstellung korrigiert. 150 Beweise und 46 Gegenbeispiele neu geschrieben, bei 187 Aufgaben doppelte Optionen beseitigt und 575 Lehrbuchaufgaben ergänzt. 8825 Aufgaben einzeln geprüft und über 200 Stellen korrigiert. Speichern, Sicherung und Zusammenführung mehrerer Tabs verbessert.

| Gruppe | Änderungen |
|---|---|
| **Fachmodule** | Webpaket neu erzeugt mit advanced-algebra ch01–ch10, überarbeitetem mathematical-analysis ch01–ch23, sechs aktualisierten Kapiteln analytic-geometry und neuer Einführung als Kapitel 0 in western-economics mit nun 17 Kapiteln. |
| **Wissenssuche** | Titelsuche ignoriert 的 und 性, damit Stetigkeit einer Funktion Kapitel vier statt eins findet. KI darf direkte lokale Erklärungen nicht durch „Kein Treffer“ ersetzen. skills.json neu erzeugt. |
| **Formeln** | Bank, Fehler und Prüfungserklärungen verwenden Markdown + Temml ohne sichtbare Rohbefehle. Kapitelsuche berücksichtigt Fließtext, sodass Normalformen Kapitel drei finden. |
| **Formelausrichtung** | Inline-Formeln folgen der Grundlinie, lange Ausdrücke rollen. Bank, Fehler, Prüfungen und Wissensinhalte teilen Schrift, Zeilenhöhe und Zifferngrundlinie ohne schwebende Formeln, Versatz oder Beschnitt auf allen Geräten. |
| **Oberfläche** | Nachtüberschrift ohne einzelnes Schlusszeichen. Bei 0 Fehlern „0 Fehler“ und „Noch keine Fehler“ ohne falsche Aktualisierungszeit. Richtlinien mit GA / MA / GE / WE und doppelten Dollarzeichen für Blockformeln. Fußtext zu lokaler Speicherung und Sicherungsübertragung. Mobil Richtlinientabelle mit 24/50/26 und einspaltiges Kapitelverzeichnis. |
| **Repository** | Neun Plakettenfarben beibehalten. Geometrie enthält 1199 Aufgaben. 3554833568@qq.com und vier Fachmodullinks ergänzt. Verlauf und Bilder auf 2026-11-05 abgestimmt. |
| **Offene Fachmodule** | Unter skills/ die Ordner advanced-algebra, mathematical-analysis, analytic-geometry und western-economics mit Quellen, Urheberrechten und Grenzen persönlicher Lernnutzung ergänzt. |
| **Lösungsqualität** | 150 Einzeiler oder schematische Beweise durch prüfungsgerechte vollständige Beweise mit Voraussetzungen, Definitionen oder Sätzen, Herleitung und Schluss ersetzt. |
| **Aufgabentypen** | Beweis- und Herleitungsaufträge aus 37 geschlossenen Aufgaben entfernt (18 Lücken und 19 Auswahl). Grenzwertdefinitionen fragen nach N oder δ, Funktionenfolgen nach Grenzwerten und Wirtschaftsvergleiche nach einer Schlussfolgerung. |
| **Formeln auf drei Geräten** | Formeln in Bank, Fehlerheft und Prüfung bündig mit Text. Einzelzahlen bleiben inline, Matrizen erhalten Zeilen und Spalten. Lange Blöcke rollen mit Hinweis. Gebrochene Formeln und rohes LaTeX bereinigt. |
| **Lösungsweg** | 46 durch ·2 verfälschte Gegenbeispiele neu geschrieben und 3 Fallunterscheidungen mit bloßen Formeln korrigiert. Antworten zu 150 Beweisen nennen direkt das Ergebnis. |
| **Lehrbuchübungen** | 575 Aufgaben ergänzt, davon Algebra 47, Analysis 69, Geometrie 299 und Wirtschaft 160 mit Originalfrage, Musterlösung, Lernzielen und Fehlerhinweisen. Die ursprünglichen 8352 Aufgaben und Seitenfunktionen blieben unverändert. |
| **Umbruch** | 20ch-Grenze der Startüberschrift entfernt, damit das letzte Zeichen nicht allein steht. Inline-Formeln in Optionen und Kernpunkten halten „A. Ist AB definiert, gilt AB=BA“ zusammen. |
| **Einheitliche Gestaltung** | Überschriften, Textbreite, Kopfränder und Karten auf Startseite, Übersicht, Fehlern, Bank, Vorlagen, Richtlinien, Notizen, Prüfung und Verlauf vereinheitlicht. Gemeinsame Serifentitel und serifenloser Text mit gerätespezifischen Größen. |
| **Doppelte Optionen** | 8825 Aufgaben geprüft und 187 Auswahlfragen mit doppelten Formelvarianten korrigiert. Eindeutige richtige Antwort und Buchstaben beibehalten, Ablenker durch verschiedene Bedingungen oder Vorzeichen ersetzt. |
| **Quotenprüfung** | 55 Kapitel × 5 Sterne × 3 Formate ergeben 825 Gruppen mit mindestens 10 Aufgaben. Keine künstlichen Ergänzungen nötig. minQuota stoppt Builds bei weniger als 10 je Gruppe. |
| **Faktor 2** | Bei 8825 Aufgaben Texte, Antworten, Lösungen, Analysen und Optionen auf überzählige Multiplikation mit 2 geprüft und bereinigt. Build sperrt abschließendes ·2 in Fragen, Antworten, Lösungen und Optionen. |
| **Lösungsanfänge** | 1866 offene Musterlösungen beginnen je nach Auftrag mit Beweis oder Lösung. Antworten und Analysen unverändert. Build verlangt Lösung, Beweis oder Antwort am Anfang. |
| **Seitenprüfung** | tools/qa-site-consistency.js prüft Gesamtzahl, Fachzahlen und Verlaufsdaten bis zum Build-Tag. Sperrt gemischte Präfixe für Fehler und Bank, veraltete Zahlen und widersprüchliche Hinweise zu rein lokaler Speicherung und eigenem Dienst. |
| **Datenschutz** | Bei fehlendem clearEpoch erhält Migration Einträge, Anhänge, Lernstand und Wiederholungen. Bei Schäden bleiben Originalbytes in localStorage zum Wiederherstellungsdownload erhalten, ohne leeren Zustand darüberzuschreiben. |
| **Sichere Synchronisierung** | Lokalen Änderungszähler von serverseitiger CAS-Revision getrennt. 409, neuere Cloud-Daten beim Start oder Hintergrundabruf überschreiben keine ungesendeten Änderungen. Alte Upload-Antworten ändern weder Zeitpunkt noch Synchronisierungsstatus neuer Bearbeitungen. |
| **Bereinigung** | Versehentlich eingefügte Kapitelanhänge aus Analysen und Fehlerhinweisen von GA-TX005/014/024/030/043 entfernt. GA-TX005/014/043 um Ergebnisse ergänzt. Bei GA-TX043 Determinante und Ausgleichslösung ohne vorzeitige Rundung nachgerechnet. 547 alte Aufgaben nach Kapitel und Lernziel neuen Vorlagen zugeordnet, legacyTemplateId erhalten. Bei 30 Rechnungen Beweisende durch Ergebnis ersetzt. |
| **Klausuren** | Vorschau zeigt sämtliche Optionen. Beim Einfügen aus Prüfungsunterlagen bleiben options/correct, Musterlösung, Analyse und points/pitfalls erhalten. Beide KI-Zugänge prüfen A–D auf Eindeutigkeit, Inhalt und vorhandene richtige Antwort. |
| **Qualitätsprüfung** | 18 Verhaltenstests und GitHub Actions für Altdatenmigration, beschädigten Speicher, gesperrtes localStorage, fehlerhafte Routen, unsichere Markdown-Links, Lücken, Synchronisierungskonflikte, portable Fachpakete, statische Pfadgrenzen und erzeugte Seiten. |
| **Word-Matrizen** | Native OMML-Matrizen und Fallunterscheidungen mit xmlns:m in document.xml statt Text wie (2 3 -3 …). 25 einzelne Rückstriche in cases von Analysis und Geometrie verdoppelt. \ne in Optionen als ≠. Word neu umbrochen, PDF seitenweise geprüft. |
| **Notation** | In MA-0451–MA-0504 zur Stetigkeit 54 falsche Gleichheitszeichen sinngemäß durch \Rightarrow oder \iff ersetzt und Aussagen statt Gleichungen genannt. 6 irrtümlich ersetzte Lückenantworten wiederhergestellt. Beim Zwischenwertsatz liegt μ zwischen f(a) und f(b). |
| **Beweisergebnisse** | Bei 150 Satzbeweisen allgemeine Endungen durch konkrete Aussagen wie „f ist in x0 stetig“ ersetzt. Vollständiger Beweis separat in standardSolution. Strenge QA sperrt identische Platzhalter für Antwort und Lösung. |
| **Beweisantworten** | Bei weiteren 405 Beweisen allgemeine Schlussfloskeln durch konkrete Behauptungen ersetzt (Algebra 163, Analysis 195, Geometrie 47). Vollständige Beweise in standardSolution behalten. QA erkennt leere Floskeln. |
| **Aussagen prüfen** | 46 pauschal als richtig markierte Aussagen einzeln bewertet und begründet. MA-0810 ist falsch mit Gegenbeispiel bei fehlenden Voraussetzungen von L’Hôpital. MA-1557 fehlen Substitutionsbedingungen. Gleichheitszeichen statt Folgerung oder Äquivalenz in 18 Texten berichtigt. |
| **Einzelprüfung** | Fachweise 8825 Aufgaben geprüft (1547 Algebra, 3519 Analysis, 1199 Geometrie, 2560 Wirtschaft). Über 200 Korrekturen, darunter Widersprüche in MA-0075/0079/0093, Tangentialebenen GE-B758/788/818/848/878, 13 fehlende Geometrieantworten, 9 Wirtschaftsherleitungen und redaktionelle Hinweise sowie 31 unvollständige Algebraantworten. 75 Analysisaufgaben neu eingeordnet. |
| **Kategorien** | In Analysis Kapitel neun bis dreizehn 75 Gegenbeispiel- und Existenzaufgaben neu zugeordnet. 25 Auswahl- und 25 Wahrheitsfragen zur Begriffsabgrenzung, 25 Korrekturlücken zu Formellücken. Titel, Tags, Lernziele und Methoden angepasst, mathematischer Inhalt unverändert. QA/Build zählt 875 Begriffsfragen, 850 Formellücken und 750 Gegenbeispiele. Begriffsfragen erlauben Auswahl oder Wahrheitsurteil. |
| **Optionen neu formuliert** | Bei 40 Aufgaben allgemeine Fülltexte ersetzt. Für 30 Rangaufgaben unabhängige Gauß-Elimination an 3×3 / 4×4 mit verschiedenen Kandidaten 0/1/2/3 oder 1/2/3/4. Bei 10 Geometriefragen zwei Geradenscharen, eine, keine Regelfläche oder unentscheidbar angeboten. Lösungsbuchstaben und Texte unverändert. |
| **Zeichen** | 107 Felder in 27 Aufgaben repariert. \Rightarrow / \iff aus = und \not aus - rekonstruiert. 6 negative Quadrate wie \sqrt{-4^2+...}, Zeilentrenner in GE-TX202 und als Umbruch gespeichertes ≠ korrigiert. |
| **Lückenantworten** | 20 Geometrievergleiche erhalten eindeutige Antworten, davon 5 allgemeine Kugelgleichungen, 10 Flächentypen und 5 Kegelschnitttypen. 43 Wirtschaftsvergleiche auf übereinstimmend, verschieden oder teilweise übereinstimmend gekürzt. Beide Methoden bleiben in der Erklärung. |
| **Antwortabgleich** | 11 unvollständige oder widersprüchliche Antworten korrigiert. Reduzibilität über R in GA-B0116/0117, Eindeutigkeit t≠7 in GA-B0386/0387, Orthogonalität a=0 in GA-B1286/1287, Spatproduktzeichen in GE-B145/146/147 und fehlende Gleichheitszeichen in MA-3338/3343. |
| **KI-Aufgaben** | Auswahlklammern ohne Typ choice, weniger als 4 Optionen, leere oder doppelte Optionen, Lücken ohne ____ und leere Antworten ablehnen. Ersatz durch Standardbank. |
| **Oberflächenabgleich** | Starttitel bis 58px, Innentitel bis 34px. Aktionen am Desktop unten, mobil oben bündig. Statische Speicherhinweise nennen lokale Speicherung und Sicherung ohne server.js. Doppelte englische Überschrift durch FINAL REVIEW / Wiederholung und Klausuren ersetzt. Richtlinienanhang ohne · gegen Formelverwechslung. Verlauf öffnet 6 Gruppen mit Alle anzeigen. |
| **Vorzeichen** | In 57 Ergänzungsaufgaben zu quadratischen Formen 154 Vorkommen von +-, negativen Nennern und Doppelbrüchen exakt rational vereinfacht. Einzelne Vorzeichen und reguläre Brüche. Vier Fächer ergaben 0 Treffer für +-, -+ und negative Nenner. |
| **Qualitätssperren** | Strenge QA und Build sperren ≥2 Fülloptionen, falsche Lösungsbuchstaben, leere oder doppelte Optionen, Lückenzahl ungleich 1, beschädigte Operatoren, einzelne Rückstriche vor Ziffern, falsche negative Quadrate unter Wurzeln und Umbrüche in $...$. |
| **Speicherbestätigung** | Editor und Notizen bestätigen erst erfolgreiche lokale Speicherung. Bei vollem, gesperrtem oder beschädigtem Speicher bleiben Dialog und Entwurf mit Hinweis auf Reparatur oder Export erhalten. |
| **Mehrere Tabs** | Vor dem Schreiben fremde Tab-Änderungen lesen und zusammenführen. Beiderseitige Ergänzungen bleiben. Bei Konflikten neuere Fassung behalten und andere als gekennzeichnete Kopie ablegen. |
| **Importschutz** | Struktur und Version prüfen. Über 30MB, neuere nicht unterstützte Versionen, falsche Feldtypen und unvollständiges gzip ohne Änderung vorhandener Daten ablehnen. Fehlerhafte Sammlungen wie null-Hefte oder -Seiten vor Zusammenführen oder Ersetzen bereinigen. |
| **Formeldarstellung** | Σ, lim/sup/max, Unicode-Minus, a_n=____ und Intervalle [a,b] wiederhergestellt. In 44698 Frage-, Lösungs-, Options- und Vorlagenfeldern 0 Fälle von math-raw. |
| **Codeschutz** | Codeblöcke und Inline-Code zeigen `$x$` und `\frac{1}{2}` wörtlich. Formeln außerhalb werden normal dargestellt. |
| **Feiertage** | Offizielle Daten für 2026 behalten. Bis zur Einbindung des Kalenders 2027 vorläufig feste Termine für Neujahr, Qingming, Arbeit und Nationalfeiertag. 2027-01-01 zählt nicht als Arbeitstag. Warnung vor Unsicherheit in fehlenden Jahren. |
| **Gegenbeispiele** | In Algebra T-01-03 x²+1 durch x²−2 ersetzt, um zu zeigen, dass Irreduzibilität über Q nicht die über R impliziert. T-01-04 verwendet für Mehrfachfaktoren Ableitungen f^(k−1)/f^(k) zur Abgrenzung von Potenzen. |
| **Regressionstests** | 6 Tests für beschädigte Sammlungen, Speicherfehler, Zusammenführen und Konfliktkopien, Feiertagsersatz 2027, Gegenbeispiel und Ableitungen, LaTeX in Code und Lückenstriche ergänzt. Insgesamt 24. |

### 2026-11-04 · Aufgabenbank und Oberfläche

**9 Einträge · 9 Gruppen**

Vier Fächer nach Kapitel, Sternen, Format und Kategorie neu erstellt. 8350 Aufgaben in 55 Kapiteln. Je Kapitel und Stufe 10 Auswahl-, 10 Lücken- und 10 offene Aufgaben. 10 Kategorien mit je 10%. Eindeutige Texte mit Antworten und vollständigen Lösungen.

| Gruppe | Änderungen |
|---|---|
| **Neuerstellung** | Alte Bank geleert und mit Fachmodulen neu erstellt. Algebra 1500, Analysis 3450, Geometrie 900, Wirtschaft 2400, angegeben als 8352 in 55 Kapiteln. Je Kapitel und Stern 10 Auswahl-, 10 Lücken- und 10 offene Aufgaben, je Kapitel und Kategorie 15, insgesamt 10 Kategorien mit je 10%. Eindeutige Texte ohne alte Dubletten mit Lösungen, Analysen, Antworten, Kernpunkten und Fehlerhinweisen. |
| **Build-Grenze** | build.js startet zuerst qa-bank-strict.js --strict-difficulty. Strukturfehler oder Schwierigkeitswarnungen verhindern dist. |
| **Bankprüfung** | tools/qa-bank-strict.js zählt Kapitel, Sterne, Kategorien und Formate und prüft Eindeutigkeit der Aufgaben innerhalb der Bank, Typvorgaben, Felder, Optionen, Lücken, Quellen, $-Begrenzer und alte Dubletten. --strict-difficulty macht Warnungen zu Fehlern. |
| **Schwierigkeit** | Neu nach Komplexität, Beweis, Diskussion, Gegenbeispiel oder Fehleranalyse und Lösungslänge eingestuft. Von 1★ für direkte Definitionen bis 5★ für kombinierte Beweise, Konstruktionen und Parameter bleiben 10 je Kapitel, Stern und Format. |
| **Abstände** | Überzählige Leerzeichen in \text{, an Formelbegrenzern, zwischen chinesischen Zeichen sowie um Gleichheits- und Pluszeichen in Fragen und Optionen entfernt. Strenge QA sperrt solche KI-Abstandsfehler künftig. |
| **Prüfungsvorbereitung** | Prüfung und Klausurerstellung getrennt. Erster KI-Satz der Regeln größer und fett. KI unterstützt Lücken und behält Teilergebnisse bei Fehlern. Klausur- und Prüfungsverlauf als DOCX/PDF exportierbar. Ergebnisse behalten Frage und Sterne. |
| **Einheitlichkeit** | Überschriften und Fußtexte in Start, Übersicht, Fehlern, Vorlagen, Bank, Richtlinien, Notizen und Prüfung vereinheitlicht. Richtlinien mit GA / MA / GE / WE, Beispiel GA-001 und umbrechender mobiler Dreispaltentabelle. Weniger Platz über Tablet-Start. Kein widersprüchlicher Fußtext zu rein lokaler und selbst gehosteter Nutzung. |
| **Repository** | Neun verschiedene Plakettenfarben beibehalten. Verlauf und Bilder auf 2026-11-04 aktualisiert. Beschreibung auf 8352 Aufgaben korrigiert. Öffentlich und MIT erneut geprüft. |
| **Datum und Meldungen** | Alle Daten bis 2026-11-04 auf Doppelungen und Widersprüche geprüft. Neue Meldungen enthalten nur konkrete Änderungen dieser Runde. |

### 2026-11-03 · Entwurf der Aufgabenbank

**5 Einträge · 5 Gruppen**

Prüfungstypische Struktur für vier Fächer, 55 Kapitel, 1–5★ und 10 Auswahl-, 10 Lücken- und 10 offene Aufgaben pro Stufe, angegeben als 8350. Anteile der 10 Kategorien, 3 Punkte für Auswahlfragen, Prüfungen mit 6+6+15, Filter, verborgene Kennzeichnung und Formeln auf drei Geräten festgelegt. Neuerstellung am 11-04.

| Gruppe | Änderungen |
|---|---|
| **Struktur** | Ziel für 55 Kapitel mit 1–5★ und je 10 Auswahl-, 10 Lücken- und 10 offenen Aufgaben je Stern, angegeben als 8352 (Algebra 1500, Analysis 3450, Geometrie 900, Wirtschaft 2400). Leerung und Neuerstellung am 11-04. |
| **Felder** | Jede Aufgabe enthält Text, Optionen, Antwort, Prüfungslösung, Analyse, Kernpunkte, Fehlerhinweise, Quelle, Sterne, Kapitel und einen von 10 Typen. Keine Vorlagenkennung, Kapitelnamen oder Erkennungsmerkmale im Aufgabentext. |
| **Prüfungsformat** | 6 Auswahl-, 6 Lücken- und 15 offene Aufgaben. Auswahl und Lücken je 3 Punkte. Rest nach Schwierigkeit für insgesamt 100 in Schritten von 0,5. Typkennzeichnungen auf dem Blatt verborgen. |
| **Oberfläche und Filter** | Kapitel, 10 Typen, Antwortformat, Vorlage, Schwierigkeit und Anzahl festgelegt. Gleiche Titel- und Abstandsregeln für Start, Übersicht, Fehler, Vorlagen, Bank, Richtlinien, Notizen und Prüfung. |
| **Formeln und Geräte** | Temml, Grundlinie für Inline-Formeln und horizontales Scrollen langer Ausdrücke. Prüfbreiten Telefon 390, Tablet 834 und Desktop 1440. |

### 2026-11-02 · Wissenssuche und einheitliche Darstellung

**26 Einträge · 26 Gruppen**

Prüfungsvorbereitung, Klausuren und Prüfungen um Lückenaufgaben erweitert. 24–30 Aufgaben in der Reihenfolge Auswahl, Lücke, offene Antwort. Suche mit Erklärungen, Lehrbuchnachweisen und Übernahme in Wissensnotizen. Blankobogen für Handschrift. Formeln, Fächer, Module und Quellenpfade abgeglichen. Repository unter MIT geöffnet und Verlauf geprüft.

| Gruppe | Änderungen |
|---|---|
| **Prüfungsvorbereitung** | Verfügbare Tage bis zur Prüfung auf Grundlagen, Vertiefung und abschließende Simulationen verteilen. Fehler und Bankaufgaben in den Plan aufnehmen. Jede Klausur gehört zu einem Fach. |
| **Übungsklausuren** | Nach Dauer und Kapiteln auswählen, umordnen, umschreiben, bebildern und handschriftlich kommentieren. KI kann die Klausur aus Bearbeitungen und Bildern neu erstellen. Auswahlfragen höchstens 7 Punkte, offene Antworten nach Schwierigkeit gewichtet. DOCX / PDF exportieren. |
| **Prüfung** | Kapitel für KI oder Bank wählen. Bereitschaft erst nach Erstellung, Regeln nach Start anzeigen. Aufgaben bleiben bis zum Beginn verborgen. Vorzeitige Abgabe nach 30 Minuten. Wissenssuche, Fehler, Bank, Vorlagen, Notizen, Richtlinien, Verlauf, Übersicht und Gesamtindex bis zur Abgabe auch über Direktlinks sperren. Ergebnisse, Druck und exportierte Antworten enthalten Kriterien und detaillierte Bewertung. Alle Kapitel einschließlich Analysis dreiundzwanzig und Algebra zehn vorhanden. LaTeX, Indizes und ∏ in Vandermonde-Lösung korrigiert. Doppelte Dollarzeichen trennen Inline-Formeln in Prüfungen nicht mehr vom Text. |
| **Lückenaufgaben** | Eindeutige Antworten mit Auswahlpunktzahl, getippt oder handschriftlich. 24–30 Aufgaben in der Reihenfolge Auswahl, Lücke, offene Antwort. Bei Erstellungsfehler Ersatz durch Bank, fehlende KI-Bewertungen lokal ergänzen. Neue KI-Aufgaben einmal speichern. Klausuren behalten Musterlösungen, Analyse, Kernpunkte und Fehlerhinweise bei Schritten von 0,5 Punkten. |
| **Dokumentformeln** | DOCX gibt \boldsymbol nicht mehr als boldsymbola wieder. \parallel erscheint als ∥. Zahlenbrüche als 1/2. Vektoren, Indizes und häufige Symbole in Word-lesbaren Text umwandeln. |
| **Gesamtpunktzahl** | Anzeige von 100,5 durch erneutes Normieren in Schritten von 0,5 auf 100 korrigiert. Summe genau 100 und Anzeige höchstens 100. |
| **Exportumbrüche** | Wörtliche \n in Web, Druck, PDF und DOCX in Absätze umwandeln. Q^* wieder als Q* anzeigen. Formeln, Kennungen und Zahlen zeilenweise anordnen. |
| **Löschen** | Löschen von Klausuren oder Prüfungsprotokollen erhält Originale in Fehlerheft, Bank und Prüfungsunterlagen. Aktionen und Rückfragen zum Entfernen von Klausuren oder Aufgaben erklären den Erhalt. |
| **Bankausbau** | Angegeben sind 8352 Aufgaben (Algebra 1500, Analysis 3450, Geometrie 900, Wirtschaft 2400). In 55 Kapiteln bei 1–5★ mindestens 10 je Stufe mit Prüfungslösung, Analyse, Antwort, Kernpunkten und Fehlerhinweisen. Build prüft Abdeckung und Felder. |
| **Formate** | Je Kapitel und Stern 10 Auswahl-, 10 Lücken- und 10 offene Aufgaben. Vier Optionen mit Lösungsschlüssel, eindeutige Lückenantworten. Alle mit Musterlösung, Analyse, Antwort, Kernpunkten und Fehlerhinweisen. |
| **Typbereinigung** | Fragen nach Erkennungsmerkmalen, Standardschritten, Kernformeln, Typmerkmalen, Voraussetzungen, Fehlerquellen, Varianten oder vollständigen Abläufen entfernt. Mathematische Aussagen beurteilen, ergänzen oder beweisen. Build sperrt Metadatenfragen in allen Formaten. |
| **Bank überarbeiten** | Vorlagen-, Kapitel- und Typabfragen durch 2750 fachliche Lückenaufgaben ersetzt. Richtige Optionen nennen Standardergebnisse, Ablenker konkrete falsche Verfahren. Build sperrt erneute Metadatenfragen. |
| **Bewertungslayout** | Dreispaltiges Raster mit Inline-Formeln entfernt ungewöhnliche Lücken. Einseitige Grenzwerte und Satzzeichen vereinheitlicht. KI-Kriterien, Ergebnisse und DOCX verwenden dieselbe Bereinigung. |
| **Leere Antworten** | Unbeantwortet ergibt 0 und gilt als nicht beherrscht. Zuteilung mindestens 0,5 je Aufgabe und insgesamt 100 Punkte. |
| **Schwierigkeit** | Ergebnisse zeigen Sterne aus der Bewertung, bei alten Einträgen aus der ursprünglichen Klausur. Alte und neue Aufgaben erscheinen einheitlich. |
| **Aufgabentexte** | Vollständige Texte aus der Bewertung und alle Auswahloptionen wieder neben Fehlerursachen, Musterlösungen und detaillierter Punktevergabe anzeigen. |
| **Auswahlantworten** | Ergebnis und Export zeigen Buchstabe und Inhalt gemeinsam. Auswahl-, KI- und lokale Bewertung vereinheitlichen Buchstaben nach denselben Regeln. |
| **Zufallsklausuren** | Aus gewählten Kapiteln zufällig wechselnde Bankaufgaben und Reihenfolgen ziehen. Regeln, 24–30 Aufgaben in Auswahl-, Lücken- und offener Reihenfolge und 0,5-Punkte-Schritte wie bei KI-Prüfungen. Formate anteilig auffüllen statt nur einer Auswahl und einer Lücke. |
| **KI-Bewertung** | Nach Abgabe einzeln bewerten mit Gesamtpunktzahl, Fehlerstellen, Musterlösungen, Analysen, Antworten, Kernpunkten und Fehlerhinweisen. Handschrift zuvor erkennen. Lokale Schlüssel ergänzen Teilergebnisse. |
| **Wissenssuche** | Fachmodule liefern Details, Lehrbuchkapitel, Abschnitt und Seite. Chinesisch vor Englisch anzeigen und aktuelle Ansicht zum passenden Fach wechseln. Zuerst passende Definitionen, Sätze oder Begriffe suchen. Fehlende Treffer offen melden, ohne Nachbarkapitel einzusetzen. Rechts unten Text, Quelle und Tags als Wissensnotiz speichern. Jede Suche meldet Fach, Lernziel und Fundstelle oder Fach, Fehlschlag und Vorschlag. |
| **Formeln und Handschrift** | Temml-mrow auf oberster Ebene als inline math bündig zum chinesischen Text. Formeln in Backticks inline darstellen, Fettabstände bereinigen. A⁻¹, MRS_1_2, |A| ≠ 0 und AB ≠ BA in LaTeX umwandeln, ohne Codeblöcke oder rote Rohtexte. Zusammengezogene Indizes, beschädigte Verlaufszeichen und doppelt maskierte Backticks im Leitfaden korrigiert. Keine rohen LaTeX-Reste bei Gesamtprüfung. Unlinierte Bögen mit Stift, Radierer, Breite, Rückgängig, Wiederholen, Leeren und automatischer Erweiterung. Fehleranmerkungen und Prüfungen wachsen und scrollen bei Strichende am unteren Rand. |
| **Fächer und Module** | Prüfung, Fehlerheft, Wissenssuche und Fußbereich zeigen tatsächliches Fach und Modul. Reiter oder Prüfungsfach bestimmt Quelle ohne alte Kapitelzustände. Dauerkarten bleiben einzeilig. |
| **Quellenpfade** | Alle Fachordner ohne abschließendes `/错题本.md` oder doppelten Fehlerheftordner in Geometrie anzeigen. |
| **Offene Quellen** | Quellen mit MIT-Lizenz, Struktur, Build-Befehlen und Online-/Offline-Hinweisen geöffnet. Verschiedene README-Plaketten mit einheitlicher Version und Datum. |
| **Layout und Geräte** | Titel, Text, Köpfe, Karten, Aktionen und Abstände neu geordnet. Mobil Prüfungsleiste, Fragen und Optionen umgestellt. Tablet zweispaltige Optionen, Desktop getrennte Bereiche. Lange Formeln und Pfade ohne stillen Überlauf. Breite mobile Inline-Formeln rollen getrennt, Blockformeln mit Hinweis, Aktionen umbrechen, Tabellen rollen ohne Textbeschnitt. Prüfung und Notizen verlinken vier Übersichten. Obere Reiter bleiben zusammen, Prüfung und Notizen eigene Gruppe. |
| **Repository-Abgleich** | Doppelten README-Verlauf entfernt. Version, Veröffentlichungsdatum, Plaketten und Verlauf abgeglichen. Bilder und Build passen zu Funktionen. Build prüft Änderungstitel auf höchstens 10 Zeichen. |

### 2026-11-01 · Prüfungsvorbereitung und Probeprüfungen

**11 Einträge · 11 Gruppen**

Zeitplan nach Prüfungstermin. Klausurerstellung und Prüfung getrennt mit Kapitelwahl, KI-Aufgaben, Bearbeitung, Punkteverteilung und DOCX/PDF. Prüfungen mit Regeln, Zeitlimit, Handschriftbewertung und Archiv. Überarbeitet wurden Schrift, Köpfe, Karten, Verlauf, mehrsprachige Navigation, Countdown, transparente Schreibflächen, Handschriftanhänge, vergrößerbare Vorschauen, Leisten, randloser Druck, Antwortbereiche, Bewertung und drei Geräteklassen.

| Gruppe | Änderungen |
|---|---|
| **Prüfungsvorbereitung** | Datum und Dauer legen Grundlagen, Vertiefung und Simulation in verbleibenden Tagen fest. Fehler und Bankaufgaben werden auf täglich abhakbare Aufgaben verteilt. Änderungen wirken sofort. Beide Quellen lassen sich als Material hinzufügen. Pro Klausur nur das aktuelle Fach. |
| **Übungsklausuren** | Nach Dauer und Kapiteln auswählen, bei längerer Dauer mehr Aufgaben. Reihenfolge, Texte und Antworten ändern, Fehler, Bankaufgaben und Bilder einfügen oder handschriftlich kommentieren. KI überträgt Bildformeln und erzeugt aus Änderungen neue Klausuren. Gewichtung nach Typ und Schwierigkeit mit höchstens 7 Punkten für Auswahlfragen, schwierigkeitsabhängigen offenen Aufgaben und insgesamt 100. Manuell ändern oder neu verteilen. Unvollständige KI-Ausgaben behalten. DOCX-Export oder PDF über Druck mit getrennten Teilen, Optionen in eigenen Zeilen und linierten Antwortflächen. |
| **Prüfung** | Kapitel für KI oder Bank wählen. Bereitschaft nach Erstellung anzeigen. Beim Start erscheinen Regeln mit großer fetter Warnung zu KI-Bewertung und lesbarer Handschrift gegen Fehlbewertungen und Auslassungen. Zustimmung startet Zeit und zeigt Aufgaben. Unter 15–20 Aufgaben überwiegen reguläre und mittlere gegenüber einfachen und schwierigsten. Auswahl vor offenen Fragen, innerhalb der Gruppen zunehmend schwer. Punkte danach schreibgeschützt. Auswählen, tippen oder schreiben. Schreibfeld manuell oder automatisch erweitern mit Stift, Radierer, Breite, Rückgängig, Wiederholen und Leeren. Nach 30 Minuten vorzeitig oder zum Ende automatisch abgeben. Verlassen und Schließen pausieren die Zeit nicht. Kapitel aus Lehrbuchvorlagen und Bank. Fehlende KI, Netzfehler, Zeitüberschreitung oder ungenügende Ausgabe führen zur Bank. Vor früher Abgabe erscheinen offene Nummern und Typen zum Nachtragen. |
| **KI-Bewertung und Archiv** | Nach Abgabe bevorzugt einzeln mit KI bewerten. Gesamtpunkte, Fehler, Musterlösung, Analyse, Antwort, Kernpunkte und Fehlerhinweise ausgeben. Handschrift vorher erkennen und bei Unlesbarkeit lokal vorsichtig prüfen. Fehlende Ergebnisse mit lokalen Schlüsseln ergänzen. Neue KI-Aufgaben in Bank speichern. Ausgewählte Ergebnisse mit Optionen, falscher Auswahl, Text- oder Handschriftantwort, Fehlern und Hürden ins Fehlerheft übernehmen. |
| **Bank und Verlauf** | Alle Klausuren und Prüfungen einschließlich KI-Erstellung, Handschrift, Bewertung und Verlauf dauerhaft zur Ansicht, Wiederholung, Fortsetzung, DOCX/PDF oder Einzel-, Mehrfach- und Gesamtlöschung behalten. Aktive Prüfung erst nach zweiter Bestätigung und Warnung vor Ende von Bearbeitung und Zeit löschen. Fehlende Kapitel nach Frage, Titel, Lernziel und Vorlagenkennung zuweisen, alte Fehler, Bank, Vorlagen und Klausuren migrieren. Klausuren und Prüfungen getrennt verwalten. JSON sichert beide Verläufe und aktive Entwürfe zum Zusammenführen oder Ersetzen. |
| **Layout und Geräte** | Titel, Text, Köpfe, Karten, Schaltflächen und Abstände auf Willkommen, Übersicht, Fehlern, Bank, Vorlagen, Richtlinien, Notizen, Prüfung und Verlauf vereinheitlicht. Getrennte Klausur- und Prüfungsbereiche mit geräteabhängigen Köpfen. Fokusmodus verbirgt Seiten- und Kopfleiste. Mobil Prüfungsleiste, Fragen und Optionen neu angeordnet. Tablet wieder zwei Optionsspalten. Fehlerfilter in drei Zeilen mit gegliederten Eintragsköpfen. Lange Formelkarten mit seitlichen Wischhinweisen. Höhere mobile und Tablet-Schreibflächen wachsen unten und scrollen mit. In Prüfungs- und Notizkopf links Zugänge, rechts Suche und Werkzeuge. |
| **Navigation und Zeit** | Getrennte Zugänge für Prüfung und Notizen bleiben bei langen umbrechenden Übersetzungen anklickbar. Countdown-Flackern durch Übersetzungsschleifen außerhalb chinesischer Ansichten behoben. Nur Zahlen wechseln sekündlich. Abgabe nur bei Status- oder Sprachänderung aktualisieren und von automatischer Übersetzung ausschließen. |
| **Schreibfläche und Repository** | Transparente Prüfungsfläche, alte weiße Hintergründe und Radiererspuren entfernt und nach Größenänderung neu abgetastet. Acht unterschiedliche Plakettenfarben. Verlauf, Bilder und Texte abgeglichen, Seiten- und Funktionsbilder zum aktuellen Build neu erzeugt. Anzahl vom 10-28 und Titel vom 10-29 korrigiert. |
| **Drucklayout** | Klausuren und Prüfungen randlos auf A4 mit Innenabstand und leerem Fenstertitel drucken. Hinweis zum Abschalten der Browserkopf- und Fußzeilen gegen about:blank, Datum und Titel. |
| **Antwortbereiche und Bewertung** | Druck und DOCX bieten je nach Punktzahl 18–30 Zeilen für offene Aufgaben. KI-Klausuren enthalten Lösungen, Analysen, Kernpunkte und Fehlerhinweise. Auf Referenzantworten folgen Kriterien und detaillierte Punkte. Ergebnisse zeigen Kriterien pro Aufgabe. |
| **Sprache und Mathematik** | Fragen, Beweise, Lösungen, Analysen, Vorlagen und Lernziele in formeller Fachsprache. Formelseiten verwenden Markdown + LaTeX. KI-Erfassung, Erstellung, Zusammenstellung und Bewertung verlangen $...$. Bei Altaufgaben Indizes, Wurzeln, Gleichungen, Matrizen und Determinanten ergänzen. Rohe Befehle, Rückstriche und überzählige Dollarzeichen vor DOCX/PDF entfernen. |

### 2026-10-31 · Meldungen, Wiederholung und Notizen

**4 Einträge · 4 Gruppen**

Fünf Schwierigkeitsstufen, Wiederholungspläne, Formeln in Meldungen, Datums- und Sternregister, kleinere Hefte, KI-Diagnose und Sicherungen ohne KI-Einstellungen.

| Gruppe | Änderungen |
|---|---|
| **Meldungen** | Zugang oben rechts, auf der Willkommensseite unten rechts ohne altes oberes Symbol. Rote Zahl für ungelesene Meldungen. Vorschau, Aufklappen, Einzel-, Auswahl- und Gesamtlöschung. Mobil unteres Fach, sonst schwebendes Fenster. Reihenfolge Sprache, Einstellungen, Meldungen. Aktionen, Erfolge und Fehler werden zum Nachlesen gespeichert, außer Löschen und Leeren der Meldungen selbst. Mobile Willkommensleiste waagerecht mit 32/36px in Desktopreihenfolge. Genaues Datum, Zeit, Ziel und Seite anzeigen. Aktualisierungen mit Versionsdatum, Kurzfassung und Änderungen. Vorschau und Volltext zeigen Markdown und LaTeX. Eindeutige Build-Kennung löst beim ersten Aufruf einmalig alle neuen Punkte aus, ohne Wiederholung. Nebenzeiten unterscheiden Wochenende und Feiertag, letzterer hat Vorrang. Weitere Tagesänderungen erscheinen als Ergänzungen. |
| **Fehler** | Fehler und Bank nach Inhalt mit 1–5 Sternen neu bewertet. Mindesttermine bei 1★ 20, 2★ 21, 3★ 22, 4★ 24, 5★ 28. Ursache, Kernpunkte und Varianten verfeinern den Plan bis 32 Termine und D1800. Erfassung und letzter Termin bestimmen Freigabe mit variablen Abständen. Versäumte Tage nicht zusammen nachholen. Unzulässige alte Bestätigungen zurücknehmen. Absteigende Kennungen, aufsteigende Schwierigkeit und Datums- sowie Sternregister ergänzt. D1 am Erfassungstag, spätere Termine ab Folgetag, täglich nur aktueller Termin. Kombinierte Zähler verhindern Anzeige von 6 bei nur 1 Treffer. Kompakte Desktopzeile für Kapitel, Vorlage, Datum, Sterne und Sortierung. Zurücksetzen neben Zähler löscht Filter. Mehr Abstand nach Blockformeln, Inline-Matrizen und Brüche ohne gedrängte Zeilen. |
| **Notizen** | Linksbündiges dreispaltiges Heftregal mit 220px breiten Karten und 18px Abstand. Gleiche Höhen richten neue Karte, Titel, Seitenzahlen und Aktionen aus. Tablet zwei Spalten, Telefon eine. |
| **Einstellungen** | Zwischenablage und Denkmodus tauschen Plätze. KI- und Erfassungsfunktionen bleiben. Bei Fehlern Schlüssel, Protokoll, Basis-URL und Modell abgleichen. Sicherungen enthalten keine KI-Einstellungen. |

### 2026-10-30 · Fachmodule, Übersetzung und Bedienung

**8 Einträge · 6 Gruppen**

Algebramodul umbenannt. Sprachstil und Layout für zehn Sprachen getrennt, Einstellungszugang, Ablagevorschau, Denkmodus und verknüpfte Wiederholungen ergänzt und Schriftbild vereinheitlicht.

| Gruppe | Änderungen |
|---|---|
| **Module** | /linear-algebra in Bank, Erfassung, Quellen und Oberfläche zu /advanced-algebra umbenannt. Alte Kennungen und Übersetzungen beim Laden vereinheitlichen. |
| **Sprachen** | Cache v10 standardisiert mathematische Begriffe, Chapter N: und § N sowie Abstände zwischen Wörtern, Symbolen und Inline-Tags in neun Übersetzungen. Japanisch, Koreanisch und beide chinesischen Schriften teilen Größe, Abstände und Überschriftenschrift. |
| **Sprachen** | Fragen, Beweise, Lösungen, Analysen, Vorlagen und Lernziele verwenden formelle Fachsprache. Begrüßung, Erinnerungen, Fragen, Leerzustände und Bestätigungen sprechen freundlich direkt an. Alle zehn Übersetzungen und KI-Anweisungen folgen diesen Regeln. |
| **Layout** | Mobile Übersicht mit umbrechenden Aktionen und eigener Quellenzeile. Kleineres Passwortfeld für Synchronisierung. Lernstandhinweise mit 13px. Einheitliche Schrift, Köpfe und Abstände. Satzzeichenabstände bei übersetzten Tags korrigiert. Gesamtindex, letzte Änderungen, Anmerkungstitel und Kernpunkte mit Markdown + LaTeX. Formeln vor Übersetzung schützen und unverändert einsetzen. Keine doppelten Zeiten in Quellen. Browser zeigt nur Marke, Fachkürzel im Kopf und zweiter Starttitelzeile. |
| **Einstellungen** | Sprache und Übersetzung zeigt aktuelle Sprache und öffnet Auswahl. Überschrift KI und Erfassung ohne überzähligen Abstand. Denkmodus und Stufen niedrig, mittel, hoch und sehr hoch mit Erfassung synchronisiert. Doppelten Hinweis zur Standardaktivierung entfernt. |
| **KI-Erfassung** | Ablage mit Vorschaubildern, Mehrbildzahl und blätterbarer Vollansicht. Drei Textzeilen lassen sich aus- und einklappen. Ohne Text kein leerer Platzhalter. |
| **KI-Erfassung** | Aufgaben- und Fehlerbilder per Klick vollständig ansehen. Alle Protokolle und Modelle nutzen standardmäßig hohe Denkintensität, abschaltbar oder vierstufig. DeepSeek-Budget auf 64K erhöht, bei leerer Antwort mit 128K und danach einmal mit Ersatzverfahren erneut versuchen. |
| **Fehler** | Bestätigung legt Wiederholungseintrag an und entfernt Fällig. Rücknahme löscht passenden Eintrag mit Hinweis. Lernstandwechsel ergänzt oder entfernt Beherrschungsvermerk. Beim Laden fehlende Vermerke ergänzen und überholte entfernen. |

### 2026-10-29 · Übersetzung, Schrift und Layout

**18 Einträge · 4 Gruppen**

Fortsetzung unterbrochener Übersetzungen, Fachbegriffe, Fachkürzel, Schrift und Kopfleiste sowie Hinweise, leere Notizen und mobile Kopfzeile.

| Gruppe | Änderungen |
|---|---|
| **Sprachen** | Vorübergehend gescheiterte Übersetzungen bleiben in einer Hintergrundliste. Wiederholungen in Abständen von 5–30 Sekunden bis zur vollständigen Übersetzung. |
| **Layout** | Verlauf, Design, Sprache und Einstellungen mit Symbolen von 18×18 und Strichstärke 1,6. Designsymbole nun gleich große SVGs. |
| **Layout** | Geöffnete Fehlerdetails zeigen am Desktop reine Textlösungen und Erklärungen nebeneinander. Formeln nutzen volle Breite. Feste Zeichenbegrenzung entfernt, um rechten Leerraum zu vermeiden. |
| **Layout** | Obere Hinweise einzeilig mit LOCAL FIRST. Papieransicht füllt die rechte Seite des leeren Notizbereichs. |
| **Layout** | Übersetzte Fachkarten zeigen Statistiken waagerecht unter der Beschreibung ohne große Lücke rechts. Chinesisches Layout unverändert. |
| **Layout** | Beschreibungen, Hilfen und Leerzustände umbrechen nach verfügbarer Breite ohne feste ch-Grenze oder verfrühten ausgeglichenen Umbruch. |
| **Schrift** | Übersetzter Text, Beschriftungen und Marke in chinesischer Schriftgröße. Nur obere Navigation passt sich der verfügbaren Breite an. |
| **Schrift** | Text, Hilfen, Formulare und Bedienelemente serifenlos. Große chinesische Titel, Marke und Siegel behalten Song-Schrift. Übersetzte Seiten- und Inhaltstitel serifenlos. |
| **Schrift** | Titel und Text eine Stufe kleiner. Desktop-Starttitel 66px, Seitentitel 37px und Text 14,5px. Mobil entsprechend kompakter. Start linksbündig mit natürlichem Freiraum rechts. |
| **Layout** | Breite Köpfe halten Aktionen trotz Titelbeschreibung in einer Zeile. Schmale Ansichten erlauben horizontales Scrollen. |
| **Layout** | Fachname mit fester Breite und Auslassungszeichen. Navigation nutzt verbleibenden Raum. Kompaktere Übersetzungen zeigen bei 1440 / 1484 alle sechs Zugänge ohne Überlappung. |
| **Layout** | Navigation nur bei Bedarf verkleinern. Längere lateinische Sprachen am Desktop 12,5px / 8px. Japanisch, Koreanisch und traditionelles Chinesisch bei 1440 / 1484 wie Chinesisch 13,5px / 24px. Bei 901–1420 alle kompakt, mobil wie Chinesisch. |
| **Layout** | Marke und vier Kürzel in getrennten Zeilen. Kürzel umbrechen abhängig von der Breite in chinesischer und englischer Ansicht. |
| **Mobil** | Zweizeiliger Kopf mit vollständiger Marke und voller Suchbreite darunter. Platzhalter „Aufgaben / Lernziele suchen“ wie am Desktop. Rechte Symbole lassen Eingabe frei. |
| **Sprachen** | Übersetzungsvorgaben orientieren sich an Lehrbüchern und Fachzeitschriften der Zielsprache. Formeln, Kennungen, Zitate und Namensregeln erhalten. Prüfungen auf Formeln, Auslassungen und chinesische Reste. Nach Cache-Wechsel alte Übersetzungen neu erstellen. |
| **Sprachen** | Cache v7 verwirft unpassende wörtliche Übersetzungen. Neun feste Glossare für Navigation, Aktionen und Titel. Texte nach Lehrbuch- und Zeitschriftenstil mit sprachspezifischen Oberflächenregeln neu übersetzen. |
| **Sprachen** | Markenuntertitel in neun Sprachen verwenden Alg. · Anal. · Geom. · Econ. entsprechend den vier chinesischen Fachkürzeln statt voller Bezeichnungen. |
| **Sprachen** | Kurze feste Namen wie Four-Subject Notebook, 四科目ノート und Cahier des quatre matières ersetzen lange wörtliche Übersetzungen. |

### 2026-10-28 · Erster Hinweis und Validierung

**8 Einträge · 6 Gruppen**

Ersthinweis, Datums- und Kapitelprüfung, feste Algebra-Reihenfolge, Seitenköpfe und Übersetzungen für Suche und Browserreiter.

| Gruppe | Änderungen |
|---|---|
| **Willkommen** | Beim ersten Besuch ohne KI erklärt ein freundlicher Hinweis, dass Fehler, Vorlagen, Bank und Notizen unabhängig funktionieren. KI bei Bedarf für Erfassung, Übersetzung und Ergänzung einrichten. |
| **Willkommen** | Erst umsehen, Schließen oben rechts oder Einstellungen markieren den einmaligen Hinweis als gelesen. Spätere Besuche öffnen ihn nicht erneut. |
| **Einstellungen** | Zurücksetzen löscht die Lesemarkierung und erlaubt bei Rückkehr einmalig den Hinweis. |
| **Fehler** | Listen, Übersicht, Editor, Export und Sicherung verwenden YYYY-MM-DD HH:mm Wochentag, etwa 2026-10-21 22:20 Mittwoch. |
| **Fehler** | Beim Laden alter Daten, Importieren und Cloud-Abgleich Zeitangaben automatisch migrieren. Bei Bearbeitung oder Neuerfassung Wochentag ergänzen. |
| **Lehrbuch** | In Algebra Kapitel 1–10 für Übersicht, Filter, Vorlagen, Bank und Richtlinien verwenden. Gespeicherte Fehler, Vorlagen und Bank beim Laden nach Kapiteln ordnen und lokal zurückschreiben. |
| **Layout** | Feine Trennlinien und gemeinsame Grundlinie für Titel, Beschreibung und Aktionen. Kapitelsprünge lassen Abstand unter der Kopfleiste. |
| **Sprachen** | Suchplatzhalter und Browsertitel bei Sprachwechsel, Größenänderung und Neuzeichnen erneut übersetzen, damit sie nicht auf Chinesisch zurückspringen. |

### 2026-10-27 · Protokollwahl, Tarifzeiten und Sprachen

**14 Einträge · 6 Gruppen**

Protokollauswahl, Nebenzeitablage, Übersetzungen, komprimierte Sicherungen, gemeinsame Notizbibliothek, Einstellungen und Richtlinien.

| Gruppe | Änderungen |
|---|---|
| **Oberfläche** | Protokoll- und Modellauswahl mit gleicher Breite, Höhe, Rundung, Rahmen, Innenabstand und Pfeil. |
| **KI-Erfassung** | DeepSeek / DeepSeek Harness zeigen nach offizieller Regel werktags 09:00–12:00 und 14:00–18:00 als Spitzenzeit. Wochenende und gesetzliche Feiertage ganztägig zum halben Spitzenpreis. |
| **KI-Erfassung** | Text, Hinweise, Aufgaben- und Fehlerbilder lokal für spätere Erfassung zur Nebenzeit vormerken. Nach erfolgreicher Erstellung automatisch entfernen. |
| **Oberfläche** | Wunschname in Einstellungen personalisiert den Gruß etwa als „Guten Tag Xiaolin“. Ohne Eingabe entfällt der Name. |
| **Oberfläche** | Ablage mit Tarifzeitachse, Illustration bei leerer Liste und nummerierten Blättern. Weniger Leerraum auf allen Geräten und dunkles Design. |
| **Oberfläche** | Abbrechen und Bestätigen unten behalten, überflüssiges Schließen rechts unten entfernen. Kleinere Fußhinweise linksbündig. |
| **Layout** | Einstellungen und Synchronisierung in Erscheinungsbild und Name, KI und Erfassung, Synchronisierung und Daten sowie Informationen und Änderungen gegliedert. Papierzeichen verringern Leerraum. |
| **Layout** | Schnellübersicht der Richtlinien zu fünf Bestandteilen, D1–D30 und Präfixen am Desktop neben dem Text, mobil darunter. |
| **Layout** | Prüfung für Telefon 390, Tablet 834 / 1112 in beiden Ausrichtungen und Desktop 1440 einschließlich Dialoghöhe und horizontalem Überlauf. |
| **Notizen** | Wissensnotizen nach Obsidian-Vorbild mit Markdown, [[Verweisen]], Rückverweisen, Schlagwörtern, Volltextsuche und Graph in JSON-Sicherungen aufgenommen. |
| **Notizen** | Hefte und Wissensnotizen in einer Bibliothek mit Alle / Hefte / Wissensnotizen, gemeinsamer Suche und Öffnen auf derselben Seite vereint. |
| **Sprachen** | Menü für 10 Sprachen nach englischen Namen A–Z. Auswahl bleibt erhalten. Konfigurierte KI erzeugt und speichert Übersetzungen für Oberfläche und Inhalte. |
| **Sprachen** | Kurze Fragmente, Text um Formeln, Platzhalter und Titel mitübersetzen. Sichtbare Oberfläche und kurze Begriffe parallel bevorzugen. Lange Texte im Hintergrund ohne Blockieren von Dialogen ergänzen. Einstellungen und Verlauf verbreitert. Übersetzte Titel, Marke und zweispaltigen Verlauf neu angeordnet. |
| **Sicherung** | KI-Erfassung erzeugt alle Felder in aktueller Sprache. Sicherung übersetzt Inhalte vorab und erzeugt gzip-komprimiertes .json.gz. |

### 2026-10-26 · Notizen, Scannen und Aufgabenbank

**25 Einträge · 7 Gruppen**

Notizseiten, automatische Zuordnung zu Bank und Vorlagen, Kapitelsortierung, mobiles Scannen und Verlauf gemeinsam überarbeitet.

| Gruppe | Änderungen |
|---|---|
| **Notizen** | Neue leere oder gescannte Seiten hinter der aktuellen Seite einfügen, Kopien hinter dem Original. |
| **Notizen** | Mehrere Seiten im Editor wählen, alle markieren, Auswahl löschen oder abbrechen. Mit der letzten Seite wird das Heft entfernt. |
| **Export** | Dialog nach Umfang, Seiten und Format gegliedert, Seitenauswahl als Raster mit deutlicher Markierung. |
| **Notizen** | Stärkere Werkzeuge. Stift standardmäßig 12, maximal 56. Radierer standardmäßig 48, maximal 140. |
| **Notizen** | 15 Farben mit Schwarz als Standard, Tintenfarbe entfernt. Weiß, Grau, Braun, Rot, Pink, Orange, Gold, Gelb, Grasgrün, Grün, Türkisgrün, Cyan, Blau und Violett nach neutralen, warmen und kühlen Tönen geordnet. |
| **Notizen** | 10 Papierarten einschließlich Schwarz, Dunkelblau, Hellrosa und Graublau. Weiße Schrift ermöglicht Tafelnotizen. |
| **Einstellungen** | Zurücksetzen entfernt Fehler, Notizen, KI-Konfiguration, Synchronisierungspasswort, Design und alle Einstellungen. Nur Vorlagen und Bank bleiben. |
| **Oberfläche** | Mobil bleiben beim Rückgängigmachen und Wiederholen horizontale Werkzeugposition und Schaltflächen erhalten. |
| **Oberfläche** | Wechsel zwischen Marker, Radierer, Lasso und Linie hält die mobile Werkzeugleiste auf zwei gleich hohen Zeilen. |
| **Oberfläche** | Mobile Kopfaktionen einzeilig mit verkürztem „Import“ und sichtbarem Export im ersten Bildschirm. |
| **Oberfläche** | Werkzeugleiste mit Modus, Werkzeug, Spitze, Farbe, Papier und Stärke über Einfügen, Rückgängig und Speichern. Kompakte zweizeilige Farb- und Papierpaletten. |
| **Oberfläche** | Farbwahl beim Radieren stellt letzten Stift, Marker oder Linie samt Spitze wieder her. |
| **Oberfläche** | Leere Bibliothek mit „Mit dem ersten Heft beginnen“. Links Umschlag, rechts Anleitung, Neu, Scannen und Import. Export und Mehrfachlöschung verborgen. |
| **Notizen** | Neue Seiten übernehmen das Papier der aktuellen Seite einschließlich Schwarz. |
| **Oberfläche** | Doppelte Aktion Neue Seite aus dem Editorkopf entfernt. Seitenleiste und untere Reiter behalten sie. |
| **Oberfläche** | Mobiler Scan mit Vorschau, Filtern, Anpassung und aktuellen Scans über fester Fußleiste ohne Überschneidung mit Hinweisen. |
| **Bank / Vorlagen** | Manuell und per KI erfasste Fehler gelangen mit Varianten in die Fachbank. Antwortvorlagen ergänzen automatisch die passende Bibliothek. |
| **Bank / Vorlagen** | Geöffnete Aufgaben zeigen Prüfungslösung, Analyse, Antwort, Kernpunkte und Fehlerhinweise. Neue Fehler erzeugen auch Kernpunkte und Fehlerhinweise. |
| **Fehler** | Auf- oder absteigende Kapitelsortierung lokal über Neuladen und erneutes Öffnen hinweg speichern. |
| **Import / Export** | JSON enthält Vorlagen und Bank. Identische Einträge überspringen und kollidierende Kennungen in Kapitelreihenfolge neu vergeben. |
| **Oberfläche** | Vier Fachverzeichnisse zeigen nur Kennung, Kapitel, Frage und Status. Desktop ohne horizontales Scrollen lesbar. |
| **Oberfläche** | Einheitliche Eintragsregeln und Wiederholung mit Feldern, Kennungen, Schreibweise, D1–D30 und Pflegehinweisen in allen Fächern. |
| **Oberfläche** | Automatischer Zuschnitt erkennt vier Papierecken, entfernt Hintergrund und erhält schräge Umrisse. Bei Fehlschlag Original mit Hinweis behalten. |
| **Oberfläche** | KI-OCR erkennt Druck und Handschrift. Ergebnis bearbeiten, kopieren oder als TXT speichern. Ohne Konfiguration Zugang zu Einstellungen. |
| **Oberfläche** | Verlauf mit Kurzfassungen, Schwerpunkten, Kategorienkarten und eingeklappten Altversionen. README mit Tabellen und eingeklapptem Verlauf. |

### 2026-10-25 · Notizen, Scannen und Layout

**42 Einträge · 5 Gruppen**

Diese Version enthält 42 Änderungen an Notizen, Datenaustausch, Oberfläche, intelligenter Erfassung und Navigation.

| Gruppe | Änderungen |
|---|---|
| **Notizen** | Nach dem Einfügen von Text oder Bildern in den Lesemodus wechseln und das Objekt zum Verschieben oder Skalieren auswählen. Im Schreibmodus lässt es sich beschriften. |
| **Notizen** | Intelligentes Scannen beschneidet Fotos oder ausgewählte Bilder auf das A4-Format, erhöht den Kontrast und speichert eine Notizseite. |
| **Notizen** | Seiten im Verzeichnis umbenennen. Vorgaben sind Notiz 1 und Notiz 2. |
| **Notizen** | Aktuelle Notiz unter ihrem Namen als PNG oder einseitiges PDF exportieren. |
| **Notizen** | Im Regal nach Namen suchen, Hefte anlegen, scannen oder importieren. Zum Bearbeiten auf den Einband tippen und über die Kopfzeile zurückkehren. |
| **Notizen** | Kugelschreiber, Füller und Pinsel behalten jeweils Strichstärke und Deckkraft. |
| **Notizen** | Striche mit dem Lasso gemeinsam verschieben oder löschen. Werkzeugwechsel hebt die Auswahl auf. |
| **Notizen** | Jedes Heft separat öffnen und darin Seiten anlegen oder löschen. Gemeinsame Fachregister entfallen. |
| **Datenaustausch** | Ein Exportdialog bietet aktuelles Heft oder alle sowie PNG oder PDF. Mehrere PNGs oder mehrseitige PDFs zusammen oder je Heft ausgeben. |
| **Datenaustausch** | Mehrere Bilder und PDFs gemeinsam importieren und seitenweise als eigenständige Notizen anlegen. |
| **Notizen** | Umstellung auf Hefte mit Seiten. Die unteren Register zeigen nur das aktuelle Heft. Bestehende Einzelseiten behalten Daten und Karten. |
| **Datenaustausch** | Eine, mehrere oder alle Seiten des aktuellen Hefts auswählen. Bilder seitenweise, PDFs zusammen, je Heft oder je Seite exportieren. |
| **Oberfläche** | Freundlichere Begrüßung nach Tageszeit und ermutigende Worte ohne Schlusspunkt. Leerzeichen ersetzen die Kommas der Anrede. |
| **Notizen** | Gemeinsames Regal auf der Startseite. Fachbezogene Anmerkungen zu Fehlern bleiben erhalten. |
| **Notizen** | Löschen oben rechts erfordert Bestätigung. Mehrere ausgewählte oder alle Hefte zusammen entfernen. |
| **Oberfläche** | „Eigenständiges Modul“ und doppelte Startseite aus der Notizleiste entfernt. Schrift und Stärke entsprechen den Fachtiteln. |
| **Notizen** | „Speichern“ wechselt nach automatischem Speichern zu „Gespeichert“. Klick oder Ctrl / ⌘ + S speichert sofort. |
| **Oberfläche** | Kopfzeile wie auf der Startseite mit Siegel, Fehlerheft für vier Fächer und „Mehrseitig · Handschrift · Scannen · Export“. |
| **Intelligente Erfassung** | Optional eigenen Fehlversuch als Text oder Bild anfügen. Die KI nennt vor der Musterlösung den fehlerhaften Schritt, die Schwierigkeit, Korrektur und Vorbeugung. Normale Erfassung bleibt unverändert. |
| **Navigation** | Vom Heft zu den vier Fächern und von jeder Fachleiste zurück zu den Notizen wechseln. |
| **Notizen** | Titel im Editor zum Umbenennen anklicken. Ein Hinweis steht daneben. Umbenennen in der Seitenleiste bleibt möglich. |
| **Oberfläche** | Wiederholte Ansichtsnamen entfernt. Filter und Fehlererfassung getrennt. Vorlagen erhalten Kapitelverzeichnis und zweispaltige Karten. Schmalerer Text in den Richtlinien. |
| **Intelligente Erfassung** | Ungültige JSON-Escape-Sequenzen einschließlich LaTeX-Rückstrichen reparieren. Bei weiter fehlerhafter Ausgabe einmal neu erzeugen. |
| **Notizen** | Seitenvorschau, Duplizieren, Umsortieren und Löschen in der Seitenleiste sowie Einbanddesigns, Linienwerkzeug und Lassokopie ergänzt. |
| **Oberfläche** | Vier Übersichten mit Verzeichnis, Fehlerursachen, Kapitelindex, letzten Aktivitäten und Wiederholungsmethode vereinheitlicht. Leeransichten und Links angepasst. |
| **Notizen** | Mehrseitiger Scanbereich mit Zuschnitt, Original, Automatik, Verstärkung, Graustufen, Schwarzweiß, Drehung, nachträglicher Schnittkorrektur, fortlaufendem Scannen und direkter PDF-Ausgabe nach dem Speichern. |
| **Oberfläche** | „A4 scannen“ auf Seiten, Schaltflächen, in Dialogen, Notiztiteln und Exporttexten in „Intelligent scannen“ umbenannt. |
| **Oberfläche** | Kopfzeile auf fünf Aktionen gekürzt, Einband zur Seitenleiste verschoben und intelligentes Scannen hervorgehoben. Am Desktop einzeilig. |
| **Notizen** | Unter jedem Heft umbenennen oder löschen. Der bisherige Name erscheint direkt ohne Öffnen des Editors. |
| **Notizen** | Seitenleiste, Register, Seitensteuerung und Exportauswahl nummerieren nach Einfügen, Kopieren, Verschieben, Löschen oder Scannen neu. |
| **Notizen** | „Tauschen“ und zwei beliebige, auch nicht benachbarte Seiten wählen. Die aktive Seite bleibt bei neuer Nummerierung ausgewählt. |
| **Oberfläche** | Willkommen und alle vier Übersichten öffnen auch bei leerem Bestand das Regal ohne Rückkehr zum letzten Editor. |
| **Notizen** | Einband direkt im Regal wechseln. Im Editor gilt die Auswahl weiterhin für das aktuelle Heft. |
| **Notizen** | Grenze von 20 Scanseiten aufgehoben. Listen, Nummern und PDFs verwenden die tatsächliche Anzahl. Nach jeder exportierten Seite Canvas-Speicher freigeben. |
| **Notizen** | JPG / PNG als Einband mit 3:4-Zuschnitt, Vorschau, Entfernen und Rückkehr zur Vorlage in Regal und Editor. |
| **Oberfläche** | Dialoghintergrund sperren und nur Inhalt scrollen. Der Exportdialog hat nur noch eine vertikale Bildlaufleiste. |
| **Notizen** | Einband vor Übernahme und Speicherung füllend oder vollständig anzeigen, zoomen, horizontal und vertikal justieren oder ziehen. |
| **Oberfläche** | Zweispaltiges Vorlagenverzeichnis vermeidet einzelne Karten bei zehn Kapiteln. Mobile Vollbilddialoge mit Flex-Layout, scrollbarem Inhalt und festen Aktionen. |
| **Oberfläche** | Ökonomie für Übersicht, Fehler, Vorlagen, Bank und Richtlinien von #/xifang auf #/xijing umgestellt. Alte Links werden umgeleitet. |
| **Notizen** | Interne Schlüssel auf xijing umgestellt. Alte lokale Daten, JSON-Sicherungen, Synchronisierung und Hefte automatisch migrieren. Keine neuen Schreibvorgänge unter xifang. |
| **Oberfläche** | Mobiler Editor mit horizontaler zweizeiliger Werkzeugleiste und einer scrollbaren Kopfzeile lässt früher Platz zum Schreiben. |
| **Oberfläche** | Willkommensseite nennt jetzt Smartphone / Tablet / Desktop. |

### 2026-10-24 · Kennungen, Papier und Geräte

**36 Einträge · 8 Gruppen**

Diese Version enthält 36 Änderungen an KI-Modellen, Bildimport, Notizen, Aufgaben und Vorlagen, Import und Sicherung, Oberfläche, Bildschirmgrößen und Nummerierung.

| Gruppe | Änderungen |
|---|---|
| **KI-Modelle** | OpenAI-kompatible Dienste, DeepSeek, Anthropic, Google Gemini, xAI Grok, Qwen, Moonshot Kimi und DeepSeek Harness mit neuesten Modellen zuerst. |
| **KI-Modelle** | Intelligente Erfassung erzeugt Prüfungslösung, Analyse, Antwort, vier Vorlagenabschnitte und Varianten. Fehlende Pflichtinhalte verhindern automatische Ablage. |
| **KI-Modelle** | Nur dialogfähige Textgeneratoren behalten. Nach Anbieterantwort nicht verfügbare Modelle entfernen. Wiederherstellung in den Einstellungen. |
| **Bildimport** | Smartphones unterstützen Kamera, Galerie und in WeChat gespeicherte Bilder mit eigenen Hinweisen in WeChat. |
| **Notizen** | Fachhefte mit Handschrift, Textmarker, Radierer, Seitenverwaltung und Bild-/PDF-Import. Der erste PDF-Import benötigt Netz für den Parser. |
| **Notizen** | Notizen und Fehleranmerkungen erhalten 6 Papiere (weiß, liniert, kariert, gepunktet, cremefarben, Kraftpapier) und 8 Farben (Tinte, Rot, Orange, Gelb, Grün, Cyan, Blau, Violett). |
| **Notizen** | Unter Fehlern tippen oder schreiben. Optional Notizseite mit Aufgabe, Prüfungslösung, Analyse, Antwort, Anmerkung und beiden Zeitstempeln speichern. |
| **Notizen** | Text mit Größe und Ausrichtung oder Bilder auf der aktuellen Seite einfügen. Im Lesemodus ziehen und Text per Doppelklick bearbeiten. |
| **Notizen** | Raster und Punkte bedecken kontrastreicher die gesamte Seite. |
| **Notizen** | Auswahl, Kopieren durch langes Drücken und Ziehen auf Schreibflächen deaktiviert, damit der Stift ungestört schreibt. Textfelder erlauben Auswahl. |
| **Notizen** | Breiterer Radierer mit direktem Größenregler und Umriss. Radieren per Tippen korrigiert und Radierer für Fehleranmerkungen auf etwa 18px vergrößert. |
| **Notizen** | Maximale Stiftstärke auf 24 und Vorgabe auf 7 erhöht. Fehleranmerkungen bieten fein, mittel, kräftig und sehr kräftig mit etwa 3–14px. |
| **Notizen** | Radierer entspricht der Vorschau. Zu großen Bereich beim Ziehen und wiederkehrende Striche nach Werkzeugwechsel korrigiert. Beim Loslassen in tatsächlicher Breite neu zeichnen. |
| **Notizen** | Jeden Markerstrich einmal zusammensetzen. Gleichmäßige Breite und Deckkraft ohne dunkle Anfänge oder Übergänge. |
| **Notizen** | Im Lesemodus doppelt klicken oder tippen, um Text, Größe und Ausrichtung zu ändern, Bilder auszutauschen oder Objekte zu löschen. |
| **Notizen** | Ausgewählter Text und Bilder zeigen unten rechts einen Ziehpunkt. Proportionale Skalierung erhält Bildverhältnisse und passt Schriftgröße und Textbreite an. |
| **Notizen** | Papier, Stift, Marker, Farbe, Stärke, Radierer oder Radierbreite wählen aktiviert automatisch den Schreibmodus. |
| **Notizen** | Vergrößerte Texte und Bilder innerhalb der Seite halten, damit Ziehpunkte nach Verschieben oder Skalieren erreichbar bleiben. |
| **Notizen** | Textfelder passen sich kurzen Inhalten an und brechen lange Texte an der Seitenbreite ohne Leerraum um. |
| **Notizen** | Beim seitlichen Ziehen vergrößerter Texte die dargestellte Breite verwenden. Schriftgröße und Höchstbreite getrennt, damit weiteres Vergrößern innerhalb der Seite möglich bleibt. |
| **Notizen** | Ziehpunkte folgen Maus oder Finger 1:1 anhand der dargestellten Textbreite oder bei Bildern des horizontalen Zeigerabstands. |
| **Notizen** | Bildrahmen folgen dem Originalformat ohne Ränder. Auf Seitengröße vergrößern und anhand der sichtbaren Abmessungen verschieben. |
| **Aufgaben und Vorlagen** | Aufgaben, Titel, vier Vorlagenabschnitte, Blöcke und Varianten mit Markdown + LaTeX darstellen. Alle Formeln in Aufgaben und Vorlagen auf LaTeX umgestellt. Temml prüfte 3916 Formeln. |
| **Import und Sicherung** | Vor Zusammenführen oder Ersetzen lokale und eingehende JSON-Anzahl zeigen. Bei gleicher Kennung Inhalte vergleichen. Identische Aufgaben überspringen oder nach Erfassungszeit neu nummerieren. |
| **Oberfläche** | Symbole für Rückgängig, Wiederholen und Leeren in Notizen und Anmerkungen behalten Kurzinfos und Beschriftungen für Screenreader. |
| **Oberfläche** | Linke Zierlinie der Begrüßung entfernt. Papier und radialer Lichtschein oben rechts bleiben. |
| **Oberfläche** | Leere Fehlerliste bietet manuelle und intelligente Erfassung. Dieselben Aktionen in Vorlagen, Bank und Übersicht. |
| **Bildschirmgrößen** | Auf Tablets 16px und Zeilenhöhe 1,9. Bei 901–1080px im schmalen Querformat einschließlich OPPO Pad Mini Pfadnavigation zugunsten von Registern und Suche ausblenden. |
| **Oberfläche** | CHANGELOG-Beschriftung und Einleitung entfernt. Verlauf beginnt direkt mit den jüngsten Änderungen. |
| **Oberfläche** | Bei ausgeklapptem Verlauf scrollt nur der Inhalt ohne zusätzliche Bildlaufleiste am Dialog. |
| **Kennungen** | Algebra verwendet A-001, Geometrie G-001 und Ökonomie E-001. Analysis behält M-001. Alte Kennungen beim Laden nach Erstellungszeit migrieren. |
| **Bildschirmgrößen** | Anpassung an 320–1920px mit umbrechenden mobilen Kopfzeilen, Vollbilddialogen und separatem Scrollen von Tabellen und Formeln. Desktop-Inhalt bis 1280px breit. |
| **Bildschirmgrößen** | Layouts für iPhone Duo, iPad mini, HUAWEI Mate XT und OPPO Pad Mini mit zweispaltiger Tablet-Startseite, kompakter Querleiste, sicheren Rändern und niedrigen Querformat-Einbänden. Kein Überlauf bei 360–1280px. |
| **Bildschirmgrößen** | Flip-Außendisplays bei 300–430px kompakt einspaltig, Fold-Innendisplays bei 600–900px zweispaltig und TriFold bei 1000–1200px breit. Unterstützung für Z Fold8 / Flip8 / TriFold, Find N6, Magic V6 / V Flip2 und Xiaomi 18 Fold. |
| **Oberfläche** | Zahnräder für Einstellungen in Kopfzeile und Willkommensfußzeile. Dort auch Details und Verlauf. Doppelte Schließen-Funktion entfernt, Karten für letzte Änderungen und gruppierte Einträge ergänzt. |
| **Oberfläche** | Doppelte Einträge für Einstellungen und Synchronisierung sowie Design unten in der Seitenleiste entfernt. Symbole oben rechts bleiben. |

### 2026-10-23 · Erstveröffentlichung

**5 Einträge · 5 Gruppen**

Diese Version enthält 5 Änderungen zu Start, Inhalten, Wiederholung, Daten und KI.

| Gruppe | Änderungen |
|---|---|
| **Start** | Das Fehlerheft für vier Fächer startete mit höherer Algebra, Analysis, analytischer Geometrie und westlicher Wirtschaftslehre. |
| **Inhalte** | 118 Lösungsvorlagen sowie Kennungen, Datumsangaben, Kapitel, Vorlagen, Schwierigkeit und Lernziele für Fehler ergänzt. Die Aufgabenbank wuchs später. |
| **Wiederholung** | Einzelne Aufgaben als beherrscht oder nicht beherrscht markieren, suchen, filtern, exportieren und importieren. |
| **Daten** | Standardmäßig localStorage im Browser, optional lokaler server.js für geräteübergreifende Synchronisierung. |
| **KI** | Intelligente Erfassung und automatische Ergänzung über eine Warteschlange nach der Eingabe. Schließen der Seite unterbricht die Verarbeitung bis später. |
</details>


## Datenschutz und Grenzen

- KI-Schlüssel bleiben im Browser; beim eigenen lokalen Server wird die bereitgestellte Konfiguration an diesen übertragen. Direkte KI-Aufrufe statischer Seiten hängen von API-CORS ab.
- Fehlende Bankfelder bleiben leer. Der Veröffentlichungsbericht nennt verification und relatedEntries sowie bei Analysis templateId als leer. Die Oberfläche blendet leere Beschriftungen aus. Einzelheiten finden Sie in Lehrbüchern und Musterlösungen.
- GitHub Pages lädt Fächer und speichert sie in IndexedDB zwischen. Tatsächliche Größen stehen in den jeweiligen Build-Artefakten und Versionshinweisen. Die Offline-Einzeldatei behält den eigenständigen lokalen Modus.
- Modellausgaben können Fehler enthalten. Prüfen Sie Aufgabe, Lehrbuch und verwendete Sätze.
- Diese Lernhilfe garantiert keine korrekten KI-Lösungen und ersetzt weder Lehrbücher noch Lehrkräfte oder Prüfungsanforderungen.

## Technik

- GitHub Pages hostet das Frontend; der Pages-Build teilt die Aufgabenbank nach Fach. Die Offline-Einzeldatei benötigt keine Cloud.
- marked verarbeitet Markdown und Temml setzt mathematische Formeln.
- HTML direkt ohne Laufzeitumgebung eines Frontend-Frameworks öffnen.
- Der optionale lokale Node-Server liefert statische Dateien, Zustandssynchronisierung und einen KI-Proxy.
- IndexedDB speichert Fehler, Notizen und Einstellungen mit kleinem localStorage-Spiegel sowie Teildateien der Bank im Cache. Daten über Export und Import der Seite übertragen.

## Quellcode, Builds und Open Source

Das öffentliche Repository <https://github.com/lanzaihua/lanzaihua.github.io> verwendet standardmäßig `main`. Laufzeitcode direkt durchsehen, durchsuchen und vergleichen. Wegen der Bankgröße enthält das Release v2027.01.01 den vollständigen baubaren Quellcode. Actions veröffentlicht GitHub Pages aus dem Hauptzweig unter <https://lanzaihua.github.io>. Zur Wiederherstellung siehe [docs/PAGES-RECOVERY.md](docs/PAGES-RECOVERY.md).

### Repository und Lizenz

- **Lizenz** — MIT erlaubt Studium, Änderung, Weitergabe und Weiterentwicklung. Urheberrechts- und Lizenzhinweise aus [LICENSE](LICENSE) beibehalten.
- **Quellarchiv** — Nach Veröffentlichung `source.zip` mit `src/` einschließlich `src/data/`, `build.js`, `server.js`, `skills.js`, `tools/` und `Makefile` herunterladen. `SHA256SUMS` derselben Veröffentlichung mit `sha256sum -c SHA256SUMS` prüfen. Der Stand von [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip) entspricht dem Versions-Tag.
- **Daten und Bereitstellung** — Aufgaben und Vorlagen liegen in `src/data/`. Exportierte Seiten auf beliebigem statischem Host ohne Node bereitstellen.
- **Probleme und Vorschläge** — Issues im Repository anlegen. Pull Requests dürfen keine persönlichen Fehlereinträge, Schlüssel oder unautorisierten Lehrbuchscans enthalten.
- **Skills** — Vier Fachzugänge liegen unter [`skills/`](skills/). Gesamtpaket unter [`skills/skills-full.zip`](skills/skills-full.zip). Fachmaterialien sind nur zum persönlichen Lernen bestimmt. Rechte an fremden Lehrbüchern bleiben bei den Originalverlagen.
- **Kontakt** — <3554833568@qq.com>

### Quellstruktur

| Pfad | Inhalt |
|---|---|
| `src/js/` | Bank, Fehler, Vorlagen, Markdown und Mathematik, KI, Notizen, Prüfungen, Benachrichtigungen und Verlauf |
| `src/styles.css` · `src/index.template.html` | Website-Stile und Seitenvorlage |
| `build.js` · `server.js` · `skills.js` | Build, LAN-Synchronisierungsdienst und Skills-Index |
| `tools/` | Bankqualität, Konsistenz-, Build- und Skill-Prüfungen, Interaktions- und Leistungstests in 8 Ansichtsgrößen, Veröffentlichungs- und Quellpakete |
| `tests/` | Regressionstests für Datenschutz, Mathematik, Meldungen, Fortschritt, Oberfläche, Prüfungen, Ersatzspeicher, Bankaufteilung, IndexedDB-Ausweichlösung, Direktlinks, Wiederholungswarteschlange und API-Sicherheit |

Das aktuelle Repository enthält src/data/. Ein sauberer Checkout von main lässt sich direkt bauen; ein Release-Archiv entspricht seinem Tag.

### Lokal bauen und starten

```bash
npm ci && npm test        # Abhängigkeiten installieren und Regressionstests ausführen
node build.js             # dist/index.html erzeugen
node build.js --pages     # GitHub-Pages-Fassung erzeugen
node server.js            # Lokale Synchronisierung und KI-Proxy standardmäßig unter http://127.0.0.1:4173
node server.js --lan      # Zugriff vom Smartphone im selben LAN
```

Fehler, Vorlagen, Bank und Notizen bleiben ohne KI verfügbar.

### Repository-Sprachen und Werkzeuge

Die GitHub-Sprachstatistik zählt Quelldateien und nimmt die erzeugte Einzeldatei von der Bestimmung der Hauptsprache aus.

- `index.html` ist in `.gitattributes` als `linguist-generated=true` markiert. `src/index.template.html`, `src/js/` und `src/styles.css` zählen weiterhin zu HTML / JavaScript / CSS.
- `tools/audit_bank.py` prüft die Bank unabhängig mit Python. `tools/package-source.py` erstellt Veröffentlichungspakete. `tools/check.sh` und `Makefile` bieten dieselben lokalen Prüfungen.
- `tools/check_repo_languages.js` prüft sechs Quelltypen und meldet einen Fehler, falls die Statistik wieder nur HTML zählt.

```bash
python tools/audit_bank.py --strict-difficulty   # Unabhängige Bankprüfung
node tools/check_repo_languages.js              # Sprachprüfung
python tools/package-source.py --all            # source.zip + statisches Website-ZIP + SHA256SUMS
bash tools/check.sh                             # Vollständige Prüfungen
make check                                      # Dieselben Prüfungen über Makefile
```

## Rückmeldung

Bei Problemen mit Layout, Aufgaben, Vorlagen oder KI-Ausgaben ein Issue im Repository öffnen oder an <3554833568@qq.com> schreiben. Sie können auch Ihre eigene Kopie direkt auf der Seite bearbeiten.

---

<div align="center"><sub>Bewahren Sie bearbeitete Aufgaben auf. Beim nächsten Mal gelingt die Lösung.</sub></div>
