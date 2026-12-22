import sys; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
import base64
z=sys.argv[1] if len(sys.argv)>1 else 'foret'
with session() as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.pas(60)')
    if z!='foret': pg.evaluate(f'jeu.aller("{z}", 9000)'); pas(pg,40)
    n=pg.evaluate("window.N33.Z.F.couchesPeintes().length")
    for i in range(n):
        d=pg.evaluate("(i)=>{const c=window.N33.Z.F.couchesPeintes()[i].toile, o=document.createElement('canvas'); o.width=1600; o.height=1600*c.height/c.width; const g=o.getContext('2d'); g.fillStyle='#f0f'; g.fillRect(0,0,o.width,o.height); g.drawImage(c,0,0,o.width,o.height); return o.toDataURL('image/jpeg',0.8)}", i)
        open(f'/home/claude/captures/z/couche {i}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
    print(n, err)
