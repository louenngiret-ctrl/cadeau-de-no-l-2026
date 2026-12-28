"""Le film du recul : interpole les images clés du château (couleur + profondeur, dehors/d000.exr …) le long d'un trajet continu,
remet Cacasouille derrière la vitre (plaque prise dans le jeu), étalonne comme le jeu, et encode."""
import sys,os,math,subprocess,numpy as np,cv2,OpenEXR
sys.path.insert(0,'/home/claude/b26')
FEN=(0,75.75,-12.06); D0,D1=5.0,2500.; NK=26; W,H=1920,1080
def chemin(s):
    D=D0*(D1/D0)**s; dx=lambda a,b:max(0,min(1,(s-a)/(b-a))); S=lambda u:u*u*(3-2*u)
    th=math.radians(20)*S(dx(.12,.72)); y=FEN[1]+.55+.345*D*S(dx(.10,.80)); p=(math.sin(th)*D,y,FEN[2]-math.cos(th)*D); k=S(dx(.25,.72)); k2=S(dx(.55,1)); v=[FEN[i]+((0,38,-2)[i]-FEN[i])*k for i in range(3)]; v=[v[i]+((0,-60,60)[i]-v[i])*k2 for i in range(3)]; return np.array(p,float),np.array(v,float),34
def base(p,v):
    f=v-p; f/=np.linalg.norm(f); r=np.cross(f,(0,1,0)); r/=np.linalg.norm(r); return r,np.cross(r,f),f
def lire(i):
    F=OpenEXR.File(f'/home/claude/b26/dehors/d{i:03d}.exr',separate_channels=True); C=F.channels(); k={n.split('.',1)[-1] if n.count('.')>1 else n:n for n in C}; g=lambda e:next(C[n].pixels for n in C if n.endswith(e)); rgb=np.dstack([g('Combined.'+c) for c in 'RGB']).astype(np.float32); G=OpenEXR.File(f'/home/claude/b26/dehors/z{i:03d}.exr',separate_channels=True).channels(); z=next(G[n].pixels for n in G if n.endswith('Combined.R')).astype(np.float32); z=np.where(z<.05,60000.,z).astype(np.float32); return rgb,np.minimum(z,60000.)
X,Y=np.meshgrid((np.arange(W)+.5)/W*2-1,1-(np.arange(H)+.5)/H*2); X=X.astype(np.float32); Y=Y.astype(np.float32); AR=W/H
def vers(cle,s,it=3):   # image clé i vue depuis la caméra s
    rgb,z,(pk,vk,fk)=cle; p,v,fo=chemin(s); t=math.tan(math.radians(fo)/2); tk=math.tan(math.radians(fk)/2); r,u,f=base(p,v); rk,uk,fkv=base(pk,vk); h,w=z.shape
    ray=(X[...,None]*(t*AR)*r.astype(np.float32)+Y[...,None]*t*u.astype(np.float32)+f.astype(np.float32)); M=np.stack([rk,uk,fkv]).astype(np.float32); rk3=ray@M.T; o=((p-pk)@M.T).astype(np.float32)
    d=None; zz=cv2.resize(z,(W,H),interpolation=cv2.INTER_NEAREST)
    for i in range(it):
        q=rk3*zz[...,None]+o; q2=np.maximum(q[...,2],1e-3); mx=(q[...,0]/q2/(tk*AR)+1)*.5*w-.5; my=(1-q[...,1]/q2/tk)*.5*h-.5; mx=mx.astype(np.float32); my=my.astype(np.float32); zk=cv2.remap(z,mx,my,cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)
        zz=(zk-o[2])/np.maximum(rk3[...,2],1e-4)
    return cv2.remap(rgb,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def tonal(x): return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
def proj(P,s):
    p,v,fo=chemin(s); r,u,f=base(p,v); t=math.tan(math.radians(fo)/2); q=np.asarray(P,float)-p; z=q@f; return np.stack([((q@r)/z/(t*AR)+1)*.5*W,(1-(q@u)/z/t)*.5*H],-1)
DUR=19.; IPS=25
def temps():   # s(t) : lent, plus rapide, très lent
    n=int(DUR*IPS); T=np.arange(n)/IPS; v=np.interp(T,[0,2.5,6,10.5,15,18,19],[.62,.72,1.15,1.2,.42,.06,.03]); v=cv2.GaussianBlur(v.reshape(1,-1).astype(np.float32),(0,0),12,borderType=cv2.BORDER_REPLICATE).ravel(); s=np.concatenate([[0],np.cumsum(v)[:-1]]); return s/s[-1]*.995
def plaque():
    f='/home/claude/b26/dehors/plaque.png'
    return cv2.imread(f)[...,::-1].astype(np.float32)/255 if os.path.exists(f) else None
YF=74.0; zW=-12.06   # plan de la vitre
def ogive(n=24):
    l,y0,ys,y1=1.35,.62,2.55,3.95; P=[(-l,y0),(l,y0),(l,ys)]; q=lambda a,b,c,t:(1-t)**2*a+2*t*(1-t)*b+t*t*c
    try:
        import json; e=json.load(open('/home/claude/b26/dehors/fen.json')); l,y0,ys,y1=e
    except Exception: pass
    P=[(-l,y0),(l,y0),(l,ys)]; cy=(ys+y1)/2+.28; P+=[(q(l,l*.94,0,t/n),q(ys,cy,y1,t/n)) for t in range(1,n+1)]; P+=[(q(0,-l*.94,-l,t/n),q(y1,cy,ys,t/n)) for t in range(1,n+1)]; return np.array([(x,YF+y,zW) for x,y in P])
def faire(sortie,choix=None,ech=1):
    S=temps(); PL=plaque(); cles={}; OG=ogive(); p0=proj(OG,0.).astype(np.float32)
    ff=None if choix else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(IPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',sortie],stdin=subprocess.PIPE)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); vig=1-.30*np.clip(((xx/W-.5)**2*1.1+(yy/H-.5)**2*1.3)*2.2,0,1)**1.3; r=np.random.default_rng(3)
    for n in (choix or range(len(S))):
        s=S[n]; a=s*NK; i=min(NK-1,int(a)); w=a-i
        for k in [k for k in cles if k not in (i,i+1)]: del cles[k]
        for k in (i,i+1):
            if k not in cles: rgb,z=lire(k); cles[k]=(rgb,z,chemin(k/NK))
        w=w*w*(3-2*w); im=vers(cles[i],s) if w<.02 else vers(cles[i+1],s) if w>.98 else vers(cles[i],s)*(1-w)+vers(cles[i+1],s)*w; im=np.maximum(im,0)
        D=D0*(D1/D0)**s; t=n/IPS; puls=1+.10*math.sin(t*3.1)*min(1,D/60)
        x=tonal(im*1.55); 
        q=proj(OG,s).astype(np.float32); larg=q[:,0].max()-q[:,0].min()
        if PL is not None and larg>3:   # la pièce vue par la fenêtre, avec elle derrière la vitre
            Hm,_=cv2.findHomography(p0,q); pl=cv2.warpPerspective(PL,Hm,(W,H),flags=cv2.INTER_AREA if larg<300 else cv2.INTER_LINEAR); m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],255,cv2.LINE_AA,4); m=m[...,None].astype(np.float32)/255; k=np.clip((larg-3)/30,0,1); x=x*(1-m*k)+pl*m*k
        c=q.mean(0); g=np.exp(-(((xx-c[0])**2+(yy-c[1])**2)/(2*max(3.,larg*.75)**2))); g2=np.exp(-(((xx-c[0])**2+(yy-c[1])**2)/(2*max(14.,larg*2.2)**2))); f=min(1,D/14)*puls; x=x+(g*.55+g2*.16)[...,None]*f*np.array([1.,.66,.34],np.float32)
        x=x*vig[...,None]; x=np.clip(x+r.normal(0,.008,(H,W,1)).astype(np.float32),0,1); u=(x*255+.5).astype(np.uint8)
        if ff: ff.stdin.write(u.tobytes())
        else: cv2.imwrite(f'{sortie} {n:03d}.jpg',u[...,::-1])
        if n%25==0: print(n,round(s,3),round(D,1),flush=True)
    if ff: ff.stdin.close(); ff.wait()
if __name__=='__main__':
    a=sys.argv; faire(a[1],[int(x) for x in a[2:]] or None)
