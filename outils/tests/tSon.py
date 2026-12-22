# état réel du son après de vrais gestes (clavier), en file:// ou en ligne : python3 tSon.py <adresse ou fichier> …
import sys, urllib.parse; sys.path.insert(0,'/home/claude/tests')
from base import *
SONDE="""(() => { const L=window.__au||[]; return L.map(a => ({ src:(a.src||'').slice(0,60), err:a.error&&a.error.code, paused:a.paused, vol:+a.volume.toFixed(2), t:+a.currentTime.toFixed(1), dur:a.duration||0, rs:a.readyState })).filter(o=>o.err||!o.paused||process); })()""".replace('||process','')
INIT="window.__au=[]; const A=window.Audio; window.Audio=function(s){ const a=new A(s); window.__au.push(a); return a; }; window.Audio.prototype=A.prototype;"
with sync_playwright() as pw:
    for f in sys.argv[1:]:
        u=f if f.startswith('http') else 'file://'+urllib.parse.quote(f)
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1280,'height':720}); err=[]
        pg.on('pageerror',lambda e: err.append(str(e)[:200])); pg.on('requestfailed',lambda r: err.append('échec '+urllib.parse.unquote(r.url)[-80:]))
        pg.on('response',lambda r: err.append(f'{r.status} '+urllib.parse.unquote(r.url)[-80:]) if r.status>=400 else None)
        pg.add_init_script(INIT); pg.goto(u); attendre(pg,'window.jeuPret===true',240)
        for k in ('Space','KeyE','KeyD'): pg.keyboard.press(k); pg.wait_for_timeout(700)
        pg.wait_for_timeout(5000)
        print('==',f[-60:]); print('  pistes créées',pg.evaluate('window.__au.length'),'| actives ou en erreur',pg.evaluate(SONDE)); print('  ',[e for e in err if 'google' not in e][:8]); b.close()
