# Découpe chaque planche d'assets en éléments séparés (composantes de l'alpha)
import sys, os, glob, json
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
info = {}
for f in sorted(glob.glob(src + '/*/*.png')):
    nom = os.path.splitext(os.path.basename(f))[0]
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
    a = im[:, :, 3]
    k = 4
    small = cv2.resize(a, (a.shape[1] // k, a.shape[0] // k), interpolation=cv2.INTER_AREA)
    m = (small > 20).astype(np.uint8)
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    els = []
    for i in range(1, n):
        x, y, w, h, area = st[i]
        if area < 60: continue
        X, Y, Wd, Hd = x * k, y * k, w * k, h * k
        crop = im[Y:Y + Hd, X:X + Wd]
        # couleur moyenne (texte = presque noir)
        al = crop[:, :, 3] > 128
        if al.sum() == 0: continue
        moy = crop[:, :, :3][al].mean()
        els.append(dict(x=int(X), y=int(Y), w=int(Wd), h=int(Hd), moy=float(moy), aire=int(al.sum())))
    info[nom] = dict(taille=[im.shape[1], im.shape[0]], elements=els)
    # planche numérotée
    th = cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA), (im.shape[1] // k, im.shape[0] // k))
    P = Image.new('RGBA', (th.shape[1], th.shape[0]), (120, 120, 140, 255)); P.alpha_composite(Image.fromarray(th))
    d = ImageDraw.Draw(P)
    for j, e in enumerate(els):
        d.rectangle([e['x'] // k, e['y'] // k, (e['x'] + e['w']) // k, (e['y'] + e['h']) // k], outline=(255, 0, 0), width=3)
        d.text((e['x'] // k + 4, e['y'] // k + 2), str(j), fill=(255, 255, 0), font=ImageFont.load_default(size=36))
    P.convert('RGB').save(os.path.join(out, nom + '.jpg'), quality=75)
json.dump(info, open(os.path.join(out, 'elements.json'), 'w'), indent=1, ensure_ascii=False)
for n, v in info.items(): print(n, len(v['elements']), [(j, e['w'], e['h'], int(e['moy'])) for j, e in enumerate(v['elements'])])
