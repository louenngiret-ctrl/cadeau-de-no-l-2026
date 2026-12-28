import sys; from PIL import Image
o,c=sys.argv[1],int(sys.argv[2]); a=[Image.open(f) for f in sys.argv[3:]]; w,h=a[0].size; P=Image.new('RGB',(w*c,h*((len(a)+c-1)//c)))
for i,x in enumerate(a): P.paste(x.resize((w,h)) if x.size!=(w,h) else x,(i%c*w,i//c*h))
P.thumbnail((1900,1900)); P.save(o,quality=88)
