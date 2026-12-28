# débruite les cartes de lumière et range un lieu cuit : zone <nom>.js (géométrie) + lumiere <nom>.webp + textures d'objets
import sys,json,numpy as np,ctypes,base64,os,cv2
from PIL import Image
K='/home/claude/depot/assets/La chambre de la reine/'; os.makedirs(K,exist_ok=True)
_l='/home/claude/bpyenv/lib/python3.11/site-packages/oidn/lib.linux.x64/'; ctypes.CDLL(_l+'libtbb.so.12.5',mode=ctypes.RTLD_GLOBAL); O=ctypes.CDLL(_l+'libOpenImageDenoise.so.1.4.3')
for f,r,a in (('oidnNewDevice',ctypes.c_void_p,[ctypes.c_int]),('oidnCommitDevice',None,[ctypes.c_void_p]),('oidnNewFilter',ctypes.c_void_p,[ctypes.c_void_p,ctypes.c_char_p]),('oidnSetSharedFilterImage',None,[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_void_p,ctypes.c_int]+[ctypes.c_size_t]*5),('oidnSetFilter1b',None,[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_bool]),('oidnCommitFilter',None,[ctypes.c_void_p]),('oidnExecuteFilter',None,[ctypes.c_void_p]),('oidnGetDeviceError',ctypes.c_int,[ctypes.c_void_p,ctypes.POINTER(ctypes.c_char_p)])): getattr(O,f).restype=r; getattr(O,f).argtypes=a
D=O.oidnNewDevice(0); O.oidnCommitDevice(D)
def debruiter(a):
    h,w=a.shape; c=np.ascontiguousarray(np.repeat(a[:,:,None],3,2).astype(np.float32)); o=np.zeros_like(c); F=O.oidnNewFilter(D,b'RTLightmap')
    for n,x in ((b'color',c),(b'output',o)): O.oidnSetSharedFilterImage(F,n,x.ctypes.data,3,w,h,0,0,0)
    O.oidnCommitFilter(F); O.oidnExecuteFilter(F); e=ctypes.c_char_p(); 
    if O.oidnGetDeviceError(D,ctypes.byref(e)): print('oidn',e.value)
    return o.mean(2)
def ranger(nom,qualite=90):
    Z=np.load(f'/home/claude/b26/cuit/{nom}.npz'); I=json.loads(str(Z['info'])); B=bytearray(); H=dict(nom=nom,feux=I['feux'],points=I['points'],lots=[],lum={})
    def met(a):
        while len(B)%4: B.append(0)
        p=len(B); B.extend(a.tobytes()); return p
    def souder(P,extra,mi):   # sommets uniques
        cle=np.concatenate([P]+extra,1); r=np.ascontiguousarray(cle).view(np.dtype((np.void,cle.dtype.itemsize*cle.shape[1]))).ravel(); u,i,inv=np.unique(r,return_index=True,return_inverse=True); return i,inv.ravel()
    if I.get('sondes'):
        S=I['sondes']; mx=[]; C=[]; n=S['nx']*S['ny']*S['nz']*6
        for k in range(3):
            c=f'S||{k}'
            if c in Z: a=np.maximum(0,np.nan_to_num(Z[c])); m=max(1e-4,float(np.percentile(a,98.5))); C.append(np.sqrt(np.clip(a/m,0,1))); mx.append(m)
            else: C.append(np.zeros(n)); mx.append(0)
        H['sondes']=dict(S,M=mx,p=met((np.stack(C,1)*255+.5).astype(np.uint8)),n=n)
    for g,A in I['archi'].items():
        ims=[]; mx=[]
        for k in range(3):
            c=f'A|{g}|{k}'
            if c in Z:
                a=np.nan_to_num(Z[c]); a=debruiter(a) if a.max()>0 else a; m=max(1e-4,float(np.percentile(a[a>0],99.7))) if a.max()>0 else 1e-4; ims.append(np.sqrt(np.clip(a/m,0,1))); mx.append(m)
            else: ims.append(np.zeros((A['px'],A['px']))); mx.append(0)
        im=(np.stack(ims,2)*255+.5).astype(np.uint8)[::-1]; Image.fromarray(im).save(f'{K}lumiere {nom}{" "+g if g else ""}.webp',quality=qualite,method=5); H['lum'][g]=mx
        p,n,u,w,mi=[Z[f'GA|{g}|{k}'] for k in ('p','n','u','w','mi')]; lo,hi=p.min(0),p.max(0); q=np.round((p-lo)/np.maximum(hi-lo,1e-6)*65535).astype(np.uint16); nn=np.round(np.clip(n,-1,1)*127).astype(np.int8); us=max(1e-3,float(np.abs(u).max())); uq=np.round(u/us*32767).astype(np.int16); wq=np.round(np.clip(w,0,1)*65535).astype(np.uint16)
        E=[x.astype(np.int32) for x in (nn,uq,wq)]; i,inv=souder(q.astype(np.int32),E,mi); T=inv.reshape(-1,3); od=np.argsort(mi,kind='stable'); T=T[od]; ms=mi[od]; sub=[]
        for k,m in enumerate(A['mats']):
            z=np.nonzero(ms==k)[0]
            if len(z): sub.append(dict(d=int(z[0])*3,n=len(z)*3,**m))
        idx=T.ravel(); gros=len(i)>65535
        H['lots'].append(dict(genre='archi',g=g,n=len(i),ni=len(idx),lo=lo.tolist(),hi=hi.tolist(),us=us,p=met(np.pad(q[i],((0,0),(0,1)))),nn=met(np.pad(nn[i],((0,0),(0,1)))),u=met(uq[i]),w=met(wq[i]),i=met(idx.astype(np.uint32 if gros else np.uint16)),i32=gros,sub=sub))
    for g,A in I['objets'].items():
        p,n,u,mi,v=[Z[f'GO|{g}|{k}'] for k in ('p','n','u','mi','v')]; mx=[]; C=[]
        for k in range(3):
            c=f'O|{g}|{k}'
            if c in Z: a=np.maximum(0,np.nan_to_num(Z[c])); m=max(1e-4,float(np.percentile(a,99.7))); C.append(np.sqrt(np.clip(a/m,0,1))); mx.append(m)
            else: C.append(np.zeros(v.max()+1)); mx.append(0)
        col=(np.stack(C,1)*255+.5).astype(np.uint8)[v]; lo,hi=p.min(0),p.max(0); q=np.round((p-lo)/np.maximum(hi-lo,1e-6)*65535).astype(np.uint16); nn=np.round(np.clip(n,-1,1)*63).astype(np.int8)*2; u=u.copy(); us=max(1.,float(np.abs(u).max())); uq=np.round(u/us*32767).astype(np.int16)
        i,inv=souder(q.astype(np.int32),[nn.astype(np.int32),uq.astype(np.int32)],mi)
        # matières regroupées par texture
        cles=[(m['tex'],tuple(round(x,3) for x in (m['base'] if not m['tex'] else (1,1,1))),tuple(m['teinte']),m['alpha']) for m in A['mats']]; un=list(dict.fromkeys(cles)); mi2=np.array([un.index(c) for c in cles])[np.minimum(mi,len(cles)-1)]
        T=inv.reshape(-1,3); od=np.argsort(mi2,kind='stable'); T=T[od]; ms=mi2[od]; sub=[]
        for k,c in enumerate(un):
            z=np.nonzero(ms==k)[0]
            if not len(z): continue
            met_=next(m['metal'] for m,cc in zip(A['mats'],cles) if cc==c); sub.append(dict(d=int(z[0])*3,n=len(z)*3,tex=c[0],teinte=[a*b for a,b in zip(c[1],c[2])],alpha=c[3],metal=met_))
            if c[0]:
                f=K+'objet '+c[0]+'.webp'
                if not os.path.exists(f): im=Image.open(f'/home/claude/b26/tex/{c[0]}.png'); im=im.convert('RGBA' if c[3] else 'RGB'); im.save(f,quality=82,method=5)
        idx=T.ravel(); gros=len(i)>65535
        H['lots'].append(dict(genre='objets',g=g,n=len(i),ni=len(idx),lo=lo.tolist(),hi=hi.tolist(),us=us,M=mx,p=met(np.pad(q[i],((0,0),(0,1)))),nn=met(np.pad(nn[i],((0,0),(0,1)))),u=met(uq[i]),c=met(np.pad(col[i],((0,0),(0,1)))),i=met(idx.astype(np.uint32 if gros else np.uint16)),i32=gros,sub=sub))
    f=lambda o:round(o,5) if isinstance(o,float) else {k:f(v) for k,v in o.items()} if isinstance(o,dict) else [f(v) for v in o] if isinstance(o,(list,tuple)) else o
    open(f'{K}lieu {nom}.js','w').write(f'/* Niveau 2.6, lieu « {nom} » : géométrie rangée par outils/niveau 2.6/ranger.py */\n(window.LIEUX26=window.LIEUX26||{{}})[{json.dumps(nom)}]={{tete:{json.dumps(f(H),ensure_ascii=False)},donnees:"{base64.b64encode(bytes(B)).decode()}"}};\n')
    print(nom,len(B)//1024,'ko',[(l['genre'],l['g'],l['n'],l['ni']//3) for l in H['lots']],H['lum'],[os.path.getsize(f'{K}lumiere {nom}{" "+g if g else ""}.webp')//1024 for g in I['archi']],flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]: ranger(n)
