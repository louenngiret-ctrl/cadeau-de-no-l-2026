import sys,os,math,time; from ville import *
def exr(L,f,p,vers,fov,w,h,spp):
    c=L.sc; L.cycles(spp,3); L.famille(None); cam=bpy.data.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.angle=math.radians(fov); cam.clip_end=20000; cam.clip_start=.1; o=bpy.data.objects.new('c',cam); c.collection.objects.link(o); o.location=B(p); o.rotation_euler=(Vector(B(vers))-Vector(B(p))).to_track_quat('-Z','Y').to_euler(); c.camera=o
    c.render.resolution_x=w; c.render.resolution_y=h; c.render.resolution_percentage=100; c.cycles.use_denoising=True; bpy.context.view_layer.use_pass_z=True; c.render.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(c.render.image_settings,'media_type') else None; c.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; c.render.image_settings.color_depth='16'; c.render.filepath=f; c.render.use_persistent_data=True; t=time.time(); bpy.ops.render.render(write_still=True); print(f'  {os.path.basename(f)} {time.time()-t:.0f} s',flush=True)
def monter(mode):
    L=Lieu('ville',1); chateau(L,mode=='nuit'); capitale(L,15000); L.batir(4096)
    if mode=='soir': ciel_soir(L); L.lampe(0,-3000,900,-300,6.5,forme='SUN',vers=(0,0,0),ang=1.2,couleur=(1,.62,.32)); brume(L)
    else: ciel_nuit(L); L.lampe(1,2200,1900,-1500,1.1,forme='SUN',vers=(0,0,0),ang=.6,couleur=(.55,.7,1)); brume(L,.00026,(.030,.045,.085),1,150)
    return L
FEN=(0,75.75,-12.06); NK=26; D0,D1=5.0,2500.
def chemin(s):   # s de 0 à 1 : position, cible, ouverture
    D=D0*(D1/D0)**s; dx=lambda a,b:max(0,min(1,(s-a)/(b-a))); S=lambda u:u*u*(3-2*u)
    th=math.radians(20)*S(dx(.12,.72)); y=FEN[1]+.55+.345*D*S(dx(.10,.80)); p=(math.sin(th)*D,y,FEN[2]-math.cos(th)*D); k=S(dx(.25,.72)); k2=S(dx(.55,1)); v=[FEN[i]+((0,38,-2)[i]-FEN[i])*k for i in range(3)]; v=[v[i]+((0,-60,60)[i]-v[i])*k2 for i in range(3)]; return p,v,34
if __name__=='__main__':
    m=sys.argv[1]; os.makedirs('dehors',exist_ok=True)
    if m=='pano': L=monter('soir'); exr(L,'/home/claude/b26/dehors/pano.exr',(0,14,64),(0,2,600),27,3200,1310,22)
    else:
        L=monter('nuit'); q=[int(a) for a in sys.argv[2:]] or range(NK+1)
        for i in q:
            f=f'/home/claude/b26/dehors/d{i:03d}.exr'
            if not os.path.exists(f): exr(L,f,*chemin(i/NK),1280,720,7)
