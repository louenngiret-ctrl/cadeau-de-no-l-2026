/* =====================================================================
   NIVEAU 2.5 · deuxième épreuve : la partie d'échecs géante, à deux joueuses
   Règles dans echecs.js (aucun ordinateur ne joue). Tout se fait à la souris,
   sur la vue d'en haut : cliquer une pièce, puis sa case d'arrivée.
     yield* N.EC.installer() ; const r = yield* N.EC.partie() ; // r = { gagnant: 0, 1 ou null, raison }
   ===================================================================== */
'use strict';
N25.creerEchiquier = function () {
  const N = N25, { C, R, E, son, IMG, doux, sortie, S, cam: K } = N, T = THREE, { W, H, cl, lerp } = J2D, MS = C.messages, X = ECHECS;
  const EC = (N.EC = { actif: false, visible: false, P: null, choisie: -1, legaux: [], survol: -1, attente: null, promo: null, dernier: null, alpha: 0 });
  const PAS = 3.5, xz = (i) => [-14 + PAS * (i % 8 + 0.5), -14 + PAS * ((i >> 3) + 0.5)], GEO = {}, MAT = {}, HAUT = {};
  for (const t of ['roi', 'dame', 'tour', 'fou', 'cavalier', 'pion']) { const q = MODELES25.tete[t], g = S.geo(t).clone(); g.translate(-(q.mn[0] + q.mx[0]) / 2, -q.mn[1], -(q.mn[2] + q.mx[2]) / 2); GEO[t] = g; HAUT[t] = (q.mx[1] - q.mn[1]) * 27; for (const c of [0, 1]) MAT[t + c] = S.paire(t + (c ? ' noir' : ' blanc'), { lisse: 0.8, couleur: c ? [0.75, 0.8, 0.8] : [2.75, 2.65, 2.5] }); }
  // ------------------------------------------------------------ les pièces
  let pieces = [];
  function creer(p, i) { const m = new T.Mesh(GEO[p.t], MAT[p.t + p.c]), [x, z] = xz(i); m.scale.set(40, 27, 40); m.position.set(x, -6, z); m.rotation.y = p.c ? Math.PI : 0; m.visible = false; S.scene.add(m); const o = S.porteOmbre(m); const q = { id: p.id, t: p.t, c: p.c, i, m, o, y: 0, mv: null, pris: false, e: 1 }; pieces.push(q); return q; }
  function vider() { for (const q of pieces) { S.scene.remove(q.m); S.scO.remove(q.o); S.liens = S.liens.filter(l => l[0] !== q.m); } pieces = []; }
  const par = (id) => pieces.find(q => q.id === id);
  // ------------------------------------------------------------ marques au sol
  const gM = new T.PlaneGeometry(PAS, PAS); gM.rotateX(-Math.PI / 2); const marques = []; for (let i = 0; i < 40; i++) { const m = new T.Mesh(gM, new T.ShaderMaterial({ uniforms: { uC: { value: new T.Vector3(1, 1, 1) }, uY: { value: 0 }, uA: { value: 0 }, uT: S.G.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform vec3 uC; uniform float uY,uA,uT; void main(){ vec2 q=abs(u); float b=max(q.x,q.y), d=length(u), a; if(uY<.5) a=smoothstep(.80,.93,b)*smoothstep(1.,.97,b)+.20; else if(uY<1.5) a=smoothstep(.36,.28,d)*.9+smoothstep(.62,.2,d)*.18; else if(uY<2.5) a=smoothstep(.98,.92,d)*smoothstep(.74,.80,d)+.10; else a=.24+.16*sin(uT*7.); gl_FragColor=vec4(uC*a*uA,1.); }' })); m.visible = false; m.renderOrder = 2; m.position.y = 0.03; S.scene.add(m); marques.push(m); }
  function marquer() {
    let k = 0; const met = (i, y, c, a) => { if (k >= marques.length) return; const m = marques[k++], [x, z] = xz(i); m.visible = true; m.position.x = x; m.position.z = z; m.position.y = 0.03 + k * 0.001; const U = m.material.uniforms; U.uY.value = y; U.uC.value.set(...c); U.uA.value = a; };
    if (EC.visible && EC.P) { const D = EC.dernier; if (D) for (const i of [D.de, D.vers]) met(i, 0, [0.9, 0.7, 0.3], 0.32); if (EC.P.etat === 'echec' || EC.P.etat === 'mat') met(EC.P.roi(EC.P.trait), 3, [1.5, 0.22, 0.16], 1); if (EC.actif) { if (EC.choisie >= 0) { met(EC.choisie, 0, [1.3, 1.0, 0.42], 0.95); for (const c of EC.legaux) met(c.vers, c.prise !== undefined ? 2 : 1, c.prise !== undefined ? [1.5, 0.42, 0.3] : [0.5, 0.78, 1.5], EC.survol === c.vers ? 1.5 : 0.85); } const s = EC.survol, p = s >= 0 && EC.P.cases[s]; if (p && p.c === EC.P.trait && s !== EC.choisie) met(s, 0, [0.6, 0.85, 1.4], 0.6); } }
    for (; k < marques.length; k++) marques[k].visible = false;
  }
  // ------------------------------------------------------------ souris → case
  const ray = new T.Raycaster(), nd = new T.Vector2();
  function sous(sx, sy) {   // la case sous la souris, et la pièce dont la silhouette est touchée
    nd.set(sx / W * 2 - 1, -(sy / H * 2 - 1)); ray.setFromCamera(nd, S.cam); const o = ray.ray.origin, d = ray.ray.direction, t = -o.y / d.y, x = o.x + d.x * t, z = o.z + d.z * t, c = Math.floor((x + 14) / PAS), r = Math.floor((z + 14) / PAS), sol = c >= 0 && c < 8 && r >= 0 && r < 8 ? r * 8 + c : -1; let m = -1, best = 1e9;
    for (const q of pieces) { if (q.pris) continue; const px = q.m.position.x, pz = q.m.position.z, hh = HAUT[q.t], k = 1 / (d.x * d.x + d.z * d.z), tt = ((px - o.x) * d.x + (pz - o.z) * d.z) * k, y = o.y + d.y * tt, dx = o.x + d.x * tt - px, dz = o.z + d.z * tt - pz; const yy = cl(y, 0, hh), ec = Math.hypot(dx, dz, y - yy); if (ec < 0.85 * (1 - 0.45 * yy / hh) && tt < best) { best = tt; m = q.i; } }
    return { sol, piece: m };
  }
  const caseVisee = (s) => { if (EC.choisie >= 0) { if (EC.legaux.some(c => c.vers === s.sol)) return s.sol; if (EC.legaux.some(c => c.vers === s.piece)) return s.piece; } return s.piece >= 0 ? s.piece : s.sol; };
  // ------------------------------------------------------------ jouer un coup
  EC.cliquer = (i) => {
    if (!EC.actif || EC.occupe || EC.promo || i < 0) return false; const P = EC.P, k = EC.choisie >= 0 && EC.legaux.find(c => c.vers === i); if (k) { if (k.promotion) { EC.promo = k; N.lancer(promouvoir(k), 'promotion'); } else jouer(k); return true; }
    const p = P.cases[i]; if (p && p.c === P.trait && i !== EC.choisie) { EC.choisie = i; EC.legaux = P.coups(i); son.jouer('clic'); if (!EC.legaux.length) son.jouer('toc', 0.4); return true; } EC.choisie = -1; EC.legaux = []; return false;
  };
  function* promouvoir(k) { const r = yield* N.demander([['Une dame', 'dame'], ['Une tour', 'tour'], ['Un fou', 'fou'], ['Un cavalier', 'cavalier']]); EC.promo = null; jouer(k, r); }
  // plan de coupe sur une prise : la caméra plonge au ras du marbre, la pièce s'abat, puis on revient au-dessus du plateau
  const VUE = { p: [0, 31, 22.6], c: [0, 0, 0.3], f: 45 }; let plongee = 0;
  function plonger(x, z, x0, z0) { const a = Math.atan2(x - x0, z - z0), s = x > 0 ? -1 : 1; plongee = 1; N.bandesC = 1; K.aller([cl(x + s * 5.2, -13.5, 13.5), 1.9, cl(z + 6.6, -8, 14.6)], [x, 2.0, z], 46, 0.55, { dp: [-s * 0.35, 0.05, -0.25] }); }
  function remonter() { if (!plongee) return; N.lancer((function* () { yield 0.95; N.bandesC = 0; if (EC.actif && EC.P.etat !== 'mat') { K.aller(VUE.p, VUE.c, VUE.f, 1.1); yield 0.75; } else yield 0.3; plongee = 0; yield 0.25; EC.occupe = false; })(), 'vue'); }
  /** Reprendre le dernier coup : la partie est rejouée jusqu'au coup d'avant */
  EC.annuler = () => { if (!EC.actif || EC.occupe || EC.promo || !EC.liste.length) return false; EC.liste.pop(); const P = X.partie(), pr = []; let der = null; for (const [de, vers, promo] of EC.liste) { const k = P.coups(de).find(c => c.vers === vers); der = P.jouer(k, promo); if (der.prisePiece) pr.push(der.prisePiece); } vider(); EC.P = P; EC.dernier = der; EC.choisie = -1; EC.legaux = []; P.cases.forEach((p, i) => { if (!p) return; const q = creer(p, i); q.m.visible = true; q.m.position.y = 0; }); for (const p of pr) { const q = creer(p, 0); q.pris = true; q.i = -1; ranger1(q); q.e = 1; q.m.visible = true; q.m.scale.set(40, 27, 40).multiplyScalar(0.42); } son.jouer('page'); N.bruit('pierre', 0.5, 1.1); return true; };
  function ranger1(q) { const n = pieces.filter(p => p.pris && p.c === q.c && p !== q).length, cote = q.c ? -1 : 1; q.m.position.set(cote * (15.25 + (n > 7 ? 0.95 : 0)), -0.45, -11.5 + (n % 8) * 1.45); q.grandit = 0.42; }
  function jouer(k, promo) {
    EC.liste.push([EC.choisie >= 0 ? EC.choisie : k.de, k.vers, promo]); const c = EC.P.jouer(k, promo), q = par(c.piece.id), [x, z] = xz(c.vers); EC.choisie = -1; EC.legaux = []; EC.occupe = true; EC.dernier = c; q.i = c.vers; const saute = q.t === 'cavalier'; const prise = !!c.prisePiece; if (prise) plonger(x, z, q.m.position.x, q.m.position.z); q.mv = { t: prise ? -0.45 : 0, d: saute ? 0.85 : 0.55 + 0.05 * Math.hypot(x - q.m.position.x, z - q.m.position.z) / PAS, x0: q.m.position.x, z0: q.m.position.z, y0: q.m.position.y, x, z, h: saute ? 4.2 : prise ? 3.4 : 0.7, fin: () => {
      N.bruit('pierre', 0.8, 0.8); son.jouer('lourd', 0.5); K.secouer(prise ? 0.6 : 0.14); if (prise) { N.bruit('choc pierre', 0.9, 0.9); S.vif({ x, y: 1.6, z, c: [0.8, 0.95, 1.6], k: 3, vie: 0.7 }); S.anneau(x, z, { rayon: 4.2, duree: 0.6, e: 0.12, c: [0.6, 0.8, 1.5], y: 0.08 }); } S.emettre('fumee', x, 0.1, z, { n: 10, v: 2, vie: 0.7, r: 0.4, dr: 1.4, c: [0.55, 0.55, 0.6], a: 0.35, frein: 2, plat: 1 });
      if (c.prisePiece) prendre(par(c.prisePiece.id), c.piece.c); if (c.promu) { q.t = c.promu; q.m.geometry = GEO[c.promu]; q.m.material = MAT[c.promu + q.c]; q.o.geometry = GEO[c.promu]; son.jouer('eclat'); S.emettre('lueur', x, 2, z, { n: 40, v: 3, vie: 1.2, r: 0.3, c: [0.9, 0.95, 1.5], monte: 2, disp: 2 }); }
      if (prise) remonter(); else EC.occupe = false; if (EC.P.etat === 'echec') { EC.annonce = { t: 0, texte: MS.echec }; son.jouer('alerte'); } } };
    if (c.roque) { const tr = pieces.find(p => !p.pris && p.i === c.roque[0]), [tx, tz] = xz(c.roque[1]); tr.i = c.roque[1]; tr.mv = { t: -0.25, d: 0.8, x0: tr.m.position.x, z0: tr.m.position.z, y0: 0, x: tx, z: tz, h: 1.6, fin: () => N.bruit('pierre', 0.7, 0.75) }; }
    N.bruit('pierre', 0.35, 1.2);
  }
  function prendre(q, par_) {   // la pièce prise éclate en fumée de lune, puis reparaît en petit au bord du plateau
    const [x, z] = [q.m.position.x, q.m.position.z]; q.pris = true; q.i = -1; N.bruit('clash lourd', 0.4, 0.7); N.bruit('givre', 0.5); S.emettre('fumee', x, 1, z, { n: 18, v: 2.2, vie: 1.1, r: 0.8, dr: 1.2, c: q.c ? [0.25, 0.4, 0.38] : [0.75, 0.68, 0.55], a: 0.5, monte: 1.2, disp: 1.4, frein: 1.2 }); S.emettre('trait', x, 1, z, { n: 12, v: 6, vie: 0.45, r: 0.16, g: 9, c: [0.9, 0.75, 0.5], all: 3 });
    const n = pieces.filter(p => p.pris && p.c === q.c && p !== q).length, cote = 0; q.m.visible = false; N.plusTard(0.5, () => { q.m.visible = true; q.e = 0; ranger1(q); });
  }
  EC.maj = (dt) => {
    EC.alpha = lerp(EC.alpha, EC.actif && !plongee ? 1 : 0, cl(dt * (plongee ? 14 : 6), 0, 1)); if (EC.annonce) { EC.annonce.t += dt; if (EC.annonce.t > 1.8) EC.annonce = null; }
    for (const q of pieces) {
      if (q.monte !== undefined) { q.monte += dt; const u = cl(q.monte / 0.95, 0, 1); q.m.visible = q.monte > 0; const e = 1 - Math.pow(1 - u, 3); q.m.position.y = -HAUT[q.t] * 1.05 * (1 - e) + 0.35 * Math.sin(u * Math.PI) * u; if (!q.son && u > 0.05) { q.son = true; N.bruit('pierre', 0.32, 0.75 + Math.random() * 0.2); S.emettre('fumee', q.m.position.x, 0.1, q.m.position.z, { n: 5, v: 1.6, vie: 0.8, r: 0.5, dr: 1.3, c: [0.5, 0.52, 0.6], a: 0.35, frein: 2, plat: 1 }); } if (u >= 1) { delete q.monte; q.m.position.y = 0; } }
      if (q.descend !== undefined) { q.descend += dt; const u = cl(q.descend / 1, 0, 1); q.m.position.y = q.yd - (HAUT[q.t] + 1.5) * u * u; if (u >= 1) { q.m.visible = false; delete q.descend; } }
      if (q.mv) { const M = q.mv; M.t += dt; if (M.t < 0) continue; const u = cl(M.t / M.d, 0, 1), e = doux(u); q.m.position.set(lerp(M.x0, M.x, e), lerp(M.y0, 0, e) + M.h * Math.sin(u * Math.PI), lerp(M.z0, M.z, e)); q.m.rotation.z = 0.10 * Math.sin(u * Math.PI * 2) * (M.x > M.x0 ? -1 : 1) * (M.x === M.x0 ? 0 : 1); if (u >= 1) { q.mv = null; q.m.rotation.z = 0; q.m.position.y = 0; M.fin(); } }
      else if (!q.pris && q.monte === undefined && q.descend === undefined && !q.tombe) { const c = EC.actif && q.i === EC.choisie ? 0.55 + 0.1 * Math.sin(N.temps * 4) : 0; q.m.position.y += (c - q.m.position.y) * cl(dt * 12, 0, 1); }
      if (q.pris && q.grandit) { q.e = Math.min(1, q.e + dt * 2); q.m.scale.set(40, 27, 40).multiplyScalar(q.grandit * sortie(q.e)); }
      if (q.tombe) { q.tombe.t += dt; const u = cl(q.tombe.t / 1.15, 0, 1), a = u < 0.75 ? Math.pow(u / 0.75, 2.6) : 1 - 0.05 * Math.sin((u - 0.75) / 0.25 * Math.PI); q.m.rotation.z = q.tombe.s * a * 1.5; q.m.position.y = 0.55 * Math.sin(a * 1.5); if (u >= 0.75 && !q.tombe.son) { q.tombe.son = true; N.bruit('choc pierre', 1); son.jouer('lourd'); K.secouer(0.7); S.emettre('fumee', q.m.position.x + -q.tombe.s * 2, 0.2, q.m.position.z, { n: 20, v: 3, vie: 1, r: 0.6, dr: 1.4, c: [0.5, 0.52, 0.55], a: 0.5, frein: 2 }); } }
    }
    if (EC.actif && !N.choix && !N.menu.ouvert) { const s = E.souris; if (s.vue) { const z = sous(s.x, s.y); EC.survol = caseVisee(z); } const b = bouton(s.x, s.y); if (EC.choisie >= 0 && !EC.lampe) EC.lampe = S.vif({ c: [0.45, 0.7, 1.5], k: 2.2, suivre: (w) => { const q = pieces.find(p => !p.pris && p.i === EC.choisie); if (!q || !EC.actif) { w.fin = true; EC.lampe = null; return; } w.x = q.m.position.x; w.y = 2.2; w.z = q.m.position.z + 1.2; } }); document.getElementById('jeu').style.cursor = b >= 0 || (EC.survol >= 0 && (EC.legaux.some(c => c.vers === EC.survol) || (EC.P.cases[EC.survol] && EC.P.cases[EC.survol].c === EC.P.trait))) ? 'pointer' : 'default'; if (E.appuye('clic')) { if (b === 2) EC.annuler(); else if (b >= 0) EC.demandeAbandon = b; else EC.cliquer(EC.survol); } }
    marquer(); if (EC.visible) S.tachesFixes = tachesA.concat(pieces.filter(q => q.m.visible && !q.pris).map(q => ({ x: q.m.position.x, z: q.m.position.z, r: 1.25, k: 0.55 * cl(1 - q.m.position.y / 5, 0, 1) * cl(1 + q.m.position.y / 1.2, 0, 1) }))); else S.tachesFixes = tachesA;
  };
  const tachesA = S.tachesFixes || [];
  // ------------------------------------------------------------ déroulé
  /** Les pièces montent du plateau, des bords vers le centre */
  EC.installer = function* (d) { vider(); EC.P = X.partie(); EC.liste = []; EC.visible = true; EC.dernier = null; EC.choisie = -1; EC.legaux = []; EC.occupe = false; EC.P.cases.forEach((p, i) => { if (!p) return; const q = creer(p, i), c = i % 8; q.monte = -((p.t === 'pion' ? 1.3 : 0) + Math.abs(c - 3.5) * 0.13 + (p.c ? 0.22 : 0)); }); yield d || 3.2; };
  /** Reprendre la partie depuis le début (défaite ou nulle) */
  EC.ranger = function* () { for (const q of pieces) { q.descend = -Math.random() * 0.5; q.yd = q.m.position.y; q.tombe = null; } yield 1.6; vider(); EC.visible = false; };
  EC.partie = function* () {
    EC.actif = true; EC.demandeAbandon = -1; let r = null; N.libererSouris();
    while (!r) { yield () => EC.demandeAbandon >= 0 || (!EC.occupe && ['mat', 'pat', 'nulle'].includes(EC.P.etat) && !pieces.some(q => q.mv)); if (EC.demandeAbandon >= 0) { const c = EC.demandeAbandon; EC.demandeAbandon = -1; if (EC.occupe) continue; const o = yield* N.demander([[MS.continuer, 'non'], [MS.abandon, 'oui']]); if (o === 'oui') r = { gagnant: 1 - c, raison: 'abandon' }; } else r = EC.P.etat === 'mat' ? { gagnant: 1 - EC.P.trait, raison: 'mat' } : { gagnant: null, raison: EC.P.etat === 'pat' ? 'pat' : EC.P.raison }; }
    EC.actif = false; EC.choisie = -1; EC.legaux = []; document.getElementById('jeu').style.cursor = 'default'; return r;
  };
  /** Le roi vaincu bascule */
  EC.coucher = (c) => { const q = pieces.find(p => p.t === 'roi' && p.c === c); if (q) q.tombe = { t: 0, s: q.m.position.x > 0 ? 1 : -1 }; return q ? [q.m.position.x, q.m.position.z] : [0, 0]; };
  // ------------------------------------------------------------ interface : à qui de jouer, et l'abandon
  const BOUT = [{ x: 59, y: H - 98, w: 330, h: 66 }, { x: W - 389, y: H - 98, w: 330, h: 66 }, { x: W / 2 - 190, y: H - 84, w: 380, h: 60 }], bouton = (x, y) => (E.souris.vue ? BOUT.findIndex(b => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) : -1);
  EC.interface = () => {
    const a = EC.alpha, ctx = N.ctx; if (a < 0.01 || !EC.P) return; ctx.save(); ctx.globalAlpha = a;
    // deux parchemins, un médaillon chacun ; on ne sait pas encore qui est la guerrière
    const GL = { roi: '♚', dame: '♛', tour: '♜', fou: '♝', cavalier: '♞', pion: '♟' }, ORD = ['dame', 'tour', 'fou', 'cavalier', 'pion'];
    [[24, 'Cacasouille', 'les blancs', '#35507e', 0], [W - 424, 'La guerrière', 'les noirs', '#7a1826', 1]].forEach(([x, nom, q, encre, c]) => {
      const on = EC.P.trait === c, y = H - 268 - (on ? 10 : 0), w = 400, hh = 152; ctx.globalAlpha = a * (on ? 1 : 0.70); ctx.shadowColor = on ? 'rgba(150,190,255,.85)' : 'rgba(0,0,0,.6)'; ctx.shadowBlur = on ? 34 + 10 * Math.sin(N.temps * 3) : 16; ctx.drawImage(UI.IMG['fond parchemin'], x, y, w, hh); ctx.shadowBlur = 0;
      const mx = c ? x + w - 72 : x + 72, my = y + 72; ctx.save(); ctx.beginPath(); ctx.arc(mx, my, 47, 0, 7); ctx.fillStyle = c ? '#2a1418' : '#1c2748'; ctx.fill(); ctx.clip(); const M = c ? N.MOD.Violetta : N.MOD.Cacasouille, t = M.vues.face.parts.tete, im = M.imgs[t.image], ih = c ? 104 : 112, iw = ih * im.width / im.height; ctx.drawImage(im, mx - iw / 2, my - (c ? 50 : 46), iw, ih); if (!c) { const V = M.vues.face.V.visage, k = ih / t.h, X0 = mx - iw / 2, Y0 = my - 46; for (const e of [V.yeux && V.yeux['ouvert G'], V.yeux && V.yeux['ouvert D']]) if (e) ctx.drawImage(M.imgs[e.image], X0 + (e.x - t.x) * k, Y0 + (e.y - t.y) * k, e.w * k, e.h * k); } ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = on ? '#c9a050' : '#8a7148'; ctx.beginPath(); ctx.arc(mx, my, 48, 0, 7); ctx.stroke();
      const cx = c ? x + (w - 120) / 2 + 8 : x + 120 + (w - 130) / 2; UI.texte(ctx, nom, cx, y + 56, { taille: 42, couleur: encre }); UI.texte(ctx, on ? 'À toi de jouer' : q, cx, y + 90, { taille: 28, couleur: '#6b4a2c' });
      const pr = pieces.filter(p => p.pris && p.c !== c).map(p => p.t).sort((u, z) => ORD.indexOf(u) - ORD.indexOf(z)); if (pr.length) { ctx.font = `${pr.length > 10 ? 19 : 24}px "Segoe UI Symbol","DejaVu Sans",sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = c ? '#8a7a5c' : '#2c211a'; ctx.fillText(pr.map(p => GL[p]).join(''), cx, y + 122); }
      const b = BOUT[c], s = bouton(E.souris.x, E.souris.y) === c; ctx.globalAlpha = a * (s ? 1 : 0.72); ctx.drawImage(UI.IMG.onglet, b.x, b.y, b.w, b.h); UI.texte(ctx, MS.abandon, b.x + b.w / 2, b.y + 42, { taille: 29 }); });
    if (EC.liste && EC.liste.length) { const b = BOUT[2], s = bouton(E.souris.x, E.souris.y) === 2; ctx.globalAlpha = a * (s ? 1 : 0.8); ctx.drawImage(UI.IMG.onglet, b.x, b.y, b.w, b.h); UI.texte(ctx, MS.annuler, b.x + b.w / 2, b.y + 39, { taille: 28 }); }
    ctx.globalAlpha = a; ctx.font = '34px Parchemin, Georgia, serif'; const l = ctx.measureText(MS.echecs).width; ctx.drawImage(UI.IMG.onglet, W / 2 - l / 2 - 46, 22, l + 92, 66); UI.texte(ctx, MS.echecs, W / 2, 65, { taille: 34 });
    if (EC.annonce) { const t = EC.annonce.t, k = Math.min(1, t * 6, (1.8 - t) * 4); ctx.globalAlpha = a * k; UI.texte(ctx, EC.annonce.texte, W / 2, H * 0.47, { taille: 110 + 16 * (1 - sortie(t * 4)), couleur: '#f3e2bd', ombre: 'rgba(60,0,0,.9)' }); } ctx.restore();
  };
  EC.image = (i) => { const [x, z] = xz(i), p = S.ecran(new T.Vector3(x, 0, z)); return [p.x, p.y]; };
  EC.etatTest = () => EC.P && { actif: EC.actif, trait: EC.P.trait, etat: EC.P.etat, coups: EC.P.histoire.length, choisie: EC.choisie, occupe: !!EC.occupe };
};
