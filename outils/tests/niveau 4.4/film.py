# film.py scene intervalle durée_max [avance] : joue une scène en sautant les attentes de clic, une image toutes les n secondes de jeu
import sys,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from banc import *
from PIL import Image,ImageDraw
import glob,io
sc,pasS,mx=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); av=float(sys.argv[4]) if len(sys.argv)>4 else 0; q=float(sys.argv[5]) if len(sys.argv)>5 else 0.4
b=Banc('index.html',q='?scene='+sc,qualite=q); b.attendre('window.jeuPret||window.jeuErreur',180); print(b.js('window.jeuErreur||""'))
b.js("""()=>{window.auto=(n)=>{for(let i=0;i<n;i++){const D=N44.dialogue,L=D&&D.ligne; if(L&&L.fin&&!L.voix&&!D.o.auto){L.att=(L.att||0)+1; if(L.att>50){N44.suivante();}} jeu.pas(1);}}}""")
if av: b.js(f"()=>auto({int(av*60)})")
L=[]; t0=time.time(); t=av; b.js('()=>jeu.pas(1)'); prem=b.etat()['chapitre']
while t<mx+av:
    b.js(f"()=>auto({int(pasS*60)})"); t+=pasS; e=b.etat()
    if e['chapitre']!=prem: print('fin de',prem,'à',round(t,1),'->',e['chapitre']); break
    d=b.js('()=>jeu.image(0.8)'); im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).resize((640,360)); g=ImageDraw.Draw(im); g.rectangle((0,0,60,13),fill=(0,0,0)); g.text((3,1),f'{t:.1f}',fill=(255,255,0)); L.append(im)
    if len(b.err)>8: break
print('images',len(L),'en',round(time.time()-t0,1),'s',json.dumps(b.etat())[:300])
n=4; pl=20
for k in range(0,len(L),pl):
    S=L[k:k+pl]; c=Image.new('RGB',(640*n,360*((len(S)+n-1)//n)))
    for i,m in enumerate(S): c.paste(m,((i%n)*640,(i//n)*360))
    c.save(f'/tmp/film {sc} {k//pl}.jpg',quality=82)
print('\n'.join(x for x in b.err if 'GPU' not in x and '404' not in x)[:3000]); b.fin()
