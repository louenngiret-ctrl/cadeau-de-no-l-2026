"""Les lieux du retour des souvenirs (4.4 v0.4) : lieux.py nom sortie largeur hauteur spp"""
from base import *
import json
from bpy_extras.object_utils import world_to_camera_view as wcv
nom,sortie,LG,HT,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); HD='/home/claude/src/ph/ciels/'; EXPO=0
bx=lambda p,d,r=None:(p,d,r); FR=lambda x,y,z:wcv(S,S.camera,Vector((x,y,z)))
def cylindre(r0,r1,h,mat,n=32,cap=True,lisse=True,nom='cyl'):
    a=np.linspace(0,2*np.pi,n,False); V=[(r0*math.cos(q),r0*math.sin(q),0) for q in a]+[(r1*math.cos(q),r1*math.sin(q),h) for q in a]+[(0,0,h),(0,0,0)]; Fa=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+([(n+i,n+(i+1)%n,2*n,2*n) for i in range(n)] if cap else [])
    return maille(nom,V,Fa,mat,lisse)
def tour_(profil,mat,n=40,nom='tour'):   # solide de révolution : [(r,z)…]
    a=np.linspace(0,2*np.pi,n,False); V=[(r*math.cos(q),r*math.sin(q),z) for r,z in profil for q in a]; Fa=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profil)-1) for i in range(n)]; return maille(nom,V,Fa,mat,True)
def fusion(L):   # objets -> un seul maillage à matières multiples
    ob=[objet(m) for m in L if m]; ctx=dict(active_object=ob[0],selected_editable_objects=ob,selected_objects=ob)
    with bpy.context.temp_override(**ctx): bpy.ops.object.join()
    me=ob[0].data; bpy.data.objects.remove(ob[0]); return me
MB=matiere('colombage',B+'vieux bois.webp',1.4,(1.15,.86,.62),.8,.85,obj=True,grand=.3); MB2=matiere('bois clair',B+'vieux bois.webp',1.2,(1.9,1.45,1.0),.8,.85,obj=True,grand=.3)
def platre(c): return matiere('platre%s'%(c,),T+'tex sable.webp',1.7,tuple(1.75*q**1.2 for q in c),.7,.95,obj=True,grand=.16,calme=.55,moyen=(.46,.44,.40))
VC=uni('vitre chaude',(.12,.07,.03),.2,(1,.58,.22,1.6),0,.5); VF=uni('vitre froide',(.05,.07,.10),.08,None,0,.4)
def tuiles(c): return uni('tuile%s'%(c,),c,.85,None,0,.42)
FL=[uni('fleur%d'%i,c,.8,None,.4,.35) for i,c in enumerate([(.85,.10,.12),(.95,.45,.08),(.90,.75,.15),(.55,.18,.60),(.95,.55,.70),(.95,.92,.88)])]; FE=uni('feuillage',(.07,.16,.035),.8,None,.4,.45)
def touffe(l,p,h,n,mats,t=.045):   # petites fleurs et feuilles en vrac dans une boîte
    a=RS.uniform(-1,1,(n,3))*np.array([l,p,h]); k=len(mats); return [boites([bx(tuple(q),(t*rnd.uniform(.6,1.3),t*rnd.uniform(.6,1.3),t*.5),rot(*RS.uniform(0,3,3))) for q in a[i::k]],m,'fl') for i,m in enumerate(mats)]
def maison(L=6.,P=6.,etg=3,c=(.86,.80,.66),t=(.42,.13,.06),pignon=True,g=1,chaud=.6,volet=(.16,.30,.34),boutique=True,he=2.7,pente=1.25):
    """maison à colombages, étages en encorbellement, tuiles une à une ; façade vers -y, posée en z=0"""
    r=random.Random(g); M=[]; W=[]; TB=[]; VT=[[],[]]; VO=[]; FF=[]; z=0; mc=uni('volet%s'%(volet,),volet,.7,None,0,.2); enc=.32
    for e in range(etg):
        h=he if e else he+.45; y0=-P/2-enc*e; W.append(bx((0,(y0+P/2)/2,z+h/2),(L/2,(P/2-y0)/2,h/2))); n=max(3,int(L/1.05)); X=np.linspace(-L/2+.09,L/2-.09,n+1)
        for x in X: TB.append(bx((x,y0-.03,z+h/2),(.085,.07,h/2)))
        for zz in (z+.10,z+h-.10): TB.append(bx((0,y0-.05,zz),(L/2+.04,.09,.12)))
        for s in (-1,1):
            for yy in np.linspace(y0+.1,P/2-.1,5): TB.append(bx((s*(L/2+.02),yy,z+h/2),(.06,.08,h/2)))
            for zz in (z+.10,z+h*.5,z+h-.10): TB.append(bx((s*(L/2+.03),(y0+P/2)/2,zz),(.06,(P/2-y0)/2,.09)))
        if e: 
            for x in np.linspace(-L/2+.2,L/2-.2,n+2): TB.append(bx((x,y0+.05,z-.10),(.07,.28,.09)))
        for i in range(n):
            xm=(X[i]+X[i+1])/2; w=(X[i+1]-X[i])/2-.10
            if e==0 and boutique:
                if i==n//2: TB+= [bx((xm,y0-.05,1.05),(w+.02,.05,1.05))]+[bx((xm-w+q*.22,y0-.09,1.05),(.012,.05,1.0)) for q in range(int(w*2/.22)+1)]
                else: VT[r.random()>chaud].append(bx((xm,y0-.01,1.55),(w,.03,.70))); TB+=[bx((xm,y0-.05,1.55),(.03,.05,.7)),bx((xm,y0-.05,1.7),(w,.05,.03)),bx((xm,y0-.10,.82),(w+.05,.14,.05))]
                continue
            q=r.random()
            if q<.62:
                VT[r.random()>chaud].append(bx((xm,y0-.01,z+h*.55),(w*.86,.03,.62))); TB+=[bx((xm,y0-.05,z+h*.55),(.022,.05,.62)),bx((xm,y0-.05,z+h*.60),(w*.86,.05,.022)),bx((xm,y0-.10,z+h*.55-.68),(w+.02,.12,.05))]
                if r.random()<.55: 
                    for s in (-1,1): VO.append(bx((xm+s*(w+.13),y0-.14,z+h*.55),(.14,.025,.64),rot(0,0,s*.35)))
                if r.random()<.6: FF.append((xm,y0-.24,z+h*.55-.58,w))
            elif q<.85: d=math.atan2(h-.3,2*w); s=1 if r.random()<.5 else -1; TB.append(bx((xm,y0-.02,z+h/2),(math.hypot(h-.3,2*w)/2,.05,.07),rot(0,s*-d,0)))
            else: TB+= [bx((xm,y0-.02,z+h/2),(math.hypot(h-.3,2*w)/2,.05,.06),rot(0,s*math.atan2(h-.3,2*w),0)) for s in (-1,1)]
        z+=h
    y0=-P/2-enc*(etg-1); yf=y0-.55; yb=P/2+.3; TI=[]
    if pignon: hw=L/2+.42; hr=hw*pente
    else: hw=(yb-yf)/2; hr=hw*pente*.8
    a=math.atan2(hr,hw); lg=math.hypot(hr,hw); nr=int(lg/.30); lo=(yb-yf) if pignon else L+.8; nc=int(lo/.26)
    for s in (-1,1):
        for j in range(nr+1):
            u=j/nr; d=hw*(1-u); zz=z-.42*pente+hr*u if pignon else z-.35*pente+hr*u; cr=-.10*math.sin(math.pi*u)
            for i in range(nc+1):
                v=(i+.5*(j%2))/nc-.5+r.uniform(-.004,.004); 
                if pignon: TI.append(bx((s*d,(yf+yb)/2+v*lo,zz+cr+r.uniform(-.015,.015)),(.21,.128,.022),rot(0,s*a-.0+r.uniform(-.05,.05),0)))
                else: TI.append(bx((v*lo,(yf+yb)/2+s*d,zz+cr+r.uniform(-.015,.015)),(.128,.21,.022),rot(-s*a+r.uniform(-.05,.05),0,0)))
    if pignon:
        zt=z; G=[(-L/2,y0,zt),(L/2,y0,zt),(0,y0,zt+L/2*pente),(-L/2,P/2,zt),(L/2,P/2,zt),(0,P/2,zt+L/2*pente)]; W2=maille('pignon',G,[(0,1,2),(4,3,5)],None,False); hp=L/2*pente
        for s in (-1,1): TB+=[bx((s*(L/4+.21),yf+.05,zt+hr/2-.42*pente-.10),(lg/2,.06,.13),rot(0,s*a,0)),bx((s*L/4*.98,y0-.04,zt+hp/2),(math.hypot(hp,L/2)/2,.06,.08),rot(0,s*a,0))]
        TB+=[bx((0,y0-.04,zt+hp*.45),(.08,.06,hp*.45)),bx((0,y0-.04,zt+hp*.38),(L/2*.62,.06,.08))]
        for s in (-1,1): VT[r.random()>chaud].append(bx((s*L*.10,y0-.02,zt+hp*.20),(L*.075,.03,hp*.14)))
    else: W2=None; TB+=[bx((s*(L/2+.38),(yf+yb)/2+q*hw/2,z-.35*pente+hr/2-.1),(.05,lg/2,.12),rot(-q*a,0,0)) for s in (-1,1) for q in (-1,1)]
    cx,cy=(L*.22,P*.12) if pignon else (L*.28,.3); W.append(bx((cx,cy,z+hr*.62),(.34,.34,hr*.62)))
    mp=platre(c); M=[boites(W,mp,'murs',.01),boites(TB,MB,'bois',.008),boites(TI,tuiles(t),'tuiles',.003)]
    if W2: W2.materials.append(mp); M.append(W2)
    if VT[0]: M.append(boites(VT[0],VC,'vc'))
    if VT[1]: M.append(boites(VT[1],VF,'vf'))
    if VO: M.append(boites(VO,mc,'volets',.003))
    for (x,y,zz,w) in FF: M.append(boites([bx((x,y,zz-.10),(w,.10,.09))],MB,'jard')); T_=touffe(w,.13,.12,46,[FE,FE,FL[r.randrange(6)]],.05); [t_.transform(Matrix.Translation((x,y,zz+.08))) for t_ in T_]; M+=T_
    return fusion(M)
PAL=[((.90,.84,.70),(.40,.12,.055)),((.80,.52,.34),(.30,.11,.06)),((.55,.68,.66),(.42,.15,.07)),((.92,.76,.44),(.36,.10,.05)),((.72,.40,.36),(.20,.10,.08)),((.94,.90,.84),(.12,.17,.24)),((.62,.70,.50),(.38,.14,.07)),((.86,.66,.60),(.16,.20,.20))]
VOL=[(.16,.30,.34),(.42,.09,.07),(.10,.22,.12),(.30,.18,.34),(.12,.18,.36)]
def store(l,p,c1,c2,h=2.5,fr=.45,n=9):   # auvent de toile à rayures, avec sa frange
    M=[]; mats=[uni('toile%s'%(c,),c,.9,None,.35,.05) for c in (c1,c2)]
    for i in range(n):
        x0,x1=-l/2+l*i/n,-l/2+l*(i+1)/n; V=[];Q=[]; m=9
        for j in range(m+1):
            v=j/m; zz=h+.62*(1-v)-.16*math.sin(math.pi*v)
            for x in (x0,x1): V.append((x,p/2-p*v,zz-.10*math.sin(math.pi*(x/l+.5))*math.sin(math.pi*v)))
        for q in range(1,5): V+= [(x,-p/2-.02*q,h-.10*math.sin(0)-fr*q/4*(1 if q<4 else .95)-(.07 if q==4 and x==x0 else 0)*0) for x in (x0,x1)]
        k=len(V)//2; Q=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(k-1)]; M.append(maille('toile',V,Q,mats[i%2],True))
    M.append(boites([bx((s*(l/2-.05),-p/2+.05,h/2),(.045,.045,h/2)) for s in (-1,1)]+[bx((s*(l/2-.05),p/2-.05,h/2+.3),(.045,.045,h/2+.3)) for s in (-1,1)]+[bx((0,-p/2+.05,h-.02),(l/2,.03,.03))],MB2,'mats',.006)); return fusion(M)
FRU=[(.75,.08,.05),(.90,.42,.05),(.85,.72,.12),(.28,.48,.08),(.40,.08,.22),(.55,.30,.12),(.80,.76,.62)]
_FM={}
def fruit(i):
    if i not in _FM: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); o=bpy.context.object; me=o.data; me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); m=Mat('fruit%d'%i); oi=m.n('ObjectInfo'); mr=m.n('MapRange'); m.l(oi.outputs['Random'],mr.inputs[0]); mr.inputs[3].default_value=.65; mr.inputs[4].default_value=1.25; h=m.n('HueSaturation'); h.inputs['Color'].default_value=FRU[i]+(1,); m.l(mr.outputs[0],h.inputs['Value']); p=m.n('BsdfPrincipled',i_Roughness=.42); m.l(h.outputs[0],p.inputs[0]); m.l(p.outputs[0],m.out.inputs[0]); me.materials.append(m.m); me.update(); bpy.data.objects.remove(o); _FM[i]=me
    return _FM[i]
def poser(M,me,loc,rz=0,ech=1,rx=0): o=objet(me); o.matrix_world=M@Matrix.Translation(loc)@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Scale(ech,4); return o
def cagette(M,x,y,z,i,l=.62,p=.42,r=.075,inc=.0,n=None):   # cagette pleine de fruits
    R_=M@Matrix.Translation((x,y,z))@Matrix.Rotation(inc,4,'X'); o=objet(boites([bx((0,0,.02),(l/2,p/2,.02))]+[bx((0,s*p/2,zz),(l/2,.015,.045)) for s in (-1,1) for zz in (.07,.18)]+[bx((s*l/2,0,.12),(.018,p/2,.12)) for s in (-1,1)],MB2,'cagette',.004)); o.matrix_world=R_
    for k in range(n or int(l*p/(r*r*3.2))): q=objet(fruit(i)); q.matrix_world=R_@Matrix.Translation((rnd.uniform(-l/2+r,l/2-r),rnd.uniform(-p/2+r,p/2-r),.20+rnd.uniform(-.03,.05)))@Matrix.Scale(r*rnd.uniform(.85,1.1),4)
PH='/home/claude/prod/kit/Modeles 3D/'; _G={}
def kit(n,h):
    if (n,h) not in _G: _G[(n,h)]=glb(PH+n+'.glb',haut=h)
    return _G[(n,h)]
def etal(M,l=3.2,g=0,c1=(.75,.12,.10),c2=(.92,.88,.78),genre=None):
    r=random.Random(g); poser(M,store(l,2.0,c1,c2),(0,0,0)); poser(M,boites([bx((0,-.45,.80),(l/2-.15,.42,.035))]+[bx((s*(l/2-.3),-.45+q,.39),(.05,.05,.39)) for s in (-1,1) for q in (-.32,.32)]+[bx((0,-.86,.55),(l/2-.15,.02,.24))],MB,'table',.008),(0,0,0)); genre=genre or r.choice('fffpte')
    if genre=='f':
        n=int((l-.4)/.68); [cagette(M,-l/2+.52+i*.68,-.62+.0*i,.86,r.randrange(7),inc=.28) for i in range(n)]; [cagette(M,-l/2+.52+i*.68,-.16,1.0,r.randrange(7),inc=.28) for i in range(n)]; [cagette(M,-l/2+.5+i*.72,-1.18,.0,r.randrange(7),r=.09) for i in range(n-1)]
    elif genre=='p': [poser(M,kit(r.choice(['pot de grès','vase de céramique','pichet à fleurs','marmite de laiton','bol de bois']),r.uniform(.22,.42)),(-l/2+.4+i*.36,-.45+r.uniform(-.25,.25),.835),r.uniform(0,6)) for i in range(int((l-.6)/.36)+1)]; [poser(M,kit('pot de grès',.6),(x,-1.1,0),r.uniform(0,6)) for x in (-l/2+.5,l/2-.6)]
    elif genre=='t':
        for i in range(int((l-.4)/.30)): c=r.choice([(.6,.10,.12),(.14,.24,.48),(.80,.58,.16),(.16,.38,.26),(.46,.16,.44),(.85,.80,.70)]); poser(M,boites([bx((0,0,.13*k+.06),(.13,.34,.055)) for k in range(r.randint(2,4))],uni('etoffe%s'%(c,),c,.95,None,0,.25),'etoffe',.012),(-l/2+.35+i*.30,-.45,.835)); poser(M,boites([bx((0,0,1.75),(.13,.012,.42))],uni('etoffe%s'%(c,),c,.95,None,.3,.2),'pend',.01),(-l/2+.35+i*.30,.55,.0))
    else: [poser(M,kit(r.choice(['grand panier','panier d osier']),.42),(-l/2+.45+i*.52,-.45,.835),r.uniform(0,6)) for i in range(int((l-.6)/.52)+1)]; [poser(M,kit('coussins',.3),(-l/2+.6,-1.15,.0),1)]
PT='/home/claude/src/ph/textures/'
def pave(nomt='/home/claude/src/ph/textures/cobblestone_floor_08/cobblestone_floor_08_diff_2k.jpg',e=2.4,c=(1.05,.98,.88)): return matiere('pave',nomt,e,c,1.6,.78,grand=.25,humide=.35)
def terrain(f,x0,x1,y0,y1,nx,ny,mat,col=None):
    def q(u,v): x=x0+(x1-x0)*u; y=y0+(y1-y0)*v; return np.stack([x,y,f(x,y)],1)
    V,Q,U=grille(nx,ny,q); return objet(maille('sol',V,Q,mat,True,U,col(V) if col else None))
def guirlande(p,q,fl,n=14,c=[(1,.55,.18)],r=.07,coul=False):   # lampions sur un fil
    p,q=np.array(p,float),np.array(q,float); L=[];Bo=[]
    for i in range(n+1):
        t=i/n; a=p+(q-p)*t; a[2]-=fl*4*t*(1-t); L.append(a)
    objet(boites([bx(tuple((a+b)/2),(np.linalg.norm(b-a)/2,.008,.008),np.stack([(b-a)/np.linalg.norm(b-a),np.cross((0,0,1),(b-a)/np.linalg.norm(b-a)),np.cross((b-a)/np.linalg.norm(b-a),np.cross((0,0,1),(b-a)/np.linalg.norm(b-a)))],1)) for a,b in zip(L[:-1],L[1:])],MB,'fil'))
    for i,a in enumerate(L[1:-1]):
        c_=c[i%len(c)]; me=_FM.setdefault(('l',c_),None)
        if me is None: bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=16,ring_count=10); o=bpy.context.object; me=o.data; me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); me.materials.append(uni('lampion%s'%(c_,),tuple(.8*x for x in c_),.6,c_+(1.5,),.4,0)); bpy.data.objects.remove(o); _FM[('l',c_)]=me
        objet(me,(a[0],a[1],a[2]-r*1.1),(0,0,0),(r,r,r*1.25))
exec(open('/home/claude/decors/lieu '+nom+'.py',encoding='utf8').read())
rendu(sortie,LG,HT,SPP,EXPO)
