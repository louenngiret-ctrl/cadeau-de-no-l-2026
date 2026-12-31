import sys,time,base64; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import banc
from playwright.sync_api import sync_playwright
import urllib.parse,json
pw=sync_playwright().start(); br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=banc.ARGS)
# 1. fichier unique, hors ligne
c=br.new_context(viewport={'width':1280,'height':720},offline=True); p=c.new_page(); err=[]; req=[]
p.on('pageerror',lambda e:err.append(str(e)[:400])); p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else None); p.on('requestfailed',lambda r:req.append(r.url[:200]))
p.add_init_script('window.TEST44={qualite:.4}'); t0=time.time(); p.goto('file://'+urllib.parse.quote('/tmp/sf/4.4 Le médaillon des merveilles v0.1.html')+'?scene=medaillon',timeout=120000)
for _ in range(400):
    if p.evaluate('window.jeuPret||window.jeuErreur||false'): break
    time.sleep(.3)
print('chargé en',round(time.time()-t0,1),p.evaluate('window.jeuErreur||""')); p.evaluate("()=>{N44.son.muet=true; for(let i=0;i<60*8;i++)jeu.pas(1);}"); open('/tmp/fu.jpg','wb').write(base64.b64decode(p.evaluate('()=>jeu.image(.85)').split(',')[1]))
print('erreurs',err[:4],'demandes ratées',[r for r in req if not r.startswith('data:')][:6]); c.close(); br.close(); pw.stop()
