# peindre.py : transforme chaque esquisse en fantôme peint. Coups de pinceau à poils, du plus large au plus fin, couleurs de Pearl, contours perdus.
import numpy as np, cv2, sys, time
from numba import njit
import guide as G
W,H=G.W,G.H
PAL=np.float32([[.030,.150,.125],[.070,.330,.255],[.190,.585,.420],[.430,.840,.640],[.740,.970,.840],[.955,1.0,.965]]); PX=np.float32([0,.18,.40,.62,.82,1.0])
def couleur(v): return np.stack([np.interp(v,PX,PAL[:,i]) for i in range(3)],-1).astype('f4')
def bruit(h,w,e,g,oct=4):
    r=np.random.default_rng(g); s=np.zeros((h,w),'f4'); a=1; t=0
    for o in range(oct): n=r.random((int(h/e)+3,int(w/e)+3)).astype('f4'); s+=a*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); t+=a; a*=.5; e=max(2,e/2)
    return s/t
@njit(fastmath=True,cache=True)
def coup(C,A,Z,x,y,R,L,fx,fy,col,op,poils,seche,courbe):
    H,W=A.shape; n=max(2,int(L/ (R*.12))); px,py=x,y; ox,oy=0.,1.; nb=len(poils)
    for i in range(n):
        ix,iy=int(px),int(py)
        if ix<1 or iy<1 or ix>=W-1 or iy>=H-1: return
        dx,dy=fx[iy,ix],fy[iy,ix]; d=(dx*dx+dy*dy)**.5+1e-6; dx/=d; dy/=d
        if dx*ox+dy*oy<0: dx=-dx; dy=-dy
        if i: dx=dx*.35+ox*.65; dy=dy*.35+oy*.65
        dx+=courbe*-dy; dy+=courbe*dx; d=(dx*dx+dy*dy)**.5+1e-6; dx/=d; dy/=d; ox,oy=dx,dy
        u=i/(n-1); r=R*min(1.,.45+u*5.)*(1. if u<.7 else 1.-(u-.7)*1.5); charge=op*(1.-seche*u)*min(1.,u*8+.3)
        x0,x1,y0,y1=int(px-r-1),int(px+r+2),int(py-r-1),int(py+r+2)
        for yy in range(max(0,y0),min(H,y1)):
            for xx in range(max(0,x0),min(W,x1)):
                a,b=xx-px,yy-py; lo=a*dx+b*dy; tr=-a*dy+b*dx
                if abs(lo)>R*.16+.7 or abs(tr)>r: continue
                q=(tr/r*.5+.5)*(nb-1); k=int(q); f=q-k; p=poils[k]*(1-f)+poils[min(k+1,nb-1)]*f; e=1.-abs(tr)/r; e=min(1.,e*3.)
                m=charge*e*max(0.,min(1.,(p-.18-seche*u*.55)*3.2))
                if m<=0: continue
                m=min(m,.95)*.62; na=A[yy,xx]+m*(1-A[yy,xx])
                for c in range(3): C[yy,xx,c]=C[yy,xx,c]*(1-m)+col[c]*m*(1.+.16*(p-.5))
                Z[yy,xx]=Z[yy,xx]*(1-m)+(p*1.0+.35*e)*m*min(1.,R/14.+.35)
                A[yy,xx]=na
        px+=dx*R*.12; py+=dy*R*.12
def champ(v,a,fx,fy,s=9):
    g=cv2.GaussianBlur(v,(0,0),4.); gx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=5); gy=cv2.Sobel(g,cv2.CV_32F,0,1,ksize=5); xx,yy,xy=[cv2.GaussianBlur(q,(0,0),s) for q in (gx*gx,gy*gy,gx*gy)]
    th=.5*np.arctan2(2*xy,xx-yy)+np.pi/2; f=np.sqrt((xx-yy)**2+4*xy*xy); k=np.clip(f/ (np.percentile(f[a>.5],70)+1e-9),0,1); d=np.hypot(fx,fy)+1e-6; bx,by=fx/d,fy/d; tx,ty=np.cos(th),np.sin(th); s2=np.sign(tx*bx+ty*by); s2[s2==0]=1; X=bx*(1-k)+tx*s2*k; Y=by*(1-k)+ty*s2*k; return X.astype('f4'),Y.astype('f4')
def peindre(nom,g=1,vent=1.):
    r=np.random.default_rng(g); t=G.TOUS[nom](); v,a,fx,fy=t.v,np.clip(t.a,0,1),t.fx,t.fy
    yy,xx=np.mgrid[0:H,0:W].astype('f4'); q=np.clip((yy-620)/(H-620),0,1); dep=vent*(95*q**2.1+26*np.sin(q*7+g)*q); mx=(xx-W/2)/.86+W/2-dep; R=lambda z:cv2.remap(z.astype('f4'),mx,yy,cv2.INTER_LINEAR); v,a,fx,fy=R(v),R(a),R(fx),R(fy); fx=fx+np.gradient(dep,axis=0)
    # valeurs : rien de noir, visages adoucis, une lumière qui vient d'en haut
    v=.17+.70*np.clip(v,0,1)**1.12; v=v*(1.10-.34*np.clip((yy-200)/(H-200),0,1)); vf0=v; L0=cv2.GaussianBlur(np.where(a>.5,v,0),(0,0),60)/np.maximum(cv2.GaussianBlur((a>.5).astype('f4'),(0,0),60),.05); v=L0+(v-L0)*.86; cote=np.clip((xx-W/2)/(330),-1,1); v=v*(1-.30*cote*vent)*(.92+.16*bruit(H,W,220,g+30)/.5*.5); hf=(vf0-L0)*0; v=cv2.GaussianBlur(v,(0,0),6.5)
    n1=bruit(H,W,150,g+3); X,Y=champ(v,a,fx,fy); an=(n1-.5)*.9; X,Y=X*np.cos(an)-Y*np.sin(an),X*np.sin(an)+Y*np.cos(an)
    C=np.zeros((H,W,3),'f4'); A=np.zeros((H,W),'f4'); Z=np.zeros((H,W),'f4'); am=cv2.GaussianBlur(a,(0,0),3)
    def poils(n): p=r.random(n).astype('f4'); return np.clip(cv2.GaussianBlur(p[None],(0,0),.8)[0]*1.5-.12,0,1)
    def couche(R,pas,L,op,seche,seuil,seuila,dim=1.,jit=.05,teinte=.10):
        pts=[(x+r.uniform(-pas,pas)*.6,y+r.uniform(-pas,pas)*.6) for y in np.arange(10,H-10,pas) for x in np.arange(10,W-10,pas)]; r.shuffle(pts); nb=0; vs=cv2.GaussianBlur(v,(0,0),max(1,R*.30))
        for x,y in pts:
            ix,iy=int(np.clip(x,0,W-1)),int(np.clip(y,0,H-1))
            if am[iy,ix]<seuila: continue
            if seuil>0 and A[iy,ix]>.6 and abs(float(C[iy,ix].sum()/3)-float(couleur(np.array(vs[iy,ix])).sum()/3))<seuil*r.uniform(.6,1.4): continue
            w=float(np.clip(vs[iy,ix]*dim+r.normal(0,jit),0,1)); c=couleur(np.array(w)); z=r.random()
            if z<teinte: c=c*np.float32([.68,.97,1.14])                 # touches bleu canard
            elif z<teinte*1.7: c=c*np.float32([1.22,1.04,.80])          # touches vert tilleul
            coup(C,A,Z,x,y,R*r.uniform(.7,1.25),L*R*r.uniform(.6,1.3),X,Y,np.clip(c,0,1).astype('f4'),op*float(.55+.45*am[iy,ix]),poils(max(6,int(R*1.4))),seche,float(r.normal(0,.012))); nb+=1
        return nb
    couche(52,34,3.4,.70,.8,0,.66,.66,.10,.16); couche(38,25,4.2,.85,.78,0,.58,.88,.10,.16); couche(25,17,4.8,.9,.72,.05,.55,1.0,.08,.13); couche(14,11,6.5,.95,.65,.06,.55,1.06,.07,.10)
    amh=am; am=am*G.lisse(820,560,yy); couche(7.5,8,7,.9,.6,.075,.6,1.10,.07,.10); am=amh
    # accents de lumière sur les crêtes
    cr=np.clip(v-cv2.GaussianBlur(v,(0,0),16),0,1); P=np.argwhere((cr>np.percentile(cr[a>.6],90))&(am>.7)); r.shuffle(P)
    for y,x in P[:70]: coup(C,A,Z,float(x),float(y),float(r.uniform(4,11)),float(r.uniform(40,130)),X,Y,couleur(np.array(r.uniform(.72,.92))),.6,poils(8),.7,0.)
    # le bas se défait : longs coups secs qui partent avec le souffle
    fx2=(fx*.6+.55*vent+(bruit(H,W,120,g+9)-.5)*1.4).astype('f4'); fy2=np.full((H,W),.55,'f4')
    for i in range(150):
        y=r.uniform(1010,H-60); L_=np.where(am[int(y)]>.4)[0]
        if len(L_)==0: continue
        x=float(r.choice(L_)); coup(C,A,Z,x,float(y),float(r.uniform(12,46)),float(r.uniform(160,460)),fx2,fy2,couleur(np.array(np.clip(v[int(y),int(x)]*r.uniform(.8,1.35),0,1))),float(r.uniform(.18,.46)),poils(18),.95,float(r.normal(0,.01)))
    fx3=np.full((H,W),1.,'f4')*vent+(bruit(H,W,260,g+21)-.5)*.6; fy3=(bruit(H,W,200,g+22)-.62)*1.5; bord=np.argwhere((am>.25)&(am<.8)&(yy<640)); 
    for i in range(46):
        y,x=bord[r.integers(len(bord))]
        if (x-W/2)*vent<20: continue
        coup(C,A,Z,float(x),float(y),float(r.uniform(5,20)),float(r.uniform(120,300)),fx3.astype('f4'),fy3.astype('f4'),couleur(np.array(r.uniform(.42,.78))),float(r.uniform(.12,.38)),poils(14),1.,0.)
    am=np.maximum(am,G.lisse(.05,.5,A)*.55)
    A=np.clip(A,0,1); C=np.clip(C/np.maximum(A,1e-3)[...,None],0,1)*(A[...,None]>.003)
    # contours perdus, dissolution vers le bas, flou d'ensemble
    n=bruit(H,W,130,g+5)
    # effacement strié dans le sens des coups : bruit étiré vertical, comme un pinceau qui manque de peinture
    st=cv2.resize(r.random((7,W//26)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC); st2=cv2.resize(r.random((11,W//7)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC); st=cv2.remap(cv2.GaussianBlur(st*.72+st2*.28,(0,0),3),mx+(n-.5)*90-.28*vent*np.clip(yy-900,0,999),yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    fin=np.clip((yy-(H-640))/600,0,1); n3=bruit(H,W,110,g+15); A=A*G.lisse(.04,.62,am+ (n3-.42)*1.3); A=A*G.lisse(-.22,.34,st*.75+n*.5-fin**1.25*1.30+.10)*(.70+.30*G.lisse(0,1,am))
    zz=cv2.GaussianBlur(Z,(0,0),1.0); rel=(np.roll(zz,1,0)-np.roll(zz,-1,0))*.75+(np.roll(zz,1,1)-np.roll(zz,-1,1))*.55; C=np.clip(C*(1+np.clip(rel*2.6,-.45,.55))[...,None],0,1.15)
    P=C*A[...,None]; f=lambda s:(cv2.GaussianBlur(P,(0,0),s),cv2.GaussianBlur(A,(0,0),s)); (p1,a1),(p2,a2),(p3,a3)=f(1.6),f(9),f(34)
    vis=np.exp(-(((yy-320)/150)**2+((xx-(560))/170)**2))[...,None]; k2=.50+.35*vis; PF=p1*(1-k2)+p2*k2; AF=a1*(1-k2[...,0])+a2*k2[...,0]; PF=PF+p3*.26*(1-AF[...,None]); AF=AF+a3*.26*(1-AF)
    # grain de toile
    to=bruit(H,W,3,g+8,2); PF*=(.93+.14*to)[...,None]; return PF,np.clip(AF,0,1)
if __name__=='__main__':
    noms=sys.argv[1:] or list(G.TOUS); L=[]
    for i,n in enumerate(noms):
        t0=time.time(); P,A=peindre(n,11+i*7,1. if i%2 else -.7); np.savez_compressed(f'sortie/{n}.npz',P=(P*65535).clip(0,65535).astype('u2'),A=(A*65535).astype('u2')); fond=np.float32([.055,.060,.16])*np.ones((H,W,1),'f4'); I=P+fond*(1-A[...,None]); L.append(cv2.resize(I,(W*560//H,560),interpolation=cv2.INTER_AREA)); print(n,round(time.time()-t0,1),flush=True)
    cv2.imwrite('/tmp/heros.jpg',(np.hstack(L)[...,::-1]*255).clip(0,255).astype('u1'),[1,92])
