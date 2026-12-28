"""Images détourées tirées des modèles 3D : casserole, poêle, louche, couvercle, bannière"""
import sys; sys.path.insert(0,'/home/claude/b26'); from kit import *
from PIL import Image
K='/home/claude/depot/assets/La chambre de la reine/'
def rendre(nom,f,rx,ry,rz,H=420,garde=None,echelle=1.0,l=False):
    L=Lieu('s',1); q=L.modele(nom,f,garde=garde); t=max(q['taille']); L.poser(nom,0,0,0,ry,1/t,rx,rz); bpy.context.view_layer.update(); o=L.obj[-1]; P=[o.matrix_world@Vector(c) for c in o.bound_box]; c=sum(P,Vector())/8
    L.ciel(.28); L.lampe(0,c.x-1.4,c.z+1.6,-c.y-2.0,62,.5); L.lampe(0,c.x+1.6,c.z+.4,-c.y-1.2,12,.5); L.cycles(48); s=L.sc; s.render.film_transparent=True; cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=1.25*echelle; oc=bpy.data.objects.new('c',cam); s.collection.objects.link(oc); oc.location=(c.x,c.y-6,c.z); oc.rotation_euler=(PI/2,0,0); s.camera=oc; s.render.resolution_x=s.render.resolution_y=700; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.cycles.use_denoising=True; s.view_settings.view_transform='Standard'; s.render.filepath='/tmp/spr.png'
    for m in o.data.materials:
        b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if b: b.inputs['Roughness'].default_value=.45; b.inputs['Specular IOR Level'].default_value=.6
    bpy.ops.render.render(write_still=True); im=Image.open('/tmp/spr.png').convert('RGBA'); im=im.crop(im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox()); k=H/max(im.size); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); im.save(K+nom+'.webp',quality=88,method=6); print(nom,im.size)
PI=math.pi
rendre('casserole',PH+'casserole de laiton.glb',0,25,0)
rendre('poele',PH+'poêle de laiton.glb',18,0,0)
rendre('louche',L3+'cuisine/011.glb',0,0,0)
rendre('couvercle',PH+'plat de bois sculpté.glb',90,0,0)
rendre('banniere',L3+'arkkane/036.glb',0,180,0)
im=Image.open(K+'banniere.webp'); w,h=im.size; im=im.crop((int(w*.505),int(h*.02),w,h)); im=im.crop(im.getchannel('A').getbbox()); im.save(K+'banniere.webp',quality=88,method=6); print('banniere',im.size)
