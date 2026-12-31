import bpy,numpy as np,sys,glob,os
sys.path.insert(0,'/home/claude/n44'); import ruines as RU
from mathutils.kdtree import KDTree
if 'asteroide' in sys.argv:
    import louenn_base as LB
RAT={'chateau':1100,'kiosque':700,'maison ruinee':700,'ile 1':900,'ile 2':900,'ile 3':600,'arche':700,'arche brisee':650,'mur fenetre':650,'mur bas':450,'colonne':380,'colonne brisee':320,'colonne basse':380,'blocs':260,'dalle dressee':200,'tombeau':420,'rocher 1':150,'rocher 2':150,'rocher 3':150,'asteroide':300,'statue':700,'cavalier':450,'dame':420,'roi':420,'navire':800,'statue de reine':500,'fauteuil':400,'buste':400,'taureau':450,'tonneau':300,'coffre':350,'lustre':600,'lit':450,'trone':450}
if len(sys.argv)>1: RAT={k:v for k,v in RAT.items() if k in sys.argv[1:]}
for n,t in RAT.items():
    f=f'monde/{n}.npz'
    if not os.path.exists(f): print('manque',n); continue
    m=np.load(f); RU.vide(); me=bpy.data.meshes.new('x')
    # soude les sommets dédoublés
    P=m['P']; u,inv=np.unique(np.round(P,4),axis=0,return_inverse=True); inv=inv.ravel(); I=inv[m['I']]; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; me.from_pydata([(p[0],-p[2],p[1]) for p in u.tolist()],[],I.tolist()); me.update(); o=bpy.data.objects.new('x',me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    d=o.modifiers.new('d','DECIMATE'); d.ratio=min(1,t/len(I)); dg=bpy.context.evaluated_depsgraph_get(); o.data=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); P2,N2,ao,J=RU.sortie(o,nr=6); kd=KDTree(len(P)); [kd.insert(p,i) for i,p in enumerate(P.tolist())]; kd.balance(); ao=np.array([np.mean([m['ao'][q[1]] for q in kd.find_n(p,5)]) for p in P2.tolist()],'f4'); np.savez(f'monde/{n} loin.npz',P=P2,N=N2,ao=ao,I=J); print(n,len(m['I']),'->',len(J),len(P2),flush=True)
