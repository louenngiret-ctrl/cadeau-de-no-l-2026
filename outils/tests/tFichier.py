import sys; sys.path.insert(0,'/home/claude/tests')
from base import *
import urllib.parse, base64
with sync_playwright() as pw:
    for f in ['3.3 La traversée de la forêt v0.6.html','3.2 Les cailloux du golem v0.7.html']:
        b,pg,err=ouvrir(pw,'file://'+urllib.parse.quote('/home/claude/sortie/'+f)); ok=attendre(pg,'window.jeuPret === true',240); print(f,'prêt',ok)
        if f.startswith('3.3'):
            pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false)')
            for z,x in (('caverne',26000),('marecages',5200),('cerfs',14300)):
                print(z,pg.evaluate(f'jeu.aller("{z}",{x}).then(()=>"ok")')); pg.evaluate('jeu.pas(90)'); capture(pg,f'/home/claude/captures/z/seul {z}.jpg')
        else: pg.evaluate('jeu.figer(true); jeu.pas(300)'); capture(pg,'/home/claude/captures/z/seul 32.jpg')
        print([e for e in err if 'google' not in e][:6]); b.close()
