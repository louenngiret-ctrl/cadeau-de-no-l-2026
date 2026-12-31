import bpy,sys,math
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Niveau Final/Décor Monde souvenirs/black+hole.blend",load_ui=False,use_scripts=False)
s=bpy.context.scene; a=sys.argv[sys.argv.index('--')+1:]; W,H,N,sortie,el,dist,lens=int(a[0]),int(a[1]),int(a[2]),a[3],float(a[4]),float(a[5]),float(a[6])
print('anciens reglages',s.camera.data.lens,s.camera.location,s.cycles.samples,s.view_settings.view_transform)
for n in ('Sphere.001','Sphere.002','Sun'): 
    o=bpy.data.objects.get(n); o.hide_render=True
c=s.camera; 
for k in list(c.constraints): c.constraints.remove(k)
c.animation_data_clear(); az=math.radians(30); e=math.radians(el); p=Vector((math.cos(az)*math.cos(e),math.sin(az)*math.cos(e),math.sin(e)))*dist; c.parent=None; c.location=p; c.rotation_mode='QUATERNION'; c.rotation_quaternion=(-p).to_track_quat('-Z','Y'); c.data.lens=lens; c.data.dof.use_dof=False; c.data.clip_end=5000
s.render.resolution_x=W; s.render.resolution_y=H; s.render.resolution_percentage=100; s.cycles.samples=N; s.cycles.use_denoising=True; s.cycles.device='CPU'; s.render.film_transparent=False
if s.world and s.world.use_nodes:
    for n in s.world.node_tree.nodes:
        if n.type=='BACKGROUND': n.inputs[1].default_value=0
s.use_nodes=False; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='16'; s.render.filepath=sortie; s.render.threads_mode='FIXED'; s.render.threads=2; bpy.ops.render.render(write_still=True)
