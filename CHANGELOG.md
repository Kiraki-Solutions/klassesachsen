# Änderungsprotokoll

Alle wesentlichen Änderungen an diesem Projekt stehen in dieser Datei.
Format nach [Keep a Changelog 1.1.0](https://keepachangelog.com/de/1.1.0/), Versionen nach [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

## [0.1.0] – 2026-12-22

### Added

- Demonstrator: Spielwelt mit Quest-Karte und elf Stationen an drei Orten, sechs Spielarten (Puzzle, Abstimmung, Schätzfrage,
  Suchbild, Zuordnen, Quellenrätsel), Spielfigur der Gruppe, Sammlung und Bildbeitrag (Collage), Vorlesen und einfache Sprache,
  Lehrkraft-Ansichten und Redaktion; Nutzung ohne Netz per Service Worker, ablegbar auf dem Home-Bildschirm.
- Lizenz EUPL 1.2, Liste der Bestandteile Dritter (`THIRD-PARTY.md`), REUSE-Angaben (`REUSE.toml`, `LICENSES/`),
  `publiccode.yml`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`.

### Changed

- Nach dem Familientest am 21.12.2026 (`docs/FAMILIENTEST-2026-12-21.md`): Einstieg mit Auftrag und Ziel, Satz zum Fundstück je
  Station, Neuanfang mit leerer Sammlung, größere Spielfigur auf der Karte, Bewegung im gemalten Bild und in den Spielen, kurze
  Geräusche beim Tippen und Spielen (im Gerät erzeugt, Schalter in den Einstellungen), Vorlesetexte mit deutscher Aussprache.
- Abstimmung beim Bildbeitrag führt durch jedes Fundstück; Beispielcodes für Gruppe, Ort und Freigabe lassen sich mit einem Tipp
  einsetzen; Aufnahmen der Übersicht „Alle Bildschirme“ zeigen den aktuellen Stand.

### Fixed

- Pfeile zwischen den Stationen, „Weniger“ und „i“ waren am Handy verdeckt; der Zähler der Stationen öffnet jetzt die Liste.
