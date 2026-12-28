"""Images du niveau 2.6 : carnet, portraits, chat en grand, artefact, cuisinier"""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,cv2,json,base64,io,os,re
from scipy import ndimage as nd
K='/home/claude/depot/assets/La chambre de la reine/'; L='/home/claude/louenn/Les asset donné par Louenn/'; CA='/home/claude/louenn/Carnet de cassie/'; os.makedirs(K,exist_ok=True)
def sauver(im,n,q=86,maxi=None):
    if maxi and max(im.size)>maxi: k=maxi/max(im.size); im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
    im.save(K+n+'.webp',quality=q,method=6); print(n,im.size,os.path.getsize(K+n+'.webp')//1024,'ko')
def boites(im,k=8,mini=300,dil=2):
    a=np.array(im)[:,:,3]; s=a[::k,::k]>40; l,n=nd.label(nd.binary_dilation(s,iterations=dil)); return [(b[1].start*k,b[0].start*k,min(im.width,b[1].stop*k),min(im.height,b[0].stop*k)) for b in nd.find_objects(l) if (b[1].stop-b[1].start)*(b[0].stop-b[0].start)>mini]
def serrer(im,seuil=20):
    a=np.array(im)[:,:,3]>seuil; y,x=np.nonzero(a); return im.crop((x.min(),y.min(),x.max()+1,y.max()+1))
# ------------------------------------------------------------ le carnet
def coins(im,r):   # coins arrondis
    m=Image.new('L',(im.width*2,im.height*2),0); ImageDraw.Draw(m).rounded_rectangle((4,4,im.width*2-4,im.height*2-4),r*2,fill=255); im=im.convert('RGBA'); im.putalpha(m.resize(im.size,Image.LANCZOS)); return im
c1=Image.open(CA+'1_premiere_de_couverture.jpg'); c4=Image.open(CA+'2_quatrieme_de_couverture.jpg'); g=np.array(c1.convert('L')); print('bord',g[1240,:20],g[1240,-20:])
cad=(8,8,c1.width-8,c1.height-8); C1=coins(c1.crop(cad),46); C4=coins(c4.crop(cad),46); sauver(C1,'carnet couverture',86,1500); sauver(C4,'carnet dos',84,900); sauver(C1,'carnet ferme',84,520)
p1=Image.open(CA+'page_vierge_1_droite.jpg'); p2=Image.open(CA+'page_vierge_2_gauche.jpg'); sauver(p1,'page droite',84,1300); sauver(p2,'page gauche',84,1300); sauver(Image.open(CA+'5_page_interieure.jpg'),'page lignee',84,1300)
# carnet ouvert, vu de face : deux pages sur la couverture
h=760; w=round(h*1748/2480); O=Image.new('RGBA',(2*w+60,h+50),(0,0,0,0)); d=ImageDraw.Draw(O); d.rounded_rectangle((0,0,O.width-1,O.height-1),18,fill=(92,14,30,255)); O.paste(p2.resize((w,h),Image.LANCZOS),(30,22)); O.paste(p1.resize((w,h),Image.LANCZOS),(30+w,22)); a=np.array(O).astype(np.float32); x=np.arange(O.width)-(30+w); a[:,:,:3]*=(1-.42*np.exp(-np.abs(x)/34))[None,:,None]; O=Image.fromarray(a.astype(np.uint8)); sauver(O,'carnet ouvert',84,900)
# ------------------------------------------------------------ les dessins, au crayon sur la page (le chat est celui de Louenn)
chat=serrer(Image.open(L+'Dessin du petit chat dans le carnet.png').convert('RGBA')); m=np.array(chat)[:,:,3]; sauver(chat,'dessin chat',88,900)
# ------------------------------------------------------------ portraits des souverains
R=Image.open(L+'Tableau des rois numeroté de 1 à 7.png').convert('RGBA'); B={'roi 2':(104,216,1016,1560),'roi 3':(1576,216,2488,1560),'roi 4':(2776,216,3728,1776),'roi 7':(4056,280,4976,1496),'roi 1':(3848,1752,4672,3064),'roi 5 et 6':(288,2008,1968,3288)}
for n,b in B.items():
    im=R.crop(b); a=np.array(im); l,k=nd.label(a[:,:,3]>60); s=nd.sum(np.ones_like(l),l,range(1,k+1)); a[:,:,3]=np.where(l==1+np.argmax(s),a[:,:,3],0); cl=((a[:,:,:3].min(2)>150)|(a[:,:,3]<200)).astype(np.uint8); n2,l2=cv2.connectedComponents(cl); bo=set(np.unique(l2[a[:,:,3]<60])); bl=np.isin(l2,list(bo-{0}))&(cl>0); m=cv2.erode(((a[:,:,3]>128)&~bl).astype(np.uint8),np.ones((15,15),np.uint8));  a[:,:,3]=cv2.GaussianBlur(m*255,(5,5),0); ys,xs=np.nonzero(m); im2=a[:,:,:3].copy(); im2[m==0]=(24,16,10); a[:,:,:3]=im2; sauver(serrer(Image.fromarray(a)),'portrait '+n,86,900)
f=Image.open(L+'Portrait famille, avec cassie au centre.png').convert('RGB'); sauver(f,'portrait famille',88,1100)
# ------------------------------------------------------------ la boîte
BX=Image.open(L+'Asset Boite figurine artefacte.png').convert('RGBA')
for n,b in {'boite figurine':(296,16,1600,912),'boite figurine dos':(1992,16,3304,912),'boite figurine cote':(496,1208,1400,2152),'boite figurine cote 2':(2192,1208,3096,2152)}.items(): sauver(serrer(BX.crop(b)),n,88,1100)
# ------------------------------------------------------------ le chat en grand, avec la lumière du film
D='/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Personnages et ennemis/Sous sol chad city/'
def fantome(im,H):
    im=serrer(im,60); k=H/im.height; im=im.resize((round(im.width*k),H),Image.LANCZOS); P=40; q=Image.new('RGBA',(im.width+2*P,im.height+2*P),(0,0,0,0)); q.paste(im,(P,P)); a=np.array(q).astype(np.float32)/255; al=a[:,:,3]; m=(al>.5).astype(np.uint8); l,n=nd.label(m); s=nd.sum(m,l,range(1,n+1)); m=(l==1+np.argmax(s)).astype(np.uint8); m=nd.binary_fill_holes(m).astype(np.uint8); al=al*cv2.dilate(m,np.ones((3,3),np.uint8))
    rgb=a[:,:,:3]; lu=rgb@np.array([.3,.59,.11],np.float32); lu=np.clip((lu-.10)/.80,0,1); yeux=np.clip((rgb[:,:,1]-rgb[:,:,0]-.18)*3.2,0,1)*m; di=cv2.distanceTransform(m,cv2.DIST_L2,5); bord=np.exp(-di/ (H*.0055))*m; bord2=np.exp(-di/(H*.028))*m; de=cv2.distanceTransform(1-m,cv2.DIST_L2,5); aur=np.exp(-de/(H*.020))*(1-m)
    c=np.stack([.015+.42*lu**1.5,.10+.86*lu**1.15,.055+.60*lu**1.3],2); c+=bord2[:,:,None]*np.array([.02,.30,.16]); c+=bord[:,:,None]*np.array([.25,.85,.50]); c+=yeux[:,:,None]*np.array([.10,.60,.22]); c=np.clip(c,0,1); A=np.clip(al*(.62+.34*lu+.3*bord2+.4*bord),0,1); c=np.where(m[:,:,None]>0,c,np.array([.10,1.,.55])); A=np.where(m>0,A,aur*.34); return Image.fromarray((np.dstack([c,A])*255+.5).astype(np.uint8))
def part(f,b): return Image.open(D+f).convert('RGBA').crop(b)
for f in ('Asset marionette chat fantôme face assis.png','Asset marionette chat fantôme assis.png','Asset marionette chat fantôme dos.png','Asset marionnete chat fantôme vue de côté.png'): im=Image.open(D+f).convert('RGBA'); print(f,im.size,boites(im,8,900))
