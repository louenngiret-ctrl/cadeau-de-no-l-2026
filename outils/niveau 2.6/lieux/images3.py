"""Le chat de face en grand : corps, tête fermée, tête qui miaule (pièces de Louenn), recalées sur son modèle assemblé"""
src=open('images2.py').read().split("V={'chat face'")[0]; exec(src)
f='Asset marionette chat fantôme face assis.png'; M=part(f,(2712,568,4488,2784)); a=np.array(M)
def gris(im): q=np.array(im).astype(np.float32); return (q[:,:,:3].mean(2)*q[:,:,3]/255).astype(np.float32)
def caler(P,zone,ks):
    b=(-1,); g=gris(M.crop(zone)); r=.25; g=cv2.resize(g,None,fx=r,fy=r,interpolation=cv2.INTER_AREA)
    for k in ks:
        t=gris(P); t=cv2.resize(t,None,fx=r*k,fy=r*k,interpolation=cv2.INTER_AREA)
        if t.shape[0]>=g.shape[0] or t.shape[1]>=g.shape[1]: continue
        m=cv2.matchTemplate(g,t,cv2.TM_CCOEFF_NORMED); _,v,_,l=cv2.minMaxLoc(m)
        if v>b[0]: b=(v,k,int(l[0]/r)+zone[0],int(l[1]/r)+zone[1])
    return b
tf=serrer(part(f,(520,600,1064,1176)),60); to=serrer(part(f,(1144,600,1696,1176)),60); co=serrer(part(f,(328,1288,1232,2128)),60); W0,H0=M.size
ks=np.arange(.9,2.2,.03); bt=caler(tf,(0,0,1300,1200),np.arange(1.2,1.5,.01)); bo=caler(co,(0,0,W0,H0),ks); print('tête',bt,'corps',bo,M.size,tf.size,to.size,co.size)
def pose(P,k,x,y): c=Image.new('RGBA',(W0,H0),(0,0,0,0)); c.paste(P.resize((round(P.width*k),round(P.height*k)),Image.LANCZOS),(x,y)); return c
T0=pose(tf,*bt[1:]); T1=pose(to,bt[1],bt[2]+round((tf.width-to.width)*bt[1]/2),bt[3]); C0=pose(co,*bo[1:])
m=np.array(T0)[:,:,3]; m=cv2.dilate((m>30).astype(np.uint8),np.ones((41,41)))>0; bas=bt[3]+tf.height*bt[1]*.93
q=a.copy(); c=np.array(C0); yy=np.arange(H0)[:,None]; z=m&(yy<bas+60); q[z]=np.where(c[z][:,3:]>40,c[z],0); corps=Image.fromarray(q)
# même cadre pour les trois : le shader les superpose
def meme(im,H=980):
    k=H/H0; P=40; w=round(W0*k); z=im.resize((w,H),Image.LANCZOS); g=Image.new('RGBA',(w+2*P,H+2*P),(0,0,0,0)); g.paste(z,(P,P)); return g
def fant2(im,H=980,bas=None):   # la même lumière que fantome(), sans recadrer
    z=meme(im,H); aa=np.array(z).astype(np.float32)/255; al=aa[:,:,3]; m=(al>.5).astype(np.uint8); l,n=nd.label(m); s=nd.sum(m,l,range(1,n+1)); m=(l==1+np.argmax(s)).astype(np.uint8); m=nd.binary_fill_holes(m).astype(np.uint8); al=al*cv2.dilate(m,np.ones((3,3),np.uint8)); rgb=aa[:,:,:3]; lu=rgb@np.array([.3,.59,.11],np.float32); lu=np.clip((lu-.10)/.80,0,1); ye=np.clip((rgb[:,:,1]-rgb[:,:,0]-.18)*3.2,0,1)*m; di=cv2.distanceTransform(m,cv2.DIST_L2,5); bord=np.exp(-di/(H*.0055))*m; b2=np.exp(-di/(H*.028))*m; de=cv2.distanceTransform(1-m,cv2.DIST_L2,5); aur=np.exp(-de/(H*.020))*(1-m)
    if bas: yy2=np.arange(z.height)[:,None]; yb=40+bas*H/H0; f=np.clip((yb-34-yy2)/60,0,1); bord=bord*f; b2=b2*f; aur=aur*f; al=al*np.clip((yb-6-yy2)/26,0,1)
    c=np.stack([.015+.42*lu**1.5,.10+.86*lu**1.15,.055+.60*lu**1.3],2)+b2[:,:,None]*np.array([.02,.30,.16])+bord[:,:,None]*np.array([.25,.85,.50])+ye[:,:,None]*np.array([.10,.60,.22]); c=np.clip(c,0,1); A=np.clip(al*(.80+.20*lu+.3*b2+.4*bord),0,1); c=np.where(m[:,:,None]>0,c,np.array([.10,1.,.55])); A=np.where(m>0,A,aur*.34); return Image.fromarray((np.dstack([c,A])*255+.5).astype(np.uint8))
bh=bt[3]+tf.height*bt[1]; bh2=bt[3]+to.height*bt[1]; R=[fant2(corps,820),fant2(T0,820,bh),fant2(T1,820,bh2)]
for n,i in zip(('chat corps','chat tete','chat miaule'),R): sauver(i,n,86)
P=Image.new('RGB',(R[0].width*3,R[0].height),(12,14,22))
for i,t in enumerate((None,1,2)):
    P.paste(R[0],(i*R[0].width,0),R[0])
    if t: P.paste(R[t],(i*R[0].width,8 if t==1 else 0),R[t])
P.thumbnail((1600,900)); P.save('/tmp/chat3.jpg',quality=88); print('pivot tête',(bt[2]+tf.width*bt[1]/2)/W0,(bas)/H0)
