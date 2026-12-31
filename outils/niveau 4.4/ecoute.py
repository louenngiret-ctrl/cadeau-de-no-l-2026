# ecoute.py : décrit des musiques (étiquettes du modèle musicnn, clarté, dynamique) et leur ressemblance avec des musiques que Louenn aime
import os,sys,glob,json; os.environ['TF_CPP_MIN_LOG_LEVEL']='3'
import numpy as np, tensorflow as tf, librosa, subprocess
D='/usr/local/lib/python3.13/dist-packages/musicnn/'
LAB=['guitar','classical','slow','techno','strings','drums','electronic','rock','fast','piano','ambient','beat','violin','vocal','synth','female','indian','opera','male','singing','vocals','no vocals','harpsichord','loud','quiet','flute','woman','male vocal','no vocal','pop','soft','sitar','solo','man','classic','choir','voice','new age','dance','male voice','female vocal','beats','harp','cello','no voice','weird','country','metal','female voice','choral']
def modele(nom):
    R=tf.train.load_checkpoint('/tmp/ck/m'); V={k:R.get_tensor(k) for k in R.get_variable_to_shape_map() if 'Adam' not in k}; pre=[k for k in V if k.endswith('conv2d/kernel')][0][:-len('conv2d/kernel')]
    g=lambda n:V[pre+n]; s=lambda b,i:b if i==0 else f'{b}_{i}'
    def bn(x,i): b=s('batch_normalization',i); return (x-g(b+'/moving_mean'))/np.sqrt(g(b+'/moving_variance')+1e-3)*g(b+'/gamma')+g(b+'/beta')
    def conv(x,i,pad): b=s('conv2d',i); return tf.nn.relu(tf.nn.conv2d(x,g(b+'/kernel'),1,pad)+g(b+'/bias'))
    P=lambda x:tf.pad(x,[[0,0],[3,3],[0,0],[0,0]])
    def f(x):
        x=bn(x[...,None],0); F=[]
        for i,(p,y) in enumerate(((1,'VALID'),(1,'VALID'),(0,'SAME'),(0,'SAME'),(0,'SAME'))): F.append(tf.reduce_max(bn(conv(P(x) if p else x,i,y),i+1),2))
        a=tf.concat(F,2)[...,None]; t=lambda z:tf.transpose(z,[0,1,3,2]); c1=t(bn(conv(P(a),5,'VALID'),6)); c2=t(bn(conv(P(c1),6,'VALID'),7))+c1; c3=t(bn(conv(P(c2),7,'VALID'),8))+c2; m=tf.concat([a,c1,c2,c3],2)
        mx=tf.reduce_max(m,1); mn=tf.reduce_mean(m,1); q=tf.concat([mx,mn],2); q=tf.reshape(q,[q.shape[0],-1]); q=bn(q,9); d=bn(tf.nn.relu(q@g('dense/kernel')+g('dense/bias')),10); return tf.sigmoid(d@g('dense_1/kernel')+g('dense_1/bias')).numpy(),d.numpy()
    return f
def lire(f):
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'f4'); return y
M=modele('MTT_musicnn')
def decrit(f):
    y=lire(f); S=librosa.feature.melspectrogram(y=y,sr=16000,hop_length=256,n_fft=512,n_mels=96).T; X=np.log10(10000*S+1).astype('f4'); n=187; B=np.stack([X[i:i+n] for i in range(0,len(X)-n,n*max(1,len(X)//n//40))]); t,d=M(B); e=np.sqrt(np.convolve(y**2,np.ones(16000)/16000,'valid')[::16000]+1e-12); return dict(duree=len(y)/16000,t=t,m=t.mean(0),d=d.mean(0),rms=20*np.log10(e+1e-9),cent=float(librosa.feature.spectral_centroid(y=y,sr=16000).mean()))
if __name__=='__main__':
    ref=[a for a in sys.argv[1:] if a.startswith('+')]; L=[a for a in sys.argv[1:] if not a.startswith('+')]; Rf=[decrit(a[1:]) for a in ref]; rv=np.mean([r['d']/np.linalg.norm(r['d']) for r in Rf],0) if Rf else None; O=[]
    for a in [r[1:] for r in ref]+L:
        try: q=decrit(a)
        except Exception as e: print('KO',a,e); continue
        m=q['m']; o=np.argsort(-m)[:9]; s=float(rv@q['d']/np.linalg.norm(q['d'])/np.linalg.norm(rv)) if Rf else 0; r=q['rms']; O.append((s,f"{s:.2f} {q['duree']:5.0f}s dyn{np.percentile(r,95)-np.percentile(r,10):4.1f} cent{q['cent']:5.0f} chœur{m[35]+m[49]:.2f} {os.path.basename(a)[:44]:44s} "+' '.join(f'{LAB[i]}{m[i]:.2f}' for i in o)))
    for s,l in sorted(O,reverse=True): print(l)
