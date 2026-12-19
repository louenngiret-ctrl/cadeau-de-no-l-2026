# Marionnettes du niveau 3.3 « La traversée de la forêt » (19 déc.) au format marionnette v2, à partir des planches de Louenn :
# renard, blaireau, lapin, hérisson, ours, cerf, squelette mineur, Nomène (profil, face, dos), passeur ; et les images des
# oiseaux et papillons (images d'animation, pas des marionnettes).
# Les pièces sont posées automatiquement sur le « modèle assemblé » que Louenn a mis sur chaque planche (recherche masquée,
# à plusieurs échelles) : les proportions et les places sont les siennes. Unités du rig = pixels du modèle.
# Usage : python3 "outils/animaux 3.3.py" <éléments découpés (outils/decoupe 3.3.py)> <planches> <dossier marionnettes> <dossier aperçus>
import sys, os, json, base64, io, cv2, numpy as np
from PIL import Image
EL, PL, OUT, APE = sys.argv[1:5]
os.makedirs(APE, exist_ok=True)

def lire(pl, i): return cv2.imread(os.path.join(EL, pl, f'{i:02d}.png'), cv2.IMREAD_UNCHANGED)
def assombrir(im, k):
    o = im.copy(); o[:, :, :3] = (o[:, :, :3].astype(np.float32) * k).astype(np.uint8); return o
def fondre(im, cote, px):   # adoucit un bord coupé net (cou, haut d'une patte) pour qu'il se fonde dans le pelage
    o = im.copy(); a = (o[:, :, 3] > 20).astype(np.uint8)
    if cote in ('haut', 'bas'): a = a.T.copy(); o = o.transpose(1, 0, 2).copy()
    fin = cote in ('droite', 'bas'); al = o[:, :, 3].astype(np.float32)
    for y in range(a.shape[0]):
        row = np.where(a[y])[0]
        if not len(row): continue
        bord = row.max() if fin else row.min(); d = (bord - np.arange(a.shape[1])) if fin else (np.arange(a.shape[1]) - bord)
        al[y] *= np.where((d >= 0) & (d < px), np.clip(d / px, 0, 1) ** 0.8, 1)
    o[:, :, 3] = al.astype(np.uint8)
    if cote in ('haut', 'bas'): o = o.transpose(1, 0, 2).copy()
    return o
def detourer(im):   # liseré clair des détourages
    o = im.copy(); al = o[:, :, 3]; al2 = cv2.erode(al, np.ones((3, 3), np.uint8)); bord = ((al2 < 235) & (al2 > 0)).astype(np.float32)
    bord = cv2.GaussianBlur(bord, (0, 0), 1.2)[:, :, None]; o[:, :, :3] = (o[:, :, :3] * (1 - 0.5 * bord)).astype(np.uint8); o[:, :, 3] = al2; return o
def echelle(im, k): return cv2.resize(im, (max(1, round(im.shape[1] * k)), max(1, round(im.shape[0] * k))), interpolation=cv2.INTER_AREA)
def rogner(c):
    ys, xs = np.where(c[:, :, 3] > 8); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def composantes(im):   # pièces collées sur la planche : séparées
    n, lab, st, _ = cv2.connectedComponentsWithStats((im[:, :, 3] > 30).astype(np.uint8), 8); out = []
    for i in np.argsort(-st[1:, 4])[:6] + 1:
        if st[i, 4] < 0.05 * st[1:, 4].max(): continue
        c = im.copy(); c[:, :, 3] = np.where(lab == i, c[:, :, 3], 0); out.append((st[i, 0], rogner(c)))
    return [c for _, c in sorted(out, key=lambda e: e[0])]

# ------------------------------------------------------------ pose automatique sur le modèle de Louenn
def placer(modele, piece, echelles, exclus=(), k=4):
    B0 = 200; modele = cv2.copyMakeBorder(modele, B0, B0, B0, B0, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)); exclus = [(ex + B0, ey + B0, ew, eh) for (ex, ey, ew, eh) in exclus]
    M = cv2.resize(modele, (modele.shape[1] // k, modele.shape[0] // k), interpolation=cv2.INTER_AREA); Mc = M[:, :, :3].astype(np.float32); Ma = (M[:, :, 3] > 128).astype(np.float32)
    best = None
    for s in echelles:
        P = cv2.resize(piece, (max(4, round(piece.shape[1] * s / k)), max(4, round(piece.shape[0] * s / k))), interpolation=cv2.INTER_AREA)
        if P.shape[0] > M.shape[0] or P.shape[1] > M.shape[1]: continue
        m = (P[:, :, 3] > 160).astype(np.float32)
        if m.sum() < 10: continue
        r = cv2.matchTemplate(Mc, P[:, :, :3].astype(np.float32), cv2.TM_SQDIFF, mask=np.dstack([m] * 3)) / (m.sum() * 3)
        r += 3000 * (1 - cv2.matchTemplate(Ma, m, cv2.TM_CCORR) / m.sum())
        for (ex, ey, ew, eh) in exclus:   # une deuxième patte identique ne se pose pas sur la première
            X, Y = np.meshgrid(np.arange(r.shape[1]) * k, np.arange(r.shape[0]) * k)
            ox = np.clip(np.minimum(X + P.shape[1] * k, ex + ew) - np.maximum(X, ex), 0, None); oy = np.clip(np.minimum(Y + P.shape[0] * k, ey + eh) - np.maximum(Y, ey), 0, None)
            r += 4000 * (ox * oy) / (ew * eh)
        mn, _, loc, _ = cv2.minMaxLoc(r)
        if best is None or mn < best[0]: best = (mn, s, loc[0] * k, loc[1] * k)
    mn, s, x, y = best
    P = cv2.resize(piece, (round(piece.shape[1] * s), round(piece.shape[0] * s)), interpolation=cv2.INTER_AREA)
    x0, y0 = max(0, x - 10), max(0, y - 10); x1, y1 = min(modele.shape[1], x + P.shape[1] + 10), min(modele.shape[0], y + P.shape[0] + 10)
    reg = modele[y0:y1, x0:x1, :3].astype(np.float32); m = (P[:, :, 3] > 160).astype(np.float32)
    if reg.shape[0] >= P.shape[0] and reg.shape[1] >= P.shape[1] and not exclus:
        r = cv2.matchTemplate(reg, P[:, :, :3].astype(np.float32), cv2.TM_SQDIFF, mask=np.dstack([m] * 3)); _, _, loc, _ = cv2.minMaxLoc(r); x, y = x0 + loc[0], y0 + loc[1]
    return {'s': s, 'x': int(x) - B0, 'y': int(y) - B0, 'P': P, 'score': float(mn)}

# ------------------------------------------------------------ écriture d'une marionnette (comme outils/animaux.py)
FICHES = []
def construire(nom, S, vues, extra=None):
    d = os.path.join(OUT, nom.lower().replace(' ', '-')); os.makedirs(d, exist_ok=True)
    rig = {'nom': nom, 'format': 'marionnette v2', 'vues': {}, 'mains': {'echelle': 1, 'images': {}}}; images = {}
    for vue, (sol, centre, regard, parties) in vues.items():
        V = {'sol': sol, 'centre': centre, 'parties': []}
        if regard: V['regard'] = regard
        os.makedirs(os.path.join(d, 'pieces', vue), exist_ok=True)
        for (pid, im, x, y, piv, parent, z, *opt) in parties:
            fich = f'pieces/{vue}/{pid}.webp'; w, h = im.shape[1], im.shape[0]
            r = cv2.resize(im, (max(1, round(w * S)), max(1, round(h * S))), interpolation=cv2.INTER_AREA)
            pil = Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGRA2RGBA)); pil.save(os.path.join(d, fich), quality=86, method=5)
            buf = io.BytesIO(); pil.save(buf, 'WEBP', quality=86, method=5); images[fich] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
            P = {'id': pid, 'image': fich, 'x': int(x), 'y': int(y), 'w': int(w), 'h': int(h), 'pivot': [int(piv[0]), int(piv[1])], 'parent': parent, 'z': z}
            if opt and opt[0] is not None: P['rot0'] = opt[0]
            V['parties'].append(P)
        rig['vues'][vue] = V
    if extra: rig.update(extra)
    json.dump(rig, open(os.path.join(d, 'rig.json'), 'w'), indent=1, ensure_ascii=False)
    with open(os.path.join(d, 'paquet leger.js'), 'w') as f:
        f.write(f'/* Marionnette « {nom} » : rig + images intégrées (WebP). Généré par outils/animaux 3.3.py */\n')
        f.write('(window.MARIONNETTES=window.MARIONNETTES||{})[' + json.dumps(nom) + ']=' + json.dumps({'rig': rig, 'images': images}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(nom, os.path.getsize(os.path.join(d, 'paquet leger.js')) // 1024, 'Ko')
    # aperçu : la marionnette remontée (pour vérifier)
    for vue, (sol, centre, regard, parties) in vues.items():
        xs = [p[2] for p in parties] + [p[2] + p[1].shape[1] for p in parties]; ys = [p[3] for p in parties] + [p[3] + p[1].shape[0] for p in parties]
        x0, y0, x1, y1 = min(xs) - 20, min(ys) - 20, max(xs) + 20, max(ys) + 20; c = np.full((y1 - y0, x1 - x0, 3), 96, np.float32)
        for (pid, im, x, y, piv, parent, z, *opt) in sorted(parties, key=lambda p: p[6]):
            xa, ya = x - x0, y - y0; al = im[:, :, 3:] / 255; c[ya:ya + im.shape[0], xa:xa + im.shape[1]] = c[ya:ya + im.shape[0], xa:xa + im.shape[1]] * (1 - al) + im[:, :, :3] * al
        FICHES.append((f'{nom} ({vue})', c.astype(np.uint8)))
    return rig

# ------------------------------------------------------------ quadrupèdes (profil, regard à gauche) : mêmes noms de pièces que le loup
def quadrupede(nom, pl, modele_i, corps_i, tetes, pattes, queue_i, E, S, cou, fl=(90, 90), fq=40, piv_queue=(0.1, 0.15), loin=0.62, extra_tete=None, tete_modele=0, queue_pos=None, dtete=(0, 0)):
    mod = lire(pl, modele_i); Pc = placer(mod, lire(pl, corps_i), E); s = Pc['s']; E1 = [s * 0.92, s * 0.96, s, s * 1.04, s * 1.08]
    pl_t = [placer(mod, lire(pl, tetes[tete_modele]), E1)]
    pl_t[0]['x'] += dtete[0]; pl_t[0]['y'] += dtete[1]
    if tete_modele: pl_t[0]['P'] = echelle(lire(pl, tetes[0]), s)
    places = {'corps': Pc}
    # pattes : avant proche, avant loin, arrière proche, arrière loin (les deux d'une paire ne se posent pas au même endroit)
    pp = {}
    for cle, im in pattes:
        exc = [(v['x'], v['y'], v['P'].shape[1], v['P'].shape[0]) for k, v in pp.items() if k.split()[1] == cle.split()[1]]
        pp[cle] = placer(mod, im, E1, exc)
    parts = []
    sol = max(v['y'] + v['P'].shape[0] for v in pp.values()) - 6
    for cle, v in pp.items():
        P = fondre(detourer(v['P']), 'haut', fl[0] * s)
        lo = 'loin' in cle; P = assombrir(P, loin) if lo else P
        piv = [v['x'] + P.shape[1] * 0.5, v['y'] + min(60, P.shape[0] * 0.14)]
        parts.append((cle, P, v['x'], v['y'], piv, 'corps', (6 if 'avant' in cle else 7) if lo else (22 if 'avant' in cle else 23)))
    C = fondre(detourer(Pc['P']), 'bas', 20)
    cx, cy = Pc['x'] + C.shape[1] * 0.5, Pc['y'] + C.shape[0] * 0.5
    parts.append(('corps', C, Pc['x'], Pc['y'], [cx, cy], 'racine', 20))
    if queue_i is not None:
        q = placer(mod, lire(pl, queue_i), E1); Q = detourer(q['P'])
        if queue_pos: q['x'] = int(Pc['x'] + C.shape[1] * queue_pos[0]); q['y'] = int(Pc['y'] + C.shape[0] * queue_pos[1])
        parts.append(('queue', Q, q['x'], q['y'], [q['x'] + Q.shape[1] * piv_queue[0], q['y'] + Q.shape[0] * piv_queue[1]], 'corps', 21))
    t = pl_t[0]; T0 = fondre(detourer(t['P']), 'droite', fl[1] * s)
    piv_t = [t['x'] + T0.shape[1] * cou[0], t['y'] + T0.shape[0] * cou[1]]
    parts.append(('tete calme', T0, t['x'], t['y'], piv_t, 'corps', 30))
    if len(tetes) > 1:
        T1 = lire(pl, tetes[1])
        if extra_tete: T1 = extra_tete(T1)
        T1 = fondre(detourer(echelle(T1, s)), 'droite', fl[1] * s)
        # même cou : alignée sur la tête calme par le bord droit et le haut
        parts.append(('tete cri', T1, t['x'] + T0.shape[1] - T1.shape[1], t['y'] + (T0.shape[0] - T1.shape[0]) // 2, piv_t, 'corps', 31))
    return construire(nom, S, {'profil': (int(sol), int(cx), 'gauche', parts)})

PR = 'Asset marionette animaux renard'
quadrupede('Renard', PR, 2, 3, [0, 1], [('patte avant', lire(PR, 5)), ('patte avant loin', lire(PR, 6)), ('patte arriere', lire(PR, 7)), ('patte arriere loin', lire(PR, 8))], 4,
           np.linspace(0.8, 1.2, 9), 0.34, (0.82, 0.72), fl=(70, 70), piv_queue=(0.06, 0.1), queue_pos=(0.93, 0.02))
PB = 'Asset marionette animaux badger'
quadrupede('Blaireau', PB, 1, 2, [0, 3], [('patte avant', lire(PB, 6)), ('patte avant loin', lire(PB, 7)), ('patte arriere', lire(PB, 4)), ('patte arriere loin', lire(PB, 5))], None,
           np.linspace(0.75, 1.15, 9), 0.3, (0.12, 0.62), fl=(70, 60))
PO = 'Asset marionette animaux ours'
def gueule(T):   # la tête gueule ouverte : on lui recolle sa mâchoire du bas (pièce séparée sur la planche)
    m = lire(PO, 8); o = cv2.copyMakeBorder(T, 0, 160, 0, 0, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)); x, y = T.shape[1] - m.shape[1] - 6, T.shape[0] - 175
    a = m[:, :, 3:] / 255; reg = o[y:y + m.shape[0], x:x + m.shape[1]].astype(np.float32)
    reg[:, :, :3] = reg[:, :, :3] * (1 - a) + m[:, :, :3] * a; reg[:, :, 3] = np.maximum(reg[:, :, 3], m[:, :, 3]); o[y:y + m.shape[0], x:x + m.shape[1]] = reg.astype(np.uint8); return rogner(o)
quadrupede('Ours', PO, 2, 0, [1, 3], [('patte avant', lire(PO, 7)), ('patte avant loin', lire(PO, 6)), ('patte arriere', lire(PO, 4)), ('patte arriere loin', lire(PO, 5))], None,
           np.linspace(0.42, 0.8, 12), 0.4, (0.18, 0.7), fl=(110, 90), extra_tete=gueule)
PL_ = 'Asset marionette animaux lapin'
hind = composantes(lire(PL_, 6))
quadrupede('Lapin', PL_, 2, 3, [0, 1], [('patte avant', lire(PL_, 5)), ('patte avant loin', lire(PL_, 4)), ('patte arriere', hind[-1]), ('patte arriere loin', hind[0])], None,
           np.linspace(0.5, 0.85, 10), 0.26, (0.72, 0.8), fl=(60, 70), tete_modele=1, dtete=(95, 30))
PH = 'Asset marionette animaux hérisson'
quadrupede('Herisson', PH, 2, 1, [0], [('patte avant', lire(PH, 3)), ('patte avant loin', lire(PH, 6)), ('patte arriere', lire(PH, 4)), ('patte arriere loin', lire(PH, 7))], None,
           np.linspace(0.55, 0.9, 10), 0.26, (0.85, 0.7), fl=(30, 60), dtete=(26, 0))
# poses statiques du hérisson (images seules)
for k, i in enumerate([5, 8, 9, 10], 1):
    d = os.path.join(OUT, 'herisson', 'poses'); os.makedirs(d, exist_ok=True)
    im = detourer(echelle(lire(PH, i), 0.45)); Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA)).save(os.path.join(d, f'pose {k}.webp'), quality=86, method=5)

# ------------------------------------------------------------ CERF : la planche est le cerf monté, découpé par des traits blancs.
# On efface les traits, on rebouche, puis on le recoupe en pièces de marionnette : corps (cou et tête compris), tête, bois, quatre pattes, queue.
src = cv2.imread(os.path.join(PL, 'perso', 'Asset marionette animaux cerf.png'), cv2.IMREAD_UNCHANGED)
c = src.copy(); rgb = c[:, :, :3].astype(np.int32); a = c[:, :, 3]
blanc = (((rgb.min(axis=2) > 140) & (rgb.max(axis=2) - rgb.min(axis=2) < 55)) | ((a > 0) & (a < 200))) & (a > 0)
c[:, :, 3] = np.where(blanc, 0, a)
haut = np.zeros(a.shape, bool); haut[:int(a.shape[0] * 0.12)] = True; c[:, :, 3] = np.where(haut & (rgb.max(axis=2) < 40), 0, c[:, :, 3])
corpsm = (c[:, :, 3] > 40).astype(np.uint8); ferme = cv2.morphologyEx(corpsm, cv2.MORPH_CLOSE, np.ones((71, 71), np.uint8))
trou = ((ferme > 0) & (corpsm == 0)).astype(np.uint8) * 255
rebouche = cv2.inpaint(c[:, :, :3], trou, 9, cv2.INPAINT_TELEA)
C = np.dstack([np.where(trou[:, :, None] > 0, rebouche, c[:, :, :3]), np.where(trou > 0, 255, c[:, :, 3])]).astype(np.uint8)
# bois : les deux pièces du haut (composantes au-dessus de la tête), le reste = la bête
n, lab, st, _ = cv2.connectedComponentsWithStats((C[:, :, 3] > 40).astype(np.uint8), 8)
gros = np.argsort(-st[1:, 4]) + 1; bete = gros[0]
bois = [i for i in gros if st[i, 1] < 520 and st[i, 1] + st[i, 3] < 800 and st[i, 4] > 1500]
corpsids = [i for i in gros if i not in bois and st[i, 4] > 1500]
B = C.copy(); B[:, :, 3] = np.where(np.isin(lab, corpsids), B[:, :, 3], 0)
cv2.imwrite(os.path.join(APE, 'cerf rebouche.png'), cv2.resize(np.dstack([B[:, :, :3], B[:, :, 3]]), (960, 540)))
ys, xs = np.where(B[:, :, 3] > 40); bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max(), ys.max()
VENTRE = 1450   # ligne du ventre sur la planche : au-dessous, les pattes
def morceau(x0, y0, x1, y1, base=B):
    o = base[y0:y1, x0:x1].copy(); return o
corps = B.copy(); corps[VENTRE + 40:] = 0
pattes_c = []
for (x0, x1, nomp, lo) in [(1080, 1330, 'patte avant loin', True), (1360, 1660, 'patte avant', False), (2300, 2660, 'patte arriere', False), (2660, 3080, 'patte arriere loin', True)]:
    m = B.copy(); m[:VENTRE - 60] = 0; m[:, :x0] = 0; m[:, x1:] = 0; pattes_c.append((nomp, lo, m))
# tête (et cou) : à gauche de la ligne du cou
cou_x = 1150
tete = corps.copy(); tete[:, cou_x:] = 0; tete[1150:] = 0; corps2 = corps.copy(); corps2[:1150, :cou_x - 60] = 0
bois.sort(key=lambda i: st[i, 0])
for k, i in enumerate(bois):   # le bois de gauche est sur la tête ; l'autre, posé à part sur la planche, va derrière lui (assombri)
    m = C.copy(); m[:, :, 3] = np.where(lab == i, m[:, :, 3], 0)
    if k > 0:
        m = cv2.warpAffine(m, np.float32([[1, 0, -300], [0, 1, -125]]), (m.shape[1], m.shape[0])); m = assombrir(m, 0.72)
        tete[:, :, :3] = np.where((m[:, :, 3:] > 0) & (tete[:, :, 3:] < 40), m[:, :, :3], tete[:, :, :3]); tete[:, :, 3] = np.maximum(tete[:, :, 3], m[:, :, 3])
    else:
        tete[:, :, 3] = np.maximum(tete[:, :, 3], m[:, :, 3]); tete[:, :, :3] = np.where(m[:, :, 3:] > 0, m[:, :, :3], tete[:, :, :3])
def boite(im):
    ys, xs = np.where(im[:, :, 3] > 20); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
parts = []
x0, y0, x1, y1 = boite(corps2); parts.append(('corps', fondre(corps2[y0:y1, x0:x1], 'bas', 30), x0, y0, [x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.6], 'racine', 20))
x0, y0, x1, y1 = boite(tete); T = fondre(tete[y0:y1, x0:x1], 'droite', 60); parts.append(('tete calme', T, x0, y0, [cou_x - 40, 1120], 'corps', 30))
sol = 0
for nomp, lo, m in pattes_c:
    x0, y0, x1, y1 = boite(m); P = fondre(m[y0:y1, x0:x1], 'haut', 80); P = assombrir(P, 0.62) if lo else P; sol = max(sol, y1)
    parts.append((nomp, P, x0, y0, [x0 + (x1 - x0) * 0.5, y0 + 50], 'corps', (6 if 'avant' in nomp else 7) if lo else (22 if 'avant' in nomp else 23)))
construire('Cerf', 0.24, {'profil': (int(sol - 8), int((bx0 + bx1) / 2), 'gauche', parts)})

# ------------------------------------------------------------ SQUELETTE MINEUR (profil, regard à gauche) : casque, crâne, torse, bras plié au coude, main, jambe pliée au genou ; pioche à part
PS = 'Asset marionette ennemis - squelette cave'
mod = lire(PS, 2); E = np.linspace(0.36, 0.62, 14)
pc = placer(mod, lire(PS, 0), E); s = pc['s']; E1 = [s * 0.94, s, s * 1.06]
pt = placer(mod, lire(PS, 5), E1); pj = placer(mod, lire(PS, 1), E1); pb = placer(mod, lire(PS, 3), E1); pm = placer(mod, lire(PS, 6), E1)
def couper(v, frac, recouvre=0.03):   # coupe une pièce en deux (haut, bas) à une hauteur donnée, avec un petit recouvrement
    P = v['P']; yc = int(P.shape[0] * frac); r = int(P.shape[0] * recouvre)
    H_ = P.copy(); H_[yc + r:] = 0; B_ = P.copy(); B_[:yc - r] = 0
    return (H_, v['x'], v['y']), (B_[yc - r:], v['x'], v['y'] + yc - r), v['y'] + yc
(bh, bhx, bhy), (bb, bbx, bby), ycoude = couper(pb, 0.47); (jh, jhx, jhy), (jb, jbx, jby), ygenou = couper(pj, 0.5)
def axe_x(im, y):   # milieu de la pièce opaque à une hauteur
    row = np.where(im[max(0, min(im.shape[0] - 1, y)), :, 3] > 60)[0]; return row.mean() if len(row) else im.shape[1] / 2
epaule = [bhx + axe_x(bh, 10), bhy + 14]; coude = [bhx + axe_x(bh, ycoude - bhy), ycoude]; hanche = [jhx + axe_x(jh, 14), jhy + 18]; genou = [jhx + axe_x(jh, ygenou - jhy), ygenou]
poignet = [pm['x'] + pm['P'].shape[1] * 0.5, pm['y'] + 8]
cou = [pt['x'] + pt['P'].shape[1] * 0.62, pt['y'] + pt['P'].shape[0] * 0.92]
sol = pj['y'] + pj['P'].shape[0] - 4
D = 34   # décalage des membres de l'autre côté
parts = [
    ('cuisse loin', assombrir(jh, 0.55), jhx + D, jhy, [hanche[0] + D, hanche[1]], 'bassin', 4), ('tibia loin', assombrir(jb, 0.55), jbx + D, jby, [genou[0] + D, genou[1]], 'cuisse loin', 5),
    ('bras loin', assombrir(bh, 0.55), bhx + D, bhy, [epaule[0] + D, epaule[1]], 'torse', 6), ('avant bras loin', assombrir(bb, 0.55), bbx + D, bby, [coude[0] + D, coude[1]], 'bras loin', 7),
    ('main loin', assombrir(pm['P'], 0.55), pm['x'] + D, pm['y'], [poignet[0] + D, poignet[1]], 'avant bras loin', 8),
    ('bassin', np.zeros((2, 2, 4), np.uint8), int(hanche[0]), int(hanche[1]), hanche, 'racine', 1),
    ('torse', pc['P'], pc['x'], pc['y'], hanche, 'bassin', 20),
    ('cuisse', jh, jhx, jhy, hanche, 'bassin', 22), ('tibia', jb, jbx, jby, genou, 'cuisse', 23),
    ('tete', pt['P'], pt['x'], pt['y'], cou, 'torse', 30),
    ('bras', bh, bhx, bhy, epaule, 'torse', 40), ('avant bras', bb, bbx, bby, coude, 'bras', 41), ('main', pm['P'], pm['x'], pm['y'], poignet, 'avant bras', 42),
]
construire('Squelette mineur', 0.42, {'profil': (int(sol), int(hanche[0]), 'gauche', parts)})
d = os.path.join(OUT, 'squelette-mineur'); p = detourer(echelle(lire(PS, 4), s * 0.42)); Image.fromarray(cv2.cvtColor(p, cv2.COLOR_BGRA2RGBA)).save(os.path.join(d, 'pioche.webp'), quality=88, method=5)
with open(os.path.join(d, 'paquet leger.js'), 'a') as f:
    buf = io.BytesIO(); Image.fromarray(cv2.cvtColor(p, cv2.COLOR_BGRA2RGBA)).save(buf, 'WEBP', quality=88); f.write('window.PIOCHE_SQUELETTE="data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode() + '";\n')

# ------------------------------------------------------------ NOMÈNE, la fée : profil (vole, regard à gauche), face, et dos (fabriqué)
PN = 'Asset marionette compagnons - fée nomène, vue de côte'
mod = lire(PN, 2); E = np.linspace(0.85, 1.15, 13)
ph = placer(mod, lire(PN, 1), E); s = ph['s']; E1 = [s * 0.95, s, s * 1.05]
pr = placer(mod, lire(PN, 3), E1); pa = placer(mod, lire(PN, 4), E1); pmn = placer(mod, lire(PN, 5), E1); pw = placer(mod, lire(PN, 0), E1)
pj1 = placer(mod, lire(PN, 6), E1); pj2 = dict(pj1, x=pj1['x'] + 46, y=pj1['y'] - 8)   # l'autre jambe, juste derrière
taille = [pr['x'] + pr['P'].shape[1] * 0.5, pr['y'] + pr['P'].shape[0] * 0.12]; cou = [ph['x'] + ph['P'].shape[1] * 0.32, ph['y'] + ph['P'].shape[0] * 0.92]
dos_aile = [pw['x'] + 30, pw['y'] + pw['P'].shape[0] * 0.42]
jl, jp = sorted([pj1, pj2], key=lambda v: v['x'])
BX, BY = int(pr['x'] + pr['P'].shape[1] * 0.36), int(pr['y'] + pr['P'].shape[0] * 0.03)
sol = max(jl['y'] + jl['P'].shape[0], jp['y'] + jp['P'].shape[0])
parts = [
    ('aile loin', assombrir(pw['P'], 0.7), pw['x'] - 50, pw['y'] - 20, [dos_aile[0] - 50, dos_aile[1] - 20], 'robe', 2),
    ('aile', pw['P'], pw['x'], pw['y'], dos_aile, 'robe', 3),
    ('jambe loin', assombrir(jp['P'], 0.75), jp['x'], jp['y'], [jp['x'] + jp['P'].shape[1] * 0.5, jp['y'] + 10], 'robe', 8),
    ('jambe', jl['P'], jl['x'], jl['y'], [jl['x'] + jl['P'].shape[1] * 0.5, jl['y'] + 10], 'robe', 9),
    ('robe', pr['P'], pr['x'], pr['y'], taille, 'racine', 20),
    ('tete', ph['P'], ph['x'], ph['y'], cou, 'robe', 30),
    ('bras', pa['P'], BX, BY, [BX + pa['P'].shape[1] * 0.5, BY + 12], 'robe', 32),
    ('main', pmn['P'], BX + (pa['P'].shape[1] - pmn['P'].shape[1]) // 2, BY + pa['P'].shape[0] - 14, [BX + pa['P'].shape[1] * 0.5, BY + pa['P'].shape[0] - 8], 'bras', 33),
]
vue_profil = (int(sol), int(taille[0]), 'gauche', parts)
PF = 'Asset marionette compagnons - fée nomène, vue de face'
mod = lire(PF, 1); E = np.linspace(0.85, 1.15, 13)
fh = placer(mod, lire(PF, 0), E); s = fh['s']; E1 = [s * 0.95, s, s * 1.05]
fr = placer(mod, lire(PF, 2), E1); fbg = placer(mod, lire(PF, 3), E1); fbd = placer(mod, lire(PF, 4), E1); fmg = placer(mod, lire(PF, 5), E1); fmd = placer(mod, lire(PF, 6), E1)
fag = placer(mod, lire(PF, 7), E1); fad = placer(mod, lire(PF, 8), E1); fjg = placer(mod, lire(PF, 9), E1); fjd = placer(mod, lire(PF, 10), E1)
tf = [fr['x'] + fr['P'].shape[1] * 0.5, fr['y'] + fr['P'].shape[0] * 0.15]; cf = [fh['x'] + fh['P'].shape[1] * 0.45, fh['y'] + fh['P'].shape[0] * 0.93]
solf = max(fjg['y'] + fjg['P'].shape[0], fjd['y'] + fjd['P'].shape[0])
def mb(v, fx, fy): return [v['x'] + v['P'].shape[1] * fx, v['y'] + v['P'].shape[0] * fy]
# les ailes (une de chaque côté) : celle de gauche de l'image = côté G du personnage pour le moteur (+ = vers l'extérieur)
faces = [
    ('aile G', fag['P'], fag['x'], fag['y'], mb(fag, 0.95, 0.45), 'robe', 2), ('aile D', fad['P'], fad['x'], fad['y'], mb(fad, 0.05, 0.45), 'robe', 3),
    ('jambe G', fjg['P'], fjg['x'], fjg['y'], mb(fjg, 0.5, 0.03), 'robe', 8), ('jambe D', fjd['P'], fjd['x'], fjd['y'], mb(fjd, 0.5, 0.03), 'robe', 9),
    ('robe', fr['P'], fr['x'], fr['y'], tf, 'racine', 20),
    ('bras G', fbg['P'], fbg['x'], fbg['y'], mb(fbg, 0.6, 0.06), 'robe', 22), ('main G', fmg['P'], fmg['x'], fmg['y'], mb(fmg, 0.5, 0.08), 'bras G', 23),
    ('bras D', fbd['P'], fbd['x'], fbd['y'], mb(fbd, 0.4, 0.06), 'robe', 22), ('main D', fmd['P'], fmd['x'], fmd['y'], mb(fmd, 0.5, 0.08), 'bras D', 23),
    ('tete', fh['P'], fh['x'], fh['y'], cf, 'robe', 30),
]
vue_face = (int(solf), int(tf[0]), None, faces)
# dos (fabriqué) : la capuche vue de derrière = la capuche de face dont le visage est recouvert par ses cheveux et le tricot ;
# les ailes passent devant le corps ; robe et bras assombris (le dos est à l'ombre)
T = fh['P'].copy(); h_, w_ = T.shape[:2]; yy, xx = np.mgrid[0:h_, 0:w_]
visage = ((((xx - w_ * 0.44) / (w_ * 0.36)) ** 2 + ((yy - h_ * 0.62) / (h_ * 0.42)) ** 2) < 1) & (T[:, :, 3] > 20)
cheveux = T[int(h_ * 0.55):int(h_ * 0.75), int(w_ * 0.12):int(w_ * 0.26), :3]; cheveux = cv2.resize(cheveux, (w_, h_)); cheveux = cv2.GaussianBlur(cheveux, (0, 0), 3)
tricot = T[int(h_ * 0.05):int(h_ * 0.25), int(w_ * 0.3):int(w_ * 0.65), :3]; tricot = cv2.resize(tricot, (w_, h_))
bande = T[int(h_ * 0.1):int(h_ * 0.22), int(w_ * 0.3):int(w_ * 0.62), :3]; tricot = np.tile(bande, (int(np.ceil(h_ / bande.shape[0])) + 1, int(np.ceil(w_ / bande.shape[1])) + 1, 1))[:h_, :w_]
m = cv2.GaussianBlur(visage.astype(np.float32), (0, 0), 6)[:, :, None]
T[:, :, :3] = (T[:, :, :3] * (1 - m) + tricot * m * 0.8).astype(np.uint8); T = T[:, ::-1].copy()
dos = [
    ('jambe G', assombrir(fjg['P'], 0.8), fjg['x'], fjg['y'], mb(fjg, 0.5, 0.03), 'robe', 8), ('jambe D', assombrir(fjd['P'], 0.8), fjd['x'], fjd['y'], mb(fjd, 0.5, 0.03), 'robe', 9),
    ('robe', assombrir(fr['P'], 0.78), fr['x'], fr['y'], tf, 'racine', 20),
    ('bras G', assombrir(fbg['P'], 0.75), fbg['x'], fbg['y'], mb(fbg, 0.6, 0.06), 'robe', 22), ('main G', assombrir(fmg['P'], 0.75), fmg['x'], fmg['y'], mb(fmg, 0.5, 0.08), 'bras G', 23),
    ('bras D', assombrir(fbd['P'], 0.75), fbd['x'], fbd['y'], mb(fbd, 0.4, 0.06), 'robe', 22), ('main D', assombrir(fmd['P'], 0.75), fmd['x'], fmd['y'], mb(fmd, 0.5, 0.08), 'bras D', 23),
    ('tete', T, fh['x'], fh['y'], [fh['x'] + w_ - cf[0] + fh['x'], cf[1]], 'robe', 30),
    ('aile G', fag['P'], fag['x'], fag['y'], mb(fag, 0.95, 0.45), 'robe', 40), ('aile D', fad['P'], fad['x'], fad['y'], mb(fad, 0.05, 0.45), 'robe', 41),
]
dos[7] = ('tete', T, fh['x'], fh['y'], [fh['x'] + (w_ - (cf[0] - fh['x'])), cf[1]], 'robe', 30)
construire('Nomene', 0.34, {'profil': vue_profil, 'face': vue_face, 'dos': (int(solf), int(tf[0]), None, dos)})

# ------------------------------------------------------------ LE PASSEUR (assis dans sa barque, regard à gauche) : corps assis, capuche, bras qui rame
PP = 'Asset marionette personnage - taxi bateau'
mod = lire(PP, 4); E = np.linspace(0.85, 1.2, 15)
pcp = placer(mod, lire(PP, 6), E); s = pcp['s']; E1 = [s * 0.92, s, s * 1.08]
pcap = placer(mod, lire(PP, 3), E1); pbr = placer(mod, lire(PP, 2), E1)
sol = pcp['y'] + pcp['P'].shape[0] - 10
epaule = [pbr['x'] + pbr['P'].shape[1] * 0.78, pbr['y'] + pbr['P'].shape[0] * 0.1]
parts = [
    ('corps', pcp['P'], pcp['x'], pcp['y'], [pcp['x'] + pcp['P'].shape[1] * 0.55, sol - 40], 'racine', 20),
    ('capuche', pcap['P'], pcap['x'], pcap['y'], [pcap['x'] + pcap['P'].shape[1] * 0.55, pcap['y'] + pcap['P'].shape[0] * 0.9], 'corps', 30),
    ('bras', pbr['P'], pbr['x'], pbr['y'], epaule, 'corps', 40),
]
construire('Passeur', 0.36, {'profil': (int(sol), int(pcp['x'] + pcp['P'].shape[1] * 0.5), 'gauche', parts)})

# ------------------------------------------------------------ oiseaux et papillons : images d'animation (vol)
PO2 = 'Asset marionette animaux fivers oiseau à animer'; d = os.path.join(OUT, 'oiseaux'); os.makedirs(d, exist_ok=True)
ois = {}
for esp, ids in [('pie', [1, 2, 0, 3, 4]), ('hirondelle', [5, 6, 7, 8]), ('pigeon', [9, 10, 11, 12, 13])]:
    ois[esp] = []
    for k, i in enumerate(ids):
        im = detourer(rogner(lire(PO2, i))); im = echelle(im, min(1, 260 / max(im.shape[:2]))); f = f'{esp} {k + 1}.webp'
        Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA)).save(os.path.join(d, f), quality=85, method=5); ois[esp].append(f)
PP2 = 'Asset marionette animaux divers papillion a animer'; pap = {}
# trois espèces : ailes déployées vues de dessus (on fait battre les ailes en écrasant l'image), et quelques vues de profil
for esp, ids in [('clair', [2, 3, 18, 13, 16]), ('jaune', [19, 22, 32, 25, 29]), ('orange', [40, 42, 51, 43, 47])]:
    pap[esp] = []
    for k, i in enumerate(ids):
        im = lire(PP2, i)
        if im is None: continue
        im = detourer(rogner(im)); im = echelle(im, min(1, 160 / max(im.shape[:2]))); f = f'papillon {esp} {k + 1}.webp'
        Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA)).save(os.path.join(d, f), quality=85, method=5); pap[esp].append(f)
json.dump({'oiseaux': ois, 'papillons': pap}, open(os.path.join(d, 'images.json'), 'w'), ensure_ascii=False, indent=1)

# ------------------------------------------------------------ planche des marionnettes (pour Louenn)
from PIL import ImageDraw, ImageFont
f1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', 34)
cases = []
for titre, im in FICHES:
    k = min(560 / im.shape[1], 460 / im.shape[0]); cases.append((titre, cv2.cvtColor(echelle(im, k), cv2.COLOR_BGR2RGB)))
C_, R_ = 4, (len(cases) + 3) // 4; P = Image.new('RGB', (C_ * 600, R_ * 540 + 80), (30, 28, 34)); dr = ImageDraw.Draw(P)
dr.text((20, 20), 'Marionnettes du niveau 3.3 · remontées automatiquement sur les modèles de Louenn', fill=(240, 225, 190), font=f1)
for k, (t, im) in enumerate(cases):
    x, y = (k % C_) * 600, 80 + (k // C_) * 540; P.paste(Image.fromarray(im), (x + 20 + (560 - im.shape[1]) // 2, y + 10 + (460 - im.shape[0]) // 2)); dr.text((x + 20, y + 480), t, fill=(230, 220, 200), font=f1)
P.save(os.path.join(APE, 'Planche des marionnettes 3.3.jpg'), quality=86)
