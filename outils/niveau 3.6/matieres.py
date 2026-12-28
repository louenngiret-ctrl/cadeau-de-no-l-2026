# Matières du refuge (3D) : les textures choisies par Louenn (Poly Haven, CC0), le carrelage, les tapis, le crochet et les planches d'images fabriquées ici.
# Sortie : assets/Le refuge de la déesse/<nom>.webp et « <nom> relief.webp » (rouge, vert : normale ; bleu : rugosité)
import os,sys,math,zipfile,numpy as np,cv2,OpenEXR,shutil,glob
import cairocffi as cairo
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); K=R+'/assets/Le refuge de la déesse'; P="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Refuge de la déesse/Partie 2 3D"; TMP='/home/claude/arch/exr'
rng=np.random.default_rng(3); quoi=set(sys.argv[1:]); tout=not quoi
def ecrire(n,a,q=80): cv2.imencode('.webp',np.clip(a,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])[1].tofile(f'{K}/{n}.webp'); print(n,a.shape[:2],os.path.getsize(f'{K}/{n}.webp')//1024,'Ko')
def exr(p):
    f=OpenEXR.File(p).channels(); k=[c for c in f]; c=f[k[0]].pixels if len(k)==1 else np.dstack([f[x].pixels for x in ('R','G','B')]); return np.asarray(c,np.float32)
if tout or 'bois' in quoi:
    for nom,z in (('lames','plank_flooring_04'),('lambris','wood_plank_wall'),('panneaux','dark_paneled_wood'),('planches usees','worn_planks'),('pin','coated_pine'),('cedre','japanese_cedar_planks'),('planches blanches','white_planks_clean'),('bambou','bamboo_wall'),('briques','stacked_brick_wall'),('ecorce','pine_bark'),('ecorce racine','metasequoia_bark'),('plateau','wood_table')):
        zf=zipfile.ZipFile(glob.glob(f'{P}/Texture/{z}_4k*.zip')[0]); d=cv2.imdecode(np.frombuffer(zf.read(f'textures/{z}_diff_4k.jpg'),np.uint8),1); ecrire(nom,cv2.resize(d,(1024,1024),interpolation=cv2.INTER_AREA),80)
        arm=cv2.imdecode(np.frombuffer(zf.read(f'textures/{z}_arm_4k.jpg'),np.uint8),1); rg=cv2.resize(arm[...,1],(1024,1024),interpolation=cv2.INTER_AREA); f=f'{TMP}/n.exr'; open(f,'wb').write(zf.read(f'textures/{z}_nor_gl_4k.exr')); n=exr(f); n=cv2.resize(n,(1024,1024),interpolation=cv2.INTER_AREA); ecrire(nom+' relief',np.dstack([rg,n[...,1]*255,n[...,0]*255]),82)
if tout or 'repris' in quoi:
    for n in ('dalles','pierre','pierre moussue','terre','velours','jacquard'):
        for s in ('',' relief'): shutil.copy(f"{R}/assets/L'arbre et la bibliothèque/{n}{s}.webp",f'{K}/{n}{s}.webp')
    for n in ('tranches','tranches relief','pages'): shutil.copy(f"{R}/assets/L'arbre et la bibliothèque/{n}.webp",f'{K}/{n}.webp')
    g=cv2.imread('/home/claude/g36/tx/Grass004_2K-PNG/Grass004_2K-PNG_Color.png'); ao=cv2.imread('/home/claude/g36/tx/Grass004_2K-PNG/Grass004_2K-PNG_AmbientOcclusion.png',0); nn=cv2.imread('/home/claude/g36/tx/Grass004_2K-PNG/Grass004_2K-PNG_NormalGL.png'); ro=cv2.imread('/home/claude/g36/tx/Grass004_2K-PNG/Grass004_2K-PNG_Roughness.png',0); z=lambda a:cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA); ecrire('herbe sol',z(g)*(z(ao)[...,None]/255.)**.7,80); n=z(nn); ecrire('herbe sol relief',np.dstack([z(ro),n[...,1],n[...,2]]),80)
def relief(h,f,r):
    h=h.astype(np.float32); w=np.pad(h,8,mode='wrap'); gx=cv2.Sobel(w,cv2.CV_32F,1,0,ksize=3)/8*f; gy=cv2.Sobel(w,cv2.CV_32F,0,1,ksize=3)/8*f; gx=gx[8:-8,8:-8]; gy=gy[8:-8,8:-8]; n=np.dstack([-gx,gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return np.dstack([r*255,(n[...,1]*.5+.5)*255,(n[...,0]*.5+.5)*255])
def bruit(s,e,k=4):
    o=np.zeros((s,s),np.float32); a=1.
    while e>=2 and k: m=max(2,s//e); t=rng.random((m,m)).astype(np.float32); t=np.pad(t,2,mode='wrap'); q=cv2.resize(t,((m+4)*e,(m+4)*e),interpolation=cv2.INTER_CUBIC)[2*e:2*e+s,2*e:2*e+s]; q=cv2.resize(q,(s,s)) if q.shape!=(s,s) else q; o+=a*q; a*=.55; e//=2; k-=1
    return (o-o.min())/(o.max()-o.min())
if tout or 'carrelage' in quoi:   # tomettes et carreaux crème en damier, joints creusés, usure
    S=1024; n=4; c=S//n; yy,xx=np.mgrid[0:S,0:S]; i,j=yy//c,xx//c; u=np.minimum(xx%c,c-1-xx%c); v=np.minimum(yy%c,c-1-yy%c); d=np.minimum(u,v).astype(np.float32); t=rng.random((n,n)).astype(np.float32)[i,j]; ter=((i+j)%2==0)[...,None]; b=bruit(S,128); b2=bruit(S,16,3)
    col=np.where(ter,np.array([70,104,176],np.float32)*(.80+.34*t[...,None]),np.array([188,214,232],np.float32)*(.88+.16*t[...,None])); col=col*(.80+.26*b[...,None]+.12*b2[...,None]); jo=np.clip((d-5)/4,0,1)[...,None]; col=col*jo+np.array([92,104,112])*(.7+.4*b2[...,None])*(1-jo); ecrire('carrelage',col,82)
    ecrire('carrelage relief',relief(np.clip((d-3)/9,0,1)*1.0+b*.25+b2*.10,9,np.clip(.42+.25*b+.4*(1-jo[...,0]),0,1)),82)
# ------------------------------------------------------------ tissus dessinés
def surf(w,h): s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); return s,cairo.Context(s)
def tab(s): return np.frombuffer(s.get_data(),np.uint8).reshape(s.get_height(),s.get_stride()//4,4)[...,:3].astype(np.float32).copy()
hx=lambda s:tuple(int(s[k:k+2],16)/255 for k in (1,3,5))
def tisse(a,f=1.0,lent=1):   # trame de laine : le dessin garde de petits points
    h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; t=.80+.20*np.abs(np.sin(xx*np.pi/3+(yy//4%2)*1.57))*np.abs(np.sin(yy*np.pi/4)); b=cv2.resize(rng.random((h//3+1,w//3+1)).astype(np.float32),(w,h)); g=cv2.resize(rng.random((9,9)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); return a*(t*(.86+.22*b)*(.84+.26*g))[...,None]
def rel_tissu(w,h): yy,xx=np.mgrid[0:h,0:w]; t=np.abs(np.sin(xx*np.pi/3+(yy//4%2)*1.57))*np.abs(np.sin(yy*np.pi/4)); return relief(t.astype(np.float32)+.4*cv2.resize(rng.random((h//3+1,w//3+1)).astype(np.float32),(w,h)),1.6,np.full((h,w),.92,np.float32))
def fleur(c,x,y,r,n,col,coeur,rot=0,long=1.0):
    c.set_source_rgb(*hx(col))
    for i in range(n): a=rot+2*math.pi*i/n; c.save(); c.translate(x+math.cos(a)*r*.58,y+math.sin(a)*r*.58); c.rotate(a); c.scale(r*.50*long,r*.30); c.arc(0,0,1,0,7); c.restore(); c.fill()
    c.set_source_rgb(*hx(coeur)); c.arc(x,y,r*.24,0,7); c.fill()
if tout or 'tapis' in quoi:
    def persan(nom,W,H,fond,bord,creme,acc,acc2,seed):
        s,c=surf(W,H); c.set_source_rgb(*hx(bord)); c.paint(); m=min(W,H)
        def cadre(e,col): c.set_source_rgb(*hx(col)); c.rectangle(e,e,W-2*e,H-2*e); c.fill()
        cadre(m*.022,creme); cadre(m*.040,bord); q=m*.095
        for k,(L,vert) in enumerate(((W,0),(H,1))):   # frise de fleurs du bord
            n=int(L/(m*.085))
            for i in range(n):
                t=(i+.5)*L/n
                for b in (q,(H if not vert else W)-q): x,y=(t,b) if not vert else (b,t); fleur(c,x,y,m*.030,6 if i%2 else 5,creme if i%2 else acc,acc2,i*.7)
        cadre(m*.150,creme); cadre(m*.163,acc2); cadre(m*.176,fond)
        # champ semé de boutehs, médaillon à lobes, écoinçons
        r2=np.random.default_rng(seed)
        for gy in range(int((H-m*.36)/(m*.11))):
            for gx in range(int((W-m*.36)/(m*.11))):
                x=m*.235+gx*m*.11+(gy%2)*m*.055; y=m*.235+gy*m*.11
                if x>W-m*.20 or y>H-m*.20: continue
                fleur(c,x,y,m*.021,5,[acc,creme,acc2][(gx+gy)%3],bord,gx+gy,.9)
        for (cx,cy) in ((m*.176,m*.176),(W-m*.176,m*.176),(m*.176,H-m*.176),(W-m*.176,H-m*.176)):
            c.save(); c.rectangle(m*.176,m*.176,W-m*.352,H-m*.352); c.clip()
            for r,col in ((.23,creme),(.215,bord),(.16,acc),(.145,acc2),(.08,creme)):
                c.set_source_rgb(*hx(col)); c.new_path()
                for i in range(97): a=2*math.pi*i/96; R=m*r*(1+.10*math.cos(a*12)); c.line_to(cx+math.cos(a)*R,cy+math.sin(a)*R)
                c.fill()
            c.restore()
        k=(W/H)**.5
        for r,col,l in ((.335,creme,8),(.32,bord,8),(.265,acc,8),(.25,acc2,8),(.205,creme,16),(.19,fond,16),(.12,creme,8),(.105,acc,8)):
            c.set_source_rgb(*hx(col)); c.new_path()
            for i in range(193): a=2*math.pi*i/192; R=m*r*(1+.09*math.cos(a*l)); c.line_to(W/2+math.cos(a)*R*(k if W>H else 1),H/2+math.sin(a)*R*(1 if W>H else 1/k))
            c.fill()
        for i in range(16): a=2*math.pi*i/16; fleur(c,W/2+math.cos(a)*m*.228*(k if W>H else 1),H/2+math.sin(a)*m*.228*(1 if W>H else 1/k),m*.018,5,creme,bord,a)
        fleur(c,W/2,H/2,m*.075,8,creme,acc2)
        ecrire(nom,tisse(tab(s)),84)
    persan('tapis rouge',1024,768,'#8e3440','#5a1d2c','#ead7b4','#c98a3a','#2f7d86',5); persan('tapis vert',1024,640,'#5f7a4a','#33472f','#eadfbf','#c96f4c','#d6a23e',6); persan('tapis bleu',1024,768,'#2f6f78','#1f3f4c','#ecdcbc','#c65a5a','#d8a84a',7); ecrire('laine relief',rel_tissu(768,768),80)
if tout or 'crochet' in quoi:   # carrés de crochet « granny » cousus ensemble (couvertures) et rosace ronde (poufs)
    PAL=['#c9455c','#e39a3c','#3f8f8f','#f0dfc0','#d9779a','#7da06a','#8a5f9e','#d9643a','#4c79a8','#e8c25a']; S=1024; n=4; s,c=surf(S,S); c.set_source_rgb(*hx('#f3e6cc')); c.paint(); r3=np.random.default_rng(9); hau=np.zeros((S,S),np.float32)
    def point(x,y,r,col):
        c.set_source_rgb(*[min(1,v*(.92+.16*r3.random())) for v in hx(col)]); c.arc(x,y,r,0,7); c.fill(); cv2.circle(hau,(int(x),int(y)),max(1,int(r)),1.,-1,cv2.LINE_AA)
    for i in range(n):
        for j in range(n):
            cx,cy=(i+.5)*S/n,(j+.5)*S/n; co=r3.permutation(9)[:5]
            for k in range(8):
                e=(k+1)*S/n/16.3; col='#f3e6cc' if k==7 else PAL[co[min(4,k//2)]] if k else PAL[co[0]]; m=max(4,(k+1)*4)
                for q in range(m):
                    t=q/m*4; f=int(t); u=(t-f)*2-1; x,y=[(u,-1),(1,u),(-u,1),(-1,-u)][f]; rr=(1-.18*(x*x*y*y)); point(cx+x*e*rr,cy+y*e*rr,S/n/30.,col)
    a=tab(s); hau=cv2.GaussianBlur(hau,(0,0),1.6); ecrire('crochet',a*(.55+.5*hau[...,None]),84); ecrire('crochet relief',relief(hau,7,np.full((S,S),.95,np.float32)),82)
    s,c=surf(768,768); c.set_source_rgb(*hx('#e8d6b4')); c.paint(); hau=np.zeros((768,768),np.float32)
    for k in range(22):
        e=8+k*17.; col=['#c9455c','#c9455c','#f0dfc0','#e39a3c','#e39a3c','#3f8f8f','#3f8f8f','#f0dfc0','#d9779a','#d9779a','#7da06a'][k%11]; m=max(6,int(2*math.pi*e/17))
        for q in range(m): t=2*math.pi*(q+.5*(k%2))/m; c.set_source_rgb(*[min(1,v*(.9+.18*r3.random())) for v in hx(col)]); x,y=384+math.cos(t)*e,384+math.sin(t)*e; c.arc(x,y,10,0,7); c.fill(); cv2.circle(hau,(int(x),int(y)),9,1.,-1,cv2.LINE_AA)
    hau=cv2.GaussianBlur(hau,(0,0),1.8); ecrire('rosace crochet',tab(s)*(.55+.5*hau[...,None]),84); ecrire('rosace crochet relief',relief(hau,7,np.full((768,768),.95,np.float32)),80)
if tout or 'tissus' in quoi:   # cotonnade fleurie (rideaux, coussins) et rayures bohèmes, neutres : la teinte est donnée dans le jeu
    r3=np.random.default_rng(12); s,c=surf(768,768); c.set_source_rgb(*hx('#f0e2d2')); c.paint()
    for k in range(150):
        x,y=r3.random()*768,r3.random()*768; r=14+r3.random()*22; col=['#c8556a','#d98a4a','#5f8f8a','#8a6fa8','#d8a3b4'][k%5]
        for ox in (-768,0,768):
            for oy in (-768,0,768):
                if -50<x+ox<818 and -50<y+oy<818:
                    c.set_source_rgb(*hx('#7f9a6a')); 
                    for q in range(3): c.save(); c.translate(x+ox+math.cos(q*2.1+k)*r*1.1,y+oy+math.sin(q*2.1+k)*r*1.1); c.rotate(q*2.1+k); c.scale(r*.5,r*.18); c.arc(0,0,1,0,7); c.restore(); c.fill()
                    fleur(c,x+ox,y+oy,r,5+k%3,col,'#f1d27a',k)
    ecrire('cotonnade',tisse(tab(s)),84)
    s,c=surf(512,512); y=0; pal=['#c9455c','#f0dfc0','#3f8f8f','#e39a3c','#f0dfc0','#8a5f9e','#d9779a','#f0dfc0','#7da06a','#d9643a']; k=0
    while y<512: h=[22,8,30,14,6,26,18,8][k%8]; c.set_source_rgb(*hx(pal[k%10])); c.rectangle(0,y,512,h); c.fill(); \
        [ (c.set_source_rgb(*hx(pal[(k+3)%10])),c.move_to(i*32,y+h),c.line_to(i*32+16,y+3),c.line_to(i*32+32,y+h),c.fill()) for i in range(16) ] if h>=22 else None; y+=h; k+=1
    ecrire('rayures',tisse(tab(s)),84)
if tout or 'affiche' in quoi:   # l'affiche du refuge : image d'attente, à remplacer par celle de Louenn (portrait 2/3, ex. 800 × 1200)
    W,H=800,1200; s,c=surf(W,H); g=cairo.LinearGradient(0,0,0,H); [g.add_color_stop_rgb(p,*hx(k)) for p,k in ((0,'#141233'),(.45,'#3b2a63'),(.72,'#a8577c'),(1,'#f0a86a'))]; c.set_source(g); c.paint(); r4=np.random.default_rng(4)
    for i in range(190): c.set_source_rgba(1,.93,.72,.3+.7*r4.random()); c.arc(r4.random()*W,r4.random()**1.5*H*.62,.8+2.2*r4.random()**3,0,7); c.fill()
    cx,cy=W/2,H*.40
    for i in range(48): a=2*math.pi*i/48; l=215 if i%2 else 285; c.set_source_rgba(*hx('#f4cf7a'),.55 if i%2 else .85); c.move_to(cx+math.cos(a-.035)*150,cy+math.sin(a-.035)*150); c.line_to(cx+math.cos(a)*l,cy+math.sin(a)*l); c.line_to(cx+math.cos(a+.035)*150,cy+math.sin(a+.035)*150); c.fill()
    for r,k in ((140,'#f7dc97'),(128,'#c98a3a'),(120,'#f4cf7a')): c.set_source_rgb(*hx(k)); c.arc(cx,cy,r,0,7); c.fill()
    c.set_source_rgb(*hx('#2a1f52')); c.new_path(); c.arc(cx,cy,104,.65,5.63); c.arc_negative(cx+40,cy,82,5.35,.93); c.close_path(); c.fill()
    for k,(y,a) in enumerate(((.78,'#5a2f5e'),(.86,'#3a2150'),(.94,'#1c1238'))):
        c.set_source_rgb(*hx(a)); c.move_to(0,H)
        for x in range(0,W+8,8): c.line_to(x,H*y+34*math.sin(x/(130-k*20)+k*2)+14*math.sin(x/47+k))
        c.line_to(W,H); c.fill()
    c.set_source_rgb(*hx('#e2b963')); c.set_line_width(5); c.rectangle(26,26,W-52,H-52); c.stroke(); c.set_line_width(2); c.rectangle(38,38,W-76,H-76); c.stroke()
    ecrire('affiche',tab(s),88)
if tout or 'papiers' in quoi:   # papiers peints : nuit étoilée (salle de l'affiche), petits soleils (bibliothèque)
    N=768; rp=np.random.default_rng(36)
    def soleil(c,x,y,r,n=12,k='#d9a64e',lune=False):
        c.set_source_rgb(*hx(k))
        for i in range(n):
            a=2*math.pi*i/n; l=r*(1.0 if i%2==0 else .78); c.move_to(x+math.cos(a-.13)*r*.52,y+math.sin(a-.13)*r*.52); c.line_to(x+math.cos(a)*l,y+math.sin(a)*l); c.line_to(x+math.cos(a+.13)*r*.52,y+math.sin(a+.13)*r*.52); c.fill()
        c.arc(x,y,r*.44,0,7); c.fill()
    def etoile(c,x,y,r,k,p=4):
        c.set_source_rgb(*hx(k)); c.new_path()
        for i in range(p*2): a=math.pi*i/p-math.pi/2; q=r if i%2==0 else r*.30; c.line_to(x+math.cos(a)*q,y+math.sin(a)*q)
        c.close_path(); c.fill()
    def tuile(f):   # tout motif est répété sur les bords : la tuile se raccorde
        for dx in (-N,0,N):
            for dy in (-N,0,N): f(dx,dy)
    s,c=surf(N,N); c.set_source_rgb(*hx('#1d2350')); c.paint()
    P=[(150,170,46),(530,120,30),(400,430,52),(110,560,34),(640,640,44),(690,350,26),(300,690,24)]
    for i,(x,y,r) in enumerate(P):
        if i in (1,4): tuile(lambda a,b: (c.set_source_rgb(*hx('#d9a64e')),c.new_path(),c.arc(x+a,y+b,r*.8,.75,5.53),c.arc_negative(x+a+r*.32,y+b,r*.62,5.25,1.03),c.close_path(),c.fill()))
        elif i in (0,2): tuile(lambda a,b: soleil(c,x+a,y+b,r,16,'#d9a64e'))
        else: tuile(lambda a,b: etoile(c,x+a,y+b,r,'#e6c27a',4))
    for i in range(46):
        x,y,r=rp.random()*N,rp.random()*N,3+7*rp.random()**2
        if min(math.hypot((x-p[0]+N/2)%N-N/2,(y-p[1]+N/2)%N-N/2)-p[2] for p in P)<16: continue
        tuile(lambda a,b: etoile(c,x+a,y+b,r*1.5,'#c9a05a',4))
    b=cv2.GaussianBlur(np.tile(rp.normal(0,1,(N//4,N//4)).astype(np.float32),(3,3)),(0,0),3)[N//4:N//2,N//4:N//2]; b=cv2.resize(b/b.std(),(N,N)); ecrire('papier nuit',tab(s)*(1+.045*b[...,None]),84)
    s,c=surf(N,N); c.set_source_rgb(*hx('#2b4a3f')); c.paint(); pas=N/4
    for i in range(4):
        for j in range(4):
            x,y=(i+.5*(j%2)+.25)*pas,(j+.5)*pas
            tuile(lambda a,b: soleil(c,x+a,y+b,30,14,'#b98f45')); tuile(lambda a,b: etoile(c,x+a+pas/2,y+b,9,'#8f9c6a',4))
            for sg in (-1,1):
                def f(a,b):
                    c.set_source_rgb(*hx('#5f7a57')); c.set_line_width(3); c.move_to(x+a+sg*20,y+b+44); c.curve_to(x+a+sg*48,y+b+40,x+a+sg*60,y+b+66,x+a+sg*44,y+b+pas*.5); c.stroke()
                    for q in range(3): c.save(); c.translate(x+a+sg*(40+q*7),y+b+50+q*14); c.rotate(sg*(.8+q*.5)); c.scale(1,.42); c.arc(0,0,11,0,7); c.restore(); c.fill()
                tuile(f)
    ecrire('papier soleils',tab(s)*(1+.05*b[...,None]),84)
if tout or 'papiers doux' in quoi:   # salon : rameaux sauge ; chambre d'amis : fleurettes bleues ; bains : zelliges
    N=768; r5=np.random.default_rng(55); b5=bruit(N,64,4)[...,None]
    def tuile5(f):
        for dx in (-N,0,N):
            for dy in (-N,0,N): f(dx,dy)
    def rameau(c,x,y,L,a,col,col2,fl,seed):
        q=np.random.default_rng(seed); c.save(); c.translate(x,y); c.rotate(a); c.set_source_rgb(*hx(col)); c.set_line_width(3.2); c.move_to(0,0); c.curve_to(L*.10,-L*.3,-L*.10,-L*.65,0,-L); c.stroke()
        for i in range(8):
            t=.12+.80*i/7; xx=L*.045*math.sin(t*6); 
            for sg in (-1,1): c.save(); c.translate(xx,-L*t-(6 if sg>0 else 0)); c.rotate(sg*(1.05-.35*t)); c.scale(L*.040*(1.15-.5*t),L*.125*(1.15-.5*t)); c.translate(0,-1); c.arc(0,0,1,0,7); c.restore(); c.set_source_rgb(*hx(col if (i+sg)%3 else col2)); c.fill()
        if fl: fleur(c,0,-L*1.02,L*.13,6,fl,'#f0cf86',seed)
        c.restore()
    for nom,fond,c1,c2,f1,f2 in (('papier rameaux','#c9cfae','#93a37a','#a9b590','#efe6cf','#d9a59a'),('papier fleurettes','#c3d2d3','#8ea9a6','#a4bab4','#f4ecdb','#dba9a6')):
        s,c=surf(N,N); c.set_source_rgb(*hx(fond)); c.paint(); g=N/3
        for i in range(3):
            for j in range(3):
                for h,(ox,oy) in enumerate(((.25,.62),(.75,1.12))): x,y=(i+ox)*g,(j+oy)*g; a=(.32 if (i+j+h)%2 else -.32); tuile5(lambda dx,dy: rameau(c,x+dx,y+dy,118,a,c1,c2,(f1,f2)[h],i*7+j*3+h))
                x,y=(i+.75)*g,(j+.36)*g; tuile5(lambda dx,dy: fleur(c,x+dx,y+dy,13,5,f1,'#e0b265',i+j))
                x,y=(i+.25)*g,(j+.86)*g; tuile5(lambda dx,dy: fleur(c,x+dx,y+dy,9,5,f2,'#f4ecdb',i-j))
        ecrire(nom,tab(s)*(.965+.07*b5),86)
    S=1024; n=8; q=S//n; yy,xx=np.mgrid[0:S,0:S]; i,j=yy//q,xx//q; u=np.minimum(xx%q,q-1-xx%q); v=np.minimum(yy%q,q-1-yy%q); d=np.minimum(u,v).astype(np.float32); t=r5.random((n,n)).astype(np.float32); T=t[i,j][...,None]; pal=np.array([hx(k)[::-1] for k in ('#dfe6da','#b9d2c8','#8fbab3','#6fa3a0','#d8e0d6','#a6c8bf')],np.float32)*255; col=pal[r5.integers(0,6,(n,n))][i,j]*(.93+.12*T); bz=bruit(S,64,5)[...,None]; col=col*(.92+.16*bz); jo=np.clip((d-3)/3,0,1)[...,None]; col=col*jo+np.array([196,206,212],np.float32)*.86*(1-jo); ecrire('zellige',col,84)
    tx=(r5.random((n,n)).astype(np.float32)-.5)[i,j]*(xx%q)/q+(r5.random((n,n)).astype(np.float32)-.5)[i,j]*(yy%q)/q; ecrire('zellige relief',relief(np.clip((d-1)/9,0,1)*.9+tx*1.1+bz[...,0]*.35,7,np.clip(.16+.16*bz[...,0]+.6*(1-jo[...,0]),0,1)),84)
