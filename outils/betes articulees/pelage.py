# Boîte à outils « pelage » : pièces des planches, comblement par morceaux, fondus, découpe articulée
import ctypes, numpy as np, cv2, os
_L=ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)),'combler.so'))
def _p(a,t): return a.ctypes.data_as(ctypes.POINTER(t))
def combler(rgb, trou, dom, src=None, pv=0.6, ph=0.05, niveaux=4, em=5, pmi=4):
    """rgb uint8 ; trou, dom (l'animal entier, trou compris), src : booléens. Remplit le trou avec des morceaux pris dans l'animal."""
    rgb=rgb.copy(); trou=(trou>0)&(dom>0); dom=dom>0; bon=dom&~trou
    if src is None: src=bon
    if not trou.any(): return rgb
    ys,xs=np.where(trou|src); m=12; y0,y1,x0,x1=max(0,ys.min()-m),ys.max()+m+1,max(0,xs.min()-m),xs.max()+m+1
    R=rgb[y0:y1,x0:x1]; T=trou[y0:y1,x0:x1]; D=dom[y0:y1,x0:x1]; Sr=(src&bon)[y0:y1,x0:x1]
    I=cv2.inpaint(R,(T|~D).astype(np.uint8),3,cv2.INPAINT_TELEA) if T.sum()<4e5 else R.copy()
    pyr=[]
    for n in range(niveaux):
        k=2**n; w,h=max(8,R.shape[1]//k),max(8,R.shape[0]//k)
        f=lambda a:cv2.resize(a.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)
        d=f(D)>0.5; t=(f(T)>0.02)&d; s=(f(Sr)>0.98)&~t
        pyr.append((w,h,d,t,s))
    prev=None; nx=ny=None
    for n in range(niveaux-1,-1,-1):
        w,h,d,t,s=pyr[n]; base=cv2.resize(I,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)
        if prev is not None: up=cv2.resize(prev,(w,h),interpolation=cv2.INTER_CUBIC); base[t]=up[t]
        c=cv2.erode(s.astype(np.uint8),np.ones((9,9),np.uint8),borderValue=0); c[:5]=0;c[-5:]=0;c[:,:5]=0;c[:,-5:]=0
        if not c.any(): continue
        img=np.ascontiguousarray(base,np.float32); init=1
        if nx is None: nx=np.zeros((h,w),np.int32);ny=np.zeros((h,w),np.int32)
        else:
            nx=np.ascontiguousarray(cv2.resize(nx.astype(np.float32),(w,h),interpolation=cv2.INTER_NEAREST)*2+np.arange(w)[None]%2,dtype=np.float32).astype(np.int32); ny=(cv2.resize(ny.astype(np.float32),(w,h),interpolation=cv2.INTER_NEAREST)*2+np.arange(h)[:,None]%2).astype(np.int32); init=0
        nx=np.ascontiguousarray(nx);ny=np.ascontiguousarray(ny)
        k=2**n
        _L.combler(_p(img,ctypes.c_float),_p(np.ascontiguousarray(t.astype(np.uint8)),ctypes.c_ubyte),_p(np.ascontiguousarray(d.astype(np.uint8)),ctypes.c_ubyte),_p(np.ascontiguousarray(c),ctypes.c_ubyte),w,h,em,pmi,ctypes.c_float(pv*k),ctypes.c_float(ph*k),_p(nx,ctypes.c_int),_p(ny,ctypes.c_int),init)
        prev=img.copy()
    out=R.copy(); r=np.clip(prev,0,255).astype(np.uint8); out[T]=r[T]
    # raccord doux sur 3 px
    g=cv2.GaussianBlur(T.astype(np.float32),(0,0),1.2)[...,None]; mix=(out*1.0*g+R*(1-g)); z=(cv2.dilate(T.astype(np.uint8),np.ones((5,5),np.uint8))>0)&D&~T; out[z]=mix[z].astype(np.uint8)
    rgb[y0:y1,x0:x1]=out; return rgb
def pieces(f, mini=2500, seuil=40):
    im=cv2.imread(f,cv2.IMREAD_UNCHANGED); n,l,s,_=cv2.connectedComponentsWithStats((im[...,3]>seuil).astype(np.uint8),connectivity=8); return im,l,s
def voir(im, f, k=0.5, fond=(160,60,200)):
    a=(im[...,3:4]/255.); v=(im[...,:3]*a+np.array(fond)*(1-a)).astype(np.uint8); cv2.imwrite(f,cv2.resize(v,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,90])
def accorder(rgb, trou, dom, r=14, force=0.85):
    """accorde la couleur moyenne du morceau comblé à celle de ses bords (interpolation douce), en gardant le grain du pelage"""
    trou=(trou>0)&(dom>0); bon=(dom>0)&~trou
    ys,xs=np.where(trou); m=80; y0,y1,x0,x1=max(0,ys.min()-m),ys.max()+m,max(0,xs.min()-m),xs.max()+m
    F=rgb[y0:y1,x0:x1].astype(np.float32); t=trou[y0:y1,x0:x1]; b=bon[y0:y1,x0:x1].astype(np.float32); d=(dom>0)[y0:y1,x0:x1].astype(np.float32)
    g=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
    lf=g(F*d[...,None],r)/(g(d,r)[...,None]+1e-3)
    # membrane : moyenne des bords connus, de plus en plus large
    num=np.zeros_like(F); den=np.zeros(F.shape[:2],np.float32)
    for s,w in [(10,1),(22,0.12),(45,0.01),(90,0.0005)]: num+=w*g(F*b[...,None],s); den+=w*g(b,s)
    cible=num/(den[...,None]+1e-6)
    cor=(cible-lf)*force; a=g(t.astype(np.float32),3)[...,None]*(d[...,None]>0)
    out=np.clip(F+cor*a,0,255); res=rgb.copy(); res[y0:y1,x0:x1]=np.where(d[...,None]>0,out,F).astype(np.uint8); return res
