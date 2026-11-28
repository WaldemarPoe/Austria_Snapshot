"""Baut die Auslieferungsfassung: index.html mit Prüfsumme (SRI) und Fingerabdruck für CSS und JS.

  python3 pipeline/bauen.py               stempelt site/ an Ort und Stelle neu (nach Änderungen an app.js oder style.css)
  python3 pipeline/bauen.py QUELLE [ZIEL]  übernimmt die Dateien aus QUELLE (etwa nach neuen Daten) und stempelt sie in ZIEL (Vorgabe site/)
"""
import hashlib, base64, re, shutil, os, sys
SITE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site'))
SRC = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else SITE
OUT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else SITE
os.makedirs(OUT, exist_ok=True)

def uebernehmen(f):
    if SRC != OUT:
        shutil.copy(os.path.join(SRC, f), os.path.join(OUT, f))

html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
for f in ('style.css', 'data.js', 'app.js'):
    b = open(os.path.join(SRC, f), 'rb').read()
    uebernehmen(f)
    v = hashlib.sha256(b).hexdigest()[:10]
    sri = 'sha384-' + base64.b64encode(hashlib.sha384(b).digest()).decode()
    if f.endswith('.css'):
        html, n = re.subn(r'<link rel="stylesheet" href="style\.css[^"]*"[^>]*>', f'<link rel="stylesheet" href="style.css?v={v}" integrity="{sri}">', html)
    else:
        html, n = re.subn(r'<script src="%s[^"]*"[^>]*></script>' % re.escape(f), f'<script src="{f}?v={v}" integrity="{sri}"></script>', html)
    if n != 1:
        sys.exit(f'ABBRUCH: {f} ist in index.html {n}-mal eingebunden statt einmal. index.html bleibt unverändert.')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
for f in ('favicon.svg', 'robots.txt'):
    uebernehmen(f)
print(re.findall(r'(?:href|src)="[^"]+\?v=[^"]+"', html))
