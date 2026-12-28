"""copie dans le dépôt les matières dont les lieux rangés ont besoin (1024 px suffisent en jeu)"""
import re,glob,json,os
from PIL import Image
K='/home/claude/depot/assets/La chambre de la reine/'; DM='/home/claude/prod/dossier/Assets/Matières/'; V=set()
for f in glob.glob(K+'lieu *.js'):
    s=open(f).read(); V|=set(re.findall(r'"tuile": ?"([^"]+)"',s[:s.index(',donnees:')]))
for n in sorted(V):
    if not os.path.exists(DM+n+'.webp'): continue
    for e in ('',' relief'):
        d=K+n+e+'.webp'
        if not os.path.exists(d): im=Image.open(DM+n+e+'.webp').convert('RGB'); im.thumbnail((1024,1024),Image.LANCZOS); im.save(d,quality=84,method=5); print(n+e,im.size,os.path.getsize(d)//1024,'ko')
