# clips.py sortie acteur(expr JS) distance hauteurC fov cap  clip:t[:q] …   : poses d'un acteur, vue de face par défaut
import sys,json; sys.path.insert(0,'/home/claude/n44/banc')
from banc import *
from PIL import Image,ImageDraw
import io,math
out,act,D,hc,fov,caps=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),[float(x) for x in sys.argv[6].split(',')]
b=Banc('index.html',q='?scene=traversee',qualite=0.667); b.attendre('window.jeuPret||window.jeuErreur',180); print(b.js('window.jeuErreur||""')); L=[]
b.js("()=>{const N=N44;N.son.muet=true;N.S.lissage=4;N.S.dim(1920,1080);N.arreterFils();N.dialogue=null;N.passable=false;N.bandes=N.bandesC=0;N.hud=N.hudC=0;N.voile=N.voileC=0;N.A.mode='cine';N.aide=0;for(const o of N.A.tous)o.p.visible=false;N.S.poussiere.visible=false;}")
X,Z=0,-540
for a in sys.argv[7:]:
    n,t,*q=a.split(':',2); q=q[0] if q else '{}'
    for cap in caps:
        b.js(f"""()=>{{const N=N44,A=N.A,o={act};A.poser(o,{X},{Z},{cap},'{n}',{q});o.etat='rien';o.clip='';if(o.p.arme3d!==undefined||o.arme)o.p.armeVisible=true;A.clip(o,'{n}',{q},0);const V=(x,y,z)=>new THREE.Vector3(x,y,z),y=o.pos.y;N.cam.couper(V({X},y+{hc}*1.05,{Z}+{D}),V({X},y+{hc},{Z}),{fov});jeu.pas(Math.max(1,Math.round({t}*60)));}}"""); d=b.js('()=>jeu.image(0.92)'); im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).crop((320,0,960,720)); ImageDraw.Draw(im).text((6,4),f'{n} {t} cap{cap}',fill=(255,255,0)); L.append(im)
n=6 if len(L)>8 else 4; c=Image.new('RGB',(426*n,480*((len(L)+n-1)//n)))
for i,m in enumerate(L): c.paste(m.resize((426,480),Image.LANCZOS),((i%n)*426,(i//n)*480))
c.save(out,quality=90); print([x for x in b.err if 'GPU' not in x and '404' not in x][:3]); b.fin()
