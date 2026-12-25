# garde un navigateur ouvert sur le niveau : python3 serveur.py & puis python3 dis.py fichier.js
import http.server,threading,sys,time,subprocess
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/depot',**k)
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8765),Q).serve_forever,daemon=True).start()
p=subprocess.Popen(['/usr/bin/google-chrome','--headless=new','--no-sandbox','--remote-debugging-port=9333','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio','--window-size=960,540','--user-data-dir=/tmp/chr35','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
p.wait()
