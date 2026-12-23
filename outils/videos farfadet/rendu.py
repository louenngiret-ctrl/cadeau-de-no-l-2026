"""Rendu des films du farfadet, image par image, dans Chrome sans écran.
python3 rendu.py "1.4 A" sortie.mp4            -> film muet (H.264, qualité montage)
python3 rendu.py "1.4 A" dossier 0.5,1.2,3     -> images de contrôle"""
import sys,os,base64,subprocess,urllib.parse,time
from playwright.sync_api import sync_playwright
nom,sortie=sys.argv[1:3]; ap=[float(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--force-color-profile=srgb']); pg=b.new_page(viewport={'width':1920,'height':1080}); err=[]
    pg.on('pageerror',lambda e:err.append(str(e))); pg.on('console',lambda m:err.append(m.text) if m.type in('error','warning') and 'favicon' not in m.text and '404' not in m.text else None)
    pg.goto('http://127.0.0.1:8765/cadeau-de-no-l-2026/outils/videos%20farfadet/film.html?film='+urllib.parse.quote(nom))
    try: pg.wait_for_function('window.pret===true',timeout=60000)
    except Exception: print('erreurs',err[:8]); sys.exit(1)
    D=pg.evaluate('duree'); N=round(D*25); t0=time.time()
    if ap:
        os.makedirs(sortie,exist_ok=True)
        for t in sorted(ap): d=pg.evaluate(f'image({round(t*25)})'); open(f'{sortie}/{t:06.2f}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
    else:
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','25','-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-r','25',sortie],stdin=subprocess.PIPE)
        for n in range(N):
            ff.stdin.write(base64.b64decode(pg.evaluate(f'image({n})').split(',')[1]))
            if n%100==0: print(nom,n,'/',N,round(time.time()-t0),'s',flush=True)
        ff.stdin.close(); ff.wait()
    print(nom,'durée',D,'erreurs',err[:5]); b.close()
