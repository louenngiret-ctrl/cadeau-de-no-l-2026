# python3 dis.py [-r] fichier.js : exécute le script dans la page ; -r recharge d'abord. im('nom') enregistre /tmp/j_nom.jpg
import sys,base64,time
from playwright.sync_api import sync_playwright
import glob,os
[os.remove(q) for q in glob.glob('/tmp/j_*.jpg')] if '-g' not in sys.argv else 0
r='-r' in sys.argv; d3='-3' in sys.argv; f=[a for a in sys.argv[1:] if a not in('-r','-g','-3')]; src=open(f[0],encoding='utf8').read()
q=[a for a in f[1:]]; url="http://127.0.0.1:8765/niveaux/3.6 Le refuge de la déesse/index.html"+(q[0] if q else '')
with sync_playwright() as p:
    b=p.chromium.connect_over_cdp('http://127.0.0.1:9333'); c=b.contexts[0]; g=c.pages[0] if c.pages else c.new_page(); L=[]
    g.on('pageerror',lambda e:L.append('ERR '+str(e.stack or e)[:900])); g.on('console',lambda m:L.append(m.type+' '+m.text[:700]) if m.type in('error','warning') and not any(x in m.text for x in ('GPU','Canvas2D','pbrSpecular','404')) else None)
    g.set_viewport_size({'width':960,'height':540})
    if r:
        g.add_init_script("window.TEST36={qualite:%s,reflets:1,sans3d:%s};"%(__import__("os").environ.get("Q","0.5"),'false' if d3 else 'true')); t=time.time(); g.goto(url); g.wait_for_function('window.jeuPret||window.jeuErreur',timeout=280000); e=g.evaluate('window.jeuErreur||null'); print('chargé',round(time.time()-t,1),'s'); 
        if e: print(e)
    t=time.time(); g.evaluate("window.IMS=[]; window.im=(n)=>IMS.push([n,jeu.image(.86)]); window.N=N35; window.pas=(n)=>jeu.pas(n); 0")
    g.evaluate(open('/home/claude/kit/robot36.js',encoding='utf8').read())
    try: v=g.evaluate('(async()=>{'+src+'\n})()'); print('→',v) if v is not None else None
    except Exception as x: print('ECHEC',str(x)[:1500])
    for n,d in g.evaluate('IMS'): open(f'/tmp/j_{n}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
    print('\n'.join(L[:14])); print(round(time.time()-t,1),'s')
