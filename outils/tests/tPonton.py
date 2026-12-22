# l'embarquement, instant par instant : python3 tPonton.py sortie.jpg nombre ecart
import sys; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
from PIL import Image
out=sys.argv[1]; n,e=map(int,sys.argv[2:4])
with session() as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false); jeu.donner({torche:true,nomene:true})'); zone(pg,'marecages',19000)
    pg.evaluate("window.N33.Z.decl.forEach(d=>d.fait=true); window.N33.Z.essai()"); placer(pg,20050); pas(pg,60); touche(pg,'KeyE'); 
    for i in range(200):
        s=E(pg)
        if s['ligne'] and s['ligne'].startswith('Alors'): break
        pas(pg,10)
        if s['ligne']: pas(pg,20); pg.evaluate('jeu.passerLigne()')
    capture(pg,'/home/claude/captures/z/po d.jpg'); pas(pg,30); pg.evaluate('jeu.passerLigne()'); F=[]
    for i in range(n):
        f=f'/home/claude/captures/z/po {i}.jpg'; capture(pg,f); F.append(f); s=E(pg); print(i, s['zone'], s['x'], s['y'], s['z'], s['clip'], s['fondu'])
        pas(pg,e)
        if s['zone']!='marecages': break
    W=Image.new('RGB',(1920,360*((len(F)+2)//3)))
    for i,f in enumerate(F): im=Image.open(f); im.thumbnail((640,360)); W.paste(im,((i%3)*640,(i//3)*360))
    W.save(out,quality=86); print('err',err[:5])
