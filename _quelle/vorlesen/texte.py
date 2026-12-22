"""klasseSachsen · Vorlese-Texte sammeln: jeder Text, den die drei Vorlese-Wege sprechen können, genau in der Form, die
stil/vorlese-ton.js hasht (Wörter = Folgen ohne Leerraum, mit einem Leerzeichen verbunden).

Quellen (Weg = Vorlese-Weg):
  Weg 1  spielwelt/vorlesen.js   Ziele [data-vorlesen] auf jeder Seite, die das Skript lädt (Text und data-einfach), dazu die Sätze
                                 aus JSON-Attributen der Seite (Hasel je Spielstand, Fundsatz, Tipps, je Beitrag).
  Weg 2  spiele/vorlesen.js      Texte der Minispiele: alle Zeichenketten aus spiele/inhalte.js (per node importiert), aus dem
                                 data-daten der Stationen und die festen Sätze im Code der Spiele (auch FELD_SATZ je Fundstück).
  Weg 3  bildbeitrag/vorlesen.js app/bildbeitrag/ton/liste.json (schreibt _quelle/bildbeitrag/bauen.mjs) und [data-vorlese-ziel].
  Platzhalter  Sätze mit {wert}, {abstand}, {kurz}, {herr}, {haende} … füllen die Spiele erst im Spiel. platzhalter.py erzeugt jede
               Fassung, die das Spiel bilden kann (Wertebereich aus Daten und Code der Spiele), damit auch der Rückmeldekasten in der
               KI-Stimme kommt; Sätze, die kein Vorlese-Knopf liest, stehen in PLATZHALTER_STUMM.
Aufruf: python -I _quelle/vorlesen/texte.py   (zählt nur und zeigt die Quellen)
"""
import json
import os
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

D = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))  # platzhalter.py, auch mit python -I
APP = D / 'app'
# gleiche Zeichenklasse wie \s in JavaScript
LEER = re.compile('[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+')
# Elemente, die innerhalb eines Absatzes stehen; jedes andere Element ist ein eigener Sprechteil (gleiche Liste in stil/vorlese-ton.js)
INLINE = {'span', 'b', 'strong', 'em', 'i', 'a', 'abbr', 'small', 'mark', 'sup', 'sub', 'q', 'cite', 'time', 'code', 's', 'u', 'br',
          'wbr', 'kbd', 'var', 'dfn', 'bdi', 'bdo', 'data', 'ins', 'del'}
LEER_ELEMENTE = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'use', 'path'}
STUMM = {'script', 'style', 'template', 'noscript', 'title'}
WEG2_CODE = ['spiele/dilemma.js', 'spiele/puzzle.js', 'spiele/schaetzfrage.js', 'spiele/suchbild.js', 'spiele/zuordnen.js',
             'spiele/gemeinsam.js', 'spiele/nebendinge.js', 'spiele/szenen.js', 'spiele/bilder.js', 'spielwelt/station.js']


def worte(text):
    return [w for w in LEER.split(text) if w]


def normal(text):
    return ' '.join(worte(text))


class Knoten:
    def __init__(self, tag, attrs, eltern):
        self.tag, self.attrs, self.eltern, self.kinder = tag, dict(attrs), eltern, []


class Baum(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.wurzel = Knoten('#wurzel', {}, None)
        self.akt = self.wurzel
        self.ids = {}

    def handle_starttag(self, tag, attrs):
        k = Knoten(tag, [(a, v or '') for a, v in attrs], self.akt)
        self.akt.kinder.append(k)
        if 'id' in k.attrs:
            self.ids.setdefault(k.attrs['id'], k)
        if tag not in LEER_ELEMENTE:
            self.akt = k

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in LEER_ELEMENTE:
            self.akt = self.akt.eltern

    def handle_endtag(self, tag):
        k = self.akt
        while k is not None and k.tag != tag:
            k = k.eltern
        if k is not None and k.eltern is not None:
            self.akt = k.eltern

    def handle_data(self, data):
        self.akt.kinder.append(data)


def baum(html):
    b = Baum()
    b.feed(html)
    b.close()
    return b


def textknoten(k, ausser=()):
    """Textknoten unter k in Dokumentreihenfolge mit ihrem Elternelement."""
    for c in k.kinder:
        if isinstance(c, str):
            yield c, k
        elif c.tag not in STUMM and not (set(c.attrs.get('class', '').split()) & set(ausser)):
            yield from textknoten(c, ausser)


def text_ganz(k):
    """Weg 1: der ganze Text des Ziels (textContent), in Wörter zerlegt."""
    return normal(''.join(t for t, _ in textknoten(k)))


def teile(k, ausser=('ms-sr',)):
    """Weg 2 und 3: Sprechteile wie stil/vorlese-ton.js teile(): Wörter je Textknoten, gruppiert nach dem nächsten Element, das
    kein INLINE-Element ist (oder dem Ziel selbst)."""
    gruppen, reihe = {}, []
    for t, eltern in textknoten(k, ausser):
        w = worte(t)
        if not w:
            continue
        e = eltern
        while e is not k and e.tag in INLINE:
            e = e.eltern
        if id(e) not in gruppen:
            gruppen[id(e)] = []
            reihe.append(id(e))
        gruppen[id(e)] += w
    return [' '.join(gruppen[i]) for i in reihe]


def blaetter(wert):
    if isinstance(wert, str):
        yield wert
    elif isinstance(wert, dict):
        for v in wert.values():
            yield from blaetter(v)
    elif isinstance(wert, list):
        for v in wert:
            yield from blaetter(v)


def spuren(wert):
    """Hinweiszeile im Puzzle (spiele/puzzle.js): „<Name>: <spur> <spurKlein>“; beide Fassungen stehen im Absatz, eine davon nur
    per CSS ausgeblendet, vorgelesen werden beide."""
    if isinstance(wert, dict):
        if isinstance(wert.get('spur'), str) and isinstance(wert.get('name'), str):
            klein = wert.get('spurKlein')
            yield f"{wert['name']}: {wert['spur']}" + (f' {klein}' if klein and klein != wert['spur'] else '')
        for v in wert.values():
            yield from spuren(v)
    elif isinstance(wert, list):
        for v in wert:
            yield from spuren(v)


PLATZHALTER = re.compile(r'\{[a-zA-Z]*\}')


def sprechbar(t):
    """Grob: sieht nach gesprochenem Text aus (keine Kennung, kein Pfad, kein Code)."""
    if len(t) < 2 or not re.search(r'[A-Za-zÄÖÜäöüß]', t):
        return False
    if re.search(r'\bgradient\(|\.(webp|png|svg|jpe?g|m?js|css|json|html|mp3|woff2)\b|://|=>|[<>{}`]|^#|\$\{', t):
        return False
    if ' ' not in t and (re.search(r'[-_/=#.]\w|\d', t) or t[0].islower()):
        return False  # Kennung (klein geschrieben, kebab, camelCase), Pfad, Zahl mit Einheit ohne Leerzeichen
    return True


def blatt_teile(s):
    """Eine Zeichenkette aus den Daten: mit Auszeichnung wie HTML zerlegt, sonst ein Sprechteil."""
    if re.search(r'<[a-zA-Z/]', s):
        return teile(baum(s).wurzel)
    return [normal(s)]


class Sammlung:
    def __init__(self):
        self.texte = {}      # text -> set(quelle)
        self.platzhalter = {}  # text mit {…} -> set(quelle)
        self.gefuellt = {}   # text mit {…} -> Zahl der erzeugten Fassungen (platzhalter_fuellen)

    def offen(self):
        """Sätze mit Platzhalter, die weder ausgefüllt sind noch stumm bleiben: dort liest die Gerätestimme."""
        return sorted(t for t in self.platzhalter if t not in self.gefuellt and t not in PLATZHALTER_STUMM)

    def neu(self, text, quelle, pruefen=True):
        text = normal(text)
        if not text:
            return
        if PLATZHALTER.search(text):
            self.platzhalter.setdefault(text, set()).add(quelle)
            return
        if pruefen and not sprechbar(text):
            return
        self.texte.setdefault(text, set()).add(quelle)

    def daten(self, wert, quelle):
        for s in blaetter(wert):
            if PLATZHALTER.search(s):
                self.platzhalter.setdefault(normal(s), set()).add(quelle)
                continue
            for t in blatt_teile(s):
                self.neu(t, quelle)
        for t in spuren(wert):
            self.neu(t, quelle + ' (Puzzle-Hinweis)', pruefen=False)


def seiten(s):
    for pfad in sorted(APP.glob('*.html')):
        html = pfad.read_text(encoding='utf-8')
        weg1, weg3 = 'spielwelt/vorlesen.js' in html, 'bildbeitrag/vorlesen.js' in html
        if not (weg1 or weg3):
            continue
        b = baum(html)
        stapel = [b.wurzel]
        while stapel:
            k = stapel.pop()
            for c in k.kinder:
                if isinstance(c, str):
                    continue
                stapel.append(c)
                a = c.attrs
                if weg1 and 'data-vorlesen' in a:
                    ziel = b.ids.get(a['data-vorlesen'])
                    if ziel is not None:
                        s.neu(text_ganz(ziel), f'Weg 1 {pfad.name}#{a["data-vorlesen"]}', pruefen=False)
                        if ziel.attrs.get('data-einfach'):
                            s.neu(ziel.attrs['data-einfach'], f'Weg 1 {pfad.name}#{a["data-vorlesen"]} einfach', pruefen=False)
                if weg3 and 'data-vorlese-ziel' in a:
                    for t in teile(c):
                        s.neu(t, f'Weg 3 {pfad.name} {a["data-vorlese-ziel"]}', pruefen=False)
                for name, wert in a.items():
                    if name.startswith('data-') and wert[:1] in '[{':
                        try:
                            daten = json.loads(wert)
                        except ValueError:
                            continue
                        s.daten(daten, f'Weg {"2" if name == "data-daten" else "1"} {pfad.name} [{name}]')


def inhalte(s):
    code = ("import { pathToFileURL } from 'node:url'; const m = await import(pathToFileURL(process.env.KS_INHALTE).href);"
            " process.stdout.write(JSON.stringify(m));")
    umgebung = dict(os.environ, KS_INHALTE=str(APP / 'spiele' / 'inhalte.js'), NODE_NO_WARNINGS='1')
    aus = subprocess.run(['node', '--input-type=module', '-e', code], capture_output=True, text=True, encoding='utf-8',
                         env=umgebung, check=True).stdout
    daten = json.loads(aus)
    s.daten(daten, 'Weg 2 spiele/inhalte.js')
    return daten


# ---------- Sätze mit Platzhalter (jede Fassung erzeugt platzhalter.py) ----------
# Nie vorgelesen (kein Vorlese-Knopf liest die Stelle): Kicker der Schätzfrage liegen außerhalb von r.sprechInhalt, „voll“ steht in
# der Arbeitszeile .dl-tun der Zähl-Tafel, deren Knopf nur .dl-tafel-lesen liest (spiele/dilemma.js tafelInhalt).
PLATZHALTER_STUMM = {
    '{zahl} Zahlen gemerkt': 'Kicker der Schätzfrage (schaetzfrage.js zahlMerken), außerhalb des vorgelesenen Bereichs',
    'Ihr habt {weg}': 'Kicker der Auflösung (schaetzfrage.js aufloesen), außerhalb des vorgelesenen Bereichs',
    '{n} Hände sind schon gezählt. Seid ihr mehr als {n}? Dann tippt noch einmal auf Plus.': 'Arbeitszeile .dl-tun der Zähl-Tafel',
    'Ihr habt schon {n} Hände gezählt. Seid ihr mehr? Dann tippt noch mal auf Plus.': 'Arbeitszeile .dl-tun der Zähl-Tafel',
}


VOR_REGEX = set('(,=:[!&|?{};+-*%<>~^')
NACH_WORT_REGEX = {'return', 'typeof', 'case', 'in', 'of', 'void'}


class Literale:
    """Zeichenketten im JS-Quelltext: '…', "…" und `…` ohne ${}; Kommentare, reguläre Ausdrücke und ${}-Teile werden übergangen."""

    def __init__(self, q):
        self.q, self.n, self.aus = q, len(q), []
        self.code(0, False)

    def zeichenkette(self, i, zeichen):
        q, teil, i = self.q, [], i + 1
        while i < self.n and q[i] != zeichen:
            if q[i] == '\\' and i + 1 < self.n:
                teil.append({'n': '\n', 't': '\t'}.get(q[i + 1], q[i + 1]))
                i += 2
                continue
            teil.append(q[i])
            i += 1
        return ''.join(teil), i + 1

    def vorlage(self, i):
        q, teil, dynamisch, i = self.q, [], False, i + 1
        while i < self.n and q[i] != '`':
            if q[i] == '\\' and i + 1 < self.n:
                teil.append(q[i + 1])
                i += 2
            elif q.startswith('${', i):
                dynamisch = True
                i = self.code(i + 2, True)
            else:
                teil.append(q[i])
                i += 1
        if not dynamisch:
            self.aus.append(''.join(teil))
        return i + 1

    def regex(self, i):
        q, klasse, i = self.q, False, i + 1
        while i < self.n and (q[i] != '/' or klasse) and q[i] != '\n':
            if q[i] == '\\':
                i += 1
            elif q[i] == '[':
                klasse = True
            elif q[i] == ']':
                klasse = False
            i += 1
        return i + 1

    def code(self, i, bis_klammer):
        q, tiefe, letztes = self.q, 0, '('
        while i < self.n:
            c = q[i]
            if q.startswith('//', i) or q.startswith('/*', i):
                ende = q.find('\n', i) if q[i + 1] == '/' else q.find('*/', i + 2) + 2
                i = self.n if ende < 2 else ende
                continue
            if c in '\'"':
                t, i = self.zeichenkette(i, c)
                self.aus.append(t)
                letztes = 'a'
            elif c == '`':
                i = self.vorlage(i)
                letztes = 'a'
            elif c == '/' and letztes in VOR_REGEX:
                i = self.regex(i)
                letztes = 'a'
            elif c.isalpha() or c in '_$':
                wort = re.match(r'[\w$]+', q[i:i + 40]).group(0)
                letztes = '(' if wort in NACH_WORT_REGEX else 'a'
                i += len(wort)
            else:
                if c == '{':
                    tiefe += 1
                elif c == '}':
                    if bis_klammer and tiefe == 0:
                        return i + 1
                    tiefe -= 1
                if not c.isspace():
                    letztes = 'a' if (c.isdigit() or c in ')]') else c
                i += 1
        return i


SATZ = re.compile(r'[A-ZÄÖÜ„0-9][\wÄÖÜäöüß„“‚‘’\'\s,.!?…:;–()/%-]*')


def code_saetze(s):
    """Feste Sätze im Code der Spiele, z. B. „Alle zusammen“, ERST_WAEHLEN (nur, was wie ein deutscher Satz oder Titel aussieht)."""
    for rel in WEG2_CODE:
        for t in Literale((APP / rel).read_text(encoding='utf-8')).aus:
            t = normal(t)
            if SATZ.fullmatch(t) and re.search(r'[A-Za-zÄÖÜäöüß]{3,}', t) and (' ' in t or re.search(r'[.!?…:]$', t)):
                s.neu(t, f'Weg 2 {rel} (Code)')


def weg3_liste(s):
    liste = APP / 'bildbeitrag' / 'ton' / 'liste.json'
    if liste.exists():
        for name, text in json.loads(liste.read_text(encoding='utf-8')).items():
            s.neu(text, f'Weg 3 liste.json {name}', pruefen=False)


def sammeln():
    s = Sammlung()
    seiten(s)
    import platzhalter  # noqa: E402  (nutzt Hilfen aus diesem Modul)
    platzhalter.platzhalter_fuellen(s, inhalte(s))
    code_saetze(s)
    weg3_liste(s)
    return s


if __name__ == '__main__':
    s = sammeln()
    zeichen = sum(len(t) for t in s.texte)
    print(f'{len(s.texte)} Texte, {zeichen} Zeichen; {len(s.platzhalter)} Sätze mit Platzhalter: {len(s.gefuellt)} ausgefüllt, '
          f'{len(PLATZHALTER_STUMM)} nie vorgelesen, {len(s.offen())} offen (Gerätestimme)')
    for t in s.offen():
        print('  offen:', t)
    nach = {}
    for t, q in s.texte.items():
        for quelle in q:
            nach.setdefault(quelle.split(' ')[0] + ' ' + quelle.split(' ')[1], set()).add(t)
    for k, v in sorted(nach.items()):
        print(f'  {k}: {len(v)} Texte')
