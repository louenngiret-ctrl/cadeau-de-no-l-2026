# Les astres du ciel : planète du Whippin World (carte du 2.6), sa lune, deux planètes entrechoquées. Calcul pixel par pixel, sortie en webp avec transparence.
import numpy as np,cv2,sys
from scipy.ndimage import map_coordinates,gaussian_filter
O='/home/claude/depot/assets/Le monde des souvenirs/'
rs=np.random.RandomState(9); G=rs.rand(64,64,64).astype('f4')
def b3(P):
    i=np.floor(P).astype(int); f=P-i; f=f*f*(3-2*f); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+G[(i[...,0]+a)%64,(i[...,1]+b)%64,(i[...,2]+c)%64]*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r
def fbm(P,f,o=6,s=0):
    r=0;a=.5;P=P*f+s
    for _ in range(o): r=r+a*b3(P); a*=.5; P=P*2.03+3.1
    return r/(1-.5**o)
def rid(P,f,o=5,s=0):
    r=0;a=.5;P=P*f+s
    for _ in range(o): r=r+a*(1-np.abs(2*b3(P)-1)); a*=.5; P=P*2.1+5.7
    return r/(1-.5**o)
def cadre(w,h,ech): 
    y,x=np.mgrid[0:h,0:w].astype('f4'); return (x+.5-w/2)/ech,-(y+.5-h/2)/ech
def boule(x,y,cx,cy,r):
    dx,dy=(x-cx)/r,(y-cy)/r; d2=dx*dx+dy*dy; z=np.sqrt(np.maximum(0,1-d2)); return np.stack([dx,dy,z],-1),np.sqrt(d2)
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def bosse(N,h,k):   # normale perturbée par la hauteur h (gradient écran)
    gy,gx=np.gradient(h); n=N.copy(); n[...,0]-=gx*k; n[...,1]+=gy*k; return n/np.linalg.norm(n,axis=-1,keepdims=True)
def crat(P,f,s):
    r=0
    for k in range(3):
        q=P*f*2**k+s+k*9; i=np.floor(q).astype(int); best=np.zeros(P.shape[:-1],'f4')
        for a in (-1,0,1):
            for b in (-1,0,1):
                for c in (-1,0,1):
                    j=i+np.array([a,b,c]); o=np.stack([G[j[...,0]%64,j[...,1]%64,(j[...,2]+t*17)%64] for t in (0,1,2)],-1); rr=.18+.32*G[(j[...,0]+7)%64,(j[...,1]+3)%64,(j[...,2]+29)%64]; d=np.linalg.norm(q-(j+o),axis=-1)/rr; v=np.where(d<1,(d*d-1)*.8,0)+.45*np.exp(-((d-1.03)/.16)**2); best=np.where(np.abs(v)>np.abs(best),v,best)
        r=r+best*.62**k/(1)
    return r
def sauver(nom,c,a,q=90):
    c=np.clip(c,0,None); c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=np.clip(c,0,1)**(1/2.2); im=np.dstack([c[...,::-1],np.clip(a,0,1)[...,None]]); cv2.imwrite(O+nom+'.webp',(im*255+.5).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q]); fond=np.array([.16,.13,.11]); v=im[...,:3]*im[...,3:]+fond*(1-im[...,3:]); cv2.imwrite('/home/claude/n44/vu/'+nom+'.jpg',(v*255).astype('u1'))
L=np.array([.80,.40,.45]); L/=np.linalg.norm(L)
def royaume(w=1024):
    x,y=cadre(w,w,w/2.36); N,d=boule(x,y,0,0,1.); M=cv2.imread('/home/claude/depot/assets/La chambre de la reine/carte de tout whippin.webp')[...,::-1].astype('f4')/255; print('carte',M.shape); mh,mw=M.shape[:2]
    # la carte recouvre la face visible, légèrement tournée
    a=-.30; c,s=np.cos(a),np.sin(a); P=np.stack([N[...,0]*c+N[...,2]*s,N[...,1],-N[...,0]*s+N[...,2]*c],-1); t=.22; c,s=np.cos(t),np.sin(t); P=np.stack([P[...,0],P[...,1]*c-P[...,2]*s,P[...,1]*s+P[...,2]*c],-1); lon,lat=np.arctan2(P[...,0],P[...,2]),np.arcsin(np.clip(P[...,1],-1,1)); np.save('/home/claude/n44/ciel/lon.npy',lon); return x,y,N,d,P,lon,lat,M
if __name__=='__main__' and 'carte' in sys.argv:
    M=cv2.imread('/home/claude/depot/assets/La chambre de la reine/carte de tout whippin.webp'); print(M.shape); cv2.imwrite('/home/claude/n44/vu/carte.jpg',cv2.resize(M,(900,int(900*M.shape[0]/M.shape[1]))))
def terre(W=2048):
    H_=W//2; lon=(np.arange(W)+.5)/W*2*np.pi-np.pi; lat=np.pi/2-(np.arange(H_)+.5)/H_*np.pi; lon,lat=np.meshgrid(lon,lat); P=np.stack([np.cos(lat)*np.sin(lon),np.sin(lat),np.cos(lat)*np.cos(lon)],-1).astype('f4')
    M=cv2.imread('/home/claude/depot/assets/La chambre de la reine/carte de tout whippin.webp'); hsv=cv2.cvtColor(M,cv2.COLOR_BGR2HSV); m=((hsv[...,0]>8)&(hsv[...,0]<48)&(hsv[...,1]>40)).astype('u1'); m[:165]=0; m[930:]=0; m[:,:270]=0; m[:,1010:]=0
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),'u1')); n,lb,st,_=cv2.connectedComponentsWithStats(m); k=1+st[1:,4].argmax(); m=(lb==k).astype('u1'); x0,y0,w,h=st[k][:4]; print('continent',x0,y0,w,h)
    F=gaussian_filter(m.astype('f4'),4); u=(lon/np.deg2rad(66)*.5+.5)*w+x0+18*(fbm(P,7.,4,3)-.5); v=(-(lat-.04)/np.deg2rad(56)*.5+.5)*h+y0+18*(fbm(P,7.,4,8)-.5); T=map_coordinates(F,[v,u],order=1,mode='constant'); ail=(np.abs(lon)>np.deg2rad(75)); I=ss(.60,.66,fbm(P,2.1,6,20))*ss(np.deg2rad(72),np.deg2rad(95),np.abs(lon)); t=ss(.42,.58,np.maximum(T,I))
    e=fbm(P,9.,6,2); r=rid(P,7.,5,4); hu=fbm(P,3.2,5,11); abl=np.abs(lat)/(np.pi/2)
    herbe=np.array([.085,.150,.050]); foret=np.array([.035,.080,.032]); ocre=np.array([.33,.24,.12]); roche=np.array([.23,.19,.15]); neige=np.array([.85,.88,.92]); mix=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]
    c=mix(mix(np.broadcast_to(ocre,P.shape),herbe,ss(.36,.52,hu)),foret,ss(.52,.66,hu+.25*(e-.5))); c=mix(c,roche,ss(.70,.88,r)*.8); c=mix(c,neige,ss(.90,1.02,r+abl*.42+.2*(e-.5))); gy,gx=np.gradient(gaussian_filter(r+e*.6,1.2)); c=c*np.clip(1-(gx*22+gy*-14),.45,1.6)[...,None]
    dc=gaussian_filter(t,14); mer=mix(np.broadcast_to(np.array([.010,.035,.085]),P.shape),np.array([.03,.17,.21]),np.clip(dc*1.8,0,1)); mer=mer*(.85+.3*e[...,None]); c=mix(mer,c,t); pol=ss(.80,.90,abl+.12*(e-.5)); c=mix(c,np.array([.80,.86,.93]),pol)
    w1=np.stack([fbm(P,2.2,4,31),fbm(P,2.2,4,47),fbm(P,2.2,4,63)],-1)-.5; Q=P*np.array([1,1.9,1])+w1*1.5; n=fbm(Q,2.6,7,5); nu=ss(.50,.74,n+.10*np.cos(lat*7)-.04)*(.55+.45*fbm(Q,11.,4,9)); print('nuages',nu.mean())
    im=np.dstack([(np.clip(c,0,1)**(1/2.2))[...,::-1],.12+.88*np.clip(nu,0,1)]); cv2.imwrite(O+'planete whippin.webp',(im*255+.5).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,86]); v=im[...,:3]*(1-nu[...,None]*.9)+nu[...,None]*.9; cv2.imwrite('/home/claude/n44/vu/planete.jpg',(v*255).astype('u1'))
def lune(w=640):
    x,y=cadre(w,w,w/2.06); N,d=boule(x,y,0,0,1.); P=N; h=.9*crat(P,2.1,3)+.35*crat(P,6.3,12)+.5*fbm(P,5,6,2); n=bosse(N,gaussian_filter(h,.6),9.5*w/640); dl=np.clip((n*L).sum(-1),0,1); mer=ss(.45,.62,fbm(P,1.7,5,8)); al=.50-.20*mer+.12*(fbm(P,14,4,5)-.5)+.05*h; c=np.repeat((al*(dl*2.1+.030))[...,None],3,2)*np.array([1.0,.965,.92]); sauver('lune',c,ss(1.0,.985,d))
def choc(w=1200,h=900):
    x,y=cadre(w,h,h/3.0); A=dict(c=(-.46,.10),r=.98); B=dict(c=(.92,-.26),r=.60)
    Na,da=boule(x,y,*A['c'],A['r']); Nb,db=boule(x,y,*B['c'],B['r']); za=Na[...,2]*A['r']; zb=Nb[...,2]*B['r']; ia,ib=da<1,db<1; dA=np.where(ia,za,-9); dB=np.where(ib,zb,-9); qa=dA>=dB
    # contact : distance de chaque point de surface à l'autre sphère
    Pa=np.stack([x,y,za],-1); Pb=np.stack([x,y,zb],-1); ea=np.linalg.norm(Pa-np.array([*B['c'],0]),axis=-1)/B['r']-1; eb=np.linalg.norm(Pb-np.array([*A['c'],0]),axis=-1)/A['r']-1
    ha=.7*crat(Na,1.9,5)+.45*rid(Na,2.6,6,2); hb=.5*crat(Nb,2.4,15)+.5*rid(Nb,3.1,6,9); C=np.zeros((h,w,3)); alpha=np.maximum(ss(1.,.988,da),ss(1.,.982,db))
    for (N,hh,e,t1,t2,q,k) in ((Na,ha,ea,np.array([.40,.33,.27]),np.array([.20,.19,.20]),qa&(ia|ib),1),(Nb,hb,eb,np.array([.30,.36,.42]),np.array([.13,.17,.23]),~qa&(ia|ib),2)):
        fis=ss(.93,.985,rid(N,3.4,5,21+k)+.10*np.exp(-e*3.2))*np.exp(-np.maximum(e,0)*2.3); n=bosse(N,gaussian_filter(hh-.5*fis,.7),8.); dl=np.clip((n*L).sum(-1),0,1); band=fbm(N*np.array([.6,3.2,.6]),2.4,5,7*k)[...,None]; al=t1*band+t2*(1-band); al=al*(.75+.5*hh[...,None]); feu=np.exp(-np.maximum(e,0)*15)*(.55+.9*fbm(N,9,4,k)); lueur=np.exp(-np.maximum(e,0)*4.2)*.30
        c=al*(dl*2.2+.035)[...,None]+al*lueur[...,None]*np.array([2.6,.95,.35])*2+(feu*2.4)[...,None]*np.array([2.6,.95,.28])+(fis*1.9)[...,None]*np.array([2.4,.70,.16]); C=np.where(q[...,None],c,C)
    # gerbe de débris et de poussière entre les deux
    cx,cy=.40,-.10; ax=np.array([.92+.46,-.26-.10]); ax/=np.linalg.norm(ax); u=(x-cx)*ax[0]+(y-cy)*ax[1]; v=-(x-cx)*ax[1]+(y-cy)*ax[0]; n3=fbm(np.stack([u*1.4,v*.9,0*u+2],-1),3.2,6,4); pou=np.exp(-(u/(.10+.20*np.abs(v)**1.2))**2)*np.exp(-np.abs(v)*1.05)*ss(.34,.72,n3); C=C*(1-pou[...,None]*.55)+pou[...,None]*(np.array([1.5,.72,.36])*np.exp(-np.abs(v)*1.6)[...,None]*1.2+np.array([.22,.19,.18])); alpha=np.maximum(alpha,pou*.95)
    r=np.random.RandomState(5)
    for i in range(330):
        s=r.choice([-1,1]); vv=s*(.25+r.exponential(.42)); uu=r.normal(0,.05+.24*abs(vv)); px=cx+uu*ax[0]-vv*ax[1]; py=cy+uu*ax[1]+vv*ax[0]; t=.006+.030*r.rand()**4*(1.4 if abs(vv)<.9 else .7); X=int((px+w/h*1.5)*h/3); Y=int((1.5-py)*h/3); R=max(2,int(t*h/3*2.2)); 
        if X<R+2 or Y<R+2 or X>w-R-3 or Y>h-R-3: continue
        yy,xx=np.mgrid[-R:R+1,-R:R+1]/(R*.75); N,d=boule(xx,-yy,0,0,1.); wob=1+.34*(fbm(np.stack([xx,yy,0*xx+i*.37],-1),1.6,3)-.5)*2; d=d/wob; dl=np.clip((bosse(N,fbm(N+i*.7,2.1,4),R*.35)*L).sum(-1),0,1); ch=np.exp(-abs(vv)*2.6)*r.rand(); col=np.array([.34,.29,.26])*(dl*2.0+.05)[...,None]+np.array([2.0,.62,.16])*ch; a=ss(1,.86,d); sl=(slice(Y-R,Y+R+1),slice(X-R,X+R+1)); C[sl]=C[sl]*(1-a[...,None])+col*a[...,None]; alpha[sl]=np.maximum(alpha[sl],a)
    sauver('planetes entrechoquees',C,alpha)
if __name__=='__main__' and 'carte' not in sys.argv:
    for f in sys.argv[1:]: dict(terre=terre,lune=lune,choc=choc)[f]()
