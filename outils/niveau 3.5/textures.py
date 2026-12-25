"""Matières et images de la bibliothèque (niveau 3.5) : photos Poly Haven (CC0), planches de musées (domaine public), dessins au trait.
Sortie : assets/L'arbre et la bibliothèque/<nom>.webp et « <nom> relief.webp » (rouge, vert : normale ; bleu : rugosité)."""
import os,sys,math,random,numpy as np,cv2,cairocffi as cairo
from PIL import Image
SRC='/home/claude/src/phz/Textures'; MUS='/home/claude/src/phz/Images de musees'; ici=os.path.dirname(os.path.abspath(__file__)); K=os.path.join(ici,'..','..',"assets","L'arbre et la bibliothèque")
def lire(p,t=1024): im=Image.open(p).convert('RGB'); return np.asarray(im.resize((t,t),Image.LANCZOS) if isinstance(t,int) else im.resize(t,Image.LANCZOS)).astype(np.float32)/255
def ecrire(n,a,q=82): p=os.path.join(K,n+'.webp'); Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p,quality=q,method=5); print(n,a.shape[:2],os.path.getsize(p)//1024,'Ko')
def relief(h,f=1.0,r=None):
    h=np.asarray(h,np.float32)
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3,borderType=cv2.BORDER_REPLICATE)/8*f; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3,borderType=cv2.BORDER_REPLICATE)/8*f; n=np.dstack([-gx,gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,r if r is not None else np.full_like(h,.6)])
def toile(w,h): s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); return s,cairo.Context(s)
def tab(s): a=np.frombuffer(s.get_data(),np.uint8).reshape(s.get_height(),s.get_stride()//4,4).astype(np.float32)/255; return a[...,[2,1,0,3]].copy()
def sur(b,a): return b*(1-a[...,3:])+a[...,:3]
def bruit(w,h,e,g=1):
    r=np.random.RandomState(g); o=np.zeros((h,w),np.float32); k=1.
    while e>=1.5: o+=k*cv2.resize(r.rand(max(2,int(h/e)+2),max(2,int(w/e)+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); e/=2; k*=.55
    return (o-o.min())/(o.max()-o.min())
quoi=sys.argv[1:] or ['matieres','tranches','rosace','tapis','porte','pages','cartes','plan']
if 'matieres' in quoi:
    for n,d,c in (('parquet','herringbone_parquet','diff_2k'),('mosaique','marble_mosaic_tiles','diff_2k'),('planches','dark_wooden_planks','diff_2k'),('vieux bois','old_wood_floor','diff_2k'),('chene','oak_veneer_01','diff_2k'),('jacquard','quatrefoil_jacquard_fabric','diff_2k'),('velours','velour_velvet','diff_2k'),('cuir','brown_leather','albedo_2k'),('pierre moussue','mossy_stone_wall','diff_2k'),('ecorce','bark_brown_02','diff_2k'),('racines','roots','diff_2k'),('terre','excavated_soil_wall','diff_2k')):
        a=lire(f'{SRC}/{d}/{d}_{c}.jpg'); nn=lire(f'{SRC}/{d}/{d}_nor_gl_1k.jpg'); r=lire(f'{SRC}/{d}/{d}_rough_1k.jpg')[...,1]
        if n in ('jacquard','velours','cuir'): g=a.mean(2,keepdims=True); a=np.repeat(g/g.mean()*.5,3,2)   # teinte donnée dans le jeu
        ecrire(n,a,80); ecrire(n+' relief',np.dstack([nn[...,0],nn[...,1],r]),84)
    for n,m in (('pierre','mur'),('dalles','dalles')):
        for s in ('',' relief'): Image.open(f'/tmp/m {m}{s}.webp').convert('RGB').resize((1024,1024),Image.LANCZOS).save(f'{K}/{n}{s}.webp',quality=82,method=5)
OR=(.93,.72,.32)
def soleil(c,x,y,r,n=16,rot=0,long=.55,visage=False):
    for i in range(n):
        a=rot+2*math.pi*i/n; l=r*(1+long*(1 if i%2==0 else .62)); w=math.pi/n*.92; c.move_to(x+math.cos(a-w)*r*1.04,y+math.sin(a-w)*r*1.04)
        if i%2==0: c.line_to(x+math.cos(a)*l,y+math.sin(a)*l)
        else: c.curve_to(x+math.cos(a-w*.2)*r*1.3,y+math.sin(a-w*.2)*r*1.3,x+math.cos(a+w*.5)*r*1.35,y+math.sin(a+w*.5)*r*1.35,x+math.cos(a+w*.1)*l,y+math.sin(a+w*.1)*l)
        c.line_to(x+math.cos(a+w)*r*1.04,y+math.sin(a+w)*r*1.04); c.close_path(); c.fill()
    c.new_path(); c.arc(x,y,r,0,7); c.fill()
def etoile(c,x,y,r,n=5,k=.42,rot=-math.pi/2):
    c.new_path()
    for i in range(2*n): a=rot+math.pi*i/n; q=r if i%2==0 else r*k; c.line_to(x+math.cos(a)*q,y+math.sin(a)*q)
    c.close_path(); c.fill()
def lune(c,x,y,r): c.new_path(); c.arc(x,y,r,.6,5.7); c.arc_negative(x+r*.42,y,r*.78,5.3,.98); c.close_path(); c.fill()
if 'tranches' in quoi:
    random.seed(35); W,H=128,512; cuirs=[lire(f'{SRC}/brown_leather/brown_leather_albedo_2k.jpg').mean(2),lire(f'{SRC}/leather_red_02/leather_red_02_coll1_1k.jpg').mean(2)]; cuirs=[c/cv2.GaussianBlur(c,(0,0),60) for c in cuirs]; nl=lire(f'{SRC}/leather_red_02/leather_red_02_nor_gl_1k.jpg')
    TT=[(.30,.10,.07),(.10,.17,.11),(.09,.12,.22),(.38,.21,.10),(.16,.09,.06),(.46,.33,.18),(.22,.07,.12),(.62,.52,.36),(.12,.20,.21),(.26,.16,.08),(.35,.13,.06),(.07,.07,.08)]
    A=np.zeros((4*H,8*W,3),np.float32); B=np.zeros_like(A)
    for k in range(32):
        t=np.array(TT[k%12] if k<24 else random.choice(TT),np.float32); cx,cy=random.randrange(0,890),random.randrange(0,500); cu=cuirs[k%2][cy:cy+H,cx:cx+W]; v=bruit(W,H,90,k)*.5+.72; col=(t[None,None]*(cu*v)[...,None]).astype(np.float32); hh=np.zeros((H,W),np.float32); s,c=toile(W,H); m,g=toile(W,H); vel=(t.sum()>1.3); nb=random.choice([4,5,5,6]); haut=random.uniform(.10,.16)*H; ys=[haut+(H-2*haut)*i/(nb-1) for i in range(nb)]
        for y in ys: hh+=np.exp(-((np.arange(H)-y)/5.5)**4)[:,None]*1.0
        for y in (6,H-6): hh+=np.exp(-((np.arange(H)-y)/5)**4)[:,None]*.6
        for q in (c,g): q.set_source_rgb(*(OR if not vel else (.36,.16,.08))); q.set_line_width(2.2)
        for y in ys:
            for d in (-11,11): 
                for q in (c,g): q.move_to(0,y+d); q.line_to(W,y+d); q.stroke()
        for q in (c,g):
            for y in (17,H-17): q.move_to(0,y); q.line_to(W,y); q.stroke()
        gap=(ys[1]-ys[0]); lab=random.choice([0,1]) ; lt=random.choice([(.34,.05,.05),(.06,.10,.08),(.05,.06,.12),(.10,.06,.03)])
        y0,y1=ys[lab]+14,ys[lab+1]-14; c.set_source_rgba(*lt,.94); c.rectangle(4,y0,W-8,y1-y0); c.fill(); 
        for q in (c,g):
            q.set_source_rgb(*OR); q.set_line_width(1.6); q.rectangle(9,y0+4,W-18,y1-y0-8); q.stroke(); n=random.choice([2,3]); yy=y0+16
            for l in range(n):
                x=20+random.random()*8; fin=W-20-random.random()*10
                while x<fin: w=random.uniform(3,9); q.set_line_width(random.choice([2.2,2.8])); q.move_to(x,yy); q.line_to(x+random.uniform(-1,1),yy+random.uniform(7,9)); q.stroke(); q.move_to(x,yy+random.choice([0,4,8])); q.line_to(min(fin,x+w*.6),yy+random.choice([0,4,8])); q.stroke(); x+=w+1.5
                yy+=(y1-y0-24)/n
            random_orn=k%7
        for i in range(nb-1):
            if i==lab: continue
            y=(ys[i]+ys[i+1])/2; r=min(gap*.22,20); o=(k*3+i*(k%3))%6
            for q in (c,g):
                q.set_source_rgb(*(OR if not vel else (.36,.16,.08)))
                if o==0: soleil(q,W/2,y,r*.55,12)
                elif o==1: etoile(q,W/2,y,r)
                elif o==2: lune(q,W/2,y,r*.8)
                elif o==3: etoile(q,W/2,y,r,4,.25); q.arc(W/2,y,r*1.15,0,7); q.set_line_width(1.6); q.stroke()
                elif o==4:
                    for a in range(4): q.save(); q.translate(W/2,y); q.rotate(a*math.pi/2+math.pi/4); q.scale(1,.42); q.arc(r*.62,0,r*.5,0,7); q.restore(); q.fill()
                else:
                    q.set_line_width(2)
                    for sx in (-1,1): q.move_to(W/2,y+r); q.curve_to(W/2+sx*r*1.6,y+r*.4,W/2+sx*r*1.4,y-r*1.1,W/2+sx*r*.3,y-r*.5); q.stroke()
        d=tab(s); masque=tab(m)[...,3]; use=np.clip(bruit(W,H,40,k+90)*1.7-.25,0,1); d*=(.45+.55*use)[...,None]; col=sur(col,d); hh=cv2.GaussianBlur(hh,(0,0),1.2); arete=np.clip(cv2.GaussianBlur(hh,(0,0),1)-.55,0,1)*.5*bruit(W,H,12,k+7); col=col*(1-arete[...,None])+np.array([.55,.38,.24])*arete[...,None]*(.6+t.mean()); creux=1-.35*np.clip(cv2.GaussianBlur(hh,(0,0),7)-hh,0,1); col*=creux[...,None]
        x,y=(k%8)*W,(k//8)*H; A[y:y+H,x:x+W]=np.clip(col,0,1); rel=relief(hh*9-masque*1.6*use,1.0,np.clip(.62-.30*masque*use+.1*bruit(W,H,20,k+3)-.05,0,1)); pn=nl[cy:cy+H,cx:cx+W]; rel[...,:2]=np.clip(rel[...,:2]+(pn[...,:2]-.5)*.8,0,1); B[y:y+H,x:x+W]=rel
    ecrire('tranches',A**.98,86); ecrire('tranches relief',B,86)
if 'rosace' in quoi:
    T=1024; s,c=toile(T,T); c.set_source_rgb(.02,.02,.03); c.paint(); m=T/2; P=math.pi; random.seed(4)
    def coul(h): return {'or':(1,.70,.20),'ambre':(1,.46,.10),'rose':(.95,.30,.28),'bleu':(.16,.38,.75),'nuit':(.09,.17,.45),'vert':(.20,.55,.42),'miel':(1,.84,.46)}[h]
    def secteur(r0,r1,a0,a1,co,arc=False):
        v=random.uniform(.72,1.08); q=coul(co); c.new_path(); c.arc(m,m,r1,a0,a1); c.arc_negative(m,m,r0,a1,a0); c.close_path(); g=cairo.RadialGradient(m,m,r0,m,m,r1); g.add_color_stop_rgb(0,*[min(1,x*v*1.15) for x in q]); g.add_color_stop_rgb(1,*[x*v*.8 for x in q]); c.set_source(g); c.fill_preserve(); c.set_source_rgb(.02,.02,.03); c.set_line_width(5); c.stroke()
    for i in range(48): secteur(455,498,i*2*P/48,(i+1)*2*P/48,'nuit' if i%2 else 'bleu')
    for i in range(32): secteur(372,455,i*2*P/32,(i+1)*2*P/32,['bleu','vert','nuit','rose'][i%4])
    for i in range(24): secteur(268,372,i*2*P/24,(i+1)*2*P/24,'nuit')
    for i in range(24):
        a=2*P*i/24; l=445 if i%2==0 else 350; w=P/24*(1.0 if i%2==0 else .8); c.new_path(); c.move_to(m+math.cos(a-w)*205,m+math.sin(a-w)*205); c.line_to(m+math.cos(a)*l,m+math.sin(a)*l); c.line_to(m+math.cos(a+w)*205,m+math.sin(a+w)*205); c.close_path(); g=cairo.RadialGradient(m,m,200,m,m,l); q=coul('miel' if i%2==0 else 'ambre'); g.add_color_stop_rgb(0,*q); g.add_color_stop_rgb(1,*[x*.8 for x in coul('ambre')]); c.set_source(g); c.fill_preserve(); c.set_source_rgb(.02,.02,.03); c.set_line_width(6); c.stroke(); c.move_to(m+math.cos(a)*205,m+math.sin(a)*205); c.line_to(m+math.cos(a)*l,m+math.sin(a)*l); c.set_line_width(2.5); c.stroke()
    for i in range(16): secteur(120,205,i*2*P/16+.1,(i+1)*2*P/16+.1,'or' if i%2 else 'miel')
    for i in range(8): secteur(52,120,i*2*P/8,(i+1)*2*P/8,'ambre' if i%2 else 'or')
    c.arc(m,m,52,0,7); c.set_source_rgb(1,.93,.72); c.fill_preserve(); c.set_source_rgb(.02,.02,.03); c.set_line_width(7); c.stroke()
    for i in range(16): a=2*P*i/16+P/16; c.set_source_rgb(1,.9,.6); etoile(c,m+math.cos(a)*413,m+math.sin(a)*413,17)
    c.set_source_rgb(.16,.11,.06); c.set_line_width(26); c.arc(m,m,503,0,7); c.stroke(); c.set_source_rgb(.55,.38,.16); c.set_line_width(5); c.arc(m,m,494,0,7); c.stroke()
    a=tab(s)[...,:3]; g=bruit(T,T,60,9)*.5+.72; a*=g[...,None]; yy,xx=np.mgrid[0:T,0:T]; dd=np.hypot(xx-m,yy-m); a[dd>510]=0; ecrire('rosace',a,86)
if 'tapis' in quoi:
    W,H=1024,1024; s,c=toile(W,H); P=math.pi; vert=(.055,.135,.125); bord=(.30,.055,.05); creme=(.80,.68,.47); orr=(.72,.52,.22); bleu=(.10,.20,.30)
    c.set_source_rgb(*bord); c.paint(); c.set_source_rgb(*orr)
    for i in range(0,W,16): 
        for y in (0,H-14): c.rectangle(i,y,7,14); c.fill()
    for d,w,q in ((26,5,orr),(38,2,creme),(130,5,orr),(142,2,creme)): c.set_source_rgb(*q); c.set_line_width(w); c.rectangle(d,d,W-2*d,H-2*d); c.stroke()
    c.set_source_rgb(*vert); c.rectangle(146,146,W-292,H-292); c.fill()
    def volute(x,y,r,sens,a0=0,t=1.0):
        c.new_path(); 
        for i in range(60): a=a0+sens*i*.145; q=r*(1-i/62)**1.15; c.line_to(x+math.cos(a)*q,y+math.sin(a)*q)
        c.set_line_width(3.6*t); c.stroke()
        for i in (6,18,30): a=a0+sens*i*.145; q=r*(1-i/62)**1.15; px,py=x+math.cos(a)*q,y+math.sin(a)*q; c.save(); c.translate(px,py); c.rotate(a+sens*.6); c.scale(1,.38); c.arc(r*.16,0,r*.17,0,7); c.restore(); c.fill()
    n=9; pas=(W-180)/n                                               # frise de bordure
    for i in range(n):
        for cote in range(4):
            c.save(); c.translate(W/2,H/2); c.rotate(cote*P/2); x=-W/2+90+pas*(i+.5); y=-H/2+84; c.set_source_rgb(*creme); 
            if i%2==0: soleil(c,x,y,13,12); c.set_source_rgb(*bord); c.arc(x,y,6,0,7); c.fill()
            else: c.set_source_rgb(*orr); volute(x-17,y,24,1,P*.9,.8); volute(x+17,y,24,-1,P*.1,.8)
            c.restore()
    for k in range(8):                                               # champ : rinceaux en huit symétries
        c.save(); c.translate(W/2,H/2); 
        if k>=4: c.scale(-1,1)
        c.rotate((k%4)*P/2); c.set_source_rgb(*orr); volute(135,-272,74,1,-.4); volute(262,-300,52,-1,2.6,.9); volute(52,-318,34,-1,1.2,.8); c.set_source_rgb(*creme); volute(215,-215,58,1,2.2,.9); volute(306,-306,28,1,0,.7)
        c.set_source_rgb(*bord); 
        for (x,y,r) in ((135,-272,12),(262,-300,9),(215,-215,10)): c.arc(x,y,r,0,7); c.fill()
        c.restore()
    c.set_source_rgb(*bord); c.arc(W/2,H/2,238,0,7); c.fill(); c.set_source_rgb(*orr); c.set_line_width(6); c.arc(W/2,H/2,238,0,7); c.stroke(); c.set_source_rgb(*creme); c.set_line_width(2); c.arc(W/2,H/2,226,0,7); c.stroke(); c.set_source_rgb(*orr); soleil(c,W/2,H/2,122,32,0,.72); c.set_source_rgb(*creme); soleil(c,W/2,H/2,84,16,P/16,.42); c.set_source_rgb(*vert); c.arc(W/2,H/2,80,0,7); c.fill(); c.set_source_rgb(*creme); etoile(c,W/2,H/2,70,8,.45)
    a=tab(s)[...,:3]; yy,xx=np.mgrid[0:H,0:W]; tr=.5+.25*np.sin(xx*P/2)*np.sin(yy*P/2); u=bruit(W,H,200,5); a=cv2.GaussianBlur(a,(0,0),.8); a=a*(.80+.28*u)[...,None]*(.90+.2*tr)[...,None]; r=np.random.RandomState(1).rand(H,W).astype(np.float32); a*=(.93+.14*cv2.GaussianBlur(r,(3,1),0))[...,None]; ecrire('tapis',a,86); ecrire('tapis relief',relief((tr+r*.4).astype(np.float32)*.9+a.mean(2)*2,1,np.full((H,W),.95,np.float32)),70)
if 'porte' in quoi:
    W,H=1024,1112; s,c=toile(W,H); P=math.pi; h=np.zeros((H,W),np.float32); m=W/2; cy=int(H*.52)
    def couche(f,v,flou=1.4):
        global h
        s,c=toile(W,H); c.set_source_rgb(1,1,1); f(c); a=tab(s)[...,3]; h=h*(1-a)+a*v if v is not None else h; return cv2.GaussianBlur(a,(0,0),flou)
    couche(lambda c:(c.paint()),3)
    def panneaux(c):
        for x in (60,m+34):
            for (y0,y1) in ((90,300),(H-300,H-80)): c.rectangle(x,y0,m-94,y1-y0); c.fill()
    couche(panneaux,0)
    def tables(c):
        for x in (60,m+34):
            for (y0,y1) in ((90,300),(H-300,H-80)): c.rectangle(x+34,y0+34,m-94-68,y1-y0-68); c.fill()
    couche(tables,2.4)
    orm=np.zeros((H,W),np.float32)
    def ferrures(c):
        for y in (330,H-330):
            for sx in (-1,1):
                c.save(); c.translate(m+sx*(m-20),y); c.scale(-sx,1); c.move_to(0,-22); c.line_to(230,-13); c.curve_to(262,-60,320,-46,300,-12); c.line_to(346,0); c.line_to(300,12); c.curve_to(320,46,262,60,230,13); c.line_to(0,22); c.close_path(); c.fill(); c.restore()
        for i in range(17):
            y=40+i*(H-80)/16
            for x in (22,W-22): c.arc(x,y,9,0,7); c.fill()
    orm=np.maximum(orm,couche(ferrures,5.2))
    orm=np.maximum(orm,couche(lambda c:(c.new_path(),c.arc(m,cy,250,0,7),c.fill()),5)); couche(lambda c:(c.arc(m,cy,232,0,7),c.fill()),3.4); couche(lambda c:soleil(c,m,cy,120,32,0,.78),6.4); couche(lambda c:(c.arc(m,cy,118,0,7),c.fill()),5); couche(lambda c:soleil(c,m,cy,70,16,P/16,.5),7.5); couche(lambda c:(c.arc(m,cy,58,0,7),c.fill()),6)
    def ast(c):
        for i in range(16): a=2*P*i/16+P/16; etoile(c,m+math.cos(a)*222,cy+math.sin(a)*222,9)
    couche(ast,6)
    h2=cv2.GaussianBlur(h,(0,0),2.2); fente=np.exp(-((np.arange(W)-m)/3.2)**2)[None]*6; h2-=fente; serr=couche(lambda c:(c.arc(m,cy-10,17,0,7),c.fill(),c.move_to(m-9,cy),c.line_to(m+9,cy),c.line_to(m+15,cy+44),c.line_to(m-15,cy+44),c.close_path(),c.fill()),None); h2-=serr*7
    bois=np.rot90(lire(f'{SRC}/dark_wooden_planks/dark_wooden_planks_diff_2k.jpg',1112))[:H,:W]; bois=bois/bois.mean()*np.array([.17,.085,.045]); bn=bruit(W,H,60,8); o=np.array(OR)*(.42+.35*bn)[...,None]; col=bois*(1-orm[...,None])+o*orm[...,None]; occ=np.clip(1-.16*np.clip(cv2.GaussianBlur(h2,(0,0),9)-h2,0,6),.25,1); col*=occ[...,None]*(1-serr[...,None]*.9); ecrire('porte nord',col**.92,88); ecrire('porte nord relief',relief(h2*2.6+bn*1.2,1.0,np.clip(.62-.34*orm+.1*bn,0,1)),86)
if 'pages' in quoi:
    W,H=1024,704; p=lire(f'{MUS}/Papiers anciens/Old paper4.jpg',(512,704)); a=np.concatenate([p,p[:,::-1]],1); a=a/a.mean((0,1))*np.array([.80,.69,.50]); s,c=toile(W,H); random.seed(9); enc=(.20,.11,.06)
    def ligne(x0,x1,y,t=1):
        x=x0
        while x<x1-6:
            w=random.uniform(9,34); c.new_path(); c.move_to(x,y); q=x
            while q<min(x+w,x1): c.rel_curve_to(1.5,-random.uniform(3,9)*t,2.4,random.uniform(0,7)*t,random.uniform(3,5),random.uniform(-1,1)); q+=4
            c.set_line_width(random.uniform(1.1,1.7)); c.stroke(); x+=w+random.uniform(5,8)
    for g in (0,1):
        X0=70+g*478; X1=X0+400
        for i in range(23):
            y=92+i*23.5
            if g==0 and i<4: x0=X0+104
            elif g==1 and 6<i<17: continue
            else: x0=X0
            c.set_source_rgba(*enc,.85); ligne(x0,X1-(random.random()*60 if i%6==5 else 0),y)
    c.set_source_rgb(.45,.08,.06); c.rectangle(72,70,88,92); c.fill(); c.set_source_rgb(*OR); soleil(c,116,116,20,16); c.set_line_width(3); c.rectangle(77,75,78,82); c.stroke(); cx,cy=748,360; c.set_source_rgba(*enc,.9)
    for r in (96,88,58,30): c.new_path(); c.arc(cx,cy,r,0,7); c.set_line_width(1.6); c.stroke()
    c.set_source_rgb(.62,.40,.12); soleil(c,cx,cy,16,16); c.set_source_rgba(*enc,.9)
    for i in range(12): b=i*math.pi/6; c.move_to(cx+math.cos(b)*58,cy+math.sin(b)*58); c.line_to(cx+math.cos(b)*96,cy+math.sin(b)*96); c.stroke(); etoile(c,cx+math.cos(b+.26)*73,cy+math.sin(b+.26)*73,6)
    a=sur(a,tab(s)); xx=np.abs(np.arange(W)-W/2)/W; a*=(1-.55*np.exp(-(xx/.035)**1.2))[None,:,None]; ecrire('pages',a,84)
if 'cartes' in quoi:
    C=f'{MUS}/Cartes du ciel/Cellarius Harmonia Macrocosmica - '
    for i,n in enumerate(('Corporum Coelestium Magnitudines','Scenographia Systematis Copernicani','Planisphaerium Arateum')): ecrire(f'carte {i+1}',lire(C+n+'.jpg',(1024,864))*np.array([.92,.86,.74]),80)
    im=Image.open(C+'Haemisphaerium Stellatum Boreale Antiquum.jpg').convert('RGB'); w,hh=im.size; k=w/375; b=np.asarray(im.crop((int(52*k),int(19*k),int(326*k),int(293*k))).resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255
    L=b.mean(2); L=L/np.clip(cv2.GaussianBlur(L,(0,0),70)*1.05,.2,1.2); e=np.clip((1.0-L)*1.9,0,1)[...,None]; sat=(b.max(2)-b.min(2))[...,None]; fond=np.array([.025,.055,.115])*(.7+.7*bruit(1024,1024,240,3))[...,None]; fig=np.array([.93,.70,.34])*(.55+.55*L[...,None])*(1-np.clip(sat*1.6,0,.75))+b*np.clip(sat*1.6,0,.75); a=fond*(1-e)+fig*e*.9; r=np.random.RandomState(2); s,c=toile(1024,1024); c.set_source_rgb(1,.86,.55)
    for i in range(260): q=r.rand()**.5*500; t=r.rand()*6.28; etoile(c,512+math.cos(t)*q,512+math.sin(t)*q,r.rand()*4+1.6,5)
    a=sur(a,tab(s)*.9); ecrire('fresque',a,86)
    s,c=toile(1024,900); c.set_source_rgb(.018,.042,.085); c.paint(); c.set_source_rgb(.85,.62,.28)
    for d,l in ((22,6),(38,2),(60,2)): c.set_line_width(l); c.rectangle(d,d,1024-2*d,900-2*d); c.stroke()
    for i in range(420): x,y=r.rand()*900+62,r.rand()*776+62; etoile(c,x,y,r.rand()**3*9+2,5 if r.rand()<.8 else 8)
    c.set_line_width(2)
    for i in range(16): 
        x,y=r.rand()*820+100,r.rand()*700+100
        for j in range(4): X,Y=x+r.randn()*70,y+r.randn()*60; X,Y=min(950,max(74,X)),min(826,max(74,Y)); c.move_to(x,y); c.line_to(X,Y); c.stroke(); etoile(c,X,Y,8,8,.5); x,y=X,Y
    g=tab(s)[...,:3]; d=cv2.resize(a,(620,620),interpolation=cv2.INTER_AREA); yy,xx=np.mgrid[0:620,0:620]; mk=np.clip((306-np.hypot(xx-310,yy-310))/3,0,1)[...,None]; g[140:760,202:822]=g[140:760,202:822]*(1-mk)+d*mk; s,c=toile(1024,900); c.set_source_rgb(.90,.66,.30); c.set_line_width(9); c.arc(512,450,308,0,7); c.stroke(); c.set_line_width(2); c.arc(512,450,320,0,7); c.stroke(); ecrire('ciel',sur(g,tab(s))*(.8+.3*bruit(1024,900,200,6))[...,None],86)
