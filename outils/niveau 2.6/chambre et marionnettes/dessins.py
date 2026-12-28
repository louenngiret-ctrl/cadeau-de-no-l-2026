from PIL import Image,ImageFilter
import numpy as np,cv2
from scipy import ndimage as nd
D="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Chambre de la reine/Nouveau modele 3D + asset/"
F="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Chambre de la reine/Les asset donné par Louenn/Portrait famille, avec cassie au centre.png"
K='/home/claude/depot/assets/La chambre de la reine/'
def S(im,n,q=88): im.save(K+n+'.webp',quality=q,method=6); print(n,im.size)
def parts(f,dil,mini):
    im=Image.open(D+f).convert('RGBA'); a=np.array(im)[:,:,3]; l,n=nd.label(nd.binary_dilation(a>30,iterations=dil)); o=nd.find_objects(l); P=[]
    for i,b in enumerate(o):
        if (a[b]>30).sum()<mini: continue
        m=np.array(im)[b].copy(); m[:,:,3]=np.where(l[b]==i+1,m[:,:,3],0); P.append((b[1].start,b[0].start,Image.fromarray(m)))
    return P
def serre(im):
    a=np.array(im)[:,:,3]>30; y,x=np.nonzero(a); return im.crop((x.min(),y.min(),x.max()+1,y.max()+1))
H=parts('Dessin des héros du carnet.png',9,2000); print(len(H),[(x,y,i.size) for x,y,i in H])
H=sorted(H,key=lambda p:(p[1]>500,p[0])); noms=['soleil','plume','couronne','etoile','luth','dague','arc']; G={}
hm=max(serre(i).height for _,_,i in H)
for (x,y,i),n in zip(H,noms): i=serre(i); G[n]=i; j=i.resize((round(i.width*420/hm),round(i.height*420/hm)),Image.LANCZOS); S(j,'heros '+n)
# la page du carnet : les sept héros en rang, dans l'ordre des socles ; la dernière n'est qu'un contour en pointillés
ordre=['soleil','couronne','plume','luth','dague','etoile','arc']; W,HH=1400,300; P=Image.new('RGBA',(W,HH),(0,0,0,0))
for k,n in enumerate(ordre):
    i=G[n]; e=250/hm; i=i.resize((round(i.width*e),round(i.height*e)),Image.LANCZOS); cx=int(W*(k+.5)/7); x0=cx-i.width//2; y0=HH-20-i.height
    if n!='arc':
        a=np.array(i)[:,:,3].astype(np.float32); c=np.zeros((*a.shape,4),np.uint8); c[:,:,:3]=(46,30,24); r=np.random.RandomState(k); g=cv2.GaussianBlur(r.rand(*a.shape).astype(np.float32),(0,0),1.4); g=(g-g.min())/(g.max()-g.min()); c[:,:,3]=np.clip(a*(.70+.42*g),0,255); P.alpha_composite(Image.fromarray(c),(x0,y0))
    else:
        a=np.array(i)[:,:,3]; m=cv2.copyMakeBorder((a>90).astype(np.uint8),12,12,12,12,cv2.BORDER_CONSTANT); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); C,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); o=np.zeros(m.shape,np.uint8)
        for q in C:
            q=q[:,0].astype(np.float32); 
            if len(q)<60: continue
            q=np.stack([nd.gaussian_filter1d(q[:,0],2,mode='wrap'),nd.gaussian_filter1d(q[:,1],2,mode='wrap')],1); L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
            for s in np.arange(0,L[-1],13): z=q[(L>=s)&(L<s+7.5)]; cv2.polylines(o,[np.round(z*8).astype(np.int32)],False,255,3,cv2.LINE_AA,3)
        c=np.zeros((*o.shape,4),np.uint8); c[:,:,:3]=(46,30,24); c[:,:,3]=o; P.alpha_composite(Image.fromarray(c),(x0-12,y0-12)); Z=Image.fromarray(c); S(Z.resize((round(Z.width*420/250),round(Z.height*420/250)),Image.LANCZOS),'heros arc contour')
S(P,'dessin heros')
for k,(x,y,i) in enumerate(sorted(parts('Griboullis et petit dessin a ajouté dans le carnet a quelques endroits.png',26,900),key=lambda p:(p[1]//250,p[0]))): i=serre(i); i.thumbnail((520,520),Image.LANCZOS); S(i,f'gribouillis {k+1}'); print('   ',x,y)
M=parts('Asset main lecture.png',3,20000); print([(x,y,i.size) for x,y,i in M])
for k,(x,y,i) in enumerate(M): serre(i).save(f'/tmp/lec/main{k}.png')
im=Image.open(D+"Map de tout whippin.png").convert('RGB'); S(im.resize((1280,1040),Image.LANCZOS),'carte de tout whippin',86)
im=Image.open(D+"nouvelle affiche cabaret d ela lune.png").convert('RGB'); S(im.resize((720,1022),Image.LANCZOS),'affiche cabaret',88)
im=Image.open(D+"Photo picnic Cassie & Ayni ( A remplacer de l'ancien cadre.png").convert('RGB'); S(im.resize((1000,875),Image.LANCZOS),'tableau pique nique',88)
im=Image.open(F).convert('RGB'); print(im.size); im.thumbnail((1200,1200),Image.LANCZOS); S(im,'portrait de famille',90)
W=Image.new('RGB',(1700,900),(225,205,170)); x=0
for n in noms: i=Image.open(K+'heros '+n+'.webp'); i.thumbnail((230,300)); W.paste(i,(x,0),i); x+=235
W.paste(P,(0,320),P); y=640; x=0
for k in range(1,8):
    try: i=Image.open(K+f'gribouillis {k}.webp'); i.thumbnail((230,240)); W.paste(i,(x,y),i); x+=240
    except Exception: pass
W.save('/tmp/lec/hh.jpg')
