# Complète la police de Louenn (Andiamo a bruciargli la casa, OFL) : accents français, ! ? … ’ – «»
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.boundsPen import BoundsPen
import sys
f = TTFont('/mnt/user-data/uploads/1aff1087-Police_ecriture_N_1.otf')
gs = f.getGlyphSet(); cm = f.getBestCmap(); hm = f['hmtx']; glyf = f['glyf']
G = lambda ch: cm[ord(ch)]
def bornes(g): bp = BoundsPen(gs); gs[g].draw(bp); return bp.bounds
def nouveau(nom, morceaux, avance):
    """morceaux : liste de (glyphe, (a,b,c,d,e,f)) dessinés (décomposés) dans le nouveau glyphe"""
    pen = TTGlyphPen(None)
    for g, t in morceaux:
        miroir = t[0] * t[3] - t[1] * t[2] < 0
        p = TransformPen(ReverseContourPen(pen) if miroir else pen, t) if False else None
        tp = TransformPen(pen, t)
        gs[g].draw(ReverseContourPen(tp) if miroir else tp)
    gl = pen.glyph(); glyf[nom] = gl
    if nom not in f.getGlyphOrder(): f.setGlyphOrder(f.getGlyphOrder() + [nom])
    gl.recalcBounds(glyf); hm[nom] = (int(avance), int(getattr(gl, 'xMin', 0) or 0))
    return nom
def mapper(cp, nom):
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[cp] = nom
gs = f.getGlyphSet()
# --- accents (dessinés à partir de l'apostrophe, du point et de la virgule de la police)
ap, pt, vg = G("'"), G('.'), G(',')
ax0, ay0, ax1, ay1 = bornes(ap)       # apostrophe : coin incliné
px0, py0, px1, py1 = bornes(pt)
def accent(nom, kind):
    s = 0.7
    if kind == 'aigu':      M = [(ap, (s, 0, 0, s, -ax0 * s, 520 - ay0 * s))]
    elif kind == 'grave':   M = [(ap, (-s, 0, 0, s, ax1 * s, 520 - ay0 * s))]
    elif kind == 'circ':    k = 0.5; M = [(ap, (k, 0, 0, k, -ax0 * k, 520 - ay0 * k)), (ap, (-k, 0, 0, k, ax1 * k + (ax1 - ax0) * k * 0.85, 520 - ay0 * k))]
    elif kind == 'trema':   k = 0.75; M = [(pt, (k, 0, 0, k, -px0 * k, 545 - py0 * k)), (pt, (k, 0, 0, k, -px0 * k + 135, 545 - py0 * k))]
    elif kind == 'cedille': k = 0.8; M = [(vg, (k, 0, 0, k, 0, -30))]
    return nouveau(nom, M, 0)
ACC = {k: accent('acc_' + k, k) for k in ['aigu', 'grave', 'circ', 'trema', 'cedille']}
gs = f.getGlyphSet()
def compose(cp, base, acc, haut=0):
    b = G(base); bx0, by0, bx1, by1 = bornes(b); a = ACC[acc]; x0, y0, x1, y1 = bornes(a)
    dx = (bx0 + bx1) / 2 - (x0 + x1) / 2 + {'aigu': 22, 'grave': -12}.get(acc, 0); dy = 0
    if acc != 'cedille':
        dy = max(0, by1 + 45 - y0) if haut or by1 > 520 else 0
        if base in 'iı': dy = 0
    else: dx = (bx0 + bx1) / 2 - (x0 + x1) / 2
    nom = 'uni%04X' % cp
    morceaux = [(b, (1, 0, 0, 1, 0, 0)), (a, (1, 0, 0, 1, dx, dy))]
    if base == 'i': morceaux[0] = (G('ı'), (1, 0, 0, 1, 0, 0))
    nouveau(nom, morceaux, hm[b][0]); mapper(cp, nom)
for ch, base, acc in [('é','e','aigu'),('è','e','grave'),('ê','e','circ'),('ë','e','trema'),('à','a','grave'),('â','a','circ'),('ä','a','trema'),
    ('ù','u','grave'),('û','u','circ'),('ü','u','trema'),('ô','o','circ'),('ö','o','trema'),('î','i','circ'),('ï','i','trema'),('ç','c','cedille'),
    ('É','E','aigu'),('È','E','grave'),('Ê','E','circ'),('À','A','grave'),('Â','A','circ'),('Ç','C','cedille'),('Ô','O','circ'),('Î','I','circ'),('Ù','U','grave'),('Û','U','circ')]:
    compose(ord(ch), base, acc)
gs = f.getGlyphSet()
# --- ! et ? : tracés à la plume large (même contraste que la police)
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
import math
def plume(chemins, nib=82, epaisseur=12, angle=28):
    a = math.radians(angle); ux, uy = math.cos(a) * nib / 2, math.sin(a) * nib / 2; vx, vy = -math.sin(a) * epaisseur / 2, math.cos(a) * epaisseur / 2
    def nibp(x, y): return [(x - ux - vx, y - uy - vy), (x + ux - vx, y + uy - vy), (x + ux + vx, y + uy + vy), (x - ux + vx, y - uy + vy)]
    morceaux = []
    for ch in chemins:
        pts = []
        for i in range(len(ch) - 1):
            (x0, y0), (x1, y1) = ch[i], ch[i + 1]; n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 6))
            pts += [(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n) for t in range(n)]
        pts.append(ch[-1])
        for p, q in zip(pts, pts[1:]): morceaux.append(Polygon(nibp(*p) + nibp(*q)).convex_hull)
    return unary_union(morceaux).simplify(1.5)
def bez(p0, p1, p2, p3, n=24):
    return [tuple((1-t)**3*p0[i] + 3*(1-t)**2*t*p1[i] + 3*(1-t)*t*t*p2[i] + t**3*p3[i] for i in (0, 1)) for t in [k / n for k in range(n + 1)]]
def depuis_forme(nom, forme, morceaux, avance):
    pen = TTGlyphPen(None)
    polys = [forme] if forme.geom_type == 'Polygon' else list(forme.geoms)
    for po in polys:
        po = orient(po, -1)
        for anneau in [po.exterior] + list(po.interiors):
            c = list(anneau.coords)[:-1]; pen.moveTo(tuple(map(round, c[0])))
            for p in c[1:]: pen.lineTo(tuple(map(round, p)))
            pen.closePath()
    for g, t in morceaux:
        gs[g].draw(TransformPen(pen, t))
    gl = pen.glyph(); glyf[nom] = gl
    if nom not in f.getGlyphOrder(): f.setGlyphOrder(f.getGlyphOrder() + [nom])
    gl.recalcBounds(glyf); hm[nom] = (int(avance), int(gl.xMin)); return nom
cxp = (px0 + px1) / 2
ex = plume([[(92, 668), (96, 420), (100, 205)]], nib=74)
excl = depuis_forme('exclam', ex, [(pt, (1, 0, 0, 1, 98 - cxp, 0))], 200); mapper(0x21, excl)
qf = plume([bez((48, 560), (60, 700), (300, 720), (300, 580)) + bez((300, 580), (300, 470), (175, 470), (172, 380))[1:] + [(170, 205)]], nib=74)
qu = depuis_forme('question', qf, [(pt, (1, 0, 0, 1, 170 - cxp, 0))], 380); mapper(0x3F, qu)
# --- 1 : un fût avec un drapeau, pour qu'il ne ressemble plus à un l
un = G('1'); a1 = hm[un][0]
u1 = plume([[(a1 * 0.18, 520), (a1 * 0.58, 676)], [(a1 * 0.58, 676), (a1 * 0.56, 330), (a1 * 0.55, 20)]], nib=78)
depuis_forme(un, u1, [], a1)
gs = f.getGlyphSet()
# --- ’ … – — « »
mapper(0x2019, ap); mapper(0x2018, ap)
nouveau('ellipsis', [(pt, (1, 0, 0, 1, 0, 0)), (pt, (1, 0, 0, 1, 150, 0)), (pt, (1, 0, 0, 1, 300, 0))], hm[pt][0] + 300); mapper(0x2026, 'ellipsis')
hy = G('-'); mapper(0x2013, hy); mapper(0x2014, hy)
mapper(0xA0, G(' ')); mapper(0x202F, G(' '))
for nom in f['name'].names:
    if nom.nameID in (1, 4, 16): pass
f.save(sys.argv[1])
print('ok', len(f.getGlyphOrder()))
