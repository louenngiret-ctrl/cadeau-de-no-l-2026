# Complète encore la police de Louenn (15 déc.) : œ Œ « » / ( ) ; même plume large que « ! » et « ? ». Réécrit aussi commun/police parchemin.js
import sys, math, base64
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
P, JS = 'assets/Interface parchemin/police parchemin.ttf', 'commun/police parchemin.js'
f = TTFont(P); cm = f.getBestCmap(); hm = f['hmtx']; glyf = f['glyf']; gs = f.getGlyphSet()
def bornes(g): b = BoundsPen(gs); gs[g].draw(b); return b.bounds
def poser(nom, pen, avance, cp):
    gl = pen.glyph(); glyf[nom] = gl
    if nom not in f.getGlyphOrder(): f.setGlyphOrder(f.getGlyphOrder() + [nom])
    gl.recalcBounds(glyf); hm[nom] = (int(avance), int(gl.xMin))
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[cp] = nom
for cp, a, b in [(0x153, 'o', 'e'), (0x152, 'O', 'E')]:
    ga, gb = cm[ord(a)], cm[ord(b)]; A, B = bornes(ga), bornes(gb); dx = A[2] - B[0] - (A[2] - A[0]) * 0.17
    pen = TTGlyphPen(None); gs[ga].draw(pen); gs[gb].draw(TransformPen(pen, (1, 0, 0, 1, dx, 0))); poser('uni%04X' % cp, pen, dx + hm[gb][0], cp)
def plume(chemins, nib=62, ep=12, angle=28):
    a = math.radians(angle); ux, uy = math.cos(a) * nib / 2, math.sin(a) * nib / 2; vx, vy = -math.sin(a) * ep / 2, math.cos(a) * ep / 2
    n = lambda x, y: [(x - ux - vx, y - uy - vy), (x + ux - vx, y + uy - vy), (x + ux + vx, y + uy + vy), (x - ux + vx, y - uy + vy)]
    return unary_union([Polygon(n(*p) + n(*q)).convex_hull for c in chemins for p, q in zip(c, c[1:])]).simplify(1.5)
def arc(x0, x1, y0, y1, n=16): return [(x0 + (x1 - x0) * math.sin(math.pi * k / n), y0 + (y1 - y0) * k / n) for k in range(n + 1)]
def forme(nom, g, avance, cp):
    pen = TTGlyphPen(None)
    for po in ([g] if g.geom_type == 'Polygon' else g.geoms):
        po = orient(po, -1)
        for an in [po.exterior, *po.interiors]:
            c = list(an.coords)[:-1]; pen.moveTo(tuple(map(round, c[0]))); [pen.lineTo(tuple(map(round, p))) for p in c[1:]]; pen.closePath()
    poser(nom, pen, avance, cp)
ch = lambda x, s: [(x + 95 * s, 385), (x, 240), (x + 95 * s, 95)]
forme('guillemotleft', plume([ch(50, 1), ch(180, 1)]), 340, 0xAB); forme('guillemotright', plume([ch(160, -1), ch(290, -1)]), 340, 0xBB)
forme('slash', plume([[(40, -60), (260, 700)]]), 300, 0x2F)
forme('parenleft', plume([arc(190, 60, -90, 720)]), 240, 0x28); forme('parenright', plume([arc(50, 180, -90, 720)]), 240, 0x29)
f.save(P)
s = open(JS).read(); i = s.index("window.POLICE_PARCHEMIN")
open(JS, 'w').write(s[:i] + "window.POLICE_PARCHEMIN = 'data:font/ttf;base64," + base64.b64encode(open(P, 'rb').read()).decode() + "';\n")
