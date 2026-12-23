# Pièces du farfadet nettoyées pour les gros plans : bras à coudes ronds, liserés clairs retirés
import cv2,numpy as np,json,base64,re,os
from scipy import ndimage as nd
SRC='/home/claude/w/src/gnome/Gnome de Noel/'; OUT='/home/claude/w/pieces/'; os.makedirs(OUT,exist_ok=True)
rig=json.load(open('/home/claude/cadeau-de-no-l-2026/marionnettes/gnome-de-noel/rig.json')); P={p['id']:p for p in rig['vues']['face']['parties']}
def lire(f): return cv2.imread(SRC+f,-1)
def defranger(im,ero=2.5,prof=5,flou=0.8):
    a=im[...,3].astype(np.float32)/255; h=np.pad((a>0.5),1)       # bord extérieur : on rentre le contour, on reprend la couleur de l'intérieur
    d=nd.distance_transform_edt(h)[1:-1,1:-1]
    inter=np.pad(d>prof,0); _,(iy,ix)=nd.distance_transform_edt(~inter,return_indices=True)
    c=im[...,:3].copy(); m=d<=prof; src=cv2.GaussianBlur(im[...,:3],(0,0),1.2)
    c[m]=src[iy[m],ix[m]]
    al=np.clip(d-ero+0.5,0,1); al=cv2.GaussianBlur(al.astype(np.float32),(0,0),flou)
    al=np.minimum(al,1); return np.dstack([c,(al*255).round().astype(np.uint8)])
# laine unie prise sur le pull (bas gauche), étendue en miroir
T=lire('pieces/face/torse.png'); laine=T[735:925,90:590,:3]; print('laine',laine.mean((0,1)))
lisse=cv2.GaussianBlur(laine.astype(np.float32),(0,0),18); grain=laine.astype(np.float32)-lisse
def nappe(h,w,graine):
    g=np.vstack([np.hstack([grain,grain[:,::-1]]),np.hstack([grain,grain[:,::-1]])[::-1]]); t=np.tile(g,(h//g.shape[0]+2,w//g.shape[1]+2,1)); r=np.random.default_rng(graine); y,x=r.integers(0,g.shape[0]),r.integers(0,g.shape[1]); return t[y:y+h,x:x+w]
def capsule(h,w,A,ra,B,rb,ss=4):
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); ax,ay=A; bx,by=B; L=np.hypot(bx-ax,by-ay); ux,uy=(bx-ax)/L,(by-ay)/L
    s=(ra-rb)/L; t=((xx-ax)*ux+(yy-ay)*uy); n=np.abs(-(xx-ax)*uy+(yy-ay)*ux); tt=np.clip((t+n*s/np.sqrt(1-s*s))/L,0,1)
    r=ra+(rb-ra)*tt; d=np.hypot(xx-(ax+ux*L*tt),yy-(ay+uy*L*tt))-r; lat=(-(xx-ax)*uy+(yy-ay)*ux)/r; return d,tt,np.clip(lat,-1.2,1.2)
base=np.array([54.,62.,24.])   # vert du pull (b,g,r), recalé dessous
def bras(id,ra,rb,Bid,garde_poignet):
    p=P[id]; q=P[Bid]; m=46; A=np.array(p['pivot']); B=np.array(q['pivot'])
    x0=min(A[0],B[0])-max(ra,rb)-m; x1=max(A[0],B[0])+max(ra,rb)+m; y0=min(A[1],B[1])-ra-m; y1=max(A[1],B[1])+rb+m
    x0,y0=np.floor(x0),np.floor(y0); w,h=int(np.ceil(x1-x0)),int(np.ceil(y1-y0))
    im=lire(p['image']); full=np.zeros((h,w,4),np.uint8); ox,oy=int(round(p['x']-x0)),int(round(p['y']-y0))
    ys=slice(max(0,oy),min(h,oy+im.shape[0])); xs=slice(max(0,ox),min(w,ox+im.shape[1])); full[ys,xs]=im[ys.start-oy:ys.stop-oy,xs.start-ox:xs.stop-ox]
    d,tt,lat=capsule(h,w,A-[x0,y0],ra,B-[x0,y0],rb)
    ref=full[...,:3][full[...,3]>250].reshape(-1,3); med=np.median(ref,0)
    col=nappe(h,w,abs(hash(id))%999)+np.maximum(med,20)
    ombre=1-0.42*np.abs(lat)**2.6; clair=1+0.16*np.exp(-((lat+0.3)/0.38)**2)       # volume du tube de laine
    if not garde_poignet: k=np.clip(tt/0.32,0,1)[...,None]; mod=(ombre*clair)[...,None]*k+(1-k)*1.0     # l'épaule se fond dans le pull
    else: mod=(ombre*clair)[...,None]
    col=col*mod
    if garde_poignet:   # poignet d'origine (côtes du tricot) gardé
        ok=nd.binary_erosion(full[...,3]>250,iterations=7); bas=np.clip((tt-0.70)/0.10,0,1)*cv2.GaussianBlur(ok.astype(np.float32),(0,0),2.0)
        moy=full[...,:3].astype(np.float32); col=col*(1-bas[...,None])+moy*mod**0.35*bas[...,None]
        al0=np.clip(0.5-d,0,1); u=(B-A)/np.linalg.norm(B-A); yy,xx=np.mgrid[0:h,0:w]; proj=(xx-(B[0]-x0))*u[0]+(yy-(B[1]-y0))*u[1]; al=al0*np.clip(0.5-(proj-26+4*np.cos(lat*1.4)*-1),0,1)
        bord=np.clip((proj-10)/14,0,1)[...,None]*0.35; col=col*(1-bord)
    else: al=np.clip(0.5-d,0,1)
    al=cv2.GaussianBlur(al.astype(np.float32),(0,0),0.7)
    o=np.dstack([np.clip(col,0,255),al*255]).round().astype(np.uint8); cv2.imwrite(OUT+id+'.png',o)
    p['x'],p['y'],p['w'],p['h']=float(x0),float(y0),w,h; p['image']='pieces/face/'+id+'.png'; return o
RE=84
faits={}
for c in 'GD':
    faits['bras haut '+c]=bras('bras haut '+c,97,RE,'avant bras '+c,False); faits['avant bras '+c]=bras('avant bras '+c,RE,73,'main '+c,True)
for id in ['torse','bassin','tete','chapeau','pied G','pied D','cou']:
    p=P[id]; im=lire(p['image']); o=defranger(im,*( (2.6,7,0.9) if id in('tete','chapeau') else (2.0,5,0.8))); faits[id]=o; cv2.imwrite(OUT+id+'.png',o); p['image']='pieces/face/'+id+'.png'
mains={}
for g,mi in rig['mains']['images'].items(): mains[g]=defranger(lire(mi['fichier']),1.2,4,0.7)
# écriture des deux paquets (pleine définition pour les films, 60 % pour les jeux)
deb='/* Marionnette « Gnome de Noel », pièces nettoyées (coudes ronds, sans liseré, mains à l endroit) : outils/videos farfadet/pieces.py */\n(window.MARIONNETTES=window.MARIONNETTES||{})["Gnome de Noel"]='; fin_s=';\n'
# axes des anciennes mains : signe inversé dans le rig (main à l'envers) ; corrigé
for g in ['pouce haut','index','paix','ok','poing','poing face','doigt','pouce bas','pointe']: rig['mains']['images'][g]['axe']=-rig['mains']['images'][g]['axe']
for g,mi in rig['mains']['images'].items():
    if mi.get('echelle'): mi['echelle']=1.88
def web(im,k,q):
    if k!=1: im=im.astype(np.float32); a=im[...,3:]/255; pm=np.dstack([im[...,:3]*a,im[...,3]]); pm=cv2.resize(pm,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); a=np.maximum(pm[...,3:]/255,1e-3); im=np.dstack([np.clip(pm[...,:3]/a,0,255),pm[...,3]]).round().astype(np.uint8)
    ok,b=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); return 'data:image/webp;base64,'+base64.b64encode(b).decode()
for nom,k,q in [('paquet film.js',1,93),('paquet theatre.js',0.6,86)]:
    I={}
    for v in rig['vues']['face']['parties']:
        if v.get('image'): I[v['image']]=web(faits[v['id']] if v['id'] in faits else lire(v['image']),k,q)
    vis=rig['vues']['face']['visage']
    for grp in ['bouches','yeux']:
        for e in vis[grp].values(): I[e['image']]=web(lire(e['image']),k,q)
    for o in ['joues','cheveux']:
        if vis.get(o): I[vis[o]['image']]=web(lire(vis[o]['image']),k,q)
    for g,mi in rig['mains']['images'].items(): I[mi['fichier']]=web(mains[g],min(1,k*(1.6 if mi.get('echelle') else 1)),q)
    o2={'rig':rig,'images':I}; s=deb+json.dumps(o2,ensure_ascii=False,separators=(',',':'))+fin_s; open('/home/claude/w/banc/'+nom,'w',encoding='utf8').write(s); print(nom,len(s)//1024,'Ko')
