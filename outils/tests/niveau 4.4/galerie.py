import sys; sys.path.insert(0,'/home/claude/n44/banc')
from banc import *
from PIL import Image,ImageDraw
import io
L=[('A.habitants[%d]'%i,q,t) for i in range(8) for q,t in (('marche',.7),('taille',.7))]+[('A.chevaliers[0]','garde',1),('A.chevaliers[0]','taille',.6),('A.chevaliers[0]','charge',1),('A.V','garde',1),('A.V','taille',.6),('A.W','repos',1),('A.W','invoque',.7),('A.N','fee vole',1),('A.N','fee magie',.3),('A.G[0]','golem marche',1),('A.G[0]','golem frappe',.45),('A.F','x',.5)]
b=Banc('index.html',q='?scene=traversee',qualite=0.5); b.attendre('window.jeuPret||window.jeuErreur',180); I=[]
b.js("()=>{const N=N44;N.son.muet=true;N.S.lissage=4;N.S.dim(1920,1080);N.arreterFils();N.dialogue=null;N.passable=false;N.bandes=N.bandesC=0;N.hud=N.hudC=0;N.voile=N.voileC=0;N.A.mode='cine';N.aide=0;N.A.annonces=[];}")
for a,n,t in L:
    for cap in (0.4,1.2):
        b.js(f"()=>{{const N=N44,A=N.A,o={a};for(const q of A.tous)q.p.visible=false;A.poser(o,0,-540,{cap},{'null' if n=='x' else repr(n)},{{a:.6}});o.etat='rien';o.p.armeVisible=true;if(o.type)A.fantome(o.p,o.type==='H'?0.42:undefined);const h=o.p.taille*(o.p.echelle||1);const V=(x,y,z)=>new THREE.Vector3(x,y,z),y=o.pos.y;N.cam.couper(V(0,y+h*.6,-540+h*2.1),V(0,y+h*.55,-540),36);jeu.pas(Math.round({t}*60));}}"); d=b.js('()=>jeu.image(0.9)'); im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).crop((320,0,960,720)).resize((284,320)); ImageDraw.Draw(im).text((4,2),a+' '+n,fill=(255,255,0)); I.append(im)
n=9; c=Image.new('RGB',(284*n,320*((len(I)+n-1)//n)))
for i,m in enumerate(I): c.paste(m,((i%n)*284,(i//n)*320))
c.save('/tmp/gal.jpg',quality=88); print([x for x in b.err if 'GPU' not in x and '404' not in x][:3]); b.fin()
