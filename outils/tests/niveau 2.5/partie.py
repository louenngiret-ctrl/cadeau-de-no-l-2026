import sys; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur()
with sync_playwright() as p:
    b,pg=ouvrir(p,'echecs'); im=[]; V='/home/claude/travail/vues/'
    def cap(n): f=V+f'ech_{n}.jpg'; sauve(pg.evaluate('jeu.image()'),f); im.append(f)
    def av(s): return json.loads(pg.evaluate(f'__av({s})'))
    def clic(c):  # vrai clic de souris, sur la case demandée, à travers l'écran
        pg.evaluate("(c)=>{const [x,y]=jeu.N.EC.image(ECHECS.numero(c));const s=jeu.N.E.souris;s.x=x;s.y=y;s.vue=true;jeu.pas(1);jeu.presse('Souris0');jeu.pas(1);jeu.relache('Souris0');jeu.pas(1);}",c)
    print(av(5)['echecs']); cap(0)
    for i,m in enumerate('e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1g1 f6e4 f1e1 d7d5 c4d5 d8d5 b1c3 d5a5 c3e4 c8e6 d2d3 e8c8'.split()):
        clic(m[:2]); 
        if i==5: cap('sel')
        clic(m[2:]); e=av(1.6)['echecs']
        if e['coups']!=i+1: print('BLOQUE',m,e)
        if i in (6,7,11,17): cap(i)
    print(e); 
    # abandon des noirs : bouton, puis confirmation
    pg.evaluate("()=>{const s=jeu.N.E.souris;s.x=1700;s.y=1010;s.vue=true;jeu.pas(1);jeu.presse('Souris0');jeu.pas(1);jeu.relache('Souris0');jeu.pas(40);}"); cap('ab'); pg.evaluate("()=>{jeu.presse('ArrowDown');jeu.pas(1);jeu.relache('ArrowDown');jeu.presse('Enter');jeu.pas(1);jeu.relache('Enter');}")
    av(2.5); cap('roi'); av(1.6); cap('chute'); e=av(6); cap('fin'); print(e['chapitre'],e['carton']); e=av(4); cap('fin2'); print(e['chapitre'])
    print('ERREURS',propre(pg.err)[:6]); b.close()
import cv2,numpy as np
v=[cv2.resize(cv2.imread(f),(960,540),interpolation=cv2.INTER_AREA) for f in im]
if len(v)%2: v.append(np.zeros_like(v[0]))
cv2.imwrite(V+'ech.jpg',np.vstack([np.hstack(v[i:i+2]) for i in range(0,len(v),2)]),[1,85])
