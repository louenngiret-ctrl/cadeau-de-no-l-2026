# la scène de l'éboulement, image par image : python3 tEboul.py sortie.jpg pas0 pas1 ecart
import sys; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
from PIL import Image
out=sys.argv[1]; a,b,e=map(int,sys.argv[2:5])
with session() as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.pas(60); jeu.aide(false)'); pg.evaluate('jeu.aller("foret", 55000)'); pas(pg,40)
    pg.evaluate("window.N33.Z.decl.forEach(d=>d.fait=true)"); placer(pg,55700)
    pg.evaluate('jeu.placer(56000)'); F=[]; n=0
    while n<b:
        if n>=a:
            f=f'/home/claude/captures/z/eb {n}.jpg'; capture(pg,f); F.append(f); print(n,pg.evaluate("[window.N33.Z.ebou.etat, +window.N33.Z.ebou.t.toFixed(2), Math.round(window.N33.N?0:0)]"), E(pg)['x'], E(pg)['z'], E(pg)['pensee'])
        pas(pg,e); n+=e
    W=Image.new('RGB',(1920,360*((len(F)+2)//3)))
    for i,f in enumerate(F): im=Image.open(f); im.thumbnail((640,360)); W.paste(im,((i%3)*640,(i//3)*360))
    W.save(out,quality=86); print('err',err[:5])
