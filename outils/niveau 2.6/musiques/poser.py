"""Musiques du 2.6, v0.5 : morceaux du domaine public (FreePD), bouclés sans couture et mis au même niveau"""
import subprocess,numpy as np,re,os
C='/home/claude/musique/cand/'; O='/home/claude/depot/niveaux/2.6 La chambre de la reine/sons/'
# piste : (morceau, début, fin, fondu de bouclage, niveau LUFS)
M={'couloir':('Night Vigil',0,170,5,-19),'cachots':('Consecrated Ground',0,110,4,-19),'combat':('Black Knight',10,136,3,-16),'elevation':('The Story',0,146,4,-17),'cuisine':('Bar Brawl',0,122,1.2,-16.5),'trone':('The Crown',0,168,4,-17.5),'bataille':('Rulers of Our Lands',18,137,3,-16),'flanerie':('Night in the Castle',0,186,2,-20),'enquete':('Attic Secrets',0,64,1.2,-19),'ame':('Lovely Piano Song',0,92,2.5,-19),'nostalgie':('Winter',0,150,3,-19)}
SR=44100
for k,(n,a,b,f,lu) in M.items():
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',C+n+'.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
    # silence de tête et de queue
    e=np.abs(x).max(1); q=np.where(e>.004)[0]; x=x[max(0,q[0]-200):q[-1]]
    F=int(f*SR); u=np.linspace(0,1,F,dtype=np.float32)[:,None]; t=x[-F:]*np.cos(u*np.pi/2); h=x[:F]*np.sin(u*np.pi/2); y=np.vstack([t+h,x[F:-F]]) if k not in('combat','bataille','cuisine','elevation','trone') else np.vstack([x[:-F],t+x[:F]*np.sin(u*np.pi/2)*0])
    p='/tmp/m.wav'; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',p],input=y.tobytes(),check=True)
    r=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-af',f'volume={lu-I:.2f}dB,alimiter=limit=0.85:attack=5:release=80:level=false','-map_metadata','-1','-b:a','112k',O+k+'.mp3'],check=True); print(k,n,f'{len(y)/SR:.0f} s, {I:.1f} -> {lu} LUFS',os.path.getsize(O+k+'.mp3')//1024,'ko')
