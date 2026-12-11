# Marionnettes du niveau 3.2 (golem, loup, sanglier) au format marionnette v2, à partir des planches de Louenn (11 déc.)
# Unités du rig = pixels de la planche ; images stockées réduites (échelle S). Usage : animaux.py <dossier des éléments> <dossier marionnettes>
import sys, os, json, base64, io, cv2, numpy as np
from PIL import Image
EL, OUT = sys.argv[1], sys.argv[2]
def charge(n): return cv2.imread(os.path.join(EL, n + '.png'), cv2.IMREAD_UNCHANGED)
def assombrir(im, k):
    o = im.copy(); o[:, :, :3] = (o[:, :, :3].astype(np.float32) * k).astype(np.uint8); return o
def nettoyer(im, mini=0.02):   # enlève les miettes détachées
    a = (im[:, :, 3] > 20).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(a, 8)
    if n <= 2: return im
    k = 1 + int(np.argmax(st[1:, 4])); garde = np.isin(lab, [i for i in range(1, n) if i == k or st[i, 4] > mini * st[k, 4]])
    o = im.copy(); o[:, :, 3] = np.where(garde, o[:, :, 3], 0); return o
def fondre(im, cote, px):   # adoucit un bord coupé net (cou, haut d'une patte) pour qu'il se fonde dans le pelage
    o = im.copy(); a = (o[:, :, 3] > 20).astype(np.uint8)
    if cote in ('haut', 'bas'): a = a.T.copy(); o = o.transpose(1, 0, 2).copy()
    fin = cote in ('droite', 'bas')
    al = o[:, :, 3].astype(np.float32)
    for y in range(a.shape[0]):
        row = np.where(a[y])[0]
        if not len(row): continue
        bord = row.max() if fin else row.min()
        d = (bord - np.arange(a.shape[1])) if fin else (np.arange(a.shape[1]) - bord)
        k = np.clip(d / px, 0, 1) ** 0.8
        al[y] *= np.where((d >= 0) & (d < px), k, 1)
    o[:, :, 3] = al.astype(np.uint8)
    if cote in ('haut', 'bas'): o = o.transpose(1, 0, 2).copy()
    return o
def echelle(im, k): return cv2.resize(im, (round(im.shape[1] * k), round(im.shape[0] * k)), interpolation=cv2.INTER_AREA)
def detourer(im):   # liseré clair des détourages : bord semi-transparent assombri, alpha resserré d'un pixel
    o = im.copy(); al = o[:, :, 3]
    al2 = cv2.erode(al, np.ones((3, 3), np.uint8)); bord = ((al2 < 235) & (al2 > 0)).astype(np.float32)
    bord = cv2.GaussianBlur(bord, (0, 0), 1.2)[:, :, None]
    o[:, :, :3] = (o[:, :, :3] * (1 - 0.5 * bord)).astype(np.uint8); o[:, :, 3] = al2; return o
def construire(nom, S, vues, extra=None):
    d = os.path.join(OUT, nom.lower()); os.makedirs(d, exist_ok=True)
    rig = {'nom': nom, 'format': 'marionnette v2', 'vues': {}, 'mains': {'echelle': 1, 'images': {}}}
    images = {}
    for vue, (sol, centre, regard, parties) in vues.items():
        V = {'sol': sol, 'centre': centre, 'parties': []}
        if regard: V['regard'] = regard
        os.makedirs(os.path.join(d, 'pieces', vue), exist_ok=True)
        for (pid, im, x, y, piv, parent, z, *opt) in parties:
            fich = f'pieces/{vue}/{pid}.webp'
            w, h = im.shape[1], im.shape[0]
            r = cv2.resize(im, (max(1, round(w * S)), max(1, round(h * S))), interpolation=cv2.INTER_AREA)
            pil = Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGRA2RGBA)); pil.save(os.path.join(d, fich), quality=86, method=5)
            buf = io.BytesIO(); pil.save(buf, 'WEBP', quality=86, method=5)
            images[fich] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
            P = {'id': pid, 'image': fich, 'x': x, 'y': y, 'w': w, 'h': h, 'pivot': piv, 'parent': parent, 'z': z}
            if opt: P['rot0'] = opt[0]
            V['parties'].append(P)
        rig['vues'][vue] = V
    if extra: rig.update(extra)
    json.dump(rig, open(os.path.join(d, 'rig.json'), 'w'), indent=1, ensure_ascii=False)
    with open(os.path.join(d, 'paquet leger.js'), 'w') as f:
        f.write(f'/* Marionnette « {nom} » : rig + images intégrées (WebP). Généré par outils/animaux.py */\n')
        f.write('(window.MARIONNETTES=window.MARIONNETTES||{})[' + json.dumps(nom) + ']=' + json.dumps({'rig': rig, 'images': images}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(nom, os.path.getsize(os.path.join(d, 'paquet leger.js')) // 1024, 'Ko')
    return rig

VIDE = np.zeros((2, 2, 4), np.uint8)
# ---------------- GOLEM : face (assis, dialogue, mange, se relève) et profil (marche, regard à gauche)
g = lambda i: charge(f'golem_{i:02d}')
# bras de profil coupé au coude (pour plier le bras : manger, donner, montrer) ; le haut se fond sous l'avant-bras
B0 = g(0); CUT = 800; AX, AY = 571 + 1430, 818 + 40
BH = fondre(B0[:CUT + 40].copy(), 'bas', 60); AB = B0[CUT - 70:].copy()
construire('Golem', 0.3, {
 'face': (2650, 4383, None, [
    ('jambe G', g(8), 3763, 1547, [4005, 1610], 'bassin', 10),
    ('jambe D', g(11), 4513, 1547, [4760, 1610], 'bassin', 11),
    ('bassin', VIDE, 4383, 1640, [4383, 1650], 'racine', 1),
    ('torse', g(9), 3868, 621, [4383, 1600], 'bassin', 20),
    ('tete', g(10), 4234, 462, [4378, 770], 'torse', 30),
    ('epaule G', g(7), 3512, 787, [3880, 950], 'torse', 24),
    ('coude G', g(6), 3532, 1150, [3700, 1185], 'epaule G', 23),
    ('main G', g(5), 3480, 1470, [3690, 1500], 'coude G', 22),
    ('epaule D', g(12), 4755, 788, [4890, 950], 'torse', 24),
    ('coude D', g(14), 4841, 1150, [5010, 1185], 'epaule D', 23),
    ('main D', g(13), 4802, 1470, [5010, 1500], 'coude D', 22),
 ]),
 'profil': (2827, 2300, 'gauche', [
    ('bras arriere', assombrir(BH, 0.58), AX + 130, AY, [AX + 223 + 130, AY + 150], 'torse', 3),
    ('avant bras arriere', assombrir(AB, 0.58), AX + 130, AY + CUT - 70, [AX + 210 + 130, AY + CUT - 20], 'bras arriere', 4),
    ('jambe arriere', assombrir(g(4), 0.6), 1930 + 150, 1728, [2250 + 150, 1790], 'bassin', 5),
    ('bassin', VIDE, 2300, 1760, [2300, 1770], 'racine', 1),
    ('jambe', g(4), 1930, 1728, [2250, 1790], 'bassin', 8),
    ('torse', g(2), 1907, 573, [2300, 1700], 'bassin', 20),
    ('tete', g(3), 1980, 475, [2160, 800], 'torse', 30),
    ('bras', BH, AX, AY, [AX + 223, AY + 150], 'torse', 40),
    ('avant bras', AB, AX, AY + CUT - 70, [AX + 210, AY + CUT - 20], 'bras', 41),
 ])})

# ---------------- LOUP (profil, regard à gauche) · v3 d'après la photo de référence de Louenn (loup qui marche) :
# tête basse portée en avant (pas dressée), dos horizontal, pattes rentrées dans le corps (le corps est profond, les pattes courtes),
# pattes en foulée : avant lointaine tendue en avant, avant proche droite, arrière proche tendue en arrière, arrière lointaine droite.
l = lambda i: detourer(charge(f'loup_{i:02d}'))
SOLL = 1818
corps = fondre(fondre(l(3), 'bas', 40), 'droite', 30)
pav, par = fondre(l(4), 'haut', 110), fondre(l(6), 'haut', 130)
pavl, parl = fondre(nettoyer(l(2)), 'haut', 90), fondre(l(5), 'haut', 90)
TL = 0.86; tC, tO = fondre(echelle(l(1), TL), 'droite', 70), fondre(echelle(l(0), TL), 'droite', 70)
NX, NY = 1290, 1010   # cou (pivot de la tête)
construire('Loup', 0.22, {'profil': (SOLL, 1850, 'gauche', [
    ('patte avant loin', assombrir(pavl, 0.62), 1330 - 553, SOLL - 665, [1290, SOLL - 640], 'corps', 6),
    ('patte arriere loin', assombrir(parl, 0.62), 2330, SOLL - 571, [2490, SOLL - 545], 'corps', 7),
    ('corps', corps, 1093, 787, [1850, 1160], 'racine', 20),
    ('queue', fondre(l(7), 'haut', 50), 2470, 880, [2520, 920], 'corps', 21, 34),
    ('patte avant', pav, 1440, SOLL - 599, [1640, SOLL - 560], 'corps', 22),
    ('patte arriere', par, 2230, SOLL - 713, [2400, SOLL - 660], 'corps', 23),
    ('tete calme', tC, NX + 10 - tC.shape[1], NY + 200 - tC.shape[0] + 40, [NX, NY], 'corps', 30, -26),
    ('tete cri', tO, NX + 10 - tO.shape[1], NY + 200 - tO.shape[0] + 46, [NX, NY], 'corps', 31, -26),
])})

# ---------------- SANGLIER (profil, regard à gauche) · v3 d'après la photo de référence : tête basse, groin vers le sol,
# garrot haut, corps massif, pattes courtes rentrées sous le ventre.
s = lambda i: detourer(charge(f'sanglier_{i:02d}'))
YB = 1565 - 160   # haut des pattes, enfoncé sous le ventre
corpsS = fondre(s(2), 'bas', 40)
pa, pb, pc, pd = [fondre(s(i), 'haut', 90) for i in (3, 1, 6, 4)]
TS = 0.9; sC, sO = fondre(echelle(s(0), TS), 'droite', 90), fondre(echelle(s(5), TS), 'droite', 90)
NXs, NYs = 1360, 1060
construire('Sanglier', 0.2, {'profil': (YB + 466, 1820, 'gauche', [
    ('patte avant loin', assombrir(pb, 0.6), 1395, YB - 6, [1545, YB + 30], 'corps', 6),
    ('patte arriere loin', assombrir(pd, 0.6), 2190, YB + 466 - 419 - 6, [2300, YB + 30], 'corps', 7),
    ('corps', corpsS, 1164, 843, [1820, 1200], 'racine', 20, 4),
    ('patte avant', pa, 1290, YB, [1440, YB + 30], 'corps', 21),
    ('patte arriere', pc, 2040, YB + 466 - 478, [2200, YB + 30], 'corps', 22),
    ('queue', fondre(s(7), 'haut', 30), 2385, 960, [2425, 975], 'corps', 23),
    ('tete calme', sC, NXs + 150 - sC.shape[1], NYs + 330 - sC.shape[0], [NXs, NYs], 'corps', 30, -26),
    ('tete cri', sO, NXs + 150 - sO.shape[1], NYs + 330 - sO.shape[0] - 6, [NXs, NYs], 'corps', 31, -26),
])})
