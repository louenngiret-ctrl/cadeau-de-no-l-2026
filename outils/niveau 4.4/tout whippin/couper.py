"""Détoure les personnages venus de vrais livres et de vrais artistes : fond uni retiré depuis les bords, plus grand morceau gardé"""
import os,glob,re,sys,json,numpy as np,cv2,scipy.ndimage as nd
from PIL import Image
Image.MAX_IMAGE_PIXELS=4e8; G='/home/claude/n46/gut/'; O='/home/claude/n46/oga/'; O2='/home/claude/n46/oga2/'; S='/home/claude/n46/cut/'; os.makedirs(S,exist_ok=True)
JG,JP,GG,DM,DH,ST,CP=[glob.glob(G+k+'*_z')[0] for k in ('Johnny-Crow-s-Garden','Johnny-Crow-s-Party','The-Golden','Denslow-s-Mother','Denslow-s-Humpty','Struww','R.-Caldecott-s-Picture')]
def tr(d,n): return sorted(p for p in glob.glob(glob.escape(d)+'/**/*',recursive=True) if os.path.basename(p)==n)[0]
def og(d,n,R=O):
    c=[x for x in os.listdir(R) if x.startswith(d)][0]; L=sorted(p for p in glob.glob(R+glob.escape(c)+'/**/*',recursive=True) if re.search(n,p.replace('\\','/')) and '__MACOSX' not in p); return L
def fond(im,tol=26,mode='bord',sat=None,garder=1,ferme=0,boite=None,trou=False,mini=.02):
    """tol : écart de couleur au fond ; garder : nombre de morceaux ; ferme : rebouche les petites fuites du trait"""
    a=np.array(im.convert('RGB')).astype(np.float32)
    if boite: h,w=a.shape[:2]; x0,y0,x1,y1=boite; a=a[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]
    h,w=a.shape[:2]; b=np.concatenate([a[:4].reshape(-1,3),a[-4:].reshape(-1,3),a[:,:4].reshape(-1,3),a[:,-4:].reshape(-1,3)]); c=np.median(b,0); d=np.abs(cv2.GaussianBlur(a,(0,0),.8)-c).max(2); plein=(d>tol).astype(np.uint8)
    if ferme: plein=cv2.morphologyEx(plein,cv2.MORPH_CLOSE,np.ones((ferme,ferme),np.uint8))
    l,n=nd.label(plein==0); bord=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))-{0}; ext=np.isin(l,list(bord)) if not trou else plein==0; m=~ext; l,n=nd.label(nd.binary_opening(m,iterations=2)); 
    if n==0: return None
    t=nd.sum(m,l,range(1,n+1)); k=np.argsort(-t)[:garder]; m2=np.isin(l,[i+1 for i in k if t[i]>mini*t.max()]); m2=nd.binary_dilation(m2,iterations=2)&m; al=cv2.GaussianBlur(m2.astype(np.float32),(0,0),.9); al=np.clip(al*2-.75,0,1); o=np.dstack([a,al*255]).astype(np.uint8); ys,xs=np.where(al>.2); return Image.fromarray(o[ys.min():ys.max()+1,xs.min():xs.max()+1])
def rogner(im): im=im.convert('RGBA'); b=im.getchannel('A').point(lambda v:255 if v>12 else 0).getbbox(); return im.crop(b)
