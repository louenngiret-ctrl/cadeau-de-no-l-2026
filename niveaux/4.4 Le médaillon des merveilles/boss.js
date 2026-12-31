/* =====================================================================
   NIVEAU 4.4 · Sandrina et Fredo, les deux géantes de l'arène
   Chacune son tour : jamais deux attaques en même temps. Après une défaite, elles gardent leurs blessures et on frappe plus fort.
   Sandrina : la lame qui tombe (couloir rouge à éviter, puis l'épée reste plantée) et le balayage (onde à sauter).
   Fredo : la pluie de colonnes (cercles à quitter) et le sceptre planté (trois ondes à sauter).
   Armes plantées et genoux à terre : dégâts forts. Miroir du Soleil → Sandrina s'agenouille ; miroir de la Lune → Fredo.
   ===================================================================== */
'use strict';
N44.creations.push(function (N) {
  const { R, MS, S, FX, A, cam: K, doux, sortie } = N, T = THREE, { W, H, cl, lerp } = J2D, hyp = Math.hypot, sin = Math.sin, cos = Math.cos, PI = Math.PI, clip = A.clip, angle = A.angle;
  const CX = 0, CZ = -540, RA = 30.5, LIM = 24.6, B = (A.boss = { actif: false, centre: [CX, CZ], rayon: LIM });
  const cree = (o, nom, a0, c, titre) => ({ o, nom, a0, c, titre, pv: 1, max: 1, etat: 'veille', t: 0, cd: 3, rech: 0, eclat: 0, choc: 0, retard: 1, att: null, zone: null });
  const SA = (B.sandrina = cree(A.sandrina, 'Sandrina', -0.40, [1.7, 0.42, 0.32], MS.sandrina)), FR = (B.fredo = cree(A.fredo, 'Fredo', 0.40, [1.9, 1.35, 0.5], MS.fredo)), L = [SA, FR]; SA.autre = FR; FR.autre = SA;
  B.place = (b) => [CX + sin(b.a0) * RA, CZ - cos(b.a0) * RA];
  /** Debout à leur place, tournées vers l'arène ; n = 0 : invisibles */
  B.poser = (cap) => { for (const b of L) { const [x, z] = B.place(b); A.poser(b.o, x, z, cap === undefined ? Math.atan2(CX - x, CZ + 14 - z) : cap, 'veille'); b.o.p.armeVisible = false; } };
  B.commencer = () => { const re = B.reste; B.reste = null; B.force = 1 + 0.35 * (B.essais || 0); B.tour = SA; B.repos = 3.2; B.vus = B.vus || {}; L.forEach((b, k) => { b.max = R.boss.pv; b.pv = re ? re[k] : b.max; b.etat = b.pv > 0 ? 'veille' : 'finie'; b.t = 0; b.cd = 0; b.rech = 0; b.eclat = 0; b.att = null; b.zone = null; b.n = 0; b.retard = 1; b.dit = 0; b.o.etat = 'boss'; }); if (SA.pv <= 0) B.tour = FR; B.actif = true; B.t = 0; B.finie = false; B.ondes = []; B.colonnes = []; A.limites = limites; };
  B.arreter = () => { if (B.actif && !B.finie) { B.reste = [SA.pv, FR.pv]; B.essais = (B.essais || 0) + 1; } B.actif = false; A.zone = null; A.limites = null; for (const b of L) { b.o.etat = 'cine'; b.zone = null; b.att = null; } B.ondes = []; B.colonnes = []; if (B.cercle) { B.cercle.fini = true; B.cercle = null; } };
  function limites(o) { const dx = o.pos.x - CX, dz = o.pos.z - CZ, d = hyp(dx, dz); if (d > LIM) { o.pos.x = CX + dx / d * LIM; o.pos.z = CZ + dz / d * LIM; } for (const b of L) { if (!b.o.p.visible) continue; const ex = o.pos.x - b.o.pos.x, ez = o.pos.z - b.o.pos.z, e = hyp(ex, ez), m = 8.4; if (e < m) { o.pos.x = b.o.pos.x + ex / (e || 1) * m; o.pos.z = b.o.pos.z + ez / (e || 1) * m; } } }
  const total = () => (SA.pv + FR.pv) / (SA.max + FR.max), vivante = (b) => b.pv > 0;
  // ------------------------------------------------------------ dégâts
  function abimer(b, d, x, y, z, fort) { if (!vivante(b) || !B.actif) return; b.pv = Math.max(0, b.pv - d * (B.force || 1)); b.choc = 1; b.o.p.eclat = Math.max(b.o.p.eclat || 0, fort ? 0.42 : 0.2); S.emettre('trait', x, y, z, { n: fort ? 12 : 6, v: fort ? 7 : 4, vie: 0.35, r: 0.2, c: b.c.map(v => v * 0.8 + 0.4), all: 3.2 }); S.emettre('lueur', x, y, z, { n: 1, vie: 0.16, r: fort ? 1.4 : 0.8, c: b.c }); if (b.pv <= 0) vaincue(b); }
  function vaincue(b) { oterMarques(b); b.att = null; b.zone = null; b.etat = 'finie'; b.t = 0; N.ralenti = 0.35; N.plusTard(0.5, () => { N.ralenti = 1; }); K.secouer(1); N.FO.lever(CX, CZ, 60); N.plusTard(5, () => N.FO.lever()); N.bruit('impact geant', 0.8, 0.85); N.bruit('tonnerre proche', 0.5); clip(b.o, 'souffre', {}, 0.05); S.vif({ x: b.o.pos.x, y: 5, z: b.o.pos.z, c: b.c, k: 8, vie: 1.4 }); FX.esprit(b.o.pos.x, 5, b.o.pos.z, 40, b.c.map(v => v * 0.4)); if (!vivante(b.autre)) { B.finie = true; for (const o of B.ondes) o.a.fini = true; B.ondes = []; B.colonnes = []; if (B.surFin) B.surFin(); } else { B.tour = b.autre; B.repos = 3; A.soigner(2); A.dire(b.titre[0] + ' pose le genou à terre', 2.6); } }
  function oterMarques(b) { if (b.att && b.att.marque) b.att.marque.fini = true; }
  A.toucherZone = (deg, type, h) => { const Z = A.zone; if (!Z || !Z.b) return; const y = S.sol(Z.x, Z.z) + 0.9; abimer(Z.b, deg * Z.k * (type === 'faible' ? 0.6 : 1), Z.x, y, Z.z, Z.k > 1); if (type !== 'faible') { N.B.gel = type === 'lourd' ? 0.07 : 0.035; K.secouer(type === 'lourd' ? 0.3 : 0.15); } N.bruitA(type === 'lourd' || type === 'onde' ? 'clash lourd' : 'clash', Z.x, Z.z, 0.7, Z.b === FR ? 1.15 : 0.9); };
  B.frapper = (b, deg, P) => abimer(b, deg, P.x, P.y, P.z, false);
  const vP = new T.Vector3(); const poitrine = (b) => vP.set(b.o.pos.x, b.o.pos.y + (b.etat === 'genou' || b.etat === 'finie' ? 5.4 : 8.6), b.o.pos.z).clone();
  B.viser = (p, d) => { let m = null, s = 4.2; if (!B.actif) return null; for (const b of L) { if (!vivante(b)) continue; const q = poitrine(b), v = q.clone().sub(p), t = v.dot(d); if (t < 0) continue; const e = v.addScaledVector(d, -t).length(); const base = b.o.pos.clone().setY(b.o.pos.y + 3.4).sub(p), tb = base.dot(d), eb = base.addScaledVector(d, -tb).length(); const w = Math.min(e, eb); if (w < s) { s = w; m = { boss: b, point: q }; } } return m; };
  B.eclairer = (b, h, dt) => { const bon = (b === SA && h === A.R) || (b === FR && h === A.C); if (!bon) { abimer(b, 1.5, ...poitrine(b).toArray()); if (!b.dit) { b.dit = 1; A.dire(b === SA ? MS.miroirSoleil : MS.miroirLune, 3.6); } return; } if (b.rech > 0) { abimer(b, 2.5, ...poitrine(b).toArray()); return; } b.eclat += dt; b.eclT = 0; abimer(b, 3, ...poitrine(b).toArray(), true); if (b.eclat > 0.9 && b.etat !== 'genou') genou(b); };
  function genou(b) { oterMarques(b); b.att = null; b.etat = 'genou'; b.t = 0; b.rech = 17; b.eclat = 0; clip(b.o, 'agenouille', { plante: b === SA }, 0.25); N.bruit('metal', 0.7, 0.8); N.bruit('magie', 0.6); K.secouer(0.55); N.plusTard(0.7, () => { N.bruit('impact profond', 0.7, 0.8); FX.poussiere(b.o.pos.x, b.o.pos.z, 26, 6, 1.1); }); }
  B.menace = () => B.actif && ((SA.att && SA.att.type === 'lame' && Math.abs(SA.att.a - SA.t) < 0.32 && dansCouloir(SA.att, A.h, 0.4)) || B.colonnes.some(c => c.d - c.t < 0.3 && hyp(c.x - A.h.pos.x, c.z - A.h.pos.z) < c.r) || B.ondes.some(o => Math.abs(hyp(o.x - A.h.pos.x, o.z - A.h.pos.z) - o.a.r) < 2.4));

  // ------------------------------------------------------------ attaques
  const dansCouloir = (q, h, m) => { const dx = h.pos.x - q.x, dz = h.pos.z - q.z, t = dx * q.dx + dz * q.dz, e = Math.abs(dx * q.dz - dz * q.dx); return t > -1 && t < q.L && e < q.W / 2 + (m || 0); };
  function onde(b, x, z, ray, vit, c) { const a = S.anneau(x, z, { rayon: ray, duree: ray / vit, lineaire: true, e: 1.15, c: c || b.c }); B.ondes.push({ a, x, z, fait: false, b }); N.bruitA('onde', x, z, 0.8, 0.85); return a; }
  /* Une seule géante attaque à la fois, à tour de rôle, et chaque coup s'annonce longtemps. Les trois premières fois, une phrase dit quoi faire. */
  const aide = (cle, n, d) => { const k = B.vus[cle] = (B.vus[cle] || 0) + 1; if (k <= (n || 3)) A.dire(MS[cle], d || 3.2); };
  const SUITE = { S: ['lame', 'balaie', 'lame', 'lame', 'balaie'], F: ['colonnes', 'sceptre', 'colonnes', 'sceptre'] };
  function lancer(b) {
    const o = b.o, h = A.h, dx = h.pos.x - o.pos.x, dz = h.pos.z - o.pos.z, d = hyp(dx, dz) || 1, seq = b === SA ? SUITE.S : SUITE.F, type = seq[b.n % seq.length], neuf = b.n < 2; b.etat = 'attaque'; b.t = 0; b.n++;
    if (type === 'lame') { const a = neuf ? 2.5 : 2.0; b.att = { type, a, tenu: 6.0, x: o.pos.x, z: o.pos.z, dx: dx / d, dz: dz / d, L: 44, W: 3.2, fait: false }; b.att.marque = S.couloir(o.pos.x, o.pos.z, dx, dz, 44, 3.2, { duree: a, c: [1.9, 0.42, 0.26] }); clip(o, 'abat', { a, tenu: 6.0 }, 0.15); N.bruit('lame geante 1', 0.5, 0.7); N.bruit('monte 2', 0.35, 1.4 / a); aide('bossLame'); }
    else if (type === 'balaie') { const a = 2.0; b.att = { type, a, fait: false }; clip(o, 'balaie', { a }, 0.15); N.bruit('degaine', 0.6, 0.55); N.bruit('monte 2', 0.35, 1.5 / a); b.att.marque = S.cible(o.pos.x, o.pos.z, { rayon: 8, duree: a, c: [1.9, 0.42, 0.26] }); aide('bossOnde'); }
    else if (type === 'colonnes') { const n = neuf ? 4 : 6, d0 = 2.0; b.att = { type, a: 0.6, d: 0.6 + d0 + n * 0.3 + 0.5, i: 0, n, d0 }; clip(o, 'appelle', { d: b.att.d + 0.4 }, 0.15); N.bruit('lueur montante', 0.7, 0.8); aide('bossCercles'); }
    else { const a = 1.8; b.att = { type: 'sceptre', a, tenu: 7.0, i: 0, dx: dx / d, dz: dz / d }; clip(o, 'plante', { a, tenu: 7.0 }, 0.15); N.bruit('monte 2', 0.4, 1.4 / a); aide('bossOnde'); }
  }
  /** Fin d'un coup : on souffle, puis c'est au tour de l'autre (au bout de deux coups) */
  function fin(b, cd) { b.att = null; b.etat = 'veille'; b.t = 0; clip(b.o, 'veille', {}, 0.4); B.repos = cd || 2.2; if (vivante(b.autre) && b.n % 2 === 0) B.tour = b.autre; }
  function toucheH(x, z, f) { return A.blesser(x, z, f || 9); }
  function majAttaque(b, dt) {
    const q = b.att, o = b.o, h = A.h, t = b.t; if (!q) return;
    if (q.type === 'lame') {
      if (t < q.a - 0.75) { const dx = h.pos.x - o.pos.x, dz = h.pos.z - o.pos.z, a = Math.atan2(dx, dz); o.p.cap += angle(a - o.p.cap) * cl(dt * 6, 0, 1); q.dx = sin(o.p.cap); q.dz = cos(o.p.cap); q.marque.dx = q.dx; q.marque.dz = q.dz; } else if (!q.verrou) { q.verrou = true; q.marque.c = [2.6, 0.9, 0.4]; N.bruit('declic', 0.6, 0.7); }
      if (t >= q.a && !q.fait) { q.fait = true; N.bruit('impact geant', 1); N.bruit('metal', 0.6, 0.8); K.secouer(0.85); N.B.gel = 0.06; o.trace.actif = 0.2; for (let i = 0; i < 16; i++) { const r = 3 + i * 1.7, x = o.pos.x + q.dx * r, z = o.pos.z + q.dz * r; FX.poussiere(x, z, 3, 3.2, 0.7); if (i % 3 === 0) S.emettre('lueur', x, S.sol(x, z) + 0.2, z, { n: 3, v: 3, vie: 0.6, r: 0.2, c: b.c, monte: 2.5 }); } S.anneau(o.pos.x + q.dx * 9, o.pos.z + q.dz * 9, { rayon: 6, duree: 0.7, e: 0.6, c: b.c }); S.vif({ x: o.pos.x + q.dx * 8, y: 1.5, z: o.pos.z + q.dz * 8, c: b.c, k: 5, vie: 0.5 }); if (dansCouloir(q, h, 0.25)) toucheH(h.pos.x - q.dz * 2, h.pos.z + q.dx * 2, 10); }
      if (t > q.a + 0.25 && t < q.a + q.tenu - 0.7) b.zone = 'arme'; else b.zone = null; if (t > q.a + 0.5 && !q.dit) { q.dit = 1; aide('bossFrappe', 4); } if (t > q.a + q.tenu) fin(b, 2.0);
    } else if (q.type === 'balaie') {
      if (t < q.a - 0.3) o.p.cap += angle(Math.atan2(h.pos.x - o.pos.x, h.pos.z - o.pos.z) - o.p.cap) * cl(dt * 4, 0, 1); if (t > q.a - 0.1 && !q.son) { q.son = true; N.bruit('lame geante 2', 0.9, 0.7); o.trace.actif = 0.5; }
      if (t >= q.a + 0.05 && !q.fait) { q.fait = true; K.secouer(0.6); N.bruit('impact profond', 0.8); onde(b, o.pos.x, o.pos.z, 54, 11.5); } if (t > q.a + 3.6) fin(b, 1.2);
    } else if (q.type === 'colonnes') {
      while (q.i < q.n && t > q.a + q.i * 0.3) { const i = q.i++; let x, z; if (i === 0 || i === Math.floor(q.n / 2)) { x = h.pos.x + h.vx * 0.5; z = h.pos.z + h.vz * 0.5; } else { const an = Math.random() * 6.283, r = 3.6 + Math.random() * 6; x = h.pos.x + sin(an) * r; z = h.pos.z + cos(an) * r; } const dd = hyp(x - CX, z - CZ); if (dd > LIM) { x = CX + (x - CX) / dd * LIM; z = CZ + (z - CZ) / dd * LIM; } S.cible(x, z, { rayon: 2.1, duree: q.d0, c: [2.0, 1.3, 0.35] }); B.colonnes.push({ x, z, r: 2.1, t: 0, d: q.d0 }); N.bruitA('note ' + (1 + i % 8), x, z, 0.45); }
      if (t > q.d) fin(b, 1.8);
    } else if (q.type === 'sceptre') {
      if (t < q.a - 0.3) o.p.cap += angle(Math.atan2(h.pos.x - o.pos.x, h.pos.z - o.pos.z) - o.p.cap) * cl(dt * 5, 0, 1);
      const temps = [q.a, q.a + 1.9]; if (q.i < 2 && t >= temps[q.i]) { const k = q.i++, X = o.pos.x + sin(o.p.cap) * 7.5, Z = o.pos.z + cos(o.p.cap) * 7.5; onde(b, X, Z, 50, 11.5); K.secouer(k ? 0.35 : 0.75); N.bruit(k ? 'impact profond' : 'impact geant', k ? 0.6 : 0.9); FX.poussiere(X, Z, 18, 6, 0.8); S.vif({ x: X, y: 1.4, z: Z, c: b.c, k: 5, vie: 0.5 }); }
      if (t > q.a + 0.25 && t < q.a + q.tenu - 0.7) b.zone = 'arme'; else b.zone = null; if (t > q.a + 3.4 && !q.dit) { q.dit = 1; aide('bossFrappe', 4); } if (t > q.a + q.tenu) fin(b, 2.0);
    }
  }
  // ------------------------------------------------------------ à chaque image
  const v1 = new T.Vector3(), v2 = new T.Vector3(), Z0 = { x: 0, z: 0, r: 1, k: 1, b: null };
  B.maj = (dt) => {
    B.t += dt; const h = A.h, jeu = A.mode === 'jeu'; if (!B.cercle) B.cercle = S.anneau(CX, CZ, { rayon: LIM + 0.7, duree: 1e6, fixe: true, e: 0.28, c: [0.75, 0.62, 0.36] });
    if (jeu && h.etat !== 'ko' && !L.some(b => b.etat === 'attaque' || b.etat === 'genou') && !B.ondes.length && !B.colonnes.length) { B.repos -= dt; if (B.repos <= 0) { if (!vivante(B.tour)) B.tour = B.tour.autre; if (vivante(B.tour)) { lancer(B.tour); if (B.tour.n === 3) A.dire(B.tour === SA ? MS.miroirSoleil : MS.miroirLune, 4); } } }
    for (const b of L) {
      const o = b.o; b.t += dt; b.choc = Math.max(0, b.choc - dt * 3); if (b.rech > 0) b.rech -= dt; b.eclT = (b.eclT || 0) + dt; if (b.eclT > 0.8) b.eclat = Math.max(0, b.eclat - dt);
      if (b.etat === 'finie') { if (b.t > 0.55 && o.clip !== 'agenouille') { clip(o, 'agenouille', { plante: b === SA }, 0.3); N.bruit('impact profond', 0.6, 0.7); } b.zone = null; }
      else if (b.etat === 'genou') { b.zone = b.t > 0.6 ? 'corps' : null; if (b.t > 7.0) { b.zone = null; fin(b, 2.0); } }
      else if (b.etat === 'attaque') majAttaque(b, dt);
      else { b.zone = null; const a = Math.atan2(h.pos.x - o.pos.x, h.pos.z - o.pos.z); o.p.cap += angle(a - o.p.cap) * cl(dt * 1.6, 0, 1); }
    }
    // la zone à frapper la plus proche : arme plantée, corps à genoux, sinon les pieds (dégâts réduits)
    let m = null, s = 1e9; for (const b of L) { if (!vivante(b)) continue; let x, z, r, k; if (b.zone === 'arme') { b.o.p.point('pointe', v2); const px = v2.x - b.o.pos.x, pz = v2.z - b.o.pos.z, pl = hyp(px, pz) || 1, D = cl(hyp(h.pos.x - b.o.pos.x, h.pos.z - b.o.pos.z), 9.0, Math.max(9.4, pl - 0.8)); x = b.o.pos.x + px / pl * D; z = b.o.pos.z + pz / pl * D; r = 1.3; k = 2.4; } else if (b.zone === 'corps') { x = b.o.pos.x + sin(b.o.p.cap) * 8.2; z = b.o.pos.z + cos(b.o.p.cap) * 8.2; r = 2.8; k = 2.4; } else continue; const d = hyp(x - h.pos.x, z - h.pos.z) - (k > 1 ? 5 : 0); if (d < s) { s = d; m = { x, z, r, k, b }; } } if (m) { if (Z0.b !== m.b) { Object.assign(Z0, m); } else Object.assign(Z0, m); A.zone = Z0; } else A.zone = null;
    if (A.zone && A.zone.k > 1 && Math.random() < dt * 14) S.emettre('lueur', A.zone.x, S.sol(A.zone.x, A.zone.z) + 0.5, A.zone.z, { n: 1, v: 0.6, vie: 0.8, r: 0.12, c: A.zone.b.c, monte: 1.6, disp: 1.8 });
    for (const o of B.ondes) { const d = hyp(o.x - h.pos.x, o.z - h.pos.z); if (!o.fait && jeu && Math.abs(d - o.a.r) < 0.42 && h.pos.y < S.sol(h.pos.x, h.pos.z) + 0.38) { if (toucheH(o.x, o.z, 8)) o.fait = true; } if (Math.random() < 0.8) { const an = Math.random() * 6.283, x = o.x + sin(an) * o.a.r, z = o.z + cos(an) * o.a.r; if (hyp(x - CX, z - CZ) < 32) FX.poussiere(x, z, 1, 1, 0.4); } } B.ondes = B.ondes.filter(o => !o.a.fini);
    for (const c of B.colonnes) { c.t += dt; if (c.t >= c.d) { c.fini = true; FX.colonne(c.x, c.z, { r: 1.7, h: 44, d: 0.7, k: 0.62, c: [1.7, 1.15, 0.4] }); S.anneau(c.x, c.z, { rayon: 3.4, duree: 0.4, e: 0.5, c: [1.9, 1.4, 0.6] }); N.bruitA('impact profond', c.x, c.z, 0.5, 1.3); N.bruitA('eclat court', c.x, c.z, 0.35); K.secouer(0.14); if (jeu && hyp(c.x - h.pos.x, c.z - h.pos.z) < c.r + 0.2) toucheH(c.x, c.z, 8); } } B.colonnes = B.colonnes.filter(c => !c.fini);
  };
  // ------------------------------------------------------------ les deux barres de vie, en haut
  B.interface = (ctx, a) => {
    { const Z = A.zone; if (B.actif && Z && Z.k > 1 && a > 0.3) { const e = S.ecran(new T.Vector3(Z.x, S.sol(Z.x, Z.z) + 2.5, Z.z)), s = 1 + 0.10 * sin(N.temps * 7); if (e.devant) { const X = cl(e.x, 150, W - 150), Y = cl(e.y - 40, 230, H - 230); ctx.save(); ctx.globalAlpha = a; ctx.translate(X, Y); ctx.scale(s, s); UI.touche(ctx, 'Clic', 0, 0, 58); ctx.restore(); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffd98a'; ctx.beginPath(); const y = Y + 44 + 7 * sin(N.temps * 7); ctx.moveTo(X - 17, y); ctx.lineTo(X + 17, y); ctx.lineTo(X, y + 24); ctx.fill(); ctx.restore(); } } }
    B.vueA = lerp(B.vueA || 0, B.actif ? a : 0, 0.12); const v = B.vueA; if (v < 0.01) return; ctx.save(); ctx.globalAlpha = v;
    L.forEach((b, i) => { const w = 470, x = W / 2 + (i ? 26 : -26 - w), y = 76 - (1 - v) * 40, k = b.pv / b.max; b.vu = b.vu === undefined || b.vu < k ? k : lerp(b.vu, k, 0.05); const s = b.choc * 3 * sin(N.temps * 60);
      UI.texte(ctx, b.titre[0], i ? x + w : x, y - 14 + s, { taille: 36, align: i ? 'right' : 'left', couleur: '#f3e7c4', ombre: 'rgba(0,0,0,.85)' }); UI.texte(ctx, b.titre[1], i ? x : x + w, y - 14, { taille: 25, align: i ? 'left' : 'right', couleur: '#d6c8a4', ombre: 'rgba(0,0,0,.85)' });
      ctx.fillStyle = 'rgba(14,11,9,.82)'; ctx.fillRect(x - 3, y - 3 + s, w + 6, 20); ctx.strokeStyle = '#b79a5c'; ctx.lineWidth = 2; ctx.strokeRect(x - 3, y - 3 + s, w + 6, 20); const X = (u) => (i ? x + w * (1 - u) : x); ctx.fillStyle = '#efe0b8'; ctx.fillRect(X(b.vu), y + s, w * b.vu, 14); const g = ctx.createLinearGradient(0, y, 0, y + 14); if (b === SA) { g.addColorStop(0, '#c8343c'); g.addColorStop(1, '#6d0f1c'); } else { g.addColorStop(0, '#f0c45a'); g.addColorStop(1, '#96681a'); } ctx.fillStyle = g; ctx.fillRect(X(k), y + s, w * k, 14); if (b.eclat > 0.02) { ctx.fillStyle = b === SA ? 'rgba(255,214,120,.95)' : 'rgba(150,190,255,.95)'; ctx.fillRect(X(cl(b.eclat / 0.9, 0, 1)), y + 20 + s, w * cl(b.eclat / 0.9, 0, 1), 5); } }); ctx.restore();
  };
  B.etatTest = () => ({ s: [Math.round(SA.pv), SA.etat, SA.att && SA.att.type, SA.zone], f: [Math.round(FR.pv), FR.etat, FR.att && FR.att.type, FR.zone], ondes: B.ondes.length, col: B.colonnes.length, zone: A.zone && [+A.zone.x.toFixed(1), +A.zone.z.toFixed(1), A.zone.k] });
});
