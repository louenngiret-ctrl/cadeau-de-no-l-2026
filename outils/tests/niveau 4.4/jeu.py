# jeu.py scene secondes [pas image] : un robot qui avance et frappe
import sys,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from banc import *
from PIL import Image,ImageDraw
import io
sc,mx=sys.argv[1],float(sys.argv[2]); pi=float(sys.argv[3]) if len(sys.argv)>3 else 6; dieu=len(sys.argv)>4 and sys.argv[4]=='dieu'
b=Banc('index.html',q='?scene='+sc,qualite=0.4); b.attendre('window.jeuPret||window.jeuErreur',180); print(b.js('window.jeuErreur||""'))
b.js("""()=>{ window.rob={t:0,coups:0}; const N=N44; N.dieu=%s;
 window.jouer=(n)=>{ for(let i=0;i<n;i++){ const A=N.A,D=N.dialogue,L=D&&D.ligne; if(L&&L.fin&&!L.voix&&!D.o.auto){L.att=(L.att||0)+1;if(L.att>40)N.suivante();} if(N.passable&&!D&&window.sauteFilms){N.passe=true;}
  if(A.mode==='jeu'){ const h=A.h, viv=A.vivants(), B=A.boss; let but=null, pres=null; let d0=1e9; for(const e of viv){const d=Math.hypot(e.pos.x-h.pos.x,e.pos.z-h.pos.z); if(d<d0){d0=d;pres=e;}} 
    let frappe=false; if(pres&&d0<14){but=[pres.pos.x,pres.pos.z]; frappe=d0<2.2;} else if(B&&B.actif&&A.zone){but=[A.zone.x,A.zone.z]; frappe=Math.hypot(A.zone.x-h.pos.x,A.zone.z-h.pos.z)<A.zone.r+1.4;} else but=A.butChat?A.butChat():[0,h.pos.z-10];
    const dx=but[0]-h.pos.x, dz=but[1]-h.pos.z; A.yaw=Math.atan2(dx,dz); const loin=Math.hypot(dx,dz)>1.5;
    jeu[loin&&!frappe?'presse':'relache']('KeyW'); if(!viv.length&&!(B&&B.actif)) jeu.presse('ShiftLeft'); else jeu.relache('ShiftLeft');
    rob.t++; if(frappe&&rob.t%%14===0){jeu.presse('KeyQ');rob.k=2;} else if(rob.k&&--rob.k===0) jeu.relache('KeyQ');
    if(B&&B.actif){ for(const o of B.ondes){const d=Math.hypot(o.x-h.pos.x,o.z-h.pos.z); if(d-o.a.r>0&&d-o.a.r<3.2&&!h.enAir&&Math.random()<.5){jeu.presse('Space');rob.s=3;}} if(rob.s&&--rob.s===0)jeu.relache('Space'); }
    if(h.ondeCd<=0&&viv.length>1&&d0<4){jeu.presse('KeyF');rob.f=3;} if(rob.f&&--rob.f===0)jeu.relache('KeyF'); }
  else { for(const k of ['KeyW','ShiftLeft','KeyQ','Space']) jeu.relache(k); }
  jeu.pas(1); } }; }"""%('true' if dieu else 'false'))
b.js('()=>jeu.pas(1)'); prem=b.etat()['chapitre']; L=[]; t=0; t0=time.time(); dern=''
while t<mx:
    b.js(f'()=>jouer({int(pi*60)})'); t+=pi; e=b.etat(); s=f"{t:.0f} {e['chapitre']} {e['pos']} {e['etatH']} vies{e['vies']} enn{len(e['ennemis'])} {json.dumps(e['boss']) if e['boss'] else ''} {e['fils']}"; print(s[:230])
    d=b.js('()=>jeu.image(0.8)'); im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).resize((640,360)); g=ImageDraw.Draw(im); g.rectangle((0,0,60,13),fill=(0,0,0)); g.text((3,1),f'{t:.1f}',fill=(255,255,0)); L.append(im)
    if e['chapitre']!=prem or len(b.err)>10: break
print(round(time.time()-t0),'s'); n=4; pl=20
for k in range(0,len(L),pl):
    S=L[k:k+pl]; c=Image.new('RGB',(640*n,360*((len(S)+n-1)//n)))
    for i,m in enumerate(S): c.paste(m,((i%n)*640,(i//n)*360))
    c.save(f'/tmp/jeu {sc} {k//pl}.jpg',quality=82)
print('\n'.join(x for x in b.err if 'GPU' not in x and '404' not in x)[:3000]); b.fin()
