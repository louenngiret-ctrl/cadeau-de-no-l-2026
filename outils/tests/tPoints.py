# captures à des endroits précis : python3 tPoints.py sortie.jpg zone:x zone:x …
import sys; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
from PIL import Image
out=sys.argv[1]; P=[a.split(':') for a in sys.argv[2:]]
with session() as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false); jeu.donner({torche:true})'); z0=None; F=[]
    for z,x in P:
        if z!=z0: pg.evaluate(f'jeu.aller("{z}", 300)'); pas(pg,30); z0=z
        pg.evaluate(f'window.N33.Z.passerAvant && window.N33.Z.passerAvant({x})'); placer(pg,int(x)); pas(pg,70)
        for _ in range(2):
            if E(pg)['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg,24)
        f=f'/home/claude/captures/z/pt {z} {x}.jpg'; capture(pg,f); F.append(f)
    n=len(F); W=Image.new('RGB',(1920,540*((n+1)//2)))
    for i,f in enumerate(F): im=Image.open(f); im.thumbnail((960,540)); W.paste(im,((i%2)*960,(i//2)*540))
    W.save(out,quality=86); print('err',err[:5])
