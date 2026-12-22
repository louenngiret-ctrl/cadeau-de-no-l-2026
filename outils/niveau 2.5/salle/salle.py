# Architecture de la grande salle (niveau 2.5) : géométrie + points à éclairer. Unités : mètres ; +x est, -z nord, y haut.
import numpy as np, json, base64, sys, subprocess, struct
SOL=-0.45; A=14.0; IN=16.6; EP=0.6; EX=20.0; B=IN*2/5; NAISS=5.2; ARC=2.62; HM=15.6; HV=22.6; RO=3.3
MAT={'mur':0,'pierre':1,'dalles':2,'verre':3,'couloir':4,'sol couloir':5,'noir':6,'voute':7}
VP,VN,VU,VM,TR=[],[],[],[],[]; nv=0
def grille(f,nu,nw,mat,uv,inv=False,ferme=False):
    """surface parametree f(u,w) -> (x,y,z), u et w de 0 a 1 ; normale par differences finies (sens u x w)"""
    global nv
    u=np.linspace(0,1,nu+1); w=np.linspace(0,1,nw+1); U,W=np.meshgrid(u,w,indexing='ij'); U=U.ravel(); W=W.ravel()
    P=np.array(f(U,W),float).T; e=1e-4
    a=np.array(f(np.minimum(U+e,1+e),W),float).T-np.array(f(U-e,W),float).T; b=np.array(f(U,W+e),float).T-np.array(f(U,W-e),float).T
    N=np.cross(a,b); L=np.linalg.norm(N,axis=1,keepdims=True); N=N/np.maximum(L,1e-12)
    if inv: N=-N
    T=uv(P,N,U,W); VP.append(P); VN.append(N); VU.append(np.array(T,float).T); VM.append(np.full(len(P),MAT[mat]))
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
# --- sol autour de l'arene
def anneau(x0,x1,z0,z1): 
    nu=max(1,int(np.ceil((x1-x0)/.7))); nw=max(1,int(np.ceil((z1-z0)/.7))); grille(lambda u,w:(x0+(x1-x0)*u,np.full_like(u,SOL),z0+(z1-z0)*w),nu,nw,'dalles',lambda P,N,U,W:(P[:,0]/E_D,P[:,2]/E_D),True)
a=A+.45
anneau(-EX,EX,-EX,-a); anneau(-EX,EX,a,EX); anneau(-EX,-a,-a,a); anneau(a,EX,-a,a)
for s in 'nseo':
    C=cote(s)
    # mur exterieur du bas-cote (avec la porte du couloir a l'ouest)
    if s=='o':
        L,H=1.7,2.9; plaque(C,-EX,-L,SOL,8.6,EX,'mur',E_M); plaque(C,L,EX,SOL,8.6,EX,'mur',E_M)
        bas=lambda u:arcH(-L+2*L*u,L,H); grille(lambda u,w:C(-L+2*L*u,bas(u)+(8.6-bas(u))*w,np.full_like(u,EX)),8,6,'mur',lambda P,N,U,W:((-L+2*L*U)/E_M,P[:,1]/E_M))
        # encadrement
        for k,(rr,dd) in enumerate(((.16,.02),(.11,.24))):
            pts=lambda u,rr=rr,dd=dd:(np.where(u<.25,-L-.1,np.where(u>.75,L+.1,(-L-.1)+(2*L+.2)*(u-.25)*2)),)
            def ctr(u,dd=dd):
                t=np.clip((u-.22)/.56,0,1); x=(-(L+.06)+2*(L+.06)*t); y=np.where(u<.22,SOL+(H-SOL)*u/.22,np.where(u>.78,H-(H-SOL)*(u-.78)/.22,arcH(x,L+.06,H))); return C(x,y,np.full_like(u,EX-dd+.1))
            def dr(u): e=1e-3; q=np.array(ctr(u+e))-np.array(ctr(u-e)); return q/np.maximum(np.linalg.norm(q,axis=0),1e-9)
            tube(ctr,dr,lambda u:np.array(C(np.zeros_like(u),np.zeros_like(u),-np.ones_like(u)))-np.array(C(np.zeros_like(u),np.zeros_like(u),np.zeros_like(u))),rr,40,7,'pierre',E_P)
    else: plaque(C,-EX,EX,SOL,8.6,EX,'mur',E_M)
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
            L,H=1.32,3.25; dd=IN+.28; pr=lambda u:arcH(X2(u),ARC)
            plaque(C,c-ARC,c-L,SOL,H,dd,'mur',E_M*.8,.5); plaque(C,c+L,c+ARC,SOL,H,dd,'mur',E_M*.8,.5)
            X2=lambda u:-ARC+2*ARC*u; grille(lambda u,w:C(c+X2(u),H+(np.maximum(arcH(X2(u),ARC),H+.02)-H)*w,np.full_like(u,dd)),14,12,'mur',lambda P,N,U,W:((c+X2(U))/E_M/.8,P[:,1]/E_M/.8))
            # tableau de la porte (profondeur) et linteau
            for sg in (-1,1): grille(lambda u,w:C(np.full_like(u,c+sg*L),SOL+(H-SOL)*w,dd+.9*u),2,6,'pierre',uvb(E_P),sg>0)
            grille(lambda u,w:C(c-L+2*L*u,np.full_like(u,H),dd+.9*w),4,2,'pierre',uvb(E_P),True)
            tube(lambda u:C(c-L-.35+(2*L+.7)*u,np.full_like(u,H+.16),np.full_like(u,dd-.05)),lambda u:np.array(C(np.ones_like(u),0*u,0*u))-np.array(C(0*u,0*u,0*u)),lambda u:np.array([0*u,np.ones_like(u),0*u]),.17,8,8,'pierre',E_P)
            for sg in (-1,1): revolution(*(np.array(C(c+sg*(L+.24),0,dd-.08))[[0,2]]),[(.24,SOL),(.24,SOL+.35),(.15,SOL+.45),(.15,H-.2),(.25,H-.02),(.25,H+.05)],'pierre',E_P,9)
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
def cou(u,w): th=2*np.pi*u; return ((RO+.0)*np.cos(th),HV+1.6*w,RO*np.sin(th))
grille(cou,40,2,'pierre',lambda P,N,U,W:(U*20/E_P,W/E_P),True)
tube(lambda u:(RO*np.cos(2*np.pi*u),np.full_like(u,HV),RO*np.sin(2*np.pi*u)),lambda u:np.array([-np.sin(2*np.pi*u),0*u,np.cos(2*np.pi*u)]),lambda u:np.array([0*u,np.ones_like(u),0*u]),.34,48,9,'pierre',E_P)
# couloir en 3D (raccord avec la vue de cote) : x de -38 a -20
CX0,CH,CL=-38.0,4.35,2.0
grille(lambda u,w:(CX0+(-EX-CX0)*u,SOL+CH*w,np.full_like(u,-CL)),26,7,'couloir',lambda P,N,U,W:(P[:,0]/1.0,(P[:,1]-SOL)/1.0))
grille(lambda u,w:(CX0+(-EX-CX0)*u,SOL+CH*w,np.full_like(u,CL)),26,7,'couloir',lambda P,N,U,W:(P[:,0]/1.0,(P[:,1]-SOL)/1.0),True)
grille(lambda u,w:(CX0+(-EX-CX0)*u,np.full_like(u,SOL),-CL+2*CL*w),26,6,'sol couloir',lambda P,N,U,W:(P[:,0],P[:,2]),True)
grille(lambda u,w:(CX0+(-EX-CX0)*u,np.full_like(u,SOL+CH),-CL+2*CL*w),26,4,'couloir',lambda P,N,U,W:(P[:,0],P[:,2]))
# passage derriere la porte nord et derriere la porte est (profondeur sombre)
for s in 'ne':
    C=cote(s); y1=3.25; z0,z1=IN+1.18,IN+5.2
    for sg in (-1,1): grille(lambda u,w:C(np.full_like(u,sg*1.32),SOL+(y1-SOL)*w,z0+(z1-z0)*u),6,5,'pierre',uvb(E_P),sg>0)
    grille(lambda u,w:C(-1.32+2.64*u,np.full_like(u,y1),z0+(z1-z0)*w),3,6,'pierre',uvb(E_P),True); grille(lambda u,w:C(-1.32+2.64*u,np.full_like(u,SOL+.002),IN-.4+(z1-IN+.4)*w),3,8,'dalles',lambda P,N,U,W:(P[:,0]/E_D,P[:,2]/E_D))
    plaque(C,-1.32,1.32,SOL,y1,z1,'noir',1)
P=np.concatenate(VP); N=np.concatenate(VN); U=np.concatenate(VU); M=np.concatenate(VM); T=np.concatenate(TR)
if __name__=='__main__':
    print('sommets',len(P),'triangles',len(T))
    # verification de l'orientation : la normale geometrique du triangle doit suivre la normale du sommet
    g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); ok=(g*(N[T[:,0]]+N[T[:,1]]+N[T[:,2]])).sum(1); print('triangles retournes',int((ok<0).sum())); r=ok<0; T[r]=T[r][:,::-1]; g=np.linalg.norm(g,axis=1); T=T[g>1e-7]
    # torches : une par pilier, cote arene, et deux dans chaque bas-cote
    Tor=[]
    for s in 'nseo':
        C=cote(s)
        for i in range(1,5): t=-IN+B*i; Tor.append([float(v) for v in C(np.array(t),3.55,np.array(IN-.75))])
    for zz in (-1,): 
        for xx in (-26.0,-33.0): Tor.append([xx,2.15,-1.62])
    Fen=[]
    for s in 'nseo':
        C=cote(s); n=C(np.array(0.),0.,np.array(-1.)); n0=C(np.array(0.),0.,np.array(0.))
        for i in range(5): c=-IN+B*(i+.5); Fen.append([float(v) for v in C(np.array(c),12.9,np.array(IN-.1))]+[float(a_-b_) for a_,b_ in zip(n,n0)])
    np.savez('salle.npz',P=P,N=N,U=U,M=M,T=T)
    with open('entree.bin','wb') as f:
        f.write(struct.pack('iiii',len(P),len(T),len(Tor),len(Fen))); f.write(P.astype('f4').tobytes()); f.write(N.astype('f4').tobytes()); f.write(M.astype('i4').tobytes()); f.write(T.astype('i4').tobytes()); f.write(np.array(Tor,'f4').tobytes()); f.write(np.array(Fen,'f4').tobytes())
    json.dump({'torches':Tor,'fenetres':Fen},open('lumieres.json','w'))
