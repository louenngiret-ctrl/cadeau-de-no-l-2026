"""Tout le parcours de « Cadeau Noël », étape par étape, dans un ordre de portes : chaque vidéo est avancée près de sa fin, chaque niveau est chargé jusqu'à être jouable,
puis envoie « fin » comme en vrai. Vérifie : ce qui suit, les fichiers manquants, les erreurs, le lecteur bien parti. python3 parcours.py roromanus|cacasouille [port]"""
import sys,os,re,threading,http.server,urllib.parse,time
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); PORTE=sys.argv[1]; PORT=int(sys.argv[2]) if len(sys.argv)>2 else 8890
class S(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): return R+urllib.parse.unquote(p.split('?')[0].split('#')[0])
    def log_message(s,*a): pass
    def do_GET(s):
        r=s.headers.get('Range'); f=s.translate_path(s.path)
        if not r or not os.path.isfile(f): return super().do_GET()
        n=os.path.getsize(f); m=re.match(r'bytes=(\d*)-(\d*)',r); a=int(m[1] or 0); b=min(n-1,int(m[2]) if m[2] else n-1)
        s.send_response(206); s.send_header('Content-Type',s.guess_type(f)); s.send_header('Accept-Ranges','bytes'); s.send_header('Content-Range',f'bytes {a}-{b}/{n}'); s.send_header('Content-Length',str(b-a+1)); s.end_headers()
        with open(f,'rb') as g:
            g.seek(a); reste=b-a+1
            try:
                while reste>0: d=g.read(min(1<<18,reste)); s.wfile.write(d); reste-=len(d)
            except (BrokenPipeError,ConnectionResetError): pass
h=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),S); threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':640,'height':360}); err=[]; manque=[]; ou=['?']
    pg.add_init_script("for (const k of ['TEST25','TEST26','TEST35','TEST36','TEST44']) window[k]={qualite:.25};" if 'vite' in sys.argv else '0')
    pg.on('pageerror',lambda e:err.append((ou[0],str(e)[:200]))); pg.on('console',lambda m:err.append((ou[0],m.text[:200])) if m.type=='error' and '404' not in m.text else None); pg.on('response',lambda r: manque.append((ou[0],urllib.parse.unquote(r.url))) if r.status>=400 and 'favicon' not in r.url else None)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.evaluate("p=>{ P={i:0,premiere:null,artefacts:[],forcer:p}; sauver(); window.MSG=[]; addEventListener('message',e=>{ if(e.data&&e.data.cadeau) MSG.push(e.data.cadeau+(e.data.nom?' '+e.data.nom:'')); },true); }",PORTE)
    pg.evaluate("document.getElementById('go').click()"); fini=False; n=0
    while not fini and n<30:
        n+=1; t0=time.time(); pg.wait_for_timeout(900); e=pg.evaluate("enCours&&{id:enCours.id,type:enCours.type,i:P.i}")
        if not e: print('plus d’étape :',pg.evaluate("scene.textContent.slice(0,60)")); break
        ou[0]=e['id']; i=e['i']
        if e['type']=='video':
            v=f'document.querySelector("video[data-etape=\\"{e["id"]}\\"]")'
            while time.time()-t0<60 and not pg.evaluate(f'!!({v}&&{v}.currentTime>0.4&&!{v}.paused)'): pg.wait_for_timeout(100)
            etat='vidéo part en %.1f s, durée %.1f'%(time.time()-t0,pg.evaluate(f'{v}.duration')); pg.wait_for_timeout(1800)   # le niveau suivant se met en place derrière
            E=pg.evaluate("enCours.enchaine||null"); pg.evaluate(f"{v}.currentTime=({(E or {}).get('fin') or -0.3})>0?{(E or {}).get('fin') or 0}-1.5:{v}.duration-1.8")
        else:
            f=None
            while time.time()-t0<240:
                f=next((x for x in pg.frames if f'/{e["id"]} ' in urllib.parse.unquote(x.url)),None)
                try:
                    if f and f.evaluate("!!window.jeuPret||/^1\\.3|^1\\.5|^4\\.2/.test('%s')"%e['id']): break
                except Exception: pass
                pg.wait_for_timeout(300)
            pg.wait_for_timeout(2500); etat='niveau prêt en %.1f s'%(time.time()-t0)+(' ; charge encore affiché' if f.evaluate("!!(document.getElementById('charge')&&document.getElementById('charge').textContent)") else '')
            if e['id']=='1.5': f.evaluate("p=>parent.postMessage({cadeau:'porte',nom:p},'*')",PORTE)
            f.evaluate("parent.postMessage({cadeau:'fin'},'*')")
        t1=time.time()
        while time.time()-t1<90 and pg.evaluate('P.i')==i: pg.wait_for_timeout(60)
        j=pg.evaluate('P.i'); print(f"{e['id']} : {etat} → étape {j} {pg.evaluate('(sequence(P.premiere)[P.i]||{}).id')}",'' if j==i+1 else 'PROBLÈME',flush=True)
        if j>=pg.evaluate('sequence(P.premiere).length'): fini=True; pg.wait_for_timeout(1500); print('fin :',pg.evaluate("scene.textContent.trim().slice(0,60)"))
    print('messages',pg.evaluate('MSG.filter(m=>!/^(pret|go|chauffe)/.test(m))')); print('manquants',manque); print('erreurs',err[:10]); b.close()
h.shutdown()
