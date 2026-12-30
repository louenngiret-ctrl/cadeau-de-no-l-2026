"""Raccords vidéo 2.1 → 2.2 et vidéo 3.1 → 3.2 dans « Cadeau Noël », comme un vrai joueur (clic sur « Commencer », aucune permission de son forcée).
Mesure image par image ce qui est visible (luminosité), qui joue, et prend des captures dans /tmp/r. python3 raccord21.py 2.1 (ou 3.1) [port]"""
import sys,os,re,threading,http.server,urllib.parse,time
from playwright.sync_api import sync_playwright
V=sys.argv[1] if len(sys.argv)>1 else '2.1'; N={'2.1':'2.2','3.1':'3.2'}[V]; PORTE={'2.1':'cacasouille','3.1':'roromanus'}[V]
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); PORT=int(sys.argv[2]) if len(sys.argv)>2 else 8871; SORTIE='/tmp/r'; os.makedirs(SORTIE,exist_ok=True)
class S(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): return R+urllib.parse.unquote(p.split('?')[0].split('#')[0])
    def log_message(s,*a): pass
    def do_GET(s):   # avec les lectures partielles, comme GitHub Pages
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
SONDE='''()=>{ window.TR=[]; const c=document.createElement('canvas'); c.width=48; c.height=27; const g=c.getContext('2d',{willReadFrequently:true}); const lum=(i)=>{ try{ g.fillStyle='#000'; g.fillRect(0,0,48,27); g.drawImage(i,0,0,48,27); const d=g.getImageData(0,0,48,27).data; let s=0; for(let k=0;k<d.length;k+=4) s+=d[k]+d[k+1]+d[k+2]; return +(s/(48*27*3)).toFixed(1);}catch(e){return -1} };
 const pas=()=>{ const el=[...document.querySelectorAll('#scene>*')].filter(e=>getComputedStyle(e).visibility!=='hidden'), h=el[el.length-1]; let l=null,q='rien'; if(h&&h.tagName==='VIDEO'){ q='video '+h.dataset.etape+' '+h.currentTime.toFixed(2)+(h.paused?' pause':''); l=lum(h); } else if(h&&h.tagName==='IFRAME'){ const d=h.contentDocument; const ch=d&&d.getElementById('charge'); q='niveau '+decodeURI(h.src).split('niveaux/')[1].slice(0,4)+(ch?' charge['+ch.textContent+']':''); const k=d&&d.getElementById('jeu'); l=k?lum(k):null; } else if(h) q=h.className||h.tagName; TR.push([+(performance.now()/1000).toFixed(3),q,l,+getComputedStyle(document.getElementById('voile')).opacity]); requestAnimationFrame(pas); }; pas(); }'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
    pg=b.new_page(viewport={'width':1280,'height':720}); err=[]; manque=[]
    pg.on('pageerror',lambda e:err.append(str(e))); pg.on('console',lambda m:err.append(m.text[:200]) if m.type=='error' else None); pg.on('response',lambda r: manque.append(urllib.parse.unquote(r.url)) if r.status>=400 and 'favicon' not in r.url else None)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html')
    print(pg.evaluate("""([v,porte])=>{ P={i:0,premiere:porte,artefacts:[],forcer:porte}; const s=sequence(porte); P.i=s.findIndex(e=>e.id===v); sauver(); return [P.i,s[P.i].titre,s[P.i+1].id] }""",[V,PORTE]))
    pg.evaluate(SONDE); pg.wait_for_timeout(700); q=pg.evaluate("(()=>{const r=document.getElementById('go').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); pg.mouse.click(*q); v=f'document.querySelector("video[data-etape=\\"{V}\\"]")'
    t0=time.time()
    while time.time()-t0<60 and not pg.evaluate(f'!!({v}&&{v}.currentTime>1)'): pg.wait_for_timeout(100)
    T=pg.evaluate('TR'); print('départ de la vidéo',[x for x in T if x[1].startswith('video')][:2])
    def cadre(n):
        for _ in range(200):
            f=[x for x in pg.frames if f'/{n} ' in urllib.parse.unquote(x.url)]
            if f: return f[0]
            pg.wait_for_timeout(300)
    g=cadre(N); print('derrière la vidéo :',urllib.parse.unquote(g.url)[-44:]); pg.wait_for_timeout(4000); print('avant chauffe : prêt',g.evaluate('!!window.jeuChaud'))
    E=pg.evaluate('enCours.enchaine'); pg.evaluate(f'{v}.currentTime={E["chauffe"]-.5}'); t0=time.time(); g.wait_for_function('window.jeuChaud',timeout=170000); print('prêt en',round(time.time()-t0,1),'s ; vidéo à',round(pg.evaluate(f'{v}.currentTime'),1))
    pg.evaluate(f'{v}.currentTime={E["fin"]-1.6}; TR.length=0'); t0=time.time()
    while time.time()-t0<30 and not g.evaluate('!!window.jeuPret'): pg.wait_for_timeout(20)
    print('sons du niveau au départ :',g.evaluate('jeu.sons'))
    for i in range(12): pg.screenshot(path=f'{SORTIE}/{V} {i:02d}.png'); pg.wait_for_timeout(330)
    T=pg.evaluate('TR'); k=next(i for i,x in enumerate(T) if x[1].startswith('niveau')); print('---',V,'vers',N); [print(x) for x in T[max(0,k-5):k+4]]; print('écran de chargement vu :',any('charge[' in x[1] and x[1][-2]!='[' for x in T)); print('lumière après',[(round(x[0]-T[k][0],2),x[2]) for x in T[k::12]][:14])
    print('étape',pg.evaluate('[P.i,enCours.id]'),'focus',pg.evaluate('document.activeElement.tagName'),'sons',g.evaluate('jeu.sons'),'état',g.evaluate('JSON.stringify([jeu.etat.x,jeu.etat.etatH,jeu.etat.intro])'))
    pg.wait_for_timeout(4000); pg.keyboard.press('KeyE'); pg.wait_for_timeout(500); pg.keyboard.press('KeyE'); pg.wait_for_timeout(800); print('clavier reçu, pensée :',g.evaluate('jeu.etat.pensee')); print('manquants',manque,'erreurs',[e for e in err if '404' not in e][:6])
    b.close()
h.shutdown()
