"""Le gardien d'entraînement en pixel art, dessiné et animé par script d'après l'automate de Louenn
(chapeau de tôle rivetée, masque aux yeux blancs, broche-engrenage, cape déchirée, genoux à roue dentée, épée à anneau).
Un squelette de papier, des poses clés, une cape simulée : chaque image est dessinée en 208 x 140 pixels, sans lissage.
  python3 "outils/niveau 3.5/gardien pixel.py"  ->  assets/L'arbre et la bibliothèque/gardien.js"""
import math,json,base64,io,os,sys
from PIL import Image,ImageDraw
W,H,OX,GY=208,140,118,133
C=dict(K='#100d06',a='#1d1a14',b='#2a2720',c='#3c3a34',d='#4e4b44',e='#6d6a62',f='#8e8a80',g='#b4b1aa',W='#e2dfd8',R='#962822',O='#d69646',r='#c43a30')
C={k:tuple(int(v[i:i+2],16) for i in(1,3,5))+(255,) for k,v in C.items()}
rad=math.radians; cl=lambda v,a,b:max(a,min(b,v)); lerp=lambda a,b,t:a+(b-a)*t; dx=lambda u:(lambda u:u*u*(3-2*u))(cl(u,0,1))
def rot(p,a): c,s=math.cos(a),math.sin(a); return (p[0]*c-p[1]*s,p[0]*s+p[1]*c)
def add(*L): return (sum(p[0] for p in L),sum(p[1] for p in L))
class Toile:
    """repère : x vers l'avant (la gauche de l'image), y vers le haut, origine aux pieds"""
    def __init__(s): s.im=Image.new('RGBA',(W,H),(0,0,0,0)); s.d=ImageDraw.Draw(s.im)
    def P(s,p): return (OX-p[0],GY-p[1])
    def poly(s,L,c): s.d.polygon([s.P(p) for p in L],fill=C[c])
    def ligne(s,L,c,w=1): s.d.line([s.P(p) for p in L],fill=C[c],width=w)
    def pt(s,p,c,r=0):
        x,y=s.P(p); x,y=round(x),round(y)
        if r<=0: s.d.point((x,y),fill=C[c])
        else: s.d.ellipse((x-r,y-r,x+r,y+r),fill=C[c])
def contour(im,c='K'):
    """liseré d'encre d'un pixel autour de la silhouette"""
    from PIL import ImageChops; a=im.split()[3]; ImageDraw.Draw(a).rectangle((0,0,W-1,H-1),outline=0); o=Image.new('L',a.size,0)
    for q in((1,0),(-1,0),(0,1),(0,-1)): o=ImageChops.lighter(o,ImageChops.offset(a,*q))
    f=Image.new('RGBA',im.size,C[c]); f.putalpha(o); f.alpha_composite(im); return f
# ------------------------------------------------------------ mesures
CU,TI,BU,BR,AV=13.,13.5,22.,12.,12.
def ik(S,D,a,b,s):
    x,y=D[0]-S[0],D[1]-S[1]; l=cl(math.hypot(x,y),abs(a-b)+.5,a+b-.02); t=math.atan2(y,x); k=math.acos(cl((a*a+l*l-b*b)/(2*a*l),-1,1)); q=(S[0]+math.cos(t+s*k)*a,S[1]+math.sin(t+s*k)*a); return q,(S[0]+math.cos(t)*l,S[1]+math.sin(t)*l)
BASE=dict(x=0,y=0,pen=4,tete=0,chap=0,chy=0,bx=9,by=-15,ep=-52,lx=-6,ly=-17,pax=7,pay=0,par=0,prx=-8,pry=0,prr=0,cle=0,oeil='calme',vent=0,ouvre=0,lache=0,sang=0)
# ------------------------------------------------------------ la cape : trois brins qui traînent
class Cape:
    def __init__(s): s.B=None
    def attaches(s,cou,a): return [add(cou,rot(p,a)) for p in((4.5,-1.5),(-5,1.5),(-11.5,-3))]
    LON=(33,40,41); N=6
    def pas(s,cou,a,dt,vent,sol=0.6):
        A=s.attaches(cou,a)
        if s.B is None: s.B=[[[A[i][0]-(-.4,.6,1.6)[i]*k,A[i][1]-s.LON[i]/(s.N-1)*k,0,0] for k in range(s.N)] for i in range(3)]; s.P=[[list(q) for q in b] for b in s.B]
        n=8; h=dt/n
        for _ in range(n):
            for i,b in enumerate(s.B):
                l=s.LON[i]/(s.N-1); 
                for k,q in enumerate(b):
                    p=s.P[i][k]; vx,vy=(q[0]-p[0])*.90,(q[1]-p[1])*.90; p[0],p[1]=q[0],q[1]
                    if k==0: q[0],q[1]=A[i]; continue
                    q[0]+=vx-vent*(26+17*k)*h*h*4.2; q[1]+=vy-560*h*h
                for _2 in range(6):
                    b[0][0],b[0][1]=A[i]
                    for k in range(1,s.N):
                        p,q=b[k-1],b[k]; x,y=q[0]-p[0],q[1]-p[1]; d=math.hypot(x,y) or 1; e=(d-l)/d
                        if k==1: q[0]-=x*e; q[1]-=y*e
                        else: q[0]-=x*e*.5; q[1]-=y*e*.5; p[0]+=x*e*.5; p[1]+=y*e*.5
                        q[1]=max(q[1],sol)
            # les brins gardent leur écart : le tissu ne se retourne pas
            for k in range(1,s.N):
                for i in(0,1):
                    m=(8+k*1.5,6+k*1.3)[i]; g=s.B[i][k][0]-s.B[i+1][k][0]
                    if g<m*.8: e=(m*.8-g)/2; s.B[i][k][0]+=e*.5; s.B[i+1][k][0]-=e*1.5
                    if g>m*1.5: e=(g-m*1.5)/2; s.B[i][k][0]-=e*.6; s.B[i+1][k][0]+=e*1.2
    def dessin(s,T,seed=0):
        B=[[(q[0],q[1]) for q in b] for b in s.B]; F,M,D=B
        def bas(L,k0): # ourlet déchiré, toujours le même
            o=[]; dents=(0,5,1,7,2,0,6,1,4,0,3); n=len(dents)
            for j,v in enumerate(dents):
                u=j/(n-1); a,b=(F[-1],M[-1]) if u<.5 else (M[-1],D[-1]); w=u*2 if u<.5 else u*2-1; o.append((lerp(a[0],b[0],w),max(.6,lerp(a[1],b[1],w)+v)))
            return o
        T.poly(F+bas(0,0)+D[::-1],'c'); T.poly(M+[(lerp(M[-1][0],D[-1][0],.5),max(.6,D[-1][1]+3))]+D[::-1],'b')   # plis : une face éclairée, une face d'ombre
        T.ligne([lerp2(F[k],M[k],.55) for k in range(1,s.N)],'d'); T.ligne([lerp2(M[k],D[k],.25) for k in range(1,s.N)],'a'); T.ligne([lerp2(M[k],D[k],.68) for k in range(2,s.N)],'c'); T.ligne(F[:-1],'e'); T.ligne(D[:3],'d')
lerp2=lambda a,b,t:(lerp(a[0],b[0],t),lerp(a[1],b[1],t))
# ------------------------------------------------------------ une image
def membre(T,a,b,l0,l1,c,h=None,o=None):
    x,y=b[0]-a[0],b[1]-a[1]; d=math.hypot(x,y) or 1; n=(-y/d,x/d); T.poly([add(a,(n[0]*l0,n[1]*l0)),add(b,(n[0]*l1,n[1]*l1)),add(b,(-n[0]*l1,-n[1]*l1)),add(a,(-n[0]*l0,-n[1]*l0))],c); s=1 if n[0]>0 else -1
    if h: T.ligne([add(a,(n[0]*s*(l0-.6),n[1]*s*(l0-.6))),add(b,(n[0]*s*(l1-.6),n[1]*s*(l1-.6)))],h)
    if o: T.ligne([add(a,(-n[0]*s*(l0-.6),-n[1]*s*(l0-.6))),add(b,(-n[0]*s*(l1-.6),-n[1]*s*(l1-.6)))],o)
def roue(T,p,r,a,c,h,dents=6):
    T.pt(p,c,r)
    for i in range(dents): q=a+i*2*math.pi/dents; T.pt(add(p,(math.cos(q)*(r+1),math.sin(q)*(r+1))),c)
    T.pt(p,h)
def jambe(T,h,pied,r,c,cl_,co,t):
    che=add(pied,rot((-1.2,6),rad(r))); g,che=ik(h,che,CU,TI,1); membre(T,h,g,4.6,3.8,c,cl_,co); membre(T,g,che,3.6,4.4,c,cl_,co); roue(T,g,3,t,co,'f' if cl_=='f' else 'd'); 
    F=lambda L:[add(pied,rot(p,rad(r))) for p in L]; T.poly(F([(-5.4,0),(8,0),(8.6,2.6),(3.4,5.4),(2.6,7),(-5,7)]),c); T.ligne(F([(7.6,2.8),(3.2,5.4),(2.4,6.4)]),cl_); T.ligne(F([(-5,0),(7.8,0)]),co); T.pt(che,co)
def epee(T,p,a,f=1.):
    u=(math.cos(a),math.sin(a)); n=(-u[1],u[0]); q=lambda l,e:(p[0]+u[0]*l+n[0]*e,p[1]+u[1]*l+n[1]*e); T.poly([q(3,1.7),q(34,1.5),q(40,0),q(34,-1.5),q(3,-1.7)],'g'); T.ligne([q(4,1.2),q(34,1.),q(39,0)],'W'); T.ligne([q(4,-1.3),q(33,-1.2)],'e'); T.ligne([q(6,0),q(28,0)],'f'); T.poly([q(1.6,5),q(3.4,5),q(3.4,-5),q(1.6,-5)],'e'); T.pt(q(2.4,4.6),'g'); T.pt(q(2.4,-4.6),'d'); T.ligne([q(-6,0),q(2,0)],'d',2); T.pt(q(-3,0),'f'); T.pt(q(-8,0),'f',2); T.pt(q(-8,0),'K'); return q(40,0)
def image(p,cape,dt,fx=()):
    P=dict(BASE); P.update(p); T=Toile(); pen=rad(P['pen']); ha=(P['x'],29.5+P['y']); a=-pen; cou=add(ha,rot((0,BU),a)); t=rad(P['cle']*45)
    # la clé qui remonte le ressort, dans le dos
    dos=add(ha,rot((-9,12),a)); 
    bas=[]; hl=add(ha,(-1.6,.5)); hr=add(ha,(1.4,0)); jambe(T,hl,(P['prx'],P['pry']),P['prr'],'b','d','K',t)
    ep2=add(ha,rot((1.5,19),a)); m2=add(ep2,(P['lx'],P['ly'])); c2,m2=ik(ep2,m2,BR,AV,-1); membre(T,ep2,c2,2.6,2.3,'b','c','K'); membre(T,c2,m2,2.3,2.0,'b','d','K'); T.pt(m2,'c',2)
    jambe(T,hr,(P['pax'],P['pay']),P['par'],'c','f','a',-t)
    R=lambda L:[add(ha,rot(q,a)) for q in L]
    T.poly(R([(-7,-5),(8,-6),(8.6,2),(-7.4,2)]),'b'); T.ligne(R([(0,-4),(1,1)]),'a'); T.ligne(R([(6,-4.6),(6.6,1)]),'d')   # jupe de cuir
    T.poly(R([(-8,1),(8.2,1),(11,9.5),(10.2,16.5),(5,21),(-6,21),(-9.6,13)]),'d'); T.poly(R([(-8,1),(-1,1),(-1.5,19),(-6,21),(-9.6,13)]),'b'); T.ligne(R([(8.2,2),(10.8,9.5),(10,16.5),(5.2,20)]),'f'); T.ligne(R([(2.6,3),(3.4,19)]),'c')   # cuirasse
    if P['ouvre']>0: o=P['ouvre']; T.poly(R([(3.6,5.4),(10,5.4),(10.4,14),(4,14.6)]),'O' if o>.4 else 'r'); T.poly(R([(5.4,7.4),(8.4,7.4),(8.6,12),(5.8,12.6)]),'W'); T.poly(R([(10.4,5),(10.4+6*o,3.8),(10.4+6.4*o,15),(10.6,14.4)]),'e')
    else: T.ligne(R([(4.4,5.8),(9.4,5.6)]),'b'); T.ligne(R([(4.6,14),(10,13.4)]),'b'); T.pt(R([(8.8,9.6)])[0],'g')
    T.poly(R([(-8.2,0),(8.6,-.4),(8.8,3),(-8.2,3)]),'a'); T.poly(R([(5.4,-.8),(9.2,-.8),(9.4,3.2),(5.6,3.2)]),'f'); T.pt(R([(7.4,1.2)])[0],'a')   # ceinture
    cape.pas(cou,a*.6,dt,P['vent']); cape.dessin(T)
    q=[add(dos,rot(v,a)) for v in((-1,0),(-5,0))]; T.ligne(q,'f',2); ke=abs(math.cos(t)); 
    for s in(-1,1): T.poly([add(dos,rot(v,a)) for v in((-5,0),(-8,s*5.6*ke+s*.7),(-11,s*5*ke+s*.7),(-9.4,0))],'f' if s>0 else 'e')
    # col de la capuche, broche
    T.poly([add(cou,rot(v,a)) for v in((7,-4),(8.2,.8),(4,4),(-7,5),(-12.4,1.6),(-11.6,-4),(-2,-2.8))],'d'); T.ligne([add(cou,rot(v,a)) for v in((7.2,-3),(1,-1.2),(-11,-2.4))],'b'); T.ligne([add(cou,rot(v,a)) for v in((7.6,1),(3.4,3.6),(-6.6,4.6))],'e'); 
    # tête : masque de tôle, oreillette, yeux
    ta=a*.4+rad(P['tete']); te=add(cou,rot((2,9.4),a*.7)); M=lambda L:[add(te,rot((v[0]*1.24,v[1]*1.2),ta)) for v in L]; T.poly(M([(-6,-3),(-4,-6),(5.6,-7),(7.2,-3),(6.6,5),(-6.6,5)]),'b'); T.poly(M([(-.5,-6.2),(5.6,-7),(7.2,-3),(6.6,5),(0,5)]),'c'); T.ligne(M([(5.4,-6.6),(7,-3),(6.6,4)]),'f'); T.ligne(M([(1,-6),(.6,4)]),'a'); T.pt(M([(-3,-.6)])[0],'e',2); T.pt(M([(-3,-.6)])[0],'a'); T.pt(M([(4,-4.8)])[0],'a'); T.pt(M([(2.4,-4.6)])[0],'a')
    E=P['oeil']; T.poly(M([(1.2,-1),(6.9,-1.2),(6.9,2.8),(1.2,2.6)]),'K')
    yeux={'calme':[((2.4,1.2),(6.2,1.2)),((2.4,.4),(6.2,.4))],'ferme':[((2.4,.4),(6.2,.2))],'colere':[((2.2,2.0),(4,1.4)),((2.6,1.0),(6.2,.2)),((3.6,.2),(6.2,-.4))],'surpris':[((3,2),(5.6,2)),((2.4,1.2),(6.2,1.2)),((2.4,.4),(6.2,.4)),((3,-.4),(5.6,-.4))],'fier':[((2.4,.2),(6.2,.8)),((3.,-.3),(6.2,.1))],'mort':[],'sonne':[((2.6,1.8),(5.8,-.4)),((2.6,-.4),(5.8,1.8))]}[E]
    for u in yeux: T.ligne(M(u),'W' if E!='sonne' else 'O')
    # chapeau de tôle : cône, calotte, couture et rivets, dessous sombre
    ca=ta+rad(P['chap']); hp=add(te,rot((0,5.4+P['chy']),ta)); Q=lambda L:[add(hp,rot((v[0]*1.22,v[1]*1.2),ca)) for v in L]; T.poly(Q([(-23,-1.5),(-14,-3.6),(12,-3.6),(23.5,-1.5),(14,1),(-14,1)]),'a'); T.poly(Q([(-23.5,-1.2),(-9,8.6),(-1,13),(1,13),(9,8.6),(24,-1.2),(12,1.6),(-12,1.6)]),'c'); T.poly(Q([(2,12.6),(9,8.6),(24,-1.2),(13,1.3),(6,2),(3,8)]),'d'); T.ligne(Q([(1.5,12.8),(9.2,8.4),(23.6,-1)]),'f'); T.ligne(Q([(-9,8.4),(-3,7.2),(3,7.2),(9.2,8.4)]),'a'); T.ligne(Q([(-9,9),(-3,7.9),(3,7.9),(9.2,9)]),'e'); T.ligne(Q([(3,7),(5.4,1.8)]),'a'); T.ligne(Q([(-22,-1),(-11,1.6),(11,1.6),(23,-1)]),'e')
    for v in((-17,.9),(-10,2.8),(-3,3.3),(8,3.),(14.5,1.9),(5.6,10),(-5.6,9.8)): T.pt(Q([v])[0],'g' if v[0]>0 else 'f')
    # bras qui tient l'épée, par-dessus la cape
    ep=add(ha,rot((-.6,18.5),a)); mn=add(ep,(P['bx'],P['by'])); co,mn=ik(ep,mn,BR,AV,-1); 
    if not P['lache']: bout=epee(T,mn,rad(P['ep']))
    membre(T,ep,co,3.8,3.2,'c','f','a'); membre(T,co,mn,3.4,3.0,'d','g','b'); T.pt(ep,'c',5); T.ligne([add(ep,(1,4.6)),add(ep,(4.4,2)),add(ep,(4.8,-1))],'g'); T.pt(add(ep,(0,0)),'a'); roue(T,co,2,t,'a','f'); T.pt(mn,'e',3); T.pt(add(mn,(1,1)),'g')
    roue(T,add(cou,rot((6.4,-4.6),a)),2,t*.5,'g','K',8)   # la broche tourne avec le ressort
    if P['lache']: epee(T,P['lache'][:2],rad(P['lache'][2]))
    im=contour(T.im); 
    if fx:
        G=Toile(); 
        for f in fx: f(G)
        g=G.im
        if any(getattr(f,'arriere',0) for f in fx): g.alpha_composite(im); im=g
        else: im.alpha_composite(g)
    return im
# ------------------------------------------------------------ traces blanches des coups
def croissant(cx,cy,r0,r1,a0,a1,ep=.42,c='W',arriere=0):
    def f(T):
        n=22; ex=[]; ii=[]
        for i in range(n+1):
            u=i/n; q=rad(lerp(a0,a1,u)); e=math.sin(math.pi*u**.8)*ep; ex.append((cx+math.cos(q)*r1,cy+math.sin(q)*r0)); ii.append((cx+math.cos(q)*r1*(1-e),cy+math.sin(q)*r0*(1-e)))
        T.poly(ex+ii[::-1],c); 
        for i in range(2,n-1,2): T.pt(lerp2(ex[i],ii[i],1.1),'g')
    f.arriere=arriere; return f
def trait(x0,y0,x1,y1,l,c='W'):
    def f(T): T.poly([(x0,y0+l*.2),(lerp(x0,x1,.7),lerp(y0,y1,.7)+l),(x1,y1),(lerp(x0,x1,.7),lerp(y0,y1,.7)-l),(x0,y0-l*.2)],c)
    return f
def vapeur(x,y,k,n=5,s=1):
    def f(T):
        for i in range(n): q=(i*2.4+k); T.pt((x-s*(k*3+i*1.6),y+math.sin(q*1.7)*3+k*2.4+i*.8),'g' if i%2 else 'W',max(0,int(2.6-k*.45-i*.25)))
    return f
def etincelles(x,y,k,n=9,c='O'):
    def f(T):
        for i in range(n): a=i*2.399+1; d=2+k*(3+i%3*1.6); T.pt((x+math.cos(a)*d,y+math.sin(a)*d-k*k*.5),c if i%3 else 'W')
    return f
def eclat(x,y,r):
    def f(T): T.poly([(x-r,y),(x-1,y+1),(x,y+r),(x+1,y+1),(x+r,y),(x+1,y-1),(x,y-r),(x-1,y-1)],'W')
    return f
# ------------------------------------------------------------ les animations : poses clés, puis intervalles posés à la main
def mel(A,B,u): return {k:(lerp(A.get(k,BASE[k]),B.get(k,BASE[k]),u) if isinstance(BASE[k],(int,float)) and k!='lache' else (B if u>.5 else A).get(k,BASE[k])) for k in set(A)|set(B)}
def cles(L,n):
    """L = [(image, pose, courbe)] ; courbe : d doux, a accélère, f freine, s sec"""
    o=[]; 
    for i in range(n):
        j=max(k for k in range(len(L)) if L[k][0]<=i)
        if j==len(L)-1: o.append(dict(L[j][1])); continue
        a,b=L[j],L[j+1]; u=(i-a[0])/(b[0]-a[0]); c=b[2] if len(b)>2 else 'd'; u={'d':dx(u),'a':u**2.2,'f':1-(1-u)**2.2,'s':0. if u<1 else 1.}[c]; o.append(mel(a[1],b[1],u))
    return o
A={}
def anim(nom,ips,poses,fx=None,boucle=0,dt=None): A[nom]=dict(ips=ips,poses=poses,fx=fx or {},boucle=boucle,dt=dt or 1/ips)
G0=dict(bx=9,by=-15,ep=-50,lx=-4,ly=-18)
L=[]   # au repos : le ressort avance d'un cran, tout le corps suit d'un petit à-coup
for i in range(12): tic=1 if i%3==0 else 0; b=math.sin(i/12*2*math.pi); L.append(dict(G0,y=-.6+.7*b-tic*.4,pen=4+1.2*b,tete=-1.5*b+(2.5 if i in(4,5,6) else 0),cle=i//3+ (0 if i%3 else -.3),by=-15+.6*b,ep=-50+2*b,oeil='ferme' if i==9 else 'calme',vent=.35+.25*b,chy=.35*tic))
anim('repos',9,L,boucle=1)
L=[]   # il marche lourd : le chapeau retombe après chaque pas
for i in range(8):
    f=i/8*2*math.pi; z=lambda q:(9.5*math.cos(q),max(0,4.6*math.sin(q))) ; n=z(f); r=z(f+math.pi); L.append(dict(G0,y=-1.6+1.3*abs(math.sin(f)),pen=8,pax=n[0]+1,pay=n[1] if math.sin(f)>0 else 0,par=-16*max(0,math.cos(f+.9))+12*max(0,-math.cos(f)),prx=r[0]-1,pry=r[1] if math.sin(f+math.pi)>0 else 0,prr=12*max(0,math.cos(f)),bx=8+2.5*math.cos(f+math.pi),by=-15,ep=-44+5*math.cos(f),lx=-1-6*math.cos(f+math.pi),cle=i/2,chy=.9*abs(math.cos(f)),tete=2*math.cos(2*f),vent=1.5))
anim('marche',11,L,boucle=1)
PE=dict(x=-7,y=-6,pen=-7,pax=12,prx=-13,prr=14,bx=-11,by=-6,ep=4,lx=14,ly=-6,oeil='colere',tete=5,vent=.2)
L=cles([(0,G0),(2,dict(G0,x=2,pen=8,ep=-60,oeil='colere')),(5,PE,'f'),(8,dict(PE,x=-8,bx=-12))],9); anim('estoc_pre',12,L,{6:[lambda T:eclat(T_(T,'e')[0],T_(T,'e')[1],3)(T)] if 0 else [eclat(26,34,2)],7:[eclat(26,34,5)],8:[eclat(26,34,3)]})
ES=dict(x=11,y=-9,pen=26,pax=22,prx=-17,prr=34,bx=22,by=-3,ep=0,lx=-15,ly=-9,oeil='colere',tete=-8,vent=3.2,chap=-4)
anim('estoc',14,[dict(PE,x=0,y=-7,pen=14,pax=17,bx=8,ep=2,vent=2),ES,dict(ES,x=12,bx=23),dict(ES,x=11,vent=1.5),dict(ES,x=6,y=-7,pen=16,bx=17,ep=-14,vent=.6),dict(G0,x=2,y=-3,pen=8,bx=12,ep=-34)],{0:[trait(-6,50,34,46,2)],1:[trait(-2,46,84,46,4),trait(8,58,48,54,1,'g')],2:[trait(24,46,86,46,2),trait(14,37,52,38,1,'g')]})
PL=dict(y=6,pen=-13,pax=9,pay=9,par=-24,prx=-7,pry=13,prr=42,bx=-5,by=17,ep=118,lx=12,ly=2,oeil='colere',tete=8,vent=-1.2)
L=cles([(0,G0),(2,dict(G0,y=-12,pen=17,bx=5,by=-14,ep=-70,oeil='colere',pax=8,prx=-9),'f'),(4,dict(PL,y=3),'a'),(8,PL)],9); anim('lune_pre',12,L,{3:[vapeur(-4,3,0,6),vapeur(6,3,0,6,-1)],4:[vapeur(-4,-4,1,6),vapeur(6,-4,1,6,-1)],5:[vapeur(-4,-8,2,5)],7:[eclat(-18,84,3)],8:[eclat(-18,84,5)]})
FL=dict(x=7,y=-14,pen=33,pax=14,prx=-12,prr=30,bx=17,by=-14,ep=-38,lx=-13,ly=-4,oeil='colere',tete=-10,vent=3,chap=-6)
anim('lune',14,[dict(PL,pen=12,bx=8,by=12,ep=70,vent=2.4),dict(FL,y=-5,by=0,ep=14),FL,dict(FL,y=-15,vent=1),dict(FL,y=-11,pen=22,ep=-46,vent=.4),dict(G0,y=-4,pen=9,ep=-50)],{0:[croissant(8,62,40,40,128,40)],1:[croissant(12,42,46,46,118,-34,.5)],2:[croissant(14,30,42,44,74,-40,.3,'g'),lambda T:[T.poly([(38+i*5,0),(41+i*5,7+(i%3)*4),(44+i*5,0)],'W') for i in range(-2,5)]],3:[lambda T:[T.pt((30+i*6,2+(i*5)%9),'g',1) for i in range(-3,6)]]})
PF=dict(x=-2,y=-17,pen=15,pax=11,prx=-14,prr=62,bx=-13,by=-12,ep=196,lx=12,ly=-9,oeil='colere',tete=-5,vent=.1)
L=cles([(0,G0),(2,dict(G0,y=2,pen=-3,ep=-20,oeil='colere'),'f'),(5,PF,'a'),(8,dict(PF,x=-3,bx=-14))],9); anim('fauche_pre',12,L,{6:[lambda T:[T.pt((-42+i*4,1+(i%2)),'g') for i in range(6)]],7:[eclat(-44,19,3)],8:[eclat(-44,19,5)]})
FF=dict(x=4,y=-19,pen=24,pax=15,prx=-15,prr=66,bx=20,by=-15,ep=-9,lx=-14,ly=-4,oeil='colere',tete=-12,vent=2.6,chap=-5)
anim('fauche',14,[dict(PF,bx=0,by=-18,ep=250,vent=1.6),FF,dict(FF,bx=21,ep=4),dict(FF,vent=1.2,ep=10),dict(FF,y=-12,pen=15,ep=-20,vent=.4,prr=30),dict(G0,y=-4,pen=8)],{0:[croissant(-8,8,7,40,190,290,.7)],1:[croissant(6,9,9,60,200,372,.6)],2:[croissant(10,8,8,64,300,385,.4,'g'),lambda T:[T.pt((60+i*4,2+(i*3)%7),'W',1) for i in range(5)]]})
OU=dict(x=-4,y=-7,pen=-13,pax=10,prx=-10,prr=8,bx=-15,by=-9,ep=-104,lx=-13,ly=-3,oeil='sonne',tete=13,chap=13,chy=2.4,ouvre=1,vent=.6); L=[]
for i in range(10): b=math.sin(i/10*2*math.pi); L.append(dict(OU,x=-4+2.2*b,pen=-13+4*b,tete=13-7*b,chap=13-8*math.sin(i/10*2*math.pi-1),bx=-15+2*b,ep=-104+7*b,ouvre=1-.18*(i%2)))
anim('ouvert',10,L,{i:[etincelles(9,44,1+i%4,6)] for i in range(0,10,2)},boucle=1)
TO=dict(OU,x=-9,y=-9,pen=-25,tete=25,chap=22,chy=5,oeil='surpris',vent=-2.5,bx=-17,by=1,ep=-150,lx=9,ly=5)
anim('touche',14,[TO,dict(TO,x=-10,chy=7),dict(TO,x=-7,pen=-18,chy=3,oeil='sonne'),dict(OU)],{0:[etincelles(9,44,1,14)],1:[etincelles(9,44,3,14)],2:[etincelles(9,42,5,10)]})
KN=dict(x=-1,y=-19,pen=12,pax=11,prx=-12,prr=62,bx=11,by=-14,ep=-90,lx=9,ly=-16,vent=0,oeil='sonne',ouvre=1); LA=(13,37,-90)
L=cles([(0,TO),(2,dict(OU,x=-9)),(5,dict(KN,pen=-4,tete=6),'a'),(7,dict(KN,tete=4)),(9,dict(KN,pen=17,tete=-14,chap=-5),'f'),(11,dict(KN,pen=20,tete=-22,chap=-7,y=-19.6)),(15,dict(KN,pen=20,tete=-22,chap=-7,y=-19.6))],16)
for i,q in enumerate(L): q['oeil']='surpris' if i<3 else 'sonne' if i<7 else 'calme' if i in(7,8) else 'ferme' if i in(9,10) else 'mort'; q['cle']=[0,2,3.6,5,6,6.7,7.2,7.5,7.7,7.8,7.9][min(i,10)]
anim('chute',10,L,{0:[etincelles(9,44,2,16)],1:[etincelles(9,44,4,16)],5:[vapeur(-4,2,1,6),vapeur(8,2,1,6,-1)],6:[vapeur(-6,4,2,5)],11:[vapeur(8,24,0,5,-1)],12:[vapeur(8,26,1,5,-1)],13:[vapeur(8,28,2,4,-1)]})
L=cles([(0,dict(G0,oeil='mort',tete=-16,chap=-5,y=-3,pen=12)),(3,dict(G0,oeil='ferme',tete=-12,y=-2,pen=9)),(5,dict(G0,oeil='surpris',tete=6,pen=-2,y=1),'s'),(8,dict(G0,lx=9,ly=17,pen=2,tete=2,chy=2,chap=-6)),(10,dict(G0,lx=10,ly=17,pen=17,tete=-10,chap=-14,chy=1)),(13,dict(G0,pen=2,ep=62,bx=12,by=-7,oeil='colere'),'f'),(15,dict(G0,pen=4,ep=58,bx=11,by=-8,oeil='colere'))],16)
for i,q in enumerate(L): q['cle']=i*.9
anim('salut',9,L,{4:[vapeur(-6,52,0,4)],5:[vapeur(-6,54,1,4)],13:[eclat(28,74,3)],14:[eclat(28,74,6)],15:[eclat(28,74,3)]})
L=[]   # il a touché : l'épée sur l'épaule, il fait non de la tête, tic, tic
for i in range(10): L.append(dict(G0,bx=2,by=-6,ep=142,lx=8,ly=-10+(3 if i%4<2 else 0),pen=-4,tete=(5 if i%4<2 else -4),oeil='fier',cle=i*.5,vent=.2,y=.5*(i%2)))
anim('nargue',9,L,boucle=1)
L=cles([(0,dict(G0,y=-16,pen=20,prr=40,pax=9,vent=-1)),(2,dict(G0,y=-11,pen=12)),(4,G0)],5); anim('retombe',14,L,{0:[vapeur(-6,1,1,6),vapeur(8,1,1,6,-1)],1:[vapeur(-8,2,2,5),vapeur(10,2,2,5,-1)]})
def rendre():
    ordre=list(A); n=max(len(A[k]['poses']) for k in ordre); F=Image.new('RGBA',(W*n,H*len(ordre)),(0,0,0,0)); J={}
    for j,k in enumerate(ordre):
        q=A[k]; cape=Cape(); 
        if not q['boucle'] and k not in('salut',): 
            for i in range(14): image(A['repos']['poses'][0] if k.endswith('pre') else q['poses'][0],cape,1/12)
        for tour in range(3 if q['boucle'] else 1):
            for i,p in enumerate(q['poses']): im=image(p,cape,q['dt'],q['fx'].get(i,())); F.paste(im,(i*W,j*H))
        J[k]=[j,len(q['poses']),q['ips'],q['boucle']]
    return F,J
if __name__=='__main__':
    F,J=rendre(); ici=os.path.dirname(os.path.abspath(__file__)); b=io.BytesIO(); F.save(b,'WEBP',lossless=True,quality=100,method=6); s="/* Le gardien d'entraînement en pixel art : dessiné et animé pour ce niveau, d'après l'automate de Louenn (outils/niveau 3.5/gardien pixel.py). */\nwindow.GARDIEN35="+json.dumps(dict(w=W,h=H,ox=OX,sol=GY,anims=J,image='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()))+';\n'
    open(os.path.join(ici,'..','..',"assets","L'arbre et la bibliothèque",'gardien.js'),'w',encoding='utf8').write(s); F.save('/tmp/gardien.png'); print(F.size,len(b.getvalue())//1024,'Ko',J)
