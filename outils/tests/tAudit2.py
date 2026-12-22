# audit visuel d'un niveau 2D : python3 tAudit2.py "3.2 Les cailloux du golem" x0 x1 pas sortie
import sys; sys.path.insert(0,'/home/claude/tests')
from base import *
from PIL import Image
import urllib.parse
niv,x0,x1,p,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
srv=serveur()
with sync_playwright() as pw:
    b,pg,err=ouvrir(pw,'http://127.0.0.1:8765/niveaux/'+urllib.parse.quote(niv)+'/index.html'); assert attendre(pg,'window.jeuPret === true',90)
    pg.evaluate('jeu.figer(true); jeu.passerIntro && jeu.passerIntro(); jeu.invincible && jeu.invincible(true); jeu.pas(90); jeu.aide && jeu.aide(false)'); F=[]
    for x in range(x0,x1,p):
        pg.evaluate(f'jeu.placer({x}); jeu.pas(30)')
        for _ in range(4):
            e=pg.evaluate('jeu.etat')
            if e.get('pensee'): pg.evaluate("jeu.passerPensee ? jeu.passerPensee() : (jeu.presse('KeyE'), jeu.pas(2), jeu.relache('KeyE')); jeu.pas(24)")
            elif e.get('choix'): pg.evaluate('jeu.choisir(0); jeu.pas(10)')
            elif e.get('ligne'): pg.evaluate('jeu.passerLigne(); jeu.pas(10)')
        f=f'/home/claude/captures/z/a {x}.jpg'; capture(pg,f); F.append(f)
    for k in range(0,len(F),15):
        G=F[k:k+15]; W=Image.new('RGB',(1920,360*((len(G)+2)//3)))
        for i,f in enumerate(G): im=Image.open(f); im.thumbnail((640,360)); W.paste(im,((i%3)*640,(i//3)*360))
        W.save(f'{out} {k//15}.jpg',quality=84)
    print(len(F),'err',err[:5]); b.close()
srv.terminate()
