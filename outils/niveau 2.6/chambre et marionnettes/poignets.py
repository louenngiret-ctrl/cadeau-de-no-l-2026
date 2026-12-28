import numpy as np; from PIL import Image
K="/home/claude/depot/assets/"
import glob
for n,a,b in (('lecture mains',330,480),('carnet mains',205,370)):
    f=[g for g in glob.glob(K+'**/'+n+'.webp',recursive=True)][0]; im=np.array(Image.open(f).convert('RGBA')).astype(np.float32); H,W=im.shape[:2]; dx=np.abs(np.arange(W)-W/2)[None,:]; y=np.arange(H)[:,None]; u=np.clip((dx-a)/(b-a),0,1); u=u*u*(3-2*u); bas=np.clip((y-H*.42)/(H*.10),0,1); k=1-.34*u*bas; im[:,:,0]*=k**.85; im[:,:,1]*=k; im[:,:,2]*=k**1.1; Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(f,quality=92,method=6); print(f)
