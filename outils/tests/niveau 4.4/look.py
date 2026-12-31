# look.py sortie colonnes scene:t[:robot] … : une seule page, plusieurs scènes ; image 1280x720 de chacune
import sys; sys.path.insert(0,'/home/claude/n44/banc')
from banc import *
from PIL import Image,ImageDraw
import io
src=open('/home/claude/n44/banc/jeu.py').read(); js=src[src.index('b.js("""')+8:src.index('"""%(')].replace('%%','%').replace('N.dieu=%s','N.dieu=true')
out,n=sys.argv[1],int(sys.argv[2]); L=[]; b=Banc('index.html',q='?scene=ouverture',qualite=0.667); b.attendre('window.jeuPret||window.jeuErreur',180); e=b.js('window.jeuErreur||""'); e and print(e); b.js(js); b.js('()=>{N44.son.muet=true; N44.S.lissage=4;N44.S.dim(1920,1080);}')
for a in sys.argv[3:]:
    sc,ts=a.split(':'); b.js(f"()=>{{ N44.arreterFils(); N44.dialogue=null; if(N44.S.oterAnneaux) N44.S.oterAnneaux(); N44.A.viderEnnemis(); if(N44.FO) N44.FO.vider(); N44.voile=N44.voileC=0; N44.demarrer('{sc}'); }}"); t=0
    for x in map(float,ts.split(',')):
        b.js(f'()=>jouer({max(1,int((x-t)*60))})'); t=x; d=b.js('()=>jeu.image(0.92)'); im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))); g=ImageDraw.Draw(im); g.rectangle((0,0,110,16),fill=(0,0,0)); g.text((3,2),f'{sc} {x}',fill=(255,255,0)); L.append(im)
w,h=(1280,720) if n<3 else (853,480); c=Image.new('RGB',(w*n,h*((len(L)+n-1)//n)))
for i,m in enumerate(L): c.paste(m.resize((w,h),Image.LANCZOS),((i%n)*w,(i//n)*h))
c.save(out,quality=88); print([x for x in b.err if 'GPU' not in x and '404' not in x][:3]); b.fin()
