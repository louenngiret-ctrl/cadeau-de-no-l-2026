/* =====================================================================
   Marionnettes dans un décor 3D (niveaux 2.5, 3.5, 4.4)
   Chaque marionnette est UN seul objet three.js : ses pièces sont rangées dans une
   grande image (atlas) et dessinées comme une pile de feuilles de papier découpé.
   Le moteur des marionnettes (moteur/marionnette.js) n'est pas modifié : il « dessine »
   dans un faux canevas qui note la place de chaque pièce.
     const atlas = PANTIN3D.atlas(modele, renderer);
     const p = PANTIN3D.creer(atlas, { taille: 1.7 });   // hauteur en mètres
     scene.add(p.objet); p.m.jouer('marche'); p.pos.set(x, y, z); p.cap = angle (0 = vers +z) ;
     p.maj(dt, camera);   // choisit la vue (face, 3-4, profil, dos) selon la caméra
   ===================================================================== */
(function () {
  'use strict';
  const T = THREE, MAXQ = 72;
  // ------------------------------------------------------------ atlas : toutes les images d'une marionnette dans une texture
  function atlas(modele, larg) {
    const imgs = [...new Set(Object.values(modele.imgs))].sort((a, b) => b.height - a.height), M = 6; let W = larg || 2048;
    const ranger = (W) => { let x = M, y = M, h = 0; const R = new Map(); for (const im of imgs) { const w = im.width, hh = im.height; if (x + w + M > W) { x = M; y += h + M; h = 0; } R.set(im, [x, y, w, hh]); x += w + M; h = Math.max(h, hh); } return [R, y + h + M]; };
    let [R, H] = ranger(W); if (H > 2 * W) { W *= 2; [R, H] = ranger(W); } H = Math.pow(2, Math.ceil(Math.log2(H)));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); for (const [im, [x, y]] of R) g.drawImage(im, x, y);
    const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.premultiplyAlpha = true;
    return { modele, texture: t, R, W, H };
  }
  // ------------------------------------------------------------ faux canevas : note les images dessinées
  class Carnet {
    constructor() { this.q = []; this.m = [1, 0, 0, 1, 0, 0]; this.globalAlpha = 1; }
    vider() { this.q.length = 0; this.globalAlpha = 1; }
    save() {} restore() {} setTransform(a, b, c, d, e, f) { this.m = [a, b, c, d, e, f]; }
    drawImage(im, a, b, c, d, e, f, g, h) { const S = e === undefined ? [0, 0, im.width, im.height] : [a, b, c, d], D = e === undefined ? [a, b, c === undefined ? im.width : c, d === undefined ? im.height : d] : [e, f, g, h]; if (this.q.length < MAXQ) this.q.push({ im, S, D, m: this.m, a: this.globalAlpha }); }
  }
  const VS = `attribute vec3 aUv; varying vec3 vUv; varying vec2 vL; varying vec3 vW; void main(){ vUv=aUv; vL=position.xy; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const FS = `uniform sampler2D tA; uniform vec3 uLum, uTeinte, uMetal, uBord; uniform float uForce, uMetalK, uOpac,uVoile, uDissout, uEsprit, uT, uHaut; uniform vec2 uDir; varying vec3 vUv; varying vec2 vL; varying vec3 vW;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec4 c=texture2D(tA,vUv.xy); float a=c.a; if(a<.02) discard; vec3 k=c.rgb/a; a=smoothstep(.12,.72,a)*vUv.z*uOpac*uVoile;
    float mx=max(k.r,max(k.g,k.b)), mn=min(k.r,min(k.g,k.b)), l=dot(k,vec3(.3,.59,.11));
    if(uMetalK>0.){ float s=(mx-mn)/max(mx,.04), m=uMetalK*smoothstep(.34,.16,s); vec3 t=l*uMetal*1.16; t=mix(t,vec3(l),smoothstep(.58,.95,l)*.7); k=mix(k,t,m); }
    float r=vL.x/(.34*uHaut), y=(vL.y/uHaut-.55)*1.6; float g=clamp(dot(vec2(r,y),uDir),-1.,1.); vec3 lum=uLum*(1.+.42*g); lum*=mix(.72,1.,smoothstep(-.02,.42,vL.y/uHaut));   // un peu plus sombre vers les pieds
    k*=lum; k=mix(k,uTeinte,uForce);
    if(uEsprit>0.){ float n=br(vL*5.+vec2(0.,-uT*.7))*.6+br(vL*13.+vec2(uT*.3,-uT*1.3))*.4; vec3 e=mix(vec3(.30,.46,.95),vec3(.86,.93,1.),clamp(l*1.5+n*.5-.25,0.,1.)); float fa=(.30+.75*n)*(.45+.75*l)*smoothstep(-.02,.5,vL.y/uHaut+.12); k=mix(k,e*1.15,uEsprit); a*=mix(1.,fa,uEsprit); }
    if(uDissout>0.){ float n=br(vL*7.)*.65+br(vL*23.)*.35, d=n*.8+.2*(vL.y/uHaut); float s=uDissout*1.12-.06; if(d<s) discard; k+=uBord*smoothstep(.13,0.,d-s)*1.6; }
    if(a<.012) discard; gl_FragColor=vec4(k,a); }`;
  const FSO = `uniform sampler2D tA; uniform float uOpac; varying vec3 vUv; void main(){ if(texture2D(tA,vUv.xy).a*vUv.z*uOpac<.45) discard; gl_FragColor=vec4(1.); }`;
  function creer(A, o) {
    o = o || {}; const m = A.modele.creer({ vue: o.vue || 'face' }), H = o.taille || 1.8, ech = H / A.modele.hauteur;
    const geo = new T.BufferGeometry(), pos = new Float32Array(MAXQ * 12), uv = new Float32Array(MAXQ * 12), idx = new Uint16Array(MAXQ * 6);
    for (let i = 0; i < MAXQ; i++) idx.set([4 * i, 4 * i + 2, 4 * i + 1, 4 * i, 4 * i + 3, 4 * i + 2], 6 * i);
    const ap = new T.BufferAttribute(pos, 3), au = new T.BufferAttribute(uv, 3); ap.setUsage(T.DynamicDrawUsage); au.setUsage(T.DynamicDrawUsage); geo.setAttribute('position', ap); geo.setAttribute('aUv', au); geo.setIndex(new T.BufferAttribute(idx, 1)); geo.boundingSphere = new T.Sphere(new T.Vector3(0, H / 2, 0), H * 2);
    const U = { tA: { value: A.texture }, uLum: { value: new T.Vector3(1, 1, 1) }, uTeinte: { value: new T.Vector3(1, 0.96, 0.88) }, uForce: { value: 0 }, uMetal: { value: new T.Vector3(...(o.metal || [1, 1, 1])) }, uMetalK: { value: o.metal ? 1 : 0 }, uOpac: { value: 1 }, uVoile: { value: 1 }, uDissout: { value: 0 }, uBord: { value: new T.Vector3(...(o.bord || [0.55, 0.75, 1.3])) }, uEsprit: { value: 0 }, uT: { value: 0 }, uHaut: { value: H }, uDir: { value: new T.Vector2(0, 0.3) } };
    const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: true, side: T.DoubleSide }), objet = new T.Mesh(geo, mat); objet.frustumCulled = false;
    const matO = new T.ShaderMaterial({ uniforms: { tA: U.tA, uOpac: U.uOpac }, vertexShader: VS, fragmentShader: FSO, side: T.DoubleSide }), ombre = new T.Mesh(geo, matO); ombre.frustumCulled = false;
    const C = new Carnet(), p = { m, objet, ombre, U, taille: H, ech, pos: new T.Vector3(), cap: 0, roulis: 0, tangage: 0, incline: 1, vueForcee: null, visible: true, lum: { l: 1, t: 1 }, eclat: 0, n: 0, morceaux: null, coteVue: 1, secoue: 0, echelle: 1 };
    m.vie = o.vie === undefined ? 1 : o.vie; m.flipMin = 0.4; m.flipDuree = 0.12;
    // choix de la vue : angle entre le cap du personnage et la direction de la caméra
    const a34 = A.modele.aVue('3-4');
    p.angleVue = (cam) => { const dx = cam.position.x - p.pos.x, dz = cam.position.z - p.pos.z; let a = Math.atan2(dx, dz) - p.cap; a = Math.atan2(Math.sin(a), Math.cos(a)); return a; };   // 0 = il nous regarde ; + = sa gauche est vers nous
    p.orienter = (cam) => {
      if (p.vueForcee) { m.tourner(p.vueForcee[0], p.vueForcee[1]); return; }
      const a = p.angleVue(cam), d = Math.abs(a) * 180 / Math.PI, h = 5, v = m.vue, dans = (n, x0, x1) => d > x0 - (v === n ? h : 0) && d < x1 + (v === n ? h : 0);
      const L = a34 ? [['face', -1, 24], ['3-4', 24, 62], ['profil', 62, 122], ['dos', 122, 181]] : [['face', -1, 48], ['profil', 48, 130], ['dos', 130, 181]];
      const cur = L.find(l => l[0] === v); if (cur && dans(v, cur[1], cur[2])) { if (v === 'profil' || v === '3-4') { if (d < 172 && d > 8) m.tourner(v, a > 0 ? -1 : 1); } return; }
      const n = L.find(l => d >= l[1] && d < l[2]); m.tourner(n[0], a > 0 ? -1 : 1);
    };
    /** Avance l'animation et recalcule les pièces */
    p.maj = (dt, cam) => {
      U.uT.value += dt; if (cam) p.orienter(cam); m.maj(dt); if (window.CLIPS25) CLIPS25.apres(m);
      if (p.eclat > 0) p.eclat = Math.max(0, p.eclat - dt * 7); U.uForce.value = Math.min(0.85, p.eclat); if (p.secoue > 0) p.secoue = Math.max(0, p.secoue - dt);
      if (p.morceaux) majMorceaux(dt); else { C.vider(); m.dessiner(C, 0, 0, ech); poser(C.q); }
      if (cam) p.placer(cam);
    };
    p.placer = (cam) => {
      const e = cam.matrixWorld.elements, yaw = Math.atan2(e[8], e[10]), pit = Math.asin(Math.max(-1, Math.min(1, e[9]))); objet.visible = p.visible; ombre.visible = p.visible && U.uOpac.value > 0.4 && U.uEsprit.value < 0.5;
      objet.position.copy(p.pos); if (p.secoue > 0) { objet.position.x += Math.sin(p.secoue * 90) * 0.03; objet.position.z += Math.cos(p.secoue * 77) * 0.03; }
      objet.rotation.set(-pit * 0.72 * p.incline + p.tangage, yaw, p.roulis, 'YXZ'); objet.scale.setScalar(p.echelle);
      ombre.position.copy(objet.position); ombre.scale.copy(objet.scale); ombre.rotation.set(p.tangage, p.yawOmbre || 0, p.roulis, 'YXZ');
    };
    function poser(q) {
      const n = Math.min(MAXQ, q.length); p.n = n;
      for (let i = 0, rang = 0; i < n; i++) {   // une feuille = une épaisseur ; les tranches d'une même pièce souple (le bonnet) restent dans le même plan, sinon la perspective les décale
        const av = q[i - 1]; if (i && !(av.im === q[i].im && av.S[3] < av.im.height && q[i].S[3] < q[i].im.height)) rang++;
        const k = q[i], r = A.R.get(k.im); if (!r) continue; const [x, y, w, h] = k.D, M = k.m, z = rang * 0.0035, X = (u, v) => M[0] * u + M[2] * v + M[4], Y = (u, v) => -(M[1] * u + M[3] * v + M[5]); let o3 = 12 * i;
        pos[o3] = X(x, y); pos[o3 + 1] = Y(x, y); pos[o3 + 2] = z; pos[o3 + 3] = X(x + w, y); pos[o3 + 4] = Y(x + w, y); pos[o3 + 5] = z; pos[o3 + 6] = X(x + w, y + h); pos[o3 + 7] = Y(x + w, y + h); pos[o3 + 8] = z; pos[o3 + 9] = X(x, y + h); pos[o3 + 10] = Y(x, y + h); pos[o3 + 11] = z;
        const u0 = (r[0] + k.S[0]) / A.W, v0 = (r[1] + k.S[1]) / A.H, u1 = (r[0] + k.S[0] + k.S[2]) / A.W, v1 = (r[1] + k.S[1] + k.S[3]) / A.H; uv.set([u0, v0, k.a, u1, v0, k.a, u1, v1, k.a, u0, v1, k.a], o3);
      }
      geo.setDrawRange(0, n * 6); ap.needsUpdate = au.needsUpdate = true;
    }
    /** L'armure se défait : chaque pièce tombe, rebondit un peu et reste au sol. ordre : 0 (les pieds d'abord) … */
    p.demonter = (o2) => {
      o2 = o2 || {}; C.vider(); m.dessiner(C, 0, 0, ech); p.morceaux = C.q.filter(k => k.a > 0.02).map((k, i) => {
        const [x, y, w, h] = k.D, M = k.m, cx = M[0] * (x + w / 2) + M[2] * (y + h / 2) + M[4], cy = -(M[1] * (x + w / 2) + M[3] * (y + h / 2) + M[5]), L = Math.hypot(M[0], M[1]) * w, Hh = Math.hypot(M[2], M[3]) * h;
        return { k: { im: k.im, S: k.S, D: [-w / 2, -h / 2, w, h], a: k.a, m: k.m.slice() }, M: k.m, x: cx, y: cy, vx: cx * (0.5 + Math.random() * 0.8) + (Math.random() - 0.5) * 0.5, vy: 0.2 + Math.random() * 0.6, r: 0, vr: (Math.random() - 0.5) * 3.4, t: -(o2.retard === undefined ? 0.5 : o2.retard) * Math.random() - Math.max(0, cy / H) * 0.35, rayon: Math.max(0.03, Math.min(L, Hh) * 0.30), n: 0 };
      });
    };
    p.remonter = () => { p.morceaux = null; };
    function majMorceaux(dt) {
      const L = []; for (const c of p.morceaux) {
        c.t += dt; if (c.t > 0) { c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; if (c.y < c.rayon) { c.y = c.rayon; if (c.vy < -0.5) { c.vy *= -0.26; c.n++; if (c.n === 1 && p.choc) p.choc(c); } else c.vy = 0; c.vx *= 0.55; c.vr *= 0.45; } }
        const s = Math.sin(c.r), co = Math.cos(c.r), M = c.M, R = [co * M[0] - s * M[1], s * M[0] + co * M[1], co * M[2] - s * M[3], s * M[2] + co * M[3], c.x, -c.y]; c.k.m = R; L.push(c.k);
      }
      poser(L);
    }
    /** Point d'une pièce, en mètres dans le repère de la marionnette → monde */
    p.point = (partie, local, v) => { v = v || new T.Vector3(); const e = m.pointEcran(partie, local); if (!e) return v.set(p.pos.x, p.pos.y + H * 0.6, p.pos.z); v.set(e[0], -e[1], 0.06); objet.updateMatrixWorld(); return objet.localToWorld(v); };
    p.dispose = () => { geo.dispose(); mat.dispose(); matO.dispose(); };
    return p;
  }
  /** En vue de dos, les avant-bras pliés passent DEVANT le corps, donc derrière lui à l'image */
  function preparerDos(paquet) { const V = paquet.rig.vues.dos; if (!V || V.pret3d) return; V.pret3d = true; let z = 2; for (const id of ['arme', 'main G', 'main D', 'avant bras G', 'avant bras D']) for (const p of V.parties) if (p.id === id) p.z = z += 0.5; for (const p of V.parties) if (p.id === 'poing') p.z = V.parties.find(q => q.id === 'main D').z + 0.1; }
  window.PANTIN3D = { atlas, creer, preparerDos };
})();
