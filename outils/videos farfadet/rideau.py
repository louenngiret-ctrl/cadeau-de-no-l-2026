import subprocess,numpy as np,cv2,os
W,H=1920,1080; R="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Théâtre du farfadet/rideau theatre fond vert.mp4"; T='/home/claude/w/rideau'
raw=subprocess.run(['ffmpeg','-v','error','-ss','4.25','-t','3.9','-i',R,'-map','0:v:0','-vf','scale=1920:1080:flags=lanczos,unsharp=5:5:0.5','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3); print(len(fr))
for i,f in enumerate(fr):   # mêmes réglages de détourage que la vidéo 1.2
    f=f.astype(np.float32); b,g,r=f[...,0],f[...,1],f[...,2]; m=np.maximum(r,b); al=1-np.clip((g-m-18)/55,0,1); f[...,1]=np.minimum(g,m+6); al=cv2.GaussianBlur(al,(3,3),0)
    cv2.imwrite(f'{T}/{i:03d}.webp',np.dstack([f,al*255]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,96])
    if i in (0,20,40,60,80,len(fr)-1): print(i,round(float((al>.5).mean()),3))
