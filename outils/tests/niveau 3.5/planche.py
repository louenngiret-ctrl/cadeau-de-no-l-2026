# python3 planche.py sortie.jpg colonnes nom1 nom2 … : assemble des captures /tmp/j_nom.jpg
import sys,os
from PIL import Image,ImageDraw
s,c,L=sys.argv[1],int(sys.argv[2]),sys.argv[3:]; w=1800//c; h=w*9//16; q=Image.new('RGB',(w*c,h*((len(L)+c-1)//c)))
for i,n in enumerate(L):
    f=f'/tmp/j_{n}.jpg'
    if os.path.exists(f): q.paste(Image.open(f).resize((w,h),Image.LANCZOS),(i%c*w,i//c*h)); ImageDraw.Draw(q).text((i%c*w+8,i//c*h+6),n,fill=(255,255,0))
q.save(s,quality=88)
