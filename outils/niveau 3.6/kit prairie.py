# Kit 2D de la prairie souterraine : objets de Louenn détourés, cerisiers, fond, sol, terriers, voûte
import cv2,numpy as np,os,sys,glob
A="/home/claude/depot/assets"; OUT=A+"/Le refuge de la déesse"; P="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Refuge de la déesse/Partie 1 2D/asset Photo image du jeu"; F=A+"/Forêt de Brocèlyendeux"; TR=A+"/La traversée de la forêt"; SS=A+"/Sous-sols de Chad City"
rng=np.random.default_rng(36)
def lire(p):
    im=cv2.imdecode(np.fromfile(p,np.uint8),cv2.IMREAD_UNCHANGED); 
    return im if im.shape[2]==4 else cv2.cvtColor(im,cv2.COLOR_BGR2BGRA)
def ecrire(n,im,q=86):
    if im.shape[2]==4:   # la couleur des bords ne doit pas noircir
        pass
    cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tofile(f'{OUT}/{n}.webp'); print(n,im.shape[1],im.shape[0],os.path.getsize(f'{OUT}/{n}.webp')//1024,'Ko')
def reduire(im,h=None,w=None):
    k=(h/im.shape[0]) if h else w/im.shape[1]; pm=im.astype(np.float32); pm[...,:3]*=pm[...,3:]/255; pm=cv2.resize(pm,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); a=np.clip(pm[...,3:],0,255); pm[...,:3]=np.where(a>0,pm[...,:3]*255/np.maximum(a,1),0); return np.concatenate([np.clip(pm[...,:3],0,255),a],-1).astype(np.uint8)
def objets(f,mini=9000):
    im=lire(f'{P}/{f}'); m=(im[...,3]>14).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); n,l,s,c=cv2.connectedComponentsWithStats(m,8); L=[]
    for i in range(1,n):
        x,y,w,h,a=s[i]
        if a<mini: continue
        q=im[y:y+h,x:x+w].copy(); q[l[y:y+h,x:x+w]!=i]=0; L.append((x,y,q))
    return L
def nuit(im,sat=.92,lum=1.):   # étalonnage commun : un peu plus doux, tiré vers la lumière de la grotte
    f=im[...,:3].astype(np.float32); g=f.mean(-1,keepdims=True); f=(g+(f-g)*sat)*lum; im=im.copy(); im[...,:3]=np.clip(f,0,255); return im
quoi=set(sys.argv[1:]); tout=not quoi
if tout or 'objets' in quoi:
    L=sorted(objets('Tante et theiere geant.png'),key=lambda t:t[0]); print([(t[0],t[1],t[2].shape) for t in L])
    th=[t for t in L if t[0]<1900]; x0=min(t[0] for t in th); y0=min(t[1] for t in th); x1=max(t[0]+t[2].shape[1] for t in th); y1=max(t[1]+t[2].shape[0] for t in th); C=lire(f'{P}/Tante et theiere geant.png')[y0:y1,x0:x1]; ecrire('maison theiere',nuit(reduire(C,h=760)))
    ecrire('tente boheme',nuit(reduire(max((t for t in L if t[0]>1900),key=lambda t:t[2].size)[2],h=620)))
    L=sorted(objets('cabane à insecte.png',20000),key=lambda t:(t[1]>1300,t[0])); 
    for i,t in enumerate(L): ecrire(f'hotel insectes {i+1}',nuit(reduire(t[2],h=min(560,t[2].shape[0]*560//1300))))
    k=max(objets('kiosque.png'),key=lambda t:t[2].size)[2]; k=k.astype(np.float32); b=k[...,0]-k[...,2]; w=np.clip((b-12)/60,0,1)[...,None]; g=k[...,:3].mean(-1,keepdims=True); k[...,:3]=k[...,:3]*(1-w)+np.concatenate([g*.62+26,g*.42+12,g*.40+16],-1)*w; ecrire('kiosque',reduire(np.clip(k,0,255).astype(np.uint8),h=1000))
    ecrire('pont',nuit(reduire(max(objets('petit pont en pierre.png'),key=lambda t:t[2].size)[2],w=1080))); s=max(objets('stèle de projection.png'),key=lambda t:t[2].size)[2]; ecrire('stele',reduire(s,h=820)); ecrire('table et chaises',nuit(reduire(max(objets('table et chaise sous kiosque.png'),key=lambda t:t[2].size)[2],h=420)))
    for i,t in enumerate(sorted(objets('theiere.png',30000),key=lambda t:t[0])): ecrire(['tasse geante','tasse et soucoupe','theiere'][i],nuit(reduire(t[2],h=420)))
    for i,t in enumerate(sorted(objets('tante divers.png',30000),key=lambda t:(t[1]>1400,t[0]))): ecrire(f'tente {i+1}',nuit(reduire(t[2],h=min(640,int(t[2].shape[0]*.62)))))
if tout or 'cerisiers' in quoi:
    for i,(n,h) in enumerate([('arbre proche 06',900),('arbre loin 08',620),('arbre proche 05',860),('arbre loin 13',600),('arbre loin 14',620),('arbre loin 07',860),('arbre loin 15',620)]):
        im=reduire(lire(f'{F}/{n}.webp'),h=h).astype(np.float32); hs=cv2.cvtColor(np.clip(im[...,:3],0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); hh=hs[...,0]; feu=np.clip((hs[...,1]-34)/40,0,1)*((hh>5)&(hh<95)); H=im.shape[0]; yy=np.arange(H)[:,None]/H
        base=np.clip((.80-yy)/.10,0,1) if i not in(2,) else np.clip((.93-yy)/.05,0,1); feu=cv2.GaussianBlur((feu*base).astype(np.float32),(0,0),1.1); l=im[...,:3]@np.array([.12,.6,.28],np.float32); a=im[...,3]>60; lo,hi=np.percentile(l[a],[4,97]); t=np.clip((l-lo)/(hi-lo),0,1)**.80
        cle=np.array([[52,18,74],[118,62,168],[178,128,226],[222,196,250],[246,236,255]],np.float32); x=t*4; j=np.minimum(x.astype(int),3); fr=(x-j)[...,None]; ros=cle[j]*(1-fr)+cle[j+1]*fr; im[...,:3]=im[...,:3]*(1-feu[...,None])+ros*feu[...,None]; ecrire(f'cerisier {i+1}',np.clip(im,0,255).astype(np.uint8),84)
if tout or 'fond' in quoi:
    U=P+'/../Modelet-texture/'
    for n,f,y0,y1,LG in (('fond verger','evening_meadow_4k',560,1330,4096),('fond lisiere','meadow_2_4k',500,1330,4096)):
        h=cv2.imread(U+f+'.hdr',cv2.IMREAD_UNCHANGED); x=h/(np.median(h)*2.0); x=x/(1+x*.9); x=np.clip(x,0,1)**(1/2.2); x=x[y0:y1]; B,G,R=x[...,0],x[...,1],x[...,2]; hz=(1000 if 'verger' in n else 1010)-y0
        # le ciel : clair et bleuté, au-dessus de l'horizon ; bord doux entre les feuilles
        ciel=np.clip((B-G*.985+.015)/.05,0,1)*np.clip((B-.42)/.14,0,1); cl=np.clip((np.minimum(np.minimum(B,G),R)-.60)/.12,0,1); ciel=np.maximum(ciel,cl); yy=np.arange(x.shape[0])[:,None]; ciel*=np.clip((hz+46-yy)/26.,0,1); ciel=cv2.GaussianBlur(ciel.astype(np.float32),(0,0),.8); haut=yy<40; ciel=np.where(haut&(ciel>.3),1,ciel)
        l=(x@np.array([.12,.6,.28]))[...,None]; c=l+(x-l)*.82
        # nuit douce de grotte : ombres violettes, lumières vert menthe, un peu de rose à l'horizon
        c=c**1.35; om=np.array([.34,.15,.17]); lu=np.array([.74,.92,.66]); t=np.clip(l*1.35,0,1); c=c*(om*1.9*(1-t)+lu*t)*1.05+np.array([.075,.030,.045])*(1-t); br=np.exp(-((yy-hz)/95.)**2)[...,None]; c=c*(1-br*.42)+np.array([.50,.33,.44])*br*.42
        a=(1-ciel)*(np.clip((yy-6+30*np.sin(np.arange(x.shape[1])/46.)[None]*np.sin(np.arange(x.shape[1])/17.)[None])/120.,0,1) if 'lisiere' in n else 1); im=np.concatenate([np.clip(c,0,1)*255,a[...,None]*255],-1).astype(np.uint8)
        # raccord exact des deux bords
        ecrire(n,im,82)
if tout or 'sol' in quoi:
    # bande de sol 4096 px, raccordable : l'herbe est celle de la photo à 360° (vraie perspective), avec un sentier de terre
    h=cv2.imread(P+'/../Modelet-texture/evening_meadow_4k.hdr',cv2.IMREAD_UNCHANGED); x=h/(np.median(h)*2.0); x=np.clip(x/(1+x*.9),0,1)**(1/2.2); HB,L=300,4096; x=cv2.resize(x[1170:1500],(L,HB),interpolation=cv2.INTER_AREA); l=(x@np.array([.12,.6,.28]))[...,None]; loc=cv2.GaussianBlur(np.concatenate([l[:,-400:],l,l[:,:400]],1).astype(np.float32),(0,0),70)[:,400:-400,None]; l=np.clip(l/loc*.40,0,1); t=np.clip((l-.12)/.62,0,1)
    H1=(np.array([32,42,20])*(1-t)+np.array([84,176,122])*t)*1.0
    d=cv2.imread('tx/rocky_terrain_02_4k/textures/rocky_terrain_02_diff_4k.jpg'); d=cv2.resize(d,(2048,2048),interpolation=cv2.INTER_AREA).astype(np.float32); Y=np.arange(HB); z=1/(.30+.70*(Y/HB)); v=np.cumsum(z); v=v/v[-1]*1500
    mx=np.tile(np.arange(L,dtype=np.float32)[None],(HB,1)); my=np.tile(v[:,None].astype(np.float32),(1,L)); T1=cv2.remap(d,mx%2048,my%2048,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP); gt=T1.mean(-1,keepdims=True); T1=(gt+(T1-gt)*.35)*np.array([.98,.98,1.08])*1.22+np.array([14,12,14])
    yy=Y[:,None].astype(np.float32); xx=np.arange(L)[None].astype(np.float32); per=2*np.pi*xx/L; bo=lambda a,p:sum(k*np.sin(per*n+f) for n,k,f in ((3,a,p),(7,a*.7,p*2),(17,a*.5,p*3),(41,a*.3,p*5))); bruit=(l[...,0]-.40)*2.2
    e=np.clip((yy-(62+bo(7,.7))-bruit*34)/16,0,1)*np.clip(((150+bo(10,2.1))-yy-bruit*44)/22,0,1); e=cv2.GaussianBlur(e.astype(np.float32),(0,0),1.0)[...,None]*.94
    S=H1*(1-e)+T1*e; S*=1-(np.clip((yy-150)/150,0,1)*.34)[...,None]; S*=(.80+.20*np.clip(yy/34,0,1))[...,None]
    al=np.full((HB,L,1),255.); bord=8+bo(2.5,.3)+rng.random((1,L))*9; al[...,0]=np.clip((yy-bord+4)/6,0,1)*255; ecrire('sol prairie',np.concatenate([np.clip(S,0,255),al],-1).astype(np.uint8),84)
    # touffes d'herbe et fleurs scannées, en lutins
    from PIL import Image
    for f in sorted(glob.glob('plantes/*.png')):
        n=os.path.basename(f)[:-4]; k=n.split()[0]; i=n.split()[1]
        if k=='grass' and i in '456': continue
        im=np.array(Image.open(f))[...,[2,1,0,3]]; ys,xs=np.where(im[...,3]>8); im=im[ys.min():ys.max()+1,xs.min():xs.max()+1]; nm={'grass':'herbe','celandine':'ficaire','dandelion':'pissenlit','periwinkle':'pervenche','weed':'feuilles'}[k]; q=im.astype(np.float32)
        if k=='grass': q[...,:3]=np.clip(q[...,:3]*np.array([1.5,2.3,1.7]),0,255)
        elif k!='periwinkle': q[...,:3]=np.clip(q[...,:3]*1.35,0,255)
        q=q.astype(np.uint8); ecrire(f'{nm} {i}',reduire(q,h=min(230,im.shape[0])),82)
        if k=='periwinkle':
            for c,dh in (('blanche',None),('bleue',-32)):
                hs=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); m=np.clip((hs[...,0]-138)/8,0,1)*np.clip((hs[...,1]-50)/40,0,1)
                if dh is None: hs[...,1]*=1-m*.86; hs[...,2]=np.clip(hs[...,2]*(1+m*.25),0,255)
                else: hs[...,0]+=dh*m
                r=q.copy(); r[...,:3]=cv2.cvtColor(np.clip(hs,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR); ecrire(f'pervenche {c} {i}',reduire(r,h=230),82)
    for i in range(1,5):
        im=lire(f'{P}/grassbrushcc00{i}.png'); ys,xs=np.where(im[...,3]>10); im=im[ys.min():ys.max()+1,xs.min():xs.max()+1]; ecrire(f'brin {i}',reduire(im,h=300),82)
TX=TR+'/tex '
def tuile(p,ech=1.0):
    t=cv2.imdecode(np.fromfile(p,np.uint8),cv2.IMREAD_COLOR); return cv2.resize(t,None,fx=ech,fy=ech,interpolation=cv2.INTER_AREA) if ech!=1 else t
def paver(t,w,h,dx=0,dy=0): r=np.tile(t,((h+dy)//t.shape[0]+1,(w+dx)//t.shape[1]+1,1)); return r[dy:dy+h,dx:dx+w]
def bruit2(h,w,g,per=False):   # bruit doux, raccordable en x si per
    n=rng.random((max(3,h//g+2),max(3,w//g+1))).astype(np.float32)
    if per: n[:,-1]=n[:,0]
    return cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)
if tout or 'pierre' in quoi:
    # mur du couloir : les blocs de Chad City, éclairage de cave, coulures et mousse vers le bas
    t=tuile(SS+'/mur pierre.webp',1.0); W0,H0=2048,1080; m=paver(t,W0,H0).astype(np.float32); g=m.mean(-1,keepdims=True); m=(g+(m-g)*.35)*np.array([1.16,1.0,.94]); m*=(.72+.5*np.minimum(bruit2(H0,W0,256,1),bruit2(H0,W0,128,1)))[...,None]; yy=np.linspace(0,1,H0)[:,None,None]; mo=np.clip((bruit2(H0,W0,64,1)*.6+bruit2(H0,W0,24,1)*.4-.62+.30*yy[...,0]**2)*5,0,1)[...,None]*.6; m=m*(1-mo)+m*np.array([.60,.98,.82])*mo; ecrire('mur couloir',np.clip(m*.92,0,255).astype(np.uint8),80)
    # dalles du sol du couloir, en perspective, et plafond bas
    d=tuile(TX+'roche grise.webp'); HB=300; Y=np.arange(HB); z=1/(.30+.70*(Y/HB)); v=np.cumsum(z); v=v/v[-1]*1100; mx=np.tile(np.arange(2048,dtype=np.float32)[None],(HB,1)); my=np.tile(v[:,None].astype(np.float32),(1,2048)); s=cv2.remap(d,mx%1024,my%1024,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP).astype(np.float32); g=s.mean(-1,keepdims=True); s=(g+(s-g)*.4)*np.array([1.05,.98,.96])*.95; s*=(1.06-.55*(Y/HB))[:,None,None]; s[:10]*=np.linspace(1.35,1,10)[:,None,None]; ecrire('sol couloir',np.clip(s,0,255).astype(np.uint8),82)
    # roche brute : grand pan de grotte (plafond, encadrement de la sortie, mur du fond de la prairie)
    r=tuile(TX+'roche claire.webp'); r=paver(r,2048,1024).astype(np.float32); g=r.mean(-1,keepdims=True); r=(g*.9+(r-g)*.3)*np.array([1.06,.94,.92])*.62; r*=(.55+.8*bruit2(1024,2048,170,1))[...,None]; ecrire('roche grotte',np.clip(r,0,255).astype(np.uint8),78)
    # le grand mur de pierre de la fin : gros blocs, plus clairs, veinés de mousse
    t=tuile(SS+'/mur pierre.webp',1.5); m=paver(t,1536,1536,0,0).astype(np.float32); g=m.mean(-1,keepdims=True); m=(g+(m-g)*.5)*np.array([1.10,1.0,.97])*1.02; mo=np.clip((bruit2(1536,1536,96,1)*.55+bruit2(1536,1536,30,1)*.45-.50)*4.5,0,1)[...,None]*.55; m=m*(1-mo)+m*np.array([.56,.98,.80])*mo; m*=(.70+.55*bruit2(1536,1536,300,1))[...,None]; ecrire('mur temple',np.clip(m,0,255).astype(np.uint8),78)
if tout or 'porte' in quoi:
    p=lire(SS+'/porte fermee.webp'); o=lire(SS+'/porte ouverte.webp'); k=1.5; p=reduire(p,h=int(p.shape[0]*k)); o=reduire(o,h=p.shape[0]); o=cv2.resize(o,(p.shape[1],p.shape[0]),interpolation=cv2.INTER_AREA); h,w=p.shape[:2]
    # l'ouverture : ce qui est bois ou noir, à l'intérieur de l'arc
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); cx=w/2; 
    hs=cv2.cvtColor(p[...,:3],cv2.COLOR_BGR2HSV); rouge=((hs[...,1]>70)&((hs[...,0]<16)|(hs[...,0]>168))&(p[...,3]>200)).astype(np.uint8); rouge=cv2.morphologyEx(rouge,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8)); rouge=cv2.morphologyEx(rouge,cv2.MORPH_OPEN,np.ones((31,31),np.uint8)); n,l,s,c=cv2.connectedComponentsWithStats(rouge); i=1+np.argmax(s[1:,4]); m=(l==i).astype(np.uint8); ct=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea); m=cv2.fillPoly(np.zeros((h,w),np.uint8),[cv2.convexHull(ct)],1); x,y,bw,bh=cv2.boundingRect(m); print('ouverture',x,y,bw,bh,'sur',w,h)
    md=cv2.GaussianBlur((m*255).astype(np.float32),(0,0),1.0)/255; cadre=p.copy(); cadre[...,3]=(p[...,3]*(1-md)).astype(np.uint8); ecrire('porte cadre',cadre)
    vt=p.copy(); vt[...,3]=(p[...,3]*md).astype(np.uint8); mil=x+bw//2; ecrire('porte battant gauche',vt[y:y+bh,x:mil]); ecrire('porte battant droit',vt[y:y+bh,mil:x+bw])
if tout or 'terrier' in quoi:
    W0,H0=1700,820; yy,xx=np.mgrid[0:H0,0:W0].astype(np.float32); u=(xx-W0/2)/(W0/2); on=lambda f,a,p:a*np.sin(xx/W0*2*np.pi*f+p); som=H0-20-(H0-90)*np.power(np.clip(1-np.abs(u)**2.35,0,1),.62)+on(3,9,1)+on(8,5,2)+on(19,3,.4)
    t=tuile(TX+'mine.webp'); t2=tuile(TX+'roche claire.webp'); a=paver(t,W0,H0).astype(np.float32); b=paver(t2,W0,H0,200,100).astype(np.float32); f=np.clip((bruit2(H0,W0,130)-.42)*4,0,1)[...,None]; g=b.mean(-1,keepdims=True); c=a*np.array([1.05,1.02,1.0])*(1-f*.7)+(g+(b-g)*.5)*np.array([.70,.80,.92])*f*.7
    # volume : lumière venue du haut à gauche, bas dans l'ombre
    dep=(yy-som)/(H0-som+1e-3); lum=np.clip(1.22-.75*np.clip(dep,0,1)-.38*u,.34,1.35)*(.78+.42*bruit2(H0,W0,60)); c=c*lum[...,None]
    al=np.clip((yy-som)/3,0,1); im=np.concatenate([np.clip(c,0,255),al[...,None]*255],-1)
    # manteau d'herbe photo, coulé sur la crête
    sol=lire(OUT+'/sol prairie.webp').astype(np.float32); L=sol[190:290,300:300+W0]; hb=L.shape[0]
    fr=(np.abs(bruit2(1,W0,14)[0]-.5)*46+bruit2(1,W0,70)[0]*34)
    for xk in range(W0):
        y0=som[0,xk]-9; e=int(max(16,(34+fr[xk])*(1-.35*abs(u[0,xk])))); ya=max(0,int(y0)); yb=min(H0,ya+e); q=np.linspace(0,1,yb-ya); src=L[(np.arange(yb-ya)*1.0).astype(int)%hb,xk,:3]; am=np.clip((1-q)*5,0,1)*np.clip(q*9,0,1); im[ya:yb,xk,:3]=im[ya:yb,xk,:3]*(1-am[:,None])+src*am[:,None]*(1.25-.3*u[0,xk]); im[ya:yb,xk,3]=np.maximum(im[ya:yb,xk,3],am*255)
    im=np.clip(im,0,255).astype(np.uint8)
    def coller(im,o,x,y,opac=1.,lum=1.):
        h,w=o.shape[:2]; x,y=int(x),int(y); a0=max(0,-x); b0=max(0,-y); a1=min(w,im.shape[1]-x); b1=min(h,im.shape[0]-y); o=o[b0:b1,a0:a1].astype(np.float32); z=im[y+b0:y+b1,x+a0:x+a1].astype(np.float32); a=o[...,3:]/255*opac; af=a+z[...,3:]/255*(1-a); z[...,:3]=(o[...,:3]*lum*a+z[...,:3]*z[...,3:]/255*(1-a))/np.maximum(af,1e-4); z[...,3:]=af*255; im[y+b0:y+b1,x+a0:x+a1]=np.clip(z,0,255).astype(np.uint8)
    # les entrées : une arche de pierre, un seuil, et le noir chaud d'un logis (la lueur est ajoutée dans le jeu)
    ar=lire(TR+'/arche pierre.webp'); trous=[]
    for cx,bas,hh in ((330,806,190),(690,812,250),(980,520,170),(700,420,140),(1290,808,205)):
        o=reduire(ar,h=int(hh*1.18)); w=o.shape[1]; ho=np.zeros((o.shape[0]+20,w,4),np.uint8); cv2.ellipse(ho,(w//2,int(hh*.62)),(int(w*.33),int(hh*.44)),0,180,360,(10,14,26,255),-1,cv2.LINE_AA); cv2.rectangle(ho,(int(w*.17),int(hh*.60)),(int(w*.83),o.shape[0]-6),(10,14,26,255),-1); deg=np.linspace(0,1,ho.shape[0])[:,None]; ho[...,:3]=np.clip(ho[...,:3]*(1+1.6*deg[...,None]),0,255); coller(im,ho,cx-w/2,bas-o.shape[0]); coller(im,o,cx-w/2,bas-o.shape[0],1,.66 if bas>600 else .8); trous.append([cx,bas,hh,w])
    for n,x,y,h,lu in (('racine 02',180,430,110,.8),('racine 01',1010,556,80,.75),('racine 02',820,560,90,.7)): coller(im,reduire(lire(f'{F}/{n}.webp'),h=h),x,y,.95,lu)
    for n,x,y,h in (('fougere 02',90,640,170),('fougere 03',1400,620,180),('fougere 01',480,660,130),('fougere 04',1060,690,110),('lierre',0,0,0)):
        if h: coller(im,reduire(lire(f'{F}/{n}.webp'),h=h),x,y,1,.62)
    for n,x,y,w in (('lierre 04',870,96,250),('lierre 05',560,70,190),('lierre 06',1120,170,240)): coller(im,reduire(lire(f'{TR}/{n}.webp'),w=w),x,y,.95,.95)
    ecrire('terriers',im,84); print('trous',trous)
if tout or 'repris' in quoi:   # images des anciens niveaux de Roromanus, copiées telles quelles
    import shutil
    M=os.path.dirname(A)+'/marionnettes/oiseaux'
    for d,L in ((TR,['lierre 01','lierre 02','lierre 03','lierre 04','lierre 05','lierre 06','lierre 07','lierre 08','champignon geant 01','champignon geant 02','champignon geant 03','champignon geant 04','maison champignon','maison arbre','lanterne arbre 01','lanterne arbre 02','roche fleurs','roche herbe 02','roche plantes','rocher mousse','touffe mousse','roche mousse 02','racines mortes','souche mousse','luth debout','eau','eau relief','muret mousse','liane tarzan 03','branche mousse 02']),
                (F,['fougere 01','fougere 02','fougere 03','fougere 04','fougere 05','fougere touffe 01','buisson 01','buisson 03','buisson 06','buisson 07','buisson baies 02','arbuste 01','arbuste 03','champignon 04','champignon 05','champignon 06','champignon 09','champignon 12','champignons 01','rocher 02','rocher 04','rocher 05','rocher 06','liane 01','liane 02','racine 01','racine 02','souche 08','tronc couche 09','bois mort 02']),
                (SS,['torche','pilier brise','pilier sombre','marches','bougies trio']),(M,[f'papillon {c} {i}' for c in ('jaune','orange','clair') for i in range(1,6)])):
        for n in L:
            f=f'{d}/{n}.webp'
            if os.path.exists(f): shutil.copy(f,f'{OUT}/{n}.webp')
            else: print('absent :',f[-60:])
if tout or 'stele' in quoi:
    q=max(objets('stèle de projection.png'),key=lambda t:t[2].size)[2]; q=q[:,::-1].copy(); q=reduire(q,h=1000); hs=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); f=q[...,:3].astype(np.float32); or_=np.clip((f[...,2]-f[...,0]-34)/46,0,1)*np.clip((hs[...,1]-74)/60,0,1); h,w=or_.shape; xx=np.arange(w)[None]/w; or_*=np.clip((xx-.52)/.06,0,1); 
    n,l,s,c=cv2.connectedComponentsWithStats((cv2.GaussianBlur(or_,(0,0),3)>.45).astype(np.uint8)); i=1+np.argmax(s[1:,4]); x,y,bw,bh=s[i][:4]; print('lentille',x,y,bw,bh,'sur',w,h); lent=np.zeros((h,w),np.float32); cv2.ellipse(lent,(int(x+bw/2),int(y+bh/2)),(int(bw/2)+3,int(bh/2)+3),0,0,360,1,-1,cv2.LINE_AA)
    # éteinte : tout l'or redevient pierre ; allumée : deux calques de lumière (runes, lentille)
    g=f@np.array([.12,.6,.28],np.float32); et=f*(1-or_[...,None])+(g*.52)[...,None]*np.array([1.05,1.0,.95])*or_[...,None]; b=q.copy(); b[...,:3]=np.clip(et,0,255); ecrire('stele',b,88)
    r=np.zeros((h,w,4),np.float32); k=or_*(1-lent); k=np.maximum(k,cv2.GaussianBlur(k,(0,0),1.2)); r[...,:3]=np.array([120,214,255]); r[...,3]=np.clip(k*1.5,0,1)*255; ecrire('stele runes',np.clip(r,0,255).astype(np.uint8),90)
    z=q.copy().astype(np.float32); z[...,:3]=np.clip(z[...,:3]*1.35,0,255); z[...,3]*=lent; ecrire('stele lentille',z.astype(np.uint8),90)
if tout or 'bulle' in quoi:
    b=lire(A+"/L'arbre et la bibliothèque/bulle arwenou.webp").astype(np.float32); g=b[...,:3]@np.array([.12,.6,.28],np.float32); t=np.clip(g/235,0,1)[...,None]; sombre=np.array([12,40,86],np.float32); clair=np.array([176,226,250],np.float32); c=sombre*(1-t)+clair*t; c=c*(1+.05*np.sin(np.linspace(0,3.1,b.shape[1]))[None,:,None]); b[...,:3]=np.clip(c,0,255); ecrire('bulle romanus',b.astype(np.uint8),90); 
    m=lire(A+"/L'arbre et la bibliothèque/miroir du soleil.webp"); ecrire('miroir du soleil',reduire(m,h=520),88)
