"""Raccord 2.3 → vidéo 2.4 → 2.5 dans « Cadeau Noël », comme un vrai joueur (clic sur « Commencer », aucune permission de son forcée).
Mesure image par image ce qui est visible (luminosité), qui joue, et prend des captures. python3 raccord24.py [port]"""
import sys,os,re,json,threading,http.server,urllib.parse,time
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); PORT=int(sys.argv[1]) if len(sys.argv)>1 else 8870; SORTIE='/tmp/r'; os.makedirs(SORTIE,exist_ok=True)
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
SONDE='''()=>{ window.TR=[]; const c=document.createElement('canvas'); c.width=48; c.height=27; const g=c.getContext('2d',{willReadFrequently:true}); const lum=(im)=>{ try{ g.fillStyle='#000'; g.fillRect(0,0,48,27); for(const i of im) g.drawImage(i,0,0,48,27); const d=g.getImageData(0,0,48,27).data; let s=0; for(let i=0;i<d.length;i+=4) s+=d[i]+d[i+1]+d[i+2]; return +(s/(48*27*3)).toFixed(1);}catch(e){return -1} };
 const pas=()=>{ const el=[...document.querySelectorAll('#scene>*')].filter(e=>getComputedStyle(e).visibility!=='hidden'), h=el[el.length-1]; let l=null,q='rien'; if(h&&h.tagName==='VIDEO'){ q='video '+h.dataset.etape+' '+h.currentTime.toFixed(2)+(h.paused?' pause':'')+' v'+h.volume.toFixed(2); l=lum([h]); } else if(h&&h.tagName==='IFRAME'){ const d=h.contentDocument, W=h.contentWindow; const cs=d?[...d.querySelectorAll('canvas')]:[]; const ch=d&&d.getElementById('charge'); q='niveau '+decodeURI(h.src).split('niveaux/')[1].slice(0,4)+(ch?' charge['+ch.textContent+']':''); l=ch?0:lum(cs.filter(x=>x.id!=='monde')); } else if(h) q=h.className||h.tagName; TR.push([+(performance.now()/1000).toFixed(3),q,l,+getComputedStyle(document.getElementById('voile')).opacity]); requestAnimationFrame(pas); }; pas(); }'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
    pg=b.new_page(viewport={'width':1280,'height':720}); err=[]; manque=[]
    pg.on('pageerror',lambda e:err.append(str(e))); pg.on('console',lambda m:err.append(m.text[:200]) if m.type=='error' else None); pg.on('response',lambda r: manque.append(urllib.parse.unquote(r.url)) if r.status>=400 and 'favicon' not in r.url else None)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html')
    print(pg.evaluate("""()=>{ P={i:0,premiere:'cacasouille',artefacts:[],forcer:'cacasouille'}; const s=sequence('cacasouille'); P.i=s.findIndex(e=>e.id==='2.3'); sauver(); localStorage.setItem('cadeau-noel-2.5-reprise','boss'); return [P.i,s[P.i+1].id,s[P.i+2].id] }"""))
    pg.click('#go',force=True); pg.wait_for_timeout(1500)
    def cadre(n):
        for _ in range(200):
            f=[x for x in pg.frames if f'/{n} ' in urllib.parse.unquote(x.url)]
            if f: return f[0]
            pg.wait_for_timeout(300)
    f=cadre('2.3'); f.wait_for_function('window.jeuPret',timeout=120000); pg.wait_for_timeout(800); pg.keyboard.press('Enter')
    f.evaluate('()=>{ jeu.E.cle=true; jeu.E.quete="finie"; jeu.E.boite=true; jeu.placer(CONTENU.porteScellee.x+260,"haut"); }'); 
    for _ in range(40):
        if not f.evaluate('jeu.etat.intro||!!jeu.etat.pensee'): break
        pg.keyboard.press('KeyM'); pg.wait_for_timeout(400)
    pg.evaluate(SONDE); pg.keyboard.press('KeyE'); print('2.3',f.evaluate('JSON.stringify([jeu.etat.x,jeu.etat.etatH,jeu.etat.porteOuverte])'))
    v='document.querySelector("video[data-etape=\\"2.4\\"]")'
    t0=time.time()
    while time.time()-t0<60 and not pg.evaluate(f'!!({v}&&{v}.currentTime>1.4)'): pg.wait_for_timeout(60)
    pg.screenshot(path=f'{SORTIE}/a video.png'); T=pg.evaluate('TR'); k=next(i for i,x in enumerate(T) if x[1].startswith('video')); print('--- 2.3 vers 2.4'); [print(x) for x in T[max(0,k-22):k+4]]; print('1re lumière',next((x for x in T[k:] if x[2] and x[2]>3),None))
    g=cadre('2.5'); print('2.5 derrière la vidéo :',urllib.parse.unquote(g.url)[-40:]); pg.wait_for_timeout(9000); print('avant chauffe',g.evaluate('[!!window.jeuPret,!!window.jeuChaud,!!(window.N25&&N25.S)]'))
    pg.evaluate(f'{v}.currentTime=76.6'); t0=time.time(); g.wait_for_function('window.jeuChaud',timeout=170000); print('3D prête en',round(time.time()-t0,1),'s ; vidéo à',pg.evaluate(f'{v}.currentTime')); inf=g.evaluate('()=>{const i=N25.S.R.info; return [i.programs.length,i.memory.textures,i.memory.geometries]}'); print('programmes, textures, géométries :',inf)
    pg.evaluate(f'{v}.currentTime=136.2; TR.length=0')
    t0=time.time(); n=0
    while time.time()-t0<60 and not g.evaluate('!!window.jeuPret'): pg.wait_for_timeout(40)
    print('son du 2.5 :',g.evaluate('[N25.son.ac.state,N25.son.maitre.gain.value,N25.piste]'))
    for i in range(10): pg.wait_for_timeout(500); pg.screenshot(path=f'{SORTIE}/c{i}.png')
    T=pg.evaluate('TR'); k=next(i for i,x in enumerate(T) if x[1].startswith('niveau')); print('--- 2.4 vers 2.5'); [print(x) for x in T[max(0,k-14):k+10]]
    print('étape',pg.evaluate('[P.i,enCours.id]'),'temps du jeu',g.evaluate('N25.temps'),'après 5 s',g.evaluate('()=>{const i=N25.S.R.info; return [i.programs.length,i.memory.textures,i.memory.geometries]}'),'focus',pg.evaluate('document.activeElement.tagName')); print('manquants',manque,'erreurs',[e for e in err if '404' not in e][:6])
    b.close()
h.shutdown()
