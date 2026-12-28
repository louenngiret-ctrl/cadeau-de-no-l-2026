"""La coupe du château : les cinq étages autour du puits de l'ascenseur"""
from PIL import Image,ImageFilter,ImageDraw
import numpy as np,cv2,math
D='/home/claude/ville/'; K='/home/claude/depot/assets/La chambre de la reine/'; L,H=1872,3840; PX=L/17.2; ET=6.9*PX; BAS=1.5*PX; cx=L/2
lit=lambda f:np.array(Image.open(f).convert('RGB')).astype(np.float32)/255
def tuile(f,l,h,ech,gam=1.):
    im=Image.open(f).convert('RGB'); w=int(im.width*ech); im=im.resize((w,int(im.height*ech)),Image.LANCZOS); a=np.array(im).astype(np.float32)/255; return np.tile(a,(h//a.shape[0]+1,l//a.shape[1]+1,1))[:h,:l]**gam
O=np.zeros((H,L,3),np.float32); pierre=tuile(K+'mur médiéval.webp',L,H,.55)*np.array([.36,.31,.29]); fond=tuile(K+'mur médiéval.webp',L,H,.42)*np.array([.20,.175,.175]); O[:]=pierre
yy,xx=np.mgrid[0:H,0:L].astype(np.float32); d=np.abs(xx-cx)/PX; SL=.85*PX; EP=np.zeros((H,L),np.float32)
for i,(n,g) in enumerate([('cachots',1.25),('caves',1.1),('trone',1.15),('cuisines',1.2),('remparts',1.)]):
    s=lit(D+f'salle {n}.jpg'); s=cv2.resize(s,(int(1920*PX/(1920/17.36)),int(1080*PX/(1920/17.36)))); sol_s=int(.87*s.shape[0]); yg=int(H-BAS-ET*i); h=int(ET-SL) if i<4 else yg; x0=(s.shape[1]-L)//2; a=max(0,sol_s-h); bl=s[a:sol_s+10,x0:x0+L]*g; y0=yg-(sol_s-a)
    v=np.ones(bl.shape[:2],np.float32); t=np.arange(bl.shape[0])[:,None]
    if i<4: v*=np.clip(t/60.,0,1)**.6*.75+.25
    dd=np.abs(np.arange(L)-cx)/PX; v*=(np.clip((dd-2.95)/1.1,0,1)**.7*.6+.4)[None,:]; v*=(np.clip((8.6-dd)/1.2,0,1)*.5+.5)[None,:]; O[y0:y0+bl.shape[0]]=bl*v[...,None]
    if i==4 and y0>0: O[:y0]=O[y0:y0+1]
    # le plancher : une arête de pierre claire, puis l'épaisseur du mur dans l'ombre
    O[yg+4:yg+16]=np.minimum(1,pierre[yg+4:yg+16]*2.6); k=np.arange(16,int(SL) if i else int(BAS))[:,None,None]; z=O[yg+16:yg+16+len(k)]; O[yg+16:yg+16+len(k)]=pierre[yg+16:yg+16+len(k)]*(.95-.55*k/len(k))
# le puits : mur du fond, piliers, rails, une porte par étage
m=(d<2.35); amb=np.clip(1.15-.40*(d/2.35)**2,0,2)[...,None]; O=np.where(m[...,None],fond*amb,O)
p=(d>=2.35)&(d<2.95); u=(d-2.35)/.6; pil=tuile(K+'mur médiéval.webp',L,H,.36)*np.array([.52,.45,.41])*(.55+.75*np.sin(np.clip(u,0,1)*math.pi)[...,None]); O=np.where(p[...,None],pil,O); po=lit(D+'salle porte.jpg'); ph,pw=po.shape[:2]; e=PX/(1920/9.548); po=cv2.resize(po,(int(pw*e),int(ph*e))); ph,pw=po.shape[:2]; sol_p=int(.87*ph)
for i in range(5):
    yg=int(H-BAS-ET*i); hw=int(1.05*PX); hh=int(3.35*PX); c=po[sol_p-hh:sol_p,pw//2-hw:pw//2+hw]; mk=np.zeros((hh,2*hw),np.uint8); cv2.fillPoly(mk,[np.int32([(0,hh),(0,int(hh*.45))]+[(int(hw-hw*math.cos(t)),int(hh*.45-hh*.43*math.sin(t)**.8)) for t in np.linspace(0,math.pi,40)]+[(2*hw,hh)])],255); mk=cv2.GaussianBlur(mk,(0,0),2).astype(np.float32)[...,None]/255; r=O[yg-hh:yg,int(cx)-hw:int(cx)+hw]; r[:]=r*(1-mk)+c*mk*.85
    b=(np.abs(yy-yg-8)<10)&(d<2.95); O[b]=(pierre[b]*1.9); g=np.exp(-(((xx-cx)/PX/1.6)**2+((yy-(yg-3.4*PX))/PX/1.5)**2))*(d<2.95); O+=g[...,None]*np.array([.22,.13,.05])
for x in (-1.86,1.86):   # les rails
    q=np.abs((xx-cx)/PX-x); O=np.where((q<.055)[...,None],np.array([.30,.27,.25])*(1.4-q/.055)[...,None],O); O=np.where(((q<.11)&((yy%int(1.15*PX))<9))[...,None],np.array([.20,.17,.15]),O)
o=np.exp(-np.maximum(0,d-2.95)/.35)*(d>2.95); O*=(1-.55*o)[...,None]; o=np.exp(-np.maximum(0,2.35-d)/.30)*(d<2.35); O*=(1-.55*o)[...,None]
im=Image.fromarray((np.clip(O,0,1)*255).astype(np.uint8)); im.save(K+'coupe du chateau.webp',quality=86,method=5); im.resize((L//3,H//3)).save('/tmp/coupe.jpg')
