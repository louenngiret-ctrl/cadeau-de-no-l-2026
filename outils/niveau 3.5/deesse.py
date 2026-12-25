#!/usr/bin/env python3
"""NIVEAU 3.5 · fabrique la marionnette de la gardienne (v2, 25 déc. 2026) à partir des planches de Louenn.
Chaque pose est UNE feuille entière ; la tête en haute définition et les bouches sont des morceaux de ses propres visages
(aucun trait inventé) que « deesse.js » échange pendant qu'elle parle.
  python3 "outils/niveau 3.5/deesse.py" "<dossier des planches>"   → marionnettes/arwenou/feuilles/*.webp, feuilles.json, paquet feuilles.js"""
import sys, os, json, base64, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cv2
ICI = os.path.dirname(os.path.abspath(__file__)); DEP = os.path.abspath(ICI + '/../..'); D = sys.argv[1].rstrip('/') + '/'; OUT = DEP + '/marionnettes/arwenou/feuilles/'; os.makedirs(OUT, exist_ok=True)
VM, FL, CO = 'Vue modèle.png', 'position allongé, et flottante.png', 'Position allongé, assises, combat.png'; VI = 'visage expression et visage sans mèche yeux découvert.png'
F1, F4, FP, FD = ['Asset marionnete vue de %s.png' % k for k in ('face', '3-4', 'Côté', 'dos')]
_c = {}
def piece(f, b):
    if f not in _c: _c[f] = Image.open(D + f).convert('RGBA')
    return _c[f].crop(b)
def propre(im, seuil=26):
    """retire le liseré gris des détourages et saigne la couleur sous les bords (pas de halo en mipmap)"""
    a = np.array(im).astype(np.float32); al = a[..., 3] / 255; al = np.clip((al - seuil / 255) / (1 - 2 * seuil / 255), 0, 1); m = (al > 0.92).astype(np.float32); c = a[..., :3] * m[..., None]; r = c.copy(); w = m.copy()
    for k in (3, 7, 17, 41): b = cv2.GaussianBlur(c, (0, 0), k); q = cv2.GaussianBlur(m, (0, 0), k); t = (w < 0.5) & (q > 1e-3); r[t] = b[t] / q[t][:, None]; w[t] = 1
    ed = m < 0.5; a[..., :3][ed] = 0.35 * a[..., :3][ed] * (al[ed] > 0.3)[:, None] + r[ed] * np.where(al[ed] > 0.3, 0.65, 1)[:, None]; a[..., 3] = al * 255; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
# ------------------------------------------------------------------ les visages en haute définition
T = {k: piece(VI, b) for k, b in {'ouverte': (239, 342, 1345, 2348), 'entrouverte': (1346, 342, 2450, 2353), 'cri': (2452, 342, 3557, 2353), 'triste': (3560, 342, 4662, 2353), 'larmes': (4663, 342, 5774, 2349), 'nu': (180, 2319, 1433, 4251)}.items()}
# lèvre du haut (milieu) sur chaque visage : c'est le point fixe, la mâchoire descend autour de lui ; e = échelle du visage
LEV = {'entrouverte': (565, 697), 'ouverte': (568, 652), 'cri': (567, 692), 'triste': (562, 716), 'larmes': (568, 714), 'nu': (628, 676)}; ECH = {k: 1.0 for k in LEV}; ECH['nu'] = 1.08
def masque(w, h, L, g, haut, large, bas, fl):
    """bas du visage : de sous le nez jusque sous le menton, bords fondus ; coordonnées autour de la lèvre, en pixels de visage × g"""
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); P = [(-0.42, -haut), (0.42, -haut), (0.80, -0.35 * haut), (1.0, 0.18 * bas), (0.96, 0.55 * bas), (0.66, 0.90 * bas), (0.30, bas), (-0.30, bas), (-0.66, 0.90 * bas), (-0.96, 0.55 * bas), (-1.0, 0.18 * bas), (-0.80, -0.35 * haut)]
    d.polygon([(L[0] + (x * large) * g[0][0] + y * g[0][1], L[1] + (x * large) * g[1][0] + y * g[1][1]) for x, y in P], fill=255); return np.array(m.filter(ImageFilter.GaussianBlur(fl))).astype(np.float32) / 255
def bouche(dest, U, s, kx, phi, src, nez=False, sur=1.0, larg=None, haut=None, fondu=13):
    """pose le bas du visage « src » sur la feuille « dest » : U = lèvre du haut, s = échelle, kx = tassement (trois quarts), phi = inclinaison ; rend l'image entière et son masque"""
    e = s / ECH[src] ; co, si = math.cos(phi), math.sin(phi); A = np.array([[co * e * kx, -si * e], [si * e * kx, co * e]]); L = LEV[src]; M = np.array([[A[0, 0], A[0, 1], U[0] - A[0, 0] * L[0] - A[0, 1] * L[1]], [A[1, 0], A[1, 1], U[1] - A[1, 0] * L[0] - A[1, 1] * L[1]]])
    im = np.array(T[src]).astype(np.float32); W, H = dest.size; w = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA if e < 0.8 else cv2.INTER_CUBIC); d = np.array(dest).astype(np.float32)
    g = np.array([[co * s * kx, -si * s], [si * s * kx, co * s]]); bas = {'cri': 262, 'ouverte': 232, 'entrouverte': 192, 'nu': 176, 'triste': 176, 'larmes': 176}[src]; m = masque(W, H, U, g, haut or (96 if nez else 40), larg or (128 if nez else 104), bas, max(1.2, fondu * s)) * (w[..., 3] / 255) * (d[..., 3] / 255)
    # même teinte de peau : on compare la couronne du masque
    an = (m > 0.25) & (m < 0.75) & (d[..., :3].sum(-1) > 210) & (w[..., :3].sum(-1) > 210); gain = np.ones(3)
    if an.sum() > 30: gain = np.clip(np.median(d[an][:, :3], 0) / np.maximum(np.median(w[an][:, :3], 0), 1), 0.75, 1.3) * (0.93 if src == 'cri' else 1)
    r = d.copy(); r[..., :3] = d[..., :3] * (1 - m[..., None]) + np.clip(w[..., :3] * gain, 0, 255) * m[..., None]; return Image.fromarray(np.clip(r, 0, 255).astype(np.uint8), 'RGBA'), m
def machoire(dest, ch, Pm, ouv, gap):
    """profil : la mâchoire pivote sur sa charnière ch ; Pm = contour de la pièce, gap = coin des lèvres et leur bout"""
    W, H = dest.size; d = np.array(dest).astype(np.float32); m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(Pm, fill=255); m = np.array(m.filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32) / 255; R = cv2.getRotationMatrix2D(ch, -ouv, 1.0); p = d.copy(); p[..., 3] *= m; p[..., :3] *= p[..., 3:] / 255; q = cv2.warpAffine(p, R, (W, H), flags=cv2.INTER_CUBIC); q = np.clip(q, 0, 255)
    r = d.copy(); f = Image.new('L', (W, H), 0); a, b = gap; b2 = R @ np.array([b[0], b[1], 1]); ImageDraw.Draw(f).polygon([a, (b[0] - 5, b[1] - 1), (b2[0] - 7, b2[1] + 2)], fill=255); f = np.array(f.filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)[..., None] / 255; r[..., :3] = r[..., :3] * (1 - f) + np.array([46, 14, 16]) * f; qa = q[..., 3:] / 255; r[..., :3] = r[..., :3] * (1 - qa) + q[..., :3]; r[..., 3] = np.maximum(d[..., 3], q[..., 3]); return Image.fromarray(np.clip(r, 0, 255).astype(np.uint8), 'RGBA')
# ------------------------------------------------------------------ les feuilles
FE = {'debout face': (VM, (214, 175, 1259, 2328)), 'debout 34': (VM, (1272, 173, 2146, 2335)), 'debout profil': (VM, (2190, 176, 2876, 2320)), 'debout dos': (VM, (2928, 176, 3908, 2321)), 'flottante face': (FL, (3065, 1255, 4395, 2890)), 'flottante dos': (FL, (4602, 1252, 5909, 2885)), 'envol face': (FL, (53, 1485, 1403, 2746)), 'envol dos': (FL, (1574, 1492, 2875, 2733)), 'accoudee': (FL, (4, 192, 1407, 908)), 'endormie': (FL, (3033, 368, 4429, 885)), 'garde': (CO, (1687, 1323, 2726, 2336)), 'frappe': (CO, (3053, 1331, 4094, 2306)), 'chute': (CO, (1731, 207, 2754, 1110)), 'assise': (CO, (402, 1323, 1119, 2336))}
HD = {'tete couverte': T['entrouverte'], 'tete nue': T['nu'].crop((0, 0, 1253, 1730)), 'tete 34': piece(F4, (467, 363, 1223, 1626)), 'tete profil': piece(FP, (385, 224, 1183, 1633)), 'tete profil nue': piece(VI, (2006, 2437, 3127, 3900))}
BR = {'bras face G': (F1, (2198, 347, 2495, 1343)), 'bras face D': (F1, (2586, 345, 2896, 1347)), 'bras 34 G': (F4, (2301, 523, 2678, 1755)), 'bras 34 D': (F4, (2775, 528, 3103, 1746)), 'bras profil': (FP, (2318, 298, 2874, 1967)), 'bras dos G': (FD, (2231, 359, 2706, 1578)), 'bras dos D': (FD, (2642, 360, 2980, 1578))}
MARGE = 24
def marge(im): o = Image.new('RGBA', (im.width + 2 * MARGE, im.height + 2 * MARGE)); o.paste(im, (MARGE, MARGE)); return o
images, plan = {}, {'feuilles': {}, 'tetes': {}, 'bouches': {}, 'marge': MARGE}
def sauver(nom, im, q=88, ech=1.0):
    im = propre(im)
    if ech != 1: im = im.resize((round(im.width * ech), round(im.height * ech)), Image.LANCZOS)
    im.save(OUT + nom + '.webp', quality=q, method=6, alpha_quality=92); images[nom] = OUT + nom + '.webp'; return im.size
BASES = {}
for n, (f, b) in FE.items(): im = marge(piece(f, b)); BASES[n] = im; plan['feuilles'][n] = {'l': im.width, 'h': im.height}; sauver(n, im)
for n, im in HD.items(): BASES[n] = im; plan['tetes'][n] = {'l': im.width, 'h': im.height}
# les bouches : (lèvre, échelle, tassement, inclinaison) par feuille ou par tête
R = math.radians; g = MARGE
VIS = {'tete couverte': ((565, 697), 1.0, 1.0, 0, ['nu', 'entrouverte', 'ouverte', 'cri', 'triste', 'larmes']), 'tete nue': ((628, 676), 1.08, 1.0, 0, [None, 'entrouverte', 'ouverte', 'cri', 'triste']), 'tete 34': ((437, 421), 0.64, 0.74, R(-1), [None, 'entrouverte', 'ouverte', 'cri', 'triste', 'larmes']),
  'garde': ((482 + g, 163 + g), 0.262, 0.95, R(0), [None, 'entrouverte', 'ouverte', 'cri']), 'frappe': ((673 + g, 165 + g), 0.235, 0.66, R(11), [None, 'entrouverte', 'ouverte', 'cri']), 'envol face': ((1099 + g, 200 + g), 0.31, 0.92, R(3), [None, 'entrouverte', 'ouverte', 'cri']), 'chute': ((149 + g, 102 + g), 0.25, 1.0, R(-23), [None, 'entrouverte', 'ouverte', 'cri']), 'accoudee': ((1168 + g, 219 + g), 0.40, 0.95, R(27), [None, 'entrouverte', 'ouverte'])}
CEL = {}
for n, (U, s, kx, phi, L) in VIS.items():
    base = BASES[n]; e2 = 1.0 if n.startswith('tete') else 1.6; r = 300 * s; box = (int(U[0] - 0.62 * r), int(U[1] - 0.52 * r), int(U[0] + 0.62 * r), int(U[1] + 0.98 * r)); C = []
    for k in L:
        if k is None: im, m = base, np.zeros((base.height, base.width), np.float32)
        else: im, m = bouche(base, U, s, kx, phi, k, nez=k in ('cri', 'triste', 'larmes') and n != 'tete nue', **({'larg': 82, 'haut': 22, 'fondu': 8} if n == 'tete nue' else {}))
        c = np.array(im.convert('RGB').crop(box)); ma = Image.fromarray((np.clip(m * 1.15, 0, 1) * 255).astype(np.uint8)).crop(box); c = Image.fromarray(np.dstack([c, np.array(ma)]), 'RGBA')
        if e2 != 1: c = c.resize((round(c.width * e2), round(c.height * e2)), Image.LANCZOS)
        C.append(c)
    CEL[n] = (box, L, C)
def polyt(P): return [tuple(p) for p in P]
for n, ch, Pm, gap in [('tete profil', (462, 468), [(470, 478), (512, 500), (548, 499), (582, 497), (590, 520), (575, 600), (520, 612), (455, 580), (440, 520)], ((536, 500), (573, 498))), ('tete profil nue', (640, 640), [(650, 655), (700, 684), (750, 686), (812, 683), (824, 716), (800, 826), (720, 842), (630, 800), (610, 710)], ((752, 686), (810, 684)))]:
    base = BASES[n]; box = (gap[0][0] - 170, gap[0][1] - 90, gap[0][0] + 130, gap[0][1] + 190) if n == 'tete profil' else (gap[0][0] - 230, gap[0][1] - 110, gap[0][0] + 150, gap[0][1] + 230); C = []
    for o in (0, 6, 12):
        im = base if not o else machoire(base, ch, Pm, o, gap); C.append(im.crop(box))
    CEL[n] = (box, [None, 'entrouverte', 'ouverte'], C); plan.setdefault('opaque', []).append(n)
# rangement des bouches dans une seule image
X = Y = 6; hl = 0; W = 2048; Q = []
for n in sorted(CEL, key=lambda k: -CEL[k][2][0].height):
    box, L, C = CEL[n]
    for i, c in enumerate(C):
        if X + c.width + 6 > W: X = 6; Y += hl + 6; hl = 0
        Q.append((n, i, c, X, Y)); X += c.width + 6; hl = max(hl, c.height)
Hh = (Y + hl + 6 + 63) // 64 * 64; at = Image.new('RGBA', (W, Hh))
for n, i, c, x, y in Q: at.paste(c, (x, y))
at.save(OUT + 'bouches.webp', quality=92, method=6, alpha_quality=95, exact=True); images['bouches'] = OUT + 'bouches.webp'
for n, (box, L, C) in CEL.items(): im = BASES[n]; plan['bouches'][n] = {'rect': [box[0] / im.width, box[1] / im.height, (box[2] - box[0]) / im.width, (box[3] - box[1]) / im.height], 'cases': {('ferme' if k is None or (k == 'nu' and n == 'tete couverte') else k): [x / W, y / Hh, c.width / W, c.height / Hh] for (m, i, c, x, y) in Q if m == n for k in [L[i]]}}
for n, im in HD.items(): sauver(n, im, 90)
for n, (f, b) in BR.items():
    im = piece(f, b)
    if n == 'bras dos G': im = im.crop((0, 0, 330, im.height)); a = np.array(im); gris = (np.abs(a[..., 0].astype(int) - a[..., 2]) < 26) & (a[..., :3].sum(-1) > 330) & (np.arange(a.shape[0])[:, None] < 760); a[..., 3][gris] = 0; im = Image.fromarray(a)
    if n == 'bras dos D': a = np.array(im); gris = (np.abs(a[..., 0].astype(int) - a[..., 2]) < 26) & (a[..., :3].sum(-1) > 330) & (np.arange(a.shape[0])[:, None] < 760); a[..., 3][gris] = 0; im = Image.fromarray(a)
    im = marge(im); BASES[n] = im; plan['feuilles'][n] = {'l': im.width, 'h': im.height}; sauver(n, im)
json.dump(plan, open(OUT + 'feuilles.json', 'w'), ensure_ascii=False, indent=1)
if __name__ == '__main__':
    js = 'window.FEUILLES_DEESSE = ' + json.dumps({'plan': plan, 'images': {k: 'data:image/webp;base64,' + base64.b64encode(open(v, 'rb').read()).decode() for k, v in images.items()}}, ensure_ascii=False) + ';\n'; open(DEP + '/marionnettes/arwenou/paquet feuilles.js', 'w').write(js); print(len(js) // 1024, 'Ko', at.size, {k: os.path.getsize(v) // 1024 for k, v in images.items()})
