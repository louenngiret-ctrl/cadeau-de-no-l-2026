# Découpe des planches de Louenn pour le niveau 3.3 « La traversée de la forêt » (19 déc.)
# Chaque planche → ses éléments (composantes de l'alpha, fragments proches regroupés), + une vue numérotée pour les nommer.
# Usage : python3 "outils/decoupe 3.3.py" <dossier des planches> <dossier de sortie> [rayon de regroupement]
import sys, os, glob, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FONT = ImageFont.load_default(size=40)
for f in sorted(glob.glob(os.path.join(SRC, '**', '*.png'), recursive=True)):
    nom = os.path.splitext(os.path.basename(f))[0]
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
    if im is None or im.ndim < 3 or im.shape[2] < 4: continue
    H, W = im.shape[:2]
    # écriture de la planche (titres en noir) : effacée avant la découpe, dans le haut de la planche et partout où le noir est pur
    noir = (im[:, :, :3].max(axis=2) < 34) & (im[:, :, 3] > 0)
    haut = np.zeros_like(noir); haut[:int(H * (0.09 if 'cave (1)' in nom else 0.13))] = True
    im[:, :, 3] = np.where(noir & haut, 0, im[:, :, 3])
    a = im[:, :, 3]
    k = 4; small = cv2.resize(a, (W // k, H // k), interpolation=cv2.INTER_AREA)
    r = int(sys.argv[3]) if len(sys.argv) > 3 else 5
    m = cv2.dilate((small > 18).astype(np.uint8), np.ones((r, r), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    dos = os.path.join(OUT, nom); os.makedirs(dos, exist_ok=True)
    res = []
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if ar < 25: continue
        X, Y, Wd, Hd = x * k, y * k, w * k, h * k
        msk = cv2.resize((lab == i).astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST)[Y:Y + Hd, X:X + Wd]
        c = im[Y:Y + Hd, X:X + Wd].copy(); c[:, :, 3] = np.where(msk > 0, c[:, :, 3], 0)
        al = c[:, :, 3] > 128
        if al.sum() < 400: continue
        moy = float(c[:, :, :3][al].mean())
        texte = al.sum() < 0.012 * W * H and ((moy < 60 and al.sum() / (Wd * Hd) < 0.35) or moy < 45)   # écriture noire de la planche
        res.append((X, Y, Wd, Hd, c, moy, texte))
    res.sort(key=lambda e: (e[1] // 300, e[0]))
    s = 1600 / max(W, H); pv = Image.fromarray(cv2.cvtColor(cv2.resize(im, (int(W * s), int(H * s))), cv2.COLOR_BGRA2RGBA))
    P = Image.new('RGBA', pv.size, (90, 96, 110, 255)); P.alpha_composite(pv); d = ImageDraw.Draw(P)
    j = 0
    for (X, Y, Wd, Hd, c, moy, texte) in res:
        if texte: continue
        ys, xs = np.where(c[:, :, 3] > 8); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        cv2.imwrite(os.path.join(dos, f'{j:02d}.png'), c)
        d.rectangle([X * s, Y * s, (X + Wd) * s, (Y + Hd) * s], outline=(255, 40, 40), width=3); d.text((X * s + 6, Y * s + 4), str(j), fill=(255, 255, 0), font=FONT, stroke_width=3, stroke_fill=(0, 0, 0))
        print(f'{nom} {j:02d} x={X} y={Y} w={c.shape[1]} h={c.shape[0]} moy={moy:.0f}')
        j += 1
    P.convert('RGB').save(os.path.join(OUT, '_' + nom + '.jpg'), quality=78)
