# Découpe articulée : chaque pièce garde un recouvrement (disque d'articulation, fondu dans le pelage) pour qu'aucun trou n'apparaisse
import cv2, numpy as np, json, base64, os, io
from PIL import Image
def smooth(u): u=np.clip(u,0,1); return u*u*(3-2*u)
def lisser(a, r=1.1):   # bord anti-crénelé d'un masque dur, sans liseré
    a=(a>0).astype(np.uint8); a=cv2.erode(a,np.ones((3,3),np.uint8)); return np.clip(cv2.GaussianBlur(a.astype(np.float32),(0,0),r)*1.0,0,1)
class Decoupe:
    def __init__(s, conv, ech): s.v=conv; s.ech=ech; s.parties=[]; s.images={}
    def P(s,pts): return np.array([[int(round(c)) for c in s.v(*p)] for p in pts])
    def masque(s, forme, poly=None, disques=(), sauf=None):
        m=np.zeros(forme,np.uint8)
        if poly is not None: cv2.fillPoly(m,[s.P(poly)],1)
        else: m[:]=1
        if sauf:
            for q in sauf: cv2.fillPoly(m,[s.P(q)],0)
        for (x,y,r) in disques:
            c=s.v(x,y); cv2.circle(m,(int(c[0]),int(c[1])),int(r*s.k()),1,-1)
        return m>0
    def k(s): a=s.v(0,0);b=s.v(1,0); return b[0]-a[0]
    def piece(s, id, calque, pivot, parent, z, poly=None, disques=(), sauf=None, fondu=None, f=40, sombre=1.0, depl=(0,0), image=None, extra=None, agr=1.0):
        """calque : image RGBA (source) ; fondu : polyligne le long de laquelle la pièce se fond (transparente sur la ligne, pleine à f)"""
        H,W=calque.shape[:2]; m=s.masque((H,W),poly,disques,sauf)&(calque[...,3]>100)
        a=lisser(m)
        if fondu:
            lignes=fondu if isinstance(fondu[0][0],(tuple,list)) else [fondu]
            g=np.ones((H,W),np.uint8)
            for L in lignes: cv2.polylines(g,[s.P(L)],False,0,2)
            d=cv2.distanceTransform(g,cv2.DIST_L2,5); a=a*smooth(d/(f*s.k()))
        im=np.dstack([calque[...,:3],(a*255).astype(np.uint8)])
        if extra: im=extra(im)
        ys,xs=np.where(im[...,3]>4); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; c=im[y0:y1,x0:x1]
        # couleur étendue sous les bords transparents (pas de liseré au redimensionnement) : alpha prémultiplié
        E=s.ech; w,h=max(2,round((x1-x0)*E)),max(2,round((y1-y0)*E)); fa=c[...,3:].astype(np.float32)/255
        pm=cv2.resize(np.dstack([c[...,:3]*fa,fa]).astype(np.float32),(w,h),interpolation=cv2.INTER_AREA); al=pm[...,3:]; rgb=np.where(al>1e-3,pm[...,:3]/np.maximum(al,1e-3),0)
        rgb=np.clip(rgb*sombre,0,255); out=np.dstack([rgb,al*255]).astype(np.uint8)
        nom=f'pieces/profil/{image or id}.webp'
        if nom not in s.images: s.images[nom]=out
        px,py=s.v(*pivot); dx,dy=depl[0]*s.k(),depl[1]*s.k()
        bx,by=px+(x0-px)*agr,py+(y0-py)*agr
        s.parties.append(dict(id=id,image=nom,x=round((bx+dx)*E,1),y=round((by+dy)*E,1),w=round(w*agr,1),h=round(h*agr,1),pivot=[round((px+dx)*E,1),round((py+dy)*E,1)],parent=parent,z=z))
    def copie(s, id, de, parent, z, sombre, depl):   # patte du fond : même photo, plus sombre, décalée
        p=[q for q in s.parties if q['id']==de][0]; im=s.images[p['image']].copy(); im[...,:3]=np.clip(im[...,:3]*np.array(sombre if hasattr(sombre,'__len__') else [sombre]*3),0,255).astype(np.uint8)
        im[...,3]=np.clip(im[...,3].astype(np.float32)*3.2,0,255).astype(np.uint8)   # pas de fondu pour la patte du fond : elle passe derrière le corps
        nom=f'pieces/profil/{id}.webp'; s.images[nom]=im; E=s.ech; dx,dy=depl[0]*s.k()*E,depl[1]*s.k()*E
        s.parties.append(dict(id=id,image=nom,x=round(p['x']+dx,1),y=round(p['y']+dy,1),w=p['w'],h=p['h'],pivot=[round(p['pivot'][0]+dx,1),round(p['pivot'][1]+dy,1)],parent=parent,z=z))
    def ecrire(s, nom, dossier, sol, centre, extra=None, q=86):
        os.makedirs(dossier+'/pieces/profil',exist_ok=True)
        for f in os.listdir(dossier+'/pieces/profil'): os.remove(dossier+'/pieces/profil/'+f)
        E=s.ech; rig={'nom':nom,'format':'marionnette v2','vues':{'profil':{'sol':round(s.v(0,sol)[1]*E,1),'centre':round(s.v(centre,0)[0]*E,1),'parties':s.parties,'regard':'gauche'}},'mains':{'echelle':1,'images':{}}}
        if extra: rig.update(extra)
        ims={}; tot=0
        for n,im in s.images.items():
            b=io.BytesIO(); Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA)).save(b,'WEBP',quality=q,alpha_quality=92,method=6); open(f'{dossier}/{n}','wb').write(b.getvalue()); tot+=len(b.getvalue()); ims[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
        json.dump(rig,open(dossier+'/rig.json','w'),ensure_ascii=False,indent=1)
        open(dossier+'/paquet leger.js','w').write(f'/* Marionnette « {nom} » : rig + images intégrées (WebP). Généré par outils/betes articulees */\n(window.MARIONNETTES=window.MARIONNETTES||{{}})["{nom}"]='+json.dumps({'rig':rig,'images':ims},ensure_ascii=False,separators=(',',':'))+';\n')
        print(nom,len(s.images),'images',tot//1024,'Ko')
