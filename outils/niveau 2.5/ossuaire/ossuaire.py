"""Ossuaire du niveau 2.5 : crâne (ScatteringSkull, Vladimir Petkovic pour Adobe, CC0) et os longs modélisés.
Sort deux matières empilées (mur et tas : couleur + relief) et des os 3D légers pour les poser devant. python3 ossuaire.py modeles|matieres"""
import numpy as np, json, struct, cv2, sys, io
from PIL import Image
G='/home/claude/travail/chat/khr/ScatteringSkull.glb'; OUT='/home/claude/cadeau-de-no-l-2026/assets/Le miroir de la Lune/'
def crane():
    f=open(G,'rb'); f.read(12); n,_=struct.unpack('<II',f.read(8)); j=json.loads(f.read(n)); n,_=struct.unpack('<II',f.read(8)); b=f.read(n)
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5123:'u2',5125:'u4',5126:'f4'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride')
        if st and st!=k*int(t[1]): return np.stack([np.frombuffer(b,t,k,o+st*q) for q in range(a['count'])])
        return np.frombuffer(b,t,a['count']*k,o).reshape(-1,k)
    p=j['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']).astype('f8'); N=acc(p['attributes']['NORMAL']).astype('f8'); U=acc(p['attributes']['TEXCOORD_0']); T=acc(p['indices']).reshape(-1,3).astype(int)
    v=j['bufferViews'][j['images'][0]['bufferView']]; im=np.array(Image.open(io.BytesIO(b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')).astype('f4')/255
    h,w=im.shape[:2]; ao=im[np.clip((U[:,1]*h).astype(int),0,h-1),np.clip((U[:,0]*w).astype(int),0,w-1),0]
    c=(P.min(0)+P.max(0))/2; P=P-c; P=P/(P[:,1].max()-P[:,1].min())   # hauteur 1
    return P,N,T,ao
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def caps(p,a,b,r0,r1):
    a,b=np.array(a),np.array(b); ab=b-a; h=np.clip(((p-a)@ab)/(ab@ab),0,1); return np.linalg.norm(p-a-h[...,None]*ab,axis=-1)-(r0+(r1-r0)*h)
def bo(p,c,r): return np.linalg.norm((p-np.array(c))/np.array(r),axis=-1)*min(r)-min(r)
def femur(p):   # longueur 1 selon y
    q=p.copy(); q[...,2]=q[...,2]-.03*np.cos(p[...,1]*3.0)
    d=caps(q,(0,-.36,0),(0,.33,0),.036,.034); d=smin(d,caps(q,(0,.32,0),(.085,.43,.01),.034,.032),.03); d=smin(d,bo(q,(.10,.445,.012),(.052,.052,.052)),.012); d=smin(d,bo(q,(-.018,.40,-.008),(.045,.062,.045)),.035); d=smin(d,bo(q,(.035,.30,-.025),(.022,.03,.022)),.03)
    d=smin(d,caps(q,(0,-.30,0),(0,-.41,0),.036,.062),.04); d=smin(d,bo(q,(-.045,-.445,-.012),(.043,.05,.066)),.022); d=smin(d,bo(q,(.045,-.445,-.012),(.043,.05,.066)),.022); return d
def tibia(p):
    d=caps(p,(0,-.40,0),(0,.36,.01),.027,.036); d=smin(d,bo(p,(0,.44,0),(.082,.042,.056)),.05); d=smin(d,bo(p,(.01,-.45,0),(.044,.036,.042)),.04); return smin(d,caps(p,(.075,-.44,-.02),(.065,.36,-.03),.012,.012),.008)
def cage(p):   # cage thoracique, hauteur 1
    d=caps(p,(0,-.62,-.24),(0,.5,-.26),.045,.036); d=smin(d,caps(p,(0,-.12,.24),(0,.40,.16),.03,.045),.03)
    for i in range(9):
        y=.44-.105*i; a=.17+.036*min(i,6)-.02*max(0,i-6); b=.22+.012*min(i,6); pe=.10+.02*i
        x,yy,z=p[...,0],p[...,1],p[...,2]; an=np.arctan2(np.abs(x)/a,-(z+.02)/b); ouv=2.85 if i<6 else 2.3-.2*(i-6); an2=np.clip(an,0,ouv); cx=np.sin(an2)*a*np.sign(x+1e-9); cz=-np.cos(an2)*b-.02; cy=y-pe*np.sin(an2*.62)**1.3+(.10*np.clip(an2-2.1,0,1)); dd=np.sqrt(((x-cx)*1.0)**2+((yy-cy)*.78)**2+(z-cz)**2)-.0165; d=smin(d,dd,.01)
    return d
def bassin(p):
    x=np.abs(p[...,0]); q=np.stack([x,p[...,1],p[...,2]],-1); d=bo(q,(0,.08,-.12),(.10,.17,.07)); al=np.maximum(bo(q,(.26,.10,0),(.27,.30,.17)),-bo(q,(.24,.15,.10),(.25,.29,.16))); d=smin(d,al,.05); an=np.sqrt(((np.hypot(q[...,0]-.17,(q[...,1]+.26))-.125)**2)+(q[...,2]-.04)**2)-.042; return smin(d,an,.05)
def maille(f,b,pas):
    from skimage.measure import marching_cubes
    ax=[np.arange(-b[k],b[k]+pas,pas) for k in range(3)]; g=np.stack(np.meshgrid(*ax,indexing='ij'),-1); v,t,n,_=marching_cubes(f(g),0,spacing=(pas,)*3); v=v-np.array(b); e=pas*.6; n=np.stack([f(v+np.eye(3)[k]*e)-f(v-np.eye(3)[k]*e) for k in range(3)],-1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; return v,n,t[:,::-1]
def rot(ax,a): c,s=np.cos(a),np.sin(a); return {'x':np.array([[1,0,0],[0,c,-s],[0,s,c]]),'y':np.array([[c,0,s],[0,1,0],[-s,0,c]]),'z':np.array([[c,-s,0],[s,c,0],[0,0,1]])}[ax]
def carte(P,T,R,ech,ao=None):   # carte de profondeur (vue selon -z), en pixels
    Q=P@R.T*ech; m=int(np.abs(Q[:,:2]).max())+3; S=2*m+1; Z=np.full((S,S),-1e9,'f4'); A=np.ones((S,S),'f4')
    tri=Q[T]; k=4; bar=[(i/k,j/k,1-(i+j)/k) for i in range(k+1) for j in range(k+1-i)]
    for a,b,c in bar:
        q=a*tri[:,0]+b*tri[:,1]+c*tri[:,2]; x=np.round(q[:,0]).astype(int)+m; y=m-np.round(q[:,1]).astype(int); o=np.argsort(q[:,2]); Z[y[o],x[o]]=np.maximum(Z[y[o],x[o]],q[o,2])
        if ao is not None: g=a*ao[T[:,0]]+b*ao[T[:,1]]+c*ao[T[:,2]]; ok=q[:,2]>=Z[y,x]-.6; A[y[ok],x[ok]]=g[ok]
    v=Z<-1e8; Zc=cv2.morphologyEx(np.where(v,-1e4,Z).astype('f4'),cv2.MORPH_CLOSE,np.ones((3,3))); Z=np.where(v&(Zc>-9e3),Zc,Z); return Z,A
def pose(H,C,Ao,Z,A,cx,cy,z0,teinte,tour=True):
    h,w=Z.shape; x0,y0=int(cx)-w//2,int(cy)-h//2; hh,ww=H.shape; ys,xs=np.nonzero(Z>-1e8); X=(xs+x0)%ww if tour else xs+x0; Y=ys+y0; ok=(Y>=0)&(Y<hh)&(X>=0)&(X<ww); X,Y,ys,xs=X[ok],Y[ok],ys[ok],xs[ok]; z=Z[ys,xs]+z0; g=z>H[Y,X]; H[Y[g],X[g]]=z[g]; C[Y[g],X[g]]=teinte; Ao[Y[g],X[g]]=A[ys[g],xs[g]]
def finir(H,C,Ao,nom,prof,pas):
    hh,ww=H.shape; r=np.random.default_rng(4); H=np.maximum(H,0); P_=lambda a,s:cv2.GaussianBlur(cv2.copyMakeBorder(a,0,0,200,200,cv2.BORDER_WRAP),(0,0),s)[:,200:-200]
    occ=np.ones_like(H); 
    for s,k in ((3,.9),(9,.8),(26,.75),(70,.6)): d=(P_(H,s)-H)/(s*1.6); occ*=np.clip(1-np.maximum(d,0)*k,.12,1)
    Hs=P_(H,.8); gx=(np.roll(Hs,-1,1)-np.roll(Hs,1,1))/2; gy=np.zeros_like(Hs); gy[1:-1]=(Hs[2:]-Hs[:-2])/2; n=np.stack([-gx,gy,np.ones_like(gx)*1.0],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    br=sum(P_(r.standard_normal(H.shape).astype('f4'),s)*s*k for s,k in ((1.2,.5),(5,.9),(22,1.3),(80,1.2))); br=br/br.std()
    c=np.array([.80,.72,.575])*C*(1+.10*br[...,None]); sale=np.clip(1-occ,0,1)[...,None]; c=c*(1-.55*sale)*np.array([1,1-.10,1-.22])**(sale*2.2); c*=(.35+.65*occ*(.4+.6*np.clip(Ao,0,1)))[...,None]; c*=np.clip(.55+.45*H/prof+.08*br,.35,1.05)[...,None]
    Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save(OUT+nom+'.webp',quality=84,method=6); rug=np.clip(.62+.05*br-.12*occ,.35,.95); Image.fromarray((np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,rug])*255).clip(0,255).astype('u1')).save(OUT+nom+' relief.webp',quality=88,method=6); return c,occ
if __name__=='__main__':
    r=np.random.default_rng(11); PC,NC,TC,AC=crane(); fe=maille(femur,(.17,.56,.16),.012); ti=maille(tibia,(.13,.54,.1),.012)
    if sys.argv[1]=='matieres':
        E=2048/6.0   # 6 m de large sur 3 m
        tc=lambda:(.78+.34*r.random())*np.array([1,1-.05*r.random(),1-.16*r.random()])
        W,Hh=2048,1024; H=np.zeros((Hh,W),'f4'); C=np.zeros((Hh,W,3),'f4')+.35; A=np.ones((Hh,W),'f4'); CR=[carte(PC,TC,rot('y',a)@rot('x',b),.215*E,AC) for a in(-.35,-.15,0,.12,.3) for b in(-.12,.08)]
        FB=[carte(fe[0],fe[2],rot('z',a)@rot('x',(np.pi/2 if k%2 else -np.pi/2)+r.normal()*.12)@rot('y',a),.66*E) for k,a in enumerate(r.random(26)*6.28)]
        FD=[carte(m[0],m[2],rot('z',a)@rot('y',r.random()*6),l*E) for a in np.linspace(0,np.pi*2,13)[:-1] for m,l in((fe,.45),(ti,.38))]
        for i in range(2600): k=r.integers(len(FD)); pose(H,C,A,*FD[k],r.random()*W,r.random()*Hh,4+14*i/2600,tc()*.62)
        for Z,_ in FB: Z-=Z[Z>-1e8].max()
        for Z,_ in CR: Z-=Z[Z>-1e8].max()
        y=Hh+8; rang=0
        while y>-30:
            if rang%6==4: 
                n=26; y-=38
                for i in range(n): k=r.integers(len(CR)); pose(H,C,A,*CR[k],(i+.5)*W/n+r.normal()*3,y+r.normal()*4,62+r.normal()*5,tc())
                y-=40
            else:
                n=66; y-=24
                for i in range(n): k=r.integers(len(FB)); pose(H,C,A,*FB[k],(i+.5*(rang%2))*W/n+r.normal()*4,y+r.normal()*3,40+r.normal()*7,tc())
            rang+=1
        c,_=finir(H,C,A,'mur d os',62,0); W=Hh=1024; E=1024/3.0; H=np.zeros((Hh,W),'f4'); C=np.zeros((Hh,W,3),'f4')+.3; A=np.ones((Hh,W),'f4')
        LO=[carte(m[0],m[2],rot('z',a)@rot('x',r.normal()*.2)@rot('y',r.random()*6),l*E) for a in np.linspace(0,np.pi*2,17)[:-1] for m,l in((fe,.45),(ti,.38))]; CR=[carte(PC,TC,rot('z',a)@rot('x',b)@rot('y',g),.215*E,AC) for a,b,g in r.random((22,3))*6.28]
        CG=maille(cage,(.45,.72,.4),.02); CA=[carte(CG[0],CG[2],rot('z',a)@rot('y',b),.46*E) for a,b in((.4,.2),(2.2,-.4),(4,.5),(5.4,3.0))]
        for i in range(1500):
            z=8+54*i/1500; u=r.random(); L_=CA if u<.012 else CR if u<.13 else LO; k=r.integers(len(L_)); Zz,Aa=L_[k]
            for dx in(0,):
                x,y=r.random()*W,r.random()*Hh
                for oy in(0,Hh,-Hh): pose(H,C,A,Zz,Aa,x,y+oy,z*.8-10,tc())
        finir(H,C,A,'tas d os',70,0)
        a=np.array(Image.open(OUT+'mur d os.webp').resize((1400,700))); b=np.array(Image.open(OUT+'tas d os.webp').resize((700,700))); Image.fromarray(np.hstack([a,b])).save('/tmp/os.jpg',quality=88)

    if sys.argv[1]=='modeles':
        import fast_simplification as fs, base64
        from scipy.spatial import cKDTree
        OS={'crane':(PC,NC,TC,AC,1100),'femur':(*fe,None,190),'tibia':(*ti,None,150),'cage':(*maille(cage,(.45,.72,.4),.016),None,1500),'bassin':(*maille(bassin,(.6,.5,.35),.02),None,420)}
        tete={}; mo=[]; o=0
        def met(a):
            global o
            b=a.tobytes(); b+=b'\0'*((-len(b))%4); q=o; mo.append(b); o+=len(b); return q
        for n,(P,N,T,ao,cible) in OS.items():
            Pf=P.astype('f4'); u,inv=np.unique(np.round(Pf,5),axis=0,return_inverse=True); T2=inv.reshape(-1)[T]; T2=T2[(T2[:,0]!=T2[:,1])&(T2[:,1]!=T2[:,2])&(T2[:,0]!=T2[:,2])]
            p,t=fs.simplify(u.astype('f4'),T2.astype('i4'),target_reduction=max(0,1-cible/len(T2)),agg=4); k=cKDTree(P); _,i=k.query(p,8); nn=N[i].mean(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
            if ao is None:   # creux : distance moyenne au reste du modèle dans la demi-sphère
                d=P[np.random.default_rng(1).integers(0,len(P),4000)]; v=d[None]-p[:,None]; l=np.linalg.norm(v,axis=-1); a=1-np.clip(((((v*nn[:,None]).sum(-1)/np.maximum(l,1e-6))>.25)&(l<.35)).mean(1)*2.4,0,.75)
            else: a=ao[i].mean(1)
            g=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]); r_=(g*(nn[t].sum(1))).sum(1)<0; t[r_]=t[r_][:,::-1]; mn,mx=p.min(0),p.max(0)
            tete[n]={'n':len(p),'ni':int(t.size),'mn':[round(float(x),5) for x in mn],'mx':[round(float(x),5) for x in mx],'p':met(np.round((p-mn)/(mx-mn)*65535).astype('u2')),'nn':met(np.hstack([np.round(nn*127),np.round(np.clip(a,0,1)*127)[:,None]]).astype('i1')),'i':met(t.astype('u2'))}; print(n,len(T),'->',len(t),'tri',a.min().round(2),a.max().round(2))
        S=OUT+'os.js'; open(S,'w').write('/* Os 3D de l\'ossuaire (outils/niveau 2.5/ossuaire) : crâne CC0 de Vladimir Petkovic (Adobe), os longs modélisés */\nwindow.OS25={tete:'+json.dumps(tete)+',donnees:"'+base64.b64encode(b''.join(mo)).decode()+'"};\n'); print(len(b''.join(mo))//1024,'Ko')
