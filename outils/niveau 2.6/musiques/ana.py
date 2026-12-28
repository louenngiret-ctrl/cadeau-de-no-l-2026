import subprocess,numpy as np,sys,os,glob
from concurrent.futures import ProcessPoolExecutor
MA=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);MI=np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17]);N='do do# ré ré# mi fa fa# sol sol# la la# si'.split()
def f(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(r,np.float32); 
    if len(x)<16000: return p,'vide'
    H=512;W=2048;n=(len(x)-W)//H; w=np.hanning(W).astype(np.float32); S=np.empty((n,W//2+1),np.float32)
    for a in range(0,n,2000): b=min(n,a+2000); S[a:b]=np.abs(np.fft.rfft(np.stack([x[i*H:i*H+W] for i in range(a,b)])*w))
    fr=np.fft.rfftfreq(W,1/16000); e=(S**2).sum(1); c=(S*fr).sum()/S.sum(); flux=np.maximum(0,np.diff(np.log1p(20*S),axis=0)).mean(1); fl=flux-np.convolve(flux,np.ones(16)/16,'same'); th=fl.std()*1.0; pk=((fl[1:-1]>fl[:-2])&(fl[1:-1]>=fl[2:])&(fl[1:-1]>th)).sum()/(n*H/16000)
    ac=np.correlate(fl,fl,'full')[len(fl)-1:]; T=16000/H; lo,hi=int(T*60/180),int(T*60/60); bpm=60*T/(lo+np.argmax(ac[lo:hi]))
    ch=np.zeros(12); ok=(fr>60)&(fr<2000); m=(np.round(12*np.log2(fr[ok]/261.63))%12).astype(int); s=S[:,ok].mean(0); np.add.at(ch,m,s); K=[(np.corrcoef(ch,np.roll(P,k))[0,1],N[k]+' '+q) for k in range(12) for P,q in((MA,'maj'),(MI,'min'))]; ke=max(K)
    B=int(10*16000/H); d=[10*np.log10(e[i:i+B].mean()+1e-9) for i in range(0,n,B)]; M=max(d); prof=''.join('_.-=#'[int(np.clip((v-M+24)/5,0,4))] for v in d); bas=(S[:,fr<150]**2).sum()/(S**2).sum()
    return p,f'{len(x)/16000:5.0f}s  grave {bas:.2f} clarté {c:5.0f} attaques/s {pk:.1f} tempo {bpm:3.0f} {ke[1]:8s}{ke[0]:.2f} {prof}'
if __name__=='__main__':
    L=sorted(sum((glob.glob(a) for a in sys.argv[1:]),[]))
    with ProcessPoolExecutor(2) as E:
        for p,r in E.map(f,L): print(os.path.basename(p)[:-4].ljust(30),r)
