# profondeur de chaque image clé du film (l'image elle-même est déjà calculée)
from dehors import *
L=monter('nuit'); c=L.sc; L.cycles(1,0); L.famille(None); c.cycles.use_denoising=False; c.cycles.use_adaptive_sampling=False
m=bpy.data.materials.new('prof'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); a=t.nodes.new('ShaderNodeOutputMaterial'); e=t.nodes.new('ShaderNodeEmission'); d=t.nodes.new('ShaderNodeCameraData'); t.links.new(d.outputs['View Z Depth'],e.inputs['Strength']); t.links.new(e.outputs[0],a.inputs[0])
for ob in c.collection.all_objects:
    if ob.type=='MESH' and any(q and q.use_nodes and any('VOLUME' in n.type or n.type=='PRINCIPLED_VOLUME' for n in q.node_tree.nodes) for q in ob.data.materials): ob.hide_render=True; print('caché',ob.name)
for v in c.view_layers: v.material_override=m
w=bpy.data.worlds.new('noir'); w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=0; c.world=w
cam=bpy.data.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.clip_end=20000; cam.clip_start=.1; o=bpy.data.objects.new('c',cam); c.collection.objects.link(o); c.camera=o; r=c.render; r.resolution_x,r.resolution_y=1280,720; r.resolution_percentage=100; r.use_persistent_data=True; r.filter_size=.01
if hasattr(r.image_settings,'media_type'): r.image_settings.media_type='MULTI_LAYER_IMAGE'
r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='32'
for i in range(3,19):
    p,v,fo=chemin(i/NK); cam.angle=math.radians(fo); o.location=B(p); o.rotation_euler=(Vector(B(v))-Vector(B(p))).to_track_quat('-Z','Y').to_euler(); r.filepath=f'/home/claude/b26/dehors/z{i:03d}.exr'; t=time.time(); bpy.ops.render.render(write_still=True,scene=c.name); print(i,round(time.time()-t,1),flush=True)
