# la scène de la fontaine, instant par instant : python3 tFontaine.py sortie.jpg nombre ecart [cote]
import sys; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
from PIL import Image
out=sys.argv[1]; n,e=map(int,sys.argv[2:4]); x=int(sys.argv[4]) if len(sys.argv)>4 else 42050
with session() as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false); jeu.donner({torche:true})'); zone(pg,'caverne',40400)
    pg.evaluate("window.N33.Z.decl.forEach(d=>d.fait=true); window.N33.Z.betes&&0"); pg.evaluate("window.N33.Z.ennemis.length=0")
    placer(pg,x); pg.evaluate("jeu.presse('ArrowUp')"); pas(pg,70); pg.evaluate("jeu.relache('ArrowUp')"); pas(pg,10); print(E(pg)['prof'], pg.evaluate("window.N33.Z.invite&&JSON.stringify(window.N33.Z.invite())"))
    touche(pg,'KeyE',4); F=[]
    for i in range(n):
        f=f'/home/claude/captures/z/fo {i}.jpg'; capture(pg,f); F.append(f); s=E(pg); print(i, s['ligne'], s['z'], s['fee'], round(pg.evaluate("window.N33.Z.feeSort?window.N33.Z.feeSort.t:-1"),2))
        pas(pg,e)
        if s['ligne'] and pg.evaluate("!window.N33.Z.feeSort"): pas(pg,20); pg.evaluate('jeu.passerLigne()')
    W=Image.new('RGB',(1920,360*((len(F)+2)//3)))
    for i,f in enumerate(F): im=Image.open(f); im.thumbnail((640,360)); W.paste(im,((i%3)*640,(i//3)*360))
    W.save(out,quality=86); print('err',err[:5])
