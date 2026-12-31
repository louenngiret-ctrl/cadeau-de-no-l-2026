/* =====================================================================
   Marionnettes sur squelette 3D (niveaux 2.5, 3.5, 4.4)
   Le corps bouge dans l'espace (bassin, buste, tête, mains, pieds, arme : cinématique
   inverse), puis chaque pièce de papier est posée sur son os, face à la caméra :
   un bras tendu vers nous raccourcit et grossit, une lame balaie vraiment l'air.
     const A = SQUELETTE.atlas(modele, { extra: { epee: image } });
     const p = SQUELETTE.creer(A, { taille: 1.7, clips: 'heroine', arme: {…} });
     p.jouer('marche'); p.pos.set(x, y, z); p.cap = angle (0 = vers +z) ; p.maj(dt, camera);
   Repère du corps : x vers sa gauche, y vers le haut, z devant lui. Les animations sont dans « clips 3d.js ».
   ===================================================================== */
(function () {
  'use strict';
  const T = THREE, PI = Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const u = cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, hyp = Math.hypot;
  const MAXV = 1400, ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // ------------------------------------------------------------ les réglages d'une pose (voir « clips 3d.js »)
  const NEUTRE = { px: 0, py: 0, pz: 0, pr: 0, pl: 0, pw: 0, tr: 0, tl: 0, tw: 0, hr: 0, hl: 0, hw: 0, Rx: 0.10, Ry: -0.96, Rz: 0.06, Re: 0, Lx: 0.10, Ly: -0.96, Lz: 0.06, Le: 0, wx: 0, wy: 1, wz: 0.1, dm: 0, fRx: 0, fRy: 0, fRz: 0, fRr: 0, fLx: 0, fLy: 0, fLz: 0, fLr: 0, kR: 0.12, kL: 0.12, mR: 0, mL: 0 };
  const NOMS = Object.keys(NEUTRE), NC = NOMS.length;
  // souplesse : pulsation et amortissement de chaque partie ; les mains, l'arme et la tête arrivent après le corps
  const RESSORT = {}; for (const n of NOMS) RESSORT[n] = /^f|^k/.test(n) ? null : /^p/.test(n) ? [30, 0.9] : /^t/.test(n) ? [26, 0.78] : /^h/.test(n) ? [17, 0.72] : /^w/.test(n) ? [21, 0.55] : n === 'dm' ? [30, 1] : [24, 0.68];
  const CLIPS = (window.CLIPS3D = window.CLIPS3D || {});

  /** Un visage complet (photo) porte déjà ses yeux et ses sourcils : on n'y pose que la bouche, et seulement quand il parle */
  const RIEN = { bouches: {}, yeux: {} }; function visFilm(vis, bouche) { if (!bouche || bouche === 'repos') return RIEN; if (!vis._film) { const b = {}; for (const k in vis.bouches) if (!/^repos/.test(k)) b[k] = vis.bouches[k]; vis._film = { bouches: b, yeux: {} }; } return vis._film; }
  function atlas(modele, o) {
    o = o || {}; const extra = o.extra || {}, c0 = document.createElement('canvas'); c0.width = c0.height = 8; { const g = c0.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); }
    const imgs = [...new Set([...Object.values(modele.imgs), ...Object.values(extra), c0])].sort((a, b) => b.height - a.height), M = 6; let W = o.larg || 2048;
    const ranger = (W) => { let x = M, y = M, h = 0; const R = new Map(); for (const im of imgs) { const w = im.width, hh = im.height; if (x + w + M > W) { x = M; y += h + M; h = 0; } R.set(im, [x, y, w, hh]); x += w + M; h = Math.max(h, hh); } return [R, y + h + M]; };
    let [R, H] = ranger(W); if (H > 2 * W) { W *= 2; [R, H] = ranger(W); } H = Math.ceil(H / 256) * 256;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); for (const [im, [x, y]] of R) g.drawImage(im, x, y);
    const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.premultiplyAlpha = true;
    return { modele, texture: t, R, W, H, extra, blanc: c0 };
  }

  const VS = `attribute vec4 aUv; varying vec4 vUv; varying vec2 vL; void main(){ vUv=aUv; vL=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const FS = `uniform sampler2D tA; uniform vec2 uTex; uniform vec3 uLum, uTeinte, uMetal, uBord, uVif, uLiseC; uniform vec4 uLise; uniform float uForce, uMetalK, uOpac, uVoile, uDissout, uEsprit, uT, uHaut; uniform vec2 uDir, uVifD; varying vec4 vUv; varying vec2 vL;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec4 c=texture2D(tA,vUv.xy); float a=c.a; if(a<.02) discard; vec3 k=c.rgb/a; a=smoothstep(.12,.72,a)*vUv.z*uOpac*uVoile;
    float li=step(vUv.w,3.), om=vUv.w-4.*(1.-li); float mx=max(k.r,max(k.g,k.b)), mn=min(k.r,min(k.g,k.b)), l=dot(k,vec3(.3,.59,.11));
    if(uMetalK>0.){ float s=(mx-mn)/max(mx,.04), m=uMetalK*smoothstep(.34,.16,s); vec3 t=l*uMetal*1.16; t=mix(t,vec3(l),smoothstep(.58,.95,l)*.7); k=mix(k,t,m); }
    float r=vL.x/(.34*uHaut), y=(vL.y/uHaut-.55)*1.6; float g=clamp(dot(vec2(r,y),uDir),-1.,1.); vec3 lum=uLum*(1.+.46*g); lum*=mix(.70,1.,smoothstep(-.02,.42,vL.y/uHaut)); lum+=uVif*(.55+.45*clamp(dot(vec2(r,y),uVifD),-1.,1.));
    k*=lum*om; if(uLise.z*li>0.){ vec2 d=dFdx(vUv.xy)*uLise.x+dFdy(vUv.xy)*uLise.y; float b=1.-texture2D(tA,vUv.xy+d).a; k+=uLiseC*b*uLise.z*(.25+l)*om; }
    k=mix(k,uTeinte,uForce);
    if(uEsprit>0.){ float n=br(vL*5.+vec2(0.,-uT*.7))*.6+br(vL*13.+vec2(uT*.3,-uT*1.3))*.4; vec3 e=mix(vec3(.26,.42,.92),vec3(.86,.94,1.),clamp(l*1.5+n*.5-.25,0.,1.)); float fa=(.34+.75*n)*(.45+.8*l)*smoothstep(-.02,.5,vL.y/uHaut+.12); k=mix(k,e*1.2,uEsprit); a*=mix(1.,fa,uEsprit); }
    if(uDissout>0.){ float n=br(vL*7.)*.65+br(vL*23.)*.35, d=n*.8+.2*(vL.y/uHaut); float s=uDissout*1.12-.06; if(d<s) discard; k+=uBord*smoothstep(.13,0.,d-s)*1.6; }
    if(a<.012) discard; gl_FragColor=vec4(k,a); }`;
  const FSO = `uniform sampler2D tA; uniform float uOpac; varying vec4 vUv; void main(){ if(texture2D(tA,vUv.xy).a*vUv.z*uOpac<.45) discard; gl_FragColor=vec4(1.); }`;

  class Carnet { constructor() { this.q = []; this.m = [1, 0, 0, 1, 0, 0]; this.globalAlpha = 1; } setTransform(a, b, c, d, e, f) { this.m = [a, b, c, d, e, f]; } save() {} restore() {} drawImage(im, x, y, w, h) { this.q.push({ im, x, y, w, h, m: this.m, a: this.globalAlpha }); } }

  function creer(A, o) {
    o = o || {}; const M2 = A.modele, m = M2.creer({ vue: 'face' }), H = o.taille || 1.8, VU = M2.vues, clips = CLIPS[o.clips || 'armure'], cote4 = !!VU['3-4'], souple = !!o.souple;
    // ---------------------------------------------------- mesures du corps, d'après la vue de face
    const F = VU.face, eF = H / F.hauteur, P = F.parts, dist = (a, b) => hyp(a.pivot[0] - b.pivot[0], a.pivot[1] - b.pivot[1]) * eF, ht = (q) => (F.V.sol - q.pivot[1]) * eF;
    const L1 = dist(P['cuisse D'], P['tibia D']), L2 = dist(P['tibia D'], P['pied D']), A1 = dist(P['bras haut D'], P['avant bras D']), A2 = dist(P['avant bras D'], P['main D']), LEG = L1 + L2, ARM = A1 + A2, hw = Math.abs(P['cuisse D'].pivot[0] - P['cuisse G'].pivot[0]) / 2 * eF, sw = Math.abs(P['bras haut D'].pivot[0] - P['bras haut G'].pivot[0]) / 2 * eF;
    const yP = ht(P.bassin), yH = ht(P['cuisse D']), yT = ht(P.torse), yS = ht(P['bras haut D']), yN = ht(P.tete), yA = ht(P['pied D']), piedL = 0.12 * H;
    const geo = new T.BufferGeometry(), pos = new Float32Array(MAXV * 3), uv = new Float32Array(MAXV * 4), idx = new Uint16Array(MAXV * 3), ap = new T.BufferAttribute(pos, 3), au = new T.BufferAttribute(uv, 4), ai = new T.BufferAttribute(idx, 1); for (const a of [ap, au, ai]) a.setUsage(T.DynamicDrawUsage); geo.setAttribute('position', ap); geo.setAttribute('aUv', au); geo.setIndex(ai); geo.boundingSphere = new T.Sphere(new T.Vector3(0, H / 2, 0), H * 2);
    const V3 = (a) => ({ value: new T.Vector3(...a) }), U = { tA: { value: A.texture }, uTex: { value: new T.Vector2(1 / A.W, 1 / A.H) }, uLum: V3([1, 1, 1]), uTeinte: V3([1, 0.96, 0.88]), uForce: { value: 0 }, uMetal: V3(o.metal || [1, 1, 1]), uMetalK: { value: o.metal ? 1 : 0 }, uOpac: { value: 1 }, uVoile: { value: 1 }, uDissout: { value: 0 }, uBord: V3(o.bord || [0.55, 0.75, 1.3]), uEsprit: { value: 0 }, uT: { value: 0 }, uHaut: { value: H }, uDir: { value: new T.Vector2(0, 0.3) }, uVif: V3([0, 0, 0]), uVifD: { value: new T.Vector2(0, 0) }, uLise: { value: new T.Vector4(2, -2, 0, 0) }, uLiseC: V3([1, 1, 1]) };
    const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: true, side: T.DoubleSide }), objet = new T.Mesh(geo, mat); objet.frustumCulled = false;
    const matO = new T.ShaderMaterial({ uniforms: { tA: U.tA, uOpac: U.uOpac }, vertexShader: VS, fragmentShader: FSO, side: T.DoubleSide }), ombre = new T.Mesh(geo, matO); ombre.frustumCulled = false;
    const p = { m, objet, ombre, U, taille: H, pos: new T.Vector3(), cap: 0, roulis: 0, tangage: 0, incline: 1, vueForcee: null, visible: true, eclat: 0, morceaux: null, secoue: 0, echelle: 1, vue: 'face', regard: 1, ech: 1, clip: null, arme: null, armeVisible: !!o.arme, tenu: null, pose: Object.assign({}, NEUTRE), vit: 0, dir: 0, phase: 0, J: {}, LEG, ARM, H, mainsG: o.mains || null, visee: null, raide: 1, squelette: true };
    p.armes = o.armes || (o.arme ? { arme: o.arme } : {}); p.arme = o.arme || null;
    m.vie = 0; m.clignAuto = !!(F.V.visage); m.expression = m.expression.bind(m);
    // ---------------------------------------------------- pose : fondu entre clips, puis ressorts
    const cible = Object.assign({}, NEUTRE), dep = Object.assign({}, NEUTRE), val = new Float64Array(NC), viv = new Float64Array(NC); NOMS.forEach((n, i) => { val[i] = NEUTRE[n]; }); let neuf = true;
    p.jouer = (nom, q, fondu) => { const f = clips[nom] || CLIPS.commun && CLIPS.commun[nom]; if (!f) throw new Error('animation inconnue : ' + nom); if (p.clip && p.clip.nom === nom && !q) return p; Object.assign(dep, cible); p.clip = { nom, f, t: 0, q: Object.assign({}, q || {}), fd: fondu === undefined ? 0.18 : fondu, ft: 0 }; if (fondu === 0) neuf = true; return p; };
    p.regler = (q) => { Object.assign(p.clip.q, q); return p; };
    p.jouer('repos', {}, 0);
    function calculerPose(dt) {
      const c = p.clip; c.t += dt; c.ft += dt; Object.assign(cible, NEUTRE); p.raide = 1; c.f(cible, c.t, c.q, p, dt); if (p.apres) p.apres(cible, c.t, p);
      if (c.ft < c.fd) { const u = ss(0, c.fd, c.ft); for (const n of NOMS) cible[n] = lerp(dep[n], cible[n], u); }
      if (neuf) { neuf = false; NOMS.forEach((n, i) => { val[i] = cible[n]; viv[i] = 0; }); } else { const N = Math.max(1, Math.ceil(dt * 120)), h = dt / N; NOMS.forEach((n, i) => { const R = RESSORT[n]; if (!R) { val[i] = cible[n]; return; } const w = R[0] * p.raide, z = R[1]; for (let k = 0; k < N; k++) { viv[i] += (w * w * (cible[n] - val[i]) - 2 * z * w * viv[i]) * h; val[i] += viv[i] * h; } }); }
      NOMS.forEach((n, i) => { p.pose[n] = val[i]; });
    }
    p.fixer = () => { neuf = true; };
    // ---------------------------------------------------- os dans l'espace du corps
    const ik = (S, D, a, b, pole) => {   // S : épaule ou hanche ; D : but ; rend [articulation, bout]
      let dx = D[0] - S[0], dy = D[1] - S[1], dz = D[2] - S[2], d = hyp(dx, dy, dz) || 1e-6; const mx = (a + b) * 0.9985, mn = Math.abs(a - b) + 0.02 * (a + b), l = cl(d, mn, mx); dx /= d; dy /= d; dz /= d; const x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)); let k = pole[0] * dx + pole[1] * dy + pole[2] * dz, qx = pole[0] - k * dx, qy = pole[1] - k * dy, qz = pole[2] - k * dz; const q = hyp(qx, qy, qz) || 1e-6; qx /= q; qy /= q; qz /= q;
      return [[S[0] + dx * x + qx * h, S[1] + dy * x + qy * h, S[2] + dz * x + qz * h], [S[0] + dx * l, S[1] + dy * l, S[2] + dz * l]]; };
    const lacet = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }, add = (a, b, k) => [a[0] + b[0] * (k || 1), a[1] + b[1] * (k || 1), a[2] + b[2] * (k || 1)], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const axe = (r, l, w) => lacet([Math.sin(l) * Math.cos(r), Math.cos(l) * Math.cos(r), Math.sin(r)], w), flanc = (l, w) => lacet([Math.cos(l), -Math.sin(l), 0], w);
    const K = {};
    function os() {
      const q = p.pose; K.bassin = [q.px * LEG, yP + q.py * LEG, q.pz * LEG]; const ub = axe(q.pr, q.pl, q.pw), fb = flanc(q.pl, q.pw), ut = axe(q.tr, q.tl, q.tw), ft = flanc(q.tl, q.tw); K.ub = ub; K.ut = ut; K.torse = add(K.bassin, ub, yT - yP); K.cou = add(K.torse, ut, yN - yT); const ep = add(K.torse, ut, yS - yT);
      for (const [c, s, X, f] of [['L', 1, 'L', 'fL'], ['R', -1, 'R', 'fR']]) {
        const sh = add(ep, ft, s * sw); K['ep' + c] = sh;
        let v = lacet([s * q[X + 'x'], q[X + 'y'], q[X + 'z']], q.tw), but = add(sh, v, ARM); K['but' + c] = but;
        const hi = add(add(K.bassin, ub, -(yP - yH)), fb, s * hw); K['ha' + c] = hi; const fr = q[f + 'r'], leve = Math.max(0, Math.sin(fr)) * piedL * 0.8, but2 = [s * (hw * 0.92 + q[f + 'x'] * LEG), yA + q[f + 'y'] * LEG + leve, q[f + 'z'] * LEG + (1 - Math.cos(fr)) * piedL * 0.6];
        const [g, a] = ik(hi, but2, L1, L2, [s * q['k' + c], 0.05, 1]); K['ge' + c] = g; K['ch' + c] = a;
      }
      const Wv = lacet([-q.wx, q.wy, q.wz], q.tw), l = hyp(...Wv) || 1; K.arme = [Wv[0] / l, Wv[1] / l, Wv[2] / l];
      const bras = (c, s) => { const e = q[c + 'e']; const [co, po] = ik(K['ep' + c], K['but' + c], A1, A2, lacet([s * (0.45 + 0.9 * e), -0.85 + 1.15 * e, -0.5 + 0.1 * e], q.tw)); K['co' + c] = co; K['po' + c] = po; const d = sub(po, co), n = hyp(...d) || 1; K['di' + c] = [d[0] / n, d[1] / n, d[2] / n]; K['pa' + c] = add(po, K['di' + c], p.paume); };
      p.paume = o.paume || 0.049 * H; bras('R', -1); if (q.dm > 0.01) { const t = add(K.paR, K.arme, (o.deuxMains || -0.17) * H), d = K['diL'] || [0, -1, 0]; const b = add(t, d, -p.paume); for (let i = 0; i < 3; i++) K.butL[i] = lerp(K.butL[i], b[i], q.dm); } bras('L', 1);
      const AR = p.arme; K.pointe = add(K.paR, K.arme, (AR ? AR.haut : 0.8)); K.talon = add(K.paR, K.arme, AR ? AR.haut * 0.3 : 0.2); K.tete = add(K.cou, axe(q.hr, q.hl, q.hw), 0.13 * H);
    }
    // ---------------------------------------------------- choix des vues
    p.angleVue = (cam) => ang(Math.atan2(cam.position.x - p.pos.x, cam.position.z - p.pos.z) - p.cap);   // 0 = il nous regarde ; + = sa gauche est vers nous
    const choisir = (a, cur, L) => { const d = Math.abs(a) * 180 / PI, c = L.find(l => l[0] === cur); if (c && d > c[1] - 5 && d < c[2] + 5) return cur; return L.find(l => d >= l[1] && d < l[2])[0]; };
    const LC = cote4 ? [['face', -1, 26], ['3-4', 26, 60], ['profil', 60, 124], ['dos', 124, 181]] : [['face', -1, 46], ['profil', 46, 132], ['dos', 132, 181]], LT = cote4 ? [['face', -1, 24], ['3-4', 24, 58], ['profil', 58, 126], ['dos', 126, 181]] : [['face', -1, 44], ['profil', 44, 128], ['dos', 128, 181]];
    let vT = 'face', rT = 1, tPli = 9, theta = 0, d0 = 5, hCam = 1.5; const items = [], C = new Carnet();
    const flipDe = (v, r) => (v === 'profil' || VU[v].V.regard ? ((VU[v].V.regard || 'gauche') === 'gauche' ? -r : r) : 1);
    // ---------------------------------------------------- les pièces de papier sur les os
    function assembler(dt) {
      items.length = 0; const q = p.pose, vue = p.vue, I = VU[vue], V = I.V, Q = I.parts, f = flipDe(vue, p.regard), e = H / I.hauteur, th = p.vueForcee ? (p.vueForcee[2] || 0) : theta, c = Math.cos(th), s = Math.sin(th); tPli += dt; const pli = tPli < 0.13 ? lerp(0.5, 1, ss(0, 0.13, tPli)) : 1;
      const pr = (v) => [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c], kp = (Z) => cl(d0 / Math.max(0.4, d0 - Z), 0.72, 1.75), per = (v) => { const a = pr(v), k = kp(a[2]); return [a[0] * k, hCam + (a[1] - hCam) * k, a[2], k]; };
      // matrice d'une feuille : px du dessin → mètres dans le plan (y vers le haut), axe de repos rx, ry (px) couché sur la direction (ux, uy)
      const feuille = (pv, rx, ry, X, Y, ux, uy, al, la, ff, ee) => { ee = ee || e; const fl = ff || f; let ax = rx * fl, ay = -ry; const n = hyp(ax, ay) || 1; ax /= n; ay /= n; const g = ee * al, h = ee * la;
        // repère de repos (ax, ay) et sa normale (-ay, ax) ; repère d'arrivée (ux, uy) et (-uy, ux)
        const m00 = ux * ax * g + -uy * -ay * h, m01 = ux * ay * g + -uy * ax * h, m10 = uy * ax * g + ux * -ay * h, m11 = uy * ay * g + ux * ax * h; const A0 = m00 * fl, A1_ = m10 * fl, A2_ = -m01, A3 = -m11; return [A0, A1_, A2_, A3, X - A0 * pv[0] - A2_ * pv[1], Y - A1_ * pv[0] - A3 * pv[1]]; };
      const ap2 = (M, x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
      const mettre = (part, M, z, ombr, o2) => { const im = M2.imgs[part.image]; items.push(Object.assign({ im, x: part.x, y: part.y, w: part.w, h: part.h, M, z: z + (part.z || 0) * 1e-5, a: 1, o: ombr === undefined ? 1 : ombr }, o2)); };
      const sombre = (z) => lerp(0.62, 1, ss(-0.30, 0.0, z)), haut2 = (u) => { const a = pr(u), n = hyp(a[0], a[1]); return [a[0] / (n || 1), a[1] / (n || 1), cl(n, 0.6, 1)]; };
      // bassin et buste
      const B = pr(K.bassin), kb = kp(B[2]), hb = haut2(K.ub); let dy = 0;
      const Mb0 = feuille(Q.bassin.pivot, 0, -1, B[0], hCam + (B[1] - hCam) * kb, hb[0], hb[1], hb[2] * kb, kb * pli); { // les pieds de la vue touchent le sol du monde
        const b = K.chL[1] < K.chR[1] ? 'L' : 'R', nm = nomDe(b, vue), pc = Q['cuisse ' + nm], pf = Q['pied ' + nm], h2 = ap2(Mb0, ...pc.pivot), ka = kp(pr(K['ch' + b])[2]), voulu = hCam + ((K['ch' + b][1] - yA + (V.sol - pf.pivot[1]) * e) - hCam) * ka, a3 = per(K['ha' + b]), a4 = per(K['ch' + b]); dy = voulu - (h2[1] + (a4[1] - a3[1])); }
      const Mb = Mb0.slice(); Mb[5] += dy; mettre(Q.bassin, Mb, 0, 1);
      const t2 = ap2(Mb, ...Q.torse.pivot), ht2 = haut2(K.ut), kt = kp(pr(K.torse)[2] * 0.5 + pr(K.cou)[2] * 0.5), resp = 1 + 0.006 * Math.sin(U.uT.value * 1.9 + H); const Mt = feuille(Q.torse.pivot, 0, -1, t2[0], t2[1], ht2[0], ht2[1], ht2[2] * kt * resp, kt * pli); const DR = p.drape || (p.drape = { dx: 0, vx: 0, e: 0, t: 0, cx: 0 }); if (Q.torse.tissu) mettre(Q.torse, Mt, 0.012, 1, { M2: Mb, piv: Q.torse.tissu, R: 300, bas: DR }); else mettre(Q.torse, Mt, 0.012, 1); if (Q.col) mettre(Q.col, Mt, souple ? 0.008 : 0.014, 1);
      // jambes
      for (const b of ['R', 'L']) {
        const nm = nomDe(b, vue), pc = Q['cuisse ' + nm], pt = Q['tibia ' + nm], pf = Q['pied ' + nm], h2 = ap2(Mb, ...pc.pivot), a = per(K['ha' + b]), g = per(K['ge' + b]), h = per(K['ch' + b]); const G2 = [h2[0] + g[0] - a[0], h2[1] + g[1] - a[1]], F2 = [G2[0] + h[0] - g[0], G2[1] + h[1] - g[1]]; const dc = (q1, q2, i) => hyp(q1[0] - q2[0], q1[1] - q2[1]);
        const seg = (A_, B_, pa, pb, k) => { let ux = B_[0] - A_[0], uy = B_[1] - A_[1]; const n = hyp(ux, uy), r = hyp(pb.pivot[0] - pa.pivot[0], pb.pivot[1] - pa.pivot[1]) * e; if (n < r * 0.05) { ux = 0; uy = -1; } else { ux /= n; uy /= n; } return feuille(pa.pivot, pb.pivot[0] - pa.pivot[0], pb.pivot[1] - pa.pivot[1], A_[0], A_[1], ux, uy, cl(n / r, 0.34, 1.25), k); };
        const Mc = seg(h2, G2, pc, pt, (a[3] + g[3]) / 2), Mg = seg(G2, F2, pt, pf, (g[3] + h[3]) / 2), avant = (K['ge' + b][2] - K['ha' + b][2]) / L1, zc = p.jupe ? -0.06 : avant > 0.72 ? (a[2] + g[2]) / 2 * 0.6 - 0.05 : Math.min(-0.012, (a[2] + g[2]) / 2 * 0.6 - 0.05), zg = p.jupe ? -0.055 : (g[2] + h[2]) / 2 * 0.6 - 0.055 + (g[2] > 0.17 * H / 1.8 ? 0.22 : 0), so = sombre((zc + zg) / 2 - 0.02);
        // pied : bout du pied vers l'avant du corps ; en profil il pivote, de face il s'aplatit
        const fr = q['f' + b + 'r'], prof = vue === 'profil' || vue === '3-4', sens = prof ? (f < 0 ? 1 : -1) : 0, rot = (prof ? -fr * sens * (vue === 'profil' ? 1 : 0.7) : 0), ux = Math.sin(rot), uy = -Math.cos(rot); const Mf = feuille(pf.pivot, 0, 1, F2[0], F2[1], ux, uy, h[3] * (prof ? 1 : 1 + 0.25 * Math.max(0, Math.sin(fr))), h[3]);
        if (souple) { mettre(pc, Mc, zc, so, { M2: Mg, piv: pt.pivot[1], R: 80 }); mettre(pt, Mc, zg, so, { M2: Mg, piv: pt.pivot[1], R: 80 }); mettre(pf, Mg, zg + 0.002, so, { M2: Mf, piv: pf.pivot[1] - 20, R: 90 }); }
        else { mettre(pc, Mc, zc, so); mettre(pt, Mg, zg, so); mettre(pf, Mf, zg, so); }
        J2['pied' + b] = F2;
      }
      // cape d'un seul tenant : l'ourlet suit les pieds et traîne derrière le mouvement
      if (Q.torse.tissu && J2.piedL && J2.piedR) { const hx = (per(K.haL)[0] + per(K.haR)[0]) / 2, f0 = (J2.piedL[0] + J2.piedR[0]) / 2 - ap2(Mb, ...Q.bassin.pivot)[0], ec = Math.abs(J2.piedL[0] - J2.piedR[0]), pas = Math.min(0.05, dt || 0.016), but = f0 * 0.75 - (p.vLat || 0) * 0.085 * H; DR.vx += ((but - DR.dx) * 70 - DR.vx * 9) * pas; DR.dx += DR.vx * pas; DR.dx = cl(DR.dx, -0.4 * H, 0.4 * H); DR.e += (cl((ec - 0.14 * H) * 1.3, 0, 0.7) + Math.min(0.12, (p.vit || 0) * 0.02) - DR.e) * Math.min(1, pas * 9); DR.t += pas * (1 + Math.min(2.5, p.vit || 0)); DR.cx = ap2(Mb, ...Q.bassin.pivot)[0]; DR.o = 0.006 * H * (1 + Math.min(4, (p.vit || 0) * 1.4) + (p.vent || 0)); }
      // bras, mains, arme
      for (const b of ['R', 'L']) {
        const nm = nomDe(b, vue), ph = Q['bras haut ' + nm], pa = Q['avant bras ' + nm], pm = Q['main ' + nm]; let sh = ap2(Mt, ...ph.pivot); const a = per(K['ep' + b]), g = per(K['co' + b]), h = per(K['po' + b]), rep = pr(lacet([b === 'L' ? sw : -sw, 0, 0], 0)), tw = pr(lacet([b === 'L' ? sw : -sw, 0, 0], q.tw)); sh = [sh[0] + (tw[0] - rep[0]) * kt * (souple ? 1 : vue === 'profil' ? 0.35 : 0.8), sh[1]];
        const E2 = [sh[0] + g[0] - a[0], sh[1] + g[1] - a[1]], W2 = [E2[0] + h[0] - g[0], E2[1] + h[1] - g[1]]; const seg = (A_, B_, qa, qb, k) => { let ux = B_[0] - A_[0], uy = B_[1] - A_[1]; const n = hyp(ux, uy), r = hyp(qb.pivot[0] - qa.pivot[0], qb.pivot[1] - qa.pivot[1]) * e; if (n < r * 0.06) { ux = 0; uy = -1; } else { ux /= n; uy /= n; } return [feuille(qa.pivot, qb.pivot[0] - qa.pivot[0], qb.pivot[1] - qa.pivot[1], A_[0], A_[1], ux, uy, cl(n / r, 0.36, 1.2), k), ux, uy, cl(n / r, 0.36, 1.2)]; };
        const unie = pa.w <= 20;   // manche d'une seule pièce (cape) : elle va droit de l'épaule au poignet
        const [Mh, mx, my, sm] = unie ? seg(sh, W2, ph, pm, (a[3] + h[3]) / 2) : seg(sh, E2, ph, pa, (a[3] + g[3]) / 2), avb = seg(E2, W2, pa, pm, (g[3] + h[3]) / 2), Ma = avb[0], fx = unie ? mx : avb[1], fy = unie ? my : avb[2], sa = unie ? Math.max(sm, 0.8) : avb[3], zh = (a[2] * 0.7 + g[2] * 0.3) + 0.045 + (vue === 'profil' ? 0 : 0.03), za = (g[2] + h[2]) / 2 * 0.9 + 0.06, zc = Math.abs(zh - za) < 0.02 ? zh : za, so = sombre(zh - 0.05), so2 = sombre(za - 0.05);
        if (souple) { mettre(ph, Mh, zh, so, { M2: Ma, piv: pa.pivot[1], R: 100 }); mettre(pa, Mh, zc + 0.001, so2, { M2: Ma, piv: pa.pivot[1], R: 100 }); } else { mettre(ph, Mh, zh, so); mettre(pa, Ma, zc - 0.001, so2); if (Q['epaule ' + nm]) { const pe = Q['epaule ' + nm], [Mz] = seg(sh, [sh[0] + (E2[0] - sh[0]) * 0.55 + (ap2(Mt, ...pa.pivot)[0] - sh[0]) * 0.45, sh[1] + (E2[1] - sh[1]) * 0.55 + (ap2(Mt, ...pa.pivot)[1] - sh[1]) * 0.45], ph, pa, a[3]); const n = hyp(Mz[0], Mz[1]) / (e * a[3]); mettre(pe, Mz, vue === 'profil' ? zh + 0.012 : Math.max(zh + 0.012, 0.0165), so); } }
        // la main
        const kh = h[3], zm = pr(K['pa' + b])[2] * 0.9 + 0.066, serre = q['m' + b] > 0.5, prise = p.tenu && p.tenu.prise; let ec = Math.max(0.62, sa), ux = fx, uy = fy;
        if (prise) { const cx0 = per(K.paR)[0] * 0.5 + per(K.paL)[0] * 0.5, sx = Math.sign(cx0 - W2[0]) || 1, k = prise.k === undefined ? 0.85 : prise.k; let vx = lerp(fx, sx * prise.x, k), vy = lerp(fy, prise.y, k); const n = hyp(vx, vy) || 1; ux = vx / n; uy = vy / n; ec = lerp(ec, 1, k); }
        const Mm = feuille(pm.pivot, pm.pivot[0] - pa.pivot[0], pm.pivot[1] - pa.pivot[1], W2[0], W2[1], ux, uy, ec * kh, kh), P2 = [W2[0] + ux * p.paume * ec * kh, W2[1] + uy * p.paume * ec * kh]; J2['pa' + b] = [P2[0], P2[1], zm, kh, ux, uy];
        if (pm.type === 'main') {
          const nomG = (p.mainsG && p.mainsG(b, vue, serre, q)) || (serre ? 'poing dos' : pm.defaut), mi = M2.rig.mains.images[nomG] || M2.rig.mains.images[pm.defaut], im = M2.imgs[pm.sombre && mi.sombre ? mi.sombre : mi.fichier], ech = M2.rig.mains.echelle * (mi.echelle || 1) * (pm.ech || 1), r = ((pm.dir0 || 0) - (pm.miroir ? 180 - mi.axe : mi.axe)) * PI / 180, co = Math.cos(r), si = Math.sin(r), ex = pm.miroir ? -ech : ech, px = mi.pivot[0], py = mi.pivot[1];
          const a0 = co * ex, b0 = si * ex, c0 = -si * ech, d0_ = co * ech, e0 = pm.pivot[0] - a0 * px - c0 * py, f0 = pm.pivot[1] - b0 * px - d0_ * py; const N = [Mm[0] * a0 + Mm[2] * b0, Mm[1] * a0 + Mm[3] * b0, Mm[0] * c0 + Mm[2] * d0_, Mm[1] * c0 + Mm[3] * d0_, Mm[0] * e0 + Mm[2] * f0 + Mm[4], Mm[1] * e0 + Mm[3] * f0 + Mm[5]]; const it = { im, x: 0, y: 0, w: mi.taille ? mi.taille[0] : im.width, h: mi.taille ? mi.taille[1] : im.height, M: N, z: zc - 0.002, a: 1, o: so2 * 1.02 }; items.push(it); J2['main' + b] = it;
        } else { mettre(pm, Mm, zc + 0.002, so2); if (Q.poing && serre) { const im = Q.poing; if (I.parts['main ' + nm] && im.parent === 'main ' + nm) mettre(im, Mm, zc + 0.006, so2); } }
        if (b === 'R' && p.arme && p.armeVisible) { const R = p.arme, wa = pr(K.arme), n = hyp(wa[0], wa[1]), kk = kp(pr(add(K.paR, K.arme, R.haut * 0.5))[2]); const Mw = feuille(R.pivot, 0, -1, P2[0], P2[1], n > 0.02 ? wa[0] / n : 0, n > 0.02 ? wa[1] / n : 1, Math.max(0.10, n) * kk, kk * lerp(0.75, 1, n), 1, R.ech); const zw = zc + (wa[2] > 0.5 ? 0.02 : 0) + (pm.type === 'main' ? 0.0005 : 0.004); if (pm.type === 'main') J2.mainR.z = zw + 0.002; items.push({ im: R.im, x: 0, y: 0, w: R.im.width, h: R.im.height, M: Mw, z: zw, a: 1, o: 1, arme: 1 }); J2.arme = Mw; }
      }
      // la tête, avec sa propre vue : elle peut regarder ailleurs que le corps
      { const a = ang(th - q.hw), hv = p.vueForcee ? vue : choisir(a, vT, LT); vT = hv; if (Math.abs(a) > 0.14 && Math.abs(a) < 3.0) rT = a > 0 ? -1 : 1; const rg = p.vueForcee ? p.regard : rT, IT = VU[hv], fT = flipDe(hv, rg), eT = H / IT.hauteur, pt = p.visages && p.visages[hv] ? Object.assign({}, IT.parts.tete, { image: p.visages[hv] }) : IT.parts.tete, nk = ap2(Mt, ...Q.tete.pivot), up = pr(axe(q.hr, q.hl, q.hw)), n = hyp(up[0], up[1]) || 1, kn = kp(pr(K.cou)[2]), pr2 = pr([0, 0, 1])[2], bas = Math.sin(q.hr) * Math.cos(a); 
        const Mz = feuille(pt.pivot, 0, -1, nk[0], nk[1] - bas * 0.028 * H, up[0] / n, up[1] / n, cl(n, 0.86, 1) * kn, kn * pli, fT, eT), zt = 0.02 + (hv === 'dos' && vue === 'dos' ? 0.12 : 0); mettre(pt, Mz, zt, 1); if (p.visages2 && p.visages2[hv] && p.fonduVisage > 0) mettre(Object.assign({}, IT.parts.tete, { image: p.visages2[hv] }), Mz, zt + 0.0004, 1, { a: p.fonduVisage }); J2.tete = Mz;
        if (IT.parts.meches) { const g = IT.parts.meches; mettre(g, Mz, zt + 0.10, 1); }
        if (IT.V.visage) { C.q.length = 0; C.globalAlpha = 1; const E = Mz, R = [E[0], E[1], E[2], E[3], ap2(E, ...pt.pivot)[0], ap2(E, ...pt.pivot)[1]]; m._dessinerVisage(C, R, pt, p.visages && p.visages[hv] && p.visagesComplets ? visFilm(IT.V.visage, m.visage && m.visage.bouche) : IT.V.visage, hv, 1); C.q.forEach((k, i) => items.push({ im: k.im, x: k.x, y: k.y, w: k.w, h: k.h, M: k.m, z: zt + 0.0006 + i * 1e-5, a: k.a, o: 1, sl: 1 })); } }
      if (p.tenu) tenir(per, pr);
      items.sort((x, y) => x.z - y.z);
    }
    const J2 = {}; p.J2 = J2;
    /** Côté du corps (R droite, L gauche) → nom de la pièce (G ou D) dans cette vue */
    function nomDe(b, vue) { if (vue === 'dos') return b === 'R' ? 'D' : 'G'; if (vue === 'profil') return (p.regard > 0) === (b === 'R') ? 'D' : 'G'; if (vue === '3-4') return (b === 'R') === (flipDe('3-4', p.regard) > 0) ? 'G' : 'D'; return b === 'R' ? 'G' : 'D'; }
    // ---------------------------------------------------- objets tenus : boîte, lance-pierre, miroir…
    function tenir() {
      const O = p.tenu, im = O.im, R = J2.paR, L = J2.paL; if (!im) return; const w = O.large * (O.k === undefined ? 1 : O.k); let x, y, z, k, ux = 0, uy = 1;
      if (O.type === 'fronde') { x = L[0]; y = L[1]; k = L[3]; z = L[2]; const ww = w * k, hh = ww * im.height / im.width, s = ww / im.width; J2.mainL.z = Math.max(J2.mainL.z, z + 0.004); items.push({ im, x: 0, y: 0, w: im.width, h: im.height, M: [s, 0, 0, -s, x - ww / 2, y + hh * 0.80], z: z + 0.001, a: 1, o: 1 }); const tir = O.tension || 0, bx = lerp(x, R[0], tir), by = lerp(y + hh * 0.62, R[1] + 0.02, tir); for (const q of [-0.36, 0.36]) { const ax = x + q * ww, ay = y + hh * 0.70, dx = bx - ax, dy = by - ay, l = hyp(dx, dy) || 1e-3, e = 0.0075 * k; items.push({ im: A.blanc, x: 1, y: 1, w: 6, h: 6, M: [dx / 6, dy / 6, -dy / l * e / 3, dx / l * e / 3, ax - dx / 6 + dy / l * e * 4 / 3 * 0, ay - dy / 6], z: Math.max(z, R[2]) * 0.5 + z * 0.5 + 0.0005, a: 1, o: 0.24 }); } if (tir > 0.15 && O.caillou) { const c = O.caillou, s2 = 0.075 * k / c.width; items.push({ im: c, x: 0, y: 0, w: c.width, h: c.height, M: [s2, 0, 0, -s2, bx - 0.0375 * k, by + 0.03 * k], z: R[2] + 0.002, a: 1, o: 1 }); } return; }
      x = (R[0] + L[0]) / 2 + (O.dx || 0); y = (R[1] + L[1]) / 2 + (O.dy || 0); k = (R[3] + L[3]) / 2; z = Math.min(R[2], L[2]) + (O.devant ? 0.05 : 0); const plat = O.plat ? cl(hyp(R[0] - L[0], R[1] - L[1]) / (O.ecart || w), 0.25, 1) : 1, ww = w * k * plat, hh = w * k * im.height / im.width, sx = ww / im.width, sy = hh / im.height; items.push({ im, x: 0, y: 0, w: im.width, h: im.height, M: [sx, 0, 0, -sy, x - ww / 2, y + hh * (O.ancre === undefined ? 0.5 : O.ancre)], z, a: O.a === undefined ? 1 : O.a, o: O.l || 1 }); J2.objet = [x, y + hh * ((O.ancre === undefined ? 0.5 : O.ancre) - 0.5), z];
      const dz = R[2] - L[2]; for (const [b, d] of [['mainR', dz], ['mainL', -dz]]) if (J2[b]) J2[b].z = O.devant ? z - 0.002 : Math.abs(dz) > 0.09 && d < 0 ? z - 0.002 : z + 0.002;
    }
    // ---------------------------------------------------- vers la carte graphique
    let nV = 0, nI = 0;
    function poser(L) {
      nV = nI = 0; let k = 0; for (const it of L) {
        const r = A.R.get(it.im); if (!r || it.a < 0.01) continue; const N = it.bas ? 16 : it.M2 ? 9 : 1; if (nV + 2 * (N + 1) > MAXV) break; const z = k++ * 0.0032, M = it.M, Z = it.M2, base = nV;
        for (let i = 0; i <= N; i++) { const v = it.y + it.h * i / N, tv = (r[1] + r[3] * i / N) / A.H; let g = 0; if (Z) g = ss(it.piv - it.R, it.piv + it.R, v); for (let j = 0; j < 2; j++) { const u = it.x + it.w * j; let X = M[0] * u + M[2] * v + M[4], Y = M[1] * u + M[3] * v + M[5]; if (Z) { X = lerp(X, Z[0] * u + Z[2] * v + Z[4], g); Y = lerp(Y, Z[1] * u + Z[3] * v + Z[5], g); } if (it.bas) { const B = it.bas, w = ss(it.piv - it.R * 0.4, it.y + it.h, v), w2 = w * w; X = B.cx + (X - B.cx) * (1 + B.e * w) + B.dx * w2 + (B.o || 0) * w * Math.sin(B.t * 2.1 + v * 0.0052 + j * 1.9); } const o3 = nV * 3, o4 = nV * 4; pos[o3] = X; pos[o3 + 1] = Y; pos[o3 + 2] = z; uv[o4] = (r[0] + r[2] * j) / A.W; uv[o4 + 1] = tv; uv[o4 + 2] = it.a; uv[o4 + 3] = it.o + (it.sl ? 4 : 0); nV++; } }
        for (let i = 0; i < N; i++) { const a = base + 2 * i; idx[nI++] = a; idx[nI++] = a + 1; idx[nI++] = a + 3; idx[nI++] = a; idx[nI++] = a + 3; idx[nI++] = a + 2; }
      }
      geo.setDrawRange(0, nI); ap.needsUpdate = au.needsUpdate = ai.needsUpdate = true;
    }
    // ---------------------------------------------------- à chaque image
    p.maj = (dt, cam) => {
      U.uT.value += dt; m.maj(dt); if (p.eclat > 0) p.eclat = Math.max(0, p.eclat - dt * 7); U.uForce.value = Math.min(0.85, p.eclat); if (p.secoue > 0) p.secoue = Math.max(0, p.secoue - dt); calculerPose(dt); os(); p.dt = dt; if (cam) p.placer(cam);
    };
    p.placer = (cam) => {
      if (p.dt > 0) { const X = p.pos.x - (p.px0 === undefined ? p.pos.x : p.px0), Zz = p.pos.z - (p.pz0 === undefined ? p.pos.z : p.pz0), q0 = cam.matrixWorld.elements; p.px0 = p.pos.x; p.pz0 = p.pos.z; p.vLat = lerp(p.vLat || 0, cl((X * q0[0] + Zz * q0[2]) / p.dt, -9, 9), Math.min(1, p.dt * 10)); }
      const e = cam.matrixWorld.elements, yaw = Math.atan2(e[8], e[10]), pit = Math.asin(cl(e[9], -1, 1)); objet.visible = p.visible; ombre.visible = p.visible && U.uOpac.value > 0.4 && U.uEsprit.value < 0.5; if (!p.visible) return;
      theta = p.angleVue(cam); d0 = Math.max(0.8, hyp(cam.position.x - p.pos.x, cam.position.z - p.pos.z)); hCam = cam.position.y - p.pos.y; if (p.plat) { d0 = 40; theta = Math.round(theta / (PI / 2)) * PI / 2; }
      if (p.vueForcee) { p.vue = p.vueForcee[0]; p.regard = p.vueForcee[1]; } else { const v = choisir(theta, p.vue, LC), r = Math.abs(theta) > 0.14 && Math.abs(theta) < 3.0 ? (theta > 0 ? -1 : 1) : p.regard; if (v !== p.vue || (r !== p.regard && v !== 'face' && v !== 'dos')) { if (!p.sansPli) tPli = 0; p.vue = v; } p.regard = r; } m.vue = p.vue; p.sansPli = false;
      if (p.morceaux) majMorceaux(p.dt || 0); else { assembler(p.dt || 0); poser(items); } p.dt = 0;
      objet.position.copy(p.pos); if (p.secoue > 0) { objet.position.x += Math.sin(p.secoue * 90) * 0.03; objet.position.z += Math.cos(p.secoue * 77) * 0.03; } objet.rotation.set(-pit * 0.72 * p.incline + p.tangage, yaw, p.roulis, 'YXZ'); objet.scale.setScalar(p.echelle); ombre.position.copy(objet.position); ombre.scale.copy(objet.scale); ombre.rotation.set(p.tangage, p.yawOmbre || 0, p.roulis, 'YXZ');
    };
    /** Sur une coupe de caméra : la vue change sans pli */
    p.coupe = () => { tPli = 9; p.sansPli = true; };
    /** Point du squelette dans le monde : 'paR', 'paL' (paumes), 'pointe', 'talon', 'tete', 'cou', 'torse', 'chR'… */
    p.point = (nom, v) => { v = v || new T.Vector3(); const a = K[nom] || K.torse || [0, H * 0.6, 0], c = Math.cos(p.cap), s = Math.sin(p.cap); return v.set(p.pos.x + a[0] * c + a[2] * s, p.pos.y + a[1], p.pos.z - a[0] * s + a[2] * c); };
    p.os = K;
    // ---------------------------------------------------- l'armure se défait
    p.demonter = (o2) => {
      o2 = o2 || {}; p.morceaux = items.filter(k => k.a > 0.02).map((k) => { const M = k.M, cx = M[0] * (k.x + k.w / 2) + M[2] * (k.y + k.h / 2) + M[4], cy = M[1] * (k.x + k.w / 2) + M[3] * (k.y + k.h / 2) + M[5], L = hyp(M[0], M[1]) * k.w, Hh = hyp(M[2], M[3]) * k.h; return { it: { im: k.im, x: k.x, y: k.y, w: k.w, h: k.h, a: k.a, o: k.o }, M, x0: cx, y0: cy, x: cx, y: cy, vx: cx * (0.4 + Math.random() * 0.7) + (Math.random() - 0.5) * 0.4, vy: 0.15 + Math.random() * 0.5, r: 0, vr: (Math.random() - 0.5) * 3.2, t: -(o2.retard === undefined ? 0.5 : o2.retard) * (0.25 + 0.75 * Math.random()) - Math.max(0, 1 - cy / H) * (o2.duHaut || 0) + (o2.duHaut ? 0 : -Math.max(0, cy / H) * 0.35), rayon: Math.max(0.03, Math.min(L, Hh) * 0.30), n: 0, arme: k.arme }; });
    };
    p.remonter = () => { p.morceaux = null; };
    function majMorceaux(dt) {
      const L = []; for (const c of p.morceaux) { c.t += dt; if (c.t > 0) { c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; if (c.y < c.rayon) { c.y = c.rayon; if (c.vy < -0.5) { c.vy *= -0.26; c.n++; if (c.n === 1 && p.choc) p.choc(c); } else c.vy = 0; c.vx *= 0.55; c.vr *= 0.45; } }
        const s = Math.sin(c.r), co = Math.cos(c.r), M = c.M, k = c.it, mx = k.x + k.w / 2, my = k.y + k.h / 2, R = [co * M[0] - s * M[1], s * M[0] + co * M[1], co * M[2] - s * M[3], s * M[2] + co * M[3]]; k.M = [...R, c.x - R[0] * mx - R[2] * my, c.y - R[1] * mx - R[3] * my]; L.push(k); }
      poser(L);
    }
    p.dispose = () => { geo.dispose(); mat.dispose(); matO.dispose(); };
    return p;
  }
  window.SQUELETTE = { atlas, creer, NEUTRE, NOMS };
})();
