# la scène des cerfs, instant par instant : python3 tCerf2.py sortie.jpg nombre ecart
import sys; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
from PIL import Image
out=sys.argv[1]; n,e=map(int,sys.argv[2:4])
with session('?zone=cerfs') as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false)'); pg.evaluate('jeu.aller("cerfs", 13000)'); pas(pg,40); placer(pg,13700)
    pg.evaluate("jeu.N.Z.decl.forEach(d=>d.fait=true)"); pg.evaluate("jeu.presse('ArrowRight')")
    for i in range(80):
        pas(pg,10)
        if E(pg)['zoneEtat']['scene']!='avant': break
    pg.evaluate("jeu.relache('ArrowRight')"); F=[]; att=0
    for i in range(n):
        f=f'/home/claude/captures/z/ce {i}.jpg'; capture(pg,f); F.append(f); s=E(pg); print(i, s['zoneEtat']['scene'], s['z'], (s['pensee'] or '')[:30])
        if s['pensee']:
            att+=1
            if att>=2: pg.evaluate('jeu.passerPensee()'); att=0
        pas(pg,e)
        if s['zoneEtat']['scene']=='fini': break
    W=Image.new('RGB',(1920,360*((len(F)+2)//3)))
    for i,f in enumerate(F): im=Image.open(f); im.thumbnail((640,360)); W.paste(im,((i%3)*640,(i//3)*360))
    W.save(out,quality=86); print('err',err[:5])
