from PIL import Image,ImageOps
import numpy as np,glob,os
S='/home/claude/src/ph/textures/'; os.makedirs('tex',exist_ok=True)
Q={'tuile':S+'clay_roof_tiles_02/clay_roof_tiles_02_diff_2k.jpg','ardoise':S+'roof_slates_02/roof_slates_02_diff_2k.jpg','bois':S+'medieval_wood/medieval_wood_diff_2k.jpg','platre':'/home/claude/src/ph/modeles/modular_fort_01/textures/modular_fort_01_plaster_diff_1k.jpg','pierre':S+'medieval_blocks_02/medieval_blocks_02_diff_2k.jpg','chateau':S+'castle_wall_slates/castle_wall_slates_diff_2k.jpg','pave':S+'cobblestone_floor_08/cobblestone_floor_08_diff_2k.jpg'}
W=Image.new('RGB',(7*230,230))
for i,(n,f) in enumerate(Q.items()):
    f=f if os.path.exists(f) else glob.glob(os.path.dirname(f)+'/*diff*')[0]; im=Image.open(f).convert('RGB').resize((1024,1024),Image.LANCZOS); im=im.transpose(Image.FLIP_TOP_BOTTOM); im.tobytes(); open(f'tex/{n}.raw','wb').write(im.tobytes()); W.paste(im.resize((225,225)),(i*230,0)); print(n,np.array(im).mean((0,1)).round())
W.save('/tmp/tv.jpg'); p=Image.open('/home/claude/b26/dehors/plaque.png').convert('RGB'); print(p.size); open('tex/plaque.raw','wb').write(p.resize((1920,1080)).tobytes())
