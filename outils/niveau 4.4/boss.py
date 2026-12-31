# Marionnettes de Sandrina et de Fredo (planches de Louenn) : découpe, pivots, trois vues, paquet pour commun/squelette3d.js
import json,base64,sys
from comp import *
K=0.70   # échelle d'export
def net(p):   # bord propre : un peu d'alpha rogné, couleur du dedans étendue sous le bord
    p=p.copy(); al=p[...,3].astype('f4')/255; al=np.clip((al-.22)/.62,0,1); m=(al>.97).astype('uint8'); c=p[...,:3].astype('f4'); w=m.astype('f4'); acc=c*w[...,None]
    for _ in range(3):
        b=cv2.blur(acc,(5,5)); bw=cv2.blur(w,(5,5)); t=(w<.5)&(bw>1e-3); acc[t]=b[t]/bw[t][:,None]; w[t]=1
    p[...,:3]=np.where((w>.5)[...,None],acc,c).clip(0,255).astype('uint8'); p[...,3]=(al*255).astype('uint8'); return p
class Vue:
    def __init__(s,planche,sol,centre,regard=None): s.a=lire(planche+'.png'); s.R,s.l=comps(s.a); s.P=[]; s.sol=sol; s.centre=centre; s.regard=regard
    def pc(s,i):   # la pièce i seule (les voisines dans la même boîte sont effacées)
        x,y,w,h,_,n=s.R[i]; p=s.a[y-2:y+h+2,x-2:x+w+2].copy(); L=s.l[y-2:y+h+2,x-2:x+w+2]; g=cv2.dilate((L==n).astype('uint8'),np.ones((5,5),'uint8')); p[g==0]=0; return net(p)
    def met(s,idn,im,x,y,ech,piv,z,**k): s.P.append(dict(id=idn,im=im,x=x,y=y,e=ech,piv=piv,z=z,**k))
def masque(im,f):   # f(X,Y) -> alpha 0..1, en pixels de la pièce
    h,w=im.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype('f4'); im=im.copy(); im[...,3]=(im[...,3]*np.clip(f(X,Y),0,1)).astype('uint8'); return im
ss=lambda a,b,x: np.clip((x-a)/(b-a),0,1)
def bras(V,cote,im,x0,y0,cap,cou,poi,main=None,mpiv=None,mech=1,z=48,e=1,recouvre=70,coupeMain=None):
    ux,uy=poi[0]-cou[0],poi[1]-cou[1]; vx,vy=cou[0]-cap[0],cou[1]-cap[1]; n=np.hypot(vx,vy); vx/=n; vy/=n
    d=lambda X,Y:(X-cou[0])*vx+(Y-cou[1])*vy
    haut=masque(im,lambda X,Y:ss(recouvre,recouvre*.4,d(X,Y))); bas=masque(im,lambda X,Y:ss(-recouvre,-recouvre*.4,d(X,Y)))
    if coupeMain is not None: m=masque(im,coupeMain); bas=masque(bas,lambda X,Y:1-coupeMain(X,Y)); main=m; mpiv=poi; mech=e; mx,my=x0,y0
    P=lambda q:(x0+q[0]*e,y0+q[1]*e)
    V.met('avant bras '+cote,bas,x0,y0,e,P(cou),z); V.met('bras haut '+cote,haut,x0,y0,e,P(cap),z+2)
    if coupeMain is None: mx,my=P(poi)[0]-mpiv[0]*mech,P(poi)[1]-mpiv[1]*mech
    V.met('main '+cote,main,mx,my,mech,P(poi),z+4)
def jambe(V,cote,im,x0,y0,h,g,c,z,e=1):
    P=lambda q:(x0+q[0]*e,y0+q[1]*e); r=60
    V.met('pied '+cote,masque(im,lambda X,Y:ss(c[1]-r,c[1]-r*.3,Y)),x0,y0,e,P(c),z); V.met('tibia '+cote,masque(im,lambda X,Y:ss(g[1]-r,g[1]-r*.3,Y)*ss(c[1]+r*.6,c[1]+r*.1,Y)),x0,y0,e,P(g),z+1); V.met('cuisse '+cote,masque(im,lambda X,Y:ss(g[1]+r,g[1]+r*.3,Y)),x0,y0,e,P(h),z+2)
def tete(V,im,x0,y0,e,piv,cou,dec=None,z=46):   # cou = y (pièce) où la tête finit ; en dessous, le buste reste sur le corps ; dec = (cx, demi-largeur, y bas) de l'encolure, en px du corps
    t=masque(im,lambda X,Y:ss(cou+26,cou-4,Y)); c=masque(im,lambda X,Y:ss(cou-70,cou-40,Y))
    if dec: cx,w,yb,pr=dec; c=masque(c,lambda X,Y:ss(3,-3,(y0+Y*e)-(yb+pr*np.sqrt(np.clip(1-((x0+X*e-cx)/w)**2,0,1)))))
    V.met('col',c,x0,y0,e,piv,1000 if dec else 0); V.met('tete',t,x0,y0,e,piv,z)
def rien(V,x,y): V.met('bassin',np.zeros((8,8,4),'uint8'),x-4,y-4,1,(x,y),30)
def efface(im,poly,dur=0):
    m=np.zeros(im.shape[:2],'uint8'); cv2.fillPoly(m,[np.int32(poly)],255); m=cv2.GaussianBlur(m,(0,0),1.6); im=im.copy(); im[...,3]=(im[...,3]*(1-m/255.)).astype('uint8'); return im
F='Asset marionette Fredo -  vue '; S='Asset marionette Sandrina -  vue '
def fredo():
    f=Vue(F+'face',1713,445); t=f.pc(1); f.met('torse',t,0,0,1,(445,560),40,tissu=560); rien(f,445,620)
    tete(f,f.pc(0),445-137,-352,.9,(445,8),372,(445,150,18,78))
    for c,i,cap,cou,poi,mx in (('G',2,(205,70),(150,345),(66,610),lambda X,Y:ss(588,600,Y)*ss(112,104,X)),('D',3,(58,70),(113,345),(197,610),lambda X,Y:ss(588,600,Y)*ss(151,159,X))):
        bras(f,c,f.pc(i),(252 if c=='G' else 632)-cap[0],92-cap[1],cap,cou,poi,coupeMain=mx,z=48 if c=='G' else 49)
    for c,i,fx,x in (('G',6,126,372),('D',7,97,518)): jambe(f,c,f.pc(i),x-fx,1713-1290,(fx,210),(fx,620),(fx,1180),18 if c=='G' else 21)
    p=Vue(F+'côté',1810,240,'gauche'); t=p.pc(1); p.met('torse',t,0,0,1,(230,590),40,tissu=590); rien(p,230,655)
    tete(p,p.pc(0),60,-360,.776,(222,10),470,(222,118,-6,84))
    bras(p,'D',p.pc(5),276-150,112-80,(150,80),(125,335),(34,556),p.pc(7),(100,34),.66,z=50); bras(p,'G',p.pc(3),276-258,112-90,(258,90),(190,380),(26,540),p.pc(6),(100,34),.66,z=6)
    L=p.pc(8); lim=lambda Y: np.interp(Y,[0,200,700,1394],[170,175,238,238])
    jambe(p,'D',masque(L,lambda X,Y:ss(-6,2,X-lim(Y))),40,1810-1394,(290,240),(290,680),(330,1255),20); jambe(p,'G',masque(L,lambda X,Y:ss(6,-2,X-lim(Y))),40,1810-1394,(120,240),(130,660),(200,1215),14)
    d=Vue(F+'dos',1790,455); t=d.pc(1); reg=t[8:170,320:620]; hsv=cv2.cvtColor(reg[...,:3],cv2.COLOR_BGR2HSV); g=cv2.GaussianBlur((hsv[...,1]<95).astype('f4'),(0,0),4)[...,None]; yy=np.linspace(1.08,.80,162)[:,None,None]; reg[...,:3]=(reg[...,:3]*(1-g)+np.array([92,160,205])*yy*g).clip(0,255).astype('uint8'); d.met('torse',t,0,0,1,(455,590),40,tissu=590); rien(d,455,655)
    tete(d,d.pc(0),455-134,-345,.9,(455,10),345,None,46)
    bras(d,'G',d.pc(3),248-235,92-70,(235,70),(170,335),(25,590),d.pc(2),(75,24),.72,z=48); bras(d,'D',d.pc(4),664-65,92-70,(65,70),(130,335),(277,590),d.pc(5),(22,24),.72,z=49)
    for c,i,fx,x in (('G',6,125,382),('D',7,92,528)): jambe(d,c,d.pc(i),x-fx,1790-1164,(fx,120),(fx,500),(fx,1040),20 if c=='G' else 22)
    return dict(face=f,profil=p,dos=d)
def sandrina():
    f=Vue(S+'face',1593,405); t=f.pc(1); t=efface(t,[(0,290),(176,290),(176,330),(150,420),(98,612),(0,620)]); t=efface(t,[(831,290),(641,290),(641,330),(667,420),(719,612),(831,620)]); f.met('torse',t,0,0,1,(405,520),40,tissu=520); rien(f,405,580)
    tete(f,f.pc(0),405-122,-372,.54,(405,-5),672,(405,122,-8,62))
    for c,i,j,cap,cou,poi,mp in (('G',2,4,(200,80),(168,290),(56,566),(66,22)),('D',3,5,(45,80),(77,290),(189,566),(81,22))): bras(f,c,f.pc(i),(212 if c=='G' else 604)-cap[0],98-cap[1],cap,cou,poi,f.pc(j),mp,.62,z=48 if c=='G' else 49)
    for c,i,fx,x in (('G',6,122,330),('D',7,83,480)): jambe(f,c,f.pc(i),x-fx,1593-1076,(fx,120),(fx,460),(fx,965),18 if c=='G' else 21)
    p=Vue(S+'côté',1850,560,'droite'); t=p.pc(1); p.met('torse',t,0,0,1,(600,610),40,tissu=610); rien(p,600,675)
    tete(p,p.pc(0),655-139,-400,.646,(655,-10),640,(655,104,-2,58))
    bras(p,'D',p.pc(2),520-190,150-95,(190,95),(232,325),(262,672),p.pc(4),(60,24),.66,z=50); bras(p,'G',p.pc(3),540-65,150-110,(65,110),(120,330),(302,600),p.pc(5),(40,24),.66,z=6)
    L=p.pc(6); lim=lambda Y: np.interp(Y,[0,300,500,1081],[185,150,120,120])
    jambe(p,'D',masque(L,lambda X,Y:ss(6,-2,X-lim(Y))),500,1850-1081,(110,120),(90,420),(60,930),20); jambe(p,'G',masque(L,lambda X,Y:ss(-6,2,X-lim(Y))),500,1850-1081,(230,120),(200,420),(190,900),14)
    d=Vue(S+'dos',1690,425); t=d.pc(1); d.met('torse',t,0,0,1,(425,600),40,tissu=600); rien(d,425,665)
    tete(d,d.pc(0),425-122,-326,.706,(425,50),560,None,46)
    bras(d,'G',d.pc(2),250-215,168-80,(215,80),(180,270),(48,590),d.pc(4),(62,22),.68,z=48); bras(d,'D',d.pc(3),602-40,168-80,(40,80),(75,270),(207,590),d.pc(5),(55,22),.68,z=49)
    for c,i,fx,x in (('G',6,115,352),('D',7,74,500)): jambe(d,c,d.pc(i),x-fx,1690-949,(fx,60),(fx,360),(fx,840),20 if c=='G' else 22)
    return dict(face=f,profil=p,dos=d)
def sortir(nom,VU,arme):
    rig=dict(nom=nom,format='marionnette v2',vues={},mains=dict(echelle=1,images={})); imgs={}
    MARGE=600
    for v,V in VU.items():
        L=[]
        for q in V.P:
            im=q['im']; e=q['e']*K; al=im[...,3]; ys,xs=np.where(al>4)
            if len(ys)==0: y0=x0=0; c=im
            else: y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; c=im[y0:y1,x0:x1]
            pm=c.astype('f4'); pm[...,:3]*=pm[...,3:]/255; w,h=max(2,round(c.shape[1]*e)),max(2,round(c.shape[0]*e)); pm=cv2.resize(pm,(w,h),interpolation=cv2.INTER_AREA); a=pm[...,3:]; pm[...,:3]=np.where(a>0,pm[...,:3]*255/np.maximum(a,1),0); pm=pm.clip(0,255).astype('uint8')
            ch=f"pieces/{v}/{q['id']}.webp"; ok,b=cv2.imencode('.webp',pm,[cv2.IMWRITE_WEBP_QUALITY,90]); imgs[ch]='data:image/webp;base64,'+base64.b64encode(b).decode(); q['png']=pm
            d=dict(id=q['id'],image=ch,x=round((q['x']+x0*q['e'])*K,1),y=round((q['y']+y0*q['e']+MARGE)*K,1),w=w,h=h,pivot=[round(q['piv'][0]*K,1),round((q['piv'][1]+MARGE)*K,1)],parent='torse',z=q['z'])
            if 'tissu' in q: d['tissu']=round((q['tissu']+MARGE)*K,1)
            q['d']=d; L.append(d)
        rig['vues'][v]=dict(sol=round((V.sol+MARGE)*K,1),centre=round(V.centre*K,1),parties=L); 
        if V.regard: rig['vues'][v]['regard']=V.regard
    if arme is not None:
        a=net(lire(arme)); ys,xs=np.where(a[...,3]>8); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]; a=cv2.resize(a,None,fx=K,fy=K,interpolation=cv2.INTER_AREA); ok,b=cv2.imencode('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,92]); arm='data:image/webp;base64,'+base64.b64encode(b).decode(); print('arme',a.shape)
    else: arm=None
    js=f'/* Marionnette « {nom} » : planches de Louenn, montage : outils/niveau 4.4/boss.py */\n(window.MARIONNETTES=window.MARIONNETTES||{{}})[{json.dumps(nom)}]='+json.dumps(dict(rig=rig,images=imgs,arme=arm),ensure_ascii=False)+';\n'
    open(f'mar/{nom}.js','w').write(js); print(nom,round(len(js)/1e6,2),'Mo')
def apercu(VU,H=1700):
    T=[]
    ordre={'G':0,'D':1}
    for v,V in VU.items():
        c=np.full((H,1100,3),105,'f4'); 
        for q in sorted(V.P,key=lambda q:q['z'] if q['id']!='col' else (41 if q['z']>500 else 39)):
            d=q['d']; im=q['png']; x,y=int(d['x'])+120,int(d['y'])-120; h,w=im.shape[:2]; Y0,X0=max(0,y),max(0,x); Y1,X1=min(H,y+h),min(1100,x+w)
            if Y1<=Y0 or X1<=X0: continue
            s=im[Y0-y:Y1-y,X0-x:X1-x]; a=s[...,3:]/255.; c[Y0:Y1,X0:X1]=c[Y0:Y1,X0:X1]*(1-a)+s[...,:3]*a
        for q in V.P: cv2.circle(c,(int(q['d']['pivot'][0])+120,int(q['d']['pivot'][1])-120),5,(0,255,0),-1)
        T.append(c)
    return np.hstack(T).clip(0,255).astype('uint8')
if __name__=='__main__':
    A=[]
    for nom,f,arme in (('Fredo',fredo,'Asset marionette Fredo - sceptre.png'),('Sandrina',sandrina,'Asset marionette sandrina - épée.png')):
        V=f(); sortir(nom,V,arme); A.append(apercu(V))
    cv2.imwrite('vu/boss.jpg',cv2.resize(np.hstack(A),None,fx=.38,fy=.38,interpolation=cv2.INTER_AREA))
