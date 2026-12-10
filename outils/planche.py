# Planche de contact d'un kit (pour validation par Louenn)
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]
kit = json.load(open(os.path.join(d, 'kit.json')))
items = [(n, v['fichier']) for n, v in kit['textures'].items()] + [(n, v['fichier']) for n, v in kit['elements'].items()]
C, R = 9, (len(items) + 8) // 9
cw, ch = 300, 330
P = Image.new('RGB', (C * cw, R * ch + 90), (26, 24, 30)); dr = ImageDraw.Draw(P)
f1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', 38); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
dr.text((20, 20), 'Kit « ' + kit['nom'] + ' » · ' + kit['version'] + ' · ' + str(len(items)) + ' éléments', fill=(240, 225, 190), font=f1)
for k, (n, fi) in enumerate(items):
    x, y = (k % C) * cw, 90 + (k // C) * ch
    for yy in range(y + 10, y + 285, 20):
        for xx in range(x + 10, x + 290, 20):
            dr.rectangle([xx, yy, xx + 19, yy + 19], fill=(58, 56, 64) if ((xx - x) // 20 + (yy - y) // 20) % 2 else (46, 44, 52))
    im = Image.open(os.path.join(d, fi)).convert('RGBA'); im.thumbnail((270, 265))
    P.paste(im, (x + 10 + (280 - im.width) // 2, y + 12 + (270 - im.height) // 2), im)
    dr.text((x + 12, y + 292), n, fill=(230, 220, 200), font=f2)
P.save(out, quality=86)
