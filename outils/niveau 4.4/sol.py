# Poussière lunaire : deux tuiles de relief (RG = pente x, z ; B = hauteur) ; fine : 5 m, large : 58 m. Cratères en loi de puissance, grain de la photo Poly Haven.
import numpy as np,cv2
from scipy.ndimage import gaussian_filter
O='/home/claude/depot/assets/Le monde des souvenirs/'; N=1024
def bruit(n,oct,seed,b=1.0):
    r=np.random.RandomState(seed); f=np.fft.fftfreq(n)*n; k=np.hypot(*np.meshgrid(f,f)); k[0,0]=1; a=k**-(1+b); a[k<oct[0]]=0; a[k>oct[1]]=0; q=np.fft.ifft2(a*np.exp(2j*np.pi*r.rand(n,n))).real; return (q-q.mean())/q.std()
def crateres(h,n,r0,r1,taille,seed,prof,alpha=1.9,doux=(.3,1.)):
    r=np.random.RandomState(seed); px=N/taille
    for _ in range(n):
        R=r0*(r1/r0)**(r.rand()**alpha)*px; m=int(R*2.4)+2; cx,cy=r.rand()*N,r.rand()*N; i=np.arange(-m,m+1); X,Y=np.meshgrid(i+int(cx)-cx,i+int(cy)-cy); q=np.hypot(X,Y)/R; k=r.uniform(*doux); p=prof*R/px*k
        b=np.where(q<1,(q*q-1)*p,0)+np.exp(-((q-1.02)/.26)**2)*p*.38*(q>.6); b*=np.clip((2.3-q)/.6,0,1); np.add.at(h,((i[:,None]+int(cy))%N,(i[None,:]+int(cx))%N),b)
    return h
def cailloux(h,n,r0,r1,taille,seed):
    r=np.random.RandomState(seed); px=N/taille
    for _ in range(n):
        R=r0*(r1/r0)**(r.rand()**3)*px; m=int(R*1.6)+2; cx,cy=r.rand()*N,r.rand()*N; i=np.arange(-m,m+1); X,Y=np.meshgrid(i+int(cx)-cx,i+int(cy)-cy); a=r.rand()*3.14; u,v=X*np.cos(a)+Y*np.sin(a),(-X*np.sin(a)+Y*np.cos(a))*r.uniform(1.,1.7); q=np.hypot(u,v)/R; b=np.sqrt(np.clip(1-q*q,0,1))*R/px*.55; jj,ii=(i[:,None]+int(cy))%N,(i[None,:]+int(cx))%N; h[jj,ii]=np.where(q<1,np.maximum(h[jj,ii],h[int(cy)%N,int(cx)%N]+b),h[jj,ii])
    return h
def ecrire(h,taille,nom,k):
    px=N/taille; gx=(np.roll(h,-1,1)-np.roll(h,1,1))*px/2; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*px/2; print(nom,'pente',np.abs(gx).mean().round(3),np.percentile(np.abs(gx),99).round(2),'h',h.std().round(4)); t=lambda g:np.clip(.5+g*k*.5,0,1); q=np.clip((h-np.percentile(h,1))/(np.percentile(h,99)-np.percentile(h,1)),0,1); im=np.stack([t(gx),t(gy),q],-1); cv2.imwrite(O+nom+'.webp',(im[...,::-1]*255+.5).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,92]); L=np.array([.72,.40,-.54]); L/=np.linalg.norm(L); n=np.stack([-gx,np.ones_like(gx),-gy],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); cv2.imwrite('/tmp/'+nom+'.jpg',(np.clip((n@L)*(.8+.4*q),0,1)**.6*235).astype('u1'))
ph=cv2.imread('/home/claude/depot/assets/Le monde des souvenirs/sol.webp',0).astype('f4')/255; ph=ph-gaussian_filter(ph,24,mode='wrap')
h=bruit(N,(3,40),1,1.4)*.0035+bruit(N,(20,400),2,.75)*.0009+ph*.0075; h=crateres(h,1900,.016,.30,5.,3,.13,2.4); h=gaussian_filter(h,1.,mode='wrap'); h=cailloux(h,260,.008,.045,5.,4); ecrire(h,5.,'sol fin',2.2)
h=bruit(N,(1,40),11,1.5)*.13+bruit(N,(30,300),12,.9)*.014; h=crateres(h,1150,.22,4.6,58.,13,.17,2.3); h=gaussian_filter(h,.9,mode='wrap'); h=cailloux(h,260,.10,.34,58.,14); ecrire(h,58.,'sol large',1.6)
# bruit utile aux matières : quatre canaux indépendants, raccordés
b=np.stack([bruit(512,(2,34),20+i,.9 if i<3 else .55) for i in range(4)],-1); b=np.clip(.5+b*.20,0,1); cv2.imwrite(O+'bruit.png',(b[...,[2,1,0]]*255+.5).astype('u1')); print(b.std((0,1)))
