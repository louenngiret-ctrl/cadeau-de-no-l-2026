# Kit du théâtre : portes, roue, corde, livre (à partir des images de Louenn et des photos du dépôt)
import cv2,numpy as np,os,json
from scipy import ndimage as nd
U='/mnt/user-data/uploads/'; D='/home/claude/cadeau-de-no-l-2026/assets/'; K='/home/claude/w/kit/'
F=np.float32; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def ecrire(n,im): cv2.imwrite(K+n+'.png',np.clip(im,0,255).round().astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,3])
def net(im,k=.5): b=cv2.GaussianBlur(im,(0,0),1.2); return cv2.addWeighted(im,1+k,b,-k,0)
def rgba(c,a): return np.dstack([c.astype(F),np.clip(a,0,1).astype(F)*255])
L=lambda f:cv2.imread(U+f)
rc=net(cv2.resize(L('c1ab8df5-image.jpg'),(831,1248),interpolation=cv2.INTER_LANCZOS4),.55); ro=L('8511ea25-image.jpg'); bc=L('0d46d620-image.jpg'); bo=cv2.resize(L('b011b850-image.jpg'),(831,1248),interpolation=cv2.INTER_LANCZOS4)
H=1237
for n,c,o in (('soleil',rc,ro),('lune',bc,bo)):
    ecrire(f'porte {n} fermee',c[:H]); ecrire(f'porte {n} ouverte',o[:H])
    cadre=c[:H].copy().astype(F); al=np.ones(cadre.shape[:2],F)       # le chambranle seul : le trou de la porte devient transparent
    al[47:,43:788]=0; ecrire(f'porte {n} cadre',rgba(cadre,cv2.GaussianBlur(al,(3,3),0)))
    ecrire(f'porte {n} vantail G',c[47:H,43:416]); ecrire(f'porte {n} vantail D',c[47:H,415:788])
# ---- troisième porte : faux damier retiré, vantaux séparés
p=L('32197358-image.jpg'); hsv=cv2.cvtColor(p,cv2.COLOR_BGR2HSV); fond=((hsv[...,1]<16)&(hsv[...,2]>222)).astype(np.uint8)
lab,_=nd.label(fond); bords=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}; m=np.isin(lab,list(bords)); m=nd.binary_dilation(nd.binary_closing(m,iterations=2),iterations=1)
sol=~m; lab,n=nd.label(sol); t=nd.sum(sol,lab,range(1,n+1)); sol=nd.binary_fill_holes(lab==(1+np.argmax(t)))
d=nd.distance_transform_edt(np.pad(sol,1))[1:-1,1:-1]; _,(iy,ix)=nd.distance_transform_edt(~(d>4),return_indices=True); col=p.copy(); q=d<=4; col[q]=p[iy[q],ix[q]]
alp=cv2.GaussianBlur(np.clip(d-1.2,0,1).astype(F),(0,0),.7)
C=[(118,855),(100,795),(118,705),(100,640),(133,560),(128,515),(180,475),(178,420),(252,340),(258,312),(350,235),(354,226),(395,180),(455,172),(500,125),(575,122),(632,88),(695,95),(755,86),(825,122),(900,120),(945,165),(1005,175),(1055,240),(1110,260),(1150,345),(1205,370),(1222,455),(1265,490),(1258,565),(1302,630),(1288,700),(1310,770),(1275,850)]
P=[(150+x/2,150+y/2) for x,y in C]; P=[(208,1208),(208,592)]+P+[(789,592),(789,1208)]
mk=np.zeros(p.shape[:2],np.uint8); cv2.fillPoly(mk,[np.round(np.array(P)*16).astype(np.int32)],255,cv2.LINE_AA,4); trou=cv2.GaussianBlur(mk.astype(F)/255,(0,0),.8)
ecrire('porte souvenirs fermee',rgba(col,alp)); ecrire('porte souvenirs cadre',rgba(col,alp*(1-trou))); ecrire('porte souvenirs masque',rgba(np.full_like(p,255),trou))
# les vantaux : le bois est prolongé sous l'arche (sinon l'ombre de la dentelle suit la porte)
v=p.astype(F).copy(); ecrire('porte souvenirs vantail G',rgba(v,np.ones(trou.shape))[190:1210,205:498]); ecrire('porte souvenirs vantail D',rgba(v,np.ones(trou.shape))[190:1210,498:792])
# ---- emblèmes et bois pour la roue
def detour_or(im,cx,cy,r,lo,hi,mode):
    c=im[cy-r:cy+r,cx-r:cx+r].astype(F); b,g,rr=c[...,0]+1,c[...,1]+1,c[...,2]+1
    v=(g/rr) if mode=='or' else (rr/b); a=ss(lo,hi,cv2.GaussianBlur(v,(0,0),.8)); 
    if mode=='or': a*=ss(28,60,g)
    yy,xx=np.mgrid[-r:r,-r:r]; a*=~((yy>250)&(np.abs(xx)>16))                      # poignées de la porte
    if mode=='or': a*=1-(1-ss(70,115,g))*ss(-70,-120,yy)                              # reflets du bois en haut
    else: a*=1-(1-ss(95,150,g))*ss(-125,-175,yy)
    b_=a>.35; lab,n=nd.label(b_,np.ones((3,3))); garde=np.zeros_like(b_); mil=lab[r+60 if mode=='or' else r+118,r]
    t=nd.sum(b_,lab,range(1,n+1)); lum=nd.maximum(g,lab,range(1,n+1))
    for i in range(1,n+1):
        ys_,xs_=np.where(lab==i) if (t[i-1]>25 and t[i-1]<420) else ((),())
        if t[i-1]>2500 or (mode!='or' and len(ys_) and lum[i-1]>165 and max(np.ptp(ys_),np.ptp(xs_))<26): garde|=lab==i
    a*=cv2.dilate(garde.astype(np.uint8),np.ones((3,3),np.uint8)); return c,a
r=300; yy,xx=np.mgrid[-r:r,-r:r]; R=np.hypot(xx,yy)
c,a=detour_or(rc,415,501,r,.47,.62,'or'); a=np.maximum(a,(R<104)*1.); a*=(R<292); ecrire('embleme soleil',rgba(c,a))
c2,a2=detour_or(bc,415,503,r,.62,.86,'argent'); a2=np.maximum(a2,np.clip(121-R,0,1)); a2*=(R<292); ecrire('embleme lune',rgba(c2,a2))
def bois(im,x0,x1,y0,y1,n):
    t=im[y0:y1,x0:x1]; m=cv2.GaussianBlur(t.astype(F),(0,0),30); t=t.astype(F)-m+m.mean((0,1)); t=np.hstack([t,t[:,::-1]]); t=np.vstack([t,t[::-1]]); k=int(np.ceil(n/t.shape[0])),int(np.ceil(n/t.shape[1])); return np.tile(t,k+(1,))[:n,:n]
N=560; br=bois(rc,238,370,96,212,N); bb=bois(bc,240,366,96,212,N)
Rr=282; y2,x2=np.mgrid[0:N,0:N].astype(F); dd=np.hypot(x2-N/2+.5,y2-N/2+.5); disc=np.where((x2<N/2)[...,None],br*1.05,bb*1.25)
vol=(1-.55*ss(.55,1,dd/(N/2)))[...,None]; disc=disc*vol
def poser(dst,s,cx,cy,k):
    s=cv2.resize(s,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); h,w=s.shape[:2]; x,y=int(cx-w/2),int(cy-h/2); a=s[...,3:]/255; om=cv2.GaussianBlur(a[...,0],(0,0),5)[...,None]*.55
    z=dst[y:y+h,x:x+w]; z*=1-np.roll(om,(5,3),(0,1)); z*=1-a; z+=s[...,:3]*a
poser(disc,rgba(c,a),N*.197,N/2,.325); poser(disc,rgba(c2,a2),N*.803,N/2,.325)
ecrire('roue cadran',rgba(disc,np.clip(N/2-2-dd,0,1)))
# ---- anneau fleuri
an=cv2.imread(U+'aaaa16f9-image.png'); g=an.min(2)<200; ys,xs=np.where(g); cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2; ro_=(xs.max()-xs.min())/2; yy,xx=np.mgrid[0:564,0:564]; q=np.hypot(xx-cx,yy-cy)
prof=[an[(q>k-.5)&(q<k+.5)].mean() for k in range(180,260)]; ri=180+next(i for i,v in enumerate(prof) if v<215); print('anneau',cx,cy,ro_,ri)
al=np.clip(ro_-1.5-q+.5,0,1)*np.clip(q-ri-1.5+.5,0,1); S=2; big=cv2.resize(rgba(an,np.ones((564,564))),None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4)
yy,xx=np.mgrid[0:564*S,0:564*S].astype(F); q=np.hypot(xx/S-cx,yy/S-cy); al=np.clip((ro_-1.8-q)*S+.5,0,1)*np.clip((q-ri-1.8)*S+.5,0,1); t=(q-ri)/(ro_-ri); rel=(1+.22*np.sin(np.clip(t,0,1)*np.pi)-.1)
ang=np.arctan2(yy/S-cy,xx/S-cx); lum=1+.18*np.cos(ang+2.2)*np.where(t<.5,-1,1)*(np.abs(t-.5)*2)**1.5; b=net(np.clip(big[...,:3]*rel[...,None]*lum[...,None],0,255).astype(np.uint8),.6)
c0=int(round(cx*S)),int(round(cy*S)); w=int(ro_*S)+4; pad=20; Z=cv2.copyMakeBorder(np.dstack([b,(al*255).astype(np.uint8)]),pad,pad,pad,pad,cv2.BORDER_CONSTANT); ecrire('roue anneau',Z[c0[1]+pad-w:c0[1]+pad+w,c0[0]+pad-w:c0[0]+pad+w])
# ---- aiguille : le grand rayon et le coeur du soleil
s=rgba(c,a); k=np.zeros((600,600),F); k[:300,300-15:300+15]=1; k=np.maximum(k,np.clip(75-R,0,1)); ai=s.copy(); ai[...,3]*=k
sect=np.abs(np.degrees(np.arctan2(xx[:600,:600]*0+np.mgrid[-300:300,-300:300][1],-np.mgrid[-300:300,-300:300][0])))
ai[...,3]*=np.where((R>76)&(np.mgrid[-300:300,-300:300][0]<0)&(sect>7),0,1); an_=(R>66)&(R<=76); ai[...,:3]*=np.where(an_,.45,1.)[...,None]; ecrire('roue aiguille',ai)
# ---- pied de la roue : montant et plinthe pris sur la porte
pil=np.hstack([rc[60:1100,2:22],rc[60:1100,2:22][:,::-1]]); ecrire('roue pied',pil); pl=rc[1165:1236,60:400]; ecrire('roue socle',np.hstack([pl,pl[:,::-1]]))
# ---- coins dorés et médaillon pour la couverture du livre
co=bc[64:240,64:236].astype(F); v=(co[...,2]+1)/(co[...,0]+1); aa=ss(.8,1.15,cv2.GaussianBlur(v,(0,0),.7))*ss(30,60,co[...,2]); co=co*np.array([.82,.98,1.12],F); ecrire('coin dore',rgba(co,aa))
med=bc[503-124:503+124,415-124:415+124].astype(F); yy,xx=np.mgrid[-124:124,-124:124]; ecrire('medaillon',rgba(med,np.clip(122-np.hypot(xx,yy),0,1)))

# ---- corde de théâtre torsadée (brins, fibres) et gland doré
rng=np.random.default_rng(8); w,h=44,96; S=3; yy,xx=np.mgrid[0:h*S,0:w*S].astype(F)/S; u=(xx-w/2)/(w/2-2); ph=yy/h*2*np.pi*3+np.arcsin(np.clip(u,-1,1))*1.9
brin=np.abs(np.sin(ph/2)); fib=np.sin(ph*9+np.sin(ph*2)*1.5)*.5+.5; br_=rng.normal(size=(h*S,w*S)).astype(F); br_=cv2.GaussianBlur(np.vstack([br_]*3),(0,0),1.1)[h*S:2*h*S]*2.2
lum=(.28+.72*brin**.55)*(1-.55*np.abs(u)**2.2)*(.86+.2*fib)+.05*br_+.16*np.exp(-((u+.32)/.2)**2)*brin
teinte=np.array([58,146,206],F); fonce=np.array([14,40,84],F); c_=fonce+(teinte*1.22-fonce)*np.clip(lum,0,1.25)[...,None]
bordr=1-.05*(1-brin); a_=np.clip((bordr-np.abs(u))*(w/2-2)*S+.5,0,1); o=cv2.resize(rgba(c_,a_),(w,h),interpolation=cv2.INTER_AREA); ecrire('corde',o)
W_,H_=150,330; g=np.zeros((H_,W_,3),F); ga=np.zeros((H_,W_),F); T_=np.array([60,150,212],F)
for i in range(1500):      # franges
    x0=75+rng.normal()*17; x0=np.clip(x0,42,108); x1=75+(x0-75)*rng.uniform(1.25,1.75); y0,y1=112,rng.uniform(292,322); n=24; t=np.linspace(0,1,n); X=x0+(x1-x0)*t**1.3+np.sin(t*7+i)*1.2; Y=y0+(y1-y0)*t
    l=rng.uniform(.35,1.15)*(1-.45*((x0-75)/36)**2); pts=np.round(np.stack([X,Y],1)*16).astype(np.int32); cv2.polylines(g,[pts],False,(T_*l).tolist(),1,cv2.LINE_AA,4); cv2.polylines(ga,[pts],False,1.0,1,cv2.LINE_AA,4)
yy,xx=np.mgrid[0:H_,0:W_].astype(F)
def boule(cx,cy,rx,ry,f):
    d_=np.hypot((xx-cx)/rx,(yy-cy)/ry); al=np.clip((1-d_)*min(rx,ry)+.5,0,1); nz=np.sqrt(np.clip(1-d_*d_,0,1)); s_=np.sin((xx-cx)*f+(yy-cy)*f*.7)*.16; L_=np.clip(.25+.85*nz*(.75-.35*(xx-cx)/rx-.35*(yy-cy)/ry)+s_*nz,0,1.3); c_=T_*L_[...,None]+np.array([10,20,30],F)
    global g,ga; g=g*(1-al[...,None])+c_*al[...,None]; ga=np.maximum(ga,al)
boule(75,104,37,24,.55); boule(75,62,40,36,.42); boule(75,24,20,18,.6); ecrire('gland',rgba(np.clip(g,0,255),ga))
# ---- livre noir : cuir (grain du parchemin photo), coins de la porte, médaillon de la lune
par=cv2.imread(D+'Interface parchemin/fond parchemin.webp',-1); gr=cv2.cvtColor(par[70:470,60:690,:3],cv2.COLOR_BGR2GRAY).astype(F); gr=gr-cv2.GaussianBlur(gr,(0,0),7); gr=np.vstack([gr,gr[::-1]]); gr=np.hstack([gr,gr[:,::-1]])
W_,H_=620,820
def cuir(w,h,g0=0): t=np.tile(gr,(h//gr.shape[0]+1,w//gr.shape[1]+1))[:h,g0:g0+w]; e=cv2.filter2D(t,-1,np.array([[-1,-1,0],[-1,0,1],[0,1,1]],F)); return np.array([24,20,22],F)+(e*1.15)[...,None]*np.array([.85,.9,1.],F)
yy,xx=np.mgrid[0:H_,0:W_].astype(F); cu=cuir(W_,H_); bd=np.minimum.reduce([xx,yy,W_-1-xx,H_-1-yy])
cu*=(.75+.55*np.exp(-((xx-W_*.36)/250)**2-((yy-H_*.3)/330)**2))[...,None]; cu+=(26*np.exp(-((xx-W_*.33)/170)**2-((yy-H_*.22)/210)**2))[...,None]*np.array([.9,.95,1.])
cu*=np.clip(.35+bd/16,0,1)[...,None]; 
for dist,ep in((34,3),(44,1.4)): f=np.clip(ep/2+.5-np.abs(bd-dist),0,1)[...,None]; cu=cu*(1-f*.85)+np.array([62,140,190],F)*f*.85*(.75+.35*np.sin((xx+yy)/60))[...,None]
f=np.clip(1-np.abs(xx-58)/7,0,1)[...,None]; cu*=1-.55*f                                  # charnière du dos
ci=cv2.imread(K+'coin dore.png',-1); ci=cv2.resize(ci,None,fx=1.12,fy=1.12,interpolation=cv2.INTER_CUBIC); hh,ww=ci.shape[:2]
for fx,fy in((0,0),(1,0),(0,1),(1,1)):
    s_=ci[:,::-1] if fx else ci; s_=s_[::-1] if fy else s_; x=22 if not fx else W_-22-ww; y=22 if not fy else H_-22-hh; a_=s_[...,3:].astype(F)/255; om=cv2.GaussianBlur(a_[...,0],(0,0),3)[...,None]*.6; z=cu[y:y+hh,x:x+ww]; z*=1-om; z*=1-a_; z+=s_[...,:3]*a_
me=cv2.resize(cv2.imread(K+'medaillon.png',-1),None,fx=1.18,fy=1.18,interpolation=cv2.INTER_CUBIC); n=me.shape[0]; me[:, n//2-3:n//2+4,:3]=np.concatenate([me[:,n//2-10:n//2-6,:3],me[:,n//2+7:n//2+10,:3]],1)    # la fente de la porte
x,y=(W_-n)//2+8,(H_-n)//2; a_=me[...,3:].astype(F)/255; om=cv2.GaussianBlur(a_[...,0],(0,0),9)[...,None]; z=cu[y-6:y+n+6,x-6:x+n+6]; z*=1-.7*cv2.copyMakeBorder(om,6,6,6,6,cv2.BORDER_CONSTANT)[...,None] if om.ndim==2 else 1-.7*cv2.copyMakeBorder(om[...,0],6,6,6,6,cv2.BORDER_CONSTANT)[...,None]; z=cu[y:y+n,x:x+n]; z*=1-a_; z+=me[...,:3]*a_
rr=np.clip((np.minimum.reduce([xx,yy,W_-1-xx,H_-1-yy])),0,99); coin=np.hypot(np.maximum(0,14-np.minimum(xx,W_-1-xx)),np.maximum(0,14-np.minimum(yy,H_-1-yy))); ecrire('livre couverture',rgba(cu,np.clip(14.5-coin,0,1)))
de=cuir(W_,H_,60)*.8; de*=np.clip(.35+bd/16,0,1)[...,None]; ecrire('livre dos',rgba(de,np.clip(14.5-coin,0,1)))
# pages : vrai parchemin, texte de la légende (police de Louenn), tranche
from PIL import Image,ImageDraw,ImageFont
fo=ImageFont.truetype(D+'Interface parchemin/police parchemin.ttf',27); fg=ImageFont.truetype(D+'Interface parchemin/police parchemin.ttf',120)
TX=["Il y a plus de mille ans, le royaume de Tout Whippin fut le théâtre d’un événement qui bouleversa son existence à jamais. Un groupe de grands héros prit une décision impensable : trahir leur propre royaume pour sauver des milliers d’autres univers. Leur union provoqua un cataclysme que l’on nomma plus tard l’Effacement.","Mais le temps fit son oeuvre. Les générations passèrent, les récits se transformèrent en légendes et les légendes finirent par tomber dans l’oubli. Parmi ces récits, une légende revient sans cesse : celle du Médaillon des Merveilles, un joyau d’une pureté exceptionnelle."]
PW,PH=580,780; base=cv2.resize(par[60:470,60:690,:3],(PH,PW),interpolation=cv2.INTER_CUBIC); base=np.rot90(base).copy()
for k,t in enumerate(TX):
    im=Image.fromarray(np.zeros((PH,PW),np.uint8)); dr=ImageDraw.Draw(im); y=110; ma=70; mots=t.split(); 
    lett=mots[0][0]; dr.text((ma,y-34),lett,font=fg,fill=255); lw=dr.textlength(lett,font=fg)+10; mots[0]=mots[0][1:]; li='' ; n=0
    for m_ in mots+[None]:
        x=ma+(lw if n<3 else 0); lim=PW-ma-x
        if m_ is not None and dr.textlength((li+' '+m_).strip(),font=fo)<lim: li=(li+' '+m_).strip(); continue
        dr.text((x,y),li,font=fo,fill=255); y+=38; n+=1; li=m_ or ''
    enc=np.array(im).astype(F)/255; pg=base.astype(F)[:PH,:PW]; pg=pg*(1-.80*enc[...,None])+np.array([22,30,48],F)*enc[...,None]*.80
    yy,xx=np.mgrid[0:PH,0:PW].astype(F); xi=xx if k==1 else PW-1-xx      # xi = distance au pli
    pg*=(1-.55*np.exp(-xi/38)+.10*np.exp(-((xi-120)/70)**2))[...,None]; bd=np.minimum.reduce([yy,PH-1-yy,PW-1-xi]); pg*=np.clip(.80+bd/90,0,1)[...,None]
    pg=pg*np.array([.90,.96,1.0],F); ecrire('livre page '+'GD'[k],pg)
