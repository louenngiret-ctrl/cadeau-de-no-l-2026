# Architecture de la grande salle (niveau 2.5) : géométrie + points à éclairer. Unités : mètres ; +x est, -z nord, y haut.
import numpy as np, json, base64, sys, subprocess, struct
SOL=-0.45; A=14.0; IN=16.6; EP=0.6; EX=20.0; B=IN*2/5; NAISS=5.2; ARC=2.62; HM=15.6; HV=22.6; RO=3.3
MAT={'mur':0,'pierre':1,'dalles':2,'verre':3,'ouest':4,'sol ouest':5,'noir':6,'voute':7,'nord':8,'sol nord':9,'est':10,'sol est':11,'os mur':12,'os tas':13}
VP,VN,VU,VM,TR=[],[],[],[],[]; nv=0
def grille(f,nu,nw,mat,uv,inv=False,ferme=False,vers=None):
    """surface parametree f(u,w) -> (x,y,z), u et w de 0 a 1 ; normale par differences finies (sens u x w)"""
    global nv
    u=np.linspace(0,1,nu+1); w=np.linspace(0,1,nw+1); U,W=np.meshgrid(u,w,indexing='ij'); U=U.ravel(); W=W.ravel()
    P=np.array(f(U,W),float).T; e=1e-4
    Uc,Wc=np.clip(U,.004,.996),np.clip(W,.004,.996); a=np.array(f(Uc+e,Wc),float).T-np.array(f(Uc-e,Wc),float).T; b=np.array(f(Uc,Wc+e),float).T-np.array(f(Uc,Wc-e),float).T
    N=np.cross(a,b); L=np.linalg.norm(N,axis=1,keepdims=True); N=N/np.maximum(L,1e-12)
    if vers is not None:
        C0=np.array(vers(P),float) if callable(vers) else np.array(vers,float)[None]; inv=bool((N*(C0-P)).sum(1).mean()<0)
    if inv: N=-N
    T=[np.asarray(k,float)*np.ones(len(P)) for k in uv(P,N,U,W)]; T=[k-np.round(k.mean()) for k in T]; VP.append(P); VN.append(N); VU.append(np.array(T,float).T); VM.append(np.full(len(P),MAT[mat]))
    i=np.arange(nu)[:,None]*(nw+1)+np.arange(nw)[None]; i=i.ravel(); q=np.stack([i,i+nw+1,i+nw+2,i,i+nw+2,i+1],1).reshape(-1,3)
    if inv: q=q[:,::-1]
    TR.append(q+nv); nv+=len(P)
def cote(s):   # repere local d'un cote : (t le long du mur, y, d vers l'exterieur depuis le centre) -> monde, vu de l'interieur
    if s=='n': return lambda t,y,d:(t,y,-d)
    if s=='s': return lambda t,y,d:(-t,y,d)
    if s=='e': return lambda t,y,d:(d,y,t)
    if s=='o': return lambda t,y,d:(-d,y,-t)
MUR=lambda t0=0:(lambda P,N,U,W:None)
def uvmur(ech,sens): return lambda P,N,U,W:((P[:,0] if sens=='x' else P[:,2])/ech,P[:,1]/ech)
def uvb(ech): # projection selon la normale dominante
    def f(P,N,U,W):
        n=np.abs(N); m=n.argmax(1); a=np.where(m==0,P[:,2],P[:,0]); b=np.where(m==1,P[:,2],P[:,1]); return a/ech,b/ech
    return f
def uvcyl(ech): return lambda P,N,U,W:(U*0+ (U)*uvcyl.per/ech,P[:,1]/ech)
def plaque(C,t0,t1,y0,y1,d,mat,ech,pas=.7,inv=False):   # panneau de mur droit, tourne vers le centre
    nu=max(1,int(np.ceil((t1-t0)/pas))); nw=max(1,int(np.ceil((y1-y0)/pas)))
    grille(lambda u,w:C(t0+(t1-t0)*u,y0+(y1-y0)*w,np.full_like(u,d) if np.ndim(d)==0 else d),nu,nw,mat,lambda P,N,U,W:((t0+(t1-t0)*U)/ech,(y0+(y1-y0)*W)/ech),inv)
def arcH(x,span,naiss=NAISS):   # hauteur de l'arc brise au-dessus de x (0 au centre), demi-portee span
    r=span*1.62; c=r-span; x=np.minimum(np.abs(x),span); return naiss+np.sqrt(np.maximum(r*r-(x+c)**2,0))
APEX=arcH(0,ARC)
def arc2(x,span,naiss):
    r=span*1.2; c=r-span; x=np.minimum(np.abs(x),span); return naiss+np.sqrt(np.maximum(r*r-(x+c)**2,0))
def rond(x,L,ys,ry): return ys+ry*np.sqrt(np.maximum(1-(np.clip(x/L,-1,1))**2,0))
PL,PY,PR=1.14,1.99,1.10   # ouverture des portes : demi-largeur, naissance, montee
def tore(C3,r,R0,mat,nu,nw,ech,a0=0,a1=2*np.pi): # C3(a)->(centre xyz, axe1 xyz, axe2 xyz)
    pass
def tube(centre,direc,nor,rx,nu,nw,mat,ech,demi=False,k0=0,k1=2*np.pi):
    """tube le long de centre(u) ; section cercle dans le plan (nor, binormale)"""
    def f(u,w):
        c=np.array(centre(u),float); n=np.array(nor(u),float); d=np.array(direc(u),float); b=np.cross(d.T,n.T).T; th=k0+(k1-k0)*w; r=rx(u) if callable(rx) else rx
        return c+r*(np.cos(th)*n+np.sin(th)*b)
    grille(f,nu,nw,mat,lambda P,N,U,W:(W*(k1-k0)*(rx if not callable(rx) else .3)/ech,U*nu*.7/ech),True)
def revolution(cx,cz,prof,mat,ech,seg=12,a0=0,a1=2*np.pi,lisse=False):   # profil [(r,y)...] tourne autour d'un axe vertical ; facettes par anneau
    for (r0,y0),(r1,y1) in zip(prof[:-1],prof[1:]):
        nw=max(1,int(np.ceil(np.hypot(r1-r0,y1-y0)/.9)))
        grille(lambda u,w:(cx+(r0+(r1-r0)*w)*np.cos(a0+(a1-a0)*u),y0+(y1-y0)*w,cz+(r0+(r1-r0)*w)*np.sin(a0+(a1-a0)*u)),seg,nw,mat,lambda P,N,U,W:(U*(a1-a0)*max(r0,r1,.2)/ech,(P[:,1]+ (P[:,0]-cx)*.0)/ech),True)

E_M,E_P,E_D=2.6,2.6,3.6   # taille des textures en metres
def portail(C,L,H,d0,arc,rangs,sens=-1,mat='pierre',base=SOL):
    # arcs moulures en retrait successif (rayon, ecart, saillie), chacun porte par deux colonnettes ; bandeau plat entre les arcs
    O=np.array(C(np.zeros(1),np.zeros(1),np.zeros(1)))
    for rr,e,sa in rangs:
        def ctr(u,e=e,sa=sa): an=np.pi*(1-u); x=(L+e)*np.cos(an); return C(x,arc(x,e),np.full_like(u,d0+sens*sa))
        def dr(u,ctr=ctr): h=1e-3; q=np.array(ctr(np.minimum(u+h,1)))-np.array(ctr(np.maximum(u-h,0))); return q/np.maximum(np.linalg.norm(q,axis=0),1e-9)
        tube(ctr,dr,lambda u:np.array(C(0*u,0*u,sens*np.ones_like(u)))-np.array(C(0*u,0*u,0*u)),rr,30,8,mat,E_P)
        for sg in (-1,1):
            x,_,z=[float(np.asarray(k)) for k in C(np.array(sg*(L+e)),np.array(0.),np.array(d0+sens*sa))]
            revolution(x,z,[(rr*1.7,base),(rr*1.7,base+.22),(rr*1.35,base+.28),(rr*1.35,base+.38),(rr*.92,base+.46),(rr*.92,H-.34),(rr*1.15,H-.30),(rr*1.0,H-.24),(rr*1.75,H-.05),(rr*1.8,H),(rr*1.8,H+.06)],mat,E_P,10)
    for (r0,e0,s0),(r1,e1,s1) in zip(rangs[:-1],rangs[1:]):
        grille(lambda u,w:C((L+e0+(e1-e0)*w)*np.cos(np.pi*(1-u)),arc((L+e0+(e1-e0)*w)*np.cos(np.pi*(1-u)),e0+(e1-e0)*w),d0+sens*(s0+(s1-s0)*w)),26,1,mat,lambda P,N,U,W:(U*3,W*.2),vers=lambda P:P+np.array([[float(np.asarray(k)) for k in C(np.array(0.),np.array(0.),np.array(float(sens)))]])-O.T)

# --- sol autour de l'arene
def anneau(x0,x1,z0,z1): 
    nu=max(1,int(np.ceil((x1-x0)/.7))); nw=max(1,int(np.ceil((z1-z0)/.7))); grille(lambda u,w:(x0+(x1-x0)*u,np.full_like(u,SOL),z0+(z1-z0)*w),nu,nw,'dalles',lambda P,N,U,W:(P[:,0]/E_D,P[:,2]/E_D),True)
a=A+.45
anneau(-EX,EX,-EX,-a); anneau(-EX,EX,a,EX); anneau(-EX,-a,-a,a); anneau(a,EX,-a,a)
for s in 'nseo':
    C=cote(s)
    # mur exterieur du bas-cote (avec la porte du couloir a l'ouest)
    if s=='o':
        L,H=1.55,1.95; plaque(C,-EX,-L,SOL,8.6,EX,'mur',E_M); plaque(C,L,EX,SOL,8.6,EX,'mur',E_M)
        bas=lambda u:arc2(-L+2*L*u,L,H); grille(lambda u,w:C(-L+2*L*u,bas(u)+(8.6-bas(u))*w,np.full_like(u,EX)),12,6,'mur',lambda P,N,U,W:((-L+2*L*U)/E_M,P[:,1]/E_M))
        portail(C,L,H,EX,lambda x,e:arc2(x,L+e,H),((.10,.10,.02),(.13,.36,.14),(.11,.62,.24)))
    elif s=='s': plaque(C,-EX,EX,SOL,8.6,EX,'mur',E_M)
    else:   # percé à la largeur des galeries nord et est : on voit loin par la porte ouverte
        plaque(C,-EX,-2.06,SOL,8.6,EX,'mur',E_M); plaque(C,2.06,EX,SOL,8.6,EX,'mur',E_M); plaque(C,-2.06,2.06,4.25,8.6,EX,'mur',E_M)
    # voute du bas-cote
    grille(lambda u,w:C(-EX+2*EX*u,6.6+2.8*np.sin(w*np.pi/2),EX-(EX-IN-EP)*(1-np.cos(w*np.pi/2))),50,6,'voute',lambda P,N,U,W:((-EX+2*EX*U)/E_P,W*4/E_P))
    # arcades : cinq travees
    for i in range(5):
        c=-IN+B*(i+.5); ferme=(i==2 and s in 'ne')
        t0,t1=c-B/2,c+B/2; col=np.unique(np.concatenate([np.linspace(-B/2,-ARC,2),np.linspace(-ARC,ARC,13),np.linspace(ARC,B/2,2)])); n=len(col)-1
        X=lambda u:np.interp(u*n,np.arange(n+1),col)
        bas=lambda u:np.where(np.abs(X(u))<ARC-1e-6,arcH(X(u),ARC),NAISS)
        for d,inv,h in ((IN,False,HM),(IN+EP,True,9.4)):
            if ferme and inv: continue
            grille(lambda u,w:C(c+X(u),bas(u)+(h-bas(u))*w,np.full_like(u,d)),n,12 if not inv else 5,'mur',lambda P,N,U,W:((c+X(U))/E_M,P[:,1]/E_M),inv)
        if ferme:   # portail : la travee est muree, avec l'ouverture de la porte
            dd=IN+.10; X2=lambda u:-ARC+2*ARC*u; bo_=lambda x:np.where(np.abs(x)<PL-1e-6,rond(x,PL,PY,PR),SOL); X3=lambda u:np.interp(u*20,np.arange(21),np.concatenate([np.linspace(-ARC,-PL-1e-4,4),PL*np.cos(np.linspace(np.pi,0,13))*.99999,np.linspace(PL+1e-4,ARC,4)]))
            grille(lambda u,w:C(c+X3(u),bo_(X3(u))+(np.maximum(arcH(X3(u),ARC),PY+PR+.02)-bo_(X3(u)))*w,np.full_like(u,dd)),20,16,'mur',lambda P,N,U,W:((c+X3(U))/E_M/.8,P[:,1]/E_M/.8),vers=(0,2,0))
            portail(lambda t,y,d:C(c+t,y,d),PL,PY,dd,lambda x,e:rond(x,PL+e,PY,PR+e),((.09,.11,.02),(.13,.34,.12),(.15,.64,.26),(.12,.96,.36)))
            # tableau : l'epaisseur du mur autour de la porte
            grille(lambda u,w:C(c+PL*np.cos(np.pi*(1-u)),rond(PL*np.cos(np.pi*(1-u)),PL,PY,PR),dd+(IN+1.2-dd)*w),18,3,'pierre',uvb(E_P),vers=lambda P:P*0+np.array([[float(np.asarray(k)) for k in C(np.array(c),np.array(1.),np.array(IN+.6))]]))
            for sg in (-1,1): grille(lambda u,w:C(np.full_like(u,c+sg*PL),SOL+(PY-SOL)*w,dd+(IN+1.2-dd)*u),3,6,'pierre',uvb(E_P),vers=lambda P:P*0+np.array([[float(np.asarray(k)) for k in C(np.array(c),np.array(1.),np.array(IN+.6))]]))
            grille(lambda u,w:C(-PL+2*PL*u,np.full_like(u,SOL+.002),IN-.2+1.4*w),3,4,'dalles',lambda P,N,U,W:(P[:,0]/E_D,P[:,2]/E_D),vers=(0,3,0))
        # intrados de l'arc
        def sof(u,w): x=-ARC+2*ARC*u; return C(c+x,arcH(x,ARC),IN+EP*w)
        grille(sof,20,2,'pierre',lambda P,N,U,W:(W*EP/E_P,U*7/E_P),True)
        # moulures de l'arc
        for rr,ex_,dd in ((.17,.10,.02),(.11,.36,.07)):
            def ctr(u,ex_=ex_,dd=dd): x=-(ARC+ex_)+2*(ARC+ex_)*u; return C(c+x,arcH(x,ARC+ex_),np.full_like(u,IN-dd))
            def dr(u,ctr=ctr): e=1e-3; q=np.array(ctr(u+e))-np.array(ctr(u-e)); return q/np.maximum(np.linalg.norm(q,axis=0),1e-9)
            tube(ctr,dr,lambda u:np.array(C(0*u,0*u,-np.ones_like(u)))-np.array(C(0*u,0*u,0*u)),rr,26,7,'pierre',E_P)
        # fenetre haute (lancette) : verre lumineux et encadrement
        fy,fh,fw=10.95,2.55,.98; 
        grille(lambda u,w:C(c-fw+2*fw*u,fy+(arcH(-fw+2*fw*u,fw,fy+fh)-fy)*w,np.full_like(u,IN-.03)),6,8,'verre',lambda P,N,U,W:(U,(P[:,1]-fy)/(arcH(0,fw,fy+fh)-fy)))
        def ctr(u):
            t=np.clip((u-.3)/.4,0,1); x=-(fw+.05)+2*(fw+.05)*t; y=np.where(u<.3,fy+fh*u/.3,np.where(u>.7,fy+fh*(1-u)/.3,arcH(x,fw+.05,fy+fh))); return C(c+x,y,np.full_like(u,IN-.05))
        def dr(u): e=1e-3; q=np.array(ctr(u+e))-np.array(ctr(u-e)); return q/np.maximum(np.linalg.norm(q,axis=0),1e-9)
        tube(ctr,dr,lambda u:np.array(C(0*u,0*u,-np.ones_like(u)))-np.array(C(0*u,0*u,0*u)),.13,30,7,'pierre',E_P)
        tube(lambda u:C(c-fw-.3+(2*fw+.6)*u,np.full_like(u,fy-.08),np.full_like(u,IN-.05)),lambda u:np.array(C(np.ones_like(u),0*u,0*u))-np.array(C(0*u,0*u,0*u)),lambda u:np.array([0*u,np.ones_like(u),0*u]),.15,5,7,'pierre',E_P)
    # corniches
    for y,r in ((10.1,.2),(HM,.26),(9.75,.1)):
        tube(lambda u:C(-IN+2*IN*u,np.full_like(u,y),np.full_like(u,IN-.04)),lambda u:np.array(C(np.ones_like(u),0*u,0*u))-np.array(C(0*u,0*u,0*u)),lambda u:np.array([0*u,np.ones_like(u),0*u]),r,44,8,'pierre',E_P)
    # voute : un quart (arc de cloitre) du haut du mur jusqu'a l'oculus
    def vo(u,w):
        w=np.clip(w,0,1); q=w**.82; d=IN+(RO-IN)*q; tt=(-1+2*u); x=tt*d; ang=np.arctan(tt); # pres du centre, on passe du carre au cercle
        k=np.clip((q-.45)/.55,0,1); k=k*k*(3-2*k); xc=RO*0+np.sin(ang)*d; dc=np.cos(ang)*d; X=x*(1-k)+xc*k; D=d*(1-k)+dc*k
        h=HM+(HV-HM)*np.sin(np.clip((IN-d)/(IN-RO),0,1)*np.pi/2)**.92; return C(X,h,D)
    grille(vo,40,18,'voute',lambda P,N,U,W:((-1+2*U)*(IN+(RO-IN)*W)/E_P/1.3,W*17/E_P/1.3))
    # nervures : au droit de chaque pilier et sur la diagonale
    for t in [-1]+[(-IN+B*i)/IN for i in range(1,5)]:
        def ctr(u,t=t): p=np.array(vo(np.full_like(u,(t+1)/2),u)); return p*np.array([[1],[1],[1]])-np.array([0*u,.05+0*u,0*u])
        def dr(u,ctr=ctr): e=1e-3; q=np.array(ctr(np.minimum(u+e,1)))-np.array(ctr(np.maximum(u-e,0))); return q/np.maximum(np.linalg.norm(q,axis=0),1e-9)
        r=.3 if t==-1 else .2
        def nr(u,dr=dr): d=dr(u); up=np.array([0*u,np.ones_like(u),0*u]); n=up-d*(up*d).sum(0); return n/np.linalg.norm(n,axis=0)
        tube(ctr,dr,nr,r,24,8,'pierre',E_P)
    # piliers
    for i in range(1,5):
        t=-IN+B*i; x,_,z=C(np.array(t),0,np.array(IN+EP/2)); x=float(x);z=float(z)
        revolution(x,z,[(1.02,SOL),(1.02,SOL+.35),(.9,SOL+.42),(.9,SOL+.62),(.72,SOL+.78),(.56,SOL+.86),(.56,NAISS-.85),(.66,NAISS-.8),(.62,NAISS-.7),(.95,NAISS-.18),(1.0,NAISS-.12),(1.0,NAISS+.02)],'pierre',E_P,16)
        for k in range(8):
            an=np.pi/8+k*np.pi/4; revolution(x+.56*np.cos(an),z+.56*np.sin(an),[(.15,SOL+.8),(.15,NAISS-.8)],'pierre',E_P,7)
        # colonnette montant jusqu'a la voute
        xi,_,zi=C(np.array(t),0,np.array(IN-.06)); revolution(float(xi),float(zi),[(.3,NAISS+.05),(.2,NAISS+.45),(.19,HM-.7),(.34,HM-.25),(.34,HM)],'pierre',E_P,10)
for sx in (-1,1):
    for sz in (-1,1):   # piliers d'angle
        x,z=sx*(IN+EP/2),sz*(IN+EP/2); revolution(x,z,[(1.25,SOL),(1.25,SOL+.5),(.95,SOL+.8),(.85,SOL+.9),(.85,NAISS-.8),(1.2,NAISS-.15),(1.2,NAISS+.05)],'pierre',E_P,18)
        revolution(sx*(IN-.05),sz*(IN-.05),[(.42,NAISS),(.32,NAISS+.5),(.32,HM-.6),(.5,HM)],'pierre',E_P,12)
# oculus : couronne de pierre et cheminee
grille(lambda u,w:(RO*(1-w)*np.cos(2*np.pi*u),HV+1.25*np.sin(w*np.pi/2),RO*(1-w)*np.sin(2*np.pi*u)),32,6,'voute',lambda P,N,U,W:(P[:,0]/E_P,P[:,2]/E_P),vers=(0,10,0))
for k_ in range(8):
    an=np.pi/8+k_*np.pi/4
    tube(lambda u:(RO*(1-u)*np.cos(an),HV+1.25*np.sin(u*np.pi/2)-.05,RO*(1-u)*np.sin(an)),lambda u:np.array([-np.cos(an)+0*u,0*u,-np.sin(an)+0*u]),lambda u:np.array([0*u,np.ones_like(u),0*u]),.13,6,7,'pierre',E_P)
revolution(0,0,[(1.15,HV+1.18),(1.15,HV+.98),(1.0,HV+.86),(.86,HV+.80)],'pierre',E_P,28)
tube(lambda u:(RO*np.cos(2*np.pi*u),np.full_like(u,HV),RO*np.sin(2*np.pi*u)),lambda u:np.array([-np.sin(2*np.pi*u),0*u,np.cos(2*np.pi*u)]),lambda u:np.array([0*u,np.ones_like(u),0*u]),.34,48,9,'pierre',E_P)
# ------------------------------------------------------------ les trois couloirs
CL,CHs=2.0,2.2; TC={'ouest':[],'nord':[],'est':[]}; rg=np.random.default_rng(5)
def lisse2(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def bosses(a,t,k=0):   # bruit doux
    return sum(np.sin(a*f1+t*f2+p)*g for f1,f2,p,g in ((1.3,.7,k,.5),(2.9,2.1,k*2.3+1,.3),(.6,3.3,k*1.7,.25),(5.3,4.1,k*.9,.16)))
def galerie(F,a0,a1,nom,t0=-CL,t1=CL,hs=CHs,pas=4.0,murs='mm',nerv=True,sol=True,premier=2.0):
    L=(t1-t0)/2; m=(t0+t1)/2; n=int(np.ceil((a1-a0)/.8)); ax=lambda P:None; mil=lambda P:np.stack(F(np.interp(P[:,AX],*ORD),np.full(len(P),1.2),np.full(len(P),m)),1)
    p0=np.array([float(np.asarray(k)) for k in F(np.array(a0),np.array(1.),np.array(m))]); p1=np.array([float(np.asarray(k)) for k in F(np.array(a1),np.array(1.),np.array(m))])
    def mil(P): d=(p1-p0); k=np.clip(((P-p0)@d)/(d@d),0,1); return p0+k[:,None]*d
    for t,mu in ((t0,murs[0]),(t1,murs[1])):
        if mu=='m': grille(lambda u,w:F(a0+(a1-a0)*u,SOL+(hs-SOL)*w,np.full_like(u,t)),n,5,nom,lambda P,N,U,W:((a0+(a1-a0)*U)/E_M,P[:,1]/E_M),vers=mil)
        elif mu=='o': grille(lambda u,w:F(a0+(a1-a0)*u,SOL+3.0*w,np.full_like(u,t)),n,5,'os mur',lambda P,N,U,W:((a0+(a1-a0)*U)/6.0,1-W),vers=mil); grille(lambda u,w:F(a0+(a1-a0)*u,SOL+3.0+(hs-SOL-3.0)*w,np.full_like(u,t)),n,2,nom,lambda P,N,U,W:((a0+(a1-a0)*U)/E_M,P[:,1]/E_M),vers=mil)
        # plinthe
        s_=np.sign(m-t)
        if mu=='m': grille(lambda u,w:F(a0+(a1-a0)*u,SOL+.42*np.minimum(1,w*2),t+s_*.10*(1-np.maximum(0,w*2-1))),n,2,nom,lambda P,N,U,W:((a0+(a1-a0)*U)/E_P,W*.5/E_P),vers=mil)
    X=lambda w:m-L*np.cos(np.pi*w)
    grille(lambda u,w:F(a0+(a1-a0)*u,arc2(X(w)-m,L,hs),X(w)),n,14,nom,lambda P,N,U,W:((a0+(a1-a0)*U)/E_M,W*L*2.9/E_M),vers=mil)
    if sol: grille(lambda u,w:F(a0+(a1-a0)*u,np.full_like(u,SOL),t0+(t1-t0)*w),n,max(6,int((t1-t0)/.7)),'sol '+nom,lambda P,N,U,W:((a0+(a1-a0)*U)/E_D,(t0+(t1-t0)*W)/E_D),vers=mil)
    if nerv:
        a=a0+premier; ra=.17 if L<3 else .24
        while a<a1-.5:
            def ctr(w,a=a): x=m-(L-.02)*np.cos(np.pi*w); return F(np.full_like(w,a),arc2(x-m,L-.02,hs)-.04,x)
            def dr(u,ctr=ctr): h=1e-3; q=np.array(ctr(np.minimum(u+h,1)))-np.array(ctr(np.maximum(u-h,0))); return q/np.maximum(np.linalg.norm(q,axis=0),1e-9)
            tube(ctr,dr,lambda u:np.array(F(np.ones_like(u),0*u,0*u))-np.array(F(0*u,0*u,0*u)),ra,22,8,nom,E_P)
            for t in (t0+.02,t1-.02):
                x,_,z=[float(np.asarray(k)) for k in F(np.array(a),np.array(0.),np.array(t))]; r=ra*1.1
                revolution(x,z,[(r*1.7,SOL),(r*1.7,SOL+.42),(r*1.3,SOL+.52),(r,SOL+.6),(r,hs-.42),(r*1.25,hs-.37),(r*1.05,hs-.28),(r*1.75,hs-.05),(r*1.8,hs+.05)],nom,E_P,12)
            a+=pas
def bout(F,a,nom,vers,t0,t1,haut,ouv=None,nt=26,ech=E_M,ny=12,os=False):
    """mur de bout, face a l'interieur (vers = point), ouverture ouv(t) = hauteur ou None"""
    X=lambda u:t0+(t1-t0)*u
    lo=(lambda x:np.where(np.isnan(ouv(x)),SOL,ouv(x))) if ouv else (lambda x:np.full_like(x,SOL)); h=lambda x:np.maximum(haut(x),lo(x)+.001)
    grille(lambda u,w:F(np.full_like(u,a),lo(X(u))+(h(X(u))-lo(X(u)))*w,X(u)),nt,ny,'os mur' if os else nom,(lambda P,N,U,W:(X(U)/6.0,1-(P[:,1]-SOL)/3.0)) if os else (lambda P,N,U,W:(X(U)/ech,P[:,1]/ech)),vers=vers)
def trou(L,f): return lambda x:np.where(np.abs(x)<L-1e-6,f(x),np.nan)
def mur_perce(F,a,nom,vers,t0,t1,haut,L,f,naiss):
    """mur de bout perce d'une arche centree en 0 : deux montants puis le dessus, pour un bord net"""
    for x0,x1 in ((t0,-L),(L,t1)):
        if x1-x0>.02: grille(lambda u,w:F(np.full_like(u,a),SOL+(haut(x0+(x1-x0)*u)+.02-SOL)*w,x0+(x1-x0)*u),max(8,int((x1-x0)/.09)),8,nom,lambda P,N,U,W:((x0+(x1-x0)*U)/E_M,P[:,1]/E_M),vers=vers)
    X=lambda u:-L*np.cos(np.pi*u); grille(lambda u,w:F(np.full_like(u,a),f(X(u))+(np.maximum(haut(X(u))+.02,f(X(u))+.001)-f(X(u)))*w,X(u)),28,5,nom,lambda P,N,U,W:(X(U)/E_M,P[:,1]/E_M),vers=vers)
def seuil(F,a0,a1,nom,L,f,naiss,mil):
    """epaisseur de mur : montants et sous-face de l'arche entre a0 et a1"""
    X=lambda u:-L*np.cos(np.pi*u); grille(lambda u,w:F(a0+(a1-a0)*w,f(X(u)),X(u)),16,2,nom,uvb(E_P),vers=mil)
    for sg in (-1,1): grille(lambda u,w:F(a0+(a1-a0)*u,SOL+(naiss-SOL)*w,np.full_like(u,sg*L)),2,5,nom,uvb(E_P),vers=mil)
    grille(lambda u,w:F(a0+(a1-a0)*u,np.full_like(u,SOL+.002),-L+2*L*w),2,4,'sol '+nom,lambda P,N,U,W:((a0+(a1-a0)*U)/E_D,(-L+2*L*W)/E_D),vers=mil)
pt=lambda F,a,y=1.,t=0.:tuple(float(np.asarray(k)) for k in F(np.array(float(a)),np.array(float(y)),np.array(float(t))))
voute=lambda x:arc2(x,CL,CHs)
# --- ouest : la galerie d'arrivee, l'ossuaire, l'antichambre de la salle
FO=lambda a,y,t:(-a,y,t); OA,OB=36.0,54.0; OT0,OT1=-5.4,3.6; OH=3.4; om=(OT0+OT1)/2; oL=(OT1-OT0)/2
arcO=lambda x:arc2(x,1.55,1.95); seuil(FO,EX,EX+.6,'ouest',1.55,arcO,1.95,pt(FO,EX+.3)); mur_perce(FO,EX+.6,'ouest',pt(FO,24),-CL,CL,voute,1.55,arcO,1.95)
galerie(FO,EX+.6,OA,'ouest',premier=1.9)
grand=lambda x:arc2(x-om,oL,OH)
for a,v in ((OA,45.),(OB,45.)): mur_perce(FO,a+(.0 if a==OA else 0),'ouest',pt(FO,v),OT0,OT1,grand,CL,voute,CHs); portail(lambda t,y,d,a=a:FO(d,y,t),CL,CHs,a,lambda x,e:arc2(x,CL+e,CHs),((.13,.10,.04),(.16,.42,.18)),sens=1 if a==OA else -1,mat='ouest')
galerie(FO,OA,OB,'ouest',OT0,OT1,OH,pas=6.0,murs='om',premier=3.0)
# bouts de l'ossuaire habilles d'os, a gauche de l'arche
for a,sg in ((OA+.03,1),(OB-.03,-1)): grille(lambda u,w:FO(np.full_like(u,a),SOL+3.0*w,OT0+(-CL-.75-OT0)*u),4,5,'os mur',lambda P,N,U,W:((OT0+(-CL-.75-OT0)*U)/6.0,1-W),vers=pt(FO,45,1,-3.5))
# piliers d'os
for a in (OA+3.0,OA+9.0,OA+15.0):
    x,_,z=pt(FO,a,0,-3.55); grille(lambda u,w:(x+.62*np.cos(2*np.pi*u),SOL+.3+3.0*w,z+.62*np.sin(2*np.pi*u)),18,5,'os mur',lambda P,N,U,W:(U*4.2/6.0+a*.13,1-W),vers=lambda P:P+(P-np.array([[x,0,z]]))*np.array([[1,0,1]]))
    revolution(x,z,[(.86,SOL),(.86,SOL+.22),(.7,SOL+.3)],'ouest',E_P,16); revolution(x,z,[(.62,SOL+3.3),(.70,SOL+3.36),(.66,SOL+3.46),(1.0,OH-.02),(1.05,OH+.1)],'ouest',E_P,16)
    TC['ouest'].append([x,2.35,z+.98])
# tas d'ossements : fond, et devant (cote camera)
def tasF(a,t): return SOL-.04+np.maximum(0,(1.25*lisse2(-t,1.35,3.6)*(1+.42*bosses(a*.9,t,1.))+.10*bosses(a*2.6,t*2.4,2.))*lisse2(a,OA+.1,OA+1.6)*(1-lisse2(a,OB-1.6,OB-.1)))
def tasD(a,t): return SOL-.04+np.maximum(0,(.72*lisse2(t,1.35,3.1)*(1+.55*bosses(a*.8,t,4.))+.08*bosses(a*2.9,t*2.2,3.))*lisse2(a,OA+.1,OA+2)*(1-lisse2(a,OB-2,OB-.1)))
grille(lambda u,w:FO(OA+(OB-OA)*u,tasF(OA+(OB-OA)*u,-1.25+(OT0+1.25)*w),-1.25+(OT0+1.25)*w),64,16,'os tas',lambda P,N,U,W:(P[:,0]/3.0,P[:,2]/3.0),vers=lambda P:P+np.array([[0,1,0]]))
grille(lambda u,w:FO(OA+(OB-OA)*u,tasD(OA+(OB-OA)*u,1.25+(OT1-1.25)*w),1.25+(OT1-1.25)*w),64,10,'os tas',lambda P,N,U,W:(P[:,0]/3.0,P[:,2]/3.0),vers=lambda P:P+np.array([[0,1,0]]))
galerie(FO,OB,66.0,'ouest',premier=2.0)
# le passage de la video : arche brisee, au bout
arcV=lambda x:arc2(x,1.2,1.75); mur_perce(FO,66.0,'ouest',pt(FO,60),-CL,CL,voute,1.2,arcV,1.75); portail(lambda t,y,d:FO(d,y,t),1.2,1.75,66.0,lambda x,e:arc2(x,1.2+e,1.75),((.10,.08,.02),(.13,.33,.13)),mat='ouest'); seuil(FO,66.0,67.0,'ouest',1.2,arcV,1.75,pt(FO,66.5))
for a in (EX+3.8,EX+11.8,OB+4.0): TC['ouest'].append(list(pt(FO,a,2.0,-CL+.30)))
# --- nord : la sortie ; est : la galerie des armures
arcP=lambda x:rond(x,PL,PY,PR)
for nom,F,fin in (('nord',lambda a,y,t:(t,y,-a),58.0),('est',lambda a,y,t:(a,y,-t),46.0)):
    d0=IN+1.2; mur_perce(F,d0,nom,pt(F,d0+4),-CL,CL,voute,PL,arcP,PY); galerie(F,d0,fin,nom,premier=2.2)
    bout(F,fin,nom,pt(F,fin-4),-CL,CL,voute); portail(lambda t,y,d,F=F:F(d,y,t),PL,PY,fin,lambda x,e,F=F:rond(x,PL+e,PY,PR+e),((.10,.13,.10),(.13,.42,.18)),mat=nom)
    if nom=='nord':
        for a in (24.0,32.0,40.0,48.0): TC[nom].append(list(pt(F,a,2.0,-CL+.30)))
        for t in (-1.72,1.72): TC[nom].append(list(pt(F,fin-.32,2.15,t)))
    else:
        for i,a in enumerate((22.0,26.0,30.0,34.0,38.0)):   # socles des cinq armures, en quinconce
            t=(-1 if i%2 else 1)*1.42; x,_,z=pt(F,a,0,t); c_=.42
            for (nx,nz) in ((1,0),(-1,0),(0,1),(0,-1)): grille(lambda u,w:(x+nx*c_+(-c_+2*c_*u)*abs(nz),SOL+.26*w,z+nz*c_+(-c_+2*c_*u)*abs(nx)),1,1,nom,uvb(E_P),vers=lambda P:P+np.array([[nx,0,nz]]))
            grille(lambda u,w:(x-c_+2*c_*u,np.full_like(u,SOL+.26),z-c_+2*c_*w),1,1,nom,uvb(E_P),vers=lambda P:P+np.array([[0,1,0]]))
        for a,t in ((24.0,-1),(28.0,1),(32.0,-1),(36.0,1),(40.0,-1)): TC[nom].append(list(pt(F,a,2.0,t*(CL-.30))))
P=np.concatenate(VP); N=np.concatenate(VN); U=np.concatenate(VU); M=np.concatenate(VM); T=np.concatenate(TR)
if __name__=='__main__':
    print('sommets',len(P),'triangles',len(T))
    # Cacasouille va de droite à gauche : les galeries ouest et nord sont construites pour une marche vers la droite, puis retournées
    for ids,ax in (((4,5,12,13),2),((8,9),0)):
        q=np.isin(M,ids); P[q,ax]*=-1; N[q,ax]*=-1
    TC['ouest']=[[x,y,-z] for x,y,z in TC['ouest']]; TC['nord']=[[-x,y,z] for x,y,z in TC['nord']]
    # verification de l'orientation : la normale geometrique du triangle doit suivre la normale du sommet
    g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); ok=(g*(N[T[:,0]]+N[T[:,1]]+N[T[:,2]])).sum(1); print('triangles retournes',int((ok<0).sum())); r=ok<0; T[r]=T[r][:,::-1]; g=np.linalg.norm(g,axis=1); T=T[g>1e-7]
    # torches : une par pilier, cote arene, et deux dans chaque bas-cote
    Tor=[]
    for s in 'nseo':
        C=cote(s)
        for i in range(1,5): t=-IN+B*i; Tor.append([float(v) for v in C(np.array(t),3.55,np.array(IN-.75))])
    Fen=[]
    for s in 'nseo':
        C=cote(s); n=C(np.array(0.),0.,np.array(-1.)); n0=C(np.array(0.),0.,np.array(0.))
        for i in range(5): c=-IN+B*(i+.5); Fen.append([float(v) for v in C(np.array(c),12.9,np.array(IN-.1))]+[float(a_-b_) for a_,b_ in zip(n,n0)])
    np.savez('salle.npz',P=P,N=N,U=U,M=M,T=T)
    with open('entree.bin','wb') as f:
        f.write(struct.pack('iiii',len(P),len(T),len(Tor),len(Fen))); f.write(P.astype('f4').tobytes()); f.write(N.astype('f4').tobytes()); f.write(M.astype('i4').tobytes()); f.write(T.astype('i4').tobytes()); f.write(np.array(Tor,'f4').tobytes()); f.write(np.array(Fen,'f4').tobytes())
    json.dump({'torches':Tor,'fenetres':Fen,'couloirs':TC},open('lumieres.json','w'))
