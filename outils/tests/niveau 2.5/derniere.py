import sys; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur()
with sync_playwright() as p:
    # dernière image du niveau, sans interface
    b,pg=ouvrir(p,'sortie',1,1920,1080); 
    for i in range(400):
        e=json.loads(pg.evaluate("__av(.1,{robot:1})"))
        if e['chapitre']=='derniere image': break
    sauve(pg.evaluate("(()=>{jeu.dessiner();const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');g.fillRect(0,0,1920,1080);g.drawImage(document.getElementById('jeu'),0,0);return c.toDataURL('image/png')})()"),'/tmp/der.png'); print(e['chapitre'],e['x']); b.close()
import cv2; i=cv2.imread('/tmp/der.png'); print(i.shape); cv2.imwrite('/home/claude/sorties/Raccord fin du 2.5 vers la suite.png',i)
