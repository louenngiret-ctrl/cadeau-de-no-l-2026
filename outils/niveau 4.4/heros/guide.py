# guide.py : prépare, pour chaque héros, une esquisse de valeurs (tête et buste d'après les portraits du roman, bas du corps et objets dessinés ici)
import numpy as np, cv2
D='/home/claude/n45/heros/'; W,H=1100,1560
def lisse(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def portrait(f,ech,ox,oy,ferme=9,seuil=235,trous=()):
    g=cv2.imread(D+f); g=cv2.cvtColor(g,cv2.COLOR_BGR2GRAY); h,w=g.shape; g=cv2.copyMakeBorder(g,20,0,20,20,cv2.BORDER_CONSTANT,value=255)
    n=(g<seuil).astype('u1'); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(ferme,ferme)); n=cv2.morphologyEx(n,cv2.MORPH_CLOSE,k); n[-1]=1; n[-1,:14]=0; n[-1,-14:]=0; bas=n.shape[0]
    f2=(1-n).copy(); m=np.zeros((f2.shape[0]+2,f2.shape[1]+2),'u1'); fond=f2.copy(); cv2.floodFill(fond,m,(1,1),2); 
    if fond[1,-2]==1: cv2.floodFill(fond,m,(f2.shape[1]-2,1),2)
    a=(fond!=2).astype('u1'); nb,L,st,_=cv2.connectedComponentsWithStats(a); 
    ga=np.zeros_like(a)
    for i in range(1,nb):
        if st[i,4]>260: ga[L==i]=1
    ga=cv2.morphologyEx(ga,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_RECT,(1,5)))
    ga=cv2.erode(ga,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)),borderValue=1); inv=(1-ga).astype('u1'); gg=cv2.GaussianBlur(np.where(ga>0,g,0).astype('f4'),(0,0),5)/np.maximum(cv2.GaussianBlur(ga.astype('f4'),(0,0),5),.02); rim=cv2.GaussianBlur((cv2.dilate(ga,np.ones((9,9)))-cv2.erode(ga,np.ones((13,13)),borderValue=1)).astype('f4'),(0,0),2); g=np.clip(g*(1-rim*.75)+np.minimum(gg,175)*rim*.75,0,255).astype('u1'); s_bas=np.arange(ga.shape[0])[:,None]; ga=ga*np.clip((ga.shape[0]-4-s_bas)/42,0,1)
    M=np.float32([[ech,0,ox-20*ech],[0,ech,oy-20*ech]]); G=cv2.warpAffine(g,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=255).astype('f4')/255; A=cv2.warpAffine(ga.astype('f4'),M,(W,H),flags=cv2.INTER_LINEAR); return G,A
class Toile:
    def __init__(s): s.v=np.zeros((H,W),'f4'); s.a=np.zeros((H,W),'f4'); s.fx=np.zeros((H,W),'f4'); s.fy=np.ones((H,W),'f4')
    def poser(s,v,a,fx=None,fy=None,sous=False):
        if sous: k=a*(1-s.a)
        else: k=a
        s.v=s.v*(1-k)+v*k; s.a=np.maximum(s.a,a)
        if fx is not None: s.fx=s.fx*(1-k)+fx*k; s.fy=s.fy*(1-k)+fy*k
    def drape(s,Y,XL,XR,base=.55,amp=.28,plis=7,ph=0,sous=True,bord=.12,grad=0,serre=1.0):
        """Tissu tombant : bords gauche et droit donnés à quelques hauteurs ; les plis suivent la chute"""
        y=np.arange(H,dtype='f4'); xl=np.interp(y,Y,XL); xr=np.interp(y,Y,XR); X=np.arange(W,dtype='f4')[None]; L=(xr-xl)[:,None]; u=(X-xl[:,None])/np.maximum(L,1); inn=(y>=Y[0])&(y<=Y[-1])
        a=lisse(-.01,.02,u)*lisse(1.01,.98,u)*inn[:,None]; t=((y-Y[0])/(Y[-1]-Y[0]))[:,None]
        w=u+.02*np.sin(t*5+u*9+ph); p=np.sin(6.283*(plis*w+ph))*.6+np.sin(6.283*(plis*1.73*w+ph*2.3+.2*t))*.4; v=base+amp*p*(.35+.65*t)+grad*(t-.5)-bord*(np.abs(u-.5)*2)**3
        dxl=np.gradient(xl)[:,None]; dxr=np.gradient(xr)[:,None]; fx=dxl*(1-u)+dxr*u; s.poser(np.clip(v,0,1),a,fx,np.ones_like(fx),sous)
    def poly(s,P,v,flou=1.5,sous=False,dir=None):
        m=np.zeros((H,W),'u1'); cv2.fillPoly(m,[np.int32(np.array(P)*16)],255,cv2.LINE_AA,4); a=cv2.GaussianBlur(m.astype('f4')/255,(0,0),flou); f=(None,None) if dir is None else (np.full((H,W),dir[0],'f4'),np.full((H,W),dir[1],'f4')); s.poser(np.full((H,W),v,'f4') if np.isscalar(v) else v,a,*f,sous=sous)
    def ligne(s,P,e,v,sous=False,flou=1.2):
        m=np.zeros((H,W),'u1'); P=np.int32(np.array(P)*16); cv2.polylines(m,[P],False,255,int(e),cv2.LINE_AA,4); a=cv2.GaussianBlur(m.astype('f4')/255,(0,0),flou); d=(P[-1]-P[0]).astype('f4'); d/=np.hypot(*d)+1e-6; s.poser(np.full((H,W),v,'f4'),a,np.full((H,W),d[0]),np.full((H,W),d[1]),sous=sous)
    def rond(s,c,r,v,flou=1.5,sous=False,ry=None):
        Y,X=np.mgrid[0:H,0:W].astype('f4'); d=np.hypot((X-c[0])/r,(Y-c[1])/(ry or r)); a=lisse(1+flou/r,1-flou/r,d); s.poser(np.clip(v+.25*(1-d),0,1),a,-(Y-c[1])/r,(X-c[0])/r,sous)
    def buste(s,G,A,gam=1.0,clair=1.0,flou=2.2): 
        v=cv2.GaussianBlur(G,(0,0),flou); v=np.clip(v**gam*clair,0,1); A=cv2.GaussianBlur(A,(0,0),1.5); s.b=(v,A); s.poser(v,A)
cx=550
def fin(t):
    b=t.b; t.poser(b[0],b[1]); return t
def cassie():
    t=Toile(); G,A=portrait('p9-003.png',1.42,235,95); t.buste(G,A,.8)
    t.drape([570,760,980,1300,1540],[430,350,255,150,90],[680,770,880,985,1050],.60,.26,9,.1)          # la grande robe d'automne
    t.drape([640,900,1300,1540],[485,455,395,360],[620,655,730,770],.80,.14,5,.4,sous=False,bord=.3)     # le panneau clair du devant
    t.drape([600,760,980,1180],[262,225,175,130],[425,425,400,370],.86,.14,5,.2); t.drape([600,760,980,1150],[700,720,770,840],[835,880,960,1040],.84,.14,5,.8)
    t.ligne([(292,700),(300,1480)],16,.30,sous=True);return fin(t)
def romanus():
    t=Toile(); G,A=portrait('p9-004.png',1.42,240,95,ferme=13); t.buste(G,A,1.0,.95)
    t.drape([570,800,1100,1540],[410,340,250,150],[720,770,870,960],.72,.20,10,.3)
    t.drape([600,720,920,1200],[262,235,190,150],[440,420,390,330],.74,.18,5,.2); t.drape([560,700,920,1200],[720,730,770,850],[835,870,930,1010],.74,.18,5,.7)
    t.ligne([(322,650),(330,1500)],14,.45,sous=True);return fin(t)
def roxane():
    t=Toile(); G,A=portrait('p9-005.png',1.22,315,80); t.buste(G,A,.75,1.05)
    t.drape([500,760,1100,1540],[330,300,235,170],[770,800,870,930],.20,.12,8,.5)                         # la cape sombre
    t.drape([660,900,1230],[430,425,440],[545,545,535],.36,.12,3,.1,sous=False); t.drape([660,900,1230],[560,560,575],[680,690,670],.34,.12,3,.6,sous=False)   # jambes
    t.drape([1210,1330,1500],[435,428,415],[540,545,548],.16,.08,2,.3,sous=False); t.drape([1210,1330,1500],[572,570,565],[675,685,692],.16,.08,2,.8,sous=False);return fin(t)
def louenn():
    t=Toile(); G,A=portrait('p9-002.png',1.36,290,90); t.buste(G,A,.85)
    t.drape([570,760,1000,1200],[400,370,350,345],[720,735,755,760],.52,.20,11,.2)                        # la jupe de mailles
    t.drape([580,900,1220],[495,490,485],[615,620,625],.74,.10,3,.2,sous=False,bord=.3)
    t.drape([1160,1300,1500],[395,392,380],[525,522,530],.50,.18,2,.2); t.drape([1160,1300,1500],[585,590,585],[715,718,730],.48,.18,2,.7)   # jambières
    t.drape([600,760,1100,1460],[330,250,170,110],[420,390,380,370],.36,.16,5,.3); t.drape([600,760,1100,1460],[690,730,745,760],[800,860,930,990],.36,.16,5,.9)   # la cape
    # la grande épée plantée devant elle
    t.ligne([(300,640),(300,760)],22,.35); t.ligne([(215,765),(385,765)],24,.70); t.poly([(268,775),(332,775),(326,1340),(300,1470),(274,1340)],.88,dir=(0,1)); t.ligne([(300,780),(300,1400)],7,.55); t.rond((300,628),20,.75);return fin(t)
def chloe():
    t=Toile(); G,A=portrait('p10-000.png',1.46,190,110); t.buste(G,A,.8,1.05)
    t.drape([560,700,1050,1540],[330,300,240,170],[790,800,860,930],.32,.14,8,.4)
    t.drape([610,900,1250],[410,380,360],[720,740,770],.55,.20,7,.1,sous=False); t.drape([1230,1500],[430,425],[545,548],.25,.1,2,.2); t.drape([1230,1500],[585,585],[700,708],.25,.1,2,.7)
    t.ligne([(375,690),(470,1500)],22,.30,sous=True); t.rond((248,335),46,.95,8);return fin(t)
def laita():
    t=Toile(); G,A=portrait('p10-002.png',1.36,250,95); t.buste(G,A,.85,1.1)
    t.drape([520,780,1150,1500],[290,280,250,215],[850,860,890,930],.78,.16,8,.2)                         # le long manteau clair
    t.drape([560,900,1300,1500],[505,488,470,455],[640,655,680,700],.26,.10,4,.5,sous=False,bord=.05)
    t.ligne([(905,560),(960,1360)],20,.70,sous=True);return fin(t)
def axel():
    t=Toile(); G,A=portrait('p10-001.png',1.36,310,95); t.buste(G,A,.8,1.05)
    t.drape([420,700,1100,1420],[440,330,250,190],[660,800,900,960],.30,.14,8,.2)   # une demi-cape
    t.drape([630,800,930],[400,375,365],[740,760,775],.45,.20,8,.3)
    t.drape([900,1100,1260],[405,400,412],[555,552,540],.62,.14,3,.1); t.drape([900,1100,1260],[580,585,592],[735,738,722],.60,.14,3,.6)
    t.drape([1240,1360,1510],[410,405,395],[542,545,552],.28,.10,2,.2); t.drape([1240,1360,1510],[590,588,585],[722,728,738],.28,.10,2,.7)
    t.rond((372,800),118,.74,3,ry=104); t.rond((300,900),142,.70,3,ry=120); t.rond((352,838),40,.18,4)       # la caisse de la guitare
    return fin(t)
TOUS=dict(cassie=cassie,romanus=romanus,roxane=roxane,louenn=louenn,chloe=chloe,laita=laita,axel=axel)
if __name__=='__main__':
    L=[]
    for n,f in TOUS.items(): t=f(); L.append(cv2.resize(t.v*t.a+.12*(1-t.a),(330,468),interpolation=cv2.INTER_AREA)); print(n)
    cv2.imwrite('/tmp/guides.jpg',np.hstack(L)*255)
