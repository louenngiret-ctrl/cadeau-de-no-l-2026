/* =====================================================================
   NIVEAU 2.6 · le carnet de Cassie en vrai livre, et sa chute
   Deux plats aux coins ronds, un dos bombé à nerfs, un bloc doré sur tranche et la languette du cœur,
   habillés avec les scans de Louenn. La chute est calculée comme un vrai solide poussé au bord d'un meuble.
   ===================================================================== */
'use strict';
N26.creerLivre = function () {
  const N = N26, { S } = N, T = THREE, G = S.G, K6 = MONDE26.KIT, W = 0.170, Hh = 0.240, EPA = 0.032, PLAT = 0.0030, groupe = new T.Group();
  const amb = { value: Array.from({ length: 6 }, () => new T.Vector3(0.1, 0.1, 0.1)) }, tx = (n) => S.tex(K6 + n + '.webp', { droit: true, serre: 1 });
  const mat = (t, o) => { o = o || {}; return new T.ShaderMaterial({ uniforms: Object.assign({ t: { value: t }, uS: o.amb || amb, uC: { value: new T.Vector3(...(o.c || [1, 1, 1])) }, uO: { value: o.or || 0 } }, G), vertexShader: 'varying vec2 u; varying vec3 vP, vN; void main(){ u=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: S.COMMUN + `uniform sampler2D t; uniform vec3 uS[6], uC; uniform float uO; varying vec2 u; varying vec3 vP, vN;
    vec3 autour(vec3 n){ vec3 q=n*n; return q.x*(n.x>0.?uS[0]:uS[1])+q.y*(n.y>0.?uS[2]:uS[3])+q.z*(n.z>0.?uS[4]:uS[5]); }
    void main(){ vec3 n=normalize(gl_FrontFacing?vN:-vN), v=normalize(cameraPosition-vP), c=texture2D(t,u).rgb*uC, r=reflect(-v,n); float or=max(uO,smoothstep(.10,.34,c.g-c.b)*(1.-uO)), f=pow(1.-max(dot(n,v),0.),4.);
      vec3 l=autour(n)+vifs(vP,n)*.45, s=autour(r)+vifs(vP+r*.05,r)*.5; vec3 k=c*l*(1.-.45*or)+s*(c*or*1.25+vec3(.035+.16*f)); gl_FragColor=vec4(brume(k,vP),1.); }` }); };
  const M = { devant: mat(tx('livre devant')), derriere: mat(tx('livre derriere')), dos: mat(tx('livre dos')), tranche: mat(tx('livre tranche'), { or: 0.75 }), tete: mat(tx('livre tete'), { or: 0.75 }), chant: mat(S.blanc, { c: [0.13, 0.012, 0.028] }) };
  // un plat : rectangle aux coins ronds, extrudé, chant légèrement adouci
  function plat(m, z, envers) {
    const r = 0.0050, a = W / 2, b = Hh / 2, f = new T.Shape(); f.moveTo(-a + r, -b); f.lineTo(a - r, -b); f.quadraticCurveTo(a, -b, a, -b + r); f.lineTo(a, b - r); f.quadraticCurveTo(a, b, a - r, b); f.lineTo(-a + r, b); f.quadraticCurveTo(-a, b, -a, b - r); f.lineTo(-a, -b + r); f.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new T.ExtrudeGeometry(f, { depth: PLAT, bevelEnabled: true, bevelThickness: 0.0007, bevelSize: 0.0007, bevelOffset: -0.0007, bevelSegments: 2, curveSegments: 5 }), p = g.attributes.position, q = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / W + 0.5; q.setXY(i, envers ? 1 - x : x, p.getY(i) / Hh + 0.5); } const o = new T.Mesh(g, [m, M.chant]); o.position.z = z; groupe.add(o); return o;
  }
  plat(M.devant, -PLAT - 0.0007); plat(M.derriere, -EPA + 0.0007, true);
  // le bloc de pages, en retrait de quelques millimètres
  { const e = EPA - 2 * PLAT - 0.0016, w = W - 0.0050, hh = Hh - 0.0080, b = new T.Mesh(new T.BoxGeometry(w, hh, e), [M.tranche, M.chant, M.tete, M.tete, M.chant, M.chant]); b.position.set(-0.0015, 0, -EPA / 2); groupe.add(b); }
  // le dos, bombé, avec ses quatre nerfs en relief
  { const nu = 10, nv = 90, g = new T.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, NERFS = [0.105, 0.232, 0.750, 0.880]; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), bo = Math.sin(Math.PI * u); let re = 0; for (const n of NERFS) re += Math.exp(-Math.pow((v - n) / 0.012, 2)); p.setXYZ(i, -W / 2 + 0.0008 - 0.0062 * Math.pow(bo, 0.7) - 0.0016 * re * Math.min(1, bo * 3), (0.5 - v) * Hh, -EPA + EPA * u); } g.computeVertexNormals(); groupe.add(new T.Mesh(g, M.dos)); M.dos.side = T.DoubleSide; }
  // la languette qui passe devant la tranche, jusqu'au cœur
  { const b = new T.Mesh(new T.BoxGeometry(0.0022, 0.0215, EPA + 0.0008), M.chant); b.position.set(W / 2 + 0.0004, -0.0365, -EPA / 2); groupe.add(b); }
  // son ombre de contact, qui s'efface quand il décolle et s'arrête au bord du meuble
  const uO = { uA: { value: 0 }, uR: { value: new T.Vector2(W / 2, Hh / 2) }, uB: { value: new T.Vector4(0, 0, 0, 1e4) }, uF: { value: 0.02 } }, om = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uO, vertexShader: 'varying vec2 u; varying vec3 vP; void main(){ u=position.xy; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'uniform float uA,uF; uniform vec2 uR; uniform vec4 uB; varying vec2 u; varying vec3 vP; void main(){ vec2 d=abs(u)-uR+uF; float e=length(max(d,0.))+min(max(d.x,d.y),0.); float a=1.-smoothstep(-uF*.6,uF*1.9,e); a*=step(dot(vP,uB.xyz),uB.w); gl_FragColor=vec4(0.,0.,0.,a*uA); }' })); om.renderOrder = 2; om.visible = false; S.scene.add(om);
  const vp = new T.Vector3(); let der = -1;
  groupe.children[0].onBeforeRender = () => { if (der === S.temps) return; der = S.temps; groupe.getWorldPosition(vp); const s = S.sonde(vp.x, vp.y + 0.06, vp.z); if (s) for (let i = 0; i < 6; i++) amb.value[i].set(s[i * 3], s[i * 3 + 1], s[i * 3 + 2]).multiplyScalar(L.clarte); };
  const L = { groupe, ombre: om, uO, amb, mat, clarte: 1.0, W, H: Hh, EP: EPA };
  /** Le même carnet, ouvert à plat : deux blocs de pages bombés, tranche dorée, couverture qui dépasse */
  L.ouvert = (nf, pages) => {   // nf : feuilles qui peuvent tourner ; pages : { d, g, f } textures écrites (page de droite, de gauche, feuilles)
    const g = new T.Group(), A2 = { value: Array.from({ length: 6 }, () => new T.Vector3(0.1, 0.1, 0.1)) }, o = { amb: A2, c: [0.50, 0.455, 0.375] }, m = { g: mat(pages ? pages.g : tx('page gauche'), o), d: mat(pages ? pages.d : tx('page droite'), o), or: mat(tx('livre tete'), { amb: A2, or: 0.75 }), cuir: mat(S.blanc, { amb: A2, c: [0.085, 0.006, 0.014] }) }, z = (u) => 0.0048 + 0.0118 * (1 - Math.exp(-u * 13)) - 0.0022 * u * u, w = 0.168, h2 = 0.120, n = 26; m.or.side = T.DoubleSide;
    for (const s of [-1, 1]) {
      const p = new T.PlaneGeometry(1, 1, n, 1), P = p.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, k = s > 0 ? u : 1 - u; P.setXYZ(i, s * k * w, P.getY(i) * 2 * h2, z(k)); } p.computeVertexNormals(); g.add(new T.Mesh(p, s > 0 ? m.d : m.g));
      const V = [], U = [], I = [], bande = (pts) => { const b = V.length / 3; pts.forEach(([x, y, zz, u], i) => { V.push(x, y, zz, x, y, 0.003); U.push(u, 0.95, u, 0.05); if (i) { const q = b + 2 * i; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } }); }, L2 = []; for (let i = 0; i <= n; i++) L2.push(i / n); bande(L2.map(u => [s * u * w, -h2, z(u), u])); bande(L2.map(u => [s * u * w, h2, z(u), u])); bande([[s * w, -h2, z(1), 0], [s * w, h2, z(1), 1]]);
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array(V), 3)); q.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); q.setIndex(I); q.computeVertexNormals(); g.add(new T.Mesh(q, m.or));
      const c = new T.Mesh(new T.BoxGeometry(0.173, 0.249, 0.003), m.cuir); c.position.set(s * 0.0880, 0, 0.0015); g.add(c);
    }
    const d = new T.Mesh(new T.BoxGeometry(0.012, 0.249, 0.0034), m.cuir); d.position.z = 0.0017; g.add(d); let der2 = -1; g.children[0].onBeforeRender = () => { if (der2 === S.temps) return; der2 = S.temps; g.getWorldPosition(vp); const s = S.sonde(vp.x, vp.y + 0.08, vp.z); if (s) for (let i = 0; i < 6; i++) A2.value[i].set(s[i * 3], s[i * 3 + 1], s[i * 3 + 2]).multiplyScalar(g.clarte || 1); };
    // les feuilles : souples, le bout traîne derrière la main, elles retombent sur l'autre bloc
    g.m = m; g.feuilles = []; const nu = 22; for (let k = 0; k < (nf || 0); k++) {
      const pos = new T.BufferAttribute(new Float32Array((nu + 1) * 2 * 3), 3), uvA = new Float32Array((nu + 1) * 4), uvB = new Float32Array((nu + 1) * 4), I = []; for (let i = 0; i <= nu; i++) { const u = i / nu; uvA.set([u, 0, u, 1], i * 4); uvB.set([1 - u, 0, 1 - u, 1], i * 4); if (i) { const b = 2 * i; I.push(b - 2, b, b - 1, b, b + 1, b - 1); } }
      const F = new T.Group(), geo = (uv) => { const q = new T.BufferGeometry(); q.setAttribute('position', pos); q.setAttribute('uv', new T.BufferAttribute(uv, 2)); q.setIndex(I); return q; }, a = geo(uvA), b = geo(uvB), ma = mat(pages.f[(2 * k) % pages.f.length], o), mb = mat(pages.f[(2 * k + 1) % pages.f.length], o); ma.side = T.FrontSide; mb.side = T.BackSide; const A = new T.Mesh(a, ma), B = new T.Mesh(b, mb); A.frustumCulled = B.frustumCulled = false; F.add(A); F.add(B); F.visible = false; g.add(F);
      F.ma = ma; F.mb = mb; F.bout = [0, 0, 0]; F.regler = (f, r) => {   // f : 0 posée à droite, 1 posée à gauche ; r : un peu de désordre propre à la feuille
        F.visible = f > 0.001 && f < 0.999; const lon = w - 0.004, C = Math.sin(Math.PI * f), base = Math.PI * f, P = pos.array; let X = 0, Z = 0.0052 + 0.011 * (1 - C) * 0.9; for (let i = 0; i <= nu; i++) { const u = i / nu, an = base - C * (0.62 + 0.22 * r) * (1.9 * u - 0.55) + 0.10 * C * Math.sin(u * 7 + f * 9 + r * 5); if (i) { X += Math.cos(an) * lon / nu; Z += Math.sin(an) * lon / nu; } const zz = Math.max(Z, z(Math.min(1, Math.abs(X) / w)) + 0.0006); P[i * 6] = X; P[i * 6 + 1] = -h2 + 0.002 + 0.004 * C * u * r; P[i * 6 + 2] = zz; P[i * 6 + 3] = X; P[i * 6 + 4] = h2 - 0.002 + 0.006 * C * u; P[i * 6 + 5] = zz + 0.010 * C * u * r; }
        pos.needsUpdate = true; a.computeVertexNormals(); b.setAttribute('normal', a.attributes.normal); F.bout = [X, 0, Z]; }; g.feuilles.push(F);
    } return g;
  };
  /** Une page du carnet, écrite à la main : le papier de Louenn, le vrai texte de la page, ou une écriture trop lointaine pour être lue */
  L.page = (o) => {
    const c = document.createElement('canvas'), im = N.IMG['page lignee']; c.width = 458; c.height = 650; const g = c.getContext('2d'); if (im) g.drawImage(im, 0, 0, 458, 650); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 6; g.fillStyle = g.strokeStyle = 'rgba(44,26,30,0.86)'; const Y0 = 166, PA = 25.05, X = 64, LA = 352; let y = Y0;
    if (o.texte) { g.font = '17.5px Kalam, cursive'; for (const p of o.texte.slice(/journal/i.test(o.texte[0]) ? 1 : 0)) { let l = ''; for (const mot of p.replace(/\*/g, '').split(/\s+/)) { if (g.measureText(l + ' ' + mot).width > LA) { g.fillText(l, X, y); y += PA; l = mot; if (y > 600) break; } else l = l ? l + ' ' + mot : mot; } if (y > 600) break; g.fillText(l, X, y); y += PA; } }
    else { let q = (o.graine || 1) * 9301 + 7; const al = () => (q = (q * 9301 + 49297) % 233280) / 233280; g.lineWidth = 1.25; g.lineCap = 'round'; for (; y <= 600; y += PA) { let x = X + (al() < 0.12 ? 26 : 0); const fin = X + LA * (al() < 0.2 ? 0.35 + 0.5 * al() : 0.9 + 0.1 * al()); while (x < fin) { const n = 2 + Math.floor(al() * 7); g.beginPath(); g.moveTo(x, y - 2); for (let i = 0; i < n; i++) { const h = al() < 0.22 ? 13 : al() < 0.16 ? -6 : 6.5, d = 5 + 3 * al(); g.bezierCurveTo(x + d * 0.2, y - h, x + d * 0.7, y - h, x + d * 0.62, y - 2); g.quadraticCurveTo(x + d * 0.8, y, x + d, y - 3); x += d; } g.stroke(); x += 6 + 3 * al(); } } if (o.graine % 3 === 0) { const gr = N.IMG['gribouillis ' + (1 + (o.graine % 7))]; if (gr) { g.globalAlpha = 0.8; g.drawImage(gr, 330, 470, 104, 104 * gr.height / gr.width); g.globalAlpha = 1; } } }
    if (o.n) { g.clearRect(0, 0, 0, 0); g.font = '700 19px Kalam, cursive'; g.textAlign = 'center'; g.fillStyle = 'rgba(96,20,34,0.9)'; g.fillText(String(o.n), 418, 34); } t.needsUpdate = true; return t;
  };
  /** Pose l'ombre sous le livre : point au sol, cap, hauteur au-dessus de l'appui, bord éventuel (normale, distance) */
  L.poserOmbre = (x, y, z, cap, haut, bord) => { om.visible = true; om.position.set(x, y + 0.0025, z); om.rotation.set(-Math.PI / 2, 0, cap); const k = Math.max(0, 1 - haut / 0.45); uO.uA.value = 0.62 * k * k; uO.uF.value = 0.010 + 0.11 * haut; if (bord) uO.uB.value.set(...bord); else uO.uB.value.set(0, 0, 0, 1e4); };
  /** Chute d'un livre poussé au bord : solide rigide dans le plan (le long du meuble, hauteur). Rend des images [t, x, y du centre, angle] */
  L.chute = (o) => {
    const a = o.a, b = o.b, m = 0.55, I = m / 3 * (a * a + b * b) * 1.05, dt = 1 / 6000, K = 26000, Z = 2 * Math.sqrt(K * m), F = [], X = o.edge, H = o.haut; let x = o.x0, y = H + b, t = 0, vx = 0, vy = 0, w = 0, th = 0, n = 0, sol = -1, repos = 0, fx, fy, c; const chocs = [];
    const contact = (px, py, nx, ny, d, z, mu) => { const rx = px - x, ry = py - y, ux = vx + w * ry, uy = vy - w * rx, un = ux * nx + uy * ny, ut = ux * ny - uy * nx, P = Math.max(0, K * d - z * Z * un), Q = -mu * P * Math.tanh(ut / 0.012), Fx = P * nx + Q * ny, Fy = P * ny - Q * nx; fx += Fx; fy += Fy; c += ry * Fx - rx * Fy; return un; };
    while (t < 3) {
      fx = 0; fy = -m * 9.81; c = 0; const C = Math.cos(th), Si = Math.sin(th); let auSol = false;
      for (const [ox, oy] of [[-a, -b], [a, -b], [-a, b], [a, b]]) { const px = x + C * ox + Si * oy, py = y - Si * ox + C * oy; if (px < X && py < H && py > H - 0.03) contact(px, py, 0, 1, H - py, 0.5, o.mu); if (py < 0) { const v = contact(px, py, 0, 1, -py, o.z, o.muS); auSol = true; if (v < -0.35 && (!chocs.length || t - chocs[chocs.length - 1][0] > 0.06)) chocs.push([t, -v]); if (sol < 0) sol = t; } }
      { const dx = X - x, dy = H - y, lx = C * dx - Si * dy, ly = Si * dx + C * dy; if (Math.abs(lx) < a && ly > -b && ly < 0) contact(X, H, Si, C, ly + b, 0.5, o.mu); }
      { const u = Math.max(0, Math.min(1, t / o.duree)), p = o.x0 - a - 0.001 + o.pousse * u * u * (3 - 2 * u), g = x - C * a - Math.abs(Si) * b; if (t < o.duree && g < p && th < 1) contact(x - C * a, y + Si * a, 1, 0, Math.min(p - g, 0.01), 0.9, 0.05); }
      vx += fx / m * dt; vy += fy / m * dt; w = (w + c / I * dt) * (1 - 0.15 * dt); x += vx * dt; y += vy * dt; th += w * dt; t += dt; if (++n % 50 === 0) F.push([t, x, y, th]); if (auSol && Math.abs(vx) + Math.abs(vy) + Math.abs(w) < 0.02) { if (++repos > 300) break; } else repos = 0;
    }
    return { F, sol, chocs, fin: F[F.length - 1], a: (t) => { const i = Math.min(F.length - 1.001, Math.max(0, t * 120 - 1)), k = Math.floor(i), f = i - k, A = F[k], B = F[k + 1]; return A.map((v, j) => v + (B[j] - v) * f); } };
  };
  return L;
};
