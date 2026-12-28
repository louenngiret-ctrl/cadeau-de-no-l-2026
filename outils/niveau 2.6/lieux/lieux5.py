from outils5 import *
A5=5.2; DIR=[(0,-1),(.70711,-.70711),(1,0),(.70711,.70711),(0,1),(-.70711,.70711),(-1,0),(-.70711,-.70711)]; COTE=2*A5*math.tan(PI/8); S2=COTE/2
def pt(k,s,d,y): ox,oz=DIR[k]; return (ox*A5-oz*s-ox*d,y,oz*A5+ox*s-oz*d)
def ryd(k,a=0): ox,oz=DIR[k]; return math.degrees(math.atan2(-ox,-oz))+a
OR=('dorure',(1.05,1.0,.95)); NOY=(1.30,.88,.62); ACA=(1.05,.62,.42); VIN=(.95,.10,.18); NUIT=(.16,.22,.62); ROSE=(1.55,.86,.84); IVO=(1.35,1.24,1.08)
EMBI='/home/claude/b26/img/'
def emblemes():   # un médaillon d'émail lie-de-vin, l'emblème doré à demi effacé
    from PIL import Image,ImageDraw,ImageFilter
    for i,n in enumerate(EMB):
        f=EMBI+f'embleme {n}.png'
        if os.path.exists(f): continue
        k=3; W=256*k; im=Image.new('RGBA',(W,W),(0,0,0,0)); d=ImageDraw.Draw(im); d.ellipse((6*k,6*k,W-6*k,W-6*k),fill=(214,170,96,255)); d.ellipse((18*k,18*k,W-18*k,W-18*k),fill=(74,16,28,255)); d.ellipse((26*k,26*k,W-26*k,W-26*k),outline=(196,150,80,255),width=3*k); embleme(n,d,k,128*k,128*k,76*k,(240,202,128))
        a=np.array(im).astype(np.float32); r=np.random.RandomState(i+3); g=cv2.resize(r.rand(26,26).astype(np.float32),(W,W),interpolation=cv2.INTER_CUBIC)*.6+cv2.resize(r.rand(90,90).astype(np.float32),(W,W),interpolation=cv2.INTER_CUBIC)*.4; u=np.clip((g-.60)*7,0,1)[...,None]*.62; a[:,:,:3]=a[:,:,:3]*(1-u)+np.array([96,58,40])*u; Image.fromarray(a.astype(np.uint8)).resize((256,256),Image.LANCZOS).save(f)
def chambre():
    emblemes(); L=Lieu('chambre',71,sondes=dict(x0=-4.8,nx=9,dx=1.2,y0=.6,ny=3,dy=1.1,z0=-4.8,nz=9,dz=1.2)); r=L.r; H=4.6; OBS=[]; PTS={}; LU=[]; L.points.update(obs=OBS,places=PTS,lueurs=LU,charnieres={})
    P=Prop().repere(); img=lambda n:KD+n+'.webp'
    T=lambda k,s,d,y0,l,h,mat,g='',**q:(lambda p,o:L.plan(p,(-o[1]*l,0,o[0]*l),(0,h,0),mat,groupe=g,**q))(pt(k,s,d,y0),DIR[k])
    def B3(k,s0,s1,y0,y1,d0,d1,mat,g='',f='aAcB',**q):
        ox,oz=DIR[k]; R=(-oz,0,ox); N=(-ox,0,-oz); w,h,p=s1-s0,y1-y0,d1-d0; Q=lambda s,d,y:pt(k,s,d,y)
        if 'c' in f: L.plan(Q(s0,d1,y0),(R[0]*w,0,R[2]*w),(0,h,0),mat,groupe=g,**q)
        if 'C' in f: L.plan(Q(s1,d0,y0),(-R[0]*w,0,-R[2]*w),(0,h,0),mat,groupe=g,**q)
        if 'a' in f: L.plan(Q(s0,d0,y0),(N[0]*p,0,N[2]*p),(0,h,0),mat,groupe=g,**q)
        if 'A' in f: L.plan(Q(s1,d1,y0),(-N[0]*p,0,-N[2]*p),(0,h,0),mat,groupe=g,**q)
        if 'B' in f: L.plan(Q(s0,d1,y1),(R[0]*w,0,R[2]*w),(-N[0]*p,0,-N[2]*p),mat,groupe=g,**q)
        if 'b' in f: L.plan(Q(s0,d0,y0),(R[0]*w,0,R[2]*w),(N[0]*p,0,N[2]*p),mat,groupe=g,**q)
    def pos(n,k,s,d,y=0,a=0,e=1,g='',**q): x,yy,z=pt(k,s,d,y); return L.poser(n,x,yy,z,ryd(k,a),e,groupe=g,**q)
    def obst(k,s0,s1,d,nom=''): OBS.append(dict(k=k,s=[s0,s1],d=d,nom=nom))
    def cadre(k,s0,s1,y0,y1,d,e=.09,p=.05,mat=OR,g=''):   # une vraie moulure en deux ressauts
        for (a,b,q0,q1) in ((0,1,0,p*.7),(.30,.72,p*.7,p)):
            for (x0,x1,z0,z1) in ((s0-e*(1-a),s1+e*(1-a),y0-e*(1-a),y0-e*(1-b)),(s0-e*(1-a),s1+e*(1-a),y1+e*(1-b),y1+e*(1-a)),(s0-e*(1-a),s0-e*(1-b),y0-e*(1-a),y1+e*(1-a)),(s1+e*(1-b),s1+e*(1-a),y0-e*(1-a),y1+e*(1-a))): B3(k,x0,x1,z0,z1,d+q0,d+q1,mat[0],g,f='aAcbB',teinte=mat[1],dens=1.2)
    def filet(k,s0,s1,y0,y1,d,e=.016,g=''):   # un mince filet d'or
        for (x0,x1,z0,z1) in ((s0,s1,y0,y0+e),(s0,s1,y1-e,y1),(s0,s0+e,y0,y1),(s1-e,s1,y0,y1)): B3(k,x0,x1,z0,z1,d,d+.008,'dorure',g,f='c',teinte=OR[1],dens=.7)
    def panneau(k,s0,s1,y0,y1,d,t=NOY,g='',mat='vieux bois'): B3(k,s0,s1,y0,y1,d,d+.020,mat,g,f='aAcbB',teinte=[a*1.12 for a in t]); B3(k,s0+.05,s1-.05,y0+.05,y1-.05,d+.020,d+.034,mat,g,f='aAcbB',teinte=[a*.92 for a in t]); filet(k,s0+.032,s1-.032,y0+.032,y1-.032,d+.018,.010,g)
    def lueur(p,t=.05,w=0,fam=0): LU.append([p[0],p[1],p[2],t]); w and L.lampe(fam,p[0],p[1],p[2],w,.05)
    def guirlande(A,n,pend=.10,t=.045,w=0):   # fil et petites ampoules entre des points
        Q=[]
        for a,b in zip(A,A[1:]):
            for i in range(9): u=i/9; Q.append(tuple(a[j]+(b[j]-a[j])*u-(pend*4*u*(1-u) if j==1 else 0) for j in range(3)))
        Q.append(tuple(A[-1])); P.repere(); P.tube(Q,.0035,'tige',4); D=[0]
        for a,b in zip(Q,Q[1:]): D.append(D[-1]+math.dist(a,b))
        for i in range(n):
            s=D[-1]*(i+.5)/n; j=max(1,next(q for q in range(len(D)) if D[q]>=s)); u=(s-D[j-1])/(D[j]-D[j-1]); p=[Q[j-1][q]+(Q[j][q]-Q[j-1][q])*u for q in range(3)]; P.ell((p[0],p[1]-.014,p[2]),(.009,.013,.009),'bougie',7,5); lueur((p[0],p[1]-.014,p[2]),t)
        if w: 
            for i in range(3): q=Q[int(len(Q)*(i+.5)/3)]; L.lampe(0,q[0],q[1]-.06,q[2],w/3,.25)
    def bougie(x,y,z,h=.12,q=.016,feu=5): P.repere(x,y,z); P.tour((0,0,0),[(q,0),(q,h),(q*.7,h+.002),(0,h-.004)],'bougie',10); L.flamme(x,y+h+.012,z,.055,feu,0,'bougie')
    def drape(x,z,y0,y1,rx,rz,mat,t,ry=0,tie=.40,pli=9,serre=.45,g='',nu=54,nv=20,bas=1.15):   # un rideau rassemblé : une colonne de plis, serrée par une embrasse
        c,s_=math.cos(math.radians(ry)),math.sin(math.radians(ry))
        def f(u,v):
            q=(serre+(1-serre)*min(1,abs(v-tie)/.22)**.8) if tie else 1; q*=(bas if v<.05 else 1); a=2*PI*(1-u); w=1+.24*math.sin(pli*a+2.2*math.sin(v*3)); X,Z=rx*q*w*math.cos(a),rz*q*w*math.sin(a); return (x+X*c+Z*s_,y0+(y1-y0)*v,z-X*s_+Z*c)
        L.surf(f,2.6*(rx+rz)*2,y1-y0,mat,nu=nu,nv=nv,teinte=t,groupe=g)
        if tie: yt=y0+(y1-y0)*tie; L.surf(lambda u,v:(lambda a:(x+(rx*serre*1.32*math.cos(a))*c+(rz*serre*1.32*math.sin(a))*s_,yt-.03+.06*v,z-(rx*serre*1.32*math.cos(a))*s_+(rz*serre*1.32*math.sin(a))*c))(2*PI*(1-u)),1.0,.07,'dorure',nu=20,teinte=OR[1],groupe=g)
    # ================================================================ l'enveloppe
    L.S.append(dict(f=lambda u,v:(-A5+2*A5*u,0,A5-2*A5*v),w=2*A5,h=2*A5,nu=1,nv=1,m=('parquet',(.84,.68,.58)),uv0=(0,0),d=1.5,t=False,g='',uvw=None)); DA=(1.06,1.10,1.22)
    for k in range(8):
        if k==0:
            LF,y0,y1=2.7,.62,3.95; l=LF; n=16; YS=ys=y1-l/2
            for a,b in ((-S2,-l/2),(l/2,S2)): T(k,a,0,0,b-a,1.1,'vieux bois',teinte=NOY); T(k,a,0,1.1,b-a,3.0,'damas',teinte=DA)
            T(k,-l/2,0,0,l,y0,'vieux bois',teinte=NOY); arcf=lambda t,q=0:(-math.cos(t*PI)*(LF/2-q),YS+math.sin(t*PI)*(LF/2-q)); L.surf(lambda u,v:pt(0,arcf(u)[0],0,arcf(u)[1]+(4.1-arcf(u)[1])*v),l,1.0,'damas',nu=n,teinte=DA,uvw=lambda p:(p[0]/1.15,p[1]/1.15))
            ep=.62; L.surf(lambda u,v:pt(0,arcf(1-u)[0],-ep*(1-v),arcf(1-u)[1]),l*1.57,ep,'marbre',nu=n,teinte=(1.0,.94,.92)); B3(0,-l/2,l/2,y0-.06,y0,-ep,0,'marbre','', 'B',teinte=(1,.94,.92))
            for s,x in ((1,-l/2),(-1,l/2)): p=pt(0,x,0 if s>0 else -ep,y0); L.plan(p,(0,0,-ep if s>0 else ep),(0,ys-y0,0),'marbre',teinte=(1,.94,.92))
            for (q,e,dd) in ((0,.11,.05),(.03,.05,.075)):   # l'encadrement doré de la fenêtre
                L.surf(lambda u,v,q=q,e=e,dd=dd:(lambda a:pt(0,-math.cos(a)*(LF/2+q+e*v),dd,YS+math.sin(a)*(LF/2+q+e*v)))(u*PI),l*1.6,e,'dorure',nu=24,teinte=OR[1]); L.surf(lambda u,v,q=q,e=e,dd=dd:(lambda a:pt(0,-math.cos(a)*(LF/2+q+e),dd*(1-v),YS+math.sin(a)*(LF/2+q+e)))(u*PI),l*1.6,dd,'dorure',nu=24,teinte=OR[1])
                for s in (-1,1): B3(0,min(s*(l/2+q),s*(l/2+q+e)),max(s*(l/2+q),s*(l/2+q+e)),.50,YS,0,dd,'dorure',teinte=OR[1])
            L.mur(-3.4,3.4,-7,9,-A5-ep,'mur en ardoises',-1,trous=[(0,l,y0,y1,'plein')],prof=.01,dens=.4,teinte=(.9,.92,1.05))
            Zf=-A5-.36; bar=lambda x0,y0_,x1,y1_,w=.022:(lambda dx,dy,q:(L.surf(lambda u,v:(x0+dx*u-dy/q*w*(v*2-1),y0_+dy*u+dx/q*w*(v*2-1),Zf+.02),q,2*w,'dorure',teinte=(.60,.52,.48)),L.surf(lambda u,v:(x0+dx*(1-u)-dy/q*w*(v*2-1),y0_+dy*(1-u)+dx/q*w*(v*2-1),Zf-.02),q,2*w,'dorure',teinte=(.60,.52,.48))))(x1-x0,y1_-y0_,math.hypot(x1-x0,y1_-y0_))
            for x in (-.45,.45): bar(x,y0,x,ys+.02,.026)
            for y in (y0+.02,1.55,ys): bar(-l/2,y,l/2,y,.026 if y!=1.55 else .018)
            for i in range(12): a,b=i*PI/12,(i+1)*PI/12; bar(-math.cos(a)*.62,ys+.02+math.sin(a)*.62,-math.cos(b)*.62,ys+.02+math.sin(b)*.62)
            for a in (PI*.25,PI*.5,PI*.75): bar(-math.cos(a)*.62,ys+math.sin(a)*.62,-math.cos(a)*1.34,ys+math.sin(a)*1.34)
            for i in range(10): a,b=.35+i*.24,.35+(i+1)*.24; bar(.02-math.cos(a)*.30,ys+.30-math.sin(a)*.24,.02-math.cos(b)*.30,ys+.30-math.sin(b)*.24)
        elif k==4: l=2.0; hp=2.5; [T(k,a,0,0,S2-1,4.1,'vieux bois',teinte=[q*.72 for q in NOY]) for a in (-S2,1.0)]; T(k,-1,0,hp,2,4.1-hp,'vieux bois',teinte=[q*.72 for q in NOY])
        else:
            T(k,-S2,0,0,COTE,1.1,'vieux bois',teinte=NOY); T(k,-S2,0,1.1,COTE,3.0,'damas',teinte=DA)
            if k not in (5,): 
                for i in range(6): s=-S2+.16+i*.672; panneau(k,s,s+.60,.22,.96,0)
            if k!=5: filet(k,-S2+.20,S2-.20,1.28,3.84,.004,.022); filet(k,-S2+.26,S2-.26,1.34,3.78,.004,.008)
        # plinthe, cimaise, corniche : bois et or, en ressauts
        MO=[(0,.14,.05,'vieux bois',NOY),(.14,.165,.035,'dorure',OR[1]),(1.05,1.10,.04,'vieux bois',NOY),(1.10,1.125,.062,'dorure',OR[1]),(1.125,1.16,.05,'vieux bois',NOY),(3.92,3.95,.04,'dorure',OR[1]),(3.95,4.06,.06,'vieux bois',NOY),(4.06,4.09,.10,'dorure',OR[1]),(4.40,4.44,.16,'dorure',OR[1]),(4.44,4.6,.22,'vieux bois',NOY)]
        for (a,b,e_,m_,t_) in MO:
            if k==0 and b<1.2: B3(k,-S2,-1.49,a,b,0,e_,m_,teinte=t_); B3(k,1.49,S2,a,b,0,e_,m_,teinte=t_)
            elif k==4 and b<2.6: B3(k,-S2,-1.0,a,b,0,e_,m_,teinte=t_); B3(k,1.0,S2,a,b,0,e_,m_,teinte=t_)
            else: B3(k,-S2,S2,a,b,0,e_,m_,teinte=t_,f='cBb')
        L.surf(lambda u,v,k=k:pt(k,-S2+COTE*u,.10*(1-math.cos(v*PI/2))+.06*v,4.09+.31*math.sin(v*PI/2)),COTE,.38,'damas',nu=2,nv=5,teinte=(1.5,1.2,1.0))
        for i in range(27): s=-S2+.10+i*.158; B3(k,s,s+.075,4.02,4.06,.06,.085,'dorure',f='aAcb',teinte=OR[1],dens=.6)
    CE=[]
    for k in range(8):   # colonnes d'angle, bagues et chapiteaux d'or ; nervures dorées du plafond
        a=PI/8+k*PI/4; R=A5/math.cos(PI/8)-.07; x,z=math.sin(a)*R,-math.cos(a)*R; L.tour([(.17,0),(.17,.16),(.125,.21),(.125,1.0),(.16,1.06),(.16,1.14)],x,z,'vieux bois',seg=12,teinte=NOY); L.tour([(.105,1.16),(.095,2.5),(.100,3.78)],x,z,'vieux bois',seg=12,teinte=[q*1.1 for q in NOY])
        for (y,q,h_) in ((1.14,.15,.05),(2.48,.115,.05),(3.74,.13,.06)): L.tour([(q*.8,y),(q,y+h_*.3),(q,y+h_*.7),(q*.8,y+h_)],x,z,'dorure',seg=14,teinte=OR[1])
        L.tour([(.10,3.80),(.12,3.86),(.20,4.02),(.21,4.08),(.21,4.6)],x,z,'dorure',seg=12,teinte=OR[1]); CE.append((x,z)); x1,z1=x*.965,z*.965; A=[(x1+(x1*.115-x1)*u,H-.055+.0*u,z1+(z1*.115-z1)*u) for u in [i/8 for i in range(9)]]; dx,dz=math.cos(a),math.sin(a)
        for (e,y,m_) in ((.075,H-.055,'vieux bois'),(.028,H-.085,'dorure')): L.surf(lambda u,v,A=A,e=e,y=y,dx=dx,dz=dz:(lambda p:(p[0]+dx*e*(1-2*v),y,p[2]+dz*e*(1-2*v)))(A[int(round(u*8))]),4.6,2*e,m_,nu=8,teinte=NOY if m_!='dorure' else OR[1]); [L.surf(lambda u,v,A=A,e=e,y=y,sg=sg,dx=dx,dz=dz:(lambda p:(p[0]+dx*e*sg,y+(H-y)*v,p[2]+dz*e*sg))(A[int(round((u if sg<0 else 1-u)*8))]),4.6,H-y,m_,nu=8,teinte=NOY if m_!='dorure' else OR[1]) for sg in (-1,1)]
    P.repere(0,H-.02,0); P.grille(lambda u,v:(lambda a,q:(math.cos(a)*q,0,math.sin(a)*q))(2*PI*u+PI/8,5.62*v),32,10,'plafond'); u0,v0,u1,v1=ZONES['plafond']; P.U=[[(u0+(u1-u0)*(P.V[i][0]/11.3+.5),v0+(v1-v0)*(P.V[i][2]/11.3+.5)) for i in f] for f in P.F]
    for (r0,r1,y0_,y1_) in ((.52,.74,H-.10,H-.03),(.74,.80,H-.13,H-.03),(.20,.34,H-.09,H-.02)): L.surf(lambda u,v:(lambda a,q:(math.cos(a)*q,y0_ if 0 else H-.10,math.sin(a)*q))(2*PI*u,r0+(r1-r0)*v) if False else (math.cos(2*PI*u)*(r0+(r1-r0)*v),y0_,math.sin(2*PI*u)*(r0+(r1-r0)*v)),4,r1-r0,'dorure',nu=36,teinte=OR[1]); L.surf(lambda u,v:(math.cos(-2*PI*u)*r1,y0_+(H-y0_)*v,math.sin(-2*PI*u)*r1),4.5,.12,'dorure',nu=36,teinte=OR[1]) if False else None
    for i in range(16): a=2*PI*i/16; P.repere(math.cos(a)*.43,H-.05,math.sin(a)*.43,-math.degrees(a)); P.ell((0,0,0),(.075,.025,.035),'or_',10,6)
    # tapis de lune, puis une peau claire devant le feu et une descente de lit
    P.repere(0,.012,0); i0=len(P.F); P.grille(lambda u,v:(lambda a,q:(math.sin(a)*q,0,math.cos(a)*q))(2*PI*u,1.95*v),48,14,'tapis'); u0,v0,u1,v1=ZONES['tapis']
    for j in range(i0,len(P.F)): P.U[j]=[(u0+(u1-u0)*(.5+P.V[i][0]/1.95*.5),v0+(v1-v0)*(.5-P.V[i][2]/1.95*.5)) for i in P.F[j]]
    def peau(k,s,d,l,p_,a0=0,t=(1.05,.98,.90)): L.surf(lambda u,v:(lambda a:(lambda q:pt(k,s+math.sin(a)*l*q*v,d+math.cos(a)*p_*q*v,.012+.028*(1-v**6)))(1+.075*math.sin(3*a+a0)+.045*math.sin(5*a+1+a0)-.022*abs(math.sin(38*a))-.012*abs(math.sin(61*a+1))))(-2*PI*u),2.6*(l+p_)/2,(l+p_)/2,'fourrure',nu=230,nv=5,teinte=t,uvw=lambda q:(q[0]/.8,q[2]/.8))
    peau(5,.34,1.55,.82,.60,1); peau(2,1.35,1.45,.55,.85,2,(1.2,.86,.86)); peau(7,-.05,1.45,.72,.52,.5,(1.1,.95,.95))
    # ================================================================ N : la fenêtre, sa banquette, ses velours
    B3(0,-1.5,1.5,0,.40,0,.66,'vieux bois',teinte=NOY); [panneau(0,-1.44+i*.72,-.72+i*.72-.03,.05,.36,.66) for i in range(4)]; B3(0,-1.55,1.55,.38,.42,0,.71,'dorure',teinte=OR[1]); L.surf(lambda u,v:pt(0,-1.52+3.04*u,.05+.64*(1-v),.42+.10*(math.sin(PI*min(1,max(0,v)))**.30)*(1-.10*abs(math.sin(u*3*PI*1.0))**8) - .55*math.exp(-((u*3.04-1.52+.2)/.30)**2)*0),3.04,.80,'velours',nu=36,nv=10,teinte=VIN)
    for s in (-1,1):
        x,_,z=pt(0,s*1.70,.24,0); drape(x,z,.03,3.80,.27,.15,'velours',VIN,0,.36,11); x,_,z=pt(0,s*1.98,.20,0); drape(x,z,.03,3.80,.15,.12,'velours',[q*.72 for q in VIN],0,None,7)
    P.repere(); P.tube([pt(0,-2.10,.24,3.80),pt(0,2.10,.24,3.80)],.024,'laiton',8); [P.ell(pt(0,s*2.12,.24,3.80),.05,'or_',12,8) for s in (-1,1)]
    n=5
    for i in range(n):   # le lambrequin : cinq festons et leur frange d'or
        a=-1.95+3.9*i/n; b=a+3.9/n; L.surf(lambda u,v,a=a,b=b:pt(0,a+(b-a)*u,.42-.05*v+.05*math.sin(PI*u)*(1-v)+.020*math.sin(v*17)*(1-abs(2*u-1)),3.78-(.16+.30*math.sin(PI*u)**.8)*(1-v)),b-a,.44,'velours',nu=16,nv=10,teinte=VIN); P.repere(); P.tube([pt(0,a+(b-a)*u,.43+.05*math.sin(PI*u),3.62-.30*math.sin(PI*u)**.8) for u in [j/14 for j in range(15)]],.014,'or_',6)
        for j in range(15): u=(j+.5)/15; q=pt(0,a+(b-a)*u,.43+.05*math.sin(PI*u),3.61-.30*math.sin(PI*u)**.8); P.tube([q,(q[0],q[1]-.055,q[2])],.006,'or_',4)
    B3(0,-2.0,2.0,3.76,3.90,.02,.40,'vieux bois',f='aAcbB',teinte=NOY); B3(0,-2.03,2.03,3.88,3.92,.0,.43,'dorure',f='aAcB',teinte=OR[1]); B3(0,-2.03,2.03,3.74,3.765,.0,.42,'dorure',f='aAcb',teinte=OR[1])
    OB=N5+'Obj/Obj/'; tissu(L,'c rose',OB+'Pillow_7.obj',('velours',(1.5,.62,.66)),l=.46,debout=True,tri=4500); tissu(L,'c damas',OB+'Pillow_11.obj',('damas',(1.5,1.35,1.3)),l=.50,debout=True,tri=4500,dens=1.6); tissu(L,'c nuit',OB+'Pillow_2.obj',('velours',NUIT),l=.42,debout=True,tri=4500); tissu(L,'c or',OB+'Pillow_2.obj',('jacquard',(1.6,1.1,.42)),l=.40,debout=True,tri=4500); tissu(L,'c ivoire',OB+'Pillow_rectangular_5.obj',('courtepointe',(1.25,1.18,1.10)),l=.70,debout=True,tri=6000); tissu(L,'c velours',NU+'28160_PatternedVelvetPillow_Pink.obj',('velours',(1.75,.60,.70)),l=.52,debout=True,tri=7000)
    for n_,s,d,a,e,y in (('c damas',-1.20,.20,16,.95,.50),('c velours',-.93,.30,28,.80,.50),('c or',1.20,.18,-12,1,.50),('c rose',1.00,.30,-26,.92,.50),('c nuit',1.30,.42,-50,.75,.50)): pos(n_,0,s,d,y,a,e,rx=-14)
    OBS.append(dict(k=0,s=[-1.55,1.55],d=.74,nom='banquette')); PTS['fenetre']=pt(0,0,.7,1.6)
    L.modele('ukulele',PH+'ukulélé.glb',h=.58); pos('ukulele',0,1.80,.62,0,-25,rx=-10); PTS['ukulele']=pt(0,1.80,.62,.3)
    L.modele('lunette',L3+'comet-seeker.glb',h=1.5,tri=12000); pos('lunette',1,-1.72,.62,0,60); PTS['lunette']=pt(1,-1.72,.62,1.1); OBS.append(dict(x=pt(1,-1.72,.62,0)[0],z=pt(1,-1.72,.62,0)[2],r=.30))
    L.modele('coquille',N5+'2K+seashell/2K seashell/shell.glb',l=.24,tri=9000)
    x,y,z=pt(0,-1.02,.30,3.05); P.repere(x,y,z,0,1); P.tour((0,0,0),[(.0,.02),(.09,.0),(.095,-.012),(.0,-.012)],'boisclair',14); P.tube([(0,.02,0),(0,.60,0)],.003,'corail',4)
    for i in range(7):
        a=2*PI*i/7; q=.075; l=.30+.13*((i*3)%4)/3; P.tube([(q*math.sin(a),0,q*math.cos(a)),(q*math.sin(a),-l,q*math.cos(a))],.0025,'creme',4); [P.ell((q*math.sin(a),-.06-j*.075,q*math.cos(a)),.0085,('perle','rose','or_')[(i+j)%3],7,5) for j in range(4)]; P.ell((q*math.sin(a),-l-.03,q*math.cos(a)),(.030,.036,.012),('perle','corail','sable','pastel')[i%4],10,6)
    PTS['carillon']=(x,y-.2,z); P.repere()
    for i in range(34): a=r.uniform(-1,1); P.feuille((a*1.9+r.uniform(-.3,.3),.02+.02*r.random(),-4.2+abs(r.gauss(0,.7))),r.uniform(.05,.085),r.choice(['feuille','feuille2','feuille3','orange','ocre']),r.uniform(0,6.28),r.uniform(-.25,.25))
    tx=N5+'pumpkins/tex/'; tissu(L,'cit a',N5+'pumpkins/pumpkins.fbx',[('velours',(1.75,.62,.16)),('vieux bois',(1.0,.9,.6))],h=.26,garde='pumpkin1_.*[Ll]evel2',choix=lambda c,h:1 if h>.72 else 0); tissu(L,'cit b',N5+'pumpkins/pumpkins.fbx',[('velours',(1.55,1.30,1.05)),('vieux bois',(1.0,.9,.6))],h=.22,garde='pumpkin2_.*[Ll]evel2',choix=lambda c,h:1 if h>.72 else 0); tissu(L,'cit c',N5+'pumpkins/pumpkins.fbx',[('velours',(1.30,.22,.20)),('vieux bois',(1.0,.9,.6))],h=.34,garde='pumpkin3_.*[Ll]evel2',choix=lambda c,h:1 if h>.82 else 0)
    # ================================================================ NE : le bureau et la carte de Tout Whippin
    L.modele('console',PH+'console classique.glb',l=1.75,teinte=(2.1,1.35,.95)); hb=L.cache['console']['taille'][2]*.76; pos('console',1,.05,.38,0,0,(1,.76,1)); obst(1,-.90,1.0,.72,'bureau'); PTS['bureau']=pt(1,.05,.42,hb+.15); B3(1,-.40,.42,hb-.19,hb-.07,.62,.655,'vieux bois','tiroir',teinte=ACA); filet(1,-.36,.38,hb-.175,hb-.085,.652,.008,'tiroir'); q=Prop().repere(*pt(1,.01,.67,hb-.13)); q.ell((0,0,0),.014,'or_',8,6); poser_prop(L,q,'bouton tiroir','tiroir')
    lm,hm=1.62,1.62*1040/1280; ym=1.52; L.image('carte murale',img('carte de tout whippin'),h=hm); x,y,z=pt(1,.05,.030,ym); L.poser('carte murale',x,y,z,ryd(1)+180); cadre(1,.05-lm/2,.05+lm/2,ym,ym+hm,.0,.085,.055); PTS['carte']=pt(1,.05,.1,ym+hm/2)
    pin=[(.335,.27),(.50,.30),(.66,.40),(.40,.50),(.56,.555),(.70,.62),(.36,.70),(.52,.76),(.64,.86),(.30,.88)]; Q=[pt(1,.05+(a-.5)*lm,.050,ym+(1-b)*hm) for a,b in pin]
    for i,p in enumerate(Q): P.repere(); P.tube([pt(1,.05+(pin[i][0]-.5)*lm,.032,ym+(1-pin[i][1])*hm-.004),p],.0025,'argent',4); P.ell(p,.0145,'rouge',10,7)
    for a,b in ((0,1),(1,3),(3,4),(4,5),(4,7),(7,6)): A=[Q[a][j]+(Q[b][j]-Q[a][j])*.5-(.02 if j==1 else 0) for j in range(3)]; P.tube([Q[a],tuple(A),Q[b]],.0022,'rouge',4)
    guirlande([pt(1,-1.0,.09,3.10),pt(1,-.45,.09,3.02),pt(1,.05,.09,3.10),pt(1,.55,.09,3.02),pt(1,1.10,.09,3.10)],22,.10,.05,9)
    L.modele('chandeliers',PC%(('brass_candleholders',)*2),h=.44,tri=26000); pos('chandeliers',1,-.28,.26,hb); PTS['bougies bureau']=pt(1,-.28,.26,hb+.44); L.modele('tomes',PC%(('book_encyclopedia_set_01',)*2),l=.5,tri=9000); pos('tomes',1,-.62,.40,hb,14,.8)
    x,y,z=pt(1,.02,.44,hb); P.repere(x,y+.004,z,ryd(1)); P.quad([(-.14,0,.10),(.12,0,.12),(.14,0,-.08),(-.12,0,-.10)],'creme'); ul=ZONES['lettre']; P.quad([(.02,.002,.06),(.20,.002,.02),(.16,.002,-.12),(-.01,.002,-.08)],'lettre',[(ul[0],ul[1]),(ul[2],ul[1]),(ul[2],ul[3]),(ul[0],ul[3])]); P.tour((-.22,0,-.02),[(0,0),(.032,0),(.034,.02),(.026,.045),(.014,.05),(.016,.06),(.010,.055)],'cobalt',12); P.tube([(-.22,.05,-.02),(-.19,.17,-.04),(-.14,.32,-.03)],lambda t:.002+.016*math.sin(PI*t)**1.5,'blancbleu',6)
    b=Bloc([('cuir',(1.2,.35,.30)),('courtepointe',(1.1,1.02,.86))]); [ (b.boite(-.10+.004*i,.10+.004*i,.042*i+.004,.042*i+.036,-.07,.07,0),b.boite(-.094+.004*i,.103+.004*i,.042*i+.009,.042*i+.031,-.064,.074,1)) for i in range(3)]; b.objet(L,'pile de livres',.002); pos('pile de livres',1,1.02,.20,hb,-14,.9) if False else None
    L.modele('fauteuil',PC%(('ArmChair_01',)*2),h=1.0,teinte=(1.35,.42,.46)); x,_,z=pt(1,-.52,1.36,0); L.poser('fauteuil',x,0,z,ryd(1,205),.92); OBS.append(dict(x=x,z=z,r=.42)); pos('c or',1,-.50,1.34,.44,205,.80,rx=-16)
    x,y,z=pt(1,1.74,.50,0); L.modele('sellette',PH+'sellette.glb',h=.72); L.poser('sellette',x,0,z,0); P.repere(x,.72,z,ryd(1,30),1.12); P.tour((0,0,0),[(.13,0),(.13,.015),(.03,.03),(.022,.10),(.03,.12)],'laiton',14); P.ell((0,.30,0),.175,'globe',28,16,zone=True); P.tube([(.20*math.sin(a),.30+.20*math.cos(a),0) for a in [i*2*PI/28 for i in range(29)]],.008,'or_',6); P.tour((0,.30,0),[(.185,-.008),(.215,-.008),(.215,.008),(.185,.008)],'or_',28); PTS['globe']=(x,1.02,z); OBS.append(dict(x=x,z=z,r=.26))
    # ================================================================ E : le lit à baldaquin
    L.modele('lit',PH+'lit gothique.glb',teinte=(1.9,1.25,.92)); t=L.cache['lit']['taille']; e=2.28/max(t[0],t[1]); lo=2.28; la=min(t[0],t[1])*e*1.04; s0=-.10; pos('lit',2,s0,lo/2+.07,0,0 if t[1]>=t[0] else 90,(e*1.04,e,e)); OBS.append(dict(k=2,s=[s0-la/2-.14,s0+la/2+.14],d=lo+.20,nom='lit')); PTS['lit']=pt(2,s0,1.3,.8)
    PO=[(s0+a*(la/2+.09),d) for a in (-1,1) for d in (.12,lo+.12)]; YB=2.72
    for s,d in PO:
        x,_,z=pt(2,s,d,0); L.tour([(.075,0),(.075,.10),(.048,.14),(.045,.52),(.066,.58),(.066,.70),(.042,.76),(.034,1.5),(.044,2.1),(.058,2.42),(.074,2.50),(.074,YB)],x,z,'vieux bois',seg=12,teinte=[q*1.15 for q in NOY]); [L.tour([(q_*.8,y),(q_,y+.012),(q_,y+.03),(q_*.8,y+.042)],x,z,'dorure',seg=12,teinte=OR[1]) for y,q_ in ((.12,.062),(.56,.075),(.70,.075),(1.48,.045),(2.40,.068))]; L.tour([(.0,YB+.19),(.05,YB+.19),(.06,YB+.24),(.045,YB+.30),(.015,YB+.36),(.0,YB+.40)],x,z,'dorure',seg=12,teinte=OR[1])
    a0,a1=s0-la/2-.16,s0+la/2+.16; d1=lo+.19
    for (q0,q1,e0,e1) in ((a0,a1,d1-.13,d1),(a0,a0+.13,.04,d1),(a1-.13,a1,.04,d1)): B3(2,q0,q1,YB,YB+.17,e0,e1,'vieux bois',f='aAcCbB',teinte=NOY); B3(2,q0-.015,q1+.015,YB+.155,YB+.185,e0-.015,e1+.02,'dorure',f='aAcCbB',teinte=OR[1]); B3(2,q0-.01,q1+.01,YB-.005,YB+.02,e0-.01,e1+.012,'dorure',f='aAcCb',teinte=OR[1])
    L.surf(lambda u,v:(lambda S_,D_:pt(2,S_,D_,YB+.10+.26*(1-max(abs((S_-s0)/(la/2+.1)),abs((D_-d1/2)/(d1/2))))+.018*math.sin(24*math.atan2(S_-s0,D_-d1/2))))(a0+(a1-a0)*u,d1*(1-v)),a1-a0,d1,'velours',nu=30,nv=30,teinte=NUIT)
    def valance(A,B_,ext):   # cantonnière à festons, frange d'or
        l=math.dist(A,B_); n=max(2,round(l/.42))
        for i in range(n):
            f=lambda u,v,i=i:(lambda w:(A[0]+(B_[0]-A[0])*w+ext[0]*(.02+.022*math.sin(u*PI)*(1-v)),YB+.02-(.14+.13*math.sin(PI*u)**.7)*(1-v),A[2]+(B_[2]-A[2])*w+ext[2]*(.02+.022*math.sin(u*PI)*(1-v))))((i+u)/n)
            L.surf(f,l/n,.25,'velours',nu=12,nv=6,teinte=NUIT); L.surf(lambda u,v,f=f:f(1-u,v),l/n,.25,'velours',nu=12,nv=6,teinte=[q*.8 for q in NUIT]); P.repere(); P.tube([f(j/12,0) for j in range(13)],.011,'or_',6)
            for j in range(9): q=f((j+.5)/9,0); P.tube([q,(q[0],q[1]-.045,q[2])],.005,'or_',4)
    N2=(-1,0,0); valance(pt(2,a0,d1,0),pt(2,a1,d1,0),N2); valance(pt(2,a0,.06,0),pt(2,a0,d1,0),(0,0,-1)); valance(pt(2,a1,d1,0),pt(2,a1,.06,0),(0,0,1))
    for i,(s,d) in enumerate(PO): x,_,z=pt(2,s+(.02 if s>s0 else -.02),d+(.02 if d>1 else .06),0); drape(x,z,.05,YB+.02,.135,.13,'velours',NUIT if d>1 else [q*.85 for q in NUIT],0,.40,8,.40,nu=44)
    L.surf(lambda u,v:pt(2,a0+.10+(a1-a0-.2)*u,.05+.03*math.sin(u*46),.7+2.05*v),a1-a0,2.05,'velours',nu=60,nv=2,teinte=NUIT); P.repere(); fl=lambda q:.035*math.sin(q*9)
    y0=.60; ql=la/2+.045   # la courtepointe : elle couvre le matelas et retombe de trois côtés
    def couv(u,v,ret=.36,h0=.665,dd0=.62,plis=1):
        S_=-ql-ret+(2*ql+2*ret)*u; D_=dd0+(lo+.10-dd0+ret*.55)*(1-v); y=h0+.025*math.sin(S_*7+D_*4)*.4+.020*math.sin(PI*min(1,max(0,(D_-dd0)/(lo-dd0))))+(.03*math.cos(S_/ql*PI/2) if abs(S_)<ql else 0); s=S_; d=D_
        if abs(S_)>ql: q=abs(S_)-ql; s=math.copysign(ql+.018+.030*(1+math.sin(D_*14))*min(1,q/.12)*plis,S_); y-=q
        if D_>lo+.02: q=D_-lo-.02; d=lo+.02+.012+.026*(1+math.sin(S_*13))*min(1,q/.1)*plis; y-=q
        return pt(2,s0+s,d,max(.10,y))
    L.surf(couv,2*ql+.7,lo-.4,'courtepointe',nu=54,nv=34,teinte=ROSE); L.surf(lambda u,v:couv(u,.90+.13*v,.30,.690,.62),2*ql+.6,.24,'courtepointe',nu=54,nv=4,teinte=IVO)
    L.surf(lambda u,v:couv(u,.10+.24*v,.42,.688,.62),2*ql+.8,.52,'velours',nu=54,nv=10,teinte=(1.35,.52,.16)); L.surf(lambda u,v:pt(2,s0-ql+2*ql*u,.10+.56*(1-v),.60+.06*math.sin(PI*v)**.5),2*ql,.6,'courtepointe',nu=12,nv=6,teinte=IVO)
    for n_,s,d,a,e,y,rx in (('c ivoire',-.42,.24,4,1.05,.64,-20),('c ivoire',.42,.24,-5,1.05,.64,-20),('c damas',-.46,.40,8,1.05,.64,-24),('c damas',.44,.40,-9,1.05,.64,-24),('c velours',-.02,.50,3,1.0,.64,-28),('c nuit',-.40,.62,18,.85,.65,-34),('c or',.36,.62,-16,.85,.65,-34)): pos(n_,2,s0+s,d,y,a,e,rx=rx)
    fantome(P,*pt(2,.50,.86,.70),1.0); P.repere(); guirlande([pt(2,a0+.02,.10,YB-.02),pt(2,a0+.02,d1/2,YB-.02),pt(2,a0+.04,d1+.03,YB-.02),pt(2,s0,d1+.05,YB-.02),pt(2,a1-.04,d1+.03,YB-.02),pt(2,a1-.02,d1/2,YB-.02),pt(2,a1-.02,.10,YB-.02)],46,.16,.050,26)
    for i in range(7): a=2*PI*i/7; x,_,z=pt(2,s0+.42*math.cos(a),lo*.52+.42*math.sin(a),0); l=.22+.10*((i*3)%4)/3; P.tube([(x,YB+.24,z),(x,YB+.24-l,z)],.002,'creme',4); (P.ell((x,YB+.22-l,z),(.045,.045,.010),'or_',12,8) if i%2 else [P.feuille((x,YB+.22-l,z),.07,'or_',a_,1.4) for a_ in (0,1.26,2.5,3.8,5)])
    L.modele('chevet',PH+'table de chevet.glb',h=.70,teinte=(1.5,1.15,.95)); pos('chevet',2,1.42,.30); pos('chevet',2,-1.66,.30); obst(2,1.10,1.76,.58); obst(2,-1.98,-1.32,.58)
    L.modele('lampe fleurs',PC%(('vintage_oil_lamp',)*2),h=.52,tri=14000); pos('lampe fleurs',2,-1.66,.28,.70); PTS['lampe']=pt(2,-1.66,.28,1.02); lueur(pt(2,-1.66,.28,1.02),.20); L.modele('boussole',PC%(('seadogs_compass',)*2),l=.13,tri=9000); pos('boussole',2,1.34,.34,.70,20); pos('pile de livres',2,1.52,.24,.70,30,.9); bougie(*pt(2,1.56,.42,.70),.10); bougie(*pt(2,-1.50,.44,.70),.08)
    # la valise, sous le lit : elle glisse, son couvercle s'ouvre (jeu)
    vs,vd=s0-la/2+.02,1.42; ax=pt(2,vs,vd,0); lv,pv,hv=.62,.44,.15; b=Bloc([('cuir',(1.15,.62,.38)),('dorure',OR[1]),('damas',(1.5,1.3,1.2))]); U=lambda s,d,y:(d,y,s)
    def corps(b,y0,y1,fond,ep=.012): b.boite(-lv/2,lv/2,y0,y0+ep,-pv/2,pv/2,0) if fond else b.boite(-lv/2,lv/2,y1-ep,y1,-pv/2,pv/2,0); b.boite(-lv/2,-lv/2+ep,y0,y1,-pv/2,pv/2,0); b.boite(lv/2-ep,lv/2,y0,y1,-pv/2,pv/2,0); b.boite(-lv/2,lv/2,y0,y1,-pv/2,-pv/2+ep,0); b.boite(-lv/2,lv/2,y0,y1,pv/2-ep,pv/2,0); [b.boite(sx*lv/2-(.05 if sx>0 else -.006),sx*lv/2+(.006 if sx>0 else .05)*1,y0-.001,y1+.001,sz*pv/2-(.05 if sz>0 else -.006),sz*pv/2+(.006 if sz>0 else .05),1) if False else None for sx in (-1,1) for sz in (-1,1)]
    corps(b,0,.12,True); b.boite(-lv/2+.013,lv/2-.013,.013,.018,-pv/2+.013,pv/2-.013,2); [b.boite(q-.012,q+.012,-.002,.122,pv/2-.002,pv/2+.004,1) for q in (-.20,.20)]; b.objet(L,'valise bas',.003); b=Bloc([('cuir',(1.15,.62,.38)),('dorure',OR[1]),('damas',(1.5,1.3,1.2))]); corps(b,.121,.185,False); b.boite(-lv/2+.013,lv/2-.013,.168,.173,-pv/2+.013,pv/2-.013,2); [b.boite(q-.012,q+.012,.121,.187,pv/2-.002,pv/2+.004,1) for q in (-.20,.20)]; [b.boite(q-.03,q+.03,.10,.14,pv/2,pv/2+.010,1) for q in (-.20,.20)]; b.boite(-.06,.06,.128,.142,pv/2+.006,pv/2+.030,0); b.objet(L,'valise haut',.003)
    rv=ryd(2)-90; q=Prop().repere(ax[0],.004,ax[2],rv); L.poser('valise bas',ax[0],.004,ax[2],rv,groupe='valise'); L.poser('valise haut',ax[0],.004,ax[2],rv,groupe='valise couvercle')
    for i in range(3): a=i*.9; q.tube([(-.13+(.10-.012*i)*math.cos(j*.45+a),.035+.012*i+.004*math.sin(j*1.7),.02+(.085-.010*i)*math.sin(j*.45+a)) for j in range(15)],.017,('creme','blanc','creme')[i],7)
    q.tube([(-.05,.05,.06),(.02,.055,.10),(.07,.045,.12)],.016,'creme',7); q.ell((-.05,.052,.06),.026,'blanc',9,7); [(q.ell(c,(.036,.032,.036),'cuivre',12,8),q.tube([(c[0],c[1]+.028,c[2]),(c[0]+.006,c[1]+.05,c[2])],.003,'brun',4)) for c in ((.10,.048,-.10),(.18,.048,-.07))]; ul=ZONES['carte']; q.quad([(.08,.030,.14),(.27,.034,.12),(.25,.034,-.02),(.06,.030,.0)],'carte',[(ul[0],ul[1]),(ul[2],ul[1]),(ul[2],ul[3]),(ul[0],ul[3])]); poser_prop(L,q,'dans la valise','valise')
    PTS['valise']=pt(2,vs-.62,vd,.22); L.points['glisseValise']=[pt(2,vs-.66,vd,0)[0]-ax[0],pt(2,vs-.66,vd,0)[2]-ax[2]]; L.points['charnieres']['valise couvercle']=dict(p=[ax[0]+math.sin(math.radians(rv))*(-pv/2),.125,ax[2]+math.cos(math.radians(rv))*(-pv/2)],axe=[math.cos(math.radians(rv)),0,-math.sin(math.radians(rv))])
    # la malle aux rêves de mer : son couvercle bombé s'ouvre (jeu)
    x,_,z=pt(2,1.62,1.55,0); lc,pc=.92,.54; rc=-118; b=Bloc([('vieux bois',ACA),('dorure',OR[1]),('velours',(.30,.40,1.0))]); ep=.025; b.boite(-lc/2,lc/2,0,ep,-pc/2,pc/2); [b.boite(sx*lc/2-(ep if sx>0 else 0),sx*lc/2+(0 if sx>0 else ep),0,.40,-pc/2,pc/2) for sx in (-1,1)]; [b.boite(-lc/2,lc/2,0,.40,sz*pc/2-(ep if sz>0 else 0),sz*pc/2+(0 if sz>0 else ep)) for sz in (-1,1)]; b.boite(-lc/2+ep,lc/2-ep,.20,.215,-pc/2+ep,pc/2-ep,2); 
    for q_ in (-.32,.0,.32): b.boite(q_-.025,q_+.025,-.002,.402,pc/2-.002,pc/2+.008,1)
    for y in (.0,.36): b.boite(-lc/2-.006,lc/2+.006,y,y+.04,-pc/2-.006,pc/2+.006,1) if y==0 else [b.boite(-lc/2-.006,lc/2+.006,y,y+.04,sz*pc/2-.004,sz*pc/2+.008,1) for sz in (1,)]
    b.objet(L,'malle bas',.004); b=Bloc([('vieux bois',ACA),('dorure',OR[1])]); b.grille(lambda u,v:(-lc/2+lc*u,.40+.02+.20*math.sin(PI*v),-pc/2*math.cos(PI*v)*1),1,14,0); [b.grille(lambda u,v,sx=sx:(sx*lc/2,.40+(.02+.20*math.sin(PI*u))*v,-pc/2*math.cos(PI*u)),14,1,0) for sx in (-1,1)]; [b.grille(lambda u,v,q_=q_:(q_-.025+.05*u,.408+.02+.20*math.sin(PI*v)*1.02,-pc/2*math.cos(PI*v)*1.015),1,14,1) for q_ in (-.44,-.32,0,.32,.44)]; b.boite(-lc/2-.006,lc/2+.006,.40,.43,-pc/2-.006,pc/2+.008,1); b.boite(-.05,.05,.33,.45,pc/2+.006,pc/2+.026,1); b.objet(L,'malle haut',0)
    L.poser('malle bas',x,0,z,rc); L.poser('malle haut',x,0,z,rc,groupe='malle couvercle'); OBS.append(dict(x=x,z=z,r=.50)); PTS['coffre']=(x,.42,z); L.points['charnieres']['malle couvercle']=dict(p=[x+math.sin(math.radians(rc))*(-pc/2),.41,z+math.cos(math.radians(rc))*(-pc/2)],axe=[math.cos(math.radians(rc)),0,-math.sin(math.radians(rc))])
    q=Prop().repere(x,.22,z,rc); [q.tour((0,0,0),[(0,0)],'or_',3) for _ in ()]; q.tube([(-.34,.05,-.10),(-.12,.055,-.06)],.030,'or_',14); q.tube([(-.12,.055,-.06),(.06,.06,-.03)],.024,'cuivre',14); q.tube([(.06,.06,-.03),(.20,.065,-.005)],.018,'or_',14); [q.ell((a_,.05+b_,c_),(.010,w_,w_),'or_',14,8) for a_,b_,c_,w_ in ((-.345,0,-.10,.036),(.205,.015,-.004,.022))]; q.quad([(-.05,.012,.20),(.30,.016,.17),(.27,.016,-.02),(-.07,.012,.02)],'carte',[(ul[0],ul[1]),(ul[2],ul[1]),(ul[2],ul[3]),(ul[0],ul[3])]); q.tube([(.30,.03,-.16),(.30,.20,-.16),(.27,.25,-.16),(.22,.25,-.16),(.195,.21,-.16),(.215,.17,-.16)],lambda t:.013*(1-.55*t),'sable',8); q.tour((.30,-.0,-.16),[(.055,0),(.060,.03),(.040,.06),(.0,.065)],'boisclair',14); poser_prop(L,q,'dans la malle')
    # ================================================================ SE : l'armoire de scène
    k=3; w=2.05; h=2.72; d=.66; t_=ACA; B3(k,-w/2,-w/2+.06,0,h,0,d,'vieux bois',teinte=t_,f='aAcB'); B3(k,w/2-.06,w/2,0,h,0,d,'vieux bois',teinte=t_,f='aAcB'); B3(k,-w/2,w/2,h-.06,h,0,d,'vieux bois',teinte=t_,f='cbB'); T(k,-w/2+.05,.03,.14,w-.1,h-.2,'damas',teinte=(.9,.8,.85)); B3(k,-w/2+.05,w/2-.05,.44,.47,.03,d-.05,'vieux bois',teinte=t_,f='cB'); B3(k,-w/2-.04,w/2+.04,0,.15,0,d+.05,'vieux bois',teinte=NOY,f='aAcB'); B3(k,-w/2-.045,w/2+.045,.15,.17,0,d+.055,'dorure',teinte=OR[1],f='aAcB')
    for (a,b_,e_,m_) in ((h,h+.05,.05,'vieux bois'),(h+.05,h+.075,.09,'dorure'),(h+.075,h+.17,.07,'vieux bois'),(h+.17,h+.20,.12,'dorure')): B3(k,-w/2-e_,w/2+e_,a,b_,0,d+e_,m_,teinte=OR[1] if m_=='dorure' else NOY,f='aAcbB')
    L.surf(lambda u,v:pt(k,-.80+1.6*u,d+.02,h+.20+(.10+.34*math.sin(PI*u)**.8)*v),1.6,.4,'vieux bois',nu=24,nv=4,teinte=NOY); L.surf(lambda u,v:pt(k,-.80+1.6*u,d+.02-.10*(1-v)*0-.10*v,h+.30+.34*math.sin(PI*u)**.8),1.7,.1,'dorure',nu=24,teinte=OR[1]); P.repere(*pt(k,0,d+.04,h+.42),ryd(k)); P.tour((0,0,0),[(.0,0)],'or_',3) if False else None; [P.ell((.115*math.cos(a),.115*math.sin(a),.0),(.022*(1-abs(i-9)/11)+.006,)*3,'or_',8,6) for i,a in enumerate([PI*.62+j*PI*1.24/18*1.0 for j in range(19)])]; [P.ell((.06*math.cos(a_)+.03,.06*math.sin(a_),.0),.014,'or_',7,5) for a_ in (-.5,.5)]
    for s_ in (-1,1):
        g='battant '+('d' if s_>0 else 'g'); a,b_=(0,w/2) if s_>0 else (-w/2,0); B3(k,a+.004,b_-.004,.17,h-.02,d,d+.035,'vieux bois',g,f='aAcCB',teinte=[q*1.1 for q in ACA])
        for y0_,y1_ in ((.27,1.10),(1.24,2.58)): B3(k,a+.11,b_-.11,y0_,y1_,d+.035,d+.045,'damas',g,f='c',teinte=(1.5,1.3,1.25)); cadre(k,a+.13,b_-.13,y0_+.02,y1_-.02,d+.035,.045,.028,('vieux bois',[q*1.3 for q in NOY]),g); filet(k,a+.13,b_-.13,y0_+.02,y1_-.02,d+.046,.012,g)
        q=Prop().repere(*pt(k,s_*.055,d+.055,1.20)); q.ell((0,0,0),.022,'or_',10,8); q.tour((0,-.10,0),[(.012,0),(.018,.02),(.008,.06),(.006,.09)],'or_',8); poser_prop(L,q,'bouton',g); PTS['gond '+('d' if s_>0 else 'g')]=list(pt(k,s_*w/2,d,0))
    P.repere(); P.tube([pt(k,-w/2+.05,.34,2.24),pt(k,w/2-.05,.34,2.24)],.014,'or_',6)
    ROB=[(-.84,(1.0,.10,.18),'velours'),(-.67,(.22,.24,.72),'velours'),(-.50,(.16,.14,.18),'jacquard'),(-.34,(1.5,.92,.30),'jacquard'),(-.18,(1.2,1.0,1.05),'damas'),(-.02,(.95,.22,.50),'velours'),(.14,(1.4,1.3,1.15),'courtepointe'),(.50,(.24,.22,.30),'velours'),(.66,(1.3,.24,.20),'jacquard'),(.82,(.30,.62,.58),'velours')]
    for i,(s,c,m_) in enumerate(ROB):
        L.surf(lambda u,v,s=s,i=i:(lambda a,q:pt(k,s+(.050+.045*(1-v))*math.sin(a)*(1+.25*math.sin(7*a+i)),.33+(.10+.13*(1-v)**1.3)*math.cos(a)*(1+.10*math.sin(5*a)),.60+1.52*v))(-2*PI*u,0),.9,1.5,m_,nu=26,nv=6,teinte=c); P.repere(); P.tube([pt(k,s,.18,2.10),pt(k,s,.33,2.17),pt(k,s,.48,2.10)],.007,'bois',5); P.tube([pt(k,s,.33,2.17),pt(k,s,.33,2.25)],.004,'fer',4)
    P.repere(*pt(k,.32,.36,2.06),ryd(k),1,12); P.tour((0,0,0),[(.15,0),(.155,.008),(.088,.014),(.086,.03),(.080,.15),(.086,.17),(.0,.17)],'noirc',22); P.tour((0,0,0),[(.0885,.018),(.0865,.05)],'bordeaux',22)
    P.repere(*pt(k,.32,.52,1.50),ryd(k)); [P.ell((.21*math.sin(a),.02+.21*math.cos(a),.004*i),(.034,.125,.012),('rose','pastel')[i%2],8,8) for i,a in enumerate([-1.2+j*.3 for j in range(9)])]; [P.tube([(0,-.02,0),(.20*math.sin(a),.02+.18*math.cos(a),.004*i)],.004,'noir',4) for i,a in enumerate([-1.2+j*.3 for j in range(9)])]
    # les sept boîtes : corps de noyer, arêtes et ferrures d'or, médaillon d'émail sur le couvercle et devant
    for i,n in enumerate(EMB): L.image('emb '+n,EMBI+f'embleme {n}.png',h=1.0)
    lb,pb,hb7=.27,.20,.135; TB=[(1.45,.92,.62),(1.25,.62,.45),(1.55,1.10,.78),(1.10,.72,.55),(1.35,.55,.42),(1.6,1.0,.60),(1.2,.85,.66)]
    for i,n in enumerate(EMB):
        b=Bloc([('vieux bois',TB[i]),('dorure',OR[1]),('velours',(.95,.12,.22))]); e_=.012; b.boite(-lb/2,lb/2,.0,.012,-pb/2,pb/2); [b.boite(sx*lb/2-(e_ if sx>0 else 0),sx*lb/2+(0 if sx>0 else e_),0,hb7,-pb/2,pb/2) for sx in (-1,1)]; [b.boite(-lb/2,lb/2,0,hb7,sz*pb/2-(e_ if sz>0 else 0),sz*pb/2+(0 if sz>0 else e_)) for sz in (-1,1)]; b.boite(-lb/2+e_,lb/2-e_,.030,.036,-pb/2+e_,pb/2-e_,2)
        for sx in (-1,1):
            for sz in (-1,1): b.boite(sx*lb/2-(.022 if sx>0 else .003),sx*lb/2+(.003 if sx>0 else .022),0,hb7,sz*pb/2-(.022 if sz>0 else .003),sz*pb/2+(.003 if sz>0 else .022),1) if False else (b.boite(min(sx*(lb/2+.003),sx*(lb/2-.020)),max(sx*(lb/2+.003),sx*(lb/2-.020)),0,hb7-.002,sz*pb/2-(.001 if sz>0 else .003),sz*pb/2+(.003 if sz>0 else .001),1))
        b.boite(-lb/2-.008,lb/2+.008,-.004,.010,-pb/2-.008,pb/2+.008,1); b.objet(L,'b7 '+n,.0025); b=Bloc([('vieux bois',TB[i]),('dorure',OR[1])]); b.boite(-lb/2-.008,lb/2+.008,hb7,hb7+.028,-pb/2-.008,pb/2+.008); b.boite(-lb/2+.012,lb/2-.012,hb7+.028,hb7+.046,-pb/2+.012,pb/2-.012); b.boite(-lb/2-.010,lb/2+.010,hb7+.002,hb7+.010,-pb/2-.010,pb/2+.010,1); b.boite(-.018,.018,hb7-.030,hb7+.018,pb/2+.004,pb/2+.016,1); b.objet(L,'c7 '+n,.004)
    def boite7(i,x,y,z,ry,gb,gc): n=EMB[i]; c,s=math.cos(math.radians(ry)),math.sin(math.radians(ry)); L.poser('b7 '+n,x,y+.004,z,ry,groupe=gb); L.poser('c7 '+n,x,y+.004,z,ry,groupe=gc); L.poser('emb '+n,x+s*(pb/2+.0045),y+.022,z+c*(pb/2+.0045),ry+180,.088,groupe=gb); q=.060; L.poser('emb '+n,x+s*q,y+hb7+.0525,z+c*q,ry+180,.125,rx=90,groupe=gc)
    for i,(s,y) in enumerate([(-.66,.47),(-.34,.47),(.62,.47),(.30,.47),(-.50,.655),(.46,.655),(-.02,.47)]): x,_,z=pt(k,s,.26,y); boite7(i,x,y,z,ryd(k),'boites armoire','boites armoire')
    obst(k,-w/2,w/2,d+.06,'armoire'); PTS['armoire']=pt(k,0,d,1.4); L.modele('navire',PH+'maquette de navire.glb',l=.85); pos('navire',k,.98,.34,h+.20,8,.8) if False else None
    x,_,z=pt(k,-1.52,.45,0); L.modele('paravent',PC%(('chinese_screen_panels',)*2),h=1.78); 
    for (s,y,c,q_) in ((-1.45,0,('damas',(1.5,1.3,1.3)),.21),(-1.45,.24,('velours',(1.5,.62,.66)),.18),(1.55,0,('jacquard',(1.6,1.1,.42)),.20)):   # cartons à chapeaux
        x,_,z=pt(k,s,.36,y); L.tour([(q_,y),(q_,y+.17)],x,z,c[0],seg=26,teinte=c[1]); L.tour([(q_+.012,y+.17),(q_+.012,y+.225),(.0,y+.23)],x,z,c[0],seg=26,teinte=[a*.8 for a in c[1]]); L.tour([(q_+.014,y+.165),(q_+.014,y+.178)],x,z,'dorure',seg=26,teinte=OR[1])
    OBS.append(dict(x=pt(k,-1.45,.36,0)[0],z=pt(k,-1.45,.36,0)[2],r=.24)); OBS.append(dict(x=pt(k,1.55,.36,0)[0],z=pt(k,1.55,.36,0)[2],r=.22))
    # ================================================================ S : la bibliothèque-porte
    k=4; rg=[.10,.50,.90,1.30,1.70,2.10]
    def rayon(s0,s1,ys,hh,dd,g='',yb=0):
        B3(k,s0,s0+.035,yb,ys[-1]+hh+.05,.02,dd,'vieux bois',g,teinte=NOY); B3(k,s1-.035,s1,yb,ys[-1]+hh+.05,.02,dd,'vieux bois',g,teinte=NOY); T(k,s0,.02,yb,s1-s0,ys[-1]+hh-yb,'vieux bois',g,teinte=(.6,.38,.28)); B3(k,s0,s1,ys[-1]+hh,ys[-1]+hh+.05,.0,dd+.02,'vieux bois',g,teinte=NOY); B3(k,s0,s1,yb,ys[0],.02,dd,'vieux bois',g,teinte=NOY); B3(k,s0+.012,s0+.022,yb+.02,ys[-1]+hh,dd,dd+.004,'dorure',g,f='c',teinte=OR[1]); B3(k,s1-.022,s1-.012,yb+.02,ys[-1]+hh,dd,dd+.004,'dorure',g,f='c',teinte=OR[1])
        for j,y in enumerate(ys):
            if j: B3(k,s0+.03,s1-.03,y-.03,y,.02,dd-.01,'vieux bois',g,teinte=NOY,f='cbB'); B3(k,s0+.035,s1-.035,y-.020,y-.012,dd-.01,dd-.007,'dorure',g,f='c',teinte=OR[1])
            s=s0+.05
            while s<s1-.12:
                n=r.randint(3,9); l=min(n*.0525,s1-.05-s); n=max(1,int(round(l/.0525))); hv=hh-.09-r.uniform(0,.06); ro=r.randint(0,3); uo=r.randint(0,7)/8; ox,oz=DIR[k]; f=lambda p,ro=ro,uo=uo,y=y,hv=hv,s=s:(uo+((-oz*(p[0]-ox*A5)+ox*(p[2]-oz*A5))-s)/.42,(ro+.02+.96*(p[1]-y)/hv)/4); c=r.choice([(1.1,.85,.75),(1.25,.80,.66),(.95,.90,1.05),(1.15,1.0,.72)]); T(k,s,dd-.07,y,n*.0525,hv,'tranches',g,uvw=f,teinte=c); B3(k,s,s+n*.0525,y,y+hv,.06,dd-.07,'vieux bois',g,f='aAB',teinte=(1.6,1.4,1.1)); s+=n*.0525
                if r.random()<.40: s+=r.uniform(.10,.18)
    rayon(-2.05,-1.02,rg,.36,.36); rayon(1.02,2.05,rg,.36,.36); rayon(-2.05,2.05,[2.62],.42,.36,yb=2.50)
    for s_ in (-1,1): g='biblio '+('d' if s_>0 else 'g'); a,b_=(0,1.0) if s_>0 else (-1.0,0); rayon(a+.004,b_-.004,rg,.355,.34,g); B3(k,a+.004,b_-.004,0,2.48,-.02,.02,'planches',g,f='C',teinte=(.6,.5,.42)); PTS['gond biblio '+('d' if s_>0 else 'g')]=list(pt(k,s_*1.0,.0,0))
    B3(k,-2.10,2.10,3.09,3.13,0,.42,'dorure',teinte=OR[1],f='aAcbB'); L.surf(lambda u,v:pt(k,-1.2+2.4*u,.20,3.13+(.06+.50*math.sin(PI*u)**.7)*v),2.4,.5,'vieux bois',nu=28,nv=4,teinte=NOY); L.surf(lambda u,v:pt(k,-1.2+2.4*u,.20+.06*(1-v),3.19+.50*math.sin(PI*u)**.7),2.5,.06,'dorure',nu=28,teinte=OR[1]); P.repere(*pt(k,0,.24,3.44),ryd(k)); [P.ell((.15*math.cos(a),.15*math.sin(a),0),(.026*(1-abs(i-9)/11)+.006,)*3,'or_',8,6) for i,a in enumerate([PI*.62+j*PI*1.24/18 for j in range(19)])]
    L.modele('coquillage',PH+'coquillage.glb',l=.22,tri=7000); L.modele('chat statue',PH+'statue de chat.glb',h=.30); L.modele('baleine',PC%(('bronze_whale_statue',)*2),h=.30,tri=9000); pos('baleine',4,-1.62,.22,3.13,20); L.poser('coquille',*pt(4,1.62,.22,3.13),ryd(4,30),1.1); PTS['biblio']=pt(4,-1.5,.3,1.5); obst(4,-2.1,-1.0,.40); obst(4,1.0,2.1,.40); OBS.append(dict(k=4,s=[-1.0,1.0],d=.40,nom='porte')); guirlande([pt(4,-2.0,.40,3.05),pt(4,-1.0,.40,3.05),pt(4,0,.40,3.05),pt(4,1.0,.40,3.05),pt(4,2.0,.40,3.05)],26,.14,.05,16)
    # l'échelle de bibliothèque, du côté de l'armoire (LOUENN, 17 h 01 : elle écrasait le tourne-disque)
    P.repere(); [P.tube([pt(4,-1.75+q_,.98,0),pt(4,-1.62+q_,.40,2.55)],.022,'boisclair',8) for q_ in (-.20,.20)]; [P.tube([pt(4,-1.75-.20+.013*i*.9,.98-.058*i,.255*i),pt(4,-1.75+.20+.013*i*.9,.98-.058*i,.255*i)],.014,'boisclair',7) for i in range(1,10)]; OBS.append(dict(x=pt(4,-1.72,.85,0)[0],z=pt(4,-1.72,.85,0)[2],r=.24))
    # ================================================================ SO : la cheminée de marbre et le portrait
    k=5; MB=(.98,.89,.82); w=2.2; o=.60
    for s_ in (-1,1):
        B3(k,min(s_*o,s_*w/2),max(s_*o,s_*w/2),0,1.08,0,.40,'marbre',teinte=MB); B3(k,min(s_*(o+.04),s_*(w/2+.02)),max(s_*(o+.04),s_*(w/2+.02)),0,.12,.40,.50,'marbre',teinte=MB); x,_,z=pt(k,s_*.85,.44,0); L.tour([(.10,.12),(.10,.16),(.075,.20),(.068,.55),(.074,.90),(.10,.95),(.10,.99)],x,z,'marbre',seg=16,teinte=[q*1.05 for q in MB]); [L.tour([(q_*.85,y),(q_,y+.01),(q_,y+.025),(q_*.85,y+.035)],x,z,'dorure',seg=16,teinte=OR[1]) for y,q_ in ((.17,.092),(.90,.092))]
    B3(k,-w/2,w/2,.80,1.10,0,.42,'marbre',f='cb',teinte=MB); B3(k,-w/2+.12,w/2-.12,.86,1.02,.42,.435,'dorure',f='aAcbB',teinte=OR[1]); B3(k,-w/2+.14,w/2-.14,.88,1.00,.435,.440,'marbre',f='c',teinte=[q*.8 for q in MB]); B3(k,-w/2-.06,w/2+.06,1.08,1.12,0,.54,'dorure',f='aAcbB',teinte=OR[1]); B3(k,-w/2-.12,w/2+.12,1.12,1.20,0,.60,'marbre',f='aAcbB',teinte=MB); T(k,-o,.02,0,2*o,.85,'brique noircie',teinte=(.9,.72,.6)); B3(k,-o,-o+.01,0,.82,0,.40,'brique noircie',f='A',teinte=(.9,.72,.6)); B3(k,o-.01,o,0,.82,0,.40,'brique noircie',f='a',teinte=(.9,.72,.6)); B3(k,-w/2-.1,w/2+.1,0,.045,.3,1.0,'marbre',f='aAcB',teinte=[q*.85 for q in MB])
    P.repere(*pt(k,0,.445,.94),ryd(k)); [P.ell((.040*math.cos(a),.040*math.sin(a),0),(.008,)*3,'or_',6,5) for a in [PI*.6+j*PI*1.2/12 for j in range(13)]]
    P.repere(); [P.tube([pt(k,-.36+.08*i,.14+.05*(i%3),.08+.05*(i%2)),pt(k,.32-.06*i,.24+.03*(i%2),.11+.06*(i%3))],.038,('brun','noirc')[i%2],8) for i in range(6)]; [P.tube([pt(k,s_*.40,.10,.05),pt(k,s_*.40,.42,.05),pt(k,s_*.40,.46,.26)],.014,'or_',6) for s_ in (-1,1)]
    for (s,t2) in ((-.20,.50),(.02,.66),(.22,.52),(-.06,.40),(.12,.42)): x,y,z=pt(k,s,.20,.13); L.feux.append(dict(x=x,y=y,z=z,t=t2,mz=0,f=0,w=0,nom='foyer'))
    L.lampe(0,*pt(k,0,.55,.34),150,.30); L.lampe(0,*pt(k,0,.22,.30),30,.12); PTS['cheminee']=pt(k,0,.5,.6)
    hf=1.42; lf=hf*1200/1050; yf=1.62; L.image('famille',img('portrait de famille'),h=hf); x,y,z=pt(k,0,.030,yf); L.poser('famille',x,y,z,ryd(k)+180); PTS['portrait']=pt(k,0,.12,yf+hf*.52); cadre(k,-lf/2,lf/2,yf,yf+hf,.0,.15,.10); cadre(k,-lf/2,lf/2,yf,yf+hf,.10,.035,.02); L.lampe(0,*pt(k,0,.85,yf+hf+.42),15,.12,forme='AREA',l2=.9,vers=pt(k,0,.05,yf+hf*.45))
    for s_ in (-1,1):   # deux appliques dorées de part et d'autre du portrait
        x,y,z=pt(k,s_*1.42,.02,2.25); P.repere(x,y,z,ryd(k)); P.ell((0,0,.02),(.05,.09,.02),'or_',12,8); [P.tube([(0,-.04,.03),(q_*.08,-.09,.10),(q_*.12,-.03,.13),(q_*.12,.02,.13)],.009,'or_',7) for q_ in (-1,1)]
        for q_ in (-1,1): c,s=math.cos(math.radians(ryd(k))),math.sin(math.radians(ryd(k))); X,Z=q_*.12,.13; P.repere(x+X*c+Z*s,y+.02,z-X*s+Z*c); P.tour((0,0,0),[(.024,0),(.026,.012),(.010,.016)],'or_',10); bougie(x+X*c+Z*s,y+.03,z-X*s+Z*c,.09,.013,7)
    L.modele('bougeoir',PC%(('wooden_candlestick',)*2),h=.26,tri=9000); L.modele('montre',PH+'montre de poche.glb',h=.12)
    for s in (-.98,.98): pos('bougeoir',k,s,.32,1.20); L.flamme(*pt(k,s,.32,1.475),.06,7,0,'bougie')
    pos('chat statue',k,.62,.28,1.20,-16,.95); lapin(P,*pt(k,-.60,.36,1.20),ryd(k,24),1.35,'boisclair'); lapin(P,*pt(k,-.80,.30,1.20),ryd(k,-10),1.15,'brun2'); PTS['lapins']=pt(k,-.70,.36,1.32); P.repere(); PTS['bougies cheminee']=[]; pos('montre',k,.10,.42,1.20,0,rx=-14)
    for i in range(84): t=i/83; s=-1.18+2.36*t; y=1.15-.15*abs(math.sin(t*PI*5)); P.feuille(pt(k,s,.62+r.uniform(-.02,.03),y+r.uniform(-.04,.04)),r.uniform(.05,.085),r.choice(['feuille','feuille2','feuille3','orange','ocre','bordeaux']),r.uniform(0,6.28),r.uniform(.9,1.9))
    guirlande([pt(k,-1.18+2.36*i/5,.64,1.14) for i in range(6)],24,.15,.045,0)
    L.modele('balai',PH+'balai.glb',h=1.45); pos('balai',k,1.72,.16,0,10,rx=-6); L.modele('chaudron',L3+'medieval-cauldron.glb',h=.48,tri=7000); pos('chaudron',k,1.62,.66); x,y,z=pt(k,1.62,.66,.46); P.repere(x,y,z); [P.tube([(0,0,0),(.06*math.cos(a),.16,.06*math.sin(a)),(.15*math.cos(a),.30+.05*(i%3),.15*math.sin(a))],.004,'tige',4) for i,a in enumerate([j*2*PI/11 for j in range(11)])]; [P.ell((.15*math.cos(a),.32+.05*(i%3),.15*math.sin(a)),(.024,.040,.024),('lavande','lilas','ocre')[i%3],7,5) for i,a in enumerate([j*2*PI/11 for j in range(11)])]; OBS.append(dict(x=x,z=z,r=.32)); obst(k,-w/2-.1,w/2+.1,.64,'cheminee')
    for n_,s,dd,a,e in (('cit a',-1.45,.62,20,1),('cit b',-1.70,.42,80,1),('cit c',-1.52,.32,150,1),('cit b',-1.24,.72,200,.62)): pos(n_,k,s,dd,0,a,e)
    PTS['citrouilles']=pt(k,-1.45,.55,.25); OBS.append(dict(x=pt(k,-1.50,.5,0)[0],z=pt(k,-1.50,.5,0)[2],r=.32))
    # le coin de Pearl, au chaud près du feu : son panier, son coussin de velours, sa gamelle gravée sur un petit tapis, sa pelote
    import portes as PO; x,_,z=pt(k,-1.36,1.30,0); COR=(1.55,1.08,.66); pr=[(.215,0)]
    for i in range(5): yb=.004+.034*i; rb=.262+.050*math.sin((i+.5)/5*PI*.80); pr+=[(rb-.006,yb),(rb+.010,yb+.008),(rb+.014,yb+.017),(rb+.010,yb+.026),(rb-.006,yb+.033)]
    L.tour(pr+[(.284,.176),(.262,.170),(.250,.10)],x,z,'vieux bois',seg=30,teinte=COR); L.tour([(.262,.060),(.262,.098),(.238,.128),(.16,.138),(.08,.126),(.0,.118)],x,z,'velours',seg=30,teinte=NUIT); L.tour([(.2635,.086),(.2675,.092),(.2635,.098)],x,z,'dorure',seg=30,teinte=OR[1]); OBS.append(dict(x=x,z=z,r=.32))
    gx,_,gz=pt(k,-.80,1.50,0); g0=math.radians(ryd(k,10)); gl=lambda a,b,y:(gx+a*math.cos(g0)+b*math.sin(g0),y,gz-a*math.sin(g0)+b*math.cos(g0))
    L.surf(lambda u,v:(lambda a:gl(math.sin(a)*.34*v,math.cos(a)*.255*v,.034))(-2*PI*u),1.6,.30,'velours',nu=44,nv=2,teinte=VIN); L.surf(lambda u,v:(lambda a:gl(math.sin(a)*(.300+.016*v),math.cos(a)*(.215+.016*v),.0355))(-2*PI*u),1.6,.02,'dorure',nu=44,teinte=OR[1])
    tissu(L,'gamelle',N5+'cat-bowl-vladimir_3d-090e20240705-1-8dz7jc/Vladimir_3D/cat-bowl-vladimir_3d-090e/CATBOWL2.obj',('velours',(1.15,1.02,.95)),l=.24,tri=9000); x,z=gx,gz; L.poser('gamelle',x,.036,z,ryd(k,10)); ul=ZONES['Pearl']; vb=np.array([tuple(q.co) for q in L.cache['gamelle'].data.vertices]); Rb=lambda y:max(float(np.hypot(vb[:,0],vb[:,1])[np.abs(vb[:,2]-y)<.012].max()) if (np.abs(vb[:,2]-y)<.012).any() else 0,.05)+.0025; hb=float(vb[:,2].max()); print('gamelle',hb,Rb(.02),Rb(.05),Rb(.07)); y0_,y1_=hb*.24,hb*.80; P.repere(x,.036,z,ryd(k,10)); P.grille(lambda u,v:(math.sin(-.52+1.04*u)*(Rb(y0_)+(Rb(y1_)-Rb(y0_))*v),y0_+(y1_-y0_)*v,math.cos(-.52+1.04*u)*(Rb(y0_)+(Rb(y1_)-Rb(y0_))*v)),10,1,'Pearl',zone=True); PTS['gamelle']=(x,.156,z)
    px,_,pz=pt(k,-1.02,1.86,0); P.repere(px,.052,pz); P.ell((0,0,0),(.052,.052,.052),'rose' if 'rose' in getattr(P,'coul',{}) else 'rouge',14,10); [P.tube([(.0535*math.cos(a)*math.cos(b)-.0*b,.0535*math.sin(b),.0535*math.sin(a)*math.cos(b)) for a in [q*2*PI/18 for q in range(19)]],.0035,'rouge',4) for b in (-.8,-.45,-.1,.25,.6,.95)]; P.tube([(.05,-.048,.0),(.10,-.050,.04),(.17,-.050,.02),(.22,-.050,.08),(.30,-.050,.05)],.0032,'rouge',4)
    k=5
    x,y,z=pt(k,-1.93,.05,1.62); P.repere(x,y,z,ryd(k)); P.ell((0,.0,.02),.016,'or_',6,5)
    for i,(c,n) in enumerate((('rouge','Pixel'),('cobalt','Jack'))): R_=.10+.012*i; P.tube([(R_*math.sin(a)*.85+.02*i,-R_+R_*math.cos(a),.03+.012*i) for a in [j*2*PI/22 for j in range(23)]],.010,c,6); u0,v0,u1,v1=ZONES[n]; P.quad([(-.045+.05*i-.02,-2*R_-.055,.045+.014*i),(.045+.05*i-.02,-2*R_-.055,.045+.014*i),(.045+.05*i-.02,-2*R_-.018,.045+.014*i),(-.045+.05*i-.02,-2*R_-.018,.045+.014*i)],n,[(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
    PTS['colliers']=pt(k,-1.93,.1,1.47)
    x,_,z=pt(5,.95,1.75,0); L.poser('fauteuil',x,0,z,ryd(5,-215),1.0); OBS.append(dict(x=x,z=z,r=.44)); pos('c nuit',5,.93,1.73,.48,-215,.86,rx=-16); L.modele('gueridon',PH+'sellette.glb',h=.55); x,_,z=pt(5,1.62,1.45,0); L.poser('gueridon',x,0,z,0,(.9,1,.9)); L.modele('service',PH+'service à thé.glb',h=.16); L.poser('service',x,.55,z,30); OBS.append(dict(x=x,z=z,r=.24))
    tissu(L,'pouf',NU+'bean+chair.fbx',('velours',(1.45,.50,.60)),l=.95,tri=9000); x,_,z=pt(5,-.30,2.72,0); L.poser('pouf',x,0,z,ryd(5,180)); OBS.append(dict(x=x,z=z,r=.46))   # face au feu, derrière la peau claire
    # ================================================================ O : la vitrine aux sept niches
    k=6; w=3.0; h=2.42; d=.46; B3(k,-w/2,w/2,0,.86,0,d,'vieux bois',teinte=ACA); [panneau(k,-w/2+.06+i*.72,-w/2+.06+i*.72+.70,.10,.78,d,ACA) for i in range(4)]; B3(k,-w/2-.04,w/2+.04,.86,.90,0,d+.05,'dorure',teinte=OR[1]); [B3(k,s,s+.07,.90,h,0,d,'vieux bois',teinte=ACA) for s in (-w/2,w/2-.07)]; T(k,-w/2,.02,.90,w,h-.90,'velours',teinte=NUIT)
    for (a,b_,e_,m_) in ((h,h+.10,.02,'vieux bois'),(h+.10,h+.125,.06,'dorure'),(h+.125,h+.21,.04,'vieux bois'),(h+.21,h+.24,.09,'dorure')): B3(k,-w/2-e_,w/2+e_,a,b_,0,d+e_,m_,teinte=OR[1] if m_=='dorure' else ACA,f='aAcbB')
    pas=(w-.14)/7; ORV=['soleil','couronne','plume','arc','luth','dague','etoile']; L.points['socles']=[]
    for i,n in enumerate(ORV):
        c=-w/2+.07+pas*(i+.5); rr=pas/2-.028; yb=1.02; ya=1.80
        for sg in (-1,1): B3(k,min(c+sg*rr,c+sg*pas/2),max(c+sg*rr,c+sg*pas/2),.90,h,.02,d-.02,'vieux bois',teinte=ACA,f='aAc'); x,_,z=pt(k,c+sg*(rr+.014),d-.01,0); L.tour([(.016,.96),(.013,1.0),(.012,1.72),(.020,1.78)],x,z,'dorure',seg=8,teinte=OR[1])
        L.surf(lambda u,v,c=c:(lambda a:pt(k,c-math.cos(a)*(rr+(0 if v<1 else 0)),d-.02,ya+math.sin(a)*rr+(h-ya-math.sin(a)*rr)*v))(PI*u),2*rr,.5,'vieux bois',nu=16,nv=1,teinte=ACA); L.surf(lambda u,v,c=c:(lambda a:pt(k,c-math.cos(a)*(rr+.030*v),d-.008,ya+math.sin(a)*(rr+.030*v)))(PI*u),1,.03,'dorure',nu=18,teinte=OR[1]); L.surf(lambda u,v,c=c:(lambda a:pt(k,c-math.cos(a)*rr,.02+(d-.04)*(1-v),ya+math.sin(a)*rr))(PI*(1-u)),1,.4,'vieux bois',nu=16,teinte=[q*.8 for q in ACA]) if False else None
        x,_,z=pt(k,c,.24,0); L.tour([(.150,.90),(.150,.93),(.125,.95),(.125,1.10),(.145,1.12),(.145,1.145),(.0,1.146)],x,z,'marbre',seg=24,teinte=(1.25,1.12,1.10)); L.tour([(.147,1.115),(.151,1.125),(.147,1.135)],x,z,'dorure',seg=24,teinte=OR[1]); p=pt(k,c,.24+.128,.968); L.poser('emb '+n,p[0],p[1],p[2],ryd(k)+180,.115); L.points['socles'].append(list(pt(k,c,.24,1.146)))
        if n!='arc': silhouette(L,'fig '+n,KD+'heros '+n+'.webp',.50,.034,('dorure',(1.0,.72,.55))); p=pt(k,c,.24,1.150); L.poser('fig '+n,p[0],p[1],p[2],ryd(k))
        L.lampe(0,*pt(k,c,.36,ya+rr*.72),7,.03); lueur(pt(k,c,.36,ya+rr*.80),.07)
    PTS['vitrine']=pt(k,0,.3,1.40); obst(k,-w/2,w/2,d+.05,'vitrine'); L.points['vitrineS']=[-w/2+.07+pas*.5,w/2-.07-pas*.5]
    for (n_,s) in (('c',0),): P.repere(); 
    L.poser('coquille',*pt(k,-1.12,.24,h+.24),ryd(k,60),1.15); pos('coquillage',k,1.15,.24,h+.24,200,1.2); P.repere(*pt(k,0,.24,h+.24),ryd(k)); P.tour((0,0,0),[(.07,0),(.075,.02),(.02,.04),(.016,.12)],'or_',14); [P.ell((.13*math.cos(a)*1,.26+.13*math.sin(a),0),(.024*(1-abs(i-9)/11)+.006,)*3,'or_',8,6) for i,a in enumerate([PI*.62+j*PI*1.24/18 for j in range(19)])]; P.repere()
    patin(P.repere(*pt(k,1.80,.12,1.42),ryd(k,80),1.15),0,0,0); patin(P.repere(*pt(k,1.98,.12,1.26),ryd(k,96),1.15),0,0,0); P.repere(); P.tube([pt(k,1.80,.10,1.66),pt(k,1.88,.05,1.95),pt(k,1.98,.10,1.52)],.005,'pastel',5); P.ell(pt(k,1.88,.05,1.95),.016,'or_',8,6); PTS['patins']=pt(k,1.88,.2,1.50)
    # ================================================================ NO : la coiffeuse et son grand miroir d'or
    k=7; L.modele('console b',PH+'console classique.glb',l=1.70,teinte=(4.6,3.9,3.4)); hc=L.cache['console b']['taille'][2]*.76; pos('console b',k,0,.38,0,0,(1,.76,1)); obst(k,-.92,.92,.74,'coiffeuse'); PTS['coiffeuse']=pt(k,0,.4,1.2); L.modele('miroir orne',PH+'miroir orné.glb',h=1.45,teinte=(1.5,1.25,1.0)); pos('miroir orne',k,.0,.06,hc+.06); L.points['miroir']=[*pt(k,0,.10,hc+.06),1.45]
    A=[pt(k,-math.cos(a)*.62,.12,hc+.86+math.sin(a)*.80) for a in [PI*i/10 for i in range(11)]]; guirlande([pt(k,-.62,.12,hc+.05)]+A+[pt(k,.62,.12,hc+.05)],34,.0,.055,30)
    for s in (-.72,.72): x,y,z=pt(k,s,.26,hc); P.repere(x,y,z); P.tour((0,0,0),[(.055,0),(.06,.012),(.018,.03),(.014,.12),(.024,.14),(.030,.15)],'or_',14); bougie(x,y+.15,z,.13,.016,7)
    L.modele('cristaux a',ARK%0,h=.26); L.modele('fioles a',ARK%10,h=.20); L.modele('fioles b',ARK%13,h=.18); L.modele('fioles c',ARK%14,h=.18); pos('fioles a',k,.30,.30,hc,0,.9); pos('fioles b',k,.42,.42,hc,30,.9); pos('fioles c',k,.52,.30,hc,10,.9); L.modele('couronne',L3+'golden-crown.glb',l=.25); tissu(L,'c couronne',OB+'Pillow_2.obj',('velours',VIN),l=.30,tri=3000); x,y,z=pt(k,.10,.40,hc); L.poser('c couronne',x,y,z,ryd(k,10)); L.poser('couronne',x,y+.085,z,ryd(k,20),1,rz=6); PTS['couronne']=(x,y+.15,z)
    hq=.36; lq=hq*1000/875; L.image('pique nique',img('tableau pique nique'),h=hq); x,y,z=pt(k,-.40,.36,hc+.045); ry=ryd(k,10); c,s=math.cos(math.radians(ry)),math.sin(math.radians(ry)); L.poser('pique nique',x,y,z,ry+180,rx=8); b=Bloc([OR,('vieux bois',NOY)]); e_=.034
    for (a0_,a1_,b0_,b1_) in ((-lq/2-e_,lq/2+e_,-e_,.004),(-lq/2-e_,lq/2+e_,hq-.004,hq+e_),(-lq/2-e_,-lq/2+.004,-e_,hq+e_),(lq/2-.004,lq/2+e_,-e_,hq+e_)): b.boite(a0_,a1_,b0_,b1_,-.012,.016,0); b.boite(a0_+.009,a1_-.009,b0_+.009,b1_-.009,.014,.023,0)
    b.boite(-lq/2,lq/2,0,hq,-.014,-.006,1); b.objet(L,'cadre pique nique',.004); L.poser('cadre pique nique',x,y,z,ry,rx=-8); PTS['photo']=(x,y+hq*.5,z); L.lampe(0,*pt(k,-.35,.95,hc+.65),7,.10)
    tissu(L,'tabouret rose',PC%(('Ottoman_01',)*2),('velours',(1.75,.66,.74)),h=.46); x,_,z=pt(k,-.02,1.30,0); L.poser('tabouret rose',x,0,z,ryd(k,6),.86); OBS.append(dict(x=x,z=z,r=.32)); x,_,z=pt(k,1.52,.50,0); L.poser('paravent',x,0,z,ryd(k,-20)); OBS.append(dict(x=x,z=z,r=.42)); B3(k,1.25,1.30,1.2,1.25,.5,.55,'dorure',teinte=OR[1]) if False else None
    x,_,z=pt(k,-1.62,.45,0); L.tour([(.19,0),(.19,.06),(.135,.10),(.125,.80),(.16,.86),(.20,.90),(.20,.94),(.0,.94)],x,z,'marbre',seg=20,teinte=(1.25,1.15,1.10)); L.modele('vase antique',PH+'vase de céramique.glb',h=.34); L.poser('vase antique',x,.94,z,0); OBS.append(dict(x=x,z=z,r=.26))
    def bouquet(x,y,z,n,q,C,h_=.26):
        P.repere(x,y,z)
        for i in range(n):
            a=i*2.4; e_=q*math.sqrt((i+.5)/n); p=(e_*math.cos(a),h_-.55*e_+.02*(i%3),e_*math.sin(a)); P.tube([(0,0,0),(p[0]*.5,p[1]*.6,p[2]*.5),p],.0035,'tige',4); c_=C[i%len(C)]; P.tour((p[0],p[1]-.03,p[2]),[(.008,0),(.036,.018),(.044,.040),(.030,.058),(.0,.052)],c_,14,.10,7); P.tour((p[0],p[1]-.018,p[2]),[(.006,.0),(.026,.026),(.018,.050),(.0,.046)],c_,12,.14,5); [P.feuille((p[0]*1.15+.03*math.cos(b_),p[1]-.06,p[2]*1.15+.03*math.sin(b_)),.045,('olive','mousse')[i%2],b_,.7) for b_ in (a,a+2.2)]
    bouquet(x,1.24,z,15,.17,['pastel','rose','blanc','corail']); x,y,z=pt(1,-.80,.22,hb); P.repere(x,y,z); P.tour((0,0,0),[(.0,0),(.045,0),(.055,.05),(.030,.13),(.038,.16)],'blancbleu',14); bouquet(x,y+.13,z,8,.10,['blanc','lilas','pastel'],.18)
    # ================================================================ O et SO : le phonographe, l'affiche du cabaret
    L.modele('commode',PC%(('GothicCommode_01',)*2),h=.92,teinte=(1.6,1.1,.85)); xg,_,zg=pt(6,-1.85,.70,0); 
    af=1.02; la_=af*720/1022; L.image('affiche',img('affiche cabaret'),h=af); x,y,z=pt(7,1.62,.030,1.72); L.poser('affiche',x,y,z,ryd(7)+180); cadre(7,1.62-la_/2,1.62+la_/2,1.72,1.72+af,0,.055,.04); L.lampe(0,*pt(7,1.55,.9,3.0),10,.1)
    x,_,z=pt(5,2.02,.62,0)
    tissu(L,'gramophone',N5+'gramophone(fbx)/gramophone.fbx',[('vieux bois',(1.5,.95,.62)),OR],h=.72,choix=lambda c,h:1 if h>.47 or (h>.40 and c[1]>.09) else 0); x,_,z=pt(3,0,0,0)
    sg,dg=1.72,.42; pos('commode',2,2.0,.36,0,0,.72) if False else None; x,_,z=pt(1,-1.0,0,0)
    # la commode et le phonographe, entre la bibliothèque et la cheminée
    x,_,z=pt(4,-1.62,1.15,0); a=PI/8+4*PI/4; R=A5/math.cos(PI/8)-.70; x,z=math.sin(a)*R,-math.cos(a)*R; ry=math.degrees(math.atan2(-x,-z)); L.poser('commode',x,0,z,ry,.86); OBS.append(dict(x=x,z=z,r=.46)); L.poser('gramophone',x,.92*.86,z,ry+8); PTS['disque']=(x,1.2,z)
    # ================================================================ au centre : la table, le fauteuil à bascule, le lustre
    L.modele('table',PC%(('gothic_coffee_table',)*2),l=1.50,teinte=(1.9,1.3,1.0)); ht=L.cache['table']['taille'][2]; L.poser('table',0,0,.05,0); L.points['table']=[0,ht,.05,0]; [OBS.append(dict(x=q_,z=.05,r=.46)) for q_ in (-.36,.36)]; PTS['echecs']=(.45,ht+.1,-.15); L.points['devant']=[0,1.20]
    L.modele('echecs',PH+'échiquier.glb'); te=max(L.cache['echecs']['taille'][:2]); L.poser('echecs',.45,ht,-.15,24,.44/te,groupe='echecs'); L.modele('gobelets',PH+'gobelets de laiton.glb',h=.14); L.poser('gobelets',-.50,ht,-.20,40,groupe='gobelets'); PTS['gobelets']=(-.5,ht+.1,-.2); q=Prop(); P0=P; P=q; bouquet(-.42,ht+.10,.28,7,.09,['corail','pastel','blanc'],.13); q.repere(-.42,ht,.28); q.tour((0,0,0),[(0,0),(.05,0),(.062,.05),(.040,.11),(.046,.12)],'or_',14); P=P0; poser_prop(L,q,'bouquet table','gobelets')
    L.modele('bascule',PH+'fauteuil à bascule.glb',h=1.02,teinte=(1.4,1.05,.85)); x,_,z=pt(0,1.72,1.72,0); L.poser('bascule',x,0,z,-150); OBS.append(dict(x=x,z=z,r=.42))
    L.modele('lustre',PC%(('Chandelier_01',)*2),h=1.05,tri=15000,teinte=(1.2,1.1,1.0)); L.poser('lustre',0,3.36,.0,0); L.tour([(.008,4.36),(.008,4.6)],0,.0,'dorure',seg=6,teinte=OR[1])
    for i in range(6): a=PI/6+i*PI/3; x,z=.31*math.cos(a),.31*math.sin(a); L.lampe(0,x,3.62,z,17,.05); lueur((x,3.70,z),.17)
    q=Prop(); q.repere(0,0,0); BX=[(-.51,-.13),(.17,-.13),(.51,-.13),(-.17,-.13),(-.34,.20),(.34,.20),(0,.20)]; L.points['boites']=[]; L.points['fondBoite']=.043
    for i,n in enumerate(EMB): x,z=BX[i][0],.12+BX[i][1]; boite7(i,x,ht,z,0,'boite '+n,'couvercle '+n); L.points['boites'].append([x,ht,z])
    P2=Prop(); P2.repere(-.05,ht,.02); P2.tour((0,0,0),[(.05,0),(.055,.010),(.016,.020),(.016,.05),(.026,.06)],'or_',14); P2.tour((0,.06,0),[(.014,0),(.014,.10),(.0,.102)],'bougie',10); poser_prop(L,P2,'bougeoir table','bougeoir'); L.flamme(-.05,ht+.172,.02,.06,9,0,'bougie table')
    # des bougies posées çà et là, des livres au sol
    for (x,z,n) in ((-2.35,-3.55,4),(3.05,2.95,3),(-3.95,1.9,3)):
        for i in range(n): a=i*2.3; bougie(x+.10*math.cos(a)*(i>0),0,z+.10*math.sin(a)*(i>0),(.20,.12,.15,.08)[i],.028,4)
    for (k,s,d,a) in ((2,-1.75,1.0,30),(5,.40,2.05,70),(1,-1.0,1.05,-20)): pos('pile de livres',k,s,d,0,a,1.15)
    poser_prop(L,P,'props')
    # ================================================================ lumières : 0 feu, bougies et lampes ; 1 la lune ; 2 le portail
    for a in ((0,.0),(-.13,.02),(.13,.02)): p=pt(1,-.28+a[0],.26+a[1],hb+.45); L.flamme(*p,.055,7,0,'bougie')
    L.lampe(0,*PTS['lampe'],26,.08); L.lampe(0,0,2.9,0,26,2.6,forme='AREA',l2=2.6,vers=(0,0,0)); L.lampe(0,0,1.6,.2,16,1.2)
    L.lampe(1,-2.6,10.5,-16.5,12500,.9,forme='AREA',l2=.9,vers=(.5,.3,-1.7)); L.lampe(1,0,2.4,-6.3,60,2.6,forme='AREA',l2=2.6,vers=(0,1.4,0)); L.lampe(1,0,4.4,0,14,6,forme='AREA',l2=6,vers=(0,0,0)); L.lampe(1,6,3,-16,1400,3,forme='AREA',l2=3,vers=(0,1,-6)); 
    L.lampe(2,0,2.2,-A5-.05,900,2.4,forme='AREA',l2=2.9,vers=(0,1.9,0)); L.points['fen']=[0,.62,3.95,2.7,-A5,YS]; L.taille={'':3072 if False else 2048}; 
    for g in ('battant g','battant d','biblio g','biblio d','tiroir'): L.taille[g]=384 if 'battant' in g else 256
    return L
