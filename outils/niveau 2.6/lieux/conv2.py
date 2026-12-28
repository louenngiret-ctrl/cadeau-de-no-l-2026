import bpy,glob,os,re,sys,json
S='/home/claude/src/louenn/'; O='/home/claude/src/l3d/'
def f(d,n):
    L=[x for x in glob.glob(S+d+'/**/*',recursive=True) if os.path.basename(x).lower().startswith(n.lower())]; 
    if not L: print('  absent',d,n); return None
    return L[0]
J={ # sortie : (fichier, {matière: (couleur, relief)}, triangles, garder)
 'maison a tour':('medieval-house b/source/1.fbx',{'дерево':('1_дерево_BaseColor','1_дерево_Normal'),'кирпич':('1_кирпич_2_BaseColor','1_кирпич_2_Normal'),'крыша':('1_крыша_2_BaseColor','1_крыша_2_Normal'),'окна':('1_окна_2_BaseColor','1_окна_2_Normal'),'стена':('1_стена_BaseColor','1_стена_Normal')},40000),
 'fenetre medievale':('stylized-medieval-window/source/MedievalWindow.obj',{'07 - Default':('T_window_C','T_window_N')},0),
 'puits du sorcier':('wizard-well/source/Wizard Well_fbx.fbx',{'lambert1':('WELL_LOW5_lambert1_BaseColor',None)},9000),
 'trone sculpte':('trone-lowpoly/source/trone_low/trone_low.fbx',{'Material':('trone_low_Material_BaseColor','trone_low_Material_Normal')},0),
 'verriere':('steampunk-window/source/stpk_Window_lod_03/stpk_Window_lod_03/final.fbx',{'part_05':('part_01_albedo','part_01_normal'),'part_06':('part_02_albedo','part_02_normal'),'part_07':('part_03_albedo','part_03_normal')},0),
 'ponts':('old-brick-bridge-modular-asset-pieces/source/Modular_Asset_Pieces_Final_221012.fbx',{'Archway1':('Arch_Diff','Arch_Norm'),'Asphalt':('asphalt_diff','asphalt_nor'),'Column_Brick':('Brick_Diff','Brick_Norm'),'Concrete':('Concrete_Diff','Concrete_Norm'),'Fence_Pieces':('Fence_Diff','Fence_Norm'),'Roof':('Roof_Diff','Roof_Norm')},0),
 'maisons':('modular-lowpoly-medieval-environment/source/MediEval Scene.fbx',{'MAIN':('WALL2',None),'MAIN.001':('WALL2',None),'ROOFM':('ROOF1',None),'ROOFM.001':('ROOF1',None),'Ground':('Ground',None),'MossNRock.001':('Rock',None),'GnF':('Ground',None)},0,r'^(BH\d|Chimny1|Barel|Crate1)$'),
 'chateau':('3d-castel/source/01/01.obj',{},0),
 'tonneau clair':('wooden-wine-barrel/source/SM_Barrel_Closed.fbx',{'*':('SM_Barrel_Closed_Barrel_Open_BaseColor','SM_Barrel_Closed_Barrel_Open_Normal')},0),
 'reliques':('alto-relic-asset-kit/source/Alto_relic-asset_kit.fbx',{'Gears1':('Gears_diff','Gears_normal'),'Hook':('hooks_diff','hooks_normal'),'pillar':('pillar_diff','pillar_normal'),'Fountain1':('Fountain_diff','Fountain_normal'),'Vase':('Vase_Diff','Vase_normal'),'door':('Door_diff','Door_normal'),'rubble1':('rubble_set_low_standardSurface1_BaseMap','rubble_set_low_standardSurface1_Normal')},0),
}
for k in (sys.argv[1:] or J):
    src,M,tri,*g=J[k]; bpy.ops.wm.read_factory_settings(use_empty=True); p=S+src
    (bpy.ops.import_scene.fbx if p.lower().endswith('fbx') else bpy.ops.wm.obj_import)(filepath=p); d=src.split('/')[0]
    if g:
        for o in list(bpy.data.objects):
            if o.type=='MESH' and not re.search(g[0],o.name): bpy.data.objects.remove(o)
    for m in bpy.data.materials:
        m.use_nodes=True; N=m.node_tree; N.nodes.clear(); b=N.nodes.new('ShaderNodeBsdfPrincipled'); o=N.nodes.new('ShaderNodeOutputMaterial'); N.links.new(b.outputs[0],o.inputs[0]); b.inputs['Roughness'].default_value=.8
        q=M.get(m.name) or M.get('*')
        if not q: print('  sans texture',m.name); continue
        for t,nm in zip(q,('c','n')):
            t=t and f(d,t)
            if not t: continue
            i=N.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(t,check_existing=True); s=i.image.size; kk=1024/max(s)
            if kk<1: i.image.scale(int(s[0]*kk),int(s[1]*kk))
            if nm=='c': N.links.new(i.outputs[0],b.inputs['Base Color'])
            else: i.image.colorspace_settings.name='Non-Color'; n=N.nodes.new('ShaderNodeNormalMap'); N.links.new(i.outputs[0],n.inputs['Color']); N.links.new(n.outputs[0],b.inputs['Normal'])
    ms=[o for o in bpy.data.objects if o.type=='MESH']; n0=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in ms)
    if tri and n0>tri:
        for o in ms: x=o.modifiers.new('d','DECIMATE'); x.ratio=tri/n0
    bpy.ops.export_scene.gltf(filepath=O+k+'.glb',export_format='GLB',export_apply=True,export_image_format='WEBP',export_animations=False,export_cameras=False,export_lights=False); print('OK',k,n0,os.path.getsize(O+k+'.glb')//1024,[(o.name,[round(v,1) for v in o.dimensions]) for o in ms][:12],flush=True)
