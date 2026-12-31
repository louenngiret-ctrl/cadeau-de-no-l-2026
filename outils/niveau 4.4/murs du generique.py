# murs.py : les murs du générique. Chaque tombe devient une fresque sombre (pigments de terre, encre, plâtre fendu), et celui qui repose là
# est peint en géant derrière elle. Rien n'est repris d'un autre dessin : tombes = rendus 3D du niveau, figures = les héros peints et les marionnettes.
import numpy as np,cv2,sys
from PIL import Image
W,H=1760,990; TB='/home/claude/depot/assets/Le monde des souvenirs/'; HZ='/home/claude/n45/heros/sortie/'
yy,xx=np.mgrid[0:H,0:W].astype('f4'); lire=lambda f:cv2.resize(np.array(Image.open(f).convert('RGB')).astype('f4')/255,(W,H),interpolation=cv2.INTER_AREA)
def bruit(s,g,oc=4,w=W,h=H):
    r=np.random.default_rng(g); a=np.zeros((h,w),'f4'); k=1
    for i in range(oc): n=r.random((max(2,int(h/s)+2),max(2,int(w/s)+2))).astype('f4'); a+=k*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); k*=.55; s=max(2,s/2)
    return (a-a.min())/(a.max()-a.min())
def pas(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def kuwahara(im,r):
    """aplats de pinceau : moyenne gaussienne du secteur le plus calme parmi huit"""
    s=r*.42; m=cv2.GaussianBlur(im,(0,0),s); L=im@np.float32([.3,.59,.11]); v=cv2.GaussianBlur(L*L,(0,0),s)-cv2.GaussianBlur(L,(0,0),s)**2; num=0; den=0
    for i in range(8):
        a=i*np.pi/4; M=np.float32([[1,0,np.cos(a)*r*.62],[0,1,np.sin(a)*r*.62]]); w=(im.shape[1],im.shape[0]); A=cv2.warpAffine(m,M,w,borderMode=cv2.BORDER_REFLECT); B=cv2.warpAffine(v,M,w,borderMode=cv2.BORDER_REFLECT); q=1/(np.maximum(B,0)+2e-4)**4; num=num+A*q[...,None]; den=den+q
    return num/den[...,None]
def encre(L,s=1.3,k=1.6,p=22,e=.012):
    a=cv2.GaussianBlur(L,(0,0),s); b=cv2.GaussianBlur(L,(0,0),s*k); D=(1+p)*a-p*b; return np.where(D>=.62,1,1+np.tanh(9*(D-.62))).clip(0,1)
def tordre(im,g,a=3.2): dx=(bruit(60,g,3)-.5)*2*a; dy=(bruit(60,g+1,3)-.5)*2*a; return cv2.remap(im,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
PAL=np.float32([[13,10,11],[38,26,22],[78,51,35],[128,88,53],[181,140,86],[222,194,146]])/255
def terre(L): t=np.clip(L,0,1)*(len(PAL)-1); i=np.floor(t).astype(int).clip(0,len(PAL)-2); f=pas(.25,.75,t-i)[...,None]; return PAL[i]*(1-f)+PAL[i+1]*f
def fissures(g):
    r=np.random.default_rng(g); m=np.zeros((H,W),'f4')
    for _ in range(9):
        x,y=r.uniform(0,W),r.uniform(0,H); a=r.uniform(0,6.28); pts=[]
        for _ in range(r.integers(18,60)): pts.append((x,y)); a+=r.normal(0,.42); q=r.uniform(8,26); x+=np.cos(a)*q; y+=np.sin(a)*q
        for i in range(len(pts)-1): cv2.line(m,tuple(map(int,pts[i])),tuple(map(int,pts[i+1])),1,int(max(1,2.6*(1-i/len(pts)))),cv2.LINE_AA)
    return cv2.GaussianBlur(m,(0,0),.7)
def mur(rgb,g,rouge=0,clair=1.0):
    """image -> fresque : aplats, encre, couleurs de terre, un reste de pigment d'origine"""
    im=cv2.medianBlur((rgb*255).astype('u1'),13).astype('f4')/255; im=tordre(im,g,4.5); im=kuwahara(kuwahara(kuwahara(im,9),7),5); L=im@np.float32([.3,.59,.11]); lo,hi=np.percentile(L,[2,98]); L=((L-lo)/(hi-lo)).clip(0,1); L=.55*L+.45*cv2.createCLAHE(3,(6,6)).apply((L*255).astype('u1')).astype('f4')/255
    n=bruit(260,g+5,5); L2=np.clip(L*clair*(.72+.42*n)-.10,0,1); c=terre(L2); s=im-im.mean(-1,keepdims=True); c=c+s*np.float32([.55,.36,.30])*.62
    li=encre(L,1.5)*encre(L,3.2,1.6,16); c*= (.14+.86*li)[...,None]; return c.clip(0,1),L2
def figure(rgb,al,g,ton,cote=1):
    """un personnage détouré -> géant peint ; ton = pigment dominant"""
    h,w=al.shape; im=kuwahara(rgb,5); L=im@np.float32([.3,.59,.11]); q=al>.4; lo,hi=np.percentile(L[q],[3,97]); L=((L-lo)/(hi-lo)).clip(0,1); n=bruit(120,g,4,w,h); c=terre(np.clip(.10+.80*L*(.7+.5*n),0,1)); t=np.float32(ton); c=c*(1-.55)+(t*(.25+1.05*L[...,None]))*.55
    li=encre(L,1.2)*encre(L,2.6,1.6,14); c*=(.12+.88*li)[...,None]; b=cv2.GaussianBlur(al,(0,0),2.2); bord=np.clip((cv2.dilate(al,np.ones((9,9)))-cv2.erode(al,np.ones((3,3)))),0,1); a=np.maximum(al,cv2.GaussianBlur(cv2.dilate(al,np.ones((7,7))),(0,0),1.2)); c=np.where(bord[...,None]>.35,c*.12+np.float32([.045,.032,.034]),c); return c.clip(0,1),a
def heros(n):
    z=np.load(HZ+n+'.npz'); P=z['P'].astype('f4')/65535; A=z['A'].astype('f4')/65535; P=cv2.resize(P,(705,1000),interpolation=cv2.INTER_AREA); A=cv2.resize(A,(705,1000),interpolation=cv2.INTER_AREA); C=P/np.maximum(A[...,None],.02); return C.clip(0,1),pas(.12,.55,A)
def pantin(n): a=np.array(Image.open(n+'.png').convert('RGBA')).astype('f4')/255; ys,xs=np.where(a[...,3]>.2); a=a[max(0,ys.min()-20):ys.max()+20,max(0,xs.min()-20):xs.max()+20]; return a[...,:3],a[...,3]
def arc(m,cx,top,w,bas): cx,top,w,bas=cx*W,top*H,w*W,bas*H; r=w/2; cv2.rectangle(m,(int(cx-r),int(top+r*.72)),(int(cx+r),int(bas)),1,-1); cv2.ellipse(m,(int(cx),int(top+r*.72)),(int(r),int(r*.72)),0,180,360,1,-1)
def poser(fond,c,a,cx,haut,ht,g,masque,fondu=(.50,.74),halo=1,oh=(0,.13)):
    """pose la figure (hauteur ht en parts d'image), auréole d'or, usure du plâtre, disparition vers l'horizon"""
    k=ht*H/c.shape[0]; w,h=int(c.shape[1]*k),int(ht*H); C=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA); A=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); x0=int(cx*W-w/2); y0=int(haut*H); F=np.zeros((H,W,3),'f4'); M=np.zeros((H,W),'f4'); X0,X1,Y0,Y1=max(0,x0),min(W,x0+w),max(0,y0),min(H,y0+h); F[Y0:Y1,X0:X1]=C[Y0-y0:Y1-y0,X0-x0:X1-x0]; M[Y0:Y1,X0:X1]=A[Y0-y0:Y1-y0,X0-x0:X1-x0]
    us=pas(.20,.46,bruit(46,g+3,4)); f=1-pas(fondu[0],fondu[1],yy/H+.05*(bruit(80,g+9,3)-.5)); M=M*(.35+.65*us)*f
    if halo:
        hx,hy=(cx+oh[0])*W,(haut+oh[1])*H; r=np.hypot(xx-hx,yy-hy); R=ht*H*.235; an=np.arctan2(yy-hy,xx-hx); u=pas(.25,.6,bruit(40,g+4,4)); d=pas(R+2,R-2,r); ray=(.5+.5*np.sign(np.sin(an*36)))*pas(R*.62,R*.66,r)*d; cer=np.exp(-((r-R*.985)/3.2)**2)+np.exp(-((r-R*.63)/2.2)**2); gr=np.exp(-(np.maximum(r-R,0)/170))*(r>R)
        fond=fond*(1-(d*.80*(.45+.55*u))[...,None]*(1-masque[...,None]))+np.float32([.74,.50,.19])*((d*(.50+.20*ray)*.80*(.45+.55*u))[...,None])*(1-masque[...,None]); fond=fond*(1-(np.clip(cer,0,1)*.85)[...,None]*(1-masque[...,None])); fond=fond+(np.float32([.40,.24,.08])*(gr*.28)[...,None])*(1-masque[...,None])
    m=(M*(1-masque))[...,None]; return fond*(1-m)+F*m
from PIL import ImageDraw,ImageFont
POL='/home/claude/n45/generique/cinzel.ttf'
def pierre(c,g,arcs,noms,m):
    """la pierre : un aplat clair, un bord d'encre, l'ombre d'un côté, et les noms creusés"""
    n=bruit(150,g+61,5); t=bruit(20,g+62,3); s=np.float32([.60,.45,.29])*(.60+.45*n+.16*(t-.5))[...,None]; dx=cv2.Sobel(cv2.GaussianBlur(m,(0,0),9),cv2.CV_32F,1,0)*9; s=s*(1+np.clip(dx,-.75,.35))[...,None]; b=np.clip(cv2.dilate(m,np.ones((9,9)))-cv2.erode(m,np.ones((3,3))),0,1); c=c*(1-m[...,None])+s*m[...,None]; c=c*(1-.93*pas(.2,.7,b*(.55+.9*bruit(30,g+63,3))))[...,None]
    T0=Image.new('L',(W,H),0); d=ImageDraw.Draw(T0)
    for (cx,top,w,bas),L in zip(arcs,noms):
        y=(top+.115)*H if len(L)<3 else (top+.10)*H; la=w*W*.80
        for i,x in enumerate(L):
            k=62 if i==0 else 33
            while k>11 and d.textlength(x,font=ImageFont.truetype(POL,k))>la: k-=1
            z=x.startswith('~'); x=x.lstrip('~'); d.text((cx*W,y),x,font=ImageFont.truetype(POL,k),fill=255,anchor='mm')
            if z:   # nom de famille illisible : la pierre a été grattée
                q=np.random.default_rng(g+i); [d.line([(cx*W+q.uniform(-70,60),y+q.uniform(-14,14)),(cx*W+q.uniform(-60,70),y+q.uniform(-14,14))],fill=int(q.choice([0,0,0,255])),width=int(q.integers(2,5))) for _ in range(26)]
            y+=k*.62+27
    L=np.array(T0).astype('f4')/255; L=tordre(L,g+64,1.4); us=.55+.45*pas(.22,.5,bruit(26,g+65,3)); L*=us; cl=np.roll(L,(2,1),(0,1)); return c*(1-.90*L)[...,None]+np.float32([.20,.15,.09])*np.clip(cl-L,0,1)[...,None]
NOMS={1:[['VIOLETTA','~HRNVLTM'],['TANYA','~IVTLNRX']],2:[['SACHA','SURPONT']],3:[['TIMÉNÉO','D’AVOUE TOUT'],['SANDRINA','D’AVOUE TOUT'],['ENZONÉOO','D’AVOUE TOUT']],4:[['OREO','LE WHITE'],['LAIT-A','LE WHITE']],5:[['ROXANE','LE VILLE','À L’OMBRE']],6:[['AXEL','BRUIT D’HIER'],[],[],[],[]],7:[['CHLOÉ','CHAMPEAUMIE']],8:[['LOUENN','J’IRAIS-OÙ-TUYRA']],9:[['ROMANUS','DÉESSE DES LIENS'],['CASSIE','D’AVOUE TOUT','REINE DE TOUT WHIPPIN']]}
def patine(c,g,nuit=1):
    n=bruit(420,g+20,6); t=bruit(34,g+21,4); plat=np.float32([.40,.30,.21]); u=pas(.70,.80,bruit(120,g+22,5))*.62; c=c*(1-u[...,None])+plat*(.55+.6*t[...,None])*u[...,None]; c*=(.62+.62*n)[...,None]; f=fissures(g); c=c*(1-.86*f)[...,None]+np.roll(f,(2,2),(0,1))[...,None]*np.float32([.20,.15,.10])*.5
    r=np.random.default_rng(g); gr=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype('f4'),(0,0),.9)*.055; c=c*(1+gr[...,None]*1.6)+gr[...,None]*.10; v=np.hypot((xx-W/2)/(W*.60),(yy-H*.46)/(H*.66)); c*=(1-pas(.45,1.22,v)*.93)[...,None]; bas=pas(.66,1.0,yy/H); c*=(1-.62*bas)[...,None]; return c.clip(0,1)
def ecrire(c,nom): Image.fromarray((c.clip(0,1)**.94*255+.5).astype('u1')).save(TB+'fresques/'+nom+'.webp',quality=80,method=6); print(nom,flush=True)
ROUGE=[.50,.13,.10]; OCRE=[.62,.42,.20]; VERT=[.20,.36,.30]; BLEU=[.22,.30,.40]; OS=[.70,.60,.44]
# tombe : [arcs des pierres], [[figure, ton, x, haut, taille, fondu, décalage de l'auréole]]
T={1:([[.345,.29,.20,.81],[.634,.36,.18,.82]],[['tanya',OS,.835,.02,1.12,(.58,.80),(0,.09)],['violetta',ROUGE,.475,-.03,1.22,(.56,.80),(.045,.115)]]),
2:([[.507,.32,.19,.75]],[]),   # Sacha Surpont : le pont et la pierre, sans personnage (30 déc.)
3:([[.20,.33,.175,.81],[.498,.25,.185,.81],[.80,.32,.175,.81]],[['sandrina',ROUGE,.325,-.32,1.42,(.58,.80),(.055,.47)]]),
4:([[.352,.41,.19,.88],[.624,.35,.205,.88]],[['laita',OS,.50,-.03,1.10,(.52,.76),(-.02,.17)]]),
5:([[.566,.23,.205,.80]],[['roxane',VERT,.36,.00,1.12,(.56,.80),(0,.16)]]),
6:([[.50,.35,.18,.74],[.06,.40,.09,.62],[.135,.45,.11,.70],[.82,.40,.09,.62],[.93,.45,.11,.66]],[['axel',OCRE,.665,-.02,1.05,(.50,.72),(.0,.17)]]),
7:([[.495,.27,.215,.80]],[['chloe',VERT,.305,-.03,1.16,(.54,.78),(0,.18)]]),
8:([[.472,.32,.225,.76]],[['louenn',BLEU,.585,-.02,1.14,(.52,.74),(-.045,.17)]]),
9:([[.312,.20,.20,.79],[.688,.195,.205,.79]],[['romanus',BLEU,.135,-.04,1.20,(.58,.80),(0,.18)],['cassie',ROUGE,.865,-.04,1.20,(.58,.80),(0,.17)]])}
if __name__=='__main__':
    import os; os.makedirs(TB+'fresques',exist_ok=True); q=[int(a) for a in sys.argv[1:]] or [0]+list(T)
    for i in q:
        g=100+i*17
        if i==0: c,_=mur(lire(TB+'tableaux/fresque.webp'),g,clair=.95); ecrire(patine(c,g),'mur 0'); continue
        c,_=mur(lire(TB+f'tombes/tombe {i}.webp'),g); m=np.zeros((H,W),'f4'); [arc(m,*a) for a in T[i][0]]; m=cv2.GaussianBlur(tordre(m,g),(0,0),1.5)
        ciel=1-pas(.40,.60,yy/H); c=c*(1-.30*ciel*(1-m))[...,None]
        for j,(n,ton,cx,ht,ta,fo,oh) in enumerate(T[i][1]):
            rgb,al=heros(n) if os.path.exists(HZ+n+'.npz') else pantin(n); f,a=figure(rgb,al,g+j*7,ton); c=poser(c,f,a,cx,ht,ta,g+j*31,m,fo,1,oh)
        c=pierre(c,g,T[i][0],NOMS[i],m); ecrire(patine(c,g)*1.12,f'mur {i}')
    L=[f'mur {i}' for i in range(10)]; P=Image.new('RGB',(4*640,3*360))
    for k,n in enumerate(L):
        if os.path.exists(TB+'fresques/'+n+'.webp'): im=Image.open(TB+'fresques/'+n+'.webp').resize((640,360)); P.paste(im,((k%4)*640,(k//4)*360))
    P.save('/tmp/murs.jpg',quality=88)
