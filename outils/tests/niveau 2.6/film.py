import sys,subprocess; from pilote import *
# film d'une scène : python3 film.py <scène> <secondes début> <durée> <sortie.mp4> [lire 0/1]
sc,t0,du,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]; J=Pilote(sc,q=.92)
J.va(n=max(1,round(t0*60)),lire=False); f='/tmp/film.jpg'
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r','25','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium',out],stdin=subprocess.PIPE)
for i in range(round(du*25)):
    J.p.evaluate("()=>{ jeu.pas(2,1/50); }"); J.image(f); p.stdin.write(open(f,'rb').read())
p.stdin.close(); p.wait(); J.fermer(); print('film',out)
