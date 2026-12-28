"""Portes du 2.6 (v0.5) : porches de pierre à voussoirs, vantaux de bois, intérieur éclairé et fermé de partout, bibliothèque secrète"""
from kit import *
PI=math.pi
def profil(xc,l,b,g):   # la même courbe que les murs percés du kit ; donne le point et la normale vers l'extérieur
    g0,g1=xc-l/2,xc+l/2; ys=b-(l/2 if g=='plein' else l*.866)
    def f(t):
        if g=='plein': a=t*PI; return (xc-math.cos(a)*l/2,ys+math.sin(a)*l/2,-math.cos(a),math.sin(a))
        if t<=.5: a=t*2*PI/3; return (g1-l*math.cos(a),ys+l*math.sin(a),-math.cos(a),math.sin(a))
        a=(1-t)*2*PI/3; return (g0+l*math.cos(a),ys+l*math.sin(a),math.cos(a),math.sin(a))
    return f,ys
def porche(L,xc,F,l,ht,g='plein',mat='marbre',t=(.60,.545,.48),n=11,w=.34,p=.13,cle=True):
    """Encadrement : pierres d'angle, voussoirs alternés et clef, en saillie du mur"""
    f,ys=profil(xc,l,ht,g); r=random.Random(int(abs(xc)*10)); e=.0018
    def bloc(t0,t1,w,p,tt):
        k=dict(teinte=tt,dens=.9); q=lambda t,d,z:((lambda s:(s[0]+s[2]*d,s[1]+s[3]*d,z))(f(t))); la=max(.05,abs(t1-t0)*l*1.6); T0,T1=t0+e*4,t1-e*4
        L.surf(lambda u,v:q(T1+(T0-T1)*u,w*v,F-p),la,w,mat,nu=3,uv0=(r.random()*3,r.random()*3),**k)
        L.surf(lambda u,v:q(T0+(T1-T0)*u,w,F-p*v),la,p,mat,nu=3,**k); L.surf(lambda u,v:q(T0+(T1-T0)*u,0,F-p+p*v),la,p,mat,nu=3,**k)
        L.surf(lambda u,v:q(T0,w*v,F-p+p*u),p,w,mat,**k); L.surf(lambda u,v:q(T1,w*v,F-p*u),p,w,mat,**k)
    for i in range(n):
        c=cle and i==n//2; a=r.uniform(.86,1.10); bloc(i/n,(i+1)/n,w*(1.45 if c else 1.0 if i%2 else .84),p*(1.45 if c else 1.0 if i%2 else .82),tuple(q*(1.12 if c else a) for q in t))
    y=0; i=0; N_=max(3,round(ys/.40)); H_=ys/N_
    while i<N_:
        for s in (-1,1):
            w_=w*(1.0 if (i+(s>0))%2 else .80); p_=p*(1.0 if (i+(s>0))%2 else .84); a=r.uniform(.86,1.10); x0=xc+s*l/2; L.boite(min(x0,x0+s*w_),max(x0,x0+s*w_),y+.003,y+H_-.003,F-p_,F,mat,'aAcBb',teinte=tuple(q*a for q in t),dens=.9,uv0=None) if False else L.boite(min(x0,x0+s*w_),max(x0,x0+s*w_),y+.003,y+H_-.003,F-p_,F,mat,'aAcBb',teinte=tuple(q*a for q in t),dens=.9)
        y+=H_; i+=1
    L.boite(xc-l/2-.42,xc+l/2+.42,0,.07,F-.34,F+.02,mat,'aAcB',teinte=tuple(q*.95 for q in t),dens=.8)
def interieur(L,xc,F,l,ht,mur,sol,d=2.4,m=.5,y0=0,tm=None,ts=None):
    """Une vraie petite pièce derrière la porte : rien ne passe à travers"""
    a,b=xc-l/2-m,xc+l/2+m; z0,z1=F+.69,F+.69+d; h=ht+.55
    L.plan((b,y0,z1),(a-b,0,0),(0,h,0),mur,teinte=tm); L.plan((a,y0,z1),(0,0,z0-z1),(0,h,0),mur,teinte=tm); L.plan((b,y0,z0),(0,0,z1-z0),(0,h,0),mur,teinte=tm); L.plafond(a,b,z0,z1,'planches',y0+h,teinte=(.7,.55,.42)); L.sol(a,b,F-.02,z1,sol,y=y0+.002,teinte=ts)
def croissant(L,xc,yc,z,R,groupes=('',''),mat='dorure',t=(1.15,1.0,.72),n=10,vers=-1,ep=.02):
    """Croissant couché, cornes en l'air ; coupé en deux moitiés : (x plus petit, x plus grand)"""
    d,q=.40*R,.80*R; yi=(R*R-q*q+d*d)/(2*d); xi=math.sqrt(max(0,R*R-yi*yi)); fo=math.atan2(xi,-yi); fi=math.atan2(xi,-(yi-d))
    A=lambda k:(xc+R*math.sin(k*fo),yc-R*math.cos(k*fo)); I=lambda k:(xc+q*math.sin(k*fi),yc+d-q*math.cos(k*fi))
    for s,g in zip((-1,1),groupes):
        a,b=(-1,0) if s<0 else (0,1)
        def P(u,v,a=a,b=b): k=(b+(a-b)*u) if vers<0 else (a+(b-a)*u); o,i=A(k),I(k); return (o[0]+(i[0]-o[0])*v,o[1]+(i[1]-o[1])*v,z)
        L.surf(P,R*2,R*.6,mat,nu=n,teinte=t,groupe=g)
        def B_(u,v,a=a,b=b): k=(a+(b-a)*u) if vers<0 else (b+(a-b)*u); o=A(k); return (o[0],o[1],z-vers*ep*(v if vers<0 else v)) if vers<0 else (o[0],o[1],z-ep*v)
        L.surf(B_,R*2,ep,mat,nu=n,teinte=t,groupe=g)
def vantail(L,x0,x1,y0,y1,z,g,bois=(1,.8,.62),fer='métal rouillé',tf=(.55,.52,.5),ep=.07,bandes=(.35,1.25,2.05),clous=True,fenetre=None,mat='bois médiéval',anneau=None,cote='c'):
    """Un battant de planches verticales, bandes de métal cloutées, et parfois un guichet à barreaux. Vu depuis -z"""
    k=dict(groupe=g); n=max(3,round((x1-x0)/.17)); la=(x1-x0)/n; r=random.Random(int(x0*100)); fx=fenetre
    for i in range(n):
        a,b=x0+i*la+.004,x0+(i+1)*la-.004; tt=tuple(q*r.uniform(.84,1.12) for q in bois); de=r.uniform(0,.008); S=[(y0,y1)]
        if fx and b>fx[0]+.001 and a<fx[1]-.001: S=[(y0,fx[2]),(fx[3],y1)]
        for u,v in S: L.boite(a,b,u,v,z+de,z+ep,mat,'aAcbB',teinte=tt,dens=1.1,**k)
    L.plan((x1,y0,z+.014),(x0-x1,0,0),(0,(fx[2] if fx else y1)-y0,0),mat,teinte=tuple(q*.25 for q in bois),**k)
    if fx:
        L.plan((x1,fx[3],z+.014),(x0-x1,0,0),(0,y1-fx[3],0),mat,teinte=tuple(q*.25 for q in bois),**k); w=.035
        for a,b,c,d in ((fx[0]-w,fx[1]+w,fx[2]-w,fx[2]),(fx[0]-w,fx[1]+w,fx[3],fx[3]+w),(fx[0]-w,fx[0],fx[2],fx[3]),(fx[1],fx[1]+w,fx[2],fx[3])): L.boite(a,b,c,d,z-.02,z+ep,fer,'aAbBc',teinte=tf,**k)
        for i in range(1,4): x=fx[0]+(fx[1]-fx[0])*i/4; L.boite(x-.010,x+.010,fx[2],fx[3],z+.02,z+.04,fer,'aAc',teinte=tf,**k)
    for y in bandes:
        L.boite(x0+.02,x1-.02,y,y+.085,z-.016,z+.004,fer,'aAcbB',teinte=tf,**k)
        if clous:
            for i in range(n): x=x0+(i+.5)*la; L.boite(x-.014,x+.014,y+.028,y+.056,z-.030,z-.016,fer,'aAcbB',teinte=tuple(q*1.5 for q in tf),**k)
    if anneau:
        ax,ay=anneau; m=10
        L.boite(ax-.035,ax+.035,ay+.03,ay+.12,z-.03,z,fer,'aAcbB',teinte=tf,**k)
        L.surf(lambda u,v:(ax+(.075-.018*v)*math.sin(2*PI*(1-u)),ay+(.075-.018*v)*math.cos(2*PI*(1-u)),z-.035),.45,.02,fer,nu=16,teinte=tuple(q*1.6 for q in tf),**k)

def bibliotheque(L,Y,z0,NOY,OR_,ph):
    """La porte cachée de la chambre, vue du palier : une vraie bibliothèque sculptée, en deux moitiés qui s'écartent (groupes « front g » et « front d »), face à +z"""
    r=random.Random(808); dd=.27; H=2.44; YS=[.30,.70,1.08,1.46,1.84]; hh=.35; NO2=tuple(q*.62 for q in NOY); L.modele('chat statue',ph+'statue de chat.glb',h=.27)
    for s_,g in ((-1,'front g'),(1,'front d')):
        k=dict(groupe=g); x0,x1=(-.996,-.004) if s_<0 else (.004,.996); B_=lambda a,b,c,d,e,f,m='vieux bois',faces='aACbB',t=NOY:L.boite(a,b,Y+c,Y+d,z0+e,z0+f,m,faces,teinte=t,**k)
        L.plan((x0,Y,z0+.015),(x1-x0,0,0),(0,H,0),'vieux bois',teinte=NO2,**k)
        for a,b in ((x0,x0+.06),(x1-.06,x1)):
            B_(a,b,0,H,.0,dd); B_(a+.018,b-.018,.36,2.10,dd,dd+.006,'dorure','aACbB',OR_)
        B_(x0,x1,0,.27,.0,dd+.025); B_(x0+.09,x1-.09,.05,.21,dd+.025,dd+.031,'dorure','C',OR_); B_(x0+.10,x1-.10,.06,.20,dd+.031,dd+.033,'vieux bois','C',NO2); B_(x0,x1,.27,.30,.0,dd+.04)
        for j,y in enumerate(YS):
            if j: B_(x0+.06,x1-.06,y-.028,y,.0,dd-.005); B_(x0+.06,x1-.06,y-.019,y-.011,dd-.005,dd-.001,'dorure','C',OR_)
            a=x0+.07; niche=(j==3 and s_>0) or (j==1 and s_<0)
            while a<x1-.10:
                if niche and abs(a-(x0+x1)/2)<.16: a=(x0+x1)/2+.17; continue
                n=r.randint(2,7); lim=min(x1-.065-a,((x0+x1)/2-.16-a) if niche and a<(x0+x1)/2-.16 else 9); n=max(1,min(n,int(lim/.0525))); hv=hh-.06-r.uniform(0,.07); ro,uo=r.randint(0,3),r.randint(0,7)/8; re=r.uniform(.02,.06); w=n*.0525
                f=lambda p,ro=ro,uo=uo,y=y,hv=hv,a=a:(uo+(p[0]-a)/.42,(ro+.02+.96*(p[1]-Y-y)/hv)/4); c=r.choice([(1.15,.9,.8),(1.3,.85,.7),(1.0,.95,1.1),(1.2,1.05,.76)])
                L.plan((a,Y+y,z0+dd-re),(w,0,0),(0,hv,0),'tranches',uvw=f,teinte=c,**k); B_(a,a+w,y,y+hv,.02,dd-re,'vieux bois','aAB',(1.6,1.4,1.1)); a+=w
                if r.random()<.22: a+=r.uniform(.04,.10)
        # la frise : bleu nuit, la moitié du croissant, une étoile ; puis la corniche
        B_(x0,x1,2.19,2.41,.0,dd+.01,'vieux bois'); B_(x0+.06,x1-.06,2.215,2.385,dd+.01,dd+.014,'dorure','C',OR_); L.plan((x0+.068,Y+2.223,z0+dd+.0145),(x1-x0-.136,0,0),(0,.154,0),'velours',teinte=(.10,.16,.62),**k)
        for (a,e) in ((2.41,.03),(2.43,.055)): B_(x0,x1,a,a+.02 if a<2.42 else H+.02,.0,dd+e)
        for q in (.35,.66): etoile(L,x0+(x1-x0)*(q if s_>0 else 1-q),Y+2.30,z0+dd+.018,.045,g,OR_)
    croissant(L,0,Y+2.285,z0+dd+.022,.062,('front g','front d'),t=OR_,vers=1,ep=.006)
    L.poser('chat statue',.50,Y+YS[3],z0+.15,0,groupe='front d'); L.poser('chat statue',-.50,Y+YS[1],z0+.15,20,.9,groupe='front g')
    # l'encadrement : deux colonnes à chapiteaux dorés, un linteau de pierre et son croissant
    P=(.74,.68,.62)
    for s_ in (-1,1):
        x=s_*1.115; L.boite(x-.11,x+.11,Y,Y+.16,z0,z0+.40,'marbre','aACB',teinte=P); L.colonne(x,z0+.24,.062,Y+.16,Y+2.30,'marbre',seg=16,teinte=P); [L.tour([(.070,Y+y),(.085,Y+y+.012),(.085,Y+y+.03),(.070,Y+y+.042)],x,z0+.24,'dorure',seg=16,teinte=OR_) for y in (.50,1.94)]; L.plan((x-.11,Y,z0+.012),(.22,0,0),(0,2.30,0),'marbre',teinte=tuple(q*.7 for q in P))
    L.boite(-1.24,1.24,Y+2.46,Y+2.72,z0,z0+.42,'marbre','bC',teinte=P); L.boite(-1.24,1.24,Y+2.30,Y+2.46,z0,z0+.36,'marbre','bCaA',teinte=P) if False else [L.boite(min(s_*1.0,s_*1.24),max(s_*1.0,s_*1.24),Y+2.30,Y+2.46,z0,z0+.40,'marbre','aACb',teinte=P) for s_ in (-1,1)]
    L.boite(-1.24,1.24,Y+2.475,Y+2.49,z0+.42,z0+.428,'dorure','CbB',teinte=OR_); croissant(L,0,Y+2.585,z0+.426,.075,('',''),t=OR_,vers=1,ep=.006)
    for s_ in (-1,1): etoile(L,s_*.22,Y+2.59,z0+.426,.045,'',OR_); etoile(L,s_*.40,Y+2.59,z0+.426,.032,'',OR_)
    L.points['gonds front']=[[-1.0,0,z0],[1.0,0,z0]]
def etoile(L,x,y,z,R,g,t,vers=1):
    pt=[(x+(R if i%2==0 else R*.42)*math.sin(i*PI/5),y+(R if i%2==0 else R*.42)*math.cos(i*PI/5)) for i in range(10)]
    for i in range(0,10,2):
        a,b,c=pt[i-1],pt[i],pt[(i+1)%10]; o=(x,y); Q=(o,a,b,c) if vers<0 else (o,c,b,a)
        L.surf(lambda u,v,Q=Q:tuple((Q[0][j]*(1-u)+Q[1][j]*u)*(1-v)+(Q[3][j]*(1-u)+Q[2][j]*u)*v for j in (0,1))+(z,),R,R,'dorure',teinte=t,groupe=g)
