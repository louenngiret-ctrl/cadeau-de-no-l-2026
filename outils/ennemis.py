# Construit les marionnettes des ennemis (format marionnette v2) à partir des pièces des planches.
# Unités du rig = pixels de la planche d'origine ; images stockées réduites (échelle S).
import sys, os, json, base64, io, cv2, numpy as np
from PIL import Image
EL, OUT = sys.argv[1], sys.argv[2]
def charge(pl, i): return cv2.imread(os.path.join(EL, pl, f'{i:02d}.png'), cv2.IMREAD_UNCHANGED)
def coupe(im, y0=None, y1=None, x0=None, x1=None):
    c = im[y0:y1, x0:x1].copy(); ys, xs = np.where(c[:, :, 3] > 3)
    return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1], int(xs.min() + (x0 or 0)), int(ys.min() + (y0 or 0))
def assombrir(im, k):
    o = im.copy(); o[:, :, :3] = (o[:, :, :3].astype(np.float32) * k).astype(np.uint8); return o
def construire(nom, S, vues, extra=None):
    d = os.path.join(OUT, nom); os.makedirs(os.path.join(d, 'pieces'), exist_ok=True)
    rig = {'nom': nom, 'format': 'marionnette v2', 'vues': {}, 'mains': {'echelle': 1, 'images': {}}}
    images = {}
    for vue, (sol, centre, regard, parties) in vues.items():
        V = {'sol': sol, 'centre': centre, 'parties': []}
        if regard: V['regard'] = regard
        for (pid, im, x, y, piv, parent, z) in parties:
            fich = f'pieces/{vue}/{pid}.webp'
            os.makedirs(os.path.join(d, 'pieces', vue), exist_ok=True)
            w, h = im.shape[1], im.shape[0]
            r = cv2.resize(im, (max(1, round(w * S)), max(1, round(h * S))), interpolation=cv2.INTER_AREA)
            pil = Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGRA2RGBA)); pil.save(os.path.join(d, fich), quality=88, method=5)
            buf = io.BytesIO(); pil.save(buf, 'WEBP', quality=88, method=5)
            images[fich] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
            V['parties'].append({'id': pid, 'image': fich, 'x': x, 'y': y, 'w': w, 'h': h, 'pivot': piv, 'parent': parent, 'z': z})
        rig['vues'][vue] = V
    if extra: rig.update(extra)
    json.dump(rig, open(os.path.join(d, 'rig.json'), 'w'), indent=1, ensure_ascii=False)
    with open(os.path.join(d, 'paquet leger.js'), 'w') as f:
        f.write(f'/* Marionnette « {nom} » : rig + images intégrées (WebP). Généré par outils/ennemis.py */\n')
        f.write('(window.MARIONNETTES=window.MARIONNETTES||{})[' + json.dumps(nom) + ']=' + json.dumps({'rig': rig, 'images': images}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(nom, os.path.getsize(os.path.join(d, 'paquet leger.js')) // 1024, 'Ko')

# ---------------- chauve-souris (vue de face, ailes qui battent)
P = 'Asset chauve souris'
corps = charge(P, 8); aG = charge(P, 6); aD = charge(P, 7)
tC = charge(P, 9); tO = charge(P, 5); tO2 = charge(P, 10)
hx = 2608 + 338; hy = 720            # tête posée sur le corps (centre haut)
def tete_a(im): return hx - im.shape[1] // 2, hy + (684 - im.shape[0]) // 2
construire('Chauve-souris', 0.12, {'face': (1650, 2930, None, [
    ('aile G', aG, 577, 669, [2440, 1420], 'corps', 10),
    ('aile D', aD, 3376, 672, [3420, 1440], 'corps', 10),
    ('corps', corps, 2445, 1298, [2928, 1500], 'racine', 20),
    ('tete calme', tC, *tete_a(tC), [2946, 1340], 'corps', 30),
    ('tete cri', tO, *tete_a(tO), [2946, 1340], 'corps', 31),
])})

# ---------------- rat (profil, regarde à droite)
P = 'Asset rat'
corps = charge(P, 6); tF = charge(P, 4); tO = charge(P, 1)
queue = cv2.flip(charge(P, 11), 1)
construire('Rat', 0.15, {'profil': (2640, 3200, 'droite', [
    ('queue', queue, -60, 1790, [2240, 1890], 'corps', 5),
    ('patte arriere G', assombrir(charge(P, 9), 0.7), 2605, 2200, [2850, 2230], 'corps', 8),
    ('patte avant G', assombrir(charge(P, 8), 0.7), 3959, 2130, [4090, 2160], 'corps', 9),
    ('corps', corps, 2224, 1310, [3230, 1760], 'racine', 20),
    ('patte arriere D', charge(P, 7), 2252, 2100, [2400, 2130], 'corps', 25),
    ('patte avant D', charge(P, 10), 3645, 2200, [3800, 2230], 'corps', 26),
    ('tete calme', tF, 4070, 1010, [4150, 1600], 'corps', 30),
    ('tete cri', tO, 4070 - 17, 1010 - 6, [4150, 1600], 'corps', 31),
])}, {'vue unique': 'profil'})

# ---------------- zombie (face pour la sortie du cercueil, profil pour marcher)
# v2 (10 déc.) : bras de face rentrés sous les manches courtes et passés derrière le torse ;
# trou de la manche bouché en profil, bras de profil accroché au centre de l'épaule ;
# jambes remontées sous la tunique (la coupe du haut des jambes ne se voit plus).
P = 'Asset zombie'
f22 = charge(P, 22); f21 = charge(P, 21)
torseF, tx, ty = coupe(f22, 0, 1135)
jgF, jgx, jgy = coupe(f22, 1135, None, 0, 410)
jdF, jdx, jdy = coupe(f22, 1135, None, 410, None)
torseP, px_, py_ = coupe(f21, 0, 1150)
jambeP, jx, jy = coupe(f21, 1150, None)
brasP = charge(P, 23)
O22 = (1295, 833); O21 = (4019, 806)
def boucher_trou(t):
    """Bouche le trou sombre de la manche (profil) avec un morceau de tissu pris plus bas, ombré."""
    t = t.copy(); h, w = t.shape[:2]
    lum = cv2.cvtColor(t[:, :, :3], cv2.COLOR_BGR2GRAY)
    zone = np.zeros((h, w), np.uint8); zone[120:440, 30:330] = 1
    m = ((lum < 72) & (t[:, :, 3] > 200) & (zone > 0)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); m = (lab == k).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((15, 15), np.uint8))
    # fond : le trou rempli par diffusion du tissu voisin ; grain : détail du tissu pris 240 px plus bas
    fond = cv2.inpaint(t[:, :, :3], m, 9, cv2.INPAINT_TELEA).astype(np.float32)
    sh = np.roll(t[:, :, :3], -240, axis=0).astype(np.float32); sa = np.roll(t[:, :, 3], -240, axis=0)
    grain = (sh - cv2.GaussianBlur(sh, (0, 0), 6)) * (sa[:, :, None] > 200)
    tissu = np.clip(fond * 0.82 + grain * 0.9, 0, 255)
    a = cv2.GaussianBlur(m, (31, 31), 0).astype(np.float32)[:, :, None] / 255
    t[:, :, :3] = (t[:, :, :3] * (1 - a) + tissu * a).astype(np.uint8)
    return t
torseP = boucher_trou(torseP)
LF, LP = 120, 120   # remontée des jambes (face, profil)
DB, DH = 190, 50    # bras de face : rentrés vers le torse, abaissés
construire('Zombie', 0.25, {
 'face': (3057 - LF, 1700, None, [
    ('jambe G', jgF, O22[0] + jgx, O22[1] + jgy - LF, [1540, 1975 - LF], 'bassin', 10),
    ('jambe D', jdF, O22[0] + jdx, O22[1] + jdy - LF, [1860, 1975 - LF], 'bassin', 11),
    ('bassin', np.zeros((2, 2, 4), np.uint8), 1700, 1940 - LF, [1700, 1950 - LF], 'racine', 1),
    ('bras G', charge(P, 24), 981 + DB, 969 + DH, [1240 + DB, 1060 + DH], 'torse', 15),
    ('bras D', charge(P, 25), 2105 - DB, 968 + DH, [2160 - DB, 1060 + DH], 'torse', 16),
    ('torse', torseF, O22[0] + tx, O22[1] + ty, [1700, 1900], 'bassin', 20),
    ('tete', charge(P, 5), 1546, 392, [1700, 860], 'torse', 30),
 ]),
 'profil': (3053 - LP, 4270, 'droite', [
    ('bras arriere', assombrir(brasP, 0.62), 4060, 940, [4225, 1030], 'torse', 5),
    ('jambe arriere', assombrir(jambeP, 0.62), O21[0] + jx, O21[1] + jy - LP, [4269, 1990 - LP], 'bassin', 8),
    ('bassin', np.zeros((2, 2, 4), np.uint8), 4270, 1960 - LP, [4270, 1970 - LP], 'racine', 1),
    ('jambe', jambeP, O21[0] + jx, O21[1] + jy - LP, [4269, 1990 - LP], 'bassin', 12),
    ('torse', torseP, O21[0] + px_, O21[1] + py_, [4270, 1940], 'bassin', 20),
    ('tete', charge(P, 6), 4182, 392, [4300, 870], 'torse', 30),
    ('bras', brasP, 4029, 946, [4194, 1036], 'torse', 40),
 ])})
