# planche-contact de modèles GLB rendus par le navigateur : planche.py sortie.jpg colonnes taille fichiers…
import sys,os; sys.path.insert(0,'/home/claude/prep3d'); from planche import *
out,C,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); F=sys.argv[4:]; H=W
P=Image.new('RGB',(C*W,((len(F)+C-1)//C)*H),(58,56,62)); D=ImageDraw.Draw(P); fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
with sync_playwright() as p:
    b,g=ouvrir(p)
    for i,f in enumerate(F):
        if i and i%24==0: b.close(); b,g=ouvrir(p)
        try: im=img(g.evaluate("([u,o])=>rendre(u,o)",['/'+os.path.relpath(f,'/home/claude'),{'yaw':float(os.environ.get('YAW','28')),'pitch':14,'px':W-8,'expo':1.25}])); im.thumbnail((W-6,H-24)); P.paste(im,(i%C*W+(W-im.width)//2,i//C*H+20+(H-24-im.height)//2),im)
        except Exception as e: print(f,str(e)[:90])
        D.text((i%C*W+4,i//C*H+2),os.path.basename(f)[:-4][:26],fill=(255,230,170),font=fo)
    b.close()
P.save(out,quality=86)
