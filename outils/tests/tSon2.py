# scénarios de premier geste, et aperçu à sécurité stricte (CSP), sur le fichier seul v0.6
import sys, http.server, threading, urllib.parse; sys.path.insert(0,'/home/claude/tests')
from base import *
F='/home/claude/sortie/3.3 La traversée de la forêt v0.6.html'; D=open(F,'rb').read()
CSP={'libre':None,'apercu':"default-src 'none'; script-src 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'unsafe-inline'; img-src data: blob:; font-src data:"}
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        k=s.path.strip('/'); s.send_response(200); s.send_header('Content-Type','text/html; charset=utf-8')
        if CSP.get(k): s.send_header('Content-Security-Policy',CSP[k])
        s.send_header('Content-Length',str(len(D))); s.end_headers(); s.wfile.write(D)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8790),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
INIT="window.__au=[]; const A=window.Audio; window.Audio=function(s){ const a=new A(s); window.__au.push(a); return a; }; window.Audio.prototype=A.prototype; (()=>{ const o=AudioNode.prototype.connect; window.__n=0; AudioNode.prototype.connect=function(d,...r){ if (d instanceof AudioDestinationNode && !(this instanceof AnalyserNode)) { const an=d.context.__an||(d.context.__an=new AnalyserNode(d.context,{fftSize:32768})); window.__an=an; o.call(this,an); if (this.gain) (window.__g=window.__g||[]).push(this); } return o.call(this,d,...r); }; })();"
SONDE="window.__au.map(a=>({p:a.paused?'arrêt':'joue',vol:+a.volume.toFixed(2),t:+a.currentTime.toFixed(1),err:a.error&&a.error.code}))"
def touche(pg,code,key): pg.evaluate("([c,k]) => { for (const t of ['keydown','keyup']) dispatchEvent(new KeyboardEvent(t,{code:c,key:k,bubbles:true})); }",[code,key])
S={'clic souris':lambda pg: pg.mouse.click(600,400),'touche M (AZERTY)':lambda pg:(pg.keyboard.press('ShiftLeft'),pg.wait_for_timeout(400),[ (touche(pg,'Semicolon','m'),pg.wait_for_timeout(700)) for _ in range(4)]),
   'pause puis reprise':lambda pg:(pg.mouse.click(600,400),pg.wait_for_timeout(4500),pg.keyboard.press('Escape'),pg.wait_for_timeout(900),pg.keyboard.press('Escape'),pg.wait_for_timeout(500))}
with sync_playwright() as pw:
    for mode,sc in [('libre',k) for k in S]+[('apercu','clic souris')]:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1280,'height':720}); err=[]
        pg.on('console',lambda m: err.append(m.text[:170]) if m.type=='error' else None); pg.on('pageerror',lambda e: err.append('PAGE '+str(e)[:170]))
        pg.add_init_script(INIT); pg.goto('http://127.0.0.1:8790/'+mode); ok=attendre(pg,'window.jeuPret===true',120)
        if ok: S[sc](pg); pg.wait_for_timeout(5000)
        print('==',mode,'|',sc,'| prêt',ok,pg.evaluate(SONDE)); 
        R=pg.evaluate("(async()=>{ if(!window.__an) return 'aucun'; const v=[]; for(let i=0;i<6;i++){ const d=new Float32Array(32768); __an.getFloatTimeDomainData(d); let s=0; for(const x of d) s+=x*x; v.push(+Math.sqrt(s/d.length).toFixed(4)); await new Promise(r=>setTimeout(r,400)); } return v; })()")
        print('   niveau sonore Web Audio',R,'| lecteurs de secours',pg.evaluate("(window.__g||[]).length - 1")); print('  ',len(err)); b.close()
