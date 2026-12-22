# Familientest am 21.12.2026: Änderungswünsche und Änderungen

**Wer und wie:** ein Kind der Klassenstufe 7 und ein Erwachsener aus der Bietergemeinschaft, gemeinsam an einem Smartphone
(Samsung S26 Ultra), am Abend des 21.12.2026. Gespielt wurde der damals veröffentlichte Stand. Ohne Namen, ohne Bilder von Personen.

**Gelobt haben beide:**

- den Comic-Stil
- die gut lesbaren Texte

Beides ist geblieben.

**Gewünscht und geändert:** Alle neun Punkte haben wir danach bearbeitet. Ein zweiter Test mit Personen hat danach noch nicht
stattgefunden.

| Änderungswunsch | Änderung | Datei |
|---|---|---|
| Der rote Faden fehlt: unklar, was man tun soll, warum und was am Ende herauskommt | Beim ersten Öffnen erklärt die Figur Hasel den Auftrag „Was ist sächsisch?“ in drei Schritten: Stationen spielen, Fundstücke sammeln, euer Bild bauen. Der Knopf „So geht’s“ über der Liste öffnet die Erklärung jederzeit wieder; darüber steht das Ziel des Ortes | `app/spielwelt/auftrag.js`, `app/karte.html`, `app/albrechtsburg.html` |
| Fundstücke: Wofür sind sie? | Jede Station sagt vor dem Spiel, welches Fundstück man bekommt und dass es für das eigene Bild ist. „Wir sind da“ bleibt immer der große Knopf, „Bild bauen“ steht mit einer Erklärung darunter | `app/karte.html`, `app/albrechtsburg.html`, `app/spielwelt/karte-auswahl.js` |
| „Sammlung“ und „Bildbeitrag“ im Menü sind unklar | Schritt 2 und 3 der Erklärung nennen beide Wörter und was dort passiert; die Seiten „Sammlung“ und „Bild bauen“ sagen oben, wozu sie da sind | `app/karte.html`, `app/sammlung.html`, `app/collage.html` |
| Unklar, wie die Fragen zustande kommen | Die Hilfe beantwortet „Woher kommen die Fragen?“; bei den meisten Rätseln steht die Quelle unten im Spiel | `app/hilfe.html`, `app/spiele/inhalte.js` |
| Albrechtsburg, „1 von 5“: Die Pfeile reagieren nicht | Ein unsichtbarer Rahmen lag am Handy über den Pfeilen; er ist jetzt so breit wie sein Inhalt | `app/stil/spielwelt-karte.css` |
| „5 von 5 Stationen“ sieht aus wie ein Knopf, ist aber nur Text | Der Zähler ist jetzt ein Knopf und öffnet die Liste der Stationen | `app/spielwelt/karte-auswahl.js` |
| Andere Knöpfe funktionieren oft nicht | Zwei weitere Überdeckungen am Handy gefunden und behoben (Knopf „Weniger“, Knopf „i“). Ein Aufruf lädt jetzt immer die neueste Fassung | `app/stil/spielwelt-karte.css`, `app/sw.js` |
| Eichhörnchen kaum zu sehen, führt kaum durch das Spiel | Hasel steht größer und mit hellem Rand auf der Karte und führt in den Auftrag ein | `app/stil/spielwelt-karte.css`, `app/spielwelt/auftrag.js` |
| Wunsch: Animationen, vor allem im Bild | Wolken und Figur bewegen sich im gemalten Bild, die Spiele zeigen Treffer mit einer eigenen Bewegung. „Weniger Bewegung“ schaltet das aus | `app/stil/bewegung.css`, `app/stil/bewegung.js`, `app/spiele/` |

**Bei unserer eigenen Durchsicht danach ergänzt:** Der Einstieg sagt, dass man mit einer Beispielklasse startet (10 von 11
Fundstücken); „Ganz neu anfangen“ beginnt mit leerer Sammlung. Beim Tippen und Spielen gibt es kurze Geräusche mit einem Schalter in
den Einstellungen. Kurze Wörter werden am Smartphone nicht mehr getrennt. Beim Bild führt der große Knopf durch jedes Fundstück und
fragt „Wer ist dafür?“, erst danach gibt es einen Gewinner. Die Orte auf der Karte bleiben an ihrem Platz, wenn man „Mehr“ öffnet. Wer
ohne Schild oder Gruppencode ausprobiert, setzt einen Beispielcode mit einem Tipp ein.
