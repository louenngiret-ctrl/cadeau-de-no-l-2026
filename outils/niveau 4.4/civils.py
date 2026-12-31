# Les habitants oubliés : huit planches de Louenn (face, côté, dos), découpées en marionnettes
from boss import *
import boss
boss.K=0.66
I=np.interp
# en % de la largeur et de la hauteur. sh, el, wr, ti : épaule, coude, poignet, bout des doigts (bras gauche de l'image) ; hw : demi-largeur ; bord : silhouette du buste derrière le bras
HB=dict(sh=(17,22),el=(10,37.5),wr=(11,52),ti=(13,61),hw=(9,8.5,7.5,7.5))
C={
 1:dict(cou=16,hanche=50,ourlet=50.5,gen=72,che=91,bord=[(20,24),(40,22),(50,18),(62,17)],pant=1,cote='gauche',legx=(33,67)),
 2:dict(cou=16,hanche=40,ourlet=86,gen=66,che=92,HB=dict(sh=(17,22),el=(10,37),wr=(11,50),ti=(12,60.5),hw=(9,8.5,7,7)),bord=[(20,25),(38,25),(45,15),(60,7)],cote='gauche',legx=(35,65)),
 3:dict(cou=16.5,hanche=41,ourlet=88,gen=66,che=92,HB=dict(sh=(17,24),el=(10,38),wr=(11,50),ti=(12,60.5),hw=(9,8.5,7,7)),bord=[(20,22),(38,24),(45,15),(60,7)],cote='gauche',legx=(33,67)),
 4:dict(cou=15,hanche=52,ourlet=57,gen=74,che=90,HB=dict(sh=(19,21),el=(11,37),wr=(11,51),ti=(13,61),hw=(10,10,9,8)),bord=[(20,24),(40,19),(57,14),(62,17)],pant=1,cote='gauche',legx=(33,67)),
 5:dict(cou=15,hanche=43,ourlet=71,gen=73,che=91,HB=dict(sh=(19,25),el=(11,40),wr=(10,53),ti=(11,61),hw=(9,9,8,7)),bord=[(22,24),(42,24),(50,15),(62,10)],cote='droite',legx=(31,69)),
 6:dict(cou=19,hanche=41,ourlet=94,gen=66,che=95,HB=dict(sh=(21,23),el=(16,38),wr=(14,54),ti=(13,67),hw=(9,10,10,11)),bord=[(20,28),(40,27),(55,17),(67,12)],cote='droite',legx=(38,62)),
 7:dict(cou=19,hanche=40,ourlet=94,gen=66,che=95,HB=dict(sh=(17,22),el=(10,38),wr=(10,51),ti=(12,60.5),hw=(9,8.5,7.5,7.5)),bord=[(20,25),(38,26),(46,17),(61,10)],cote='droite',legx=(38,62)),
 8:dict(cou=16,hanche=43,ourlet=73,gen=75,che=91,HB=dict(sh=(17,23),el=(10,38),wr=(10,53),ti=(12,61),hw=(9.5,9.5,8.5,8)),bord=[(20,24),(40,22),(50,15),(61,13)],cote='droite',legx=(31,69))}
def monter(i):
    q=C[i]; a=lire(f'Civils souvenirs (paysans, civils, etc) ({i}).png'); R,l=comps(a,6000); VU={}
    for nv,r in zip(('face','profil','dos'),R[:3]):
        x,y,w,h=r[:4]; im=net(a[y-3:y+h+3,x-3:x+w+3].copy()); hh,ww=im.shape[:2]; Y,X=np.mgrid[0:hh,0:ww].astype('f4'); px,py=ww/100,hh/100
        V=Vue.__new__(Vue); V.P=[]; V.sol=hh-4; V.centre=ww/2; V.regard=q['cote'] if nv=='profil' else None
        B=q.get('HB',HB); corps=im.copy(); bras_=[]
        if nv!='profil' or q['cote']=='gauche':
            for sg in (1,-1):
                b=dict(B); 
                if nv=='profil': b=dict(sh=(16,25),el=(9,39),wr=(8,51),ti=(8,60),hw=(10,8,7,7)) if sg==1 else dict(sh=(17,24),el=(13,39),wr=(19,51.5),ti=(25,61),hw=(11,11,10,9))
                f=lambda p:(p[0] if sg==1 else 100-p[0],p[1]); XX=X/px if sg==1 else 100-X/px; YY=Y/py
                ys=[b['sh'][1],b['el'][1],b['wr'][1],b['ti'][1]]; ax=I(YY,ys,[b['sh'][0],b['el'][0],b['wr'][0],b['ti'][0]]); hw=I(YY,ys,b['hw']); inn=ax+hw
                m=ss(1.2,-1.2,XX-inn)*ss(b['sh'][1]-6.5,b['sh'][1]-4.5,YY+np.clip((XX-b['sh'][0])*.22,-2,3))*ss(b['ti'][1]+1.2,b['ti'][1]+.2,YY)
                br=im.copy(); br[...,3]=(br[...,3]*m).astype('uint8'); 
                # le buste continue derrière le bras : couleurs voisines étirées jusqu'à sa silhouette
                bd=I(YY,[u for u,_ in q['bord']],[v for _,v in q['bord']]); 
                if nv=='profil': bd=I(YY,[20,40,60],[20,17,12] if sg==1 else [16,17,14])
                mi=inn+1.5; srcX=np.where(XX<mi,mi+(mi-XX)*.55,XX); srcX=(srcX if sg==1 else 100-srcX)*px; fill=cv2.remap(corps,srcX.astype('f4'),Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
                z=(m>.02)&(YY<b['ti'][1]+1.3)&(YY>b['sh'][1]-7); garde=ss(-.8,.8,XX-bd); corps[z]=fill[z]; corps[...,3]=np.where(z,(fill[...,3]*garde).astype('uint8'),corps[...,3])
                bras_.append(('G' if sg==1 else 'D',br,*[ (f(b[k])[0]*px,f(b[k])[1]*py) for k in ('sh','el','wr')]))
        else:   # vrai profil : un seul bras visible, au milieu du corps ; l'autre est le même, plus sombre
            b={5:dict(sh=(46,25),el=(47,41),wr=(62,54),ti=(66,61.5),hw=(17,15,13,14)),6:dict(sh=(47,24),el=(45,40),wr=(54,55),ti=(52,67),hw=(17,18,20,20)),7:dict(sh=(40,23),el=(44,40),wr=(58,54),ti=(63,60.5),hw=(15,13,11,11)),8:dict(sh=(42,23),el=(47,40),wr=(64,54),ti=(68,61),hw=(19,18,14,14))}[i]
            YY,XX=Y/py,X/px; ys=[b['sh'][1],b['el'][1],b['wr'][1],b['ti'][1]]; ax=I(YY,ys,[b['sh'][0],b['el'][0],b['wr'][0],b['ti'][0]]); hw=I(YY,ys,b['hw']); d=np.abs(XX-ax)-hw
            m=ss(1.5,-1.5,d)*ss(b['sh'][1]-7,b['sh'][1]-4,YY-np.clip(((XX-b['sh'][0])/b['hw'][0])**2*3,0,5))*ss(b['ti'][1]+1.2,b['ti'][1]+.2,YY); br=im.copy(); br[...,3]=(br[...,3]*m).astype('uint8')
            g=(np.clip(ax-hw-2,1,99)*px).astype('f4'); dr=(np.clip(ax+hw+2,1,99)*px).astype('f4'); A=cv2.remap(im,g,Y,cv2.INTER_LINEAR); D=cv2.remap(im,dr,Y,cv2.INTER_LINEAR); t=np.clip((X-g)/np.maximum(dr-g,1),0,1)[...,None]; wa=A[...,3:]/255.*(1-t)+1e-4; wd=D[...,3:]/255.*t+1e-4; mel=(A[...,:3]*wa+D[...,:3]*wd)/(wa+wd); mel=cv2.GaussianBlur(mel.astype('f4'),(0,0),3); mm=np.clip(m*1.4,0,1)[...,None]; corps[...,:3]=(corps[...,:3]*(1-mm)+mel*mm).clip(0,255).astype('uint8')
            P=[(b[k][0]*px,b[k][1]*py) for k in ('sh','el','wr')]; lo=br.copy(); lo[...,:3]=(lo[...,:3]*.72).astype('uint8'); bras_=[('G',lo,*P),('D',br,*P)]
        YY,XX=Y/py,X/px
        # tête, buste (avec la jupe), jambes
        cou=q['cou']+(0 if nv!='dos' else 1); cx={'face':50,'dos':50,'profil':46 if q['cote']=='gauche' else 58}[nv]
        voile={6:(1,),7:(1,)}.get(i); bt=cou+ (0 if not voile else 1)
        t=corps.copy(); t[...,3]=(t[...,3]*ss(bt+1.5,bt-1.0,YY)).astype('uint8'); V.met('tete',t,0,0,1,(cx*px,(cou-1.5)*py),46)
        o=q['ourlet']; b=corps.copy(); b[...,3]=(b[...,3]*ss(bt-3.5,bt-1.5,YY)*(ss(o+1.4,o+.6,YY) if q.get('pant') else ss(o+4,o+1.5,YY))).astype('uint8')
        if q.get('pant') and nv!='face': pass
        jup=not q.get('pant'); hy=q['hanche']; k={'tissu':(hy-2)*py} if jup else {}; V.met('torse',b,0,0,1,(50*px,(hy-2)*py),40,**k); rien(V,50*px,(hy+1.5)*py)
        mil=50 if nv!='profil' else (48 if q['cote']=='gauche' else 50)
        for c,sg in (('G',1),('D',-1)):
            j=corps.copy(); lx=q['legx'][0 if sg==1 else 1]
            if nv=='profil' and q['cote']=='droite':   # jambes qui se recouvrent : la même, l'une plus sombre
                hs=o-1; j[...,3]=(j[...,3]*ss(hs-9,hs-8,YY)).astype('uint8'); lx=46
                if c=='G': j[...,:3]=(j[...,:3]*.72).astype('uint8')
            else:
                if nv=='profil': lx=(36 if sg==1 else 68)
                coupe=I(YY,[0,70,100],[mil,mil,mil+(6 if nv=='profil' else 0)]); j[...,3]=(j[...,3]*ss(-.5,.5,(coupe-XX)*sg)*ss(o-9 if jup else hy-2,o-8 if jup else hy,YY)).astype('uint8')
            if not (nv=='profil' and q['cote']=='droite') and jup:   # sous la jupe, la jambe remonte (rangée étirée)
                srcY=np.where(YY<o+1.2,o+1.2+(o+1.2-YY)*.25,YY)*py; j2=cv2.remap(corps,X,srcY.astype('f4'),cv2.INTER_LINEAR); j2[...,3]=(j2[...,3]*ss(-.5,.5,(mil-XX)*sg)*ss(o-10,o-9,YY)).astype('uint8'); j=j2
            jambe(V,c,j,0,0,(lx*px,(hy+2)*py),(lx*px,q['gen']*py),(lx*px,q['che']*py),(18 if c=='G' else 21))
        for (c,br,sh,el,wr) in bras_:
            n=np.hypot(wr[0]-el[0],wr[1]-el[1]); ux,uy=(wr[0]-el[0])/n,(wr[1]-el[1])/n; cm=lambda X,Y,wr=wr,ux=ux,uy=uy:ss(-6,6,(X-wr[0])*ux+(Y-wr[1])*uy)
            loin=(nv=='profil' and c=='G'); bras(V,c,br,0,0,sh,el,wr,coupeMain=cm,z=6 if loin else 48,recouvre=55)
        VU[nv]=V
    return VU
if __name__=='__main__':
    A=[]
    for i in range(1,9): V=monter(i); sortir(f'Habitant {i}',V,None); A.append(apercu(V,1350)[250:,100:2500])
    A=[cv2.resize(x,None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA) for x in A]; cv2.imwrite('vu/civ2.jpg',np.vstack([np.hstack(A[:3]),np.hstack(A[3:6]),np.hstack(A[6:]+[A[0]*0])]))
