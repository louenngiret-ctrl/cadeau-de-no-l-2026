from PIL import Image,ImageDraw,ImageFilter
import numpy as np,math
K='/home/claude/depot/assets/La chambre de la reine/'; L,H=560,1080
dam=Image.open(K+'damas.webp').convert('L'); dam=dam.resize((520,int(520*dam.height/dam.width)),Image.LANCZOS); D=np.array(dam).astype(np.float32); D=np.tile(D,(math.ceil(H/D.shape[0]),2))[:H,:L]; D=(D-D.mean())/D.std()
def fait(nom,fond,or_=(214,164,82)):
    m=Image.new('L',(L*2,H*2),0); d=ImageDraw.Draw(m); P=[(40,60),(L*2-40,60),(L*2-40,H*2-60)]+[(L+ (L-40)*.5,H*2-250),(L,H*2-70),(L-(L-40)*.5,H*2-250)]+[(40,H*2-60)]; d.polygon(P,fill=255); b=m.filter(ImageFilter.MinFilter(9))
    a=np.zeros((H,L,3),np.float32)+np.array(fond,np.float32); a*=(1+.20*np.clip(D,-1.5,1.5))[...,None]; x=np.linspace(0,1,L)[None,:]; y=np.linspace(0,1,H)[:,None]; pl=1+.16*np.sin(x*19+1.2*np.sin(y*4))*(.35+.65*y)+.06*np.sin(x*43+y*5); a*=pl[...,None]
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA'); g=Image.new('RGBA',(L*2,H*2),(0,0,0,0)); q=ImageDraw.Draw(g); C=or_+(255,); q.line(P+[P[0]],fill=C,width=46,joint='curve'); I=[(92,112),(L*2-92,112),(L*2-92,H*2-190),(L+(L-40)*.5,H*2-345),(L,H*2-165),(L-(L-40)*.5,H*2-345),(92,H*2-190)]; q.line(I+[I[0]],fill=C,width=9,joint='curve')
    cx,cy,r=L,H*.86,235
    def disque(c,R,f): q.ellipse((c[0]-R,c[1]-R,c[0]+R,c[1]+R),fill=f)
    e=Image.new('L',(L*2,H*2),0); w=ImageDraw.Draw(e); w.ellipse((cx-r,cy-r,cx+r,cy+r),fill=255); w.ellipse((cx-r*.74+72,cy-r*.98,cx+r*.98+72,cy+r*.74),fill=0); g.paste(C,(0,0),e)   # le croissant
    for k,(sx,sy,R) in enumerate([(cx+92,cy-40,52),(cx+185,cy+118,26),(cx+20,cy+92,20)]): q.polygon([(sx+(R if j%2==0 else R*.40)*math.sin(j*math.pi/5),sy-(R if j%2==0 else R*.40)*math.cos(j*math.pi/5)) for j in range(10)],fill=C)
    X,Y=cx,cy-r-120; q.polygon([(X-150,Y+60),(X-170,Y-70),(X-85,Y-5),(X,Y-110),(X+85,Y-5),(X+170,Y-70),(X+150,Y+60)],fill=C); q.rectangle((X-150,Y+70,X+150,Y+92),fill=C); [disque(p,13,C) for p in [(X-170,Y-80),(X,Y-122),(X+170,Y-80)]]
    g=g.resize((L,H),Image.LANCZOS); G=np.array(g).astype(np.float32); G[:,:,:3]*=(pl*(1+.10*np.sin(np.arange(H)[:,None]*1.1+np.arange(L)[None,:]*1.1)))[...,None]; om=Image.fromarray(np.clip(G[:,:,3]*.45,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)); im.paste((8,6,14,255),(3,4),om); im.alpha_composite(Image.fromarray(np.clip(G,0,255).astype(np.uint8)))
    im.putalpha(m.resize((L,H),Image.LANCZOS)); d=ImageDraw.Draw(im)   # la frange
    n=np.array(im); base=[max(np.nonzero(n[:,c,3]>128)[0],default=0) for c in range(L)]
    for c in range(24,L-24,5): d.line([(c,base[c]-3),(c+1,base[c]+20+5*math.sin(c*.9))],fill=tuple(int(v*(.72+.28*math.sin(c*2.3))) for v in or_)+(255,),width=3)
    im.save(K+nom+'.webp',quality=90); return im
a=fait('banniere nuit',(30,38,92)); b=fait('banniere pourpre',(118,20,40)); W=Image.new('RGB',(L*2,H),(150,140,150)); W.paste(a,(0,0),a); W.paste(b,(L,0),b); W.resize((L,H//2)).save('/tmp/ban.jpg')
