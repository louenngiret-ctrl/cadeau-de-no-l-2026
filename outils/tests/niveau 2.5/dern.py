import sys; from jeu25 import *
# derniere image avant la video suivante, en 1920 x 1080, et belles images pour l'apercu
h=serveur(8851); src=open('/home/claude/tests/jeu25.py').read(); a=src.index("pg.evaluate('''()=>{ window.robot"); e=src.index("''')",a); ROB=src[a+len("pg.evaluate('''"):e]
def im(pg): return cv2.imdecode(np.frombuffer(base64.b64decode(pg.evaluate("(()=>{jeu.dessiner();const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');g.fillRect(0,0,1920,1080);for(const k of document.querySelectorAll('canvas'))g.drawImage(k,0,0,1920,1080);return c.toDataURL('image/png')})()").split(',')[1]),'u1'),1)
with sync_playwright() as p:
    for sc,ts in (('ossuaire',[9]),('sortie',[29.4])):
        b,pg=nav(p,1920,1080); pg.add_init_script('window.TEST25={qualite:1}'); pg.goto('http://127.0.0.1:8851/'+urllib.parse.quote('niveaux/2.5 Le miroir de la Lune/index.html')+'?scene='+sc); pg.wait_for_function('window.jeuPret',timeout=90000); pg.evaluate(ROB); pg.evaluate('window.PASSE=1.2'); t=0
        for T in ts:
            n=round((T-t)*60); t=T
            while n>0:
                k=min(n,60); s=pg.evaluate('n=>robot(n)',k); n-=k
                if sc=='sortie' and s['chapitre']=='derniere image': break
            I=im(pg); print(sc,T,s['chapitre'],I.shape); cv2.imwrite(f'/tmp/D {sc} {T}.png',I)
        b.close()
h.shutdown()
