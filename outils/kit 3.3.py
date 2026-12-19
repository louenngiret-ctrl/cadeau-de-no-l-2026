# Kit « La traversée de la forêt » (niveau 3.3) : éléments des planches de Louenn (19 déc.), nommés, étalonnés, réduits, en WebP,
# bandes de sol et textures (Poly Haven, CC0, fournies par Louenn), texture d'eau, nouvelles bulles, boîte du Soleil.
# Usage : python3 "outils/kit 3.3.py" <éléments découpés (outils/decoupe 3.3.py)> <textures dézippées> <planches> <dépôt>
import sys, os, json, cv2, numpy as np
from PIL import Image
EL, TEX, PL, DEP = sys.argv[1:5]
OUT = os.path.join(DEP, 'assets', 'La traversée de la forêt'); os.makedirs(OUT, exist_ok=True)
FORET = os.path.join(DEP, 'assets', 'Forêt de Brocèlyendeux'); IFACE = os.path.join(DEP, 'assets', 'Interface parchemin')
kit = {'nom': 'La traversée de la forêt', 'version': 'v1', 'elements': {}}
rng = np.random.default_rng(33)

def lire(pl, i):
    im = cv2.imread(os.path.join(EL, pl, f'{i:02d}.png'), cv2.IMREAD_UNCHANGED)
    if im is None: raise SystemExit(f'manque {pl} {i}')
    return im
def rogner(c):
    ys, xs = np.where(c[:, :, 3] > 10); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def lisere(r, k=0.55):   # liseré clair des détourages : bord semi-transparent assombri, alpha resserré d'un pixel
    o = r.copy(); al = o[:, :, 3]
    al2 = cv2.erode(al, np.ones((3, 3), np.uint8)); bord = ((al2 < 235) & (al2 > 0)).astype(np.float32)
    bord = cv2.GaussianBlur(bord, (0, 0), 1.2)[:, :, None]
    o[:, :, :3] = (o[:, :, :3] * (1 - k * bord)).astype(np.uint8); o[:, :, 3] = al2; return o
def halo_blanc(r):   # détourage avec un halo blanc (lierre) : les pixels clairs et peu couvrants disparaissent
    o = r.copy(); lum = o[:, :, :3].mean(axis=2); a = o[:, :, 3].astype(np.float32)
    blanc = np.clip((lum - 150) / 60, 0, 1) * np.clip((o[:, :, :3].max(axis=2) - o[:, :, :3].min(axis=2) < 40).astype(np.float32), 0, 1)
    o[:, :, 3] = (a * (1 - blanc)).astype(np.uint8); return o
def etalonner(r, sat=1.0, lum=1.0, teinte=(1, 1, 1), contraste=1.0):
    o = r.copy(); c = o[:, :, :3].astype(np.float32)
    g = c.mean(axis=2, keepdims=True); c = g + (c - g) * sat
    c = (c - 128) * contraste + 128; c = c * lum * np.array(teinte, np.float32)[None, None, ::-1]   # teinte en RVB
    o[:, :, :3] = np.clip(c, 0, 255).astype(np.uint8); return o
def reduire(im, s): return cv2.resize(im, (max(1, round(im.shape[1] * s)), max(1, round(im.shape[0] * s))), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
def ecrire(dos, nom, r, usage, source, q=86, extra=None):
    mode = cv2.COLOR_BGRA2RGBA if r.shape[2] == 4 else cv2.COLOR_BGR2RGB
    Image.fromarray(cv2.cvtColor(r, mode)).save(os.path.join(dos, nom + '.webp'), quality=q, method=5)
    e = {'fichier': nom + '.webp', 'taille': [int(r.shape[1]), int(r.shape[0])], 'usage': usage, 'source': source}
    if extra: e.update(extra)
    return e
def garder(nom, im, hmax, usage, source, et=None, lis=0.55, q=86, extra=None, wmax=None):
    r = rogner(im); s = min(1, hmax / r.shape[0], (wmax or 1e9) / r.shape[1]); r = reduire(r, s)
    if et: r = etalonner(r, **et)
    if lis: r = lisere(r, lis)
    kit['elements'][nom] = ecrire(OUT, nom, r, usage, source, q, extra)
    return r

# ------------------------------------------------------------ étalonnages (même lumière que le kit forêt : matin brumeux de fin d'été)
FOR = dict(sat=0.82, lum=0.95, teinte=(1.0, 1.0, 0.93))          # végétaux et pierres de la forêt
MOUSSE = dict(sat=0.62, lum=0.9, teinte=(0.98, 1.0, 0.9))         # mousses très vertes ramenées aux verts du kit
CAVE = dict(sat=0.8, lum=0.92, teinte=(0.96, 0.97, 1.02))
BOIS = dict(sat=0.85, lum=0.92, teinte=(1.0, 0.97, 0.9))
P = 'Asset forêt champignon géant'
for k, i in enumerate([0, 1, 2, 3], 1): garder(f'champignon geant {k:02d}', lire(P, i), 1300, 'Champignon géant : plateforme (on rebondit sur son chapeau)', P, dict(sat=0.86, lum=0.95, teinte=(1, 0.98, 0.94)))
P = 'Asset forêt coffre ancien hebre'
for nom, i in [('coffre ancien', 0), ('coffre ancien cote', 1), ('coffre ancien ouvert', 2), ('coffre ancien cote ouvert', 3)]: garder(nom, lire(P, i), 520, 'Coffre ancien (torche, artefact)', P, BOIS)
P = 'Asset forêt entré sortie, caverne'
garder('caverne entree', lire(P, 0), 1500, 'Entrée de la caverne', P, CAVE); garder('caverne sortie', lire(P, 1), 1400, 'Sortie de la caverne (vers les marécages)', P, FOR)
P = 'Asset forêt pont suspendu'
garder('pont suspendu', lire(P, 0), 640, 'Pont suspendu (découpé en lattes qui pendent en chaînette)', P, BOIS, wmax=4200)
P = 'Asset forêt roche'
for nom, i in [('roche mousse 01', 1), ('roche mousse 02', 0), ('roche mousse 03', 4), ('roche mousse 04', 3), ('roche fleurs', 2), ('roche plantes', 5)]: garder(nom, lire(P, i), 520, 'Rocher moussu', P, MOUSSE)
P = 'Asset forêt ruine'
for nom, i in [('ruine mur 01', 0), ('ruine mur 02', 1), ('ruine arche 01', 2)]: garder(nom, lire(P, i), 1300, 'Ruine à escalader ou à traverser', P, dict(sat=0.8, lum=0.94, teinte=(1, 1, 0.96)))
P = 'Asset ruine 2'
for nom, i, h in [('ruine muret', 0, 600), ('ruine colonnade', 1, 1100), ('ruine arche 02', 2, 1100), ('ruine fenetre', 4, 1300), ('maison arbre', 5, 1300), ('lanterne arbre 01', 6, 900), ('lanterne arbre 02', 7, 900)]:
    garder(nom, lire(P, i), h, 'Ruines et bâtiments de fond', P, FOR if 'lanterne' not in nom else BOIS)
P = 'Asset forêt status'
garder('statue face', lire(P, 0), 2300, 'Statue de la déesse Romanus (de face)', P, dict(sat=0.95, lum=0.96, teinte=(1, 0.98, 0.95)), q=90)
garder('statue profil', lire(P, 1), 2300, 'Statue de la déesse Romanus (de profil)', P, dict(sat=0.95, lum=0.96, teinte=(1, 0.98, 0.95)), q=90)
P = 'Asset forêt, lac barque + rame'
garder('barque', lire(P, 2), 700, 'Barque du passeur', P, BOIS, wmax=2000); garder('rame', lire(P, 0), 760, 'Rame', P, BOIS)
P = 'Asset fôret liane a la tarzan'
for nom, i in [('liane tarzan 01', 1), ('liane tarzan 02', 2), ('liane tarzan 03', 0)]: garder(nom, lire(P, i), 1300, 'Liane (on s’y balance)', P, FOR, lis=0.3)
P = 'Asset objet torche'; garder('torche', lire(P, 0), 420, 'Torche (dans le premier coffre)', P, BOIS)
P = 'Asset ponton'; garder('ponton', lire(P, 0), 560, 'Ponton du passeur', P, BOIS, wmax=1900)
P = 'Asset interieur cave fontaine de jouvance'; garder('fontaine', lire(P, 0), 1150, 'Fontaine de Jouvence', P, dict(sat=0.85, lum=0.95, teinte=(0.98, 1, 1.02)))
# ------------------------------------------------------------ caverne
P = 'Asset interieur cave (1)'
def stalactites(im):   # enlève la brume claire et semi-transparente collée sous les stalactites
    o = im.copy(); lum = o[:, :, :3].mean(axis=2); a = o[:, :, 3].astype(np.float32)
    o[:, :, 3] = np.where((lum > 95) | (a < 150), 0, a).astype(np.uint8)
    o[:, :, 3] = cv2.morphologyEx(o[:, :, 3], cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); return o
garder('stalactites 01', stalactites(lire(P, 0)), 900, 'Stalactites (plafond de la caverne)', P, CAVE)
garder('stalactites 02', stalactites(lire(P, 1)), 900, 'Stalactites (plafond de la caverne)', P, CAVE)
src = cv2.imread(os.path.join(PL, 'foret', 'Asset interieur cave (1).png'), cv2.IMREAD_UNCHANGED)
garder('stalactites 03', stalactites(src[200:1000, 1700:2790].copy()), 900, 'Stalactites (plafond de la caverne)', P, CAVE)
for nom, i, h in [('colonne', 3, 1300), ('pic rocheux', 4, 1200), ('rocher cave 01', 2, 600), ('dalle cave', 5, 500), ('racines mortes', 6, 700)]: garder(nom, lire(P, i), h, 'Décor de la caverne', P, CAVE)
P = 'Asset interieur cave (2)'
for k in range(12): garder(f'roche cave {k + 1:02d}', lire(P, k), 900, 'Rocher de la caverne', P, CAVE)
P = 'Asset interieur cave crystaux'
COUL = ['bleu', 'magenta', 'rose', 'jaune', 'rouge', 'violet', 'blanc', 'bleu glace', 'bleu profond', 'indigo', 'vert anis', 'vert', 'ambre', 'emeraude', 'vert sombre']
TEINTES = ['#4aa8ff', '#d24bd8', '#ff6fb0', '#ffe46a', '#ff5a3c', '#a46bff', '#e8f4ff', '#8fd0ff', '#3c7dff', '#6b6bff', '#c8e83c', '#58e86a', '#ffb43c', '#2fe0a8', '#2fb860']
for k in range(15): garder(f'cristal {k + 1:02d}', lire(P, k), 520, 'Cristal lumineux (' + COUL[k] + ')', P, None, lis=0.3, extra={'lumiere': TEINTES[k]})
P = 'Asset interieur cave mine abandonné'
for nom, i, h in [('charbon 01', 0, 420), ('charbon 02', 1, 420), ('planche 01', 3, 200), ('planche 02', 2, 200), ('planche 03', 4, 200), ('outils mine', 5, 520), ('ferraille mine', 6, 420), ('wagonnet', 7, 460)]: garder(nom, lire(P, i), h, 'Mine abandonnée', P, BOIS if 'planche' in nom else CAVE)
P = 'Asset interieur cave mine abandonné 2'
for nom, i, h in [('poutre 01', 0, 1100), ('poutre 02', 1, 1100), ('poutre 03', 2, 1100), ('panneau mine', 4, 420), ('lanterne', 6, 300), ('pelle 01', 5, 520), ('pelle 02', 3, 520), ('casque', 7, 260)]: garder(nom, lire(P, i), h, 'Mine abandonnée', P, BOIS)
# végétation murale (redécoupée finement) : la grosse touffe du bas porte un filigrane : écartée
VP = os.path.join(PL, 'foret', 'Asset interieur cave, vegetation mural.png'); V = cv2.imread(VP, cv2.IMREAD_UNCHANGED)
P = 'Asset interieur cave, vegetation mural'
for nom, (x0, y0, x1, y1) in [('lierre 01', (96, 248, 1630, 1122)), ('lierre 02', (1664, 252, 2719, 809)), ('lierre 03', (560, 1136, 2330, 2160)), ('lierre 04', (2528, 848, 3192, 1519)),
                              ('lierre 05', (3204, 864, 3840, 1524)), ('lierre 06', (2532, 1548, 3180, 1890)), ('lierre 07', (3192, 1548, 3840, 1824)), ('lierre 08', (96, 1840, 1133, 2141))]:
    c = V[y0:y1, x0:x1].copy()
    if nom == 'lierre 01': c = halo_blanc(c)
    garder(nom, c, 760, 'Végétation qui pend (caverne humide)', P, dict(sat=0.8, lum=0.85, teinte=(0.97, 1, 0.92)), lis=0.6)

# ------------------------------------------------------------ boîte du Soleil (artefact principal n°1 de Roromanus), dans le kit forêt (3.2 et 3.3)
kf = json.load(open(os.path.join(FORET, 'kit.json')))
PF, PC = 'Sans titre - 17 décembre 2026 à 19.00.52-1', 'Sans titre - 17 décembre 2026 à 19.00.52-2'
for nom, pl, i, h, u in [('boite soleil', PF, 5, 300, 'La boîte du Soleil, fermée, de face'), ('boite soleil couvercle', PF, 2, 300, 'Couvercle fermé seul, de face'),
                         ('boite soleil ouverte', PF, 4, 300, 'La boîte ouverte, de face'), ('boite soleil leve', PF, 1, 300, 'Couvercle levé seul, de face'), ('boite soleil devant', PF, 0, 300, 'Caisse ouverte seule, de face'),
                         ('boite soleil cote', PC, 5, 300, 'La boîte fermée, de côté'), ('boite soleil cote ouverte', PC, 1, 300, 'La boîte ouverte, de côté'), ('boite soleil cote base', PC, 4, 300, 'Caisse ouverte seule, de côté')]:
    r = rogner(lire(pl, i)); s = min(1, h / r.shape[0], 420 / r.shape[1]); r = lisere(reduire(r, s))
    kf['elements'][nom] = ecrire(FORET, nom, r, u, 'Planche de Louenn « coffre de roromanus » (17 déc.)', 88)
# couvercle de côté levé : le couvercle fermé, tourné d'un quart de tour (charnière en bas)
c = rogner(lire(PC, 0)); c = cv2.rotate(c, cv2.ROTATE_90_COUNTERCLOCKWISE); s = min(1, 300 / c.shape[0]); c = lisere(reduire(c, s))
kf['elements']['boite soleil cote couvercle'] = ecrire(FORET, 'boite soleil cote couvercle', c, 'Couvercle seul, de côté, levé', 'Planche de Louenn « coffre de roromanus » (17 déc.)', 88)
json.dump(kf, open(os.path.join(FORET, 'kit.json'), 'w'), ensure_ascii=False, indent=1)

# ------------------------------------------------------------ nouvelles bulles de dialogue (planche de Louenn « Nouvelles bulle de dialogues »)
# les bulles grise et moutarde portent un filigrane de banque d'images : on garde leur forme, et on les repeint avec le papier de la bulle beige (propre)
P = 'Nouvelles bulle de dialogues'
beige = rogner(lire(P, 2)); bh, bw = beige.shape[:2]; papier = beige[int(bh * 0.18):int(bh * 0.62), int(bw * 0.2):int(bw * 0.8), :3].astype(np.float32)
papier = papier - papier.mean(axis=(0, 1)); papier = cv2.resize(papier, (512, 384), interpolation=cv2.INTER_CUBIC)
def repeint(im, couleur):
    r = rogner(im); h, w = r.shape[:2]; reps = (int(np.ceil(h / 384)) + 1, int(np.ceil(w / 512)) + 1)
    t = np.tile(papier, (reps[0], reps[1], 1))[:h, :w]; c = np.array(couleur[::-1], np.float32)[None, None, :]
    o = r.copy(); o[:, :, :3] = np.clip(c + t * 0.9, 0, 255).astype(np.uint8); return o
for nom, im in [('bulle grise', repeint(lire(P, 0), (176, 178, 158))), ('bulle moutarde', repeint(lire(P, 1), (206, 152, 52))), ('bulle beige', rogner(lire(P, 2))), ('bulle blanche', rogner(lire(P, 3)))]:
    s = min(1, 700 / im.shape[1]); r = lisere(reduire(im, s), 0.3)
    Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGRA2RGBA)).save(os.path.join(IFACE, nom + '.webp'), quality=88, method=5)
ki = json.load(open(os.path.join(IFACE, 'kit.json')))
for nom, u in [('bulle grise', 'Dialogues du passeur'), ('bulle moutarde', 'Bulle de réserve'), ('bulle beige', 'Dialogues de Nomène'), ('bulle blanche', 'Bulle de réserve')]:
    im = Image.open(os.path.join(IFACE, nom + '.webp'))
    ki.setdefault('elements', {})[nom] = {'fichier': nom + '.webp', 'taille': list(im.size), 'usage': u, 'source': 'Planche de Louenn « Nouvelles bulle de dialogues » (19 déc.) ; grise et moutarde repeintes (filigrane)'}
json.dump(ki, open(os.path.join(IFACE, 'kit.json'), 'w'), ensure_ascii=False, indent=1)

# ------------------------------------------------------------ bandes de sol vues de côté (comme « sol bande » de la forêt) et textures
W, Hb, SOL = 2048, 380, 150
def tex(n, hfac, ao=True):
    d = cv2.imread(os.path.join(TEX, n + '_diff_4k.jpg'))
    if ao:
        dp = cv2.imread(os.path.join(TEX, n + '_disp_4k.png'), cv2.IMREAD_UNCHANGED); dp = dp.astype(np.float32) / (65535 if dp.dtype == np.uint16 else 255)
        if dp.ndim == 3: dp = dp.mean(axis=2)
        dp = cv2.resize(dp, (d.shape[1], d.shape[0])); dp = (dp - dp.min()) / (dp.max() - dp.min() + 1e-6)
        d = (d.astype(np.float32) * (0.55 + 0.45 * dp[:, :, None])).clip(0, 255).astype(np.uint8)
    return cv2.resize(d, (W, int(W * hfac)), interpolation=cv2.INTER_AREA)
def bruit1(w, e, g):
    r = np.random.default_rng(g).standard_normal(w); F = np.fft.fft(r); f = np.abs(np.fft.fftfreq(w)) * w / e
    n = np.real(np.fft.ifft(F * np.exp(-f ** 2))); return ((n - n.mean()) / n.std())[None, :]
def bruit2(h, w, e, g):
    r = np.random.default_rng(g).standard_normal((h, w)); F = np.fft.fft2(r)
    fy = np.abs(np.fft.fftfreq(h))[:, None] * h; fx = np.abs(np.fft.fftfreq(w))[None, :] * w
    n = np.real(np.fft.ifft2(F * np.exp(-((fx * e / w) ** 2 + (fy * e / w) ** 2)))); return (n - n.mean()) / n.std()
def bande(img, y0, h): reps = int(np.ceil((y0 + h) / img.shape[0])) + 1; return np.vstack([img] * reps)[y0:y0 + h]
ys = np.arange(Hb)[:, None].astype(np.float32)
def sol_bande(nom, fond, chemin, lisiere, teinte, sombre=0.5, mouille=0.0, graine=1, usage='', src=''):
    base = bande(tex(fond, 0.4), 0, Hb).astype(np.float32)
    n1, n2, n3, m2 = bruit1(W, 40, graine), bruit1(W, 12, graine + 1), bruit1(W, 25, graine + 2), bruit2(Hb, W, 40, graine + 3)
    ch = bande(tex(chemin, 0.26), 0, Hb).astype(np.float32); g = ch.mean(2, keepdims=True); ch = (ch * 0.7 + g * 0.3) * 1.25 + 8
    bh, bb = SOL - 34 + 5 * n2 + 3 * n1, SOL + 46 + 10 * n3
    mch = np.clip((ys - bh) / 8, 0, 1) * np.clip((bb - ys) / 22, 0, 1) * np.clip(0.8 + 0.35 * m2, 0, 1)
    out = base * (1 - mch[:, :, None]) + ch * mch[:, :, None]
    if lisiere:
        mo = bande(tex(lisiere, 0.3), 0, Hb).astype(np.float32); li = np.clip((SOL - 30 + 6 * n1 - ys) / 10, 0, 1); out = out * (1 - li[:, :, None]) + mo * li[:, :, None]
    a = np.clip((ys - (SOL - 56 + 4 * n1 + 2 * n2)) / 2.5, 0, 1)
    lum = np.clip(1 - sombre * np.clip((ys - (SOL + 40)) / (Hb - SOL - 40), 0, 1) ** 0.8, 0.2, 1); out *= lum[:, :, None]
    out *= (1 - np.exp(-((ys - (SOL - 34)) / 10) ** 2) * 0.35)[:, :, None]
    if mouille:   # sol détrempé : plus sombre, plus contrasté, reflets
        g = out.mean(2, keepdims=True); out = (g + (out - g) * 1.15) * (1 - 0.25 * mouille)
        brill = np.clip(bruit2(Hb, W, 90, graine + 9) - 1.2, 0, 1) * mouille * np.clip((ys - SOL + 20) / 60, 0, 1); out = out + brill[:, :, None] * 60
    out = out * np.array(teinte[::-1], np.float32)[None, None, :]
    rgba = np.dstack([np.clip(out, 0, 255).astype(np.uint8), (a * 255).astype(np.uint8)])
    kit['elements'][nom] = ecrire(OUT, nom, rgba, usage, src, 86, {'type': 'sol', 'ligne des pieds': SOL})
sol_bande('sol caverne', 'rocks_ground_06', 'gray_rocks', 'rock_path', (0.62, 0.62, 0.7), 0.6, 0.0, 11, 'Sol de la caverne', 'Poly Haven (CC0) : rocks ground 06, gray rocks, rock path')
sol_bande('sol mine', 'concrete_rock_path', 'rock_path', 'rocks_ground_05', (0.66, 0.6, 0.55), 0.6, 0.0, 21, 'Sol de la mine', 'Poly Haven (CC0) : concrete rock path, rock path, rocks ground 05')
sol_bande('sol humide', 'river_small_rocks', 'ganges_river_pebbles', 'rocks_ground_03', (0.62, 0.7, 0.68), 0.6, 0.8, 31, 'Sol humide de la caverne (fontaine)', 'Poly Haven (CC0) : river small rocks, ganges river pebbles, rocks ground 03')
sol_bande('sol marais', 'dirt_aerial_02', 'coast_sand_01', 'withered_grass', (0.72, 0.76, 0.66), 0.55, 1.0, 41, 'Sol boueux des marécages', 'Poly Haven (CC0) : dirt aerial 02, coast sand 01, withered grass')
sol_bande('sol foret profonde', 'leaf_scattered_gravel', 'forrest_ground_03', 'rocks_ground_03', (0.72, 0.78, 0.74), 0.55, 0.0, 51, 'Sol de la forêt du roi des cerfs', 'Poly Haven (CC0) : leaf scattered gravel, forrest ground 03, rocks ground 03')
sol_bande('sol ruines', 'rocks_ground_03', 'forrest_ground_03', 'leaf_scattered_gravel', (0.82, 0.84, 0.76), 0.5, 0.0, 61, 'Sol pierreux des ruines (zone 1)', 'Poly Haven (CC0) : rocks ground 03, forrest ground 03, leaf scattered gravel')
sol_bande('sol rive', 'ganges_river_pebbles', 'river_small_rocks', 'withered_grass', (0.74, 0.78, 0.72), 0.55, 0.6, 71, 'Rives et gué', 'Poly Haven (CC0) : ganges river pebbles, river small rocks, withered grass')
# textures carrées (plateformes, parois, fonds) 1024 × 1024
for n, nom, t in [('gray_rocks', 'tex roche grise', (0.6, 0.6, 0.66)), ('rock_path', 'tex roche sombre', (0.5, 0.5, 0.56)), ('rocks_ground_06', 'tex roche claire', (0.7, 0.7, 0.74)),
                  ('concrete_rock_path', 'tex mine', (0.62, 0.58, 0.54)), ('dirt_aerial_02', 'tex boue', (0.62, 0.62, 0.52)), ('withered_grass', 'tex herbe seche', (0.8, 0.82, 0.68)),
                  ('leaf_scattered_gravel', 'tex feuilles', (0.8, 0.82, 0.78)), ('forrest_ground_03', 'tex litiere', (0.85, 0.85, 0.78)), ('coast_sand_01', 'tex sable', (0.86, 0.84, 0.76)),
                  ('ganges_river_pebbles', 'tex galets', (0.78, 0.8, 0.8)), ('river_small_rocks', 'tex gravier', (0.72, 0.74, 0.72)), ('rocks_ground_03', 'tex cailloux', (0.8, 0.8, 0.74)), ('rocks_ground_05', 'tex calcaire', (0.72, 0.72, 0.7))]:
    d = cv2.resize(cv2.imread(os.path.join(TEX, n + '_diff_4k.jpg')), (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) * np.array(t[::-1], np.float32)[None, None, :]
    kit['elements'][nom] = ecrire(OUT, nom, np.clip(d, 0, 255).astype(np.uint8), 'Texture répétable', 'Poly Haven (CC0) : ' + n.replace('_', ' '), 84, {'type': 'texture'})
# eau : la texture « water textures » de Louenn, rendue répétable (raccord par fondu enchaîné sur les bords), en 1024
w = cv2.imread(os.path.join(TEX, 'water_textures_2k.png'), cv2.IMREAD_UNCHANGED)[:, :, :3]
if w.dtype == np.uint16: w = (w / 257).astype(np.uint8)   # PNG en 16 bits
w = cv2.resize(w[:1400, :1400], (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32)
for ax in (0, 1):
    a = np.roll(w, 512, axis=ax); m = np.abs(np.linspace(-1, 1, 1024)); m = m[:, None, None] if ax == 0 else m[None, :, None]; w = w * (1 - m) + a * m
g = w.mean(axis=2, keepdims=True); h = (g - g.min()) / (g.max() - g.min())   # relief des vaguelettes (0..1), pour les reflets
kit['elements']['eau'] = ecrire(OUT, 'eau', np.clip(w, 0, 255).astype(np.uint8), 'Surface de l’eau (répétable)', 'Texture « water textures 2k » fournie par Louenn', 86, {'type': 'texture'})
hh = np.clip(h * 255, 0, 255).astype(np.float32)[:, :, 0]; hl = np.clip((hh - cv2.GaussianBlur(hh, (0, 0), 12)) * 3 + 128, 0, 255).astype(np.uint8)   # relief local (passe-haut)
kit['elements']['eau relief'] = ecrire(OUT, 'eau relief', hl[:, :, None].repeat(3, axis=2), 'Relief des vaguelettes (reflets)', 'Texture « water textures 2k » fournie par Louenn', 86, {'type': 'texture'})

json.dump(kit, open(os.path.join(OUT, 'kit.json'), 'w'), ensure_ascii=False, indent=1)
with open(os.path.join(OUT, 'kit.js'), 'w') as f:
    f.write('/* Copie de kit.json lisible en double-clic (file://). Généré par outils/kit 3.3.py */\nwindow.KIT_TRAVERSEE=' + json.dumps(kit, ensure_ascii=False) + ';\n')
print(len(kit['elements']), 'éléments', sum(os.path.getsize(os.path.join(OUT, e['fichier'])) for e in kit['elements'].values()) // 1024, 'Ko')
