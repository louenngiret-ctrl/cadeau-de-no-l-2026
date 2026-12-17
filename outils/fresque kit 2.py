# Kit « La fresque des héros », deuxième passage (v0.2 du niveau 2.3) : fresque gravée sur toute la largeur du mur, armures du couloir,
# passages entre les salles (chaîne de pierre et seuil), tuyaux raccordés, gros baril.
# Usage : python3 "outils/fresque kit 2.py" <éléments découpés> <fresque agrandie x2.png> <Armures du couloir.png> "assets/La fresque des héros"
import sys, os, json, cv2, numpy as np
from PIL import Image
EL, FR, AR, OUT = sys.argv[1:5]; kit = json.load(open(os.path.join(OUT, 'kit.json'), encoding='utf8')); rng = np.random.default_rng(11)
def lire(pl, i): return cv2.imread(os.path.join(EL, pl, f'{i:02d}.png'), cv2.IMREAD_UNCHANGED)
def rogner(c, s=8): ys, xs = np.where(c[:, :, 3] > s); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def lisere(r):
    a = np.clip(r[:, :, 3:4].astype(np.float32) / 255 * 1.15, 0, 1); r[:, :, :3] = (r[:, :, :3] * (a + (1 - a) * 0.6)).astype(np.uint8); return r
def reduire(im, s): return cv2.resize(im, (max(1, round(im.shape[1] * s)), max(1, round(im.shape[0] * s))), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
def ecrire(nom, r, usage, source, q=86):
    r = np.clip(r, 0, 255).astype(np.uint8); Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGRA2RGBA if r.shape[2] == 4 else cv2.COLOR_BGR2RGB)).save(os.path.join(OUT, nom + '.webp'), quality=q, method=5)
    kit['elements'][nom] = {'fichier': nom + '.webp', 'taille': [int(r.shape[1]), int(r.shape[0])], 'usage': usage, 'source': source}; print(nom, r.shape[1::-1])
def bruit(h, w, e):
    n = np.zeros((h, w), np.float32)
    for k in range(4): n += cv2.resize(rng.random((max(2, h // max(1, e >> k)), max(2, w // max(1, e >> k)))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) / 2 ** k
    return (n - n.min()) / (n.max() - n.min())

# ---------------- la fresque : tout le mur. Les traits sont creusés (une arête claire sous chaque trait sombre)
F = cv2.imread(FR)[220:].astype(np.float32); L = F.mean(2); fond = cv2.GaussianBlur(L, (0, 0), 16); creux = np.clip((fond - L) / 34, 0, 1.4); creux = cv2.GaussianBlur(creux, (0, 0), 0.9)
M = np.float32([[1, 0, 3], [0, 1, 4]]); ar = np.clip(cv2.warpAffine(creux, M, (F.shape[1], F.shape[0])) - creux, 0, 1); ar = cv2.GaussianBlur(ar, (0, 0), 0.8)
F = F * (1 - 0.20 * np.clip(creux, 0, 1))[:, :, None] + ar[:, :, None] * np.float32([34, 74, 118])
ecrire('fresque mur', F * 1.04, 'La fresque, sur tout le mur du fond', 'asset Fresque des héros', 80)

# ---------------- armures du couloir des tableaux
A = cv2.imread(AR, cv2.IMREAD_UNCHANGED); n, lab, st, _ = cv2.connectedComponentsWithStats((A[:, :, 3] > 60).astype(np.uint8), connectivity=8)
o = [i for i in range(1, n) if st[i, 4] > 60000]; o.sort(key=lambda i: st[i, 0]); assert len(o) == 4, [tuple(st[i]) for i in o]
for nom, i, sat, val in zip(['armure grise', 'armure jaune', 'armure verte', 'armure bleue'], o, [1, 0.82, 0.95, 0.95], [0.92, 0.82, 1.0, 1.0]):
    x, y, w, h = st[i, :4]; c = A[max(0, y - 4):y + h + 4, max(0, x - 4):x + w + 4].copy()
    hsv = cv2.cvtColor(c[:, :, :3], cv2.COLOR_BGR2HSV).astype(np.float32); hsv[:, :, 1] *= sat; hsv[:, :, 2] *= val; c[:, :, :3] = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
    ecrire(nom, lisere(reduire(rogner(c), 0.62)), 'Armure décorative du couloir des tableaux', 'Armures du couloir', 88)

# ---------------- passages entre les salles : blocs un par un, pris dans le mur de pierre du niveau 1
P = cv2.imread(os.path.join(os.path.dirname(OUT.rstrip('/')), 'Sous-sols de Chad City', 'mur pierre.webp')).astype(np.float32); BW, BH = 204.8, 102.4
def bloc(r, c, w, h, lum=1.0, sat=0.6):   # un bloc taillé : pris dans la photo, chanfrein clair en haut à gauche, sombre en bas à droite
    x = int(round(c * BW + (BW / 2 + 1 if r % 2 else 1))) % 820; y = int(round(r * BH + 2)); b = P[y + 1:y + 99, x + 3:x + 201]
    if rng.random() < 0.5: b = b[:, ::-1]
    b = cv2.resize(b, (w, h), interpolation=cv2.INTER_AREA if w * h < b.shape[0] * b.shape[1] else cv2.INTER_CUBIC); g = b.mean(2, keepdims=True); b = (b * sat + g * (1 - sat)) * lum
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32); d = 7.0; n = bruit(h, w, 24) * 3
    b = b * (1 + 0.26 * np.clip(1 - (Y + n) / d, 0, 1) + 0.14 * np.clip(1 - (X + n) / d, 0, 1) - 0.42 * np.clip(1 - (h - 1 - Y + n) / d, 0, 1) - 0.30 * np.clip(1 - (w - 1 - X + n) / d, 0, 1))[:, :, None]
    a = np.clip((np.minimum(np.minimum(X, w - 1 - X), np.minimum(Y, h - 1 - Y)) + 1.2 - bruit(h, w, 14) * 2.6) / 1.4, 0, 1); return np.dstack([b, a * 255])
def poser(T, b, x, y):
    h, w = b.shape[:2]; a = b[:, :, 3:4] / 255; z = T[y:y + h, x:x + w]; z[:, :, :3] = z[:, :, :3] * (1 - a) + b[:, :, :3] * a; z[:, :, 3:4] = np.maximum(z[:, :, 3:4], a * 255)
# chaîne de pierre (300 px de large, assises longues et courtes qui alternent), répétable en hauteur toutes les 8 assises
W, RH, N = 320, 96, 8; T = np.zeros((RH * N, W, 4), np.float32)
for i in range(N):
    lg = i % 2 == 0; m = 4 if lg else 30; T[i * RH:i * RH + RH, m + 4:W - m - 4, :3] = 34; T[i * RH:i * RH + RH, m + 4:W - m - 4, 3] = 255
    L = W - 2 * m; k = [0.62, 0.38] if lg and i % 4 == 0 else [0.38, 0.62] if lg else [1.0]; x = m
    for f in k: w = int(round(L * f)); poser(T, bloc(int(rng.integers(0, 9)), int(rng.integers(0, 3)), w - 1, RH - 1, 1.12 + rng.random() * 0.14), x + 1, i * RH + 1); x += w
ecrire('chaine pierre', T, 'Chaîne de pierre entre deux salles (répétable en hauteur)', 'mur pierre (niveau 1)', 86)
# seuil : trois rangs de dalles usées en perspective, et leur tranche. Haut = fond du sol (SOL - 112), bas = SOL + 80
Ws, rangs = 380, [(30, 296, 306), (44, 306, 324), (72, 324, 352)]; T = np.zeros((194, Ws, 4), np.float32); y = 0
for j, (h, l0, l1) in enumerate(rangs):
    n = 2 if j % 2 == 0 else 1; R = np.zeros((h * 3, 900, 4), np.float32); R[:, :, :3] = 52; R[:, :, 3] = 255; x = 0
    for f in ([0.56, 0.44] if n == 2 else [1.0]): w = int(900 * f); poser(R, bloc(int(rng.integers(0, 9)), int(rng.integers(0, 3)), w - 4, h * 3 - 3, 1.36 + rng.random() * 0.12, 0.45), x + 2, 1); x += w
    use = 1 + 0.20 * np.exp(-((np.arange(900) - 450) / 210.0) ** 2); R[:, :, :3] = cv2.GaussianBlur(R[:, :, :3], (0, 0), 1.6) * use[None, :, None]   # pierre polie par les pas, plus claire au milieu
    q = np.float32([[Ws / 2 - l0 / 2, 0], [Ws / 2 + l0 / 2, 0], [Ws / 2 + l1 / 2, h], [Ws / 2 - l1 / 2, h]]); Q = cv2.warpPerspective(R, cv2.getPerspectiveTransform(np.float32([[0, 0], [900, 0], [900, h * 3], [0, h * 3]]), q), (Ws, h), flags=cv2.INTER_AREA)
    T[y:y + h] = Q; y += h
for x, w in [(Ws // 2 - 176, 150), (Ws // 2 - 26, 202)]: poser(T, bloc(int(rng.integers(0, 9)), 1, w - 2, 46, 0.92, 0.4), x, y)
T[y - 2:y + 2, Ws // 2 - 176:Ws // 2 + 176, :3] *= 0.55; T[:26, :, :3] *= np.linspace(0.45, 1, 26)[:, None, None]
ecrire('seuil', T, 'Seuil de pierre entre deux salles', 'mur pierre (niveau 1)', 88)

# ---------------- tuyaux : le coude de Louenn, raccourci ou prolongé pour être vraiment raccordé
tu = reduire(rogner(lire('Asset decor salle machine', 8)), 0.6); h, w = tu.shape[:2]; coude, collier, droit = tu[:, :165], tu[:, w - 48:], tu[:, 175:w - 60]
def horizontal(L): b = np.hstack([droit] * (L // droit.shape[1] + 1))[:, :L]; return np.hstack([coude, b, collier])
ecrire('tuyau four', lisere(horizontal(88).astype(np.uint8)), 'Conduit du four, qui entre dans la chaîne de pierre', 'Asset decor salle machine')
H = horizontal(16)[:, ::-1]; hh, hw = H.shape[:2]; ys = np.where(droit[:, 60, 3] > 60)[0]; d = droit[ys.min():ys.max() + 1]; v = cv2.rotate(d, cv2.ROTATE_90_CLOCKWISE)[:, ::-1]; pied = coude[h - 46:]; pied = pied[:, np.where(pied[:, :, 3].max(0) > 60)[0]]
bas = np.where(H[hh - 6, :, 3] > 60)[0]; cx = (bas.min() + bas.max()) // 2; Lv = 560; T = np.zeros((hh + Lv, hw + 60, 4), np.float32); V = np.vstack([v] * (Lv // v.shape[0] + 1))[:Lv]; x = cx - V.shape[1] // 2
def coller(b, x, y): b = b.astype(np.float32); a = b[:, :, 3:4] / 255; z = T[y:y + b.shape[0], x:x + b.shape[1]]; z[:, :, :3] = z[:, :, :3] * (1 - a) + b[:, :, :3] * a; z[:, :, 3:4] = np.maximum(z[:, :, 3:4], a * 255)
coller(V, x, hh - 6 if hh - 6 + Lv <= T.shape[0] else hh); coller(H, 0, 0); coller(pied, max(0, cx - pied.shape[1] // 2), T.shape[0] - 46)
ecrire('tuyau mur', lisere(rogner(T.astype(np.uint8))), 'Conduite qui sort du mur et descend jusqu’au sol', 'Asset decor salle machine')
# ---------------- gros baril couché, à sauter
g = lire('Asset decor salle machine', 6); c = g.copy(); c[:715] = 0; n, lab, st, _ = cv2.connectedComponentsWithStats((c[:, :, 3] > 60).astype(np.uint8), connectivity=8); k = np.argmax(st[1:, 4]) + 1; c[:, :, 3] = np.where(cv2.dilate((lab == k).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0, c[:, :, 3], 0)
c = rogner(c); h0, w0 = c.shape[:2]; c = cv2.warpAffine(cv2.copyMakeBorder(c, 200, 200, 200, 200, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)), cv2.getRotationMatrix2D((w0 / 2 + 200, h0 / 2 + 200), 30, 1), (w0 + 400, h0 + 400), flags=cv2.INTER_CUBIC)
ecrire('baril couche', lisere(reduire(rogner(c, 30), 0.68)), 'Baril rouillé couché : obstacle à sauter', 'Asset decor salle machine', 90)
kit['version'] = 'v2'; json.dump(kit, open(os.path.join(OUT, 'kit.json'), 'w'), indent=1, ensure_ascii=False)
