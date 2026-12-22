# Mitwirken

Danke für Ihr Interesse an klasseSachsen. Beiträge sind willkommen: Fehlermeldungen, Verbesserungsvorschläge und Pull Requests.

## Fehler und Vorschläge

- Legen Sie ein Issue an mit: Seite oder Datei, Gerät und Browser, Schritte zum Nachvollziehen, erwartetes und
  tatsächliches Verhalten.
- Sicherheitslücken bitte nicht öffentlich melden, sondern nach [`SECURITY.md`](SECURITY.md).

## Pull Requests

1. Ein Anliegen je Pull Request, mit kurzer Beschreibung von Zweck und Änderung.
2. Die Seiten unter `app/` werden aus `_quelle/` erzeugt: Änderungen an Seiten in `_quelle/` vornehmen und mit
   `node _quelle/bauen.mjs` neu erzeugen; Skripte und Stile unter `app/` werden direkt bearbeitet.
3. Vor dem Einreichen die Prüfläufe der geänderten Bereiche ausführen (`_quelle/*/pruefen.mjs`, siehe README) und die
   Seiten bei Handy- und Computerbreite ansehen.
4. Barrierefreiheit erhalten: Bedienung per Tastatur, Fokus sichtbar, Texte für Screenreader, Kontraste nach WCAG 2.1 AA.
5. Neue Abhängigkeiten nur mit Begründung, fester Version und Lizenz, die mit der EUPL 1.2 vereinbar ist; Bestandteile
   Dritter in [`THIRD-PARTY.md`](THIRD-PARTY.md) und `REUSE.toml` eintragen.
6. Commit-Nachrichten nach [Conventional Commits](https://www.conventionalcommits.org/de/v1.0.0/), zum Beispiel
   `fix(spiele): Eimer bleibt auf schmalen Geräten im Bild`.

## Lizenz der Beiträge

Mit dem Einreichen eines Beitrags stellen Sie ihn unter die EUPL 1.2 (`LICENSE`); bei Dateien, für
die `REUSE.toml` eine andere Lizenz nennt, unter diese.

## Umgang miteinander

Es gilt der [Verhaltenskodex](CODE_OF_CONDUCT.md).
