/* =====================================================================
   NIVEAU 3.3 · ZONE 5 · LA FORÊT DU ROI DES CERFS
   Une forêt plus dense et plus mystérieuse ; la clairière des cerfs
   (Roromanus et Nomène vues de dos au premier plan, la harde au loin, le
   roi des cerfs) ; les animaux qui fuient, puis la grande fuite des cerfs
   dans l'autre sens ; la voix lointaine ; les adieux de Nomène à la
   bifurcation ; l'ours affolé, qu'on apaise sans lui faire de mal ; la
   statue de la déesse Romanus, d'où vient la voix. Le niveau finit là.
   ===================================================================== */
'use strict';
window.ZONES_33 = window.ZONES_33 || {};
window.ZONES_33.cerfs = function (N) {
  const { cam, ctx, cl, SOL, part, son } = N, hasard = Foret.hasard, D = N.C.zones.cerfs, W = N.W, OU = N.C.ours, RQ = OU.repliques;
  const F = Foret.creer({ contenu: N.decorForet('cerfs'), ctx, cam, racine: '../../', images: { 'sol foret profonde': N.IMG['sol foret profonde'] }, depuis: N.F1 });
  const Z = window.ZONES_33.foretBase(N, 'cerfs', F, { brume: '#93aaa2', cielEau: '#c8dad2', teinte: 'rgba(10,30,28,0.3)', poussiere: '#5d6a52' });
  const ob = (t) => D.objets.filter(o => o.t === t)[0];
  const sm = N.doux, rv = (x, p) => W / 2 + (x - W / 2 - cam.x) * p;
  const SC = ob('cerfs'), FU = ob('fuyards'), DB = ob('debandade'), BF = ob('bifurcation'), OB = ob('ours'), ST = ob('statue');
  const LIBRES = []; for (const p of Z.plates) if (p.style || p.bloc) LIBRES.push([p.x0 - 160, p.x1 + 160]);
  LIBRES.push([BF.x - 500, BF.x + 700], [OB.arene[0], OB.arene[1]], [ST.x - 1500, ST.x + 2000]);
  F.libre = (cx, d) => !LIBRES.some(([a, b]) => cx + d * 0.4 > a && cx - d * 0.4 < b) && !((D.calmes || []).some(([a, b]) => cx > a && cx < b) && Math.floor(cx / 211) % 2 === 0);
  F.reliefs = D.reliefs || [];
  Z.charger = async () => { await F.charger(); F.cuire(); };
  Z.entrer = (x) => {
    N.musique('magique', 0.3); N.ambiance('foret', 0.4);
    if (N.etat.nomene) { const f = N.fee || N.creerFee(x - 160, SOL - 330); f.etat = 'suit'; f.cible = null; f.x = x - 160; f.y = SOL - 330; f.alpha = 1; f.prof = 0; f.m.tourner('profil', 1); }
    const h = N.h; h.dos = false; h.prof = 0; N.tourner(1);
  };
  Z.essai = () => { if (!N.fee) { const f = N.creerFee(N.h.x - 160, SOL - 330); f.etat = 'suit'; } };
  // ------------------------------------------------------------ la voix : de plus en plus proche
  let voixT = 999, voixPhase = 0;
  function majVoix(dt) {
    const x = N.h.x; voixT += dt;
    const reglage = x > ST.x - 4500 ? [16, 0.62 + 0.23 * cl((x - (ST.x - 4500)) / 3500, 0, 1)] : ours.etat === 'combat' || ours.etat === 'apaiser' ? null : x > BF.x + 800 ? [22, 0.3 + 0.15 * cl((x - BF.x) / 7000, 0, 1)] : x > DB.x + 600 ? [30, N.C.sons.voixVolume.loin] : null;
    if (reglage && voixT > reglage[0] && !N.dialogue && !N.pense.active) { voixT = 0; N.voix(reglage[1]); voixPhase++; }
  }

  // ============================================================ LES BÊTES DANS LA PROFONDEUR (22 déc.)
  // Une bête au loin est voilée par la brume, une bête au tout premier plan est une silhouette sombre et floue. Les images de la
  // marionnette sont teintées UNE fois par variante, puis dessinées comme les autres : aucun filtre pendant le jeu.
  const VARIANTES = new Map();
  function variante(M, cle, couleur, a, reduit) {
    const k = M.nom + '|' + cle; if (VARIANTES.has(k)) return VARIANTES.get(k);
    const V = Object.assign(Object.create(Object.getPrototypeOf(M)), M), q = reduit || 1; V.imgs = {};
    for (const [n, im] of Object.entries(M.imgs)) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(im.width * q)); c.height = Math.max(2, Math.round(im.height * q)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = couleur; g.fillRect(0, 0, c.width, c.height); V.imgs[n] = c; }
    VARIANTES.set(k, V); return V;
  }
  const BRUMEC = '#7f9a86';
  /** la variante d'une espèce pour un plan donné : voilée au loin, telle quelle au milieu, silhouette floue devant */
  function pourPlan(M, plan) {
    if (plan > 1.08) return variante(M, 'devant', '#0c100b', 0.8, 0.3);
    const n = plan < 0.4 ? 4 : plan < 0.5 ? 3 : plan < 0.64 ? 2 : plan < 0.8 ? 1 : 0; if (!n) return variante(M, 'v0', '#33442f', 0.2);
    return variante(M, 'v' + n, BRUMEC, 0.06 + n * 0.1);
  }
  const TAILLES = { Cerf: 440, Biche: 322, Faon: 205, 'Roi cerf': 900, Lapin: 92, Renard: 150, Sanglier: 196, Loup: 205, Blaireau: 98 };
  const solPlan = (p) => SOL - (1 - p) * 380;   // hauteur du sol de la clairière pour un plan (0,34 au fond, 1 sur le chemin)
  function ombreBete(x, y, l, a) { N.ombre(x, y + 2, l * 1.15, 0.5 * a); N.ombre(x - l * 0.26, y + 1, l * 0.42, 0.55 * a); N.ombre(x + l * 0.3, y + 1, l * 0.42, 0.55 * a); }

  // ============================================================ LA CLAIRIÈRE DES CERFS
  // 22 déc. : la harde est faite de vraies marionnettes articulées (commun/clips betes.js, marionnettes/cerf, biche, faon, roi-cerf),
  // rangées par profondeur avec les herbes, les arbres et les rochers : les pattes disparaissent dans les touffes, rien ne flotte.
  const harde = []; let roi = null;
  const sc = { etat: 'avant', t: 0 }; let cadreA = 0;
  // place à l'écran (u de 0 à 1 dans l'image de la scène) et profondeur -> position dans le monde
  const placeU = (u, p) => SC.x + 413 + (u * 2133 - 960) / p;
  function cerf(u, plan, espece, dir, broute) {
    const M = N.MOD[espece] || N.MOD.Cerf, m = pourPlan(M, plan).creer({ vue: 'profil', regard: dir }); m.tourner('profil', dir); m.flip.t = 1; m.jouer('bete repos', { broute: broute ? 1 : 0, alerte: 0, agite: 0 }, 0);
    const taille = TAILLES[espece] * (0.94 + Math.random() * 0.12); for (let i = 0; i < 3; i++) m.maj(0.1);
    return { m, x: placeU(u, plan), plan, taille, espece, ech: taille / M.hauteur, alpha: 1, t: Math.random() * 6, dir, vx: 0, broute: broute ? 1 : 0, veut: broute ? 1 : 0, change: 1.5 + Math.random() * 5, al: 0, ag: 0 };
  }
  function creerHarde() {
    const L = [[0.115, 0.36, 'Biche', 1, 1], [0.175, 0.35, 'Biche', -1, 0], [0.235, 0.37, 'Faon', 1, 1], [0.9, 0.36, 'Cerf', -1, 0], [0.805, 0.35, 'Biche', 1, 1],
      [0.47, 0.44, 'Biche', 1, 1], [0.415, 0.46, 'Faon', 1, 0], [0.035, 0.5, 'Cerf', 1, 0], [0.72, 0.47, 'Biche', -1, 1],
      [0.53, 0.58, 'Cerf', -1, 1], [0.95, 0.56, 'Biche', -1, 0], [0.86, 0.6, 'Faon', 1, 1],
      [0.095, 0.72, 'Biche', 1, 0], [0.79, 0.74, 'Biche', -1, 1], [0.665, 0.8, 'Faon', -1, 0], [0.925, 0.86, 'Cerf', -1, 0],
      // 22 déc. (2) : la clairière est pleine jusqu'au fond de la brume
      [0.02, 0.33, 'Biche', 1, 1], [0.075, 0.34, 'Cerf', -1, 0], [0.3, 0.32, 'Biche', 1, 0], [0.355, 0.33, 'Biche', -1, 1], [0.41, 0.34, 'Faon', -1, 0], [0.51, 0.325, 'Biche', 1, 1], [0.56, 0.34, 'Cerf', -1, 0], [0.68, 0.33, 'Biche', -1, 1], [0.745, 0.32, 'Biche', 1, 0], [0.985, 0.34, 'Biche', -1, 0]];
    for (const a of L) harde.push(cerf(...a));
    for (const [u0, u1, plan, t] of [[0.3, 0.44, 0.62, 0], [0.33, 0.47, 0.64, 0.45]]) { const f = cerf(u0, plan, 'Faon', 1, 0); f.joue = { a: placeU(u0, plan), b: placeU(u1, plan), t: -t, dir: 1, pause: 0 }; harde.push(f); }
  }
  function majScene(dt) {
    const h = N.h; sc.t += dt;
    if (sc.etat === 'avant') {
      if (h.x > SC.x - 2600 && !harde.length) creerHarde();
      if (h.x >= SC.x && h.etat === 'libre' && h.auSol) {
        sc.etat = 'arrivee'; sc.t = 0; N.cine(); N.bandes(true); N.marcherVers(SC.x + 120, () => {
          h.dos = true; h.m.tourner('dos'); N.clip('repos', {}, 0.3); sc.etat = 'dos'; sc.t = 0; h.m.expression('surprise');
          const f = N.fee; if (f) { f.etat = 'cine'; f.cible = { x: h.x - 190, y: h.y - 330, vitesse: 2 }; f.m.tourner('dos'); f.vue = 'dos'; }
        });
      }
    } else if (sc.etat === 'dos') {
      h.prof = Math.max(-0.32, h.prof - dt * 0.4); if (N.fee) N.fee.prof = h.prof;
      if (sc.t > 1.4 && !sc.p1) { sc.p1 = true; N.pense.dire(N.PE.cerfs, { expression: 'joie', apres: () => {
        harde.forEach((c, i) => N.plusTard(0.08 + (i * 7 % 16) * 0.055, () => { c.alerte = true; c.veut = 0; if (c.dir < 0) { c.dir = 1; c.m.tourner('profil', 1); } }));   // les têtes se lèvent l'une après l'autre et se tournent du même côté
        N.plusTard(1.7, () => N.pense.dire(N.PE.direction, { expression: 'surprise', apres: () => { sc.etat = 'roi'; sc.t = 0; creerRoi(); N.musique('sanctuaire', 0.45, 2.5); for (let i = 0; i < 3; i++) N.plusTard(0.2 + i * 0.5, () => Z.betes.push(Z.B.creer({ t: 'nuee', x: cam.x + W * 0.9 + i * 160, n: 7, espece: N.choisir(['pigeon', 'hirondelle', 'pie']) }))); N.pense.dire(N.PE.labas, { expression: 'surprise' }); } }));
      } }); }
    } else if (sc.etat === 'roi') {
      if (roi.etat === 'arrive' && !roi.va && sc.t > 1.5 && !sc.p2) { sc.p2 = true; roi.etat = 'la'; N.bruit('ours souffle 1', 0.35, 0.6);
        // la harde s'incline devant lui, de proche en proche ; il tourne la tête vers elle ; puis tous se relèvent
        for (const c of harde) { const d = 0.35 + Math.abs(rv(c.x, c.plan) - rv(roi.x, roi.plan)) / 1500; N.plusTard(d, () => { c.salue = true; }); N.plusTard(d + 3.4, () => { c.salue = false; }); }
        N.plusTard(3.0, () => N.pense.dire(N.PE.immense, { expression: 'surprise', apres: () => { for (const c of harde) c.agite = true; roi.agite = true; son.jouer('hurle', 0.2); N.plusTard(1.6, () => N.pense.dire(N.PE.agites, { expression: 'inquietude', apres: () => { sc.etat = 'voix'; sc.t = 0; N.voix(0.2); } })); } })); }
    } else if (sc.etat === 'voix') {
      if (sc.t > 1.2 && !sc.fuite) {
        sc.fuite = true; roi.etat = 'regarde'; roi.tr = 0; son.jouer('pierre', 0.3); N.bruit('roches', 0.3, 0.6); N.bruit('cerfs grande fuite', 0.75); N.musique('combat', 0.3, 1.2); N.h.m.expression('peur');
        for (const c of harde) c.salue = false;
        for (let i = 0; i < 4; i++) N.plusTard(0.1 + i * 0.22, () => Z.betes.push(Z.B.creer({ t: 'nuee', x: cam.x + 500 + Math.random() * 1100, n: 8, espece: N.choisir(['pie', 'pigeon', 'hirondelle']) })));
        // quelques bêtes passent tout près de nous, grandes silhouettes floues
        for (const [t, e, p2, v] of [[0.7, 'Cerf', 1.38, 1750], [1.25, 'Biche', 1.3, 1650], [1.7, 'Cerf', 1.46, 1900], [2.5, 'Biche', 1.34, 1700], [3.2, 'Cerf', 1.4, 1800]]) N.plusTard(t, () => lancerFuyard(e, p2, { v }));
        harde.slice().sort((a, b) => a.x - b.x).forEach((c, i) => { c.fuit = true; c.retard = 0.05 + i * 0.055 + Math.random() * 0.08; c.vx = -(1250 + Math.random() * 260) * (c.espece === 'Faon' ? 0.9 : 1); });
      }
      if (sc.fuite && sc.t > 1.3 && sc.t < 4.8) { cam.trauma = Math.max(cam.trauma, 0.3 - 0.05 * (sc.t - 1.3)); if (Math.random() < dt * 9) son.jouer('lourd', 0.35); if (Math.random() < dt * 34) part.emettre('poussiere', cam.x + Math.random() * W / cam.z, cam.y + 60 + Math.random() * 420, 1, { vitesse: 150, angle: Math.PI * 0.8, dispersion: 0.9, vie: 2.6, taille: 5, couleur: N.choisir(['#8fae5a', '#c7b45a', '#6f8d48']), gravite: 60 }); }
      if (sc.t > 9.4) {
        sc.etat = 'fini'; N.bandes(false); h.dos = false; h.prof = 0; N.tourner(1); h.m.expression('inquietude'); N.libre();
        const f = N.fee; if (f) { f.etat = 'suit'; f.prof = 0; f.m.tourner('profil', 1); f.vue = 'profil'; }
        N.musique('aventure', 0.32);
      }
    }
    for (const c of harde) {
      c.t += dt;
      if (c.fuit) {
        if (c.retard > 0) { c.retard -= dt; if (c.retard <= 0) { c.dir = -1; c.m.tourner('profil', -1); c.m.jouer('bete galop', { cadence: 1.85 + Math.random() * 0.2 }, 0.14); c.m.phase = Math.random() * 6.28; c.v = 0; } }
        else { c.v = Math.min(1, c.v + dt * 2.6); c.x += c.vx * c.v * dt; if (c.plan > 0.55 && c.v > 0.4 && Math.random() < dt * 16) poussiere(rv(c.x, c.plan) + cam.x + 40 * c.plan, solPlan(c.plan), c.plan * 0.8); if (rv(c.x, c.plan) < -900) c.alpha = 0; }
      } else {
        // la vie de la harde : on broute, on relève la tête, on écoute
        if (!c.alerte) { c.change -= dt; if (c.change < 0) { c.veut = Math.random() < 0.62 ? 1 : 0; c.change = 2.5 + Math.random() * 5; } }
        c.broute += (c.veut - c.broute) * Math.min(1, dt * (c.alerte ? 6 : 2.2)); c.al += ((c.alerte ? 1 : 0) - c.al) * Math.min(1, dt * 5); c.ag += ((c.agite ? 1 : 0) - c.ag) * Math.min(1, dt * 3);
        if (c.joue && !c.alerte) {   // deux faons se poursuivent : une course, un arrêt, demi-tour
          const j = c.joue; j.t += dt; if (j.pause > 0) { j.pause -= dt; if (j.pause <= 0) { j.dir = -j.dir; c.dir = j.dir; c.m.tourner('profil', j.dir); c.m.jouer('bete galop', { cadence: 2.2, amplitude: 0.9 }, 0.16); } }
          else if (j.t > 0) { if (!j.lance) { j.lance = true; c.m.jouer('bete galop', { cadence: 2.2, amplitude: 0.9 }, 0.16); } c.x += j.dir * 520 * dt; if ((j.dir > 0 && c.x > j.b) || (j.dir < 0 && c.x < j.a)) { j.pause = 0.7 + Math.random() * 1.1; c.m.jouer('bete repos', { alerte: 0.3 }, 0.22); } }
        } else if (c.joue && c.joue.lance) { c.joue = null; c.m.jouer('bete repos', {}, 0.25); }
        if (!c.joue || !c.joue.lance) c.m.parametres({ broute: Math.max(c.broute, 0.62 * (c.sal || 0)), alerte: c.al * (1 - (c.sal || 0)), agite: c.ag * (1 - (c.sal || 0)) });
        c.sal = (c.sal || 0) + ((c.salue ? 1 : 0) - (c.sal || 0)) * Math.min(1, dt * 3.2);
      }
      c.m.maj(dt);
    }
    if (roi) majRoi(dt);
    gloire += ((roi && roi.alpha > 0 && ['roi', 'voix'].includes(sc.etat) && !(roi.etat === 'fuit') ? 1 : 0) - gloire) * Math.min(1, dt * 0.9); majPoussieres(dt); cadreA += ((['dos', 'roi', 'voix'].includes(sc.etat) ? 1 : 0) - cadreA) * Math.min(1, dt * 1.6);
  }
  // l'ombre tombe sur la clairière quand il arrive ; il reste seul dans la lumière
  let gloire = 0;
  function creerRoi() {
    const M = N.MOD['Roi cerf'], m = variante(M, 'roi', '#cfd8b0', 0.1).creer({ vue: 'profil', regard: -1 }); m.tourner('profil', -1); m.flip.t = 1; m.jouer('bete pas', { cadence: 0.72 }, 0);
    roi = { pas: 0, m, x: placeU(1.0, 0.44), plan: 0.44, taille: TAILLES['Roi cerf'], ech: TAILLES['Roi cerf'] / M.hauteur, etat: 'arrive', va: true, cible: placeU(0.635, 0.44), alpha: 0, face: 0, agite: false }; son.jouer('hurle', 0.15);
  }
  function majRoi(dt) {
    const r = roi, m = r.m;
    if (r.etat === 'arrive') { r.alpha = Math.min(1, r.alpha + dt * 0.6); const dx = r.cible - r.x; if (Math.abs(dx) > 12) { r.x += Math.sign(dx) * 268 * dt; r.pas += 268 * dt; if (r.pas > 210) { r.pas = 0; son.jouer('lourd', 0.4); cam.secouer(0.1); r.traces = (r.traces || []).concat([{ x: r.x - 60, t: 0 }]); } } else if (r.va) { r.va = false; m.jouer('bete repos', { alerte: 0.6 }, 0.45); } }
    else if (r.etat === 'la') { r.tl = (r.tl || 0) + dt; r.face = sm((r.tl - 1.5) / 0.32) * (1 - sm((r.tl - 5.4) / 0.28)); m.parametres({ alerte: 0.6, agite: r.agite ? 0.35 : 0, face: r.face }); }
    else if (r.etat === 'regarde') {   // la harde file ; lui reste, tourne la tête vers elle, la regarde… puis s'en va le dernier
      r.tr += dt; r.face = sm((r.tr - 0.9) / 0.32) * (1 - sm((r.tr - 4.1) / 0.28)); m.parametres({ alerte: 0.8, agite: 0, face: r.face });
      if (r.tr > 5.0) { r.etat = 'fuit'; r.tb = 0; r.v = 0; son.jouer('hurle', 0.12); m.jouer('bete galop', { cadence: 1.45 }, 0.25); m.phase = 0; }
    } else if (r.etat === 'fuit') {   // il s'élance, et franchit la clairière d'un bond immense, au ralenti
      r.tb += dt; const saut = r.tb > 0.75 && r.tb < 2.35, k = saut ? 0.62 : 1; r.v = Math.min(1, r.v + dt * 1.8); r.x -= 1700 * r.v * k * dt;
      if (saut) { if (!r.bond) { r.bond = true; m.jouer('bete bond', { u: 0 }, 0.12); N.bruit('voix fae', 0.12, 0.4); } const u = (r.tb - 0.75) / 1.6; m.parametres({ u }); r.haut = Math.sin(u * Math.PI) * 430; if (Math.random() < dt * 60) part.emettre('etincelle', cam.x + rv(r.x, r.plan) + (Math.random() - 0.5) * 260, solPlan(r.plan) - r.haut * r.plan - 160 + (Math.random() - 0.5) * 240, 1, { vitesse: 50, vie: 1.6, couleur: '#ffe6a0', gravite: 50 }); }
      else if (r.bond && !r.pose) { r.pose = true; r.haut = 0; m.jouer('bete galop', { cadence: 1.45 }, 0.14); m.phase = 0.2; cam.secouer(0.4); son.jouer('lourd', 0.9); for (let i = 0; i < 8; i++) poussiere(rv(r.x, r.plan) + cam.x + (i - 4) * 30, solPlan(r.plan), 0.5); }
      if (rv(r.x, r.plan) < -900) r.alpha = 0;
    }
    if (r.traces) { for (const q of r.traces) q.t += dt; r.traces = r.traces.filter(q => q.t < 5); }
    m.maj(dt);
  }
  // ---- nuages de poussière et de feuilles sous les sabots : des taches douces, jamais des ronds nets
  const POUSS = []; let TACHEP = null;
  function poussiere(x, y, k) { if (POUSS.length < 90) POUSS.push({ x, y: y - 6, k, t: 0, vie: 0.9 + Math.random() * 0.7, vx: 40 + Math.random() * 90, r: 40 + Math.random() * 50, a: 0.16 + Math.random() * 0.14 }); }
  function majPoussieres(dt) { for (let i = POUSS.length - 1; i >= 0; i--) { const q = POUSS[i]; q.t += dt; q.x += q.vx * dt; q.y -= 26 * dt * q.k; if (q.t > q.vie) POUSS.splice(i, 1); } }
  function dessinerPoussieres(a, b) {
    if (!POUSS.length) return; if (!TACHEP) { TACHEP = document.createElement('canvas'); TACHEP.width = 128; TACHEP.height = 128; const g = TACHEP.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(158,142,110,0.9)'); gr.addColorStop(0.5, 'rgba(150,136,106,0.35)'); gr.addColorStop(1, 'rgba(150,136,106,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    ctx.save(); for (const q of POUSS) { if (q.k < a || q.k >= b) continue; const u = q.t / q.vie, r = q.r * q.k * (0.7 + 1.6 * u); ctx.globalAlpha = q.a * (1 - u) * Math.min(1, u * 8); ctx.drawImage(TACHEP, q.x - cam.x - r, cam.sy(q.y) - r * 0.62, r * 2, r * 1.24); } ctx.restore();
  }
  // ---- le sol qui s'enfonce vers le fond de la forêt (clairière, et passage de la grande fuite) : mousse et feuilles, perdu dans la brume
  const SOLS = {};
  function solProfond(cle, X0, X1, k0) {
    const PL = 0.6, HS = 340;
    if (!SOLS[cle]) {
      const Wc = Math.ceil((X1 - X0) / 2), Hc = Math.ceil(HS / 2), c = SOLS[cle] = document.createElement('canvas'); c.width = Wc; c.height = Hc; const g = c.getContext('2d');
      const poser = (nom, sx, sy, a, mode) => { const t = N.IMG[nom]; if (!t) return; const p = g.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix([sx, 0, 0, sy, 0, 0])); g.globalAlpha = a; g.globalCompositeOperation = mode || 'source-over'; g.fillStyle = p; g.fillRect(0, 0, Wc, Hc); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
      poser('tex feuilles', 0.24, 0.11, 1); poser('tex herbe seche', 0.4, 0.16, 0.55);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#7d9563'; g.fillRect(0, 0, Wc, Hc); g.globalCompositeOperation = 'source-over';
      // plaques de mousse et creux d'ombre, étirés par la perspective (plus plats et plus serrés au fond)
      const rs = hasard(4141 + Math.round(X0)); for (let i = 0; i < 260; i++) { const v = Math.pow(rs(), 1.4), y = Hc * (0.1 + 0.9 * v), rx = (26 + rs() * 90) * (0.35 + v), ry = rx * (0.07 + 0.1 * v), x = rs() * Wc, cl2 = rs() < 0.55; g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx), a = (cl2 ? 0.34 : 0.4) * (0.5 + rs() * 0.5); gr.addColorStop(0, cl2 ? `rgba(104,134,58,${a})` : `rgba(20,28,16,${a})`); gr.addColorStop(1, cl2 ? 'rgba(104,134,58,0)' : 'rgba(20,28,16,0)'); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }
      let gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, 'rgba(160,184,164,0.95)'); gr.addColorStop(0.22, 'rgba(140,164,136,0.6)'); gr.addColorStop(0.6, 'rgba(70,86,56,0.15)'); gr.addColorStop(1, 'rgba(16,20,12,0.5)'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
      g.globalCompositeOperation = 'destination-in'; gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.2, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
      gr = g.createLinearGradient(0, 0, Wc, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.1, 'rgba(0,0,0,1)'); gr.addColorStop(0.9, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
    }
    const xa = rv(X0, PL), xb = rv(X1, PL), y = cam.sy(SOL - 310); if (xb < 0 || xa > W / cam.z) return;
    ctx.save(); ctx.globalAlpha = k0; ctx.drawImage(SOLS[cle], xa, y, xb - xa, cam.sy(SOL + 30) - y); ctx.restore();
  }
  // ---- décor de la clairière : arbres, rochers, touffes et la harde, tous triés par profondeur
  const VOILES = new Map();
  function voile(nom, n) {   // image du décor voilée par la brume (n de 0 à 5), une fois pour toutes
    const cle = nom + '|' + n; if (VOILES.has(cle)) return VOILES.get(cle); const im = N.IMG[nom] || F.IMG[nom]; if (!im) return null;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, `rgba(14,26,22,${0.5 + n * 0.05})`); gr.addColorStop(1, `rgba(14,26,22,${0.24 + n * 0.03})`); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#5f7d6e'; g.globalAlpha = 0.05 + n * 0.085; g.fillRect(0, 0, c.width, c.height);
    if (nom === 'grand chene tronc') { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; const gh = g.createLinearGradient(0, 0, 0, c.height * 0.45); gh.addColorStop(0, 'rgba(0,0,0,1)'); gh.addColorStop(0.35, 'rgba(0,0,0,0.75)'); gh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gh; g.fillRect(0, 0, c.width, c.height * 0.45); const gb = g.createLinearGradient(0, c.height * 0.93, 0, c.height * 0.985); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gb; g.fillRect(0, c.height * 0.93, c.width, c.height * 0.07); }   // le haut du tronc se perd dans l'ombre de la canopée, le bas dans la mousse
    VOILES.set(cle, c); return c;
  }
  const nivPlan = (p) => Math.max(0, Math.min(5, Math.round((0.86 - p) / 0.105)));
  const DECORC = [];
  {
    for (const [u, p, n, hh, m] of [[0.0, 0.7, 'grand chene tronc', 1750, 0], [0.29, 0.38, 'grand chene tronc', 1650, 1], [0.6, 0.36, 'grand chene tronc', 1750, 0], [0.76, 0.42, 'arbre noueux', 1150, 1], [0.995, 0.62, 'arbre noueux', 1500, 0], [0.18, 0.41, 'arbre mort 01', 900, 0], [1.25, 0.4, 'grand chene tronc', 1700, 1], [-0.3, 0.45, 'grand chene tronc', 1700, 0], [-0.55, 0.6, 'arbre noueux', 1500, 1], [1.6, 0.55, 'arbre noueux', 1400, 0]]) DECORC.push({ x: placeU(u, p), plan: p, nom: n, hh, miroir: !!m, arbre: true });
    const rs = hasard(1515), NT = ['fougere 02', 'touffe mousse', 'fougere 03', 'roche herbe 01', 'buisson 05', 'fougere touffe 01', 'roche mousse 01', 'buisson 06', 'fougere 02', 'fougere 03', 'souche 06'];
    for (let i = 0; i < 120; i++) { const p = 0.36 + 0.58 * Math.pow(rs(), 0.8), n = NT[Math.floor(rs() * NT.length)]; DECORC.push({ x: SC.x + 500 + (rs() - 0.5) * 7200 / (0.6 + p * 0.4), plan: p, nom: n, hh: { 'souche 06': 190, 'roche mousse 01': 120, 'roche herbe 01': 110, 'buisson 05': 105, 'buisson 06': 100 }[n] * (0.75 + rs() * 0.5) || 78 + rs() * 62, miroir: rs() < 0.5 }); }
  }
  function dessinerDecorC(d, a, xs) {
    const c = voile(d.nom, nivPlan(d.plan)); if (!c) return; const hh = d.hh * d.plan * (d.arbre ? 1.25 : 1), ww = hh * c.width / c.height, x = xs === undefined ? rv(d.x, d.plan) : xs; if (x + ww < -60 || x - ww > W / cam.z + 60) return;
    const gros = d.nom === 'grand chene tronc', y = cam.sy(solPlan(d.plan)) + hh * (gros ? 0.075 : d.arbre ? 0.035 : 0.09);
    N.ombre(x, y - hh * (d.arbre ? 0.02 : 0.06), ww * (d.arbre ? 1.3 : 1.1), 0.7 * a);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); if (d.miroir) ctx.scale(-1, 1); ctx.drawImage(c, -ww / 2, -hh, ww, hh); ctx.restore();
    if (d.arbre) for (const [dx, n, k] of gros ? [[-0.44, 'touffe mousse', 1.1], [-0.2, 'fougere 02', 1.2], [0.42, 'fougere 03', 1.2], [0.2, 'touffe mousse', 1.25], [0.02, 'fougere touffe 01', 1.1]] : [[-0.42, 'fougere 02', 1], [0.38, 'touffe mousse', 0.9], [0.05, 'fougere 03', 0.8]]) { const t = voile(n, nivPlan(d.plan)); if (!t) continue; const h2 = 120 * k * d.plan, w2 = h2 * t.width / t.height; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(t, x + dx * (gros ? ww : Math.min(ww, 420 * d.plan)) - w2 / 2, cam.sy(solPlan(d.plan)) - h2 + 22 * d.plan, w2, h2); ctx.restore(); }
  }
  function dessinerCerf(c) {
    if (c.alpha <= 0) return; const x = rv(c.x, c.plan), y = cam.sy(solPlan(c.plan)), k = c.ech * c.plan, l = c.taille * c.plan * 1.05; if (x < -700 || x > W / cam.z + 700) return;
    ombreBete(x, y, l, c.alpha); c.m.dessiner(ctx, x, y, k, { base: N.base(), opacite: c.alpha });
  }
  function dessinerRoi(r) {
    if (r.alpha <= 0) return; const x = rv(r.x, r.plan), ySol = cam.sy(solPlan(r.plan)), haut = (r.haut || 0) * r.plan, y = ySol - haut, k = r.ech * r.plan, hh = r.taille * r.plan; if (x < -800 || x > W / cam.z + 800) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // là où il pose le sabot, la mousse s'allume un instant
    for (const q of r.traces || []) { const qx = rv(q.x, r.plan), a = Math.min(1, q.t * 3) * Math.pow(1 - q.t / 5, 1.5), R = 90; ctx.save(); ctx.translate(qx, ySol + 6); ctx.scale(1, 0.26); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(255,232,150,${0.55 * a})`); g.addColorStop(1, 'rgba(200,230,140,0)'); ctx.fillStyle = g; ctx.fillRect(-R, -R, R * 2, R * 2); ctx.restore(); }
    // la lumière qui l'accompagne : la canopée s'ouvre au-dessus de lui, de larges faisceaux doux tombent et respirent ; une gloire dorée derrière
    const gy = y - hh * 0.66, R2 = hh * 1.7; if (gloire > 0.01) { const im = faisceau(); for (const [dx, an, w2, a] of [[-40, 0.16, 520, 0.6], [90, 0.24, 300, 0.75], [-190, 0.1, 260, 0.45], [230, 0.3, 380, 0.4]]) { ctx.save(); ctx.globalAlpha = a * gloire * r.alpha * (0.82 + 0.18 * Math.sin(N.temps * 0.6 + dx)); ctx.translate(x + dx, ySol + 20); ctx.rotate(an); ctx.drawImage(im, -w2 / 2, -hh * 3.1, w2, hh * 3.3); ctx.restore(); } }
    const g = ctx.createRadialGradient(x, gy, 0, x, gy, R2); g.addColorStop(0, `rgba(255,238,176,${(0.46 * r.alpha).toFixed(3)})`); g.addColorStop(0.4, `rgba(222,232,160,${(0.18 * r.alpha).toFixed(3)})`); g.addColorStop(1, 'rgba(214,232,160,0)'); ctx.fillStyle = g; ctx.fillRect(x - R2, gy - R2, R2 * 2, R2 * 2); ctx.restore();
    ombreBete(x, ySol, hh * 0.8 * (1 - 0.4 * Math.min(1, (r.haut || 0) / 430)), r.alpha); r.m.dessiner(ctx, x, y, k, { base: N.base(), opacite: r.alpha });
    // des grains d'or qui tournent autour de ses bois
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const an = N.temps * (0.25 + 0.02 * (i % 5)) + i * 2.4, rr = hh * (0.3 + 0.5 * ((i * 0.618) % 1)), px = x + Math.cos(an) * rr, py = y - hh * 0.85 + Math.sin(an * 1.3 + i) * rr * 0.45, a = r.alpha * (0.4 + 0.4 * Math.sin(N.temps * 2.1 + i * 1.7)); if (a <= 0) continue; ctx.fillStyle = `rgba(255,236,160,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, 1.4 + (i % 3) * 0.7, 0, 6.28); ctx.fill(); ctx.fillStyle = `rgba(255,236,160,${(a * 0.12).toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, 9, 0, 6.28); ctx.fill(); } ctx.restore();
  }
  const SPORES = []; { const rs = hasard(1414); for (let i = 0; i < 90; i++) SPORES.push({ x: SC.x - 1800 + rs() * 5200, y: SOL - 80 - rs() * 1100, p: 0.4 + rs() * 0.6, ph: rs() * 6.28, k: 1 + rs() * 2.5 }); }
  const H2V = () => N.H / cam.z + 160;
  function dessinerClairiere() {
    if (!N.vis(SC.x - 2800, SC.x + 4000)) return;
    const k0 = cl(1.25 - Math.abs(cam.x + W / cam.z / 2 - (SC.x + 520)) / 2600, 0, 1); if (k0 <= 0) return;
    solProfond('clairiere', SC.x - 4200, SC.x + 5400, k0);
    // la brume dorée au fond, sous les arbres
    for (let i = 0; i < 5; i++) Z.brumeTache(rv(SC.x - 1500 + i * 1100, 0.4), cam.sy(SOL - 285), 1500, 190, 0.24 * k0);
    const L = DECORC.concat(harde); if (roi) L.push(roi); L.sort((a, b) => a.plan - b.plan);
    let rayons = false;
    for (const e of L) {
      if (!rayons && e.plan > 0.5) { rayons = true; const im = faisceau(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = rv(SC.x - 900 + i * 650, 0.5), w2 = 420 + (i % 3) * 190; ctx.save(); ctx.globalAlpha = Math.max(0, (0.24 + 0.1 * Math.sin(N.temps * 0.4 + i * 1.9)) * k0 * (1 - 0.6 * gloire)); ctx.translate(x + 200, cam.sy(SOL - 90)); ctx.rotate(0.22); ctx.drawImage(im, -w2 / 2, -1500, w2, 1560); ctx.restore(); } ctx.restore(); dessinerPoussieres(0, 0.45); }
      if (e.nom && !e.m) dessinerDecorC(e, k0); else if (e === roi) { if (gloire > 0.01) { ctx.fillStyle = `rgba(4,14,12,${(0.46 * gloire).toFixed(3)})`; ctx.fillRect(-20, cam.sy(cam.y) - 60, W / cam.z + 40, H2V()); } dessinerRoi(e); } else dessinerCerf(e);
    }
    dessinerPoussieres(0.45, 0.78);
    ctx.save(); ctx.globalAlpha = k0; ctx.globalCompositeOperation = 'lighter';
    for (const sp of SPORES) { const x = rv(sp.x + Math.sin(N.temps * 0.3 + sp.ph) * 40, sp.p), y = cam.sy(sp.y + Math.sin(N.temps * 0.5 + sp.ph) * 30), a = 0.35 + 0.35 * Math.sin(N.temps * 1.3 + sp.ph); ctx.fillStyle = `rgba(230,255,190,${(a * 0.8).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, sp.k, 0, 6.28); ctx.fill(); ctx.fillStyle = `rgba(230,255,190,${(a * 0.07).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, sp.k * 5, 0, 6.28); ctx.fill(); }
    ctx.restore();
  }
  // au tout premier plan de la scène : fougères et branches sombres et floues dans les coins (elles regardent la clairière depuis le sous-bois)
  let CADRE = null;
  function dessinerCadre() {
    if (cadreA < 0.02) return;
    if (!CADRE) { CADRE = ['fougere 02', 'buisson 04', 'fougere 03', 'branche mousse 02'].map(n => { const im = F.IMG[n] || N.IMG[n]; if (!im) return null; const w = 260, c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * im.height / im.width); const g = c.getContext('2d'); g.filter = 'blur(3px)'; g.drawImage(im, 8, 8, c.width - 16, c.height - 16); g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,13,9,0.88)'; g.fillRect(0, 0, c.width, c.height); return c; }); }
    const bal = Math.sin(N.temps * 0.8) * 0.012; ctx.save(); ctx.globalAlpha = cadreA;
    for (const [i, x, y, w2, rot, m] of [[0, -40, 1110, 760, 0.12, 0], [1, 1840, 1150, 900, -0.04, 1], [2, 1560, 1140, 560, -0.1, 0], [3, 1720, 60, 900, 0.1, 1], [3, 60, -10, 760, -0.06, 0]]) { const c = CADRE[i]; if (!c) continue; const h2 = w2 * c.height / c.width; ctx.save(); ctx.translate(x, y + (1 - cadreA) * (y > 500 ? 200 : -200)); ctx.rotate(rot + bal * (m ? -1 : 1)); if (m) ctx.scale(-1, 1); ctx.drawImage(c, -w2 / 2, y > 500 ? -h2 : -h2 * 0.5, w2, h2); ctx.restore(); }
    ctx.restore();
  }

  // ============================================================ LES ANIMAUX QUI FUIENT, PUIS LA GRANDE FUITE DES CERFS
  // 22 déc. : trois couloirs. Au fond (plans 0,5 à 0,75), dans la brume ; juste derrière elle (0,92) ; devant (1,3), silhouettes floues.
  // Quelques cerfs arrivent droit sur elle et la franchissent d'un bond.
  const fuyards = []; let prochain = 0;
  // 22 déc. (2) : la pente du sol dépend de l'endroit. Dans la prairie de la grande fuite, il s'enfonce loin ; ailleurs, les bêtes courent juste derrière le chemin (elles semblaient voler devant les troncs)
  const enPrairie = () => cl(1.5 - Math.abs(cam.x + W / cam.z / 2 - (DB.x + 200)) / 1500, 0, 1);
  const yPlan = (p) => p <= 1 ? SOL - (1 - p) * (70 + 310 * enPrairie()) : SOL + (p - 1) * 330;
  function lancerFuyard(espece, plan, o) {
    o = o || {}; const M = N.MOD[espece]; if (!M) return;
    const V = pourPlan(M, plan), m = V.creer({ vue: 'profil', regard: -1 }); m.tourner('profil', -1); m.flip.t = 1;
    const taille = TAILLES[espece] * (o.taille || 1), petit = espece === 'Lapin';
    m.jouer(petit ? 'lapin bond' : 'bete galop', { cadence: petit ? 2.5 : (o.cadence || { Cerf: 1.8, Biche: 1.95, Faon: 2.3, Sanglier: 2.5, Renard: 2.5, Loup: 2.2, Blaireau: 2.7 }[espece] || 2) * (0.95 + Math.random() * 0.1), cri: o.cri }, 0); m.phase = Math.random() * 6.28;
    fuyards.push({ m, espece, plan, taille, ech: taille / M.hauteur, x: cam.x + (plan < 1 ? (W / cam.z * 0.5 + (W / cam.z * 0.5 + 420) / plan) : W / cam.z + 460) + Math.random() * 260, v: o.v || 760 + Math.random() * 260, saut: o.saut, sr: 300 + Math.random() * 60 });
  }
  // position à l'écran d'un fuyard : la même parallaxe que la clairière (rendez-vous au centre de l'image)
  const xF = (f) => { const c = W / cam.z / 2; return c + (f.x - cam.x - c) * f.plan; };
  function majFuyards(dt) {
    const h = N.h;
    if (h.x > FU.x0 && h.x < FU.x1 && !N.dialogue) {
      prochain -= dt; const u = cl((h.x - FU.x0) / (FU.x1 - FU.x0), 0, 1);
      if (prochain <= 0) {
        prochain = 2.4 - 1.7 * u + Math.random() * 0.6;
        lancerFuyard(N.choisir(['Lapin', 'Lapin', 'Renard', 'Sanglier', 'Lapin', 'Blaireau']), Math.random() < 0.5 ? 0.93 : 0.7 + Math.random() * 0.12, { v: 620 + 260 * u + Math.random() * 160 });
        if (u > 0.4 && Math.random() < 0.5) lancerFuyard(N.choisir(['Biche', 'Cerf', 'Biche']), 0.62 + Math.random() * 0.12, { v: 1150 });
        if (Math.random() < 0.3) Z.betes.push(Z.B.creer({ t: 'nuee', x: h.x + 900, n: 6, espece: N.choisir(['pie', 'pigeon', 'hirondelle']) }));
      }
    }
    for (const f of fuyards) {
      f.x -= f.v * dt;
      if (f.saut) {   // le bond par-dessus elle : appel, suspension, réception
        const d = f.x - h.x, R = 430; if (!f.bond && d < R && d > -R) { f.bond = true; f.m.jouer('bete bond', { u: 0 }, 0.1); }
        if (f.bond && !f.fait) { f.u = cl((R - d) / (2 * R), 0, 1); f.m.parametres({ u: f.u }); f.haut = Math.sin(f.u * Math.PI) * f.sr; if (d <= -R) { f.fait = true; f.haut = 0; f.m.jouer('bete galop', { cadence: 1.9 }, 0.12); f.m.phase = 0.2; for (let i = 0; i < 4; i++) poussiere(f.x + i * 24, SOL, 1); son.jouer('lourd', 0.5); } }
      }
      if (!f.haut && f.espece !== 'Lapin' && Math.random() < dt * (f.plan > 0.85 ? 13 : 6)) poussiere(xF(f) + cam.x + 30, yPlan(f.plan), f.plan);
      f.m.maj(dt);
    }
    for (let i = fuyards.length - 1; i >= 0; i--) if (xF(fuyards[i]) < -900) fuyards.splice(i, 1);
  }
  function dessinerFuyard(f) {
    const x = xF(f), y = cam.sy(yPlan(f.plan)), k = f.ech * f.plan, haut = (f.haut || 0); if (x > W / cam.z + 900) return;
    if (f.plan <= 1.05) { const kO = 1 - 0.6 * haut / 330; ombreBete(x, y, f.taille * f.plan * (f.espece === 'Lapin' ? 1.2 : 1.1) * kO, 0.9 * kO); }
    f.m.dessiner(ctx, x, y - haut, k, { base: N.base() });
  }
  /** les bêtes juste derrière elle (devant = faux) ou au tout premier plan (devant = vrai) ; celles du fond sont dessinées avec la prairie */
  function dessinerFuyards(devant) { for (const f of fuyards.filter(f => f.plan >= 0.9 && (f.plan > 1.05) === devant).sort((a, b) => a.plan - b.plan)) dessinerFuyard(f); }
  const db = { etat: 'avant', t: 0, n: 0 };
  // le déroulé de la grande fuite : d'abord les petits, puis la harde, les sauts par-dessus elle, le gros de la troupe, et les derniers
  const VAGUES = [];
  { const rs = hasard(2222), aj = (t, e, p, o) => VAGUES.push([t, e, p, o || {}]);
    for (let i = 0; i < 6; i++) aj(rs() * 1.1, ['Lapin', 'Lapin', 'Renard', 'Lapin', 'Blaireau', 'Lapin'][i], i % 2 ? 0.94 : 0.74);
    for (let i = 0; i < 9; i++) aj(0.5 + i * 0.55 + rs() * 0.3, ['Biche', 'Cerf', 'Biche', 'Faon', 'Cerf', 'Biche', 'Loup', 'Cerf', 'Biche'][i], 0.5 + rs() * 0.2, { v: 1250 + rs() * 300 });
    for (let i = 0; i < 9; i++) aj(0.9 + i * 0.6 + rs() * 0.25, ['Biche', 'Sanglier', 'Cerf', 'Faon', 'Loup', 'Biche', 'Sanglier', 'Cerf', 'Renard'][i], 0.9 + rs() * 0.05, { v: 1250 + rs() * 250 });
    for (const [t, e] of [[1.0, 'Cerf'], [2.5, 'Biche'], [4.0, 'Cerf']]) aj(t, e, 1, { saut: true, v: 1300 });
    for (let i = 0; i < 5; i++) aj(1.5 + i * 0.95 + rs() * 0.3, ['Biche', 'Cerf', 'Cerf', 'Biche', 'Cerf'][i], 1.32 + rs() * 0.12, { v: 1500 + rs() * 200, taille: 1.0 });
    for (let i = 0; i < 4; i++) aj(5.5 + i * 0.35, ['Lapin', 'Faon', 'Biche', 'Lapin'][i], i % 2 ? 0.93 : 0.66, { v: 1050 });
    VAGUES.sort((a, b) => a[0] - b[0]); }
  function majDebandade(dt) {
    const h = N.h;
    if (db.etat === 'avant' && h.x >= DB.x && h.etat === 'libre' && h.auSol) {
      db.etat = 'grondement'; db.t = 0; N.bruit('cerfs grande fuite', 0.95); N.cine(); N.tourner(1); N.clip('garde', {}, 0.2); h.m.expression('peur'); N.musique('combat', 0.42, 1.5); N.voix(0.2);
      if (N.fee) { N.fee.etat = 'cine'; N.fee.cible = { x: h.x - 150, y: h.y - 270, vitesse: 4 }; }
    }
    if (db.etat === 'grondement') {
      db.t += dt; cam.trauma = Math.max(cam.trauma, 0.18 + Math.min(0.22, db.t * 0.12)); if (Math.random() < dt * 6) son.jouer('lourd', 0.4);
      if (db.t > 1.6 && !db.p) { db.p = true; N.pense.dire(N.PE.notreDirection, { expression: 'peur', apres: () => { db.etat = 'fuite'; db.t = 0; } }); }
    } else if (db.etat === 'fuite') {
      db.t += dt; cam.trauma = Math.max(cam.trauma, 0.42); if (Math.random() < dt * 10) son.jouer('lourd', 0.6);
      while (db.n < VAGUES.length && db.t > VAGUES[db.n][0]) { const [, e, p, o] = VAGUES[db.n++]; lancerFuyard(e, p, Object.assign({ v: 1100 }, o)); if (db.n % 9 === 4) Z.betes.push(Z.B.creer({ t: 'nuee', x: h.x + 600 + Math.random() * 400, n: 8, espece: N.choisir(['pie', 'pigeon', 'hirondelle']) })); }
      // elle se protège quand un cerf bondit au-dessus d'elle
      const dessus = fuyards.some(f => f.saut && !f.fait && Math.abs(f.x - h.x) < 620); if (dessus !== !!db.baisse) { db.baisse = dessus; N.clip(dessus ? 'protege' : 'garde', {}, 0.16); }
      if (db.t > 8.4 && !fuyards.length) {
        db.etat = 'fini'; N.clip('repos', {}, 0.3); N.libre(); h.m.expression('inquietude'); N.musique('magique', 0.3, 4);
        if (N.fee) { N.fee.etat = 'suit'; N.fee.cible = null; }
        N.plusTard(0.8, () => N.pense.dire(N.PE.quelqueChose, { expression: 'inquietude' }));
      }
    }
  }
  // la prairie de la grande fuite : arbres au fond, touffes et rochers, triés par profondeur avec les bêtes du fond
  const DECORF = [];
  {
    const rs = hasard(3131), aj = (dx, p, n, hh, m) => DECORF.push({ x: DB.x + 200 + dx / p, plan: p, nom: n, hh, miroir: !!m, arbre: true });
    aj(-1150, 0.42, 'grand chene tronc', 1500, 0); aj(-420, 0.38, 'arbre mort 02', 950, 0); aj(330, 0.4, 'grand chene tronc', 1600, 1); aj(900, 0.5, 'arbre noueux', 1250, 1); aj(-1750, 0.55, 'arbre noueux', 1300, 0); aj(1600, 0.42, 'grand chene tronc', 1500, 0); aj(-760, 0.6, 'arbre mort 01', 900, 1);
    const NT = ['fougere 02', 'touffe mousse', 'fougere 03', 'roche herbe 01', 'buisson 05', 'fougere touffe 01', 'roche mousse 01', 'souche 06'];
    for (let i = 0; i < 90; i++) { const p = 0.37 + 0.52 * Math.pow(rs(), 0.8), n = NT[Math.floor(rs() * NT.length)]; DECORF.push({ x: DB.x + 200 + (rs() - 0.5) * 6200 / (0.6 + p * 0.4), plan: p, nom: n, hh: { 'souche 06': 180, 'roche mousse 01': 110, 'roche herbe 01': 105, 'buisson 05': 95 }[n] * (0.75 + rs() * 0.5) || 74 + rs() * 56, miroir: rs() < 0.5 }); }
    DECORF.sort((a, b) => a.plan - b.plan);
  }
  function solFuite() { const c = cam.x + W / cam.z / 2, k0 = cl(1.5 - Math.abs(c - (DB.x + 200)) / 1500, 0, 1); if (k0 > 0) { solProfond('fuite', DB.x - 3600, DB.x + 4000, k0); for (let i = 0; i < 4; i++) Z.brumeTache(rv(DB.x - 1200 + i * 900, 0.45), cam.sy(SOL - 270), 1400, 180, 0.22 * k0); }
    const loin = fuyards.filter(f => f.plan < 0.9).sort((a, b) => a.plan - b.plan); let i = 0;
    if (k0 > 0) for (const d of DECORF) { while (i < loin.length && loin[i].plan < d.plan) dessinerFuyard(loin[i++]); dessinerDecorC(d, k0); }
    while (i < loin.length) dessinerFuyard(loin[i++]);
  }


  // ============================================================ LA BIFURCATION : NOMÈNE S'EN VA PAR UN AUTRE SENTIER
  const bif = { etat: 'avant', t: 0 };
  Z.actions = {
    bifurcation(fini) { const h = N.h; N.marcherVers(BF.x, () => { N.tourner(1); const f = N.fee; if (f) { f.etat = 'cine'; f.cible = { x: BF.x + 260, y: SOL - 380, vitesse: 2.5 }; f.m.tourner('profil', -1); } N.plusTard(0.8, fini); }); void h; },
    envol(fini) { const f = N.fee; bif.etat = 'envol'; bif.t = 0; if (f) { f.m.jouer('fee salue', {}, 0.2); N.bruit('voix fae', 0.4, 1.2); } N.plusTard(1.2, () => { if (f) { f.m.tourner('profil', 1); f.m.jouer('fee vole', {}, 0.2); } }); N.plusTard(1.2, fini); },
  };
  function majBif(dt) {
    const h = N.h;
    if (bif.etat === 'avant' && h.x >= BF.x - 60 && h.etat === 'libre' && h.auSol && N.fee && N.etat.nomene) { bif.etat = 'dialogue'; N.dialoguer('adieux', () => { N.libre(); N.plusTard(2.5, () => N.pense.dire(N.PE.seule, { expression: 'tristesse' })); }); }
    if (bif.etat === 'envol') {   // elle s'envole le long du sentier, vers le fond, et disparaît dans la brume
      bif.t += dt; const f = N.fee; if (!f) return; const u = sm((bif.t - 1.2) / 3.4);
      if (bif.t > 1.2) { f.etat = 'cine'; f.cible = null; f.x = BF.x + 260 + u * 790; f.y = SOL - 380 + u * 40 + Math.sin(bif.t * 3) * 14; f.prof = u * 0.8; f.alpha = 1 - sm((bif.t - 3) / 1.6); }
      if (bif.t > 4.8) { f.etat = 'parti'; N.etat.nomene = false; bif.etat = 'fini'; }
    }
  }
  // 22 déc. : la bifurcation est construite comme la clairière, en vraie profondeur : le sol de mousse s'enfonce dans la brume, le sentier est
  // découpé en tranches qui défilent chacune à la vitesse de leur distance, arbres et buissons le bordent en rapetissant ; une lumière dorée au bout.
  const HP = 300, XP = 620;   // hauteur du sentier à l'écran, et son milieu par rapport à BF.x
  let CHEM = null; const ITEMS = [];
  function preparerSentier() {
    const im = N.IMG['chemin terre face'], w = 1100, hh = HP; CHEM = document.createElement('canvas'); CHEM.width = w; CHEM.height = hh; const g = CHEM.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, hh);
    const d = g.getImageData(0, 0, w, hh).data, bord = []; for (let y = 0; y < hh; y++) { let a = -1, b = -1; for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 90) { if (a < 0) a = x; b = x; } bord.push(a < 0 ? null : [a, b]); }
    // teinte : terre brune et feuilles, bords mangés par l'herbe, le loin voilé
    g.globalCompositeOperation = 'source-atop'; const tex = N.IMG['tex feuilles']; if (tex) { const p = g.createPattern(tex, 'repeat'); p.setTransform(new DOMMatrix([0.3, 0, 0, 0.13, 0, 0])); g.globalAlpha = 0.5; g.fillStyle = p; g.fillRect(0, 0, w, hh); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8f8468'; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, w, hh); g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(206,204,160,0.85)'); gr.addColorStop(0.35, 'rgba(170,176,134,0.35)'); gr.addColorStop(1, 'rgba(26,24,14,0.42)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
    g.globalCompositeOperation = 'destination-out'; const rs = hasard(6161); for (let y = 0; y < hh; y += 2) { const b = bord[y]; if (!b) continue; const k = 0.25 + 0.75 * y / hh; for (const x of b) { const r = (6 + rs() * 16) * k, gg = g.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, 'rgba(0,0,0,0.75)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gg; g.fillRect(x - r, y - r, r * 2, r * 2); } }
    g.globalCompositeOperation = 'source-over';
    const aj = (v, cote, n, h2, ec, m, arbre) => { const y = Math.round((1 - v) * (hh - 1)), b = bord[Math.min(hh - 1, Math.max(4, y))] || [w * 0.8, w * 0.85]; ITEMS.push({ plan: 1 - v * HP / 380, dx: (cote < 0 ? b[0] : b[1]) - w / 2 + cote * ec, nom: n, hh: h2, miroir: !!m, arbre }); };
    for (const [v, c, n, h2, ec, m] of [[0.93, -1, 'grand chene tronc', 2400, 70, 0], [0.9, 1, 'arbre mort 01', 1300, 60, 1], [0.78, -1, 'arbre noueux', 1500, 130, 0], [0.7, 1, 'grand chene tronc', 2300, 150, 1], [0.5, 1, 'arbre noueux', 1750, 250, 1], [0.6, -1, 'grand chene tronc', 2000, 420, 1], [0.94, 1, 'grand chene tronc', 2400, 330, 0], [0.86, -1, 'arbre mort 02', 1500, 420, 0]]) aj(v, c, n, h2, ec, m, true);
    const NT = ['fougere 02', 'buisson 05', 'fougere touffe 01', 'fougere 03', 'buisson 06', 'touffe mousse', 'arbuste 02', 'roche mousse 01'];
    for (let i = 0; i < 54; i++) { const v = 0.04 + 0.9 * Math.pow(rs(), 0.85), n = NT[Math.floor(rs() * NT.length)]; aj(v, i % 2 ? 1 : -1, n, ({ 'buisson 05': 120, 'buisson 06': 120, 'arbuste 02': 190, 'roche mousse 01': 130 }[n] || 120) * (0.7 + rs() * 0.6), (10 + rs() * 90) * (1 - v * 0.6), rs() < 0.5); }
    for (let i = 0; i < 50; i++) { const v = 0.05 + 0.88 * rs(), n = NT[Math.floor(rs() * NT.length)]; aj(v, rs() < 0.5 ? 1 : -1, n, 90 + rs() * 90, 200 + rs() * 1500, rs() < 0.5); }
    ITEMS.sort((a, b) => a.plan - b.plan);
  }
  function dessinerSentier() {
    const k0 = cl(1.6 - Math.abs(cam.x + W / cam.z / 2 - (BF.x + 420)) / 1500, 0, 1); if (k0 <= 0 || !N.IMG['chemin terre face']) return; if (!CHEM) preparerSentier();
    solProfond('bifurcation', BF.x - 3400, BF.x + 4600, k0);
    // au bout du sentier : une trouée de lumière
    const c = W / cam.z / 2, xr = (p) => c + (BF.x + XP - cam.x - c) * p, xe = xr(0.24) + 330, ye = cam.sy(SOL - HP - 60);
    ctx.save(); ctx.globalAlpha = k0; ctx.globalCompositeOperation = 'lighter'; const R2 = 560, g = ctx.createRadialGradient(xe, ye, 0, xe, ye, R2); g.addColorStop(0, `rgba(255,232,160,${0.62 + 0.06 * Math.sin(N.temps * 0.7)})`); g.addColorStop(0.4, 'rgba(240,220,140,0.24)'); g.addColorStop(1, 'rgba(240,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(xe - R2, ye - R2, R2 * 2, R2 * 2); ctx.restore();
    for (let i = 0; i < 4; i++) Z.brumeTache(rv(BF.x - 900 + i * 900, 0.45), cam.sy(SOL - 285), 1500, 200, 0.24 * k0);
    // le sentier, tranche par tranche ; puis arbres et buissons, du fond vers l'avant
    ctx.save(); ctx.globalAlpha = k0; const y0 = cam.sy(SOL + 24 - HP), pas = 5; for (let y = 0; y < HP; y += pas) { const p = 1 - (HP - y) / 380; ctx.drawImage(CHEM, 0, y, CHEM.width, pas, xr(p) - CHEM.width / 2, y0 + y, CHEM.width, pas + 0.7); } ctx.restore();
    for (const it of ITEMS) dessinerDecorC(it, k0, xr(it.plan) + it.dx);
    // à l'entrée : le panneau, une souche, et l'herbe haute
    N.poser('panneau', BF.x - 60, SOL + 14, 300, { sombre: 0.1, alpha: k0 }); N.poser('souche mousse', BF.x - 230, SOL + 30, 170, { sombre: 0.15, alpha: k0 });
    for (const [dx, n, hh] of [[-120, 'fougere touffe 01', 170], [30, 'fougere 03', 130], [1240, 'fougere 02', 190], [1360, 'buisson 05', 200]]) N.poser(n, BF.x + dx, SOL + 24, hh, { sombre: 0.12, alpha: k0 });
    N.poser('lanterne arbre 02', BF.x + 1290, SOL + 10, 560, { alpha: k0 });
  }

  // ============================================================ L'OURS
  const om = N.MOD.Ours.creer({ vue: 'profil', regard: -1 }); om.tourner('profil', -1); om.jouer('qd repos', {}, 0);
  const ours = { type: 'ours', m: om, ech: OU.taille / om.m.hauteur, x: OB.x + 700, y: SOL, dir: -1, etat: 'cache', t: 0, alpha: 0, flash: 0, recul: 0, fatigue: 0, calme: 0, phase: 1, act: 'observe', at: 0, hostile: true, touche: false, dit: {}, frappeT: -9 };
  const murs = [{ x0: OB.arene[0] - 80, x1: OB.arene[0], y: SOL - 2000, solide: true, inactif: true, cache: true }, { x0: OB.arene[1], x1: OB.arene[1] + 80, y: SOL - 2000, solide: true, inactif: true, cache: true }];
  Z.plates.push(...murs);
  ours.actif = () => ['combat', 'apaiser'].includes(ours.etat);
  ours.boite = () => { const k = ours.ech * om.m.hauteur; return { x0: ours.x - k * 0.62, x1: ours.x + k * 0.62, y0: ours.y - k * (ours.act === 'charge' ? 0.5 : 0.9), y1: ours.y }; };   // 20 déc. : il charge tête basse : on peut lui sauter par-dessus
  const dire = (cle, d) => { if (ours.dit[cle]) return false; ours.dit[cle] = true; N.replique('R', RQ[cle], d); return true; };
  ours.frapper = (d) => { ours.flash = 0.1; ours.recul = d * 50; son.jouer('impact'); son.jouer('grogne', 0.5); if (N.temps - ours.frappeT > 8) { ours.frappeT = N.temps; N.replique('R', RQ.frappe, 2.6); } };
  ours.onde = () => { ours.flash = 0.15; ours.act = 'peur'; ours.at = 0; om.jouer('ours peur', {}, 0.1); };
  ours.maj = () => {}; ours.dessiner = () => {};
  Z.ennemis.push(ours);
  function action(a) { ours.act = a; ours.at = 0; ours.touche = false; }
  function majOurs(dt) {
    const h = N.h, o = ours; o.t += dt; o.at += dt; if (o.flash > 0) o.flash -= dt;
    if (o.recul) { const k = o.recul * Math.min(1, dt * 8); o.x += k; o.recul -= k; if (Math.abs(o.recul) < 1) o.recul = 0; }
    const dx = h.x - o.x, loin = Math.abs(dx);
    if (o.etat === 'cache') {
      if (h.x > OB.arene[0] + 500 && h.x < OB.arene[1] - 200 && h.etat === 'libre' && h.auSol) {   // 20 déc. : d'abord les buissons qui tremblent et un grognement sourd
        o.etat = 'annonce'; o.t = 0; N.cine(); N.tourner(1); h.m.expression('surprise'); N.musique(null, 0, 1.2); son.jouer('feuilles'); son.jouer('grogne', 0.4); N.bruit('ours souffle 1', 0.5);
      }
    } else if (o.etat === 'annonce') {
      if (Math.random() < 0.15) son.jouer('feuilles'); cam.secouer(0.03);
      if (o.t > 0.9 && !o.a1) { o.a1 = true; N.bruit('ours gronde long 1', 0.7); N.clip('garde', {}, 0.2); h.m.expression('peur'); }
      if (o.t > 1.9) {
        o.etat = 'surgit'; o.t = 0; o.alpha = 1; o.x = OB.x + 900; N.musique('combat', 0.4, 1);
        if (N.fee) N.fee.etat = 'parti';
        om.tourner('profil', -1); om.jouer('qd marche', { cadence: 14, amplitude: 1, cri: 0 }, 0.05); son.jouer('grogneLoup'); son.jouer('buisson'); murs.forEach(m => { m.inactif = false; });
        part.emettre('poussiere', o.x + 100, SOL - 150, 18, { vitesse: 300, vie: 1, taille: 8, couleur: '#4f6a35', gravite: 300 });
      }
    } else if (o.etat === 'surgit') {
      if (o.t < 0.9) o.x -= 520 * dt;
      else if (!o.dresse) { o.dresse = true; om.jouer('ours dresse', {}, 0.1); son.jouer('grogneLoup'); son.jouer('grogne'); cam.secouer(0.5); }
      if (o.t > 2.1 && !o.p1) { o.p1 = true; N.pense.dire(N.PE.ours, { expression: 'peur', apres: () => { o.etat = 'intro'; o.t = 0; dire('surgit', 2.8); } }); }
    } else if (o.etat === 'intro') {
      if (o.t > 2.9 && !o.i1) { o.i1 = true; om.jouer('ours frappe', {}, 0.1); son.jouer('grogne'); }
      if (o.t > 3.52 && !o.i2) { o.i2 = true; impact(false); }
      if (o.t > 4.4 && !o.i3) { o.i3 = true; dire('sol', 2.6); }
      if (o.t > 7.2 && !o.i4) { o.i4 = true; N.voix(0.4); N.pense.dire(N.PE.aucunMal, { expression: 'peur', apres: () => { o.etat = 'combat'; o.t = 0; action('prepare'); N.libre(); dire('debut', 2.6); N.msg.dire('Évite ses charges : saute par-dessus ses coups au sol', 4); } }); }
    } else if (o.etat === 'combat' || o.etat === 'apaiser') {
      majCombat(dt, dx, loin);
    } else if (o.etat === 'part') {
      // il regarde vers la voix, se retourne lentement, puis s'éloigne au fond de la forêt sans se retourner
      if (o.t < 2.2) { if (o.t > 0.8) om.tourner('profil', 1); }
      else { if (om.clip.nom !== 'qd marche') { om.tourner('profil', -1); om.jouer('qd marche', { cadence: 5, amplitude: 0.7 }, 0.3); } o.x -= 120 * dt; o.prof = Math.min(1, (o.prof || 0) + dt * 0.18); o.alpha = Math.max(0, 1 - Math.max(0, o.t - 5) / 2.5); }
      if (o.t > 2.4 && !o.f1) { o.f1 = true; dire('partir', 2.8); }
      if (o.t > 8 && !o.f2) { o.f2 = true; o.etat = 'parti'; murs.forEach(m => { m.inactif = true; }); dire('pauvre', 3.6); N.libre(); N.musique('sanctuaire', 0.36, 4); N.plusTard(3.2, () => N.voix(0.55)); Z.pasDeCombat = false; }
    }
    o.y = solA(o.x) - (o.prof || 0) * 180; om.maj(dt);
  }
  const solA = (x) => F.solA(x);
  function impact(blesse) {   // il retombe de tout son poids : le sol tremble, une onde de poussière court sur le sol
    const o = ours, xi = o.x + o.dir * 130; cam.secouer(0.55); son.jouer('lourd'); N.bruit('ours grogne ' + (1 + Math.floor(Math.random() * 2)), 0.8); son.jouer('pierre', 0.6); N.bruit('impact sort', 0.4);
    part.emettre('poussiere', xi, SOL - 10, 26, { vitesse: 520, angle: -Math.PI / 2, dispersion: 2.6, vie: 0.9, taille: 12, couleur: '#6f6a52', gravite: 300 });
    if (blesse) { const h = N.h; if (Math.abs(h.x - xi) < 340 && h.auSol && h.y > SOL - 60) { N.blesser(xi); ours.touche = true; } else esquive(); }
  }
  function esquive() {
    const o = ours; o.fatigue++;
    if (o.phase === 1) { if (o.fatigue === 2) dire('fuir', 2.8); }
  }
  function majCombat(dt, dx, loin) {
    const o = ours, h = N.h, lent = o.phase === 2 ? 0.78 : 1;
    if (h.x > OB.arene[1] - 60) h.x = OB.arene[1] - 60; if (h.x < OB.arene[0] + 60) h.x = OB.arene[0] + 60;
    // la voix revient : il se tourne vers elle et rugit
    o.voixT = (o.voixT || 0) + dt;
    if (o.voixT > OU.voix && !['epuise', 'apaise', 'recule', 'dernier', 'voix', 'charge', 'frappe'].includes(o.act) && o.calme < OU.vie && !N.pense.active) { o.voixT = 0; N.voix(o.phase === 1 ? 0.45 : 0.55); action('voix'); om.tourner('profil', 1); om.jouer('ours dresse', { hauteur: 0.7 }, 0.15); son.jouer('grogneLoup'); }
    switch (o.act) {
      case 'voix': if (o.at > 1.6) { if (o.phase === 1 && dire('voix', 3)) N.plusTard(3.1, () => N.pense.dire(N.PE.fou, { expression: 'inquietude' })); action('prepare'); } break;
      case 'observe': {
        o.dir = Math.sign(dx) || o.dir; om.tourner('profil', o.dir); if (om.clip.nom !== 'qd marche') om.jouer('qd marche', { cadence: 5, amplitude: 0.6 }, 0.2);
        if (loin > 380) o.x += o.dir * 140 * lent * dt;
        if (o.at > 1.4 / lent) action(loin > 520 ? 'prepare' : 'frappe');
        break;
      }
      case 'prepare': {   // il gratte le sol, gronde, baisse la tête
        o.dir = Math.sign(dx) || o.dir; om.tourner('profil', o.dir); if (om.clip.nom !== 'ours halete') om.jouer('ours halete', {}, 0.2);
        if (o.at < dt * 1.5) { son.jouer('grogne', 0.4); N.bruit('ours gronde long 2', 0.6); part.emettre('poussiere', o.x - o.dir * 80, SOL - 10, 6, { vitesse: 200, vie: 0.6, taille: 8, couleur: '#6f6a52', gravite: 400 }); }
        if (o.at > 1.15 / lent) { action('charge'); om.jouer('qd marche', { cadence: 18, amplitude: 1, cri: 0 }, 0.05); son.jouer('grogneLoup'); if (o.phase === 1 && o.dit.voix) dire('ennemie', 2.6); }
        break;
      }
      case 'charge': {
        o.x += o.dir * OU.vitesse * lent * dt;
        if (!o.touche && h.auSol && Math.abs(h.x - o.x) < 150 && h.inv <= 0) { if (N.blesser(o.x)) o.touche = true; }   // 20 déc. : sauter au bon moment suffit pour l'éviter
        if (!o.astuce) { o.astuce = true; N.msg.dire('Saute quand il charge !', 3.5); }
        const passe = Math.sign(h.x - o.x) !== o.dir && loin > 420, bord = o.x < OB.arene[0] + 150 || o.x > OB.arene[1] - 150;
        if (passe || bord || o.at > 2.4) { if (!o.touche) esquive(); action('freine'); part.emettre('poussiere', o.x, SOL - 10, 16, { vitesse: 260, vie: 0.8, taille: 12, couleur: '#6f6a52', gravite: 200 }); }
        break;
      }
      case 'freine': o.x += o.dir * OU.vitesse * lent * Math.max(0, 1 - o.at * 2.5) * dt; if (o.at > 0.6) suite(); break;
      case 'frappe': {
        o.dir = Math.sign(dx) || o.dir; om.tourner('profil', o.dir); if (o.at < dt * 1.5) { om.jouer('ours frappe', {}, 0.1); son.jouer('grogne'); }
        if (o.at > 0.62 && !o.tape) { o.tape = true; impact(true); if (o.phase === 1 && !o.dit.etat) dire('etat', 2.8); }
        if (o.at > 1.2) { o.tape = false; suite(); }
        break;
      }
      case 'peur': if (o.at < dt * 1.5) om.jouer('ours peur', {}, 0.1); o.x -= (Math.sign(dx) || 1) * 160 * dt; if (o.at > 1.4) action('observe'); break;
      case 'epuise': {   // il s'épuise : il halète, tête basse ; c'est le moment de l'apaiser (E)
        if (om.clip.nom !== 'ours halete') om.jouer('ours halete', {}, 0.3);
        faceAFace(dt, 2.4);
        if (o.at > OU.epuise) { o.fatigue = 0; action('observe'); }   // 20 déc. : fenêtre plus longue pour l'apaiser
        break;
      }
      case 'apaise': {
        faceAFace(dt, 5);
        if (o.at > 2.2) {
          o.calme++; N.libre(); o.fatigue = 0;
          // 20 déc. : deux apaisements suffisent (combat plus court) ; toutes les répliques de Louenn restent
          if (o.calme < OU.vie) { dire('apaise1', 2.6); action('recule'); }
          else { dire('apaise2', 3.4); N.voix(0.7); action('dernier'); }
        }
        break;
      }
      case 'recule': if (o.at < dt * 1.5) om.jouer('ours peur', {}, 0.2); o.x -= (Math.sign(dx) || 1) * 120 * dt; if (o.at > 1.6) action('observe'); break;
      case 'dernier': {   // la voix, une dernière fois : il baisse la tête, tremble, recule
        if (o.at < dt * 1.5) om.jouer('ours peur', {}, 0.2); o.x -= (Math.sign(dx) || 1) * 60 * dt;
        if (o.at > 3.6 && !o.d1) { o.d1 = true; dire('labas', 3); }
        if (o.at > 6.8) { o.etat = 'part'; o.t = 0; om.jouer('qd repos', {}, 0.4); }
        break;
      }
    }
    if (o.act !== 'apaise' && o.act !== 'epuise' && o.fatigue >= (o.phase === 2 ? 1 : OU.fatigue) && ['observe', 'freine', 'frappe', 'prepare'].includes(o.act) && !o.tape) {
      if (o.phase === 1) {   // première fois : la voix, plus claire ; il se dresse, recule… elle comprend
        o.phase = 2; o.etat = 'apaiser'; o.fatigue = 0; N.voix(0.6); action('recule'); om.jouer('ours dresse', {}, 0.1); son.jouer('grogneLoup');
        N.plusTard(1.2, () => { dire('aider', 2.8); N.plusTard(3, () => N.pense.dire(N.PE.calmer, { expression: 'fierte', apres: () => { Z.pasDeCombat = true; N.msg.dire(N.MS.apaiser, 5); } })); });
      } else { action('epuise'); }
    }
    o.x = cl(o.x, OB.arene[0] + 100, OB.arene[1] - 100);
  }
  // 22 déc. : pour l'apaiser, ils sont face à face : il se tourne vers elle et recule jusqu'à ce que sa tête soit à portée de main (avant, elle se tenait au milieu de son corps)
  function faceAFace(dt, v) { const o = ours, h = N.h, s = Math.sign(h.x - o.x) || o.dir; o.dir = s; om.tourner('profil', s); const c = cl(h.x - s * 350, OB.arene[0] + 100, OB.arene[1] - 100), e = c - o.x; if (Math.abs(h.x - o.x) < 350 || v > 3) o.x += e * Math.min(1, dt * v); }
  function suite() { action('observe'); }
  // E : l'apaiser quand il est épuisé
  const procheOurs = () => ours.etat === 'apaiser' && ours.act === 'epuise' && ours.calme < OU.vie && Math.abs(N.h.x - ours.x) < 900;
  // 20 déc. : barre de mini-boss, mais d'apaisement : trois crans de calme, et la jauge d'essoufflement qui annonce le moment d'agir
  const barre = { a: 0, calme: 0 };
  Z.interface = (g) => {
    const o = ours, vis = ['intro', 'combat', 'apaiser', 'part'].includes(o.etat); barre.a += ((vis ? 1 : 0) - barre.a) * 0.2; N.msg.haut = vis ? 150 : 60; if (barre.a < 0.02) return;
    barre.calme += (o.calme - barre.calme) * 0.1;
    const X = 960, Y = 74, L = 760, H = 26, ess = o.act === 'epuise' ? 1 : Math.min(1, o.fatigue / (o.phase === 2 ? 1 : OU.fatigue));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = barre.a; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    g.fillStyle = 'rgba(24,18,10,0.82)'; g.beginPath(); g.roundRect(X - L / 2 - 26, Y - 46, L + 52, 116, 18); g.fill(); g.strokeStyle = 'rgba(214,180,110,0.9)'; g.lineWidth = 3; g.stroke();   // 20 déc. : bien lisible
    g.font = '600 30px "Parchemin", Georgia, serif'; g.textAlign = 'center'; g.fillStyle = '#f3e4c4'; g.fillText(o.phase === 2 ? 'L’ours a peur : apaise-le' : 'L’ours, fou de peur', X, Y - 12);
    g.fillStyle = '#3a2c1c'; g.beginPath(); g.roundRect(X - L / 2, Y, L, H, 13); g.fill();
    const gr = g.createLinearGradient(X - L / 2, 0, X + L / 2, 0); gr.addColorStop(0, '#9fd3c4'); gr.addColorStop(1, '#f6e9a8');
    g.fillStyle = gr; g.beginPath(); g.roundRect(X - L / 2 + 3, Y + 3, Math.max(0, (L - 6) * barre.calme / OU.vie), H - 6, 10); g.fill();
    g.strokeStyle = 'rgba(243,228,196,0.8)'; g.lineWidth = 2; for (let i = 1; i < OU.vie; i++) { g.beginPath(); g.moveTo(X - L / 2 + L * i / OU.vie, Y + 2); g.lineTo(X - L / 2 + L * i / OU.vie, Y + H - 2); g.stroke(); }
    // essoufflement : petite jauge sous la barre ; pleine, elle clignote (c'est le moment d'appuyer sur E)
    const cl2 = o.act === 'epuise' ? 0.6 + 0.4 * Math.sin(N.temps * 10) : 1;
    g.fillStyle = 'rgba(243,228,196,0.25)'; g.fillRect(X - L / 2, Y + H + 10, L, 8);
    g.fillStyle = `rgba(240,170,90,${cl2})`; g.fillRect(X - L / 2, Y + H + 10, L * ess, 8);
    if (o.act === 'epuise' && o.etat === 'apaiser') { g.font = '600 26px Georgia, serif'; g.fillStyle = '#ffe9b0'; g.fillText('Il s’essouffle : approche-toi et appuie sur E', X, Y + H + 52); }
    g.restore();
  };
  Z.invite = () => (procheOurs() ? { x: ours.x, y: SOL - 460, cle: 'ours' } : null);
  Z.agir = () => {
    if (procheOurs()) {
      const h = N.h; action('apaise'); N.cine(); N.tourner(Math.sign(ours.x - h.x) || 1); N.clip('apaise', {}, 0.3); h.m.expression('sourire');
      om.jouer('ours halete', {}, 0.3); son.jouer('mineral', 0.3);
    }
  };
  function dessinerOurs() {
    const o = ours;
    if (o.etat === 'cache' || o.etat === 'annonce' || (o.etat === 'surgit' && o.t < 1.2)) {   // le fourré d'où il sort
      const tr = o.etat === 'annonce' ? Math.sin(N.temps * 30) * 0.06 * Math.min(1, o.t * 2) : o.etat === 'surgit' ? Math.sin(N.temps * 40) * 0.1 * (1 - o.t / 1.2) : 0;
      N.poser('buisson 05', OB.x + 980, SOL + 30, 420, { rot: tr, sombre: 0.2 }); N.poser('fougere touffe 01', OB.x + 760, SOL + 30, 300, { rot: -tr, sombre: 0.25 });
    } if (o.etat === 'cache' || o.etat === 'parti' || o.alpha <= 0 || !N.vis(o.x - 600, o.x + 600)) return;
    const k = 1 - (o.prof || 0) * 0.35, sx = cam.sx(o.x), sy = cam.sy(o.y);
    N.ombre(sx, sy, 420 * k, 0.85 * o.alpha);
    F.acteur((g, base) => om.dessiner(g, sx, sy, o.ech * k, { base, opacite: o.alpha }), sx, sy, { soleil: F.lumiere(sx, sy - 160), blanc: o.flash > 0 ? 'rgba(255,246,232,0.7)' : null });
  }

  // ============================================================ LA STATUE DE LA DÉESSE
  // 22 déc. : vue de côté, tournée VERS Roromanus (elle la regarde arriver) ; les offrandes au pied du socle sont à taille humaine
  // (sceptre 95 cm, rapière 80 cm, luth 56 cm, dague 32 cm : à côté d'elle, elles pourraient tenir dans sa main).
  const st = { etat: 'avant', t: 0, lueur: 0, vue: 0 };
  Z.cameras.push({ x0: ST.x - 2700, x1: ST.x + 2000, zoom: 0.56, bas: 1010 });
  function majStatue(dt) {
    const h = N.h; st.t += dt; st.lueur = Math.max(0, st.lueur - dt * 0.3); if (N.duckT > 10) st.lueur = 1;
    if (st.etat === 'avant' && h.x > ST.x - 1900 && h.etat === 'libre') { st.etat = 'vue'; N.pense.dire(N.PE.gigantesque, { expression: 'surprise' }); N.musique('sanctuaire', 0.4); }
    if (st.etat === 'vue' && h.x > ST.x - 1000 && h.etat === 'libre' && h.auSol) {
      st.etat = 'fin'; st.t = 0; N.cine(); N.marcherVers(ST.x - 820, () => { N.tourner(1); N.clip('contemple', { tete: -12 }, 0.6); h.m.expression('surprise'); N.voix(0.85); st.lueur = 1;
        N.plusTard(3.2, () => N.pense.dire(N.PE.entends, { expression: 'inquietude', apres: () => { N.plusTard(2.4, () => { Z.finale = true; N.terminer({ blanc: false, vitesse: 0.35 }); }); } })); });
    }
  }
  /** la caméra la fait entrer dans l'image peu à peu, puis garde Roromanus et la déesse ensemble dans le cadre */
  Z.cameraStatue = (v) => { const u = sm((N.h.x - (ST.x - 2700)) / 1500); return { z: v.z, bas: v.bas, cx: N.h.x + (ST.x - 330 - N.h.x) * u }; };
  const UPM = 200;   // pixels du monde pour un mètre (Roromanus : 1,65 m, 330 px)
  let FAISCEAU = null, STATUE = null;
  function faisceau() { if (FAISCEAU) return FAISCEAU; const c = FAISCEAU = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256), d = im.data; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const v = y / 255, l = 0.16 + 0.3 * v, u = (x / 255 - 0.5) / l, a = Math.exp(-u * u * 2.4) * Math.min(1, v * 6) * Math.pow(1 - v, 0.55), i = (y * 256 + x) * 4; d[i] = 255; d[i + 1] = 243; d[i + 2] = 205; d[i + 3] = 255 * cl(a, 0, 1); } g.putImageData(im, 0, 0); return c; }
  /** pose une offrande : (x, y) monde = le point qui touche (pointe, pied ou dos), taille en mètres le long de l'image, ang en degrés (0 = image telle quelle).
      L'image est réduite une fois avec soin : posée directement à cette taille, elle scintillait. */
  const REDUITS = {};
  function offrande(nom, x, y, metres, ang, ax, ay, a, miroir) {
    const im = N.IMG[nom]; if (!im) return; const L = metres * UPM, lon = im.width > im.height, w = lon ? L : L * im.width / im.height, hh = lon ? L * im.height / im.width : L;
    if (!REDUITS[nom]) { let q = im, k = Math.max(1, Math.floor(Math.log2(im.width / w))); for (let i = 0; i < k; i++) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(q.width / 2)); c.height = Math.max(2, Math.round(q.height / 2)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(q, 0, 0, c.width, c.height); q = c; } const g = q.getContext('2d'); g.globalCompositeOperation = 'source-atop'; if (nom === 'dague ondulee') { g.fillStyle = 'rgba(214,168,104,0.42)'; g.fillRect(0, 0, q.width * 0.35, q.height); } else { g.fillStyle = 'rgba(14,16,8,0.2)'; g.fillRect(0, 0, q.width, q.height); } REDUITS[nom] = q; }
    ctx.save(); ctx.globalAlpha = a; ctx.translate(cam.sx(x), cam.sy(y)); ctx.rotate(ang * Math.PI / 180); if (miroir) ctx.scale(-1, 1); ctx.drawImage(REDUITS[nom], -w * ax, -hh * ay, w, hh); ctx.restore();
  }
  const DECORS = [];
  { const rs = hasard(5151); for (const [dx, p, n, hh, m] of [[-900, 0.42, 'grand chene tronc', 3500, 0], [900, 0.46, 'grand chene tronc', 3300, 1], [-330, 0.36, 'grand chene tronc', 3600, 1], [330, 0.4, 'arbre mort 01', 1300, 0], [1250, 0.62, 'arbre noueux', 1750, 1], [-1500, 0.55, 'arbre noueux', 1650, 0], [-2100, 0.44, 'grand chene tronc', 3400, 0], [1900, 0.5, 'grand chene tronc', 3200, 0]]) DECORS.push({ x: ST.x + dx / p, plan: p, nom: n, hh, miroir: !!m, arbre: true });
    for (const [dx, p, n, hh, m] of [[-620, 0.52, 'ruine arche mousse', 1150, 0], [560, 0.56, 'ruine fenetre', 1250, 0]]) DECORS.push({ x: ST.x + dx / p, plan: p, nom: n, hh, miroir: !!m, ruine: true });
    const NT = ['fougere 02', 'touffe mousse', 'fougere 03', 'roche herbe 01', 'buisson 05', 'fougere touffe 01', 'roche mousse 01', 'tombe mousse', 'roche mousse 03'];
    for (let i = 0; i < 110; i++) { const p = 0.37 + 0.57 * Math.pow(rs(), 0.8), n = NT[Math.floor(rs() * NT.length)]; DECORS.push({ x: ST.x - 200 + (rs() - 0.5) * 8000 / (0.55 + p * 0.45), plan: p, nom: n, hh: { 'tombe mousse': 170, 'roche mousse 01': 150, 'roche mousse 03': 130, 'roche herbe 01': 120, 'buisson 05': 110 }[n] * (0.75 + rs() * 0.5) || 90 + rs() * 70, miroir: rs() < 0.5 }); }
    DECORS.sort((a, b) => a.plan - b.plan); }
  function dessinerStatueFond() {   // derrière le chemin : l'ancien sanctuaire, repris par la forêt
    const k0 = cl(1.7 - Math.abs(cam.x + W / cam.z / 2 - (ST.x - 300)) / 2300, 0, 1); if (k0 <= 0) return;
    solProfond('statue', ST.x - 5200, ST.x + 5200, k0); for (let i = 0; i < 5; i++) Z.brumeTache(rv(ST.x - 2600 + i * 1200, 0.45), cam.sy(SOL - 280), 1700, 220, 0.24 * k0);
    for (const d of DECORS) dessinerDecorC(d, k0);
  }
  function dessinerStatue() {
    if (!N.vis(ST.x - 2400, ST.x + 2400)) return;
    const im = N.IMG['statue profil']; if (!im) return; const hh = 1640, w = hh * im.width / im.height, x = cam.sx(ST.x), yS = SOL + 26, y = cam.sy(yS), a = cl((N.h.x - (ST.x - 4600)) / 2000, 0, 1), P0 = ST.x - w * 0.47, P1 = ST.x + w * 0.47, haut = hh * 0.215;   // socle : de P0 à P1, « haut » de haut
    // un large rayon tombe de la canopée sur elle
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.34 + 0.05 * Math.sin(N.temps * 0.5)) * a; ctx.translate(x - 120, y - hh * 0.55); ctx.rotate(0.2); ctx.drawImage(faisceau(), -900, -hh * 0.98, 1800, hh * 1.65); ctx.restore();
    N.ombre(x, y - 14, w * 2.3, 0.95 * a); N.ombre(x + 60, y - 6, w * 1.6, 0.8 * a);
    ctx.save(); ctx.globalAlpha = a;
    // la statue, tournée vers la gauche (vers elle) ; un peu de mousse dans les creux du bas, l'ombre des feuillages en haut
    if (!STATUE) { STATUE = document.createElement('canvas'); STATUE.width = im.width; STATUE.height = im.height; const g = STATUE.getContext('2d'); g.translate(im.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; let gr = g.createLinearGradient(0, 0, 0, im.height); gr.addColorStop(0, 'rgba(255,232,180,0.10)'); gr.addColorStop(0.5, 'rgba(40,48,30,0.12)'); gr.addColorStop(0.78, 'rgba(46,66,30,0.30)'); gr.addColorStop(1, 'rgba(18,24,12,0.62)'); g.fillStyle = gr; g.fillRect(0, 0, im.width, im.height); gr = g.createLinearGradient(0, 0, im.width, 0); gr.addColorStop(0, 'rgba(255,236,190,0.16)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(6,10,6,0.42)'); g.fillStyle = gr; g.fillRect(0, 0, im.width, im.height); }
    ctx.drawImage(STATUE, x - w / 2, y - hh, w, hh); ctx.restore();
    const pose = (nom, X, Y, h2, o) => N.poser(nom, X, Y, h2, Object.assign({ sombre: 0.18, alpha: a }, o));
    // la forêt a repris le socle : coussins de mousse sur le rebord, lierre qui retombe de l'arrière, racines au pied
    pose('lierre 08', P1 - 118, yS - haut - 4, 74, { ay: 0.1, miroir: true }); pose('lierre 05', P1 - 46, yS - haut - 2, 262, { ay: 0.04 });
    pose('touffe mousse', P1 - 74, yS - haut + 2, 66, { miroir: true }); pose('touffe mousse', P0 + 92, yS - haut + 4, 40, {}); pose('fougere 03', P1 - 30, yS - haut + 6, 78, {});
    pose('racines mortes', P1 + 46, yS + 20, 190, { miroir: true }); pose('roche mousse 01', P1 + 104, yS + 22, 160, { miroir: true });
    if (st.lueur > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gx = x - w * 0.02, gy = y - hh * 0.85, p = st.lueur * (0.7 + 0.3 * Math.sin(N.temps * 5)), gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 420); gg.addColorStop(0, `rgba(255,236,190,${(0.3 * p).toFixed(3)})`); gg.addColorStop(1, 'rgba(255,236,190,0)'); ctx.fillStyle = gg; ctx.fillRect(gx - 420, gy - 420, 840, 840); ctx.restore(); }
    // la brume se lève à mesure qu'elle approche
    for (let i = 0; i < 4; i++) Z.brumeTache(x - 600 + i * 400, y - hh * (0.2 + 0.18 * i), 1500, 560, 0.5 * (1 - a));
  }

  /** les offrandes, posées SUR la terre devant le socle (après la lisière du sol, sinon elle les enterrait) */
  function dessinerOffrandes() {
    if (!N.vis(ST.x - 1200, ST.x + 1200)) return;
    const a = cl((N.h.x - (ST.x - 4600)) / 2000, 0, 1), w = 1640 * 710 / 2300, P0 = ST.x - w * 0.47, P1 = ST.x + w * 0.47, y = SOL + 16; if (a <= 0) return;
    const pose = (nom, X, Y, h2, o) => N.poser(nom, X, Y, h2, Object.assign({ sombre: 0.2, alpha: a }, o)), om = (X, l, f) => N.ombre(cam.sx(X), cam.sy(y + 2), l, (f || 0.8) * a);
    om((P0 + P1) / 2, w * 1.25, 1); om((P0 + P1) / 2, w * 1.05, 1);
    pose('dalle schiste', P0 + 262, y + 24, 58, {}); pose('touffe mousse', P0 - 262, y + 10, 40, {});
    om(P0 - 34, 90); offrande('sceptre', P0 - 52, y + 6, 0.95, -69, 0, 0.5, a);                    // debout, appuyé contre l'angle du socle, la tête en haut
    om(P0 + 92, 80); offrande('luth debout', P0 + 92, y + 8, 0.56, 8, 0.5, 1, a);                    // adossé au socle
    om(P0 - 188, 46); offrande('rapiere', P0 - 188, y + 16, 0.8, 98, 1, 0.5, a);                     // plantée dans la terre, la poignée en l'air
    offrande('luth couche', P0 + 256, y - 20, 0.5, -2, 0.5, 1, a, true);                            // couché sur la dalle
    om(P0 + 22, 40); offrande('dague ondulee', P0 + 22, y + 8, 0.32, 97, 0.97, 0.5, a);                 // la dague : toute petite, plantée dans la terre devant le socle, un éclat court sur la lame
    { const e = (N.temps % 4.6) / 0.7; if (e < 1) { const gx = cam.sx(P0 + 24), gy = cam.sy(y - 26 + 30 * e), r = 13 * Math.sin(Math.PI * e), g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, `rgba(255,248,226,${(0.85 * a).toFixed(2)})`); g.addColorStop(1, 'rgba(255,248,226,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, 2 * r, 2 * r); ctx.restore(); } }
    for (const [X, n, h2, m] of [[P0 - 330, 'fougere 03', 96, 0], [P0 - 150, 'fougere touffe 01', 54, 0], [P0 + 168, 'fougere 02', 74, 1], [P0 + 372, 'fougere 03', 100, 0], [P1 - 10, 'fougere touffe 01', 130, 1], [P1 + 180, 'fougere 02', 150, 0]]) pose(n, X, y + 16, h2, { miroir: !!m });
  }

  // ============================================================ mise à jour, dessin
  Z.maj = (dt, gel) => {
    if (gel) return;
    Z.majBase(dt);
    majScene(dt); majFuyards(dt); majDebandade(dt); majBif(dt); majOurs(dt); majStatue(dt); majVoix(dt);
  };
  Z.camera = () => {
    const v = Z.zoomVise(), h = N.h;
    // 22 déc. (2) : quatre plans. Serré sur son dos, puis la caméra s'élève et découvre la clairière ; elle va chercher le roi ; elle revient au large pour la fuite et part avec la harde.
    if (sc.etat === 'arrivee') return { z: 1.16, bas: 1060, cx: h.x + 60, duree: 0.8, dureeZ: 1.2 };
    if (sc.etat === 'dos') return sc.t < 0.9 ? { z: 1.22, bas: 1040, cx: h.x + 60, duree: 0.8, dureeZ: 1 } : { z: 0.84, bas: 1140, cx: SC.x + 540, duree: 1.7, dureeZ: 2.4 };
    if (sc.etat === 'roi' || sc.etat === 'voix') {
      const centre = (x, p, z) => { const m = W / 2 / z; return x - W / 2 - (m - W / 2) / p + m; };   // cadrer une bête d'un plan éloigné
      if (roi && !sc.fuite && roi.etat === 'arrive') return { z: 0.96, bas: 1040, cx: SC.x + 700, duree: 1.6, dureeZ: 2 };
      if (roi && !sc.fuite && roi.etat === 'la') return (roi.tl || 0) < 2.9 ? { z: 1.42 + 0.03 * (roi.tl || 0), bas: 872, cx: centre(roi.x - 60, roi.plan, 1.42), duree: 1.5, dureeZ: 1.7 } : { z: 1.02, bas: 1010, cx: SC.x + 720, duree: 1.4, dureeZ: 1.8 };
      return { z: 0.86, bas: 1130, cx: SC.x + 480 - (sc.fuite ? 260 * sm(sc.t / 6) : 0), duree: 0.9, dureeZ: 1.1 };
    }
    if (db.etat === 'grondement' || db.etat === 'fuite') return { z: 0.86, bas: 1120, cx: h.x + 200 };
    if (['surgit', 'intro', 'combat', 'apaiser', 'part'].includes(ours.etat)) return { z: 0.85, bas: 1130, cx: (h.x + ours.x) / 2 };
    if (h.x > ST.x - 2700) return Z.cameraStatue(v);
    return { z: v.z, bas: v.bas };
  };
  Z.dessiner = function () {
    const z = cam.z; F.vue = W / z;
    F.fondT = z < 0.99 ? (() => { const k = 1 - (1 - z) * 0.45, ys = z * (SOL - cam.y); return [k, ys - 880 * k]; })() : null;
    F.fond();
    N.foretT(); Z.dessinerFond();
    N.monde();
    // la harde et le roi au loin, les fuyards du fond
    dessinerClairiere(); solFuite(); dessinerStatueFond(); dessinerPoussieres(0, 0.62);
    N.foretT(); F.sol(); N.monde(); dessinerSentier();
    N.foretT(); F.decorArriere(); N.monde();
    dessinerStatue();
    for (const b of Z.betes) if (b.dessinerFond) b.dessinerFond();
    Z.dessinerArriere(); Z.dessinerLanternes();
    N.foretT(); F.levre(); F.taches(); N.monde(); dessinerOffrandes();
    Z.dessinerSolHumide();
    for (const p of Z.plates) { if (p.bloc) Z.dessinerBloc(p); else if (p.style) Z.dessinerPlate(p); }
    dessinerFuyards(false); dessinerPoussieres(0.78, 1.05);
    for (const b of Z.betes) b.dessiner();
    dessinerOurs();
    N.acteurs();
    dessinerFuyards(true); dessinerPoussieres(1.05, 9);
    Z.dessinerDevant();
    N.foretT(); if (cam.z > 0.95) F.decorAvant(); F.rayonsDevant(); F.poussieres();
    N.ecran(); F.avantPlan(); dessinerCadre(); F.voile();
  };
  Z.etatTest = () => ({ scene: sc.etat, debandade: db.etat, bif: bif.etat, ours: ours.etat + ':' + ours.act + ' f' + ours.fatigue + ' c' + ours.calme, statue: st.etat, reprise: N.etat.reprise.x });
  Z.ours = ours;
  /** pour les essais : les scènes d'avant x sont déjà jouées */
  Z.passerAvant = (x) => { N.bandes(false); if (x > SC.x) sc.etat = 'fini'; if (x > DB.x) db.etat = 'fini'; if (x > BF.x) { bif.etat = 'fini'; N.etat.nomene = false; if (N.fee) N.fee.etat = 'parti'; } for (const d of Z.decl) if (d.x < x) d.fait = true; if (x > OB.arene[1]) ours.etat = 'parti'; };
  return Z;
};
