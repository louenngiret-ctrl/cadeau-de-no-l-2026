import cv2, numpy as np, os
U='/mnt/user-data/uploads/'
F={'icones':'338cd78e-image.png','bulles':'ea4b0271-image.png','fonds':'db9529dd-image.png','vies':'136ea6cf-image.png','rouleau':'7ab1eca6-image.png'}
C={
 'touche E':('icones',161,210,315,315),'touche A':('icones',161,555,315,315),'onglet':('icones',566,242,1153,241),
 'cadre pensee':('bulles',77,204,1727,342),'bulle carton':('bulles',96,679,449,290),'bulle papier':('bulles',611,629,522,381),'bulle froissee':('bulles',1202,603,503,371),
 'fond feuilles':('fonds',99,219,963,710),'fond parchemin':('fonds',1140,305,743,530),
 'vie lune':('vies',97,185,756,801),'vie etoile':('vies',932,200,785,793),
 'rouleau':('rouleau',81,209,1757,662)}
os.makedirs('brut',exist_ok=True)
for n,(s,x,y,w,h) in C.items():
    im=cv2.imread(U+F[s],cv2.IMREAD_UNCHANGED)
    p=4; c=im[max(0,y-p):y+h+p, max(0,x-p):x+w+p].copy()
    # garder uniquement la plus grande composante (pas de miettes)
    a=c[:,:,3]; m=(a>8).astype(np.uint8); n2,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((5,5),np.uint8)),8)
    if n2>2:
        k=1+np.argmax(st[1:,4]); c[:,:,3]=np.where(lab==k,a,0)
    cv2.imwrite('brut/'+n+'.png',c)
    print(n,c.shape, 'alpha semi', ((a>8)&(a<247)).mean().round(3))
import cv2, numpy as np
# 1) rouleau : on adoucit le papier (filigrane de banque d'images très pâle)
c=cv2.imread('brut/rouleau.png',cv2.IMREAD_UNCHANGED); a=c[:,:,3]
h,w=a.shape
cols=np.where((a>250).mean(0)>0)[0]
er=cv2.erode((a>250).astype(np.uint8),np.ones((61,61),np.uint8))
er[:, :150]=0; er[:, w-150:]=0
mask=cv2.GaussianBlur(er.astype(np.float32),(0,0),12)[:,:,None]
rgb=c[:,:,:3]
lisse=cv2.medianBlur(rgb,11); lisse=cv2.bilateralFilter(lisse,9,30,7)
out=(rgb*(1-mask)+lisse*mask).astype(np.uint8)
c[:,:,:3]=out; cv2.imwrite('brut/rouleau net.png',c)
# 2) touches vierges : on efface la lettre blanche
for n in ['touche E','touche A']:
    t=cv2.imread('brut/'+n+'.png',cv2.IMREAD_UNCHANGED); hsv=cv2.cvtColor(t[:,:,:3],cv2.COLOR_BGR2HSV)
    m=((hsv[:,:,2]>200)&(hsv[:,:,1]<60)).astype(np.uint8)
    # seulement la zone centrale (la lettre)
    zone=np.zeros_like(m); zone[60:265,60:265]=1; m=m*zone
    m=cv2.dilate(m,np.ones((7,7),np.uint8))
    t[:,:,:3]=cv2.inpaint(t[:,:,:3],m*255,9,cv2.INPAINT_TELEA)
    cv2.imwrite('brut/'+n.replace('touche','touche vierge')+'.png',t)
# 3) vies vides : grises, sombres, translucides
for n in ['vie lune','vie etoile']:
    t=cv2.imread('brut/'+n+'.png',cv2.IMREAD_UNCHANGED)
    g=cv2.cvtColor(t[:,:,:3],cv2.COLOR_BGR2GRAY); g=(g*0.42).astype(np.uint8)
    v=cv2.merge([g,g,g,(t[:,:,3]*0.55).astype(np.uint8)]); cv2.imwrite('brut/'+n+' vide.png',v)
import cv2, json, os, shutil
from PIL import Image
D='kit/'; B='brut/'
# nom : (fichier brut, largeur finale ou None, usage)
L={
 'cadre pensee':('cadre pensee',None,"Cadre des bulles de pensée, en bas de l'écran, bord bas coupé au ras de l'écran"),
 'bulle carton':('bulle carton',None,'Bulle de dialogue en carton (queue en bas à droite)'),
 'bulle papier':('bulle papier',None,'Bulle de dialogue en papier épais (queue en bas à gauche)'),
 'bulle froissee':('bulle froissee',None,'Bulle de dialogue en papier froissé (queue en bas à gauche)'),
 'fond feuilles':('fond feuilles',None,'Fond de menu : pile de vieilles feuilles (pause, réglages)'),
 'fond parchemin':('fond parchemin',None,'Fond de carte : parchemin déchiré (carte du cadeau, écrans de fin)'),
 'onglet':('onglet',720,'Onglet de menu : bandeau de parchemin (boutons)'),
 'rouleau':('rouleau net',None,'Rouleau du titre de chaque niveau (déroulé à l’entrée du niveau)'),
 'touche E':('touche E',180,'Icône de la touche E (agir), carreau ancien'),
 'touche A':('touche A',180,'Icône de la touche A, carreau ancien'),
 'touche vierge 1':('touche vierge E',180,'Carreau sans lettre (on écrit la touche dessus)'),
 'touche vierge 2':('touche vierge A',180,'Carreau sans lettre (on écrit la touche dessus)'),
 'vie lune':('vie lune',160,'Point de vie de Cacasouille'),
 'vie lune vide':('vie lune vide',160,'Point de vie perdu de Cacasouille'),
 'vie etoile':('vie etoile',160,'Point de vie de Roromanus'),
 'vie etoile vide':('vie etoile vide',160,'Point de vie perdu de Roromanus'),
 'lune grande':('vie lune',420,'Grande lune (écrans de pause et de fin)'),
}
kit={'nom':'Interface parchemin','version':'v1','police':{'fichier':'police parchemin.ttf','famille':'Parchemin','source':'Andiamo a bruciargli la casa (Michele Casanova, licence SIL OFL 1.1), complétée par Claude : accents français, ! ? … ’'},'elements':{}}
for n,(src,w,u) in L.items():
    im=Image.open(B+src+'.png').convert('RGBA')
    if w and im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(D+n+'.webp','WEBP',quality=90,method=5)
    kit['elements'][n]={'fichier':n+'.webp','taille':list(im.size),'usage':u}
shutil.copy('police.ttf',D+'police parchemin.ttf')
json.dump(kit,open(D+'kit.json','w'),ensure_ascii=False,indent=1)
print(sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'Ko')
