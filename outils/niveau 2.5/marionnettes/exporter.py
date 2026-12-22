# Exporte les marionnettes au format v2 : rig.json, pieces en WebP, paquet leger.js
import sys; sys.path.insert(0,'rig')
from specs import *
D='/home/claude/cadeau-de-no-l-2026/marionnettes/'; ECH=0.5
OBJ="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Objets/"
def droit(im):   # flottant premultiplie -> RGBA uint8 droit
    a=im[:,:,3]; o=np.zeros(im.shape,np.uint8); m=a>0.004; 
    for c in range(3): o[:,:,c][m]=np.clip(im[:,:,c][m]/a[m],0,255)
    o[:,:,3]=np.clip(a*255,0,255); return nettoyer(o) if m.any() else o
def webp(im,q=88):
    ok,b=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); return b.tobytes()
class Paquet:
    def __init__(s,nom,dossier): s.nom=nom; s.d=D+dossier+'/'; s.vues={}; s.imgs={}; os.makedirs(s.d,exist_ok=True)
    def image(s,chemin,im,q=88):
        b=webp(im,q); s.imgs[chemin]=b; os.makedirs(os.path.dirname(s.d+chemin),exist_ok=True); open(s.d+chemin,'wb').write(b)
    def fin(s,extra=None):
        rig={'nom':s.nom,'format':'marionnette v2','vues':s.vues,'mains':{'echelle':1,'images':{}}}; rig.update(extra or {})
        json.dump(rig,open(s.d+'rig.json','w'),ensure_ascii=False,indent=1)
        P={'rig':rig,'images':{k:'data:image/webp;base64,'+base64.b64encode(b).decode() for k,b in s.imgs.items()}}
        open(s.d+'paquet leger.js','w').write('/* Marionnette « %s » : rig + images intégrées (WebP). Pièces de Louenn, montées par outils/marionnettes 2.5/exporter.py */\n(window.MARIONNETTES=window.MARIONNETTES||{})["%s"]=%s;'%(s.nom,s.nom,json.dumps(P,ensure_ascii=False)))
        print(s.nom,len(s.imgs),'pièces',round(os.path.getsize(s.d+'paquet leger.js')/1e6,2),'Mo')
def objet(f,box,retourne):   # arme découpée, lame vers le haut
    im=cv2.imread(OBJ+f,-1); k=im.shape[1]/box[4]; x0,y0,x1,y1=[int(v*k) for v in box[:4]]; c=nettoyer(bords(im[y0:y1,x0:x1])); return cv2.rotate(c,cv2.ROTATE_180) if retourne else c
def armure(nom,dossier,vues,arme,long,prise):
    P=Paquet(nom,dossier); h,w=arme.shape[:2]; ka=long/h; aw,ah=w*ka,h*ka
    red=cv2.resize(arme,(max(1,int(aw*ECH)),int(ah*ECH)),interpolation=cv2.INTER_AREA); P.image('pieces/arme.webp',red,90)
    PAUME={'face':('G',78,1262),'3-4':('G',80,1255),'dos':('D',830,1270),'profil':('D',247,1285)}
    for f in vues:
        V=f(); v=V.nom; parts=[]
        for q in V.ordre():
            a=q['im'][:,:,3]; ys,xs=np.where(a>0.01); m=6; x0,x1,y0,y1=max(0,xs.min()-m),min(LC,xs.max()+m),max(0,ys.min()-m),min(HC,ys.max()+m)
            c=droit(q['im'][y0:y1,x0:x1]); W,H=x1-x0,y1-y0; r=cv2.resize(c,(max(1,round(W*ECH)),max(1,round(H*ECH))),interpolation=cv2.INTER_AREA)
            ch='pieces/%s/%s.webp'%(v,q['id']); P.image(ch,r)
            parts.append(dict(id=q['id'],image=ch,x=float(x0),y=float(y0),w=float(W),h=float(H),pivot=[float(q['pivot'][0]),float(q['pivot'][1])],parent=q['parent'],z=q['z']))
            co,px,py=PAUME[v]
            if q['id']=='main '+co:   # main refermée sur l'arme : les doigts repliés
                yk=int((py+20+OY-y0)*ECH); hh,ww=r.shape[:2]; bas=cv2.resize(r[yk:],(ww,max(1,int((hh-yk)*0.42))),interpolation=cv2.INTER_AREA); po=np.vstack([r[:yk],bas]); cp='pieces/%s/poing.webp'%v; P.image(cp,po)
                parts.append(dict(id='poing',image=cp,x=float(x0),y=float(y0),w=float(W),h=po.shape[0]/ECH,pivot=parts[-1]['pivot'],parent=q['id'],z=q['z']+.4))
                parts.append(dict(id='arme',image='pieces/arme.webp',x=px+OX-prise[0]*aw,y=py+OY-prise[1]*ah,w=aw,h=ah,pivot=[px+OX,py+OY],parent=q['id'],z=q['z']-.5 if v!='dos' else q['z']-.5))
        cen={'face':455,'dos':455,'3-4':425,'profil':265}[v]
        P.vues[v]=dict(sol=OY+2268,centre=OX+cen,parties=parts,arme=PAUME[v][0]); 
        if V.regard: P.vues[v]['regard']=V.regard
    P.fin()
if __name__=='__main__':
    ep=objet('Asset objet - épée de chevalier.png',(455,34,692,1088,1300),True); H=objet('Asset objet - hache de violetta.png',(162,226,668,1016,1300),False)
    armure('Chevalier','chevalier',VUES['c'],ep,1250,(0.515,0.865)); armure('Violetta','violetta',VUES['v'],H,1640,(0.5,0.70))
    # --- chat fantôme
    U2=U+"Asset marionnete chat fantôme vue de côté.png"; im=cv2.imread(U2,-1); f=im.shape[1]/1300; P=Paquet('Chat fantôme','chat-fantome'); E=0.32
    def cut(x0,y0,x1,y1): return im[int(y0*f):int(y1*f),int(x0*f):int(x1*f)].copy()
    dx,dy=60,40; T=lambda a,b:(b[0]-a[0]+dx,b[1]-a[1]+dy)
    SP=[('tete',(20,205,262,500),(42,350),(7,150),'corps',(215,235),40),('corps',(266,285,712,572),(275,350),(204,158),'racine',(420,290),30),('queue',(716,312,1120,548),(735,335),(566,104),'corps',(590,170),20),
        ('patte avant D',(340,585,452,776),(380,770),(352,505),'corps',(345,350),24),('patte avant G',(190,574,322,772),(235,765),(190,497),'corps',(250,340),12),('patte arriere D',(634,574,756,772),(718,767),(662,503),'corps',(610,340),25),('patte arriere G',(508,574,640,764),(555,757),(500,495),'corps',(560,345),11)]
    parts=[]
    for id,b,s0,d0,par,piv,z in SP:
        c=cut(*b)
        if id.startswith('patte'):   # haut des pattes fondu (la coupe droite disparaît sous le ventre)
            n=int(46*f); g=np.linspace(0,1,n)**1.5; c[:n,:,3]=(c[:n,:,3]*g[:,None]).astype(np.uint8)
        if id=='tete': yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; c[(yy>int(258*f))|((xx<int(20*f))&(yy>int(190*f))),3]=0
        t=T(s0,d0); c=nettoyer(c); r=cv2.resize(c,None,fx=E*1.0,fy=E*1.0,interpolation=cv2.INTER_AREA); ch='pieces/profil/%s.webp'%id; P.image(ch,r)
        parts.append(dict(id=id,image=ch,x=b[0]+t[0],y=b[1]+t[1],w=b[2]-b[0],h=b[3]-b[1],pivot=[piv[0]+dx,piv[1]+dy],parent=par,z=z))
    P.vues['profil']=dict(sol=502+dy,centre=430+dx,regard='gauche',parties=parts); P.fin()
