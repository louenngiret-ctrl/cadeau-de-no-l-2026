# toutes les pistes (musiques, ambiances, voix) de chaque niveau, telles que servies : chargées, jouées, suivies par git. Argument : base de l'adresse
import sys, subprocess, urllib.parse, json; sys.path.insert(0,'/home/claude/tests')
from base import *
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/'
srv=serveur() if '127.0.0.1' in base else None
G=set(subprocess.run(['git','ls-files','-z'],cwd='/home/claude/depot',capture_output=True).stdout.decode().split('\0'))
INIT="window.__au=[]; const A=window.Audio; window.Audio=function(s){ const a=new A(s); window.__au.push(a); return a; }; window.Audio.prototype=A.prototype;"
with sync_playwright() as pw:
    for n in ['2.2 Le couloir','2.3 La fresque des héros','3.2 Les cailloux du golem','3.3 La traversée de la forêt']:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); bad=[]
        pg.on('response',lambda r: bad.append((r.status,urllib.parse.unquote(r.url)[-70:])) if r.status>=400 and 'favicon' not in r.url else None)
        pg.add_init_script(INIT); pg.goto(base+'niveaux/'+urllib.parse.quote(n)+'/index.html?t=1'); ok=attendre(pg,'window.jeuPret===true',120)
        pg.mouse.click(500,300); pg.wait_for_timeout(600); pg.keyboard.press('Space'); pg.wait_for_timeout(5500)
        if n.startswith('3.3'):
            pg.evaluate("(()=>{ const N=jeu.N; for (const k of Object.keys(N.C.sons.musiques)) { N.musique(k,0.3,0.1); } for (const k of Object.keys(N.C.sons.ambiances||{})) N.ambiance(k,0.3); N.voix(0.5); })()"); pg.wait_for_timeout(6000)
        P=pg.evaluate("window.__au.map(a=>({f:decodeURIComponent(a.src).replace(/^.*\\/niveaux\\//,'niveaux/').split('?')[0],d:Math.round(a.duration||0),t:+a.currentTime.toFixed(1),p:!a.paused,v:+a.volume.toFixed(2),e:a.error&&a.error.code}))")
        print('==',n,ok,'| pistes',len(P),'| manquantes dans git',[p['f'] for p in P if p['f'] not in G],'| en erreur',[p['f'] for p in P if p['e'] or not p['d']],'| 4xx',bad)
        print('   en lecture :',[(p['f'].split('/')[-1],p['v']) for p in P if p['p']]); b.close()
if srv: srv.terminate()
