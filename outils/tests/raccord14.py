"""Raccord 1.3 → vidéo 1.4 (livre noir, légende, livre) → 1.5 dans « Cadeau Noël », comme un vrai joueur (clic sur « Commencer », aucune permission de son forcée).
Mesure image par image ce qui est visible (luminosité), qui joue, et prend des captures. python3 raccord34.py [port]"""
import sys,os,re,json,threading,http.server,urllib.parse,time
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); PORT=int(sys.argv[1]) if len(sys.argv)>1 else 8880; SORTIE='/tmp/r'; os.makedirs(SORTIE,exist_ok=True)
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
SONDE='''()=>{ window.TR=[]; window.ECART=[]; const L=320,A=180,c=document.createElement('canvas'); c.width=L; c.height=A; const g=c.getContext('2d',{willReadFrequently:true}); let av=null,qa='';
 const pas=()=>{ const el=[...document.querySelectorAll('#scene>*')].filter(e=>getComputedStyle(e).visibility!=='hidden'), h=el[el.length-1]; let q='rien',im=[]; if(h&&h.tagName==='VIDEO'){ q='video '+h.dataset.etape+' '+h.currentTime.toFixed(2)+(h.paused?' pause':''); im=[h]; } else if(h&&h.tagName==='IFRAME'){ const d=h.contentDocument; const cs=d?[...d.querySelectorAll('canvas')]:[]; const ch=d&&d.getElementById('charge'); q='niveau '+decodeURI(h.src).split('niveaux/')[1].slice(0,4)+(ch?' charge['+ch.textContent+']':''); im=ch?[]:cs.filter(x=>x.id!=='monde'); } else if(h) q=h.className||h.tagName;
 let l=-1; try{ g.fillStyle='#000'; g.fillRect(0,0,L,A); for(const i of im) g.drawImage(i,0,0,L,A); const d=g.getImageData(0,0,L,A).data; let s=0,e=0,m=0; for(let i=0;i<d.length;i++){ if(i%4===3) continue; s+=d[i]; if(av){ const k=Math.abs(d[i]-av[i]); e+=k; if(k>m) m=k; } } l=+(s/(L*A*3)).toFixed(1); if(av&&q.slice(0,9)!==qa.slice(0,9)) ECART.push([qa,q,+(e/(L*A*3)).toFixed(2),m]); av=d; }catch(e){}
 qa=q; TR.push([+(performance.now()/1000).toFixed(3),q,l,+getComputedStyle(document.getElementById('voile')).opacity]); requestAnimationFrame(pas); }; pas(); }'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
    pg=b.new_page(viewport={'width':1280,'height':720}); err=[]; manque=[]
    pg.on('pageerror',lambda e:err.append(str(e))); pg.on('console',lambda m:err.append(m.text[:200]) if m.type=='error' else None); pg.on('response',lambda r: manque.append(urllib.parse.unquote(r.url)) if r.status>=400 and 'favicon' not in r.url else None)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html')
    print(pg.evaluate("()=>{ const s=sequence(null); P={i:s.findIndex(e=>e.id==='1.3'),premiere:null,artefacts:[]}; sauver(); return s.slice(0,5).map(e=>e.id) }"))
    pg.click('#go',force=True); pg.wait_for_timeout(1500)
    def cadre(n):
        for _ in range(200):
            f=[x for x in pg.frames if f'/{n} ' in urllib.parse.unquote(x.url)]
            if f: return f[0]
            pg.wait_for_timeout(300)
    f=cadre('1.3'); pg.wait_for_timeout(9000); pg.screenshot(path=f'{SORTIE}/0 bouton.png'); pg.evaluate(SONDE); pg.mouse.click(640,360); pg.keyboard.press('Enter')
    v='document.querySelector("video[data-etape=\\"1.4\\"]")'; t0=time.time()
    while time.time()-t0<60 and not pg.evaluate(f'!!({v}&&getComputedStyle({v}).visibility!=="hidden"&&{v}.currentTime>0.1)'): pg.wait_for_timeout(30)
    print('1.3 vers 1.4, écart entre les deux images (moyen, max sur 255) :',pg.evaluate('ECART')); print('durée',pg.evaluate(f'{v}.duration'))
    g=cadre('1.5'); print('1.5 derrière :',urllib.parse.unquote(g.url)[-45:])
    for a in (7.0,9.3,11,60,165,169,173.2):
        pg.evaluate(f'{v}.currentTime={a}'); pg.wait_for_timeout(1300); pg.screenshot(path=f'{SORTIE}/1.4 a {a}.png'); print(a,'->',round(pg.evaluate(f'{v}.currentTime'),2),'en pause' if pg.evaluate(f'{v}.paused') else 'joue')
    pg.evaluate('TR.length=0; ECART.length=0; window.GO=null'); g.evaluate("()=>{ window.RECU=[]; addEventListener('message',e=>{ if(e.data&&e.data.cadeau==='go') RECU.push(e.data.reste); },true); }")
    t0=time.time()
    while time.time()-t0<40 and pg.evaluate('enCours.id')!='1.5': pg.wait_for_timeout(40)
    pg.wait_for_timeout(900); print('1.4 vers 1.5 :',pg.evaluate('ECART'),'reste envoyé',g.evaluate('RECU')); pg.screenshot(path=f'{SORTIE}/1.5.png'); T=pg.evaluate('TR'); k=next(i for i,x in enumerate(T) if x[1].startswith('niveau')); [print(x) for x in T[max(0,k-4):k+4]]
    print('étape',pg.evaluate('[P.i,enCours.id]'),'manquants',manque,'erreurs',[e for e in err if '404' not in e][:6])
    b.close()
h.shutdown()
