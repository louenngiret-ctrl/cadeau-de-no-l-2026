"""Petits objets de la chambre, fabriqués à la main : une seule image (couleurs, visages, emblèmes, papiers) et un seul maillage par groupe."""
import math,random,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
PI=math.pi; TA=2048; F_IMG='/home/claude/b26/img/props.png'; KALAM='/home/claude/louenn/Carnet de cassie/'
import glob,os
FONT=(glob.glob(KALAM+'*.ttf')+glob.glob(KALAM+'**/*.ttf',recursive=True)+['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'])[0]
COUL=dict(blanc=(236,230,218),os=(214,200,172),noir=(24,20,22),encre=(30,28,44),bordeaux=(104,18,34),rouge=(158,34,30),prune=(74,34,66),aubergine=(48,22,44),nuit=(26,34,76),ciel=(92,120,170),or_=(206,158,70),laiton=(168,122,52),cuivre=(176,92,48),argent=(168,170,176),fer=(70,70,74),rose=(206,128,138),pastel=(224,184,190),peau1=(222,180,152),peau2=(176,120,88),peau3=(236,206,186),peau4=(120,78,58),lilas=(156,132,186),lavande=(190,176,214),brun=(82,48,30),brun2=(118,72,42),chatain=(94,56,34),blond=(214,170,92),roux=(166,76,34),noirc=(20,16,18),orange=(204,104,30),ocre=(190,132,48),feuille=(150,52,22),feuille2=(196,120,34),feuille3=(118,34,26),mousse=(92,84,44),olive=(96,100,56),bois=(110,70,42),boisclair=(168,120,76),cuir=(96,54,34),creme=(232,214,178),perle=(238,232,224),sable=(206,178,132),corail=(206,104,84),bleu=(48,72,130),violet=(98,54,128),blancbleu=(206,216,236),gris=(120,116,114),grisfonce=(56,54,58),tige=(84,66,40),bougie=(236,222,190),cobalt=(38,52,120),terre=(142,82,54))
CLES=list(COUL); CEL=48
import json as _j
ZONES=_j.load(open('/home/claude/b26/img/props.json')) if os.path.exists('/home/claude/b26/img/props.json') else {}
def police(t): return ImageFont.truetype(FONT,t)
def _dessin(w,h,f,fond=(0,0,0),k=3):
    im=Image.new('RGB',(w*k,h*k),fond); d=ImageDraw.Draw(im); f(d,k,im); return im.resize((w,h),Image.LANCZOS)
def embleme(n,d,k,cx,cy,r,c):   # dessins simples, au trait plein
    P=lambda a,q:(cx+math.cos(a)*q,cy+math.sin(a)*q); e=lambda x,y,q,c2=c:d.ellipse((x-q,y-q,x+q,y+q),fill=c2)
    if n=='soleil':
        for i in range(12): a=i*PI/6; d.polygon([P(a-.13,r*.62),P(a,r*(1.0 if i%2 else .86)),P(a+.13,r*.62)],fill=c)
        e(cx,cy,r*.52)
    elif n=='couronne': d.polygon([(cx-r*.85,cy+r*.55),(cx-r*.95,cy-r*.35),(cx-r*.45,cy+r*.10),(cx,cy-r*.75),(cx+r*.45,cy+r*.10),(cx+r*.95,cy-r*.35),(cx+r*.85,cy+r*.55)],fill=c); [e(x,y,r*.12) for x,y in ((cx-r*.95,cy-r*.42),(cx,cy-r*.84),(cx+r*.95,cy-r*.42))]
    elif n=='plume':
        pts=[(cx+r*.75,cy-r*.95),(cx+r*.15,cy-r*.75),(cx-r*.35,cy-r*.1),(cx-r*.42,cy+r*.45),(cx+r*.12,cy+r*.18),(cx+r*.62,cy-r*.35)]; d.polygon(pts,fill=c); d.line([(cx+r*.7,cy-r*.9),(cx-r*.75,cy+r*.95)],fill=c,width=int(r*.10))
    elif n=='luth': d.ellipse((cx-r*.62,cy-r*.15,cx+r*.42,cy+r*.95),fill=c); d.line([(cx-r*.02,cy+r*.1),(cx+r*.58,cy-r*.85)],fill=c,width=int(r*.17)); d.line([(cx+r*.50,cy-r*.80),(cx+r*.92,cy-r*.70)],fill=c,width=int(r*.17)); e(cx-r*.1,cy+r*.36,r*.14,(30,22,20))
    elif n=='dague': d.polygon([(cx,cy+r*1.0),(cx-r*.17,cy-r*.05),(cx+r*.17,cy-r*.05)],fill=c); d.rectangle((cx-r*.52,cy-r*.20,cx+r*.52,cy-r*.05),fill=c); d.rectangle((cx-r*.09,cy-r*.72,cx+r*.09,cy-r*.2),fill=c); e(cx,cy-r*.80,r*.17)
    elif n=='etoile': d.polygon([P(-PI/2+i*PI/5,r*(1. if i%2==0 else .42)) for i in range(10)],fill=c)
    elif n=='arc': d.arc((cx-r*1.15,cy-r*.95,cx+r*.55,cy+r*.95),-68,68,fill=c,width=int(r*.17)); x0,y0,y1=cx-r*.30+r*.32,cy-r*.88,cy+r*.88; d.line([(x0,y0),(x0,y1)],fill=c,width=int(r*.06)); d.line([(cx-r*.75,cy),(cx+r*.95,cy)],fill=c,width=int(r*.09)); d.polygon([(cx+r*1.05,cy),(cx+r*.68,cy-r*.2),(cx+r*.68,cy+r*.2)],fill=c)
EMB=['soleil','couronne','plume','luth','dague','etoile','arc']
def visage(d,k,W,peau,yeux,levres,fard,bouche=0,extra=None):   # grands yeux, trait de crayon : une poupée, pas un portrait
    d.rectangle((0,0,W*k,W*k),fill=peau); cx=W*k/2
    for s in (-1,1):
        x=cx+s*W*k*.20; y=W*k*.50; a,b=W*k*.125,W*k*.105; d.ellipse((x-a*1.45,y-b*1.75,x+a*1.45,y+b*1.1),fill=fard); d.ellipse((x-a,y-b,x+a,y+b),fill=(246,242,236)); d.ellipse((x-b*.82,y-b*.78,x+b*.82,y+b*.92),fill=yeux); d.ellipse((x-b*.40,y-b*.34,x+b*.40,y+b*.48),fill=(14,10,16)); d.ellipse((x-b*.55,y-b*.62,x-b*.12,y-b*.18),fill=(255,255,255)); d.arc((x-a*1.12,y-b*1.35,x+a*1.12,y+b*1.2),190,350,fill=(16,10,14),width=int(W*k*.024)); d.line([(x+s*a*1.0,y-b*.55),(x+s*a*1.6,y-b*1.15)],fill=(16,10,14),width=int(W*k*.018)); d.arc((x-a*1.2,y-b*2.5,x+a*1.2,y-b*.6),205,335,fill=(50,30,30),width=int(W*k*.016))
    y=W*k*.76; l=W*k*.085; d.polygon([(cx-l,y),(cx-l*.4,y-l*.42),(cx,y-l*.18),(cx+l*.4,y-l*.42),(cx+l,y),(cx,y+l*.55)],fill=levres); d.line([(cx-l,y),(cx+l,y)],fill=tuple(int(q*.45) for q in levres),width=int(W*k*.010)); d.line([(cx-W*k*.012,W*k*.655),(cx+W*k*.012,W*k*.66)],fill=tuple(int(q*.75) for q in peau),width=int(W*k*.012))
    if extra: extra(d,k,W,cx)
def atlas():
    A=Image.new('RGB',(TA,TA),(40,30,30)); d0=ImageDraw.Draw(A)
    for i,n in enumerate(CLES): x,y=(i%20)*CEL,(i//20)*CEL; d0.rectangle((x,y,x+CEL,y+CEL),fill=COUL[n]); ZONES[n]=((x+CEL*.3)/TA,1-(y+CEL*.7)/TA,(x+CEL*.7)/TA,1-(y+CEL*.3)/TA)
    def mettre(nom,im,x,y): A.paste(im,(x,y)); ZONES[nom]=((x+1)/TA,1-(y+im.height-1)/TA,(x+im.width-1)/TA,1-(y+1)/TA)
    r=random.Random(4)
    for i,n in enumerate(EMB):
        mettre('plaque '+n,_dessin(160,160,lambda d,k,im,n=n:(d.rectangle((0,0,480,480),fill=(38,24,20)),d.rectangle((18,18,462,462),outline=(190,140,60),width=10),embleme(n,d,k,240,240,150,(226,178,84)))),i*164,200)
        def boite(d,k,im,n=n):
            d.rectangle((0,0,480,480),fill=(150,104,66)); [d.line([(0,y),(480,y+r.uniform(-6,6))],fill=(150-r.randint(0,26),104-r.randint(0,22),66-r.randint(0,18)),width=r.randint(2,7)) for y in range(0,480,9)]; embleme(n,d,k,240,240,150,(112,44,34)); [d.line([(r.uniform(60,420),r.uniform(60,420)),(r.uniform(60,420),r.uniform(60,420))],fill=(158,112,72),width=r.randint(5,16)) for _ in range(15)]
        mettre('boite '+n,_dessin(160,160,boite),i*164,364)
    def gratte(d,k,im):
        d.rectangle((0,0,480,480),fill=(38,24,20)); d.rectangle((18,18,462,462),outline=(190,140,60),width=10); [d.line([(r.uniform(90,390),r.uniform(90,390)),(r.uniform(90,390),r.uniform(90,390))],fill=r.choice([(120,92,70),(150,118,88),(92,66,50)]),width=r.randint(3,9)) for _ in range(46)]
    mettre('plaque grattee',_dessin(160,160,gratte),7*164,200)
    C=COUL; V=[('romanus',C['peau3'],(196,120,30),(196,78,48),(232,176,90),lambda d,k,W,cx:[d.ellipse((cx+dx*W*k,W*k*.62+dy*W*k,cx+dx*W*k+W*k*.016,W*k*.62+dy*W*k+W*k*.016),fill=(196,132,100)) for dx,dy in ((-.24,.0),(-.19,.03),(-.28,.03),(.20,.0),(.25,.03),(.17,.04))]),('cassie',C['peau1'],(92,56,34),(132,24,40),(96,40,60),lambda d,k,W,cx:d.ellipse((cx+W*k*.13,W*k*.80,cx+W*k*.155,W*k*.825),fill=(60,30,26))),('louenn',(206,196,222),(70,96,170),(120,70,120),(70,64,120),None),('axel',C['peau2'],(60,110,120),(140,70,60),(120,70,50),lambda d,k,W,cx:d.arc((cx-W*k*.10,W*k*.70,cx+W*k*.10,W*k*.86),20,160,fill=(60,34,26),width=int(W*k*.02))),('roxane',(196,206,222),(150,44,60),(60,20,30),(60,56,70),lambda d,k,W,cx:d.line([(cx+W*k*.24,W*k*.60),(cx+W*k*.16,W*k*.74)],fill=(150,110,120),width=int(W*k*.014))),('chloe',(240,208,214),(110,70,160),(214,96,130),(214,150,196),lambda d,k,W,cx:[d.polygon([(cx+s*W*k*.33+math.cos(-PI/2+i*PI/5)*W*k*(.035 if i%2==0 else .015),W*k*.66+math.sin(-PI/2+i*PI/5)*W*k*(.035 if i%2==0 else .015)) for i in range(10)],fill=(250,214,110)) for s in (-1,1)])]
    for i,(n,p,y,l,f,e) in enumerate(V): mettre('visage '+n,_dessin(224,224,lambda d,k,im,p=p,y=y,l=l,f=f,e=e:visage(d,k,224,p,y,l,f,0,e)),i*228,540); ZONES['peau '+n]=((i*228+4)/TA,1-(546)/TA,(i*228+12)/TA,1-(544)/TA)
    # la photo du pique-nique : deux ombres sur une nappe
    def photo(d,k,im):
        for y in range(288*k): t=y/(288*k); d.line([(0,y),(384*k,y)],fill=(int(214-60*t),int(186-62*t),int(140-58*t)))
        d.polygon([(30*k,250*k),(130*k,120*k),(350*k,140*k),(330*k,280*k)],fill=(226,208,174)); [d.line([((30+100*t)*k,(250-130*t)*k),((330+20*t)*k,(280-140*t)*k)],fill=(196,140,110),width=3*k) for t in (.15,.35,.55,.75,.92)]; [d.line([((30+300*t)*k,(250+30*t)*k),((130+220*t)*k,(120+20*t)*k)],fill=(196,140,110),width=3*k) for t in (.12,.3,.48,.66,.84)]
        for x,h,c in ((150,116,(70,52,40)),(214,128,(62,46,38))): d.ellipse(((x-20)*k,(200-h)*k,(x+20)*k,(240-h)*k),fill=c); d.polygon([((x-34)*k,230*k),((x-15)*k,(236-h)*k),((x+15)*k,(236-h)*k),((x+40)*k,236*k)],fill=c); d.ellipse(((x-26)*k,(192-h)*k,(x+26)*k,(216-h)*k),fill=c) if x>200 else d.polygon([((x-22)*k,(222-h)*k),((x-30)*k,(280-h)*k),((x-6)*k,(270-h)*k)],fill=c)
        d.rectangle((268*k,206*k,318*k,242*k),fill=(120,84,50)); d.arc((270*k,182*k,316*k,232*k),180,360,fill=(120,84,50),width=4*k)
    mettre('photo',_dessin(384,288,photo),0,770)
    def carte(d,k,im):
        d.rectangle((0,0,640*k,440*k),fill=(214,190,142)); [d.ellipse((x*k,y*k,(x+q)*k,(y+q)*k),fill=(206,180,130)) for x,y,q in [(r.randint(0,600),r.randint(0,400),r.randint(20,90)) for _ in range(26)]]
        P=[(320+(190+30*math.sin(3*a+1)+18*math.sin(7*a)+9*math.sin(13*a+2))*math.cos(a),220+(140+22*math.sin(4*a)+14*math.sin(9*a+1))*math.sin(a)) for a in [i*PI/90 for i in range(180)]]; d.polygon([(x*k,y*k) for x,y in P],fill=(196,162,106)); d.line([(x*k,y*k) for x,y in P+P[:1]],fill=(92,60,36),width=3*k)
        for x,y in ((210,170),(236,160),(258,176),(226,190),(400,250),(424,238),(446,256)): d.line([((x-13)*k,(y+12)*k),(x*k,(y-12)*k),((x+13)*k,(y+12)*k)],fill=(92,60,36),width=2*k)
        Q=[(300,120),(312,170),(296,214),(330,262),(318,330)]; d.line([(x*k,y*k) for x,y in Q],fill=(70,96,120),width=4*k)
        for x,y in ((330,214),(180,240),(430,170),(380,300),(260,290),(470,230),(230,130)): d.rectangle(((x-5)*k,(y-5)*k,(x+5)*k,(y+5)*k),fill=(120,40,30)); [d.ellipse(((x+a-4)*k,(y+b-4)*k,(x+a+4)*k,(y+b+4)*k),fill=(178,40,34)) for a,b in ((9,-8),)]
        d.ellipse((392*k,128*k,404*k,140*k),fill=(236,190,70)); f=police(26*k); d.text((250*k,24*k),'Tout Whippin',font=f,fill=(82,50,30)); d.text((60*k,392*k),'plus loin que les murs',font=police(20*k),fill=(120,40,34)); d.rectangle((6*k,6*k,634*k,434*k),outline=(92,60,36),width=3*k)
    mettre('carte',_dessin(640,440,carte,k=2),400,770)
    def globe(d,k,im):
        d.rectangle((0,0,768*k,384*k),fill=(20,28,64)); S=[(r.uniform(0,768),r.uniform(20,364),r.random()) for _ in range(260)]; [d.ellipse(((x-q*1.6)*k,(y-q*1.6)*k,(x+q*1.6)*k,(y+q*1.6)*k),fill=(214,190,130)) for x,y,q in S]
        for L in ([(80,120),(130,90),(170,130),(230,120),(250,180),(190,200)],[(330,250),(360,200),(420,190),(460,240),(440,300)],[(620,90),(660,130),(640,190),(700,210)]): d.line([(x*k,y*k) for x,y in L],fill=(196,150,72),width=2*k); [d.ellipse(((x-4)*k,(y-4)*k,(x+4)*k,(y+4)*k),fill=(246,214,130)) for x,y in L]
        L=[(500,120),(512,84),(530,108),(560,108),(578,84),(590,120),(576,150),(546,164),(516,150),(500,120)]; d.line([(x*k,y*k) for x,y in L],fill=(236,196,110),width=3*k); [d.ellipse(((x-5)*k,(y-5)*k,(x+5)*k,(y+5)*k),fill=(255,232,160)) for x,y in L]; [d.line([((546+s*14)*k,138*k),((546+s*60)*k,(132+j*14)*k)],fill=(236,196,110),width=2*k) for s in (-1,1) for j in (0,1)]
        [d.line([(0,y*k),(768*k,y*k)],fill=(120,96,60),width=2*k) for y in (96,192,288)]
    mettre('globe',_dessin(768,384,globe,k=2),0,1220)
    def affiche(d,k,im):
        d.rectangle((0,0,300*k,440*k),fill=(120,24,36)); d.rectangle((10*k,10*k,290*k,430*k),outline=(222,176,92),width=4*k); d.ellipse((60*k,60*k,240*k,240*k),fill=(236,206,140)); d.ellipse((96*k,44*k,262*k,214*k),fill=(120,24,36)); c=(26,16,24); d.polygon([(118*k,300*k),(132*k,206*k),(120*k,170*k),(150*k,150*k),(180*k,170*k),(168*k,206*k),(186*k,300*k)],fill=c); d.ellipse((134*k,112*k,168*k,152*k),fill=c); d.rectangle((128*k,104*k,174*k,116*k),fill=c); d.rectangle((136*k,78*k,166*k,106*k),fill=c); [d.line([(178*k,182*k),((210+26*i)*k,(120-14*i)*k)],fill=(214,96,96),width=9*k) for i in range(3)]; f=police(34*k); w=d.textlength('Cabaret',font=f); d.text((150*k-w/2,312*k),'Cabaret',font=f,fill=(236,206,140)); f=police(26*k); w=d.textlength('de la Lune',font=f); d.text((150*k-w/2,356*k),'de la Lune',font=f,fill=(236,206,140))
    mettre('affiche',_dessin(300,440,affiche),1050,770)
    def nom(t,c,f0,w=220,h=70,s=44): return _dessin(w,h,lambda d,k,im:(d.rectangle((0,0,w*k,h*k),fill=f0),d.text(((w*k-d.textlength(t,font=police(s*k)))/2,(h-s*1.35)*k/2),t,font=police(s*k),fill=c)))
    mettre('Pearl',nom('Pearl',(60,34,22),(222,204,168)),1360,770); mettre('Pixel',nom('Pixel',(40,30,24),(196,150,70)),1360,844); mettre('Jack',nom('Jack',(40,30,24),(176,178,184)),1360,918)
    def toise(d,k,im):
        d.rectangle((0,0,150*k,420*k),fill=(104,66,40)); [d.line([(0,y*k),(150*k,(y+r.uniform(-3,3))*k)],fill=(96,60,36),width=2*k) for y in range(0,420,7)]
        for y,t in ((60,'Enzonéoo'),(96,'Timénéo'),(134,'Cassie'),(190,'Enzonéoo'),(214,'Timénéo'),(262,'Cassie'),(330,'Cassie'),(350,'Timénéo'),(384,'Enzonéoo')): d.line([(6*k,y*k),(48*k,y*k)],fill=(226,200,160),width=2*k); d.text((54*k,(y-13)*k),t,font=police(18*k),fill=(226,200,160))
    mettre('toise',_dessin(150,420,toise),1600,770)
    def billet(t,w,h,s=24):
        def f(d,k,im):
            d.rectangle((0,0,w*k,h*k),fill=(226,210,174)); [d.text((14*k,(12+i*s*1.35)*k),l,font=police(s*k),fill=(58,38,34)) for i,l in enumerate(t)]
        return _dessin(w,h,f)
    mettre('mot violetta',billet(['Demain,','je gagne.','         V.'],180,140),1360,1000); mettre('facture',billet(['Sept figurines','et leurs boîtes.','7e boîte :','double fond.'],220,180,25),1560,1200); mettre('lettre',billet(['Mère,','je ne rentrerai pas','pour le souper.'],260,150,24),800,1236)
    def meandre(d,k,x0,y0,x1,y1,e,c,w):   # frise grecque
        n=max(1,int(round((x1-x0)/e))); q=(x1-x0)/n
        for i in range(n): a=x0+i*q; h=y1-y0; L=[(0,1),(0,0),(.78,0),(.78,.72),(.36,.72),(.36,.38)]; d.line([((a+u*q)*k,(y0+v*h)*k) for u,v in L],fill=c,width=w*k,joint='curve'); d.line([(a*k,y1*k),((a+q)*k,y1*k)],fill=c,width=w*k)
    def tapis(d,k,im):
        d.rectangle((0,0,640*k,640*k),fill=(70,14,30)); c=(204,160,84); R0=320
        for r0,f in ((318,(52,14,26)),(300,(96,20,38)),(232,(204,160,84)),(228,(22,28,62))): d.ellipse(((R0-r0)*k,(R0-r0)*k,(R0+r0)*k,(R0+r0)*k),fill=f)
        P=lambda a,r:((R0+math.cos(a)*r)*k,(R0+math.sin(a)*r)*k); n=36; d.ellipse(((R0-296)*k,(R0-296)*k,(R0+296)*k,(R0+296)*k),outline=c,width=3*k)
        for i in range(n): a=2*PI*i/n; q=2*PI/n; d.line([P(a,250),P(a,284),P(a+q*.78,284),P(a+q*.78,260),P(a+q*.38,260),P(a+q*.38,272)],fill=c,width=5*k,joint='curve'); d.line([P(a,250),P(a+q,250)],fill=c,width=5*k)
        for i in range(12):   # les phases de la lune
            a=2*PI*i/12-PI/2; x,y=P(a,180); q_=22*k; d.ellipse((x-q_,y-q_,x+q_,y+q_),fill=(36,42,84)); f=math.cos(2*PI*i/12); pts=[(x+q_*math.sin(t),y-q_*math.cos(t)) for t in [PI*j/20 for j in range(21)]]+[(x+q_*math.sin(t)*f,y-q_*math.cos(t)) for t in [PI-PI*j/20 for j in range(21)]]; s_=1 if i<6 else -1; pts=[(x+s_*(px-x),py) for px,py in pts]; d.polygon(pts,fill=(232,214,170)) if i else None
        d.ellipse(((R0-96)*k,(R0-96)*k,(R0+96)*k,(R0+96)*k),fill=(232,214,170)); d.ellipse(((R0-60)*k,(R0-112)*k,(R0+124)*k,(R0+72)*k),fill=(22,28,62)); [d.polygon([P2 for P2 in [((R0+36+math.cos(-PI/2+j*PI/5)*(17 if j%2==0 else 7)*e_+dx)*k,(R0-18+math.sin(-PI/2+j*PI/5)*(17 if j%2==0 else 7)*e_+dy)*k) for j in range(10)]],fill=c) for dx,dy,e_ in ((0,0,1.3),(-32,30,.6),(26,34,.7))]
        [d.ellipse((q-3*k,w-3*k,q+3*k,w+3*k),fill=c) for q,w in [P(r.uniform(0,6.28),r.uniform(112,146)) for _ in range(40)]]
    mettre('tapis',_dessin(640,640,tapis,k=2),1400,0) if False else None; A2=_dessin(560,560,lambda d,k,im:None); im=_dessin(640,640,tapis,k=2); mettre('tapis',im,800,1400)
    def plafond(d,k,im):
        d.rectangle((0,0,600*k,600*k),fill=(16,22,54)); c=(206,164,92); [d.ellipse((x*k-q*k,y*k-q*k,x*k+q*k,y*k+q*k),fill=(214,186,120)) for x,y,q in [(r.uniform(8,592),r.uniform(8,592),r.uniform(.6,2.4)) for _ in range(420)]]
        for L in ([(120,140),(170,110),(210,150),(280,140),(300,200),(240,220)],[(400,120),(440,170),(500,160),(530,220)],[(110,360),(150,410),(140,470),(200,500),(260,470)],[(380,400),(430,380),(470,430),(520,420),(500,500),(440,500)]): d.line([(x*k,y*k) for x,y in L],fill=(150,116,66),width=2*k); [d.ellipse(((x-4)*k,(y-4)*k,(x+4)*k,(y+4)*k),fill=(246,214,130)) for x,y in L]
        d.ellipse((262*k,262*k,338*k,338*k),fill=(232,206,146)); d.ellipse((282*k,252*k,356*k,326*k),fill=(16,22,54))
    mettre('plafond',_dessin(600,600,plafond,k=2),1448,1440)
    A.save(F_IMG); return A
class Prop:
    """Un maillage libre : on ajoute des formes, chacune avec une couleur ou une zone de l'image"""
    def __init__(s): s.V=[];s.F=[];s.U=[]; s.M=[(1,0,0,0),(0,1,0,0),(0,0,1,0)]
    def repere(s,x=0,y=0,z=0,ry=0,e=1,rx=0,rz=0):
        cy,sy=math.cos(math.radians(ry)),math.sin(math.radians(ry)); cx,sx=math.cos(math.radians(rx)),math.sin(math.radians(rx)); cz,sz=math.cos(math.radians(rz)),math.sin(math.radians(rz))
        def f(p): a,b,c=p; a,b=a*cz-b*sz,a*sz+b*cz; b,c=b*cx-c*sx,b*sx+c*cx; a,c=a*cy+c*sy,-a*sy+c*cy; return (x+a*e,y+b*e,z+c*e)
        s.f=f; return s
    def quad(s,P,z,uv=None):   # P : 4 points dans l'ordre inverse des aiguilles, vus de face
        i=len(s.V); s.V+=[s.f(p) for p in P]; s.F.append(tuple(range(i,i+len(P)))); u0,v0,u1,v1=ZONES[z]; s.U.append(uv or [(u0,v0),(u1,v0),(u1,v1),(u0,v1)][:len(P)])
    def grille(s,f,nu,nv,z,ferme=False,zone=False):   # surface f(u,v) ; zone=True : l'image s'étale dessus
        i=len(s.V); u0,v0,u1,v1=ZONES[z]
        for b in range(nv+1):
            for a in range(nu+1): s.V.append(s.f(f(a/nu,b/nv)))
        for b in range(nv):
            for a in range(nu):
                k=i+b*(nu+1)+a; s.F.append((k,k+1,k+nu+2,k+nu+1)); q=[(a/nu,b/nv),((a+1)/nu,b/nv),((a+1)/nu,(b+1)/nv),(a/nu,(b+1)/nv)]; s.U.append([(u0+(u1-u0)*x,v0+(v1-v0)*y) for x,y in q] if zone else [(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
    def ell(s,c,r,z,nu=14,nv=8,t0=0,t1=1,zone=False): 
        r=r if hasattr(r,'__len__') else (r,r,r); s.grille(lambda u,v:(c[0]+r[0]*math.sin(PI*(t0+(t1-t0)*v))*math.sin(2*PI*u),c[1]-r[1]*math.cos(PI*(t0+(t1-t0)*v)),c[2]+r[2]*math.sin(PI*(t0+(t1-t0)*v))*math.cos(2*PI*u)),nu,nv,z,zone=zone)
    def tour(s,c,P,z,nu=14,plis=0,na=0,sx=1): 
        n=len(P)-1; s.grille(lambda u,v:(lambda q:(c[0]+sx*q[0]*(1+plis*math.cos(na*2*PI*u))*math.sin(2*PI*u),c[1]+q[1],c[2]+q[0]*(1+plis*math.cos(na*2*PI*u))*math.cos(2*PI*u)))(P[int(round(v*n))]),nu,n,z)
    def tube(s,L,r,z,n=6):
        R=r if callable(r) else (lambda t:r); m=len(L)-1
        def f(u,v):
            i=int(round(v*m)); a,b=L[max(0,i-1)],L[min(m,i+1)]; t=[b[j]-a[j] for j in range(3)]; l=math.sqrt(sum(q*q for q in t)) or 1; t=[q/l for q in t]; h=(0,1,0) if abs(t[1])<.9 else (1,0,0); p=(h[1]*t[2]-h[2]*t[1],h[2]*t[0]-h[0]*t[2],h[0]*t[1]-h[1]*t[0]); l=math.sqrt(sum(q*q for q in p)) or 1; p=[q/l for q in p]; q2=(t[1]*p[2]-t[2]*p[1],t[2]*p[0]-t[0]*p[2],t[0]*p[1]-t[1]*p[0]); c,si=math.cos(2*PI*u)*R(v),math.sin(2*PI*u)*R(v); return tuple(L[i][j]+p[j]*c+q2[j]*si for j in range(3))
        s.grille(f,n,m,z)
    def boite(s,x0,x1,y0,y1,z0,z1,z,avant=None):
        q=s.quad; q([(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)],z); q([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],avant or z); q([(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)],z); q([(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],z); q([(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],z); q([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],z)
    def feuille(s,p,e,z,a=0,b=0,c=0):   # une feuille morte : deux pans pliés
        ca,sa,cb,sb=math.cos(a),math.sin(a),math.cos(b),math.sin(b); g=lambda x,y:(p[0]+e*(x*ca-y*sa),p[1]+e*(x*sa+y*ca)*sb+e*abs(x)*.35,p[2]+e*(x*sa+y*ca)*cb); s.quad([g(0,-.6),g(.32,-.1),g(.16,.35),g(0,.62)],z); s.quad([g(0,.62),g(-.16,.35),g(-.32,-.1),g(0,-.6)],z)
def poser_prop(L,P,nom,groupe=''):
    """Ajoute le maillage au lieu (repère du jeu)"""
    import bpy; from kit import B
    me=bpy.data.meshes.new(nom); me.from_pydata([B(v) for v in P.V],[],P.F); u=me.uv_layers.new(name='UVMap'); k=0
    for f,uv in zip(P.F,P.U):
        for q in uv[:len(f)]: u.data[k].uv=q; k+=1
    m=bpy.data.materials.get('props')
    if not m or 'props' not in L.cache:
        m=bpy.data.materials.new('props'); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.7; b.inputs['Specular IOR Level'].default_value=.2; t=N.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(F_IMG); N.links.new(t.outputs[0],b.inputs['Base Color']); L.cache['props']=m; 
    m=L.cache['props']; me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(P.F)); me.update(); o=bpy.data.objects.new(nom,me); L.sc.collection.objects.link(o); L.simples(o,'props'); 
    mod=o.modifiers.new('e','EDGE_SPLIT'); mod.split_angle=math.radians(48); bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='e'); o['g']=groupe; L.obj.append(o); return o
# ------------------------------------------------------------ les poupées : grandes jambes, petites bottes, grosse tête, tenue de scène
def poupee(P,n):
    pe='peau '+n; J=dict(romanus=('or_','ocre','orange'),cassie=('bordeaux','noir','or_'),louenn=('nuit','encre','argent'),axel=('terre','brun','creme'),roxane=('grisfonce','noir','rouge'),chloe=('violet','lilas','pastel'))[n]; H=dict(romanus='blond',cassie='chatain',louenn='encre',axel='roux',roxane='noirc',chloe='rose')[n]
    for s in (-1,1): P.tube([(s*.021,.0,.006),(s*.021,.05,0),(s*.019,.10,0),(s*.016,.17,0)],lambda t:.0125-.002*t,pe,8); P.tour((s*.021,0,.004),[(.0,0),(.018,0),(.018,.012),(.014,.02),(.0135,.055),(.0155,.06)],J[1],10); P.ell((s*.021,.010,.018),(.011,.010,.018),J[1],8,5); P.tube([(s*.030,.262,0),(s*.046,.225,.004),(s*.050,.19,.012),(s*.046,.158,.022)],.0072,pe,6); P.ell((s*.045,.150,.024),.0095,pe,8,5)
    if n in('cassie','romanus','chloe'): P.tour((0,.15,0),[(.082 if n=='cassie' else .070,-.045),(.074,-.025),(.052,.02),(.030,.045),(.024,.058)],J[0],24,.09,9); P.tour((0,.15,0),[(.062,-.056),(.058,-.03),(.03,.02)],J[2],20,.12,11)
    else: P.tour((0,.15,0),[(.046,-.012),(.044,.02),(.028,.045),(.025,.058)],J[0],18,.05,6)
    P.tour((0,.205,0),[(.024,0),(.021,.018),(.030,.045),(.033,.06),(.018,.074),(.009,.078)],J[0],14,sx=1.15); P.tour((0,.205,0),[(.0245,-.002),(.0235,.012)],J[2],14,sx=1.15); P.tube([(0,.28,0),(0,.305,0)],.0085,pe,8)
    # la tête : une boule un peu large, le visage peint devant
    c=(0,.348,0); P.ell(c,(.050,.052,.046),pe,18,10); r=(.0508,.0528,.0468)
    P.grille(lambda u,v:(lambda a,b:(c[0]+r[0]*math.cos(b)*math.sin(a),c[1]+r[1]*math.sin(b),c[2]+r[2]*math.cos(b)*math.cos(a)))((u-.5)*1.9,(v-.52)*1.75),12,10,'visage '+n,zone=True)
    P.grille(lambda u,v:(lambda a,b:(c[0]+.0555*math.cos(b)*math.sin(a),c[1]+.004+.0575*math.sin(b),c[2]-.004+.0525*math.cos(b)*math.cos(a)))(PI*(.36+1.28*u),-.75+2.32*v),18,10,H); P.grille(lambda u,v:(lambda a,b:(c[0]+.0558*math.cos(b)*math.sin(a),c[1]+.004+.058*math.sin(b),c[2]-.002+.0530*math.cos(b)*math.cos(a)))((u-.5)*2.4,.62+.95*v),14,5,H)
    if n=='cassie':
        for s in (-1,1): P.tube([(s*.043,.37,-.01),(s*.056,.32,-.004),(s*.058,.26,.004),(s*.050,.20,.008)],lambda t:.017*(1-.6*t),H,8)
        P.tour((0,.398,0),[(.024,0),(.027,.010),(.024,.010)],'or_',10); [P.ell((.026*math.sin(a),.414,.026*math.cos(a)),(.0035,.008,.0035),'or_',6,4) for a in [i*2*PI/6 for i in range(6)]]
    elif n=='romanus':
        [P.quad([(.044*math.sin(a-.12),.356+.044*math.cos(a-.12),-.03),(.044*math.sin(a+.12),.356+.044*math.cos(a+.12),-.03),(.084*math.sin(a),.356+.084*math.cos(a),-.03),(.084*math.sin(a),.356+.084*math.cos(a),-.031)],'or_') for a in [-1.9+i*.317 for i in range(13)]]; [P.quad([(.044*math.sin(a+.12),.356+.044*math.cos(a+.12),-.032),(.044*math.sin(a-.12),.356+.044*math.cos(a-.12),-.032),(.084*math.sin(a),.356+.084*math.cos(a),-.032),(.084*math.sin(a),.356+.084*math.cos(a),-.033)],'or_') for a in [-1.9+i*.317 for i in range(13)]]
        for s in (-1,1): P.tube([(s*.046,.36,-.006),(s*.066,.33,0),(s*.060,.29,.004)],lambda t:.015*(1-.5*t),H,8)
    elif n=='louenn':
        P.tube([(.030,.385,-.012),(.052,.42,-.03),(.066,.462,-.05)],lambda t:.0045+.011*math.sin(PI*min(1,t*1.1)),'blancbleu',6); P.tour((0,.262,0),[(.024,-.004),(.030,.006),(.020,.018)],'argent',12); P.tour((0,.15,-.004),[(.056,-.10),(.050,-.04),(.036,.04),(.030,.06)],'nuit',16,.05,5)
    elif n=='axel': P.ell((-.040,.20,-.034),(.030,.040,.014),'brun2',12,8); P.tube([(-.040,.235,-.034),(-.010,.33,-.046),(.008,.385,-.05)],.005,'brun',6); P.tour((0,.396,-.004),[(.052,-.012),(.052,-.008),(.030,.0),(.027,.020),(.0,.024)],'terre',14)
    elif n=='roxane': P.boite(.026,.034,.10,.165,.014,.020,'argent'); P.boite(.020,.040,.165,.170,.012,.022,'or_'); P.tour((0,.255,0),[(.040,-.004),(.036,.014),(.020,.022)],'fer',12,sx=1.2); [P.tube([(s*.030,.40,.02),(s*.052,.368,.028),(s*.054,.335,.022)],lambda t:.011*(1-.6*t),H,6) for s in (-1,1)]
    elif n=='chloe': [P.ell((s*.044,.402,-.006),.023,H,12,8) for s in (-1,1)]; [P.ell((.070*math.sin(a)*.9,.128+.02*(i%2),.070*math.cos(a)*.9),.0035,'or_',5,4) for i,a in enumerate([k*2*PI/11 for k in range(11)])]
def citrouille(P,x,y,z,r,c,tige='tige',n=10): P2=[(0,0),(.55,.02),(.92,.22),(1,.45),(.88,.70),(.5,.84),(.12,.80)]; P.tour((x,y,z),[(a*r,b*r*1.05) for a,b in P2],c,n*4,.075,n); P.tube([(x,y+.80*r,z),(x+.05*r,y+1.0*r,z),(x+.16*r,y+1.14*r,z+.03*r)],lambda t:.09*r*(1-.4*t),tige,6)
def patin(P,x,y,z,s=1):   # bottine et lame
    P.tube([(x,y+.215,z-.045),(x,y+.13,z-.04),(x,y+.065,z-.030),(x,y+.045,z+.02),(x,y+.038,z+.085),(x,y+.036,z+.125)],lambda t:.041-.012*math.sin(PI*t)-(.012*t),'blanc',10); P.ell((x,y+.036,z+.12),(.028,.026,.03),'blanc',10,6); P.tour((x,y+.215,z-.045),[(.044,0),(.046,.012),(.034,.013)],'pastel',10); P.boite(x-.026,x+.026,y+.004,y+.016,z-.075,z+.14,'brun'); P.boite(x-.004,x+.004,y-.030,y-.010,z-.10,z+.16,'argent'); [P.boite(x-.006,x+.006,y-.012,y+.006,z+a,z+a+.02,'argent') for a in (-.06,.03,.10)]; [P.tube([(x-.03,y+.07+.03*i,z+.012-.012*i),(x+.03,y+.085+.03*i,z+.012-.012*i)],.003,'rose',4) for i in range(5)]
def lapin(P,x,y,z,ry,e,c): P.repere(x,y,z,ry,e); P.ell((0,.05,0),(.045,.048,.066),c,14,8); P.ell((0,.095,.052),(.030,.030,.034),c,12,8); [P.ell((s*.013,.146,.040),(.009,.036,.012),c,8,6) for s in (-1,1)]; P.ell((0,.05,-.068),.016,'creme',8,5); [P.ell((s*.026,.018,.040),(.014,.016,.026),c,8,5) for s in (-1,1)]; P.repere()
def fantome(P,x,y,z,e): P.repere(x,y,z,0,e); P.tour((0,0,0),[(.115,.0),(.108,.03),(.088,.10),(.074,.17),(.060,.215),(.032,.245),(0,.252)],'blanc',28,.075,7); [P.ell((s*.024,.178,.066),(.009,.014,.006),'noir',8,5) for s in (-1,1)]; [P.ell((s*.045,.158,.056),(.011,.007,.005),'pastel',8,4) for s in (-1,1)]; P.repere()
if __name__=='__main__': atlas(); import json; json.dump(ZONES,open('/home/claude/b26/img/props.json','w')); print(len(ZONES),FONT)
