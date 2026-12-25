# Dessine à l'encre le plan de la bibliothèque (table des cartes, archives) et la reliure du comte Nu.
# Usage : python3 "outils/niveau 3.5/plans.py"
import cairocffi as cairo, numpy as np, math, random, os
from PIL import Image, ImageFilter
K = "assets/L'arbre et la bibliothèque/"; random.seed(7); np.random.seed(7)
SA = {'GS': (-10.4, -11.1, 10.4, 8.3), 'HA': (-8.3, 8.9, 8.3, 17.2), 'RO': (-26, -6.9, -11, 8.3), 'AR': (-26, -18.3, -11, -7.3), 'CA': (11, -4.9, 26, 8.3), 'BU': (11, -18.3, 26, -5.3)}
NOM = {'GS': 'Grande salle', 'HA': 'Accueil', 'RO': 'Rayonnage ouest', 'AR': 'Archives secrètes', 'CA': 'Cartographie', 'BU': 'Bureau du conservateur'}
ENCRE = (0.17, 0.10, 0.06)
def surf(w, h): s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); return s, cairo.Context(s)
def image(s): a = np.frombuffer(s.get_data(), np.uint8).reshape(s.get_height(), s.get_width(), 4).copy(); return Image.fromarray(a[..., [2, 1, 0, 3]], 'RGBA')
def trait(c, x0, y0, x1, y1, e, k=1.0):      # un trait de plume : deux passages qui tremblent
    n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 26))
    for p in range(2):
        c.set_line_width(e * random.uniform(0.7, 1.05)); c.move_to(x0 + random.gauss(0, 1.2), y0 + random.gauss(0, 1.2))
        for i in range(1, n + 1): t = i / n; c.line_to(x0 + (x1 - x0) * t + random.gauss(0, 0.9 * k), y0 + (y1 - y0) * t + random.gauss(0, 0.9 * k))
        c.stroke()
import freetype
def police(c, t, x, y, taille, ang=0):
    f = freetype.Face('assets/Interface parchemin/police parchemin.ttf'); f.set_char_size(64 * 64); k = taille / 64; l = 0; G = []
    for ch in t:
        f.load_char(ch, freetype.FT_LOAD_NO_BITMAP | freetype.FT_LOAD_NO_HINTING); o = f.glyph.outline; G.append((l, list(o.points), list(o.tags), list(o.contours))); l += f.glyph.advance.x / 64
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, -k); c.translate(-l / 2, 0)
    for x0, P, Tg, C in G:
        d = 0
        for fin in C:
            pts = P[d:fin + 1]; tg = [t & 1 for t in Tg[d:fin + 1]]; cub = [(t & 3) == 2 for t in Tg[d:fin + 1]]; d = fin + 1; n = len(pts); s = next((i for i in range(n) if tg[i]), 0); pts = pts[s:] + pts[:s]; tg = tg[s:] + tg[:s]; cub = cub[s:] + cub[:s]; pts.append(pts[0]); tg.append(1); cub.append(False); q = [(x0 + a / 64, b / 64) for a, b in pts]; c.move_to(*q[0]); cur = q[0]; i = 1
            while i < len(q):
                if tg[i]: c.line_to(*q[i]); cur = q[i]; i += 1
                elif cub[i]: c.curve_to(*q[i], *q[i + 1], *q[i + 2]); cur = q[i + 2]; i += 3
                else:
                    e = q[i + 1] if tg[i + 1] else ((q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); a = q[i]; c.curve_to(cur[0] + 2 / 3 * (a[0] - cur[0]), cur[1] + 2 / 3 * (a[1] - cur[1]), e[0] + 2 / 3 * (a[0] - e[0]), e[1] + 2 / 3 * (a[1] - e[1]), *e); cur = e; i += 2 if tg[i + 1] else 1
    c.fill(); c.restore()
def salle(c, r, X, Z, e, portes=()):
    x0, z0, x1, z1 = r
    for (a, b, d, f) in ((x0, z0, x1, z0), (x1, z0, x1, z1), (x1, z1, x0, z1), (x0, z1, x0, z0)): trait(c, X(a), Z(b), X(d), Z(f), e)
def hachures(c, r, X, Z, pas, e):
    x0, z0, x1, z1 = X(r[0]), Z(r[1]), X(r[2]), Z(r[3]); c.save(); c.rectangle(x0, z0, x1 - x0, z1 - z0); c.clip()
    x = x0 - (z1 - z0)
    while x < x1: trait(c, x, z1, x + (z1 - z0), z0, e); x += pas
    c.restore()
def hibou(c, x, y, t):
    c.save(); c.translate(x, y); c.scale(t, t); c.set_line_width(0.06)
    c.move_to(-0.34, -0.42); c.curve_to(-0.5, 0.1, -0.4, 0.5, 0, 0.56); c.curve_to(0.4, 0.5, 0.5, 0.1, 0.34, -0.42); c.line_to(0.16, -0.32); c.curve_to(0.06, -0.36, -0.06, -0.36, -0.16, -0.32); c.close_path(); c.stroke()
    for s in (-1, 1): c.arc(s * 0.15, -0.14, 0.12, 0, 7); c.stroke(); c.arc(s * 0.15, -0.14, 0.045, 0, 7); c.fill()
    c.move_to(-0.05, -0.02); c.line_to(0.05, -0.02); c.line_to(0, 0.09); c.close_path(); c.fill(); c.restore()
def grille(c, W, H, k):
    c.set_source_rgba(*ENCRE, 0.10)
    for i in range(1, 12): trait(c, W * i / 12, 30, W * i / 12, H - 30, 1.2)
    for i in range(1, 8): trait(c, 30, H * i / 8, W - 30, H * i / 8, 1.2)
def plan(W, H, ech, cx, cz, fond, sortie, seul=None):
    s, c = surf(W, H); X = lambda x: W / 2 + (x - cx) * ech; Z = lambda z: H / 2 + (z - cz) * ech; c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND); grille(c, W, H, ech); c.set_source_rgba(*ENCRE, 0.88)
    for n, r in SA.items():
        if seul and n not in seul: continue
        salle(c, r, X, Z, ech * 0.16)
        # rayonnages : petites hachures le long des murs
        c.save(); c.set_source_rgba(*ENCRE, 0.5); x0, z0, x1, z1 = r
        for a in np.arange(x0 + 0.5, x1 - 0.3, 0.42):
            for z in (z0, z1):
                if abs(a - (x0 + x1) / 2) > 1.9: trait(c, X(a), Z(z + (0.12 if z == z0 else -0.12)), X(a), Z(z + (0.62 if z == z0 else -0.62)), ech * 0.05)
        c.restore(); police(c, NOM[n], X((x0 + x1) / 2), Z((z0 + z1) / 2 + (-2.6 if n == 'GS' else 0.2)), ech * (0.98 if n == 'BU' else 1.25 if not seul else 0.95))
    if not seul:
        c.arc(X(0), Z(0), ech * 1.0, 0, 7); c.set_line_width(ech * 0.09); c.stroke()
        for a in range(8): trait(c, X(0), Z(0), X(math.cos(a * math.pi / 4) * (2.1 if a % 2 == 0 else 1.4)), Z(math.sin(a * math.pi / 4) * (2.1 if a % 2 == 0 else 1.4)), ech * 0.07)
        # rose des vents
        x, y = W * 0.075, H * 0.86
        for a in range(8): l = 70 if a % 2 == 0 else 38; trait(c, x, y, x + math.cos(a * math.pi / 4) * l, y + math.sin(a * math.pi / 4) * l, 4)
        police(c, 'N', x, y - 82, 44)
    # couloir condamné, derrière le rayonnage de l'aile ouest
    if seul:
        c.set_source_rgba(0.50, 0.10, 0.07, 0.95); r = (-34.2, -3.6, -26.6, 4); hachures(c, r, X, Z, ech * 0.55, ech * 0.05); salle(c, r, X, Z, ech * 0.17); hibou(c, X(-31.4), Z(0.2), ech * 3.4)
        for a in np.arange(-24.6, -18.6, 0.9): trait(c, X(a), Z(0.2), X(a + 0.5), Z(0.2), ech * 0.10)
        trait(c, X(-25.6), Z(0.2), X(-24.7), Z(-0.6), ech * 0.10); trait(c, X(-25.6), Z(0.2), X(-24.7), Z(1.0), ech * 0.10)
    E = image(s).filter(ImageFilter.GaussianBlur(0.6)); a = np.asarray(E.split()[3], np.float32); bruit = np.asarray(Image.fromarray(np.random.randint(150, 256, (H // 5 + 1, W // 5 + 1), np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255; E.putalpha(Image.fromarray((a * bruit).astype(np.uint8)))
    if fond: P = fond.convert('RGB').resize((W, H), Image.LANCZOS).convert('RGBA'); P.alpha_composite(E); P.convert('RGB').save(sortie, quality=86, method=6)
    else: E.save(sortie, quality=88, method=6)
    print(sortie, os.path.getsize(sortie) // 1024, 'Ko')
f = Image.open(K + 'papier large.webp').convert('RGBA'); w, h = f.size; f = f.crop((int(w * 0.12), int(h * 0.14), int(w * 0.88), int(h * 0.86))); b = Image.new('RGBA', f.size, (196, 164, 116, 255)); b.alpha_composite(f)
plan(1400, 960, 24.5, 0, -0.5, b, K + 'carte table.webp')
# reliure du comte Nu : cuir fauve, filets et fleurons dorés
W, H = 760, 1030; cu = Image.open(K + 'cuir.webp').convert('RGB').resize((900, 900)); T = Image.new('RGB', (W, H)); [T.paste(cu, (x, y)) for x in (0, 900) for y in (0, 900)]; a = np.asarray(T, np.float32) / 255; g = a.mean(2, keepdims=True); g = g / g.mean(); col = np.array([0.36, 0.115, 0.075], np.float32); a = np.clip(col * (0.45 + 0.55 * g) * 1.15, 0, 1); yy, xx = np.mgrid[0:H, 0:W]; v = np.minimum(np.minimum(xx, W - xx), np.minimum(yy, H - yy)) / 90; a *= np.clip(0.55 + 0.45 * v, 0, 1)[..., None]; T = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
s, c = surf(W, H); c.set_source_rgba(0.90, 0.68, 0.30, 0.95); c.set_line_width(7); c.rectangle(46, 46, W - 92, H - 92); c.stroke(); c.set_line_width(2.5); c.rectangle(62, 62, W - 124, H - 124); c.stroke(); c.rectangle(110, 150, W - 220, H - 300); c.stroke()
for x, y, sx, sy in ((62, 62, 1, 1), (W - 62, 62, -1, 1), (62, H - 62, 1, -1), (W - 62, H - 62, -1, -1)):
    c.save(); c.translate(x, y); c.scale(sx, sy); c.set_line_width(5)
    for k in (1, 0.66): c.move_to(0, 128 * k); c.curve_to(20 * k, 70 * k, 70 * k, 20 * k, 128 * k, 0); c.stroke()
    c.arc(34, 34, 11, 0, 7); c.fill(); c.move_to(18, 98); c.curve_to(60, 96, 96, 60, 98, 18); c.stroke(); c.restore()
c.translate(W / 2, H * 0.80); c.set_line_width(5)
for i in range(8): c.save(); c.rotate(i * math.pi / 4); c.move_to(0, 16); c.curve_to(16, 40, 10, 58, 0, 74); c.curve_to(-10, 58, -16, 40, 0, 16); c.stroke(); c.restore()
c.arc(0, 0, 11, 0, 7); c.fill(); c.identity_matrix(); police(c, 'CODEX', W / 2, 128, 62)
O = image(s); T.alpha_composite(O); T.convert('RGB').save(K + 'reliure du comte.webp', quality=86, method=6)
q = Image.new('RGB', (1900, 700), (120, 100, 80)); q.paste(Image.open(K + 'carte table.webp').resize((960, 660)), (10, 10)); p = Image.open(K + 'plan ouest.webp').resize((560, 560)); q.paste(p, (980, 10), p); q.paste(Image.open(K + 'reliure du comte.webp').resize((330, 447)), (1550, 10)); q.save('/tmp/plans.jpg')
