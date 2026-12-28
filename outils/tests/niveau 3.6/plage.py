# même dossier que serveur.py, mais avec les requêtes partielles (Range), comme GitHub Pages
import http.server,os,re
class Q(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/depot',**k)
    def end_headers(s): s.send_header('Cache-Control','no-store'); s.send_header('Accept-Ranges','bytes'); super().end_headers()
    def do_GET(s):
        r=s.headers.get('Range'); f=s.translate_path(s.path)
        if not r or not os.path.isfile(f): return super().do_GET()
        n=os.path.getsize(f); m=re.match(r'bytes=(\d*)-(\d*)',r); a=int(m[1] or 0); b=min(int(m[2]) if m[2] else n-1,n-1)
        s.send_response(206); s.send_header('Content-Type',s.guess_type(f)); s.send_header('Content-Range',f'bytes {a}-{b}/{n}'); s.send_header('Content-Length',str(b-a+1)); s.end_headers()
        with open(f,'rb') as h: h.seek(a); d=h.read(b-a+1)
        try: s.wfile.write(d)
        except Exception: pass
http.server.ThreadingHTTPServer(('127.0.0.1',8766),Q).serve_forever()
