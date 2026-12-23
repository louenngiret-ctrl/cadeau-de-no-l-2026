/* =====================================================================
   NIVEAU 2.5 · les galeries vues de côté (arrivée à l'ouest, sortie au nord)
   Même monde 3D que la grande salle : la caméra se place de profil, au téléobjectif,
   et le mur le plus proche s'efface. Aucune coupe entre la vue de côté et la 3D.
   N.GA : GA.entrer('ouest', x), GA.prendre(), GA.lacher(), GA.camera (à donner à K.suivre).
   Règle du projet : Cacasouille avance vers la GAUCHE de l'écran (Roromanus vers la droite). La caméra est donc du côté z négatif
   à l'ouest et x négatif au nord ; la touche « gauche » fait avancer.
   s = position le long de la galerie : x à l'ouest, distance vers le nord au nord.
   ===================================================================== */
'use strict';
N25.creerGaleries = function () {
  const N = N25, { C, R, E, son, S, A, cam: K } = N, T = THREE, { cl, lerp } = J2D, h = A.h, G = S.G, PI = Math.PI;
  const GA = (N.GA = { axe: 'ouest', libre: false, borne: [-63, -24], v: { dist: 13.5, fov: 22.5, y: 1.62, vise: 1.70, av: 0.9, cx: null }, but: { dist: 13.5, fov: 22.5, y: 1.62, vise: 1.70, av: 0.9, cx: null }, cx: 0, sens: 1, coupe: 0, coupeC: 0, auto: null });
  GA.s = () => (GA.axe === 'ouest' ? h.pos.x : -h.pos.z); GA.poser = (s, l) => { if (GA.axe === 'ouest') { h.pos.x = s; h.pos.z = l === undefined ? h.pos.z : l; } else { h.pos.z = -s; h.pos.x = l === undefined ? h.pos.x : l; } };
  /** Place Cacasouille dans une galerie, de profil, en jeu ou non */
  GA.entrer = (axe, s, sens) => { GA.axe = axe; GA.sens = sens || 1; A.placer3(h, 0, 0, 0, 'repos'); GA.poser(s, -0.1); h.pos.y = -0.45; h.p.cap = GA.capDe(GA.sens); GA.borne = axe === 'ouest' ? [-63, -24] : [20.5, 56.8]; Object.assign(GA.v, GA.but); GA.cx = s; };
  GA.capDe = (d) => (GA.axe === 'ouest' ? PI - d * PI / 2 * 0.94 : -(PI / 2 + d * PI / 2 * 0.94));
  GA.prendre = () => { h.etat = 'cote'; h.vx = h.vz = 0; h.auto = null; h.capC = null; GA.d = GA.sens; GA.auto = null; GA.libre = true; A.mode = 'cine'; };
  GA.lacher = () => { GA.libre = false; };
  GA.marcher = (s, vit) => { GA.auto = { s, vit: vit || C.couloir.marche }; h.etat = 'cote'; }; GA.allerA = function* (s, vit) { GA.marcher(s, vit); yield () => !GA.auto; };
  /** Réglages de la caméra de profil : dist, fov, y, vise, cx (centre imposé) ; les changements sont fondus */
  GA.cadre = (o, vite) => { Object.assign(GA.but, { dist: 13.5, fov: 22.5, y: 1.62, vise: 1.70, av: 0.9, cx: null }, o || {}); if (vite) { Object.assign(GA.v, GA.but); GA.cx = GA.but.cx === null ? GA.s() : GA.but.cx; } };
  const Gr = 8 * R.saut.hauteur / (R.saut.duree * R.saut.duree), V0 = 4 * R.saut.hauteur / R.saut.duree;
  GA.bouger = (dt) => {   // appelée par arene.js tant que h.etat vaut 'cote'
    h.t += dt; const jeu = GA.libre && !N.dialogue && !N.pense.active && !N.choix && !N.rouleau, Q = GA.auto; let ix = 0, vit = 0; if (GA.d === undefined) GA.d = GA.sens;
    if (Q) { const e = Q.s - GA.s(); if (Math.abs(e) < 0.05) { GA.auto = null; } else { ix = Math.sign(e); vit = Math.min(Q.vit, Math.abs(e) * 3 + 0.3); } } else if (jeu) { ix = (E.tenu('gauche') ? 1 : 0) - (E.tenu('droite') ? 1 : 0); vit = E.tenu('courir') ? C.couloir.course : C.couloir.marche; }
    if (ix) GA.sens = ix; GA.d += (GA.sens - GA.d) * cl(dt * 9, 0, 1); const t = ix * vit; GA.vs = (GA.vs || 0) + (t - (GA.vs || 0)) * cl(dt * (h.enAir ? 4 : 10), 0, 1); let s = GA.s() + GA.vs * dt; if (!Q) s = cl(s, GA.borne[0], GA.borne[1]); GA.poser(s);
    if (jeu && E.appuye('saut') && !h.enAir) { h.vy = V0; h.enAir = true; h.es = 'monte'; A.clip(h, 'saut', { etat: 'monte' }, 0.05); }
    if (h.enAir) { h.vy -= Gr * (h.vy < 0 ? 1.25 : 1) * dt; h.pos.y += h.vy * dt; if (h.vy < 0 && h.es === 'monte') { h.es = 'descend'; A.clip(h, 'saut', { etat: 'descend' }, 0.1); } if (h.pos.y <= -0.45) { h.pos.y = -0.45; h.enAir = false; h.vy = 0; son.jouer('atterrit'); A.clip(h, 'saut', { etat: 'atterrit' }, 0.02); h.att = 0.12; } } else h.pos.y = -0.45;
    h.p.cap = GA.capDe(GA.d); h.vx = GA.axe === 'ouest' ? GA.vs : 0; h.vz = GA.axe === 'ouest' ? 0 : -GA.vs; const v = Math.abs(GA.vs); if (h.att > 0) h.att -= dt; else if (!h.enAir) { if (v > 0.35) { A.clip(h, 'marche', null, 0.18); h.p.regler({ court: v > 3.1 }); h.pas += v * dt; if (h.pas > (v > 3.1 ? 0.95 : 0.66)) { h.pas = 0; son.jouer('pas'); } } else if (['marche', 'saut'].includes(h.clip)) A.clip(h, 'repos', {}, 0.25); }
  };
  /** Caméra de profil */
  GA.camera = (dt, Q) => {
    const V = GA.v, B = GA.but, k = cl(dt * 1.7, 0, 1); for (const n of ['dist', 'fov', 'y', 'vise', 'av']) V[n] += (B[n] - V[n]) * k; const c = B.cx === null ? GA.s() + V.av * GA.d : B.cx; GA.cx += (c - GA.cx) * cl(dt * (B.cx === null ? 3.4 : 1.6), 0, 1);
    const dem = Math.tan(V.fov * PI / 360) * (V.dist + 2) * 16 / 9; const x = B.libre ? GA.cx : GA.axe === 'ouest' ? cl(GA.cx, -65.6 + dem, -20.7 - dem) : cl(GA.cx, 18.2 + dem, 58 - dem);
    if (GA.axe === 'ouest') { Q.p.set(x, V.y, -V.dist); Q.c.set(x, V.vise, 0); } else { Q.p.set(-V.dist, V.y, -x); Q.c.set(0, V.vise, -x); } Q.fov = V.fov;
  };
  /** Passage en orbite autour d'elle : az = 0 de profil, PI / 2 devant (dans le sens de la marche), -PI / 2 derrière. cles = [[t, az, el, r, fov, hauteur visée], …] */
  GA.orbite = (cles, o) => { o = o || {}; let t = 0; const n = cles.length - 1, cat = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u), f = new T.Vector3(h.pos.x, h.pos.y, h.pos.z);
    K.suivre((dt, Q) => { t += dt; const u0 = cl(t / cles[n][0], 0, 1), tt = cles[n][0] * lerp(u0, N.doux(u0), 0.5); let i = 0; while (i < n - 1 && tt > cles[i + 1][0]) i++; const u = cl((tt - cles[i][0]) / (cles[i + 1][0] - cles[i][0]), 0, 1), g = (k) => cat(cles[Math.max(0, i - 1)][k], cles[i][k], cles[i + 1][k], cles[Math.min(n, i + 2)][k], u), az = g(1), el = g(2), r = Math.exp(cat(...[Math.max(0, i - 1), i, i + 1, Math.min(n, i + 2)].map(j => Math.log(cles[j][3])), u)); f.lerp(h.pos, cl(dt * 7, 0, 1)); if (o.fige) f.copy(h.pos); const b = GA.axe === 'ouest' ? 0 : PI / 2;
      Q.c.set(f.x, -0.45 + g(5), f.z); if (o.av) { const w = o.av * (1 - Math.abs(Math.sin(az))); if (GA.axe === 'ouest') Q.c.x += w; else Q.c.z -= w; } const a = az + b, mx = GA.axe === 'ouest' ? 1 : -1; Q.p.set(Q.c.x + mx * Math.sin(a) * Math.cos(el) * r, Q.c.y + Math.sin(el) * r, Q.c.z - mx * Math.cos(a) * Math.cos(el) * r); Q.fov = g(4); if (o.maj) o.maj(t, Q); }, o.fondu === undefined ? 0 : o.fondu); };
  // silhouettes sombres au premier plan, visibles seulement de profil : la profondeur du décor
  const avant = { ouest: new T.Group(), nord: new T.Group() }; { const m = S.masse('ouest', 1, 1).material, col = (g, x, z, r) => { const L = [[r * 1.7, -0.8, 0.9], [r * 1.25, -0.2, 0.3], [r, 2.2, 4.8], [r * 1.35, 4.5, 0.3], [r * 1.9, 4.85, 0.5]]; for (const [q, y, hh] of L) { const k = new T.Mesh(new T.CylinderGeometry(q, q, hh, 14), m); k.position.set(x, y, z); g.add(k); } }; for (const x of [-61.5, -23.4]) col(avant.ouest, x, -5.2, 0.34); // le sol continue vers nous, et derrière l'arche de la vidéo
    const sol = (nom, w, d, x, z) => { const k = S.solGalerie(nom, w, d); k.position.set(x, -0.452, z); return k; }; for (const [x, w] of [[-60.85, 14.3], [-28.15, 16.3]]) { const k = S.masse('ouest', w, 7); k.rotation.y = PI; k.position.set(x, 4.40 + 3.5, 0.06); avant.ouest.add(k); } { const k = S.masse('nord', 42, 5); k.rotation.y = -PI / 2; k.position.set(0.06, 4.52 + 2.5, -38.5); avant.nord.add(k); } avant.solO = sol('ouest', 46.4, 5.4, -43.2, -4.0); avant.solN = sol('nord', 5.4, 41, -4.0, -38); S.scene.add(avant.ouest, avant.nord, avant.solO, avant.solN); S.scene.add(sol('ouest', 5.2, 6, -69.55, 0)); }
  // un crâne qui dégringole du tas
  let crane = null; GA.crane = (x) => { if (!crane) { crane = S.unOs('crane', 0.215); } const m = crane; m.visible = true; const P = { x, y: 0.55, z: -2.7, vx: 0.55, vy: 0.4, vz: 1.5, r: 0, n: 0 }; N.lancer((function* () { for (let t = 0; t < 3.2; t += 1 / 60) { yield 1 / 60; P.vy -= 9 / 60; P.x += P.vx / 60; P.y += P.vy / 60; P.z += P.vz / 60; P.r += (P.vz * 5) / 60; const sol = Math.max(-0.34, S.hautOs(P.x, -P.z) + 0.08); if (P.y < sol) { P.y = sol; if (P.vy < -0.8) { P.vy *= -0.38; P.n++; N.bruit('os ' + (1 + P.n % 3), 0.55 / P.n + 0.12, 1.1); } else P.vy = 0; P.vz *= 0.86; P.vx *= 0.9; if (P.z > 0.4) P.vz *= 0.7; } m.position.set(P.x, P.y, -P.z); m.rotation.set(-P.r, 0.4, 0.2); } })(), 'crane'); };
  GA.maj = (dt) => { GA.coupe += (GA.coupeC - GA.coupe) * cl(dt * 4.2, 0, 1); if (Math.abs(GA.coupe - GA.coupeC) < 0.01) GA.coupe = GA.coupeC; G.uCote.value.set(GA.axe === 'ouest' ? GA.coupe : 0, GA.axe === 'nord' ? GA.coupe : 0); avant.solO.visible = GA.axe === 'ouest' && GA.coupe > 0.12; avant.solN.visible = GA.axe === 'nord' && GA.coupe > 0.12; avant.ouest.visible = GA.axe === 'ouest' && GA.coupe > 0.98 && K.p.z < -8; avant.nord.visible = GA.axe === 'nord' && GA.coupe > 0.98 && K.p.x < -8; };
  GA.coupeNette = (k) => { GA.coupe = GA.coupeC = k; };
};
