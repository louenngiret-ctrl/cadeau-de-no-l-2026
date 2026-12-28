# Images reprises des niveaux précédents pour la prairie du 3.6 (v0.2) : copiées à la taille utile dans « assets/Le refuge de la déesse ».
import os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets'); S='Le refuge de la déesse'
L={'La traversée de la forêt':{'stalactites 01':300,'stalactites 02':330,'stalactites 03':360,'cristal 01':240,'cristal 02':220,'cristal 06':300,'cristal 07':260,'cristal 08':300,'cristal 09':300,'cristal 10':240,'cristal 13':260,'cristal 14':260,'roche cave 01':420,'roche cave 02':560,'roche cave 03':520,'roche cave 05':520,'roche cave 08':480,'rocher cave 01':420,'colonne':820,'ruine arche mousse':760,'ruine fenetre':640,'ruine colonnade':620,'statue ange 02':520,'lanterne':190,'luth debout':300,'barque':200,'ponton cote':170,'tronc mousse 01':230,'souche couchee mousse':250,'muret mousse':200,'maison arbre':620,'racines mortes':420,'roche mousse 01':240,'roche mousse 03':240},
 'Forêt de Brocèlyendeux':{'champignon grand 01':420,'champignon grand 02':420,'tronc couche 03':200,'buisson baies 01':260,'buisson baies 02':260}}
t=0
for d,q in L.items():
    for n,h in q.items():
        im=Image.open(f'{R}/{d}/{n}.webp').convert('RGBA'); b=im.getchannel('A').getbbox(); im=im.crop(b)
        if im.height>h: im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
        o=f'{R}/{S}/{n}.webp'; im.save(o,quality=84,method=6); t+=os.path.getsize(o); print(n,im.size,os.path.getsize(o)//1024,'Ko')
for i in range(1,5):
    im=Image.open(f'{R}/../marionnettes/herisson/poses/pose {i}.webp').convert('RGBA'); im=im.crop(im.getchannel('A').getbbox()); im.thumbnail((260,260)); o=f'{R}/{S}/herisson {i}.webp'; im.save(o,quality=86); t+=os.path.getsize(o); print('herisson',i,im.size)
for n,k in (('hirondelle',4),('pie',5)):
    for i in range(1,k+1):
        im=Image.open(f'{R}/../marionnettes/oiseaux/{n} {i}.webp').convert('RGBA'); im.thumbnail((150,150)); o=f'{R}/{S}/{n} {i}.webp'; im.save(o,quality=86); t+=os.path.getsize(o)
print(t//1024,'Ko')
