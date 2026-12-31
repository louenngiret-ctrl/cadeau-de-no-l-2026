# planete.py : la planète du Whippin World, un seul continent (forme de la carte de Louenn), aucune île, océan partout ailleurs.
# Relief : soulèvement de chaînes puis érosion par les rivières ; couleurs selon l'altitude, l'humidité et la latitude.
import numpy as np, cv2, sys
from numba import njit
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc, distance_transform_edt as edt
sys.path.insert(0,'/home/claude/n44'); import planetes as PL
fbm,rid,ss=PL.fbm,PL.rid,PL.ss; O='/home/claude/depot/assets/Le monde des souvenirs/'
N=1100; DEMI=np.deg2rad(76)
M=cv2.imread('/home/claude/depot/assets/La chambre de la reine/carte de tout whippin.webp'); hsv=cv2.cvtColor(M,cv2.COLOR_BGR2HSV); m=((hsv[...,0]>8)&(hsv[...,0]<48)&(hsv[...,1]>40)).astype('u1'); m[:165]=0; m[930:]=0; m[:,:270]=0; m[:,1010:]=0
tr=(cv2.cvtColor(M,cv2.COLOR_BGR2GRAY)<62).astype('u1'); m[tr>0]=0; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),'u1')); m=cv2.dilate(m,np.ones((3,3),'u1')); n,lb,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),'u1'))); k=1+st[1:,4].argmax(); m=(lb==k).astype('u1'); x0,y0,w,h=st[k][:4]; print('continent',x0,y0,w,h)
tro=(1-m); nb,lb,st2,_=cv2.connectedComponentsWithStats(tro); 
for i in range(1,nb):
    if st2[i,4]<1500: m[lb==i]=1                     # pas de trous parasites
y,x=np.mgrid[0:N,0:N].astype('f4'); X=(x/(N-1)*2-1)*DEMI; Y=-(y/(N-1)*2-1)*DEMI; r=np.hypot(X,Y)+1e-6; s=np.sin(r)/r; P=np.stack([X*s,Y*s,np.cos(r)],-1).astype('f4')
ech=np.deg2rad(60)/(max(w,h)/2); cx,cy=x0+w/2,y0+h/2; F=gf(m.astype('f4'),1.6); de=(fbm(P,11.,5,3)-.5)*26; de2=(fbm(P,11.,5,8)-.5)*26; T=mc(F,[cy-Y/ech+de,cx+X/ech+de2],order=1,mode='constant'); terre=(T>.5).astype('u1')
terre=cv2.morphologyEx(terre,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))); nb,lb,st3,_=cv2.connectedComponentsWithStats(terre); terre=(lb==1+st3[1:,4].argmax()).astype('u1'); print('part de terre',terre.mean())   # une seule masse : les confettis disparaissent
@njit(cache=True)
def erode(z,U,sea,K,m,dt,it):
    H,W=z.shape; n=H*W; rec=np.zeros(n,np.int64); A=np.zeros(n); D=((-1,0,1.),(1,0,1.),(0,-1,1.),(0,1,1.),(-1,-1,1.414),(-1,1,1.414),(1,-1,1.414),(1,1,1.414)); Z=z.ravel().copy(); Uf=U.ravel(); S=sea.ravel()
    for t in range(it):
        for i in range(n): Z[i]=0. if S[i] else Z[i]+Uf[i]*dt
        o=np.argsort(Z); 
        for i in range(n):
            y,x=i//W,i%W; b=0.; j=i
            if not S[i]:
                for a,c,d in D:
                    yy,xx=y+a,x+c
                    if 0<=yy<H and 0<=xx<W:
                        q=yy*W+xx; g=(Z[i]-Z[q])/d
                        if g>b: b=g; j=q
            rec[i]=j; A[i]=1.
        for k in range(n-1,-1,-1):
            i=o[k]
            if rec[i]!=i: A[rec[i]]+=A[i]
        for k in range(n):
            i=o[k]; j=rec[i]
            if j!=i: f=K*dt*A[i]**m; Z[i]=(Z[i]+f*Z[j])/(1.+f)
            elif not S[i]: Z[i]+=.004
    return Z.reshape(H,W),A.reshape(H,W)
co=edt(terre); rc=rid(P+(np.stack([fbm(P,3.,4,71),fbm(P,3.,4,82),fbm(P,3.,4,93)],-1)-.5)*.55,2.1,2,4); chaines=ss(.80,.985,rc); U=(.10+1.5*chaines+.55*fbm(P,7.,5,21)**2)*ss(0,60,co)*terre; z=(fbm(P,9.,6,2)*.5)*terre
z,A=erode(z.astype('f8'),U.astype('f8'),terre==0,.034,.47,1.,120); z=z/np.percentile(z[terre>0],99.6); print('relief',z.max())
np.savez_compressed('/home/claude/n45/planete/relief.npz',z=z.astype('f4'),A=A.astype('f4'),t=terre)
# ------------------------------------------------------------ couleurs
z=gf(z,.7).astype('f4'); lat=np.abs(P[...,1]); hu=fbm(P,2.6,5,11)+.055+.10*ss(60,0,co)-.22*np.exp(-((P[...,1]+.18)/.22)**2)-.10*chaines+.05*ss(3.,8.,np.log(A+1)); e=fbm(P,30.,4,2)-.5; hu=hu+.10*e
mix=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]; q=lambda *v:np.array(v,'f4')
sable=q(.46,.34,.19); steppe=q(.27,.23,.105); herbe=q(.115,.165,.055); foret=q(.040,.088,.034); taiga=q(.050,.085,.055); roche=q(.235,.195,.160); neige=q(.88,.91,.95)
c=mix(np.broadcast_to(sable,P.shape),steppe,ss(.30,.40,hu)); c=mix(c,herbe,ss(.38,.48,hu)); c=mix(c,foret,ss(.47,.58,hu)); c=mix(c,taiga,ss(.55,.80,lat)*ss(.40,.5,hu)); c=c*(1+.5*e[...,None])
al=z+.16*e; c=mix(c,roche,ss(.34,.62,al)*.9); c=mix(c,neige,ss(.60,.84,al+.30*ss(.55,.98,lat))*.95)
gy,gx=np.gradient(gf(z,.8)); om=np.clip(1-(gx*17+gy*12),.34,1.7); c=c*om[...,None]
riv=ss(5.6,7.6,np.log(A+1))*(z<.62)*ss(0,5,co); c=mix(c,q(.035,.11,.15),gf(riv.astype('f4'),.7)*.75); c=mix(c,q(.50,.42,.28),ss(3.2,.6,co)*terre*.6)     # rivières et plages
L=2048+1024; Hh=L//2; lon=(np.arange(L)+.5)/L*2*np.pi-np.pi; la=np.pi/2-(np.arange(Hh)+.5)/Hh*np.pi; lon,la=np.meshgrid(lon,la); Q=np.stack([np.cos(la)*np.sin(lon),np.sin(la),np.cos(la)*np.cos(lon)],-1).astype('f4')
th=np.arccos(np.clip(Q[...,2],-1,1)); d=np.hypot(Q[...,0],Q[...,1])+1e-9; mx=((Q[...,0]/d*th)/DEMI*.5+.5)*(N-1); my=(-(Q[...,1]/d*th)/DEMI*.5+.5)*(N-1); g=lambda v,cv=0.:mc(v,[my,mx],order=1,mode='constant',cval=cv)
t=np.where(th<DEMI*.995,g(gf(terre.astype('f4'),.8)),0); t=ss(.35,.65,t); C=np.stack([g(c[...,i]) for i in range(3)],-1)
dc=np.where(th<DEMI*.995,g(np.exp(-edt(1-terre)/22.).astype('f4')),0)*ss(DEMI*.99,DEMI*.86,th); e2=fbm(Q,16.,5,5); fo=fbm(Q,3.,5,40); mer=mix(np.broadcast_to(q(.0075,.030,.085),Q.shape),q(.012,.060,.135),ss(.40,.68,fo)); mer=mix(mer,q(.030,.200,.235),np.clip(dc,0,1)**1.5*.95); mer=mer*(.88+.24*e2[...,None]); C=mix(mer,C,t)
# nuages : grandes nappes tournantes, trouées au-dessus du continent pour qu'on le voie entier
w1=np.stack([fbm(Q,2.0,4,31),fbm(Q,2.0,4,47),fbm(Q,2.0,4,63)],-1)-.5; R=Q*np.array([1,1.7,1],'f4')
for (cx_,cy_,cz_,k_,s_) in ((-.75,.45,.48,2.6,.33),(.55,-.72,.42,-2.4,.30),(.62,.62,-.48,2.4,.34),(-.5,-.6,-.6,-2.2,.36)):   # quelques cyclones
    ax=np.array([cx_,cy_,cz_],'f4'); ax/=np.linalg.norm(ax); dd=np.linalg.norm(Q-ax,axis=-1); an=k_*np.exp(-(dd/s_)**2); ca,sa=np.cos(an)[...,None],np.sin(an)[...,None]; R=R*ca+np.cross(np.broadcast_to(ax,R.shape),R)*sa+ax*(R@ax)[...,None]*(1-ca)
R=R+w1*1.15; n=fbm(R.astype('f4'),2.7,7,5); fin=fbm((R*np.array([1,2.2,1],'f4')).astype('f4'),9.,5,9); tro=ss(1.15,.45,th); nu=ss(.465,.74,n+.12*(fin-.5)-.085*tro)*(.50+.60*fin); print('nuages',nu.mean())
im=np.dstack([(np.clip(C,0,1)**(1/2.2))[...,::-1],.12+.88*np.clip(nu,0,1)]); im=np.roll(im,0,1); cv2.imwrite(O+'planete whippin.webp',(im*255+.5).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,88])
v=im[...,:3]*(1-nu[...,None]*.0); cv2.imwrite('/tmp/pw.jpg',cv2.resize((v*255).astype('u1'),(1536,768),interpolation=cv2.INTER_AREA))
