# Le monde des souvenirs : relief lunaire, ruines posées, temple à degrés, lumière du soleil et ombre du ciel calculées d'avance -> assets/Le monde des souvenirs/monde.js
import numpy as np,json,base64,glob,os,math
from scipy.ndimage import map_coordinates,gaussian_filter
rs=np.random.RandomState(44); D='/home/claude/depot/assets/Le monde des souvenirs/'
X0,X1,Z0,Z1=-200,200,-800,70; nx,nz=X1-X0+1,Z1-Z0+1; x=np.arange(X0,X1+1.); z=np.arange(Z0,Z1+1.); X,Z=np.meshgrid(x,z)
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def bruit(X,Z,f,g):
    G=np.random.RandomState(g).rand(256,256); u,v=X*f+37.3*g,Z*f+11.7*g; i,j=np.floor(u).astype(int),np.floor(v).astype(int); a,b=u-i,v-j; a=a*a*(3-2*a); b=b*b*(3-2*b); q=lambda i,j:G[j%256,i%256]; return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b
def fbm(X,Z,f,g,o=4): 
    s=0;a=.5
    for k in range(o): s=s+a*bruit(X,Z,f*2**k,g+k); a*=.5
    return s/(1-.5**o)
axe=lambda z:(7*np.sin(z/47)+4*np.sin(z/23+1))*ss(-8,-45,z)*ss(-285,-240,z)
def demi(z): return np.interp(z,[-800,-560,-420,-345,-315,-292,-270,-30,-8,20,70],[74,70,72,66,40,17,14,13.5,17,24,26])+1.6*np.sin(z/9.)*ss(-300,-270,z)
C=axe(Z); d=np.abs(X-C); W=demi(Z)+2.5*(fbm(X,Z,.09,3)-.5)
def crateres(h,n,r0,r1,zone,prof,seed):
    r=np.random.RandomState(seed)
    for _ in range(n):
        cx,cz=r.uniform(X0,X1),r.uniform(Z0,Z1); R=r0*(r1/r0)**(r.rand()**1.8)
        if not zone(cx,cz): continue
        i0,i1=np.searchsorted(x,[cx-2.2*R,cx+2.2*R]); j0,j1=np.searchsorted(z,[cz-2.2*R,cz+2.2*R]); 
        if i1<=i0 or j1<=j0: continue
        q=np.hypot(X[j0:j1,i0:i1]-cx,Z[j0:j1,i0:i1]-cz)/R; bol=np.where(q<1,(q*q-1),0)*prof*R+np.exp(-((q-1.05)/.28)**2)*prof*R*.42*(q>.55); h[j0:j1,i0:i1]+=bol
    return h
H=(fbm(X,Z,.035,1)-.5)*1.5+(fbm(X,Z,.16,5)-.5)*.35
dans=lambda a,b:abs(a-axe(np.array(b)))<demi(np.array(b)); 
H=crateres(H,900,1.0,4.2,lambda a,b:dans(a,b) and b<8,.10,7); H=crateres(H,420,5,30,lambda a,b:not dans(a,b),.17,8)
def erode(X,Z,f,g,o=6,k=1.5):   # relief raviné : chaque octave s'efface là où la pente est déjà forte
    s=0;a=.5;gx=np.zeros_like(X);gz=np.zeros_like(X); u,v=X.copy(),Z.copy()
    for i in range(o):
        n=bruit(u,v,f*2**i,g+i); dz,dx=np.gradient(n); q=f*2**i; gx+=dx/q*a*2; gz+=dz/q*a*2; s=s+a*n/(1+k*(gx*gx+gz*gz)); a*=.5; u,v=.8*u-.6*v,.6*u+.8*v
    return s
cote=ss(W-1.0,W+17,d); wx,wz=(fbm(X,Z,.03,81)-.5)*26,(fbm(X,Z,.03,91)-.5)*26; r0=1-np.abs(2*fbm(X+wx,Z+wz,.0135,11,3)-1); rid=np.clip(r0,0,1)**2.6; ero=erode(X+wx*.4,Z+wz*.4,.030,33,6)
FM=np.interp(Z,[-800,-640,-420,-300,-260,-140,-60,0,70],[1.7,1.35,1.0,1.0,.85,.70,.50,.42,.62]); large=ss(W+14,W+120,d)
H+=FM*cote*(4.5+ero*17+rid*(10+30*large)*(.55+ero)+large*(16+26*ero))+ss(W-1.5,W+4,d)*1.3*fbm(X,Z,.22,15)
H+=3.8*ss(-255,-291,Z)*ss(-340,-300,Z)-1.0*ss(-300,-345,Z)
def plat(cx,cz,r0,r1,h0): global H; k=ss(r1,r0,np.hypot(X-cx,Z-cz)); H=H*(1-k)+h0*k
plat(0,0,9,24,0.0); plat(0,-540,28,46,-1.0)
k=ss(-566,-584,Z)*ss(96,80,np.abs(X)); H=H*(1-k)-1.0*k; SOLT=-1.0
# ------------------------------------------------------------ le temple : neuf degrés, un escalier très droit
TZ0=-590.; TIER=9; TH=6.6; IN=5.2; BASE=62.; AV=40.; NM=180; HT=TIER*TH; CZ=TZ0-AV-BASE   # centre
SX=7.5; Rise=HT/NM; Run=(AV+TIER*IN)/NM; ZH=TZ0-AV-TIER*IN   # bord avant du sommet
def hauteur_temple(X,Z):
    h=np.full(X.shape,-99.); q=np.maximum(np.abs(X),np.abs(Z-CZ))
    for t in range(TIER): h=np.where(q<BASE-t*IN,(t+1)*TH,h)
    esc=np.clip((TZ0-Z)/Run*Rise,0,HT); m=(np.abs(X)<SX)&(Z<=TZ0)&(Z>=ZH); h=np.where(m,np.maximum(h,esc),h); m2=(np.abs(np.abs(X)-SX-.9)<.9)&(Z<=TZ0+1)&(Z>=ZH); return np.where(m2,np.maximum(h,esc+1.1),h)
HTm=hauteur_temple(X,Z); Hs=np.where(HTm>-50,HTm+SOLT,H)
# ------------------------------------------------------------ les ruines : ce qu'on trouve sur le chemin (x, z, angle, taille)
P=[]; alt=lambda a,b:float(map_coordinates(H,[[b-Z0],[a-X0]],order=1)[0])
PORTE=1.25
def pose(n,a,b,ry=None,e=1.,enf=.12,tx=0,tz=0): P.append([n,round(a,2),round(alt(a,b)-enf*e,2),round(b,2),round(rs.uniform(0,6.283) if ry is None else ry,3),round(e,3),round(tx,3),round(tz,3)])
pose('chateau',0,-300,0,1,.6); P[-1][1]=round(float(axe(np.array(-300.)))-PORTE,2)
pose('kiosque',-34,-352,.4,1.15); pose('kiosque',44,-448,2.2,1.0); pose('maison ruinee',27,-372,1.9,1.25); pose('maison ruinee',-46,-420,.5,1.35); pose('maison ruinee',-31,-486,-1.1,1.2); pose('kiosque',-13.5,-150,1.2,.75); pose('maison ruinee',float(axe(np.array(-212.)))+19,-212,1.45,1.0)
pose('tombeau',-9.5,-62,.8,1.); pose('tombeau',10,-176,-.6,1.); pose('tombeau',-22,-396,.3,1.1); pose('tombeau',19,-428,-.4,1.1); pose('tombeau',24,-410,-.2,1.1)
# les souvenirs éparpillés, à demi enfouis (x autour de l'axe, z, angle, taille, enfoui, penché)
for n,a,b,ry,e,enf,tx,tz in (('roi',-8.5,-14,.4,1.,.7,.18,.32),('lustre',7.5,-24,.3,1.,.25,.5,.2),('statue de reine',11,-40,-1.0,1.,.5,-.12,.10),('lit',-10.5,-48,.5,1.1,.35,.10,-.14),('cavalier',9.5,-74,-.7,1.1,.8,.1,-.28),('trone',-10,-88,.9,1.2,.3,.06,.12),('fauteuil',7.2,-96,-2.2,1.1,.15,.0,.15),('buste',-7.8,-108,.8,1.1,.4,.0,.3),('coffre',6.8,-132,-.6,1.2,.2,.1,.15),('dame',-9.8,-140,.2,1.1,1.0,-.2,-.38),('taureau',9.5,-156,-1.2,1.3,.3,.0,.12),('tonneau',7.6,-160,.0,1.1,.35,1.3,.2),('statue',-10.5,-184,.8,1.1,.5,.05,-.1),('lustre',8.5,-204,1.3,1.2,.35,-.4,.35),('roi',-9.5,-232,1.7,.9,.8,.3,.2),('navire',-48,-372,.7,1.25,2.2,.10,.30),('statue de reine',33,-398,-.9,1.7,1.4,.08,-.16),('cavalier',-20,-345,.9,1.7,1.2,.05,.2),('lustre',21,-352,.2,1.8,.6,.55,.1),('trone',-25,-446,.7,1.7,.5,.0,.1),('dame',38,-472,.3,1.7,1.4,.2,.42),('statue',-40,-520,1.0,1.6,.9,.0,.08),('statue',40,-520,-1.0,1.6,.9,.0,-.08),('lit',22,-474,-.6,1.3,.4,.1,.2),('roi',-54,-460,.0,2.0,2.0,-.2,.3)): pose(n,(float(axe(np.array(float(b)))) if b>-300 else 0)+a,b,ry,e,enf,tx,tz)
# autour de l'arrivée
for n,a,b,ry,e in (('colonne brisee',-13,-6,None,1),('blocs',11,-8,None,.9),('dalle dressee',15.5,3,.4,1.1),('colonne basse',-15,8,None,1),('rocher 1',9,9,None,.8)): pose(n,a,b,ry,e)
# le couloir : de plus en plus de ruines
b=-26.
while b>-286:
    u=(-b-26)/260; c=float(axe(np.array(b))); w=float(demi(np.array(b)))
    for sg in (-1,1):
        if rs.rand()<.40+.55*u:
            n=rs.choice(['rocher 1','rocher 2','rocher 3','blocs','dalle dressee','colonne basse','colonne brisee','colonne','mur bas','mur fenetre','arche brisee'],p=(lambda p:p/p.sum())(np.array([.9*(1-u)+.1,.8*(1-u)+.1,.6*(1-u)+.1,.7,.45,.5*u+.2,.75*u+.15,.8*u,.8*u,.9*u,.7*u]))); e=rs.uniform(.85,1.25)*(rs.uniform(.6,1.7) if 'rocher' in n else 1)
            big=n in('mur fenetre','arche brisee','mur bas'); dd=w-(rs.uniform(-2.2,1.2) if big else rs.uniform(-1.0,4.2)); ry=(rs.uniform(-.5,.5)+math.pi/2*sg) if big else None; pose(n,c+sg*dd,b+rs.uniform(-3,3),ry,e,.18,*( [rs.uniform(-.1,.1),rs.uniform(-.1,.1)] if n in('colonne brisee','dalle dressee') else [0,0]))
    b-=rs.uniform(8.5,11.5)-3.6*u
for b,e in ((-118,1.15),(-196,1.3),(-243,1.35)): pose('arche',float(axe(np.array(b))),b,float(np.arctan2(axe(np.array(b-3.))-axe(np.array(b+3.)),6)),e*1.05,.2)
for n,a,b,ry,e in (('arche',-15,34,.25,1.5),('colonne',-8,30,None,1.3),('colonne brisee',12,27,None,1.3),('mur fenetre',22,36,-.35,1.5),('colonne',17.5,31,None,1.3),('colonne basse',-21,28,None,1.2),('arche brisee',5,46,.1,1.7),('colonne',-28,42,None,1.6),('dalle dressee',9,21,.3,.9)): pose(n,a,b,ry,e)   # des ruines derrière les portails
for b in (-222,-262):   # allée de colonnes
    for k in range(4):
        for sg in (-1,1): bb=b-k*5.2; pose('colonne' if rs.rand()<.55 else 'colonne brisee',float(axe(np.array(bb)))+sg*8.6,bb,None,1.05)
# la plaine : une ancienne ville, ouverte au milieu
for _ in range(230):
    b=rs.uniform(-585,-322); a=rs.uniform(-1,1)*(float(demi(np.array(b)))+10); 
    if abs(a)<15+6*rs.rand() or np.hypot(a,b+540)<33 or (b<-560 and abs(a)<26): continue
    if any(np.hypot(a-q[1],b-q[3])<6.0 for q in P): continue
    n=rs.choice(['colonne','colonne brisee','colonne basse','mur fenetre','mur bas','arche brisee','arche','blocs','dalle dressee','rocher 2','rocher 3'],p=[.12,.14,.11,.13,.12,.09,.05,.10,.05,.05,.04]); pose(n,a,b,rs.choice([0,math.pi/2,.3,-.3])+rs.uniform(-.2,.2),rs.uniform(.9,1.5),.16)
for k in range(14):   # le cercle de l'arène
    a=k/14*2*math.pi+.22; 
    if abs(math.sin(a))<.32 or math.cos(a)<-.55: continue   # rien devant ni derrière les géantes
    pose('colonne' if k%3 else 'colonne brisee',31*math.sin(a),-540+31*math.cos(a),None,1.35,.15)
for sg in (-1,1):   # l'approche du temple
    for k in range(3): pose('colonne',sg*(21.5-k*3.),-566-k*7.,None,1.5,.1)
# loin sur les crêtes, pour la silhouette
for _ in range(70):
    b=rs.uniform(-560,30); a=rs.choice([-1,1])*(float(demi(np.array(b)))+rs.uniform(14,60))+float(axe(np.array(b))); 
    if abs(a)>190: continue
    pose(rs.choice(['colonne','arche','mur fenetre','colonne brisee','rocher 1','rocher 3','dalle dressee']),a,b,None,rs.uniform(1.2,2.6),.3)
print('ruines',len(P))
# ------------------------------------------------------------ soleil et ciel
S=np.array([.72,.44,-.54]); S/=np.linalg.norm(S)
def ombre(Hs,portee=230,pas=1.0,mou=.055):
    L=np.ones(Hs.shape,'f4'); hz=np.hypot(S[0],S[2]); ux,uz=S[0]/hz,S[2]/hz; pente=S[1]/hz; J,I=np.mgrid[0:nz,0:nx].astype('f4'); t=1.2
    while t<portee:
        h=map_coordinates(Hs,[J+uz*t,I+ux*t],order=1,mode='nearest'); lib=(Hs+.15+pente*t-h)/(mou*t+.12); L=np.minimum(L,np.clip(lib+.5,0,1)); t+=pas*(1+t*.03)
    return L
def ciel(Hs,R=(1.5,3,6,11,20)):
    A=np.zeros(Hs.shape,'f4'); J,I=np.mgrid[0:nz,0:nx].astype('f4'); n=12
    for k in range(n):
        a=2*math.pi*k/n; m=np.zeros(Hs.shape,'f4')
        for r in R: m=np.maximum(m,(map_coordinates(Hs,[J+math.sin(a)*r,I+math.cos(a)*r],order=1,mode='nearest')-Hs)/r)
        s=m/np.sqrt(1+m*m); A+=1-s
    return A/n
SX0,SX1,SZ0,SZ1,SP=-76,76,-600,24,.5; snx,snz=int((SX1-SX0)/SP)+1,int((SZ1-SZ0)/SP)+1; plein=np.zeros((snz,snx),bool)
Hr=Hs.copy(); MO={os.path.basename(f)[:-4]:np.load(f) for f in glob.glob('monde/*.npz')}
def tourne(v,ry,tx,tz):
    c,s=math.cos(tz),math.sin(tz); v=np.stack([v[:,0]*c-v[:,1]*s,v[:,0]*s+v[:,1]*c,v[:,2]],1); c,s=math.cos(tx),math.sin(tx); v=np.stack([v[:,0],v[:,1]*c-v[:,2]*s,v[:,1]*s+v[:,2]*c],1); c,s=math.cos(ry),math.sin(ry); return np.stack([v[:,0]*c+v[:,2]*s,v[:,1],-v[:,0]*s+v[:,2]*c],1)
for n,a,y,b,ry,e,tx,tz in P:
    v=tourne(MO[n]['P']*e,ry,tx,tz)+[a,y,b]; i,j=np.rint(v[:,0]-X0).astype(int),np.rint(v[:,2]-Z0).astype(int); ok=(i>=0)&(i<nx)&(j>=0)&(j<nz); np.maximum.at(Hr,(j[ok],i[ok]),v[ok,1])
    T=v[MO[n]['I']]; ar=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1); k=np.repeat(np.arange(len(T)),np.clip((ar*14).astype(int)+2,2,400)); r1,r2=rs.rand(len(k)),rs.rand(len(k)); q=r1+r2>1; r1[q],r2[q]=1-r1[q],1-r2[q]; p=T[k,0]+(T[k,1]-T[k,0])*r1[:,None]+(T[k,2]-T[k,0])*r2[:,None]
    hs=map_coordinates(H,[p[:,2]-Z0,p[:,0]-X0],order=1,mode='nearest'); dy=p[:,1]-hs; p=p[(dy>.42)&(dy<1.7)]; i,j=np.rint((p[:,0]-SX0)/SP).astype(int),np.rint((p[:,2]-SZ0)/SP).astype(int); ok=(i>=0)&(i<snx)&(j>=0)&(j<snz); plein[j[ok],i[ok]]=True
from scipy.ndimage import distance_transform_edt,binary_fill_holes
xs,zs=np.meshgrid(np.arange(snx)*SP+SX0,np.arange(snz)*SP+SZ0); bord=np.abs(xs-axe(zs))>demi(zs)+1.2; print('plein ruines',plein.mean().round(4)); plein|=bord; plein|=(zs<-575)&(np.abs(xs)>14)
SDF=np.where(plein,-distance_transform_edt(plein),distance_transform_edt(~plein))*SP
Lt=ombre(Hs); Lr=ombre(Hr,60); Ao=ciel(Hs); print('soleil',Lt.mean().round(3),Lr.mean().round(3),'ciel',Ao.min().round(2),Ao.mean().round(2))
# ------------------------------------------------------------ le temple en triangles (y vers le haut, repère du monde)
TP,TN,TA,TI=[],[],[],[]
def quad(p,n,a):   # p: 4 points (dans le sens direct vu de dehors), a: ombre propre par point
    k=len(TP); TP.extend(p); TN.extend([n]*4); TA.extend(a); TI.extend([(k,k+1,k+2),(k,k+2,k+3)])
prof=[(0,.45,.45),(.9,.45,.8),(1.0,.12,.72),(1.25,0,.55),(5.1,-.28,.95),(5.25,.05,.6),(5.45,.42,.75),(6.35,.42,1.),(6.6,.30,1.)]   # (hauteur, avancée, clarté)
for t in range(TIER):
    b=BASE-t*IN; y0=SOLT+t*TH
    for c in range(4):
        a=c*math.pi/2; dx,dz=math.sin(a),math.cos(a); tx,tz=math.cos(a),-math.sin(a); m=max(2,int(2*b/4.)); 
        for i in range(m):
            u0,u1=-1+2*i/m,-1+2*(i+1)/m
            for (h0,o0,c0),(h1,o1,c1) in zip(prof,prof[1:]):
                n0=np.array([dx*(h1-h0),(o0-o1),dz*(h1-h0)]); n0/=np.linalg.norm(n0)+1e-9
                f=lambda u,h,o:(CZ*0+dx*(b+o)+tx*u*(b+o),y0+h,CZ+dz*(b+o)+tz*u*(b+o))
                if c==0 and abs((u0+u1)/2*b)<SX-1: continue
                quad([f(u0,h0,o0),f(u1,h0,o0),f(u1,h1,o1),f(u0,h1,o1)],n0,[c0,c0,c1,c1])
            # dessus du degré
            b2=b-IN if t<TIER-1 else 0
            if t<TIER-1: g=lambda u,o:(dx*o+tx*u*o,y0+TH,CZ+dz*o+tz*u*o); quad([g(u0,b+.3),g(u1,b+.3),g(u1,b2),g(u0,b2)],(0,1,0),[1,1,.5,.5])
r=BASE-(TIER-1)*IN+.3; yT=SOLT+HT; n=12
for i in range(n):
    for j in range(n): f=lambda i,j:(-r+2*r*i/n,yT,CZ-r+2*r*j/n); quad([f(i,j+1),f(i+1,j+1),f(i+1,j),f(i,j)],(0,1,0),[1]*4)
nxs=6
for k in range(NM):
    y0=SOLT+k*Rise; z0=TZ0-k*Run
    for i in range(nxs):
        a0,a1=-SX+2*SX*i/nxs,-SX+2*SX*(i+1)/nxs; e0,e1=(.62 if i==0 else 1),(.62 if i==nxs-1 else 1)
        quad([(a0,y0,z0),(a1,y0,z0),(a1,y0+Rise,z0),(a0,y0+Rise,z0)],(0,0,1),[.55*e0,.55*e1,.9*e1,.9*e0]); quad([(a0,y0+Rise,z0),(a1,y0+Rise,z0),(a1,y0+Rise,z0-Run),(a0,y0+Rise,z0-Run)],(0,1,0),[1*e0,1*e1,.72*e1,.72*e0])
sl=np.array([0,Run,Rise]); sl/=np.linalg.norm(sl)
for sg in (-1,1):   # rampes
    xi,xo=sg*SX,sg*(SX+1.8); m=30
    for i in range(m):
        f=lambda k:(SOLT+HT*k/m,TZ0+.4-(NM*Run)*k/m); (ya,za),(yb,zb)=f(i),f(i+1); hb=1.15
        A=[(xi,ya+hb,za),(xo,ya+hb,za),(xo,yb+hb,zb),(xi,yb+hb,zb)]; quad(A if sg>0 else A[::-1],tuple(sl),[1]*4)
        A=[(xi,ya-.4,za),(xi,ya+hb,za),(xi,yb+hb,zb),(xi,yb-.4,zb)]; quad(A if sg>0 else A[::-1],(-sg,0,0),[.5,1,1,.5])
        A=[(xo,max(SOLT-1,ya-9),za),(xo,max(SOLT-1,yb-9),zb),(xo,yb+hb,zb),(xo,ya+hb,za)]; quad(A if sg>0 else A[::-1],(sg,0,0),[.6,.6,1,1])
    for (cy,cz2,s) in ((0,TZ0+1.6,(3.4,3.0,3.4)),(HT,ZH+.2,(2.6,2.2,2.6))):   # dés de pierre en bas et en haut
        cx=sg*(SX+.9); w,h2,l=s; y=SOLT+cy-.3
        for (dx,dz) in ((1,0),(-1,0),(0,1),(0,-1)):
            tx,tz=dz,-dx; f=lambda u,h:(cx+dx*w/2+tx*u*w/2,y+h,cz2+dz*l/2+tz*u*l/2); quad([f(-1,0),f(1,0),f(1,h2),f(-1,h2)],(dx,0,dz),[.6,.6,1,1])
        quad([(cx-w/2,y+h2,cz2+l/2),(cx+w/2,y+h2,cz2+l/2),(cx+w/2,y+h2,cz2-l/2),(cx-w/2,y+h2,cz2-l/2)],(0,1,0),[1]*4)
TP=np.array(TP,'f4'); TN=np.array(TN,'f4'); TA=np.array(TA,'f4'); TI=np.array(TI,'i4')
fn=np.cross(TP[TI[:,1]]-TP[TI[:,0]],TP[TI[:,2]]-TP[TI[:,0]]); inv=(fn*TN[TI[:,0]]).sum(1)<0; TI[inv]=TI[inv][:,::-1]; print('temple',len(TP),len(TI),'a retourner',inv.sum())
# ------------------------------------------------------------ paquet binaire
buf=bytearray(); tete={}
def met(b): 
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(b); return o
def modele(nom,P_,N_,A_,I_):
    mn,mx=P_.min(0),P_.max(0); q=np.round((P_-mn)/np.maximum(mx-mn,1e-6)*65535).astype('<u2'); nn=np.concatenate([np.round(N_*127),np.round(A_[:,None]*127)],1).astype('i1'); i32=len(P_)>65535
    tete.setdefault('modeles',{})[nom]=dict(n=len(P_),ni=int(I_.size),p=met(q.tobytes()),nn=met(nn.tobytes()),i=met(I_.astype('<u4' if i32 else '<u2').tobytes()),i32=i32,mn=[round(float(v),4) for v in mn],mx=[round(float(v),4) for v in mx])
for n in sorted(MO): m=MO[n]; modele(n,m['P'],m['N'],m['ao'],m['I'])
modele('temple',TP,TN,TA,TI)
hq=np.round(H/ .004+8000).clip(0,65535).astype('<u2'); tete['sol']=dict(x0=X0,z0=Z0,nx=nx,nz=nz,h=met(hq.tobytes()),pas=.004,base=-32.0,l=met(np.stack([(Lt*255),(Lr*255),(Ao*255)],2).clip(0,255).astype('u1').tobytes()))
tete['libre']=dict(x0=SX0,z0=SZ0,nx=snx,nz=snz,pas=SP,d=met(np.clip(SDF*32+128,0,255).astype('u1').tobytes())); tete['temple']=dict(z0=TZ0,run=Run,rise=Rise,n=NM,sx=SX,sol=SOLT,ht=HT,cz=CZ,zh=ZH,rayon=BASE-(TIER-1)*IN); tete['soleil']=[float(v) for v in S]; tete['ruines']=P
za=np.arange(Z0,Z1+1,2.); tete['axe']=dict(z0=Z0,pas=2,c=[round(float(v),2) for v in axe(za)],w=[round(float(v),2) for v in demi(za)])
os.makedirs(D,exist_ok=True); open(D+'monde.js','w').write('/* Le monde des souvenirs : relief, ruines, temple et lumière calculés d’avance. Fabriqué par outils/niveau 4.4/ruines.py et monde.py */\nwindow.MONDE44={tete:'+json.dumps(tete,ensure_ascii=False,separators=(',',':'))+',\ndonnees:"'+base64.b64encode(bytes(buf)).decode()+'"};\n'); print('Mo',round(os.path.getsize(D+'monde.js')/1e6,2))
import cv2
cv2.imwrite('vu/libre.png',cv2.rotate(np.clip(SDF*20+128,0,255).astype('uint8'),cv2.ROTATE_90_CLOCKWISE))
v=np.dstack([Lt*255*.7+Ao*70]*3).clip(0,255).astype('uint8'); v[...,2]=(Lr*255*.7+Ao*70).clip(0,255); cv2.imwrite('vu/sol.png',cv2.rotate(v,cv2.ROTATE_90_CLOCKWISE))
