"""Outline the portfolio's two faces for the build. Needs: pip install fonttools brotli

Sedgwick Ave Display and Kalam are SIL OFL 1.1 (assets/licenses/), so both the fonts and their outlines are committed.
Run again only if the fonts or the character set change.
"""
import json
from pathlib import Path
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
FACES = {'display': 'SedgwickAveDisplay-Latin.woff2', 'letter': 'Kalam-Regular-Latin.woff2', 'bold': 'Kalam-Bold-Latin.woff2'}
CHARS = [chr(c) for c in range(32, 127)] + list('’“”·–—')


def outline(file):
    """Per character: [advance, path] on a 1000 unit em, y down, plus the cap height."""
    font = TTFont(HERE / 'fonts' / file)
    scale = 1000 / font['head'].unitsPerEm
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
    table = {}
    for char in CHARS:
        name = cmap.get(ord(char))
        if name is None:
            continue
        pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, 0, 0)))
        table[char] = [round(glyphs[name].width * scale), pen.getCommands()]
    bounds = BoundsPen(glyphs)
    glyphs[cmap[ord('H')]].draw(bounds)
    return {'cap': round(bounds.bounds[3] * scale), 'glyphs': table}


faces = {key: outline(file) for key, file in FACES.items()}
(HERE / 'lib/font-outlines.json').write_text(json.dumps(faces, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8')
for key, face in faces.items():
    missing = ''.join(c for c in CHARS if c not in face['glyphs'])
    print(f"{key}: {len(face['glyphs'])} glyphs" + (f', missing {missing!r}' if missing else ''))
