# Ruines du monde des souvenirs : pierres taillées assemblées, érodées (remaillage, bruit), allégées, ombre propre (occlusion) par sommet. Blender sans écran.
import bpy,bmesh,math,random,numpy as np,sys,json
from mathutils import Vector,Matrix,noise
from mathutils.bvhtree import BVHTree
rnd=random.Random(44)
def vide(): 
    for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
def boite(cx,cy,cz,lx,ly,lz,rz=0,rx=0,ry=0,bis=.05,jeu=.03):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    for v in bm.verts: v.co=Vector((v.co.x*lx,v.co.y*ly,v.co.z*lz))+Vector([rnd.uniform(-jeu,jeu) for _ in range(3)])
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bis,segments=1,affect='EDGES'); M=Matrix.Translation((cx,cy,cz))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(ry,4,'Y'); bm.transform(M); return bm
def tour(prof,n=48,can=0,prof_can=.05,cx=0,cy=0,z0=0,M=None,casse=None):   # solide de révolution, cannelé ; casse(a,z)->z max
    bm=bmesh.new(); R=[]
    for (z,r,c) in prof:
        L=[]
        for i in range(n):
            a=2*math.pi*i/n; rr=r-(prof_can*c*(.5+.5*math.cos(a*can))**1.6 if can else 0); zz=z if casse is None else min(z,casse(a,z)); L.append(bm.verts.new((cx+rr*math.cos(a),cy+rr*math.sin(a),z0+zz)))
        R.append(L)
    for A,B in zip(R,R[1:]):
        for i in range(n): bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); 
    if M is not None: bm.transform(M)
    return bm
def joindre(L):
    me=bpy.data.meshes.new('m'); g=bmesh.new()
    for b in L: t=bpy.data.meshes.new('t'); b.to_mesh(t); g.from_mesh(t); b.free()
    g.to_mesh(me); g.free(); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o); return o
def eroder(o,vox,force,ech,tris,creux=.35):
    bpy.context.view_layer.objects.active=o; m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
    me.update(); N=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,N):
        p=v.co; d=noise.fractal(p*ech+Vector((7,3,1)),1.0,2.1,4)*.5; e=noise.noise(p*ech*.35+Vector((1,9,4))); t=noise.noise(p*ech*3.1); d=d*force+min(0,e+.05)*force*creux*2.2+t*force*.22; v.co=p+n*d
    m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,tris/max(1,len(me.polygons)*2)); dg=bpy.context.evaluated_depsgraph_get(); me2=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me2; return o
def sortie(o,sol=True,ray=2.2,nr=40):
    me=o.data; me.calc_loop_triangles(); V=np.array([v.co for v in me.vertices],'f4'); I=np.array([t.vertices for t in me.loop_triangles],'i4')
    # normales lissées par l'aire, mais arêtes franches gardées : on dédouble les sommets dont les faces s'écartent de plus de 50°
    fn=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); ar=np.linalg.norm(fn,axis=1); ok=ar>1e-9; I=I[ok]; fn=fn[ok]; ar=ar[ok]; fu=fn/ar[:,None]
    adj=[[] for _ in V]; 
    for f,t in enumerate(I):
        for k in t: adj[k].append(f)
    P=[];Nn=[];J=np.zeros_like(I); 
    for v,fs in enumerate(adj):
        grp=[]
        for f in fs:
            for g in grp:
                if np.dot(fu[f],g[0]/np.linalg.norm(g[0]))>.62: g[0]+=fn[f]; g[1].append(f); break
            else: grp.append([fn[f].copy(),[f]])
        for g in grp:
            k=len(P); P.append(V[v]); Nn.append(g[0]/np.linalg.norm(g[0]))
            for f in g[1]: J[f][I[f]==v]=k
    P=np.array(P); Nn=np.array(Nn); T=BVHTree.FromPolygons([Vector(p) for p in V],[tuple(map(int,t)) for t in I]); dirs=[]; 
    for i in range(nr): u=(i+.5)/nr; ph=i*2.39996; r=math.sqrt(u); dirs.append((r*math.cos(ph),r*math.sin(ph),math.sqrt(1-u)))
    ao=np.zeros(len(P),'f4')
    for i,(p,n) in enumerate(zip(P,Nn)):
        n=Vector(n); t=n.orthogonal().normalized(); b=n.cross(t); o0=Vector(p)+n*.03; s=0
        for d in dirs:
            w=t*d[0]+b*d[1]+n*d[2]; h=T.ray_cast(o0,w,ray)
            if h[0] is not None: s+=1-.6*(h[3]/ray)
            elif sol and w.z<0 and o0.z/-w.z<ray: s+=1-.6*(o0.z/-w.z/ray)
        ao[i]=max(0,1-s/nr)
    # repère du jeu : y vers le haut
    Q=np.stack([P[:,0],P[:,2],-P[:,1]],1); Nq=np.stack([Nn[:,0],Nn[:,2],-Nn[:,1]],1); return Q,Nq,ao,J
FUT=lambda h,r:[(0,r*1.34,0),(.16,r*1.34,0),(.18,r*1.28,0),(.30,r*1.20,0),(.36,r*1.06,0),(.44,r,1)]+[(.44+(h-1.0)*k/14,r*(1-.12*(k/14)**1.6),1) for k in range(1,15)]
def colonne(h=6.2,r=.55): p=FUT(h,r); z=p[-1][0]; return p+[(z+.05,r*.96,0),(z+.14,r*1.02,0),(z+.18,r*.92,0),(z+.42,r*1.28,0),(z+.44,r*1.36,0),(z+.60,r*1.40,0)]
def arche(L,H,ep,coupe=None,n=11,larg=.95):   # piliers en assises et claveaux
    B=[]; ri=L/2; hp=H-ri-larg
    for sg in (-1,1):
        z=0; k=0
        while z<hp-.05:
            hh=min(rnd.uniform(.5,.78),hp-z); 
            if hp-z-hh<.25: hh=hp-z
            if coupe is None or not coupe(sg,z+hh/2,None): B.append(boite(sg*(ri+larg/2)+rnd.uniform(-.03,.03),rnd.uniform(-.03,.03),z+hh/2,larg,ep,hh-.02,rz=rnd.uniform(-.03,.03)))
            z+=hh
        if coupe is None or not coupe(sg,hp,None): B.append(boite(sg*(ri+larg/2),0,hp+.1,larg*1.25,ep*1.15,.24)); 
    for i in range(n):
        a=math.pi*(i+.5)/n; 
        if coupe and coupe(0,0,a): continue
        rm=ri+larg/2; B.append(boite(rm*math.cos(a),0,hp+.2+rm*math.sin(a),larg*1.02,ep*(1.12 if i==n//2 else 1),math.pi*rm/n*.97,ry=-(a),bis=.05))
    return B
def mur(L,H,ep,trou=None,arase=None):
    B=[]; z=0; r=0
    while z<H:
        hh=rnd.uniform(.42,.68); x=-L/2-(rnd.uniform(.2,.6))
        while x<L/2:
            l=rnd.uniform(.7,1.5); cx=x+l/2; cz=z+hh/2; x+=l
            if cx<-L/2 or cx>L/2: continue
            if trou and trou(cx,cz): continue
            if arase and cz>arase(cx): continue
            B.append(boite(cx,rnd.uniform(-.05,.05),cz,l-.03,ep*rnd.uniform(.92,1.06),hh-.02,rz=rnd.uniform(-.02,.02),bis=.045))
        z+=hh; r+=1
    return B
def rocher(gr,al,seed):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1)
    for v in bm.verts:
        p=v.co.normalized(); q=p*1.3+Vector((seed*3.7,seed,2)); d=1+.42*noise.fractal(q,1,2.2,5); c=noise.cell(q*1.2); v.co=Vector((p.x*al[0],p.y*al[1],p.z*al[2]))*gr*(d+.10*c)
    return [bm]
def ile(R,H,seed,dessus):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=5,radius=1)
    for v in bm.verts:
        p=v.co.normalized(); a=math.atan2(p.y,p.x); q=p*1.6+Vector((seed*5.1,2,seed)); f=1+.35*noise.fractal(q,1,2.1,5)
        if p.z>0: v.co=Vector((p.x*R*f,p.y*R*f,p.z*.16*R*(1+.5*noise.noise(q*2))))
        else: k=(1-(-p.z)**1.5); st=abs(noise.noise(Vector((math.cos(a)*2.2,math.sin(a)*2.2,seed)))) ; v.co=Vector((p.x*R*f,p.y*R*f,p.z*H*(.55+.9*st)*f))
    return [bm]+dessus
def casse(h0,amp,sd): return lambda a,z: h0+amp*math.sin(a+sd)+amp*.45*math.sin(3*a+sd*2)+amp*.2*math.sin(7*a+sd)
def couche(r,l,x,y,rz,h=0,can=20): return tour([(0,r,1)]+[(l*k/6,r,1) for k in range(1,7)],40,can,.05,M=Matrix.Translation((x,y,r+h))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y'))
MOD={
 'colonne':(lambda:[tour(colonne(),64,16,.075)],.05,.035,1.6,8200),
 'colonne brisee':(lambda:[tour(colonne(7),64,16,.075,casse=casse(3.1,.45,1.2))],.05,.04,1.7,6400),
 'colonne basse':(lambda:[tour(colonne(7),48,20,.055,casse=casse(1.35,.32,3.1)),couche(.52,1.5,1.5,.7,.5),couche(.5,.9,-1.6,-.5,1.9)],.05,.045,1.7,5600),
 'arche':(lambda:arche(4.2,6.6,1.15),.075,.06,1.3,5200),
 'arche brisee':(lambda:arche(4.6,7.2,1.25,coupe=lambda s,z,a:(a is not None and a<1.35) or (a is None and s==1 and z>2.3))+[boite(2.9,-1.1,.35,1.3,.9,.7,rz=.5,rx=.2),boite(1.5,-1.9,.3,.9,1.0,.6,rz=1.2,ry=.25)],.075,.07,1.3,4600),
 'mur fenetre':(lambda:mur(7.6,6.4,.85,trou=lambda x,z:(abs(x+.9)<.85 and 1.7<z<3.6) or (abs(x+.9)<.85*math.sqrt(max(0,1-((z-3.6)/.95)**2)) and z>=3.6 and z<4.5),arase=lambda x:5.9-.55*max(0,x+.4)**1.25-.5*abs(math.sin(x*2.1))),.08,.06,1.2,5200),
 'mur bas':(lambda:mur(6.4,2.6,.8,arase=lambda x:2.3-.32*abs(x-1.2)**1.2+.35*math.sin(x*2.7))+[boite(-2.6,-1.3,.3,1.1,.7,.6,rz=.7,rx=.15),boite(.6,-1.5,.26,.8,.8,.5,rz=.2)],.07,.06,1.3,3600),
 'blocs':(lambda:[boite(0,0,.42,1.5,.95,.85,rz=.3,rx=.06),boite(1.25,.55,.32,.9,.8,.62,rz=1.0,ry=.12),boite(-.9,.9,.28,.8,.65,.55,rz=-.6),boite(.2,.1,1.05,1.0,.8,.55,rz=.9,rx=.18)],.05,.05,1.8,2200),
 'dalle dressee':(lambda:[boite(0,0,1.5,1.5,.42,3.3,rx=.10,ry=.07),boite(.9,.7,.15,1.1,.8,.36,rz=.4)],.055,.06,1.5,1800),
 'rocher 1':(lambda:rocher(1.0,(1.25,1,.8),1),.07,.05,1.4,1500),'rocher 2':(lambda:rocher(1.0,(1,1.4,.62),2),.07,.06,1.4,1500),'rocher 3':(lambda:rocher(1.0,(.9,.9,1.25),5),.07,.06,1.4,1500),
 'ile 1':(lambda:ile(5.2,7,1,arche(3.6,5.6,1.0)+[tour(colonne(5,.42),36,16,.04,3.3,1.8,.4,casse=casse(2.4,.4,1)),boite(-2.9,1.5,.9,1.2,.8,.8,rz=.4)]),.13,.13,.7,5200),
 'ile 2':(lambda:ile(4.4,6,2,[tour(colonne(5.4,.42),36,16,.04,x,y,.4,casse=(casse(h,.35,x) if h<5 else None)) for x,y,h in ((-2.2,.6,9),(0,1.0,3.4),(2.1,.4,9))]+[boite(-1.1,.8,5.75,2.7,.9,.6)]),.12,.12,.7,5200),
 'ile 3':(lambda:ile(3.2,5,3,[boite(0,0,1.7,1.4,.5,3.2,rx=.12),boite(1.4,.6,.75,1.1,.8,.7,rz=.5)]),.11,.12,.8,3000)}
if __name__=='__main__':
    sel=sys.argv[1:] or list(MOD); R={}
    for n in sel:
        f,vox,fo,ec,tr=MOD[n]; vide(); o=joindre(f()); eroder(o,vox,fo,ec,tr); P,N,ao,I=sortie(o,sol=not n.startswith(('ile','rocher')),ray=3.5 if n.startswith('ile') else 2.2); print(n,len(P),len(I),P.min(0).round(2),P.max(0).round(2),flush=True); np.savez(f'monde/{n}.npz',P=P,N=N,ao=ao,I=I)
