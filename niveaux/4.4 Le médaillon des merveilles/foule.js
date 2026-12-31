/* =====================================================================
   NIVEAU 4.4 · l'armée des souvenirs : des milliers de chevaliers fantômes
   Une planche d'images est filmée au chargement sur la vraie marionnette du chevalier
   (marche, coup, garde, épée levée ; de face, de profil, de dos) puis posée sur des cartes qui font face à la caméra.
     Les premiers rangs (FO)   : 620 au plus, ils marchent, se battent, volent quand on les fauche.
     L'arrière-ban (FO.masse)  : jusqu'à 4 200, animés par la carte graphique seulement.
     Les étendards             : le drapeau de Tout Whippin, porté au-dessus des rangs.
   N.FO.remplir([[x, z, cap], …], mode) ; modes : 'marche', 'melee', 'garde' ; .lever(x, z, vitesse) : une vague d'épées levées ;
   .masse(liste, vitesse) ; .faucher(x, z, r) ; .vider() ; .dissoudre(x, z, durée)
   ===================================================================== */
'use strict';
N44.IMAGES.push([['etendard'], 'Le monde des souvenirs']);
N44.creations.push(function (N) {
  const { S, A, FX, IMG, cam: K, doux } = N, T = THREE, { cl, lerp } = J2D, PI = Math.PI, hyp = Math.hypot, NC = 8, NA = 4, NL = NA * 3, CW = 208, CH = 224, MAX = 620, MASSE = 4200;
  // ------------------------------------------------------------ la planche : 4 animations × 3 vues × 8 images
  CLIPS3D.armure.leve = (P, t) => { const u = doux(t / 0.8), v = 0.5 + 0.5 * Math.sin(t * 5); Object.assign(P, { fLx: 0.10, fRx: 0.10, fLz: 0.10, fRz: -0.12, tr: lerp(0.12, -0.16, u), hr: lerp(0.10, -0.20, u), py: lerp(-0.08, -0.01, u), mR: 1, Rx: lerp(0.10, 0.22, u), Ry: lerp(-0.55, 0.86, u), Rz: lerp(0.46, 0.16, u), Re: 0.3 * u, wx: lerp(0.10, 0.06, u), wy: lerp(0.60, 1, u), wz: lerp(0.60, 0.04, u), Lx: 0.22, Ly: -0.74 + 0.03 * v, Lz: 0.22, mL: 1 }); };
  const rt = new T.WebGLRenderTarget(NC * CW, NL * CH, { depthBuffer: true, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }); rt.texture.colorSpace = T.NoColorSpace;
  { const R = S.R, p = SQUELETTE.creer(N.ATL.Chevalier, { clips: 'armure', arme: A.ARMES.Chevalier, taille: 1.9, metal: [0.93, 0.98, 1.08] }), sc = new T.Scene(), HA = 3.05, LA = HA * CW / CH, cam = new T.OrthographicCamera(-LA / 2, LA / 2, HA, 0, 0.1, 40); p.armeVisible = true; p.graine = 2; sc.add(p.objet); p.objet.material.blending = T.CustomBlending; Object.assign(p.objet.material, { blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
    R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); rt.scissorTest = true; const cible = { position: new T.Vector3(), matrixWorld: cam.matrixWorld }, CL = [['marche', { garde: true }], ['taille', { a: 0.62, genre: 0 }], ['garde', {}], ['leve', {}]], DU = [0, 1.15, 2.6, 0.95];
    for (let an = 0; an < NA; an++) for (let v = 0; v < 3; v++) { const a = [0, PI / 2, PI][v]; cam.position.set(Math.sin(a) * 14, 0, Math.cos(a) * 14); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cible.position.copy(cam.position); cible.position.y = 1; p.coupe(); p.phase = 0; p.jouer(CL[an][0], CL[an][1], 0); p.vit = an ? 0 : 1.7; p.maj(0.001, cible); if (an) p.maj(0.12, cible);
      for (let i = 0; i < NC; i++) { const n = an ? 9 : 1; if (!an) { p.phase = i / NC * 2 * PI; p.fixer(); } if (i || !an || an === 1) for (let k = 0; k < n; k++) p.maj(an ? DU[an] / NC / n : 0.0005, cible); p.placer(cible); const X = i * CW, Y = (an * 3 + v) * CH; rt.viewport.set(X, Y, CW, CH); rt.scissor.set(X, Y, CW, CH); R.setRenderTarget(rt); R.render(sc, cam); } }
    rt.scissorTest = false; rt.viewport.set(0, 0, NC * CW, NL * CH); R.setRenderTarget(null); p.dispose(); }
  // ------------------------------------------------------------ les cartes
  const U = Object.assign({ tF: { value: rt.texture }, uExpo: S.uExpo, uDis: { value: new T.Vector4(0, 0, 0, 0) }, uLeve: { value: new T.Vector4(0, 0, -99, 0) }, uM: { value: new T.Vector4(0, 0, 0, 0) }, uRage: { value: 0 } }, S.G);
  /* aI : x, y, z, cap ; aJ : phase, animation, taille, disparition. uLeve = centre x, z, instant, vitesse de la vague ; uM = vitesse et instant de départ de la masse */
  const VS = (masse) => `attribute vec4 aI, aJ; varying vec2 vU; varying vec3 vP; varying vec4 vJ; varying vec3 vQ; varying float vF; uniform float uT; uniform vec4 uLeve, uM;
    void main(){ vec3 c=aI.xyz; float ph=aJ.x, an=aJ.y; ${masse ? 'float dt=max(0.,uT-uM.y), v=uM.x*(.94+.12*fract(aJ.x*7.31)); c.xz+=vec2(sin(aI.w),cos(aI.w))*v*dt; c.y+=aJ.w*v*dt; ph=v>.01?fract(aJ.x+dt*v*.62):.02+.12*(.5+.5*sin(uT*1.3+aJ.x*57.)); an=v>.01?0.:2.;' : ''}
      if(uLeve.w>0.&&an!=1.${masse ? '' : '&&aJ.w<=0.'}){ float t=uT-uLeve.z-distance(c.xz,uLeve.xy)/uLeve.w-fract(aJ.x*13.7)*.28; if(t>0.){ an=3.; ph=min(t*1.05,.95)+.03*sin(uT*7.+aJ.x*40.)*step(.9,t); ph=clamp(ph,0.,.99); } }
      vec3 v3=cameraPosition-c; float a=atan(v3.x,v3.z)-aI.w; a=mod(a+3.14159265,6.2831853)-3.14159265; float d=abs(a), vue=d<.80?0.:d<2.25?1.:2.; float fl=vue==1.?(a>0.?1.:-1.):1.; float im=floor(mod(ph,1.)*8.); vec2 q=vec2(position.x*fl+.5,position.y); vU=(vec2(im,an*3.+vue)+vec2(clamp(q.x,.01,.99),clamp(q.y,.006,.994)))/vec2(8.,${NL}.); vec3 r=normalize(vec3(v3.z,0.,-v3.x)); vF=fl*r.x; vQ=vec3(position.x*fl,position.y,vue); vec3 p=c+r*position.x*2.832*aJ.z+vec3(0.,position.y*3.05*aJ.z,0.); vP=p; vJ=aJ; ${masse ? 'vJ.w=0.;' : ''} gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(length(v3.xz)<2.2) gl_Position=vec4(2.,2.,2.,1.); }`;
  const FS = `varying vec2 vU; varying vec3 vP; varying vec4 vJ; varying vec3 vQ; varying float vF; uniform sampler2D tF; uniform float uExpo, uRage; uniform vec4 uDis; ${S.outils.COMMUN} ${S.outils.INVERSE}
    void main(){ vec4 c=texture2D(tF,vU); if(c.a<.10) discard; vec3 k=c.rgb/c.a; float l=dot(k,vec3(.3,.59,.11)); float n=br(vP.xy*4.+vJ.x*30.); float h=vQ.y*3.05/1.9;
      /* acier noir ; un liseré bleu du côté de la lune, un liseré d'or du côté du soleil ; un feu dans la fente du heaume */
      float ha=texture2D(tF,vU+vec2(0.,.0011)).a, dl=clamp(fwidth(vU.x)*2.2,.0008,.0026), aG=texture2D(tF,vU-vec2(dl,0.)).a, aD=texture2D(tF,vU+vec2(dl,0.)).a; vec4 L=carteL(vP.xz); float gx=(aG-aD)*vF, haut=smoothstep(.0,.75,h);
      float m=pow(clamp(l*1.02,0.,1.),3.8); vec3 acier=mix(vec3(.006,.008,.017),vec3(.125,.14,.185),m); float cote=clamp(vQ.x*vF*3.4,-1.,1.);
      vec3 q=acier*(.30+.62*L.g)*mix(.30,1.,haut)*mix(vec3(.62,.86,1.45),vec3(1.32,1.02,.70),.5+.5*cote);
      q+=(vec3(.22,.50,1.40)*max(-gx,0.)+vec3(1.35,.80,.34)*max(gx,0.))*(.55+.45*n)*smoothstep(.05,.9,h)*.50+vec3(.42,.62,1.1)*(1.-ha)*.16*haut; q=mix(q,q*vec3(1.35,.72,.66)+vec3(.030,.004,.002)*haut,uRage*.55);
      if(vQ.z<1.5){ float yo=vQ.z<.5?abs(vQ.x):abs(vQ.x-.028); float o=smoothstep(.034,.004,yo)*smoothstep(.020,.004,abs(h-.905)); q+=mix(vec3(.35,.75,1.7),vec3(2.9,.34,.10),uRage)*o*(1.05+.35*sin(uT*2.+vJ.x*50.)); }
      float al=smoothstep(.12,.75,c.a)*mix(.25,1.,smoothstep(.0,.30,h)); float s=max(vJ.w,uDis.w*smoothstep(uDis.z+7.,uDis.z-7.,distance(vP.xz,uDis.xy))); float d=br(vP.xy*5.+vP.z*2.)*.65+br(vP.xy*17.)*.35; if(s>0.&&d<s*1.1) discard; float bo=s>0.?smoothstep(.16,0.,d-s*1.1):0.; if(al<.10) discard;
      gl_FragColor=vec4(finir(q+vec3(1.2,1.5,2.4)*bo,vP),al); }`;
  const carte = (max, masse) => { const g = new T.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); const m = new T.InstancedMesh(g, null, max), aI = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), aJ = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); if (!masse) { aI.setUsage(T.DynamicDrawUsage); aJ.setUsage(T.DynamicDrawUsage); } g.setAttribute('aI', aI); g.setAttribute('aJ', aJ); m.material = new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: VS(masse), fragmentShader: FS, alphaToCoverage: true }); m.frustumCulled = false; m.count = 0; m.visible = false; S.scene.add(m); const id = new T.Matrix4(); for (let i = 0; i < max; i++) m.setMatrixAt(i, id); return { m, aI, aJ }; };
  const P1 = carte(MAX, false), P2 = carte(MASSE, true), m = P1.m, aI = P1.aI, aJ = P1.aJ;
  // ------------------------------------------------------------ les étendards : une hampe et une toile qui claque (effacés à moins de 5,50 m de la caméra, sinon la hampe barre l'image)
  const NE = 90, tE = new T.Texture(IMG.etendard); tE.colorSpace = T.NoColorSpace; tE.minFilter = T.LinearMipmapLinearFilter; tE.anisotropy = 4; tE.needsUpdate = true;
  const gE = new T.PlaneGeometry(1, 1, 6, 8); { const p = gE.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.5); } const mE = new T.InstancedMesh(gE, new T.ShaderMaterial({ uniforms: Object.assign({ tE: { value: tE }, uDis: U.uDis, uM: U.uM, uRage: U.uRage }, S.G), side: T.DoubleSide, alphaToCoverage: true,
    vertexShader: `attribute vec4 aI, aJ; varying vec2 vU; varying vec3 vP; varying float vO, vH; uniform float uT; uniform vec4 uM; void main(){ vec3 c=aI.xyz; c.xz+=vec2(sin(aI.w),cos(aI.w))*uM.x*aJ.w*max(0.,uT-uM.y); vec3 v=cameraPosition-c; vec3 r=normalize(vec3(v.z,0.,-v.x)); vec2 q=position.xy; vU=vec2(uv.x,uv.y); float t=-q.y; float o=sin(uT*3.1+aJ.x*40.-t*5.+q.x*4.)*.16*t+sin(uT*5.3+aJ.x*17.-t*9.)*.05*t; vO=o; vH=0.; vec3 p=c+r*(q.x*1.05+.55+o*.6+t*t*.22*sin(uT*.7+aJ.x*9.))*aJ.z+vec3(0.,(q.y*1.95+4.15)*aJ.z,0.)+normalize(v)*o*.8; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(distance(c.xz,cameraPosition.xz)<5.5) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vP; varying float vO, vH; uniform sampler2D tE; uniform vec4 uDis; uniform float uRage; ${S.outils.COMMUN} void main(){ vec4 t=texture2D(tE,vU); if(t.a<.3) discard; float s=uDis.w*smoothstep(uDis.z+7.,uDis.z-7.,distance(vP.xz,uDis.xy)); if(s>0.&&br(vP.xy*5.)<s*1.1) discard; vec4 L=carteL(vP.xz); vec3 c=mix(vec3(.020,.032,.085),vec3(.060,.095,.235),t.g+vO*1.6)*(.5+.8*L.g); c+=mix(vec3(.45,.85,1.9),vec3(2.2,.60,.40),uRage)*t.r*(.55+.25*sin(uT*1.7+vP.x)); gl_FragColor=vec4(finir(c,vP),t.a); }` }), NE);
  const eI = new T.InstancedBufferAttribute(new Float32Array(NE * 4), 4), eJ = new T.InstancedBufferAttribute(new Float32Array(NE * 4), 4); eI.setUsage(T.DynamicDrawUsage); eJ.setUsage(T.DynamicDrawUsage); gE.setAttribute('aI', eI); gE.setAttribute('aJ', eJ); mE.frustumCulled = false; mE.count = 0; mE.visible = false; S.scene.add(mE);
  const gH = new T.CylinderGeometry(0.028, 0.034, 4.35, 5, 1, true); gH.translate(0, 2.175, 0); gH.setAttribute('aI', eI); gH.setAttribute('aJ', eJ); const mH = new T.InstancedMesh(gH, new T.ShaderMaterial({ uniforms: Object.assign({ uM: U.uM, uDis: U.uDis }, S.G), vertexShader: 'attribute vec4 aI, aJ; varying vec3 vP; uniform float uT; uniform vec4 uM; void main(){ vec3 c=aI.xyz; c.xz+=vec2(sin(aI.w),cos(aI.w))*uM.x*aJ.w*max(0.,uT-uM.y); vec3 p=c+position*aJ.z; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(distance(c.xz,cameraPosition.xz)<5.5) gl_Position=vec4(2.,2.,2.,1.); }', fragmentShader: `varying vec3 vP; uniform vec4 uDis; ${S.outils.COMMUN} void main(){ if(uDis.w>0.&&distance(vP.xz,uDis.xy)<uDis.z) discard; gl_FragColor=vec4(finir(vec3(.055,.085,.19),vP),1.); }` }), NE); mH.frustumCulled = false; mH.count = 0; mH.visible = false; S.scene.add(mH);
  for (let i = 0; i < NE; i++) { mE.setMatrixAt(i, new T.Matrix4()); mH.setMatrixAt(i, new T.Matrix4()); }
  const L = [], FO = (N.FO = { L, m, U, mode: 'fige', vit: 1.6, nm: 0, fixes: 0 });
  /** Place la horde : liste de [x, z, cap] ; on garde l'ordre */
  FO.remplir = (P, mode) => { L.length = 0; for (const [x, z, cap] of P.slice(0, MAX)) L.push({ x, z, cap: cap || 0, y: S.sol(x, z), ph: Math.random(), an: 0, t: 0.92 + Math.random() * 0.16, v: 0.8 + Math.random() * 0.4, s: 0, vx: 0, vz: 0, vy: 0, mort: false, cd: Math.random() * 3, id: Math.random(), dr: Math.random() < 0.035 }); FO.mode = mode || 'marche'; U.uDis.value.set(0, 0, 0, 0); U.uLeve.value.w = 0; m.visible = true; };
  /** L'arrière-ban : des milliers de silhouettes ; v = vitesse de marche, 0 = au garde-à-vous */
  FO.masse = (P, v) => { let n = 0; FO.fixes = 0; for (const [x, z, cap] of P.slice(0, MASSE)) { const y = S.sol(x, z) - 0.02, ph = Math.random(), t = 0.92 + Math.random() * 0.16; P2.aI.array.set([x, y, z, cap || 0], 4 * n); const Dm = 14, pe = v ? (S.sol(x + Math.sin(cap || 0) * Dm, z + Math.cos(cap || 0) * Dm) - S.sol(x, z)) / Dm : 0; P2.aJ.array.set([ph, 0, t, pe], 4 * n); if (FO.fixes < NE - 24 && Math.random() < 0.022) { eI.array.set([x, y, z, cap || 0], 4 * FO.fixes); eJ.array.set([ph, 0, 0.94 + Math.random() * 0.34, 1], 4 * FO.fixes); FO.fixes++; } n++; } P2.aI.needsUpdate = P2.aJ.needsUpdate = true; P2.m.count = FO.nm = n; P2.m.visible = n > 0; U.uM.value.set(v || 0, S.G.uT.value, 0, 0); U.uDis.value.set(0, 0, 0, 0); U.uLeve.value.w = 0; };
  /** Une vague d'épées levées part de (x, z) à la vitesse v (m/s) ; .lever() sans rien l'arrête */
  FO.lever = (x, z, v) => { U.uLeve.value.set(x || 0, z || 0, S.G.uT.value, x === undefined ? 0 : v || 60); };
  FO.rage = (k, d) => { const a = U.uRage.value; S.animer((t) => { U.uRage.value = lerp(a, k, doux(t / (d || 1))); return t > (d || 1); }); };
  FO.vider = () => { L.length = 0; m.count = 0; m.visible = false; P2.m.count = FO.nm = 0; P2.m.visible = false; FO.fixes = 0; mE.visible = mH.visible = false; mE.count = mH.count = 0; U.uLeve.value.w = 0; U.uRage.value = 0; };
  const melanger = (P) => { for (let i = P.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; } return P; };
  /** Rangs serrés dans un rectangle, un peu désordonnés */
  FO.rangs = (x0, x1, z0, z1, pas, cap) => { const P = []; for (let z = z0; z <= z1; z += pas) for (let x = x0; x <= x1; x += pas) { const X = x + (Math.random() - 0.5) * pas * 0.8, Z = z + (Math.random() - 0.5) * pas * 0.8; if (S.libre(X, Z) < 0.5) continue; P.push([X, Z, cap + (Math.random() - 0.5) * 0.3]); } return melanger(P); };
  /** Des carrés d'infanterie : blocs de nx × nz hommes séparés par des allées */
  FO.carres = (x0, x1, z0, z1, o) => { o = Object.assign({ nx: 9, nz: 7, px: 1.45, pz: 1.75, ax: 3.4, az: 4.2, cap: 0, jeu: 0.16 }, o || {}); const P = [], bx = o.nx * o.px + o.ax, bz = o.nz * o.pz + o.az; for (let Z = z0; Z < z1; Z += bz) for (let X = x0; X < x1; X += bx) for (let j = 0; j < o.nz; j++) for (let i = 0; i < o.nx; i++) { const x = X + i * o.px + (Math.random() - 0.5) * o.jeu, z = Z + j * o.pz + (Math.random() - 0.5) * o.jeu; if (x > x1 || z > z1 || S.libre(x, z) < 0.35) continue; P.push([x, z, o.cap + (Math.random() - 0.5) * 0.10]); } return P; };
  /** Un coup d'éclat : tous ceux qui sont dans le rayon volent et se défont */
  FO.faucher = (x, z, r, f, max) => { let n = 0; for (const o of L) { if (o.mort || n >= (max || 40)) continue; const dx = o.x - x, dz = o.z - z, d = hyp(dx, dz); if (d > r) continue; n++; o.mort = true; o.t0 = 0; const k = (f || 6) * (0.6 + Math.random() * 0.7) / (d || 1); o.vx = dx * k; o.vz = dz * k; o.vy = 2.5 + Math.random() * 4; if (n % 3 === 0) FX.esprit(o.x, o.y + 1, o.z, 4); } return n; };
  FO.dissoudre = (x, z, d) => { U.uDis.value.set(x, z, 0, 1); S.animer((t) => { U.uDis.value.z = 170 * Math.pow(t / d, 1.4); if (t > d + 0.2) { FO.vider(); return true; } return false; }); };
  FO.vivants = () => L.reduce((n, o) => n + (o.mort ? 0 : 1), 0);
  N.majs.push((dt) => {
    let e0 = P2.m.visible ? FO.fixes : 0;
    if (m.visible) { const h = A.h ? A.h.pos : K.p, jeu = A.mode === 'jeu'; let n = 0;
      for (const o of L) {
        if (o.mort) { o.t0 += dt; o.s = cl(o.t0 / 0.8, 0, 1); o.vy -= 9 * dt; o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt; if (o.s >= 1) { if (FO.renaitre) { const [x, z, c] = FO.renaitre(); Object.assign(o, { x, z, cap: c, y: S.sol(x, z), mort: false, s: 0, vx: 0, vy: 0, vz: 0, nait: 0 }); } else o.fini = true; } }
        else {
          if (o.nait !== undefined && o.nait < 1) { o.nait += dt * 1.2; o.s = cl(1 - o.nait, 0, 1); }
          if (FO.mode === 'marche') { const v = FO.vit * o.v; o.x += Math.sin(o.cap) * v * dt; o.z += Math.cos(o.cap) * v * dt; o.ph += dt * v * 0.62; o.an = 0; }
          else if (FO.mode === 'melee') { o.cd -= dt; if (o.an === 1) { o.ph += dt / 1.15; if (o.ph >= 1) { o.an = 0; o.ph = Math.random(); o.cd = 0.8 + Math.random() * 3; } } else { if (o.cd < 0) { if (Math.random() < 0.6) { o.an = 1; o.ph = 0; } o.cd = 0.6 + Math.random() * 2; o.cap += (Math.random() - 0.5) * 1.6; } const v = 0.7 * o.v; o.x += Math.sin(o.cap) * v * dt; o.z += Math.cos(o.cap) * v * dt; o.ph += dt * v * 0.75; }
            if (o.c) { const dx = o.c[0] - o.x, dz = o.c[1] - o.z, d = hyp(dx, dz); if (d > o.c[2]) o.cap = Math.atan2(dx, dz) + (Math.random() - 0.5) * 0.4; } }
          else if (FO.mode === 'garde') { o.ph = 0.02 + 0.12 * (0.5 + 0.5 * Math.sin(N.temps * 1.4 + o.id * 9)); o.an = 2; }
          if (jeu || FO.ecarte) { const e = FO.ecarte || h, dx = o.x - e.x, dz = o.z - e.z, d = hyp(dx, dz), r = FO.rayonLibre || 3.4; if (d < r && d > 1e-3) { const k = (r - d) * Math.min(1, dt * 5) / d; o.x += dx * k; o.z += dz * k; } }
          if ((o.id * 97 + n) % 4 < 1) { const b = S.libre(o.x, o.z); if (b < 0.4) { const q = { x: o.x, z: o.z }; S.pousser(q, 0.5); o.x = q.x; o.z = q.z; o.cap += 0.5; } }
          o.y += (S.sol(o.x, o.z) - o.y) * cl(dt * 10, 0, 1);
          if (o.dr && e0 < NE) { eI.array.set([o.x, o.y, o.z, o.cap], 4 * e0); eJ.array.set([o.id, 0, 1.02, 0], 4 * e0); e0++; }
        }
        aI.array.set([o.x, o.y - 0.02, o.z, o.cap], 4 * n); aJ.array.set([o.ph, o.an, o.t, o.s], 4 * n); n++;
      }
      for (let i = L.length - 1; i >= 0; i--) if (L[i].fini) L.splice(i, 1); m.count = Math.min(n, L.length); aI.needsUpdate = aJ.needsUpdate = true; }
    mE.count = mH.count = e0; mE.visible = mH.visible = e0 > 0; if (e0) eI.needsUpdate = eJ.needsUpdate = true;
  });
});
