# Makes the font files that the PDF writer needs out of the web fonts: python3 tools/fonts.py (needs fonttools and brotli)
import json, os
from fontTools.ttLib import TTFont
root = os.path.join(os.path.dirname(__file__), '..', 'app', 'fonts')
if not os.path.isdir(root): root = os.path.join(os.path.dirname(__file__), '..', '..', 'app', 'fonts')
for r in json.load(open(root + '/web/fonts.json')):
    for w, s in r['f']:
        n = f"{r['id']}-{s}-{w}-normal"
        f = TTFont(f'{root}/web/{n}.woff2'); f.flavor = None; f.save(f'{root}/pdf/{n}.ttf')
# Figtree is one variable file; the PDF needs a plain and a bold one
from fontTools.varLib import instancer
for s in ('latin', 'latin-ext'):
    for w in (400, 700):
        f = instancer.instantiateVariableFont(TTFont(f'{root}/figtree-{s}-wght-normal.woff2'), {'wght': w}); f.flavor = None; f.save(f'{root}/pdf/figtree-{s}-{w}-normal.ttf')
