# angles.py sortie : le chat sous huit angles, en marche et au repos
import sys; sys.path.insert(0,'/home/claude/n44/banc')
from banc import *
from PIL import Image
import io,math
b=Banc('index.html',q='?scene=traversee',qualite=0.667); b.attendre('window.jeuPret||window.jeuErreur',180); print(b.js('window.jeuErreur||""')); L=[]
b.js("()=>{const N=N44;N.son.muet=true;N.S.lissage=4;N.S.dim(1920,1080);N.arreterFils();N.dialogue=null;N.passable=false;N.bandes=N.bandesC=0;N.hud=N.hudC=0;N.voile=N.voileC=0;N.A.mode='cine';N.aide=0;N.A.C.p.visible=N.A.R.p.visible=false;}")
for clip in ('chat marche','chat repos'):
    for k in range(6):
        a=k*math.pi/3.0*(1.0)
        b.js(f"()=>{{const N=N44,A=N.A,c=A.chat;A.poser(c,2,-20,0,'{clip}');c.etat='rien';c.clip='';A.clip(c,'{clip}',{{}},0);const V=(x,y,z)=>new THREE.Vector3(x,y,z),y=c.pos.y;N.cam.couper(V(2+{math.sin(a)}*2.1,y+.75,-20+{math.cos(a)}*2.1),V(2,y+.28,-20),34);jeu.pas(24);}}"); d=b.js('()=>jeu.image(0.92)'); L.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).crop((320,60,960,660)))
c=Image.new('RGB',(640*6//2*1,600*2//2*1)); c=Image.new('RGB',(1920,600))
for i,m in enumerate(L): c.paste(m.resize((320,300)),((i%6)*320,(i//6)*300))
c.save(sys.argv[1],quality=92); print([x for x in b.err if 'GPU' not in x and '404' not in x][:3]); b.fin()
