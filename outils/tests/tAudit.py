import sys, os; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
from PIL import Image
OUT='/home/claude/captures/audit/'; os.makedirs(OUT, exist_ok=True)
ZONES = sys.argv[1].split(',')
PAS = int(sys.argv[2]) if len(sys.argv) > 2 else 2000
with session() as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false)')
    for z in ZONES:
        L = pg.evaluate(f'(() => {{ const d = window.N33.C.zones.{z}; return d.longueur || d.x1 || 0; }})()')
        pg.evaluate(f'jeu.aller("{z}", 300)'); pas(pg, 30)
        fs = []
        for x in range(400, int(L) - 200, PAS):
            pg.evaluate(f'window.N33.Z.passerAvant && window.N33.Z.passerAvant({x})')
            placer(pg, x); pas(pg, 24)
            if E(pg)['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg, 24); pg.evaluate('jeu.passerPensee()'); pas(pg, 24)
            f = OUT + f'{z} {x:05d}.jpg'; capture(pg, f); fs.append((x, f))
        for i in range(0, len(fs), 6):
            W = Image.new('RGB', (1920, 720)); 
            for j, (x, f) in enumerate(fs[i:i+6]):
                im = Image.open(f); im.thumbnail((640, 360)); W.paste(im, ((j % 3) * 640, (j // 3) * 360))
            W.save(OUT + f'planche {z} {i//6}.jpg', quality=80)
        print(z, len(fs), 'images')
    print('err', err[:5])
