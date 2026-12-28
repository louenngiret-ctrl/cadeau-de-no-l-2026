/* =====================================================================
   NIVEAU 2.6 · le miroir de la Lune et le lance-pierre, en vue de côté
   Miroir (clic droit maintenu) : le vrai faisceau du 2.5, dirigé vers la souris ; il accroche doucement les sceaux de lune,
   et éblouit un ennemi qu'on tient dans la lumière. Lance-pierre (R maintenu, viser à la souris, lâcher) : comme au 2.2.
   A.cibles = [{ genre: 'lune' ou 'pierre', p: Vector3, r, si, lumiere(dt), pierre(x, y) }] : vidée à chaque changement de lieu.
   ===================================================================== */
'use strict';
N26.creerArmes = function () {
  const N = N26, { C, R, E, son, IMG, S, A, doux } = N, T = THREE, { W, H, cl, lerp } = J2D, h = A.h, hyp = Math.hypot, V3 = T.Vector3, AR = (N.AR = { a: 0, bout: new V3(), prise: null });
  A.cibles = []; const actives = (g) => A.cibles.filter(c => c.genre === g && (!c.si || c.si()));
  // ------------------------------------------------------------ où vise la souris : le point du plan de jeu sous le curseur
  const ray = new T.Raycaster(), m2 = new T.Vector2(), pl = new T.Plane(new V3(0, 0, 1), 0), viseP = new V3();
  AR.curseur = () => { const s = E.souris; if (!s || !s.vue) { viseP.set(h.pos.x + 5 * h.sens, h.pos.y + 1.45, h.pos.z); return viseP; } m2.set(s.x / W * 2 - 1, 1 - s.y / H * 2); ray.setFromCamera(m2, S.cam); pl.constant = -h.pos.z; if (!ray.ray.intersectPlane(pl, viseP)) viseP.set(h.pos.x + 5 * h.sens, h.pos.y + 1.4, h.pos.z); return viseP; };
  const ecart = (p) => { const e = S.ecran(p), s = E.souris; return s && s.vue ? hyp(e.x - s.x, e.y - s.y) : hyp(p.x - h.pos.x, p.y - h.pos.y - 1.4) * 60; };
  const tourner = (p) => { const d = p.x - h.pos.x; if (Math.abs(d) > 0.35) h.sens = Math.sign(d); };
  // ------------------------------------------------------------ le faisceau (même lumière qu'au 2.5)
  const fg = new T.PlaneGeometry(1, 1); fg.translate(0, 0.5, 0); const fm = new T.Mesh(fg, new T.ShaderMaterial({ uniforms: { uA: { value: 0 }, uT: S.G.uT, uL: { value: 10 } }, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float uA,uT,uL; void main(){ float d=abs(u.x*2.-1.); float c=smoothstep(.26,0.,d), g=pow(max(0.,1.-d),2.4); float n=.85+.15*sin(u.y*uL*3.-uT*22.)*sin(u.y*uL*1.3-uT*13.); vec3 k=vec3(1.,1.06,1.2)*c*.95+vec3(.30,.48,1.15)*g*.62; gl_FragColor=vec4(k*n*uA*smoothstep(0.,.04,u.y)*smoothstep(1.,.86,u.y),1.); }' })); fm.visible = false; fm.renderOrder = 10; fm.frustumCulled = false; S.scene.add(fm);
  const impact = S.creerHalo(0.85, [0.62, 0.78, 1.35]); impact.visible = false; const eclaire = S.vif({ x: 0, y: -50, z: 0, c: [0.55, 0.72, 1.3], k: 0 });
  const o = new V3(), u = new V3(), fx = new V3(), fz = new V3(), vue = new V3(), M4 = new T.Matrix4();
  function majFaisceau(dt) {
    const oui = h.etat === 'faisceau' && A.vue === 'cote'; AR.a = cl(AR.a + (oui && h.t > 0.22 ? dt / 0.28 : -dt * 5), 0, 1); fm.visible = impact.visible = AR.a > 0.01; if (!fm.visible) { eclaire.k = 0; AR.prise = null; return; }
    A.milieu(o); o.z -= 0.12; const c = AR.curseur(); let b = null, m = 150; for (const q of actives('lune')) { const e = ecart(q.p); if (e < m && hyp(q.p.x - h.pos.x, q.p.y - h.pos.y - 1.3) < 9) { m = e; b = q; } }
    if (oui) tourner(b ? b.p : c); AR.prise = b; const but = b ? b.p : c; u.copy(but).sub(o); let L = b ? u.length() : Math.max(u.length(), 0.6); u.normalize(); if (!b) { L = 11; if (u.y < -0.02) L = Math.min(L, (h.pos.y + 0.04 - o.y) / u.y); }
    AR.bout.lerp(viseP.copy(o).addScaledVector(u, L), AR.neuf ? 1 : cl(dt * 22, 0, 1)); AR.neuf = false; u.copy(AR.bout).sub(o); L = u.length(); u.normalize(); vue.copy(S.cam.position).sub(o).normalize(); fx.crossVectors(u, vue).normalize(); fz.crossVectors(fx, u); fm.position.copy(o); fm.quaternion.setFromRotationMatrix(M4.makeBasis(fx, u, fz)); fm.scale.set(0.34 + 0.03 * Math.sin(N.temps * 30), L * AR.a, 1); fm.material.uniforms.uA.value = AR.a; fm.material.uniforms.uL.value = L;
    impact.position.copy(o).addScaledVector(u, L * AR.a); impact.position.z -= 0.1; impact.quaternion.copy(S.cam.quaternion); impact.material.uniforms.uK.value = AR.a * (b ? 1.1 : 0.55) * (0.92 + 0.12 * Math.sin(N.temps * 26)); eclaire.x = impact.position.x; eclaire.y = impact.position.y; eclaire.z = impact.position.z - 0.5; eclaire.k = 1.5 * AR.a;
    if (Math.random() < 0.5 && AR.a > 0.9) S.emettre('lueur', impact.position.x, impact.position.y, impact.position.z, { n: 1, v: 1.1, vie: 0.5, r: 0.05, c: [0.7, 0.85, 1.4], frein: 2 });
    if (AR.a > 0.95 && b && b.lumiere) b.lumiere(dt);
    if (AR.a > 0.95 && N.CO) for (const e of N.CO.attaquants()) { const dx = e.pos.x - o.x, dy = e.pos.y + 1.25 - o.y, al = dx * u.x + dy * u.y, pr = Math.abs(dx * u.y - dy * u.x); if (al > 0 && al < Math.min(9, L + 0.6) && pr < 0.75 && !(e.ebCd > N.temps)) { e.ebloui = (e.ebloui || 0) + dt; e.p.eclat = Math.max(e.p.eclat || 0, 0.25 * e.ebloui); if (e.ebloui > 0.8) { e.ebloui = 0; e.ebCd = N.temps + 7; N.CO.eblouir(e); S.emettre('lueur', e.pos.x, e.pos.y + 1.7, e.pos.z - 0.2, { n: 16, v: 2.4, vie: 0.6, r: 0.08, c: [0.8, 0.95, 1.5], frein: 2 }); } } else if (e.ebloui) e.ebloui = Math.max(0, e.ebloui - dt); }
  }
  // ------------------------------------------------------------ le lance-pierre
  const gP = new T.IcosahedronGeometry(0.045, 1), mP = S.simple({ c: [0.62, 0.58, 0.52], l: [0.55, 0.5, 0.45] }), PI2 = [], G = 6; for (let i = 0; i < 4; i++) { const m = new T.Mesh(gP, mP); m.visible = false; S.scene.add(m); PI2.push({ m, v: new V3(), t: 9 }); } const V = 15;
  /** Vitesse qui mène de a à b avec une petite cloche */
  const lancer = (a, b, k) => { const d = b.clone().sub(a); d.z = 0; const t = Math.max(0.05, d.length() / (V * k)), v = d.multiplyScalar(1 / t); v.y += 0.5 * G * t; v.z = 0; return v; };
  const depart = () => { const p = h.p.point('paL', new V3()); p.z = h.pos.z - 0.05; return p; };
  /** Le point du plan de jeu qu'on voit devant p */
  const devant = (p) => { const c = S.cam.position, k = (h.pos.z - c.z) / (p.z - c.z || 1); return new V3(c.x + (p.x - c.x) * k, c.y + (p.y - c.y) * k, h.pos.z); };
  const but = () => { let b = null, m = 90; for (const q of actives('pierre')) { const e = ecart(q.p); if (e < m) { m = e; b = q; } } AR.cible = b; return b ? devant(b.p) : AR.curseur().clone(); };
  AR.tirer = () => { const a = depart(), k = lerp(0.6, 1, h.charge), q = PI2.find(x => !x.m.visible) || PI2[0]; q.m.visible = true; q.m.position.copy(a); q.v.copy(lancer(a, but(), k)); q.t = 0; q.k = h.charge; N.bruit('corde 1', 0.5, 1.9); N.bruit('souffle court', 0.4, 1.5); h.frCd = 0.35; };
  function majPierres(dt) {
    for (const q of PI2) { if (!q.m.visible) continue; q.t += dt; q.v.y -= G * dt; const p = q.m.position, x0 = p.x, y0 = p.y; p.addScaledVector(q.v, dt); q.m.rotation.x += dt * 14; if (Math.random() < dt * 30) S.emettre('fumee', p.x, p.y, p.z, { n: 1, v: 0.05, vie: 0.3, r: 0.05, c: [0.5, 0.48, 0.44], a: 0.25 }); const fin = (s) => { q.m.visible = false; N.bruit(s || 'pierre', 0.6, 1.3); S.emettre('trait', p.x, p.y, p.z - 0.1, { n: 8, v: 3, vie: 0.25, r: 0.04, c: [1.2, 0.95, 0.6], all: 5 }); };
      let pris = false; for (const c of actives('pierre')) { const w = devant(c.p), d = Math.min(hyp(p.x - w.x, p.y - w.y), hyp((p.x + x0) / 2 - w.x, (p.y + y0) / 2 - w.y)); if (d < c.r) { fin('fonte 2'); c.pierre(p.x, p.y); pris = true; break; } } if (pris) continue;
      if (N.CO) for (const e of N.CO.attaquants()) if (Math.abs(p.x - e.pos.x) < 0.42 && p.y > e.pos.y + 0.1 && p.y < e.pos.y + 1.95) { fin(); N.CO.toucher(e, 0.5, Math.sign(q.v.x) || 1, 'caillou'); pris = true; break; } if (pris) continue;
      if (p.y < A.sol(p.x) + 0.04) { fin(); continue; } if (q.t > 2.2) q.m.visible = false; }
  }
  // ------------------------------------------------------------ appelé par cote.js
  AR.etats = (dt, jeu, auSol) => {   // rend true si une arme vient d'être prise en main
    if (h.frCd > 0) h.frCd -= dt; if (h.etat === 'libre' && jeu && auSol) { if (E.tenu('tirer')) { h.etat = 'faisceau'; h.t = 0; AR.neuf = true; A.clip(h, 'faisceau', {}, 0.12); N.bruit('magie', 0.5, 1.1); return true; } if (E.tenu('fronde') && !(h.frCd > 0)) { h.etat = 'vise'; h.t = 0; h.charge = 0; h.lache = -1; A.clip(h, 'tir', { charge: 0, lache: -1 }, 0.08); son.jouer('elastique'); return true; } }
    if (h.etat === 'faisceau' && (!E.tenu('tirer') || !jeu)) h.etat = 'libre';
    if (h.etat === 'vise') { tourner(but()); if (!jeu) h.etat = 'libre'; else if (h.lache < 0) { h.charge = Math.min(1, h.t / 0.45); h.p.regler({ charge: h.charge }); if (!E.tenu('fronde')) { h.lache = 0; h.p.regler({ lache: 0 }); AR.tirer(); } } else { h.lache += dt; h.p.regler({ lache: h.lache }); if (h.lache > 0.2) h.etat = 'libre'; } }
  };
  AR.maj = (dt) => { majFaisceau(dt); majPierres(dt); };
  /** La courbe du tir en pointillés, et la touche à tenir près d'une cible */
  AR.dessiner = (ctx) => {
    if (A.vue !== 'cote') return; if (h.etat === 'vise' && h.lache < 0) { const a = depart(), v = lancer(a, but(), lerp(0.6, 1, h.charge)), p = new V3(); ctx.save(); ctx.fillStyle = AR.cible ? '#ffd27a' : '#f3e7c4'; for (let i = 1; i < 22; i++) { const t = i * 0.045; p.set(a.x + v.x * t, a.y + v.y * t - 0.5 * G * t * t, a.z); if (p.y < A.sol(p.x)) break; const e = S.ecran(p); ctx.globalAlpha = 0.85 * (1 - i / 24); ctx.beginPath(); ctx.arc(e.x, e.y, 5 - i * 0.13, 0, 7); ctx.fill(); } ctx.restore(); }
    if ((h.etat === 'vise' || h.etat === 'faisceau') && E.souris && E.souris.vue) { const s = E.souris; ctx.save(); ctx.strokeStyle = '#f3e7c4'; ctx.lineWidth = 3; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(s.x, s.y, 15, 0, 7); ctx.stroke(); ctx.restore(); }
    if (!A.peutJouer()) return; for (const q of A.cibles) { if (q.si && !q.si()) continue; const d = Math.abs(q.p.x - h.pos.x); q.ap = cl((q.ap || 0) + (d < 4.2 && h.etat !== 'faisceau' && h.etat !== 'vise' ? 0.05 : -0.08), 0, 1); if (q.ap <= 0) continue; const e = S.ecran(q.p); ctx.save(); ctx.globalAlpha = q.ap; UI.touche(ctx, q.genre === 'lune' ? 'Clic droit' : 'R', e.x, e.y + (q.dy || 0) + 5 * Math.sin(N.temps * 3), 50); ctx.restore(); }
  };
};
