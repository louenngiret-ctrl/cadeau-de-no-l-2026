# bras.py : redessine les manches du farfadet (tricot du pull, coudes ronds, poignets côtelés) et range le tout dans « farfadet bras.js »
import numpy as np,cv2,json,base64,io
from PIL import Image
t=np.array(Image.open('pieces_face_torse.png.png').convert('RGBA')).astype('f4')/255; print(t.shape)
# un carré de tricot sans motif, répété en miroir
p=t[395:495,30:110,:3]; a=t[395:495,30:110,3]; print(a.min()); p=cv2.resize(p,(160,200),interpolation=cv2.INTER_CUBIC); p=p/np.maximum(cv2.GaussianBlur(p,(0,0),30),1e-3)*np.float32([.055,.235,.190]); T=np.vstack([np.hstack([p,p[:,::-1]]),np.hstack([p[::-1],p[::-1,::-1]])])
rg=np.random.default_rng(2)
def tricot(h,w): 
    y,x=np.mgrid[0:h,0:w]; b=T[y%T.shape[0],x%T.shape[1]].copy(); m=np.sin(x*2*np.pi/9+np.sin(y*2*np.pi/11)*1.0)*.5+.5; m2=np.sin(y*2*np.pi/11+np.abs(np.sin(x*np.pi/9))*2.4)*.5+.5; return b*(.74+.34*(m*m2))[...,None]
def membre(w,h,L0,L1,cote=0):
    """bras vertical : demi-largeurs L0 en haut, L1 en bas, bouts ronds ; cote = hauteur du poignet"""
    y,x=np.mgrid[0:h,0:w].astype('f4'); cx=w/2; y0=L0+4; y1=h-(6 if cote else L1+4); u=np.clip((y-y0)/(y1-y0),0,1); r=L0+(L1-L0)*u+5*np.sin(u*np.pi); d=np.where(y<y0,np.hypot(x-cx,y-y0)-L0,np.where(y>y1,(np.hypot(x-cx,y-y1)-L1) if not cote else np.maximum(np.abs(x-cx)-L1,y-y1),np.abs(x-cx)-r))
    if cote: serre=np.clip((y-(h-cote))/12,0,1); d=d+serre*7+serre*2.0*np.sin(x*2*np.pi/13)
    al=np.clip(.5-d,0,1); c=tricot(h,w); k=np.clip((x-cx)/np.maximum(r,1),-1,1); vol=(.52+.62*np.sqrt(np.clip(1-(k*.96+.16)**2,0,1))); pli=1-.16*np.exp(-((y-y0-30)/16)**2)*(np.sin(x*.12+1)>0)-.12*np.exp(-((y-y1+cote+22+.25*(x-cx))/10)**2); c=c*(vol*pli)[...,None]
    if cote:
        s=np.clip((y-(h-cote))/6,0,1); co=.62+.55*(np.sin(x*2*np.pi/13)*.5+.5); c=c*(1-s)[...,None]+(np.float32([.050,.215,.172])*(co*vol*1.02)[...,None])*s[...,None]; c*=(1-.35*np.exp(-((y-(h-cote))/4)**2))[...,None]
    im=np.dstack([np.clip(c,0,1)**(1/1.0),al]); return Image.fromarray((im.clip(0,1)*255+.5).astype('u1'),'RGBA')
def url(im,q=88): b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
H=membre(190,384+2*76+8,74,80); A=membre(190,384+84+14,80,60,cote=78)
def tourne(im,jx,jy,ang,miroir):
    """image droite, articulation en (jx,jy) ; rend l'image penchée de ang degrés autour de l'articulation, et la position de celle-ci"""
    if miroir: im=im.transpose(Image.FLIP_LEFT_RIGHT); jx=im.width-jx
    D=1300; g=Image.new('RGBA',(D,D)); g.paste(im,(D//2-jx,D//2-jy)); a=np.array(g).astype('f4'); a[...,:3]*=a[...,3:]/255; g=Image.fromarray(a.astype('u1'),'RGBA'); g=g.rotate(-ang,Image.BICUBIC,center=(D//2,D//2)); b=g.getbbox(); g=g.crop(b); a=np.array(g).astype('f4'); al=np.maximum(a[...,3:]/255,1/255); a[...,:3]=np.where(a[...,3:]>0,a[...,:3]/al,[14,60,48]); return Image.fromarray(a.clip(0,255).astype('u1'),'RGBA'),(D//2-b[0],D//2-b[1])
P={'bras haut G':([299,1737.4],[215.2,2113.6]),'avant bras G':([215.2,2113.6],[140.6,2489.8]),'bras haut D':([895.6,1737.4],[979.5,2113.6]),'avant bras D':([979.5,2113.6],[1054,2489.8])}; out={}
for k,(p,q) in P.items():
    im,jy=(H,80) if 'haut' in k else (A,84); ang=np.degrees(np.arctan2(p[0]-q[0],q[1]-p[1])); g,(jx,jy2)=tourne(im,95,jy,ang,k[-1]=='D'); out[k]=dict(x=round(p[0]-jx,1),y=round(p[1]-jy2,1),w=g.width,h=g.height,image=url(g,86)); print(k,round(ang,1),g.size,len(out[k]['image']))
js="""/* =====================================================================
   NIVEAU 4.4 · les bras du farfadet
   Manches redessinées dans le tricot de son propre pull (épaule et coude ronds, poignet côtelé), pour que le bras se plie sans se casser,
   et mains à la bonne taille. Seule la copie de la marionnette chargée par ce niveau est changée. Fabriqué par « outils/niveau 4.4/bras du farfadet.py ».
   ===================================================================== */
'use strict';
{ const M = window.MARIONNETTES['Gnome de Noel'], B = %s;
  for (const p of M.rig.vues.face.parties) { const b = B[p.id]; if (b) { const c = 'bras 4.4/' + p.id; M.images[c] = b.image; p.image = c; p.x = b.x; p.y = b.y; p.w = b.w; p.h = b.h; } if (p.id === 'main G' || p.id === 'main D') p.defaut = 'poing pouce'; }
  for (const [n, k] of [['plate pouce', 1.5], ['plate tranche', 1.5], ['ouverte paume', 1.5], ['ouverte dos', 1.5], ['poing pouce', 1.42], ['poing cote', 1.42], ['poing paume', 1.42], ['poing dos', 1.42]]) if (M.rig.mains.images[n]) M.rig.mains.images[n].echelle = k;
  // les anciennes mains pointaient vers le poignet : elles se retournaient dans la manche
  for (const n of ['pouce haut', 'pouce bas', 'index', 'paix', 'ok', 'poing', 'poing face', 'pointe', 'doigt']) { const i = M.rig.mains.images[n]; if (i) { i.axe -= 180; i.echelle = n.startsWith('poing') ? 1.12 : 0.95; } } }
"""%json.dumps(out,ensure_ascii=False)
open('/home/claude/depot/niveaux/4.4 Le médaillon des merveilles/farfadet bras.js','w',encoding='utf8').write(js)
