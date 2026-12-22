import os; os.environ["OPENCV_IO_ENABLE_OPENEXR"]="1"
import cv2,numpy as np,sys,subprocess,json
T='/home/claude/travail/tex/'; K='/home/claude/cadeau-de-no-l-2026/assets/Le miroir de la Lune/'
def ec(n,im,q=84): cv2.imwrite(K+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,im.shape,round(os.path.getsize(K+n+'.webp')/1e3),'ko')
import OpenEXR
def exr(f):   # normale en BGR, 0 a 1
    c=OpenEXR.File(f).channels(); a=list(c.values())[0].pixels
    if a.ndim==2: a=np.dstack([c[x].pixels for x in 'RGB'])
    return a[:,:,:3][:,:,::-1].astype(np.float32)
def charge(k,t):
    d=cv2.imread(T+f'{k}/textures/{k}_diff_4k.jpg'); a=cv2.imread(T+f'{k}/textures/{k}_arm_4k.jpg'); n=exr(T+f'{k}/textures/{k}_nor_gl_4k.exr')
    n=np.clip(n[:,:,:3]*255,0,255).astype(np.uint8) if n is not None else np.full_like(d,(255,128,128))
    r=lambda i:cv2.resize(i,(t,t),interpolation=cv2.INTER_AREA); return r(d),r(a),r(n)
def paire(k,nom,t,teinte=(1,1,1),clair=1.0,q=84,ao=.8,sat=1.0):
    d,a,n=charge(k,t); A=(a[:,:,2].astype(np.float32)/255)**ao; c=d.astype(np.float32)*A[:,:,None]*clair*np.array(teinte[::-1],np.float32)
    if sat!=1: g=c.mean(2,keepdims=True); c=g+(c-g)*sat
    ec(nom,np.clip(c,0,255).astype(np.uint8),q)
    ec(nom+' relief',np.dstack([a[:,:,1],n[:,:,1],n[:,:,2]]),q)   # rouge, vert = normale ; bleu = rugosité
paire('medieval_blocks_03','mur',2048,(1.0,1.0,1.04),1.0,80,sat=.62); paire('stone_wall_04','pierre',2048,(1,1,1.03),.95,78,sat=.7)
paire('stone_tiles_02','dalles',2048,(1,1,1.02),.92,78,sat=.7); paire('stone_tiles','dalles sombres',2048,(1.03,1,.98),1.05,78,sat=.55); paire('sand_03','sable',1024,(1.12,1.02,.88),1.25,84); paire('wooden_gate','planches',1024,(1,1,1),1.1,82,sat=.75)
paire('treasure_chest','coffre',1024,clair=1.15); paire('wine_barrel_01','tonneau',1024,clair=1.1); paire('wooden_military_crate','caisse',1024); paire('gothic_statue','statue',1024); paire('large_castle_door','porte',2048,q=78,clair=1.1); paire('bull_head','taureau',512)
im=cv2.imread("/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Le miroir de la Lune/Asset en bazar/checkerboard-marble-floor-2k.jpg"); ec('marbre',im,82)
