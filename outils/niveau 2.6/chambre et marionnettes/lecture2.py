from PIL import Image,ImageFilter,ImageDraw
import numpy as np,cv2,pickle,math
K='/home/claude/depot/assets/La chambre de la reine/'; CA='/home/claude/louenn/Carnet de cassie/'
Y={k:Image.frombytes('RGBA',s,b) for k,(s,b) in pickle.load(open('/tmp/yeux.pkl','rb')).items()}
# ---------------------------------------------------------------- les yeux baissés : la paupière du regard fermé, un peu relevée, l'iris dessous
P={'G':[(22,73),(33,79),(47,84),(60,82),(74,78),(84,75)],'D':[(10,74),(22,81),(38,84),(54,82),(68,77),(78,72)]}; prev=[]
for c in 'GD':
    f=np.array(Y[f'visage/oeil {c} ferme sourcil neutre.png']).astype(np.float32); m=np.array(Y[f'visage/oeil {c} mi clos sourcil neutre.png']).astype(np.float32); h,w=f.shape[:2]; xs=np.array([p[0] for p in P[c]])*w/92; ys=np.array([p[1] for p in P[c]])*h/112; co=np.polyfit(xs,ys,3); X=np.arange(w); cu=np.polyval(co,X); H=4.6; u=np.clip((X-xs[0])/(xs[-1]-xs[0]),0,1); li=H*np.sin(np.pi*u)**.6
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); d=np.interp(xx[0],X,li)[None,:]*np.exp(-((cu[None,:]-yy)/np.where(yy<cu[None,:],16.,7.))**2); fs=cv2.remap(f,xx,(yy+d).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)   # paupière relevée de quelques pixels
    ms=cv2.remap(m,xx,(yy-3.2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); a=np.clip((yy-(cu-li)[None,:])/1.3+.4,0,1)*np.clip((cu[None,:]+1.5-yy)/1.3+.5,0,1)*((X>xs[0])&(X<xs[-1]))[None,:]; o=fs*(1-a[...,None])+ms*a[...,None]*np.array([.86,.86,.86,1]); o[:,:,3]=f[:,:,3]; im=Image.fromarray(np.clip(o,0,255).astype(np.uint8)); im.save(K+f'oeil {c} baisse.webp',quality=95); prev.append(im.resize((w*4,h*4)))
W=Image.new('RGB',(760,460)); W.paste(prev[0],(0,0),prev[0]); W.paste(prev[1],(380,0),prev[1]); W.save('/tmp/lec/yb.jpg')
# ---------------------------------------------------------------- le journal tenu à deux mains, vu de notre côté
L,H=1500,1000; A=np.zeros((H,L,4),np.float32)
def coller(im,quad,ombre=None):   # quad : 4 coins haut gauche, haut droit, bas droit, bas gauche
    global A
    s=np.array(im.convert('RGBA')).astype(np.float32); h,w=s.shape[:2]; s[:,:,:3]*=s[:,:,3:]/255; M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(quad)); q=cv2.warpPerspective(s,M,(L,H),flags=cv2.INTER_AREA if w>900 else cv2.INTER_LINEAR)
    if ombre is not None: q[:,:,:3]*=ombre[...,None]
    A=q+A*(1-q[:,:,3:]/255)
xx=np.arange(L)[None,:].repeat(H,0).astype(np.float32); yy=np.arange(H)[:,None].repeat(L,1).astype(np.float32); cx=L/2
# le bloc de pages, au-dessus des couvertures : on le voit un peu, parce qu'elle incline le livre vers elle
pg=np.zeros((H,L,4),np.uint8); 
for s in (-1,1):
    x0,x1=cx+s*4,cx+s*486; q=np.int32([[x0,196],[x1,150],[x1-s*10,116],[x0+s*30,170]]); cv2.fillPoly(pg,[q],(231,216,184,255),cv2.LINE_AA)
    for k in range(9): t=k/9; a=np.array([x0+s*30*t,196-26*t]); b=np.array([x1-s*10*t,150-34*t]); cv2.line(pg,tuple(np.int32(a)),tuple(np.int32(b)),(186,160,120,255) if k%2 else (246,236,212,255),1,cv2.LINE_AA)
A=pg.astype(np.float32); A[:,:,:3]*=A[:,:,3:]/255
def ronds(im,r=62): m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((6,6,im.width-7,im.height-7),r,fill=255); im=im.convert('RGBA'); im.putalpha(m); return im
av=ronds(Image.open(CA+'1_premiere_de_couverture.jpg').convert('RGB')); ar=ronds(Image.open(CA+'2_quatrieme_de_couverture.jpg').convert('RGB')); tr=Image.open(CA+'3_dos.jpg').convert('RGB'); print(av.size,ar.size,tr.size)
lum=lambda s:np.clip(.62+.44*np.clip(np.abs(xx-cx)/500,0,1)+(.10 if s>0 else -.04),0,1.1)*(1.03-.22*np.clip((yy-200)/660,0,1))
# de face : la couverture est à notre droite, la quatrième à notre gauche
coller(ar.resize((900,1290)),[[cx-506,142],[cx-20,196],[cx-20,872],[cx-498,812]],lum(-1)); coller(av.resize((900,1290)),[[cx+20,196],[cx+506,142],[cx+498,812],[cx+20,872]],lum(1)); w,h=tr.size; tr=tr if h>w else tr.rotate(90,expand=True); coller(tr.resize((60,1290)),[[cx-24,194],[cx+24,194],[cx+24,876],[cx-24,876]],.55+.5*np.exp(-((xx-cx+4)/12)**2))
# les mains de Louenn, le pouce derrière, les quatre doigts sur la couverture ; une ombre douce dessous
ma={}
for n,k in (('g',2),('d',1)): ma[n]=Image.open(f'/tmp/lec/main{k}.png').convert('RGBA')
print({k:v.size for k,v in ma.items()})
def main(im,x,y,e,rot):
    global A
    im=im.resize((int(im.width*e),int(im.height*e)),Image.LANCZOS).rotate(rot,expand=True,resample=Image.BICUBIC); s=np.zeros((H,L,4),np.float32); q=np.array(im).astype(np.float32); x,y=int(x),int(y); x0,y0=max(0,x),max(0,y); x1,y1=min(L,x+q.shape[1]),min(H,y+q.shape[0]); s[y0:y1,x0:x1]=q[y0-y:y1-y,x0-x:x1-x]; s[:,:,:3]*=np.array([.98,.90,.84]); s[:,:,:3]*=s[:,:,3:]/255
    o=cv2.GaussianBlur(s[:,:,3],(0,0),14); o=np.roll(np.roll(o,16,0),0,1)*(A[:,:,3]/255); A[:,:,:3]*=(1-.55*o/255)[...,None]; A=s+A*(1-s[:,:,3:]/255); return s
main(ma['g'],-38,330,.94,30); main(ma['d'],L-Image.new('L',(int(606*.94),int(389*.94))).rotate(-30,expand=True).width+38,330,.94,-30)
o=A.copy(); o[:,:,:3]/=np.maximum(o[:,:,3:],1e-3)/255; livre=Image.fromarray(np.clip(o,0,255).astype(np.uint8)); BL,BH=1786,1358; F=Image.new('RGBA',(BL,BH),(0,0,0,0)); F.alpha_composite(livre,(143,0))
def manche(n,W,E):   # la vraie manche de son pull : le poignet en W, le coude en E
    im=Image.open(f'/tmp/lec/avant bras {n}.png').convert('RGBA'); k=1.72; im=im.resize((int(im.width*k*1.12),int(im.height*k)),Image.BICUBIC); a=np.array(im)[:,:,3]; h=im.height; b=lambda y:(np.nonzero(a[y]>60)[0].mean(),y); p0=b(int(h*.95)); p1=b(int(h*.10)); an=math.degrees(math.atan2(p1[0]-p0[0],p1[1]-p0[1]))-math.degrees(math.atan2(E[0]-W[0],E[1]-W[1])); R=im.rotate(-an,expand=True,resample=Image.BICUBIC); c=(im.width/2,h/2); t=math.radians(-an); dx,dy=p0[0]-c[0],p0[1]-c[1]; q=(R.width/2+dx*math.cos(t)+dy*math.sin(t),R.height/2-dx*math.sin(t)+dy*math.cos(t)); T=Image.new('RGBA',(BL,BH),(0,0,0,0)); T.paste(R,(int(W[0]-q[0]),int(W[1]-q[1]))); F.alpha_composite(T)
manche('D',(214,770),(330,1290)); manche('G',(BL-214,770),(BL-330,1290))
im=F.resize((1250,950),Image.LANCZOS); im.save(K+'lecture mains.webp',quality=92,method=6); Z=Image.new('RGBA',im.size,(110,120,110,255)); Z.alpha_composite(im); Z.convert('RGB').save('/tmp/lec/lm.jpg')
