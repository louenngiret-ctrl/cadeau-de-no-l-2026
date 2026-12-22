import sys, subprocess, time; sys.path.insert(0,'/home/claude/tests')
from base import *
def mesure(rac,port,zones):
    s=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=rac,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1920,'height':1080})
        pg.goto(f'http://127.0.0.1:{port}/niveaux/3.3%20La%20travers%C3%A9e%20de%20la%20for%C3%AAt/index.html'); attendre(pg,'window.jeuPret===true',90)
        pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false)')
        for z,X in zones:
            pg.evaluate(f'jeu.aller("{z}",300)'); pg.evaluate('jeu.pas(30)'); R=[]
            for x in X:
                pg.evaluate(f'jeu.placer({x}); jeu.pas(6)')
                R.append(pg.evaluate("(() => { const T=[], c=document.getElementById('jeu').getContext('2d'); for (let i=0;i<5;i++){ const a=performance.now(); jeu.pas(1); jeu.dessiner(); c.getImageData(0,0,1,1); T.push(performance.now()-a);} T.sort((a,b)=>a-b); return Math.round(T[2]); })()"))
            print(rac[-8:],z,dict(zip(X,R)),flush=True)
        b.close()
    s.terminate()
Z=[('foret',[900,10200,24000,35500,43500]),('caverne',[3000,25000,41000]),('marecages',[5200,11500]),('barque',[0]),('cerfs',[600,14300,25500,33000,42500])]
mesure('/tmp/ancien',8771,Z); mesure('/home/claude/depot',8772,Z)
