import sys; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur(); V='/home/claude/travail/vues/'
def plan(sc,temps,opt,noms):
    with sync_playwright() as p:
        b,pg=ouvrir(p,sc,1,1920,1080); t=0
        for x,n in zip(temps,noms):
            pg.evaluate(f'__av({x-t},{opt})'); t=x
            sauve(pg.evaluate("(()=>{jeu.dessiner();const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');g.fillRect(0,0,1920,1080);if(jeu.N.vue==='3d')g.drawImage(document.getElementById('monde'),0,0,1920,1080);g.drawImage(document.getElementById('jeu'),0,0);return c.toDataURL('image/jpeg',.93)})()"),V+n+'.jpg'); print(n)
        print(propre(pg.err)[:4]); b.close()
if __name__=='__main__': plan(sys.argv[1],[float(x) for x in sys.argv[2].split(',')],sys.argv[4] if len(sys.argv)>4 else '{}',sys.argv[3].split(','))
