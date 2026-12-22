import base64,http.server,threading,os,functools
from playwright.sync_api import sync_playwright
R='/home/claude/cadeau-de-no-l-2026'
class S(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        import urllib.parse; p=urllib.parse.unquote(p.split('?')[0].split('#')[0])
        return '/home/claude/tests'+p[6:] if p.startswith('/tests/') else R+p
    def log_message(s,*a): pass
def serveur(port=8765):
    h=http.server.ThreadingHTTPServer(('127.0.0.1',port),S); threading.Thread(target=h.serve_forever,daemon=True).start(); return h
def nav(p,w=1920,h=1080,gl=True):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio']); pg=b.new_page(viewport={'width':w,'height':h}); pg.err=[]
    pg.on('pageerror',lambda e:pg.err.append(str(e))); pg.on('console',lambda m:pg.err.append(m.text) if m.type in('error','warning') else None); return b,pg
def sauve(d,f): open(f,'wb').write(base64.b64decode(d.split(',')[1]))
