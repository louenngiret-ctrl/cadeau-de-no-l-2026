import sys,time; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur()
with sync_playwright() as p:
    b,pg=nav(p,960,540); 
    for sc in ('combat1','echecs','boss'):
        pg.goto(U+'?scene='+sc); pg.wait_for_function('window.jeuPret',timeout=90000); pg.wait_for_timeout(9000); e=json.loads(pg.evaluate('JSON.stringify(jeu.etat)')); print(sc,e['temps'],e['chapitre'],e['mode'],'qualite',pg.evaluate('jeu.N.S.qualite'),'verrou',pg.evaluate('!!document.pointerLockElement'),'menu',e['menu'])
    pg.mouse.click(400,300); pg.wait_for_timeout(1500); print('verrou apres clic',pg.evaluate('!!document.pointerLockElement')); y0=json.loads(pg.evaluate('JSON.stringify(jeu.etat)'))['yaw']; pg.mouse.move(600,300,steps=6); pg.wait_for_timeout(1200); print('yaw',y0,json.loads(pg.evaluate('JSON.stringify(jeu.etat)'))['yaw']); pg.keyboard.press('Escape'); pg.wait_for_timeout(1500); print('menu apres Echap',json.loads(pg.evaluate('JSON.stringify(jeu.etat)'))['menu'], pg.evaluate('!!document.pointerLockElement')); pg.screenshot(path='/home/claude/travail/vues/pause.png')
    print(propre(pg.err)[:6]); b.close()
    # reprise après rechargement
    b,pg=nav(p,960,540); pg.goto(U); pg.evaluate("localStorage.setItem('cadeau-noel-2.5-reprise','defi2')"); pg.goto(U); pg.wait_for_function('window.jeuPret',timeout=90000); pg.wait_for_timeout(2000); print(pg.evaluate('JSON.stringify(jeu.etat.choix)')); pg.screenshot(path='/home/claude/travail/vues/reprise.png'); pg.keyboard.press('Enter'); pg.wait_for_timeout(4000); print(pg.evaluate('jeu.etat.chapitre'),propre(pg.err)[:4]); b.close()
    # dernière image du niveau, sans interface
    b,pg=ouvrir(p,'sortie',1,1920,1080); 
    for i in range(400):
        e=json.loads(pg.evaluate("__av(.1,{robot:1})"))
        if e['chapitre']=='derniere image': break
    sauve(pg.evaluate("(()=>{jeu.dessiner();const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');g.fillRect(0,0,1920,1080);g.drawImage(document.getElementById('jeu'),0,0);return c.toDataURL('image/png')})()"),'/tmp/der.png'); print(e['chapitre'],e['x']); b.close()
import cv2; i=cv2.imread('/tmp/der.png'); print(i.shape); cv2.imwrite('/home/claude/sorties/Raccord fin du 2.5 vers la suite.png',i)
