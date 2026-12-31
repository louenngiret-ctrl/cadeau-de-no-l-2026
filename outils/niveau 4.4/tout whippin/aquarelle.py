# Met à l'aquarelle les gravures anciennes de la planche « peuple vrai » (elles étaient toutes blanches et sautaient aux yeux dans les décors).
# aquarelle.py <peuple vrai.js> <planche d'origine.webp> <planche peinte.webp>
import sys,json,re,numpy as np
from PIL import Image,ImageFilter
JS,E,S=sys.argv[1:4]; B=json.loads(re.search(r'=\s*(\{.*\})',open(JS,encoding='utf8').read(),re.S).group(1)); im=Image.open(E).convert('RGBA'); A=np.asarray(im).astype(np.float32)/255; rng=np.random.default_rng(4)
# par personnage : des touches de couleur (x, y, rayon, rouge, vert, bleu), x et y de 0 à 1
T={'elephant':[(.5,.4,.5,176,170,186),(.5,.9,.4,150,140,150),(.3,.25,.2,206,176,176)],'elephant trompe':[(.5,.4,.5,184,176,184),(.5,.95,.3,150,138,142),(.2,.2,.2,210,182,176)],
'hippos':[(.25,.4,.3,196,160,172),(.75,.4,.3,170,158,186),(.5,.95,.3,160,130,136)],'pingouins':[(.5,.4,.5,240,226,198),(.6,.93,.18,232,152,66)],'rat a plume':[(.5,.6,.5,188,150,112),(.4,.08,.2,206,72,58),(.75,.55,.2,232,206,166)],
'flamant':[(.4,.3,.35,246,160,156),(.9,.2,.2,250,226,150),(.5,.8,.3,238,136,120)],'triste en habit':[(.5,.12,.14,238,204,172),(.5,.45,.3,112,110,150),(.5,.85,.3,150,122,96)],'chevre a canne':[(.5,.4,.5,214,184,140),(.7,.45,.15,170,104,60),(.5,.95,.2,120,96,76)],
'kangourou':[(.5,.4,.5,218,158,104),(.75,.4,.12,232,214,176)],'vieux barbu':[(.5,.2,.18,236,210,184),(.5,.5,.3,126,88,76),(.5,.85,.3,96,104,92),(.4,.05,.12,150,54,50)],'encapuchonne':[(.5,.35,.4,166,130,98),(.5,.9,.3,122,98,84)],
'cochon au chapeau':[(.5,.5,.35,240,184,172),(.45,.08,.16,232,188,96),(.5,.95,.25,148,172,104)],'loup assis':[(.4,.5,.4,164,150,140),(.4,.2,.2,186,162,138),(.85,.85,.25,140,128,126)],'femme a genoux':[(.5,.12,.14,232,196,160),(.1,.35,.2,236,204,176),(.9,.35,.2,236,204,176),(.5,.65,.3,206,108,84)],
'roi et reine':[(.35,.35,.22,96,118,176),(.68,.35,.22,186,62,66),(.45,.05,.12,240,206,120),(.15,.8,.18,246,240,226)]}
for n,L in T.items():
    for poses in B[n]:
        for x,y,w,h in poses:
            Z=A[y:y+h,x:x+w]; Y,X=np.mgrid[0:h,0:w]; X=X/w; Y=Y/h; g=np.asarray(Image.fromarray((rng.random((h//10+2,w//10+2))*255).astype('uint8')).resize((w,h),Image.BICUBIC))/255-.5; g2=np.asarray(Image.fromarray((rng.random((h//3+2,w//3+2))*255).astype('uint8')).resize((w,h),Image.BICUBIC))/255-.5
            P=np.stack([np.exp(-((X+g*.10-a)**2+((Y+g*.10-b)*1.2)**2)/(2*(r*.75)**2)) for a,b,r,*_ in L]); P/=P.sum(0)+1e-6; C=sum(P[i][...,None]*np.array(L[i][3:],np.float32)/255 for i in range(len(L)))
            lum=Z[...,:3].mean(-1,keepdims=True); C=C*(1+.16*g[...,None]+.08*g2[...,None]); encre=np.array([.16,.10,.12]); N=encre*(1-lum)+C*lum*1.02; N+=(lum>.9)*np.clip(g[...,None],0,1)*.18*(1-C); Z[...,:3]=np.clip(N,0,1)
Image.fromarray((A*255+.5).astype('uint8')).save(S,quality=90,method=6)
