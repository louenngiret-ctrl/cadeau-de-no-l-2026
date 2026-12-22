/* =====================================================================
   NIVEAU 2.5 · le déroulé complet et la mise en scène
   Chaque chapitre est un fil (function*). Les plans de caméra portent leur
   intention en commentaire. Unités : mètres et secondes.
   ===================================================================== */
'use strict';
N25.creerScenario = function () {
  const N = N25, { C, R, E, son, S, A, EC, IMG, doux, tresDoux, sortie, cam: K } = N, D = N.D2, T = THREE, { W, H, cl, lerp } = J2D, MS = C.messages, h = A.h, v = A.v, kn = A.kn, G = S.G, PI = Math.PI;
  /** Fait varier une valeur en douceur : yield* anime(2, u => …) */
  function* anime(d, f, courbe) { let t = 0; const c = courbe || doux; f(0); while (t < d) { yield 1 / 60; t += 1 / 60; f(c(Math.min(1, t / d)), t); } f(1, d); }
  const fond = (d, f, c, nom) => N.lancer(anime(d, f, c), nom || 'anime');
  const cine = () => { A.mode = 'cine'; N.bandesC = 1; N.hudC = 0; A.indice = null; if (h.etat !== 'cine') { h.etat = 'cine'; h.vx = h.vz = 0; if (h.enAir) { h.enAir = false; h.pos.y = A.solA(h.pos.x, h.pos.z); } } h.p.U.uOpac.value = 1; h.inv = 0; N.libererSouris(); };
  const jouer = (d, yaw) => { if (yaw !== undefined) { A.yaw = yaw; A.tangage = 0.2; } N.bandesC = 0; N.hudC = 1; A.yy = h.pos.y; A.reprendre(d); };
  const effacer = (o, d) => fond(d || 0.9, u => { o.p.U.uOpac.value = 1 - u; if (u >= 1) { o.p.visible = false; o.p.U.uOpac.value = 1; } });
  const feux = (k, d) => { const a = G.uFeuxDirect.value; fond(d, u => { G.uFeuxDirect.value = lerp(a, k, u); }); }, lune = (k, d) => { const a = G.uLune.value; fond(d, u => { G.uLune.value = lerp(a, k, u); }); };
  const AIR = { p: [0, 33, 24], c: [0, 0, -1], f: 46 }, AIRE = { p: [0, 31, 22.6], c: [0, 0, 0.3], f: 45 };
  const chute = (i, x, z) => { if (i % 5 === 0) N.bruit('choc pierre', 0.5, 0.8 + Math.random() * 0.3); if (i % 3 === 0) K.secouer(0.07); S.emettre('fumee', x, 0.1, z, { n: 3, v: 1.4, vie: 1, r: 0.8, dr: 1.5, c: S.sol === 'sable' ? [0.62, 0.48, 0.32] : [0.45, 0.47, 0.52], a: 0.32, disp: 2.4, dispY: 0.1, frein: 1.5 }); };
  const salleFermee = () => { S.porteN.regler(0); S.porteE.regler(0); S.cache.visible = false; };

  // ================================================================ 1 · le couloir
  function* couloir() {
    N.etat.chapitre = 'couloir'; N.vue = '2d'; D.aller('couloir', 360); D.orateurs(); const q = D.h, chat = D.chat; q.a = 0; q.libre = false; q.scene = true; N.musique('donjon', R.sons.donjon, 3);
    chat.a = 0; chat.ac = 0.95; chat.x = C.couloir.chat; chat.vx = 0; chat.m.tourner('profil', -1); D.clip(chat, 'chat repos', { tete: -6 }, 0); D.vue = { cx: 1010, zoom: 1, duree: 0.9 }; D.camera.cadrer(1010, 1080, 1, { x0: 0, x1: C.couloir.longueur });
    N.voileC = 0; N.voileV = 0.8; yield 0.7; N.rouleau = UI.rouleau('Niveau ' + C.titre.numero, C.titre.nom, { son }); yield () => !N.rouleau;
    // elle sort de la pièce ; le chat la regarde, se ramasse, puis file
    fond(0.5, u => { q.a = u; }); D.marcher(q, C.couloir.depart + 130, 250); yield 0.75; q.m.expression('surprise'); D.clip(chat, 'chat repos', { tete: 10 }, 0.25); yield 0.7; son.jouer('pensee'); chat.m.tourner('profil', 1); yield 0.3; D.clip(chat, 'chat court', { cadence: 13, amplitude: 1 }, 0.16); N.bruit('esprit', 0.5, 1.3);
    let t = 0; q.auto = null; D.clip(q, 'surprise', {}, 0.12); D.vue = { cx: 1500, zoom: 1, duree: 0.75 }; while (t < 3.1) { yield 1 / 60; t += 1 / 60; chat.vx = 1150 * doux(t / 0.55); D.vue.cx = Math.min(2650, chat.x - 120); if (chat.x > 2700) { chat.va = 0.85; chat.ac = 0; } }
    chat.vx = 0; q.m.expression('neutre'); D.vue = { cx: q.x + 170, zoom: 1, duree: 0.8 }; D.clip(q, 'repos', {}, 0.25); yield 1.0; const P = C.couloir.pensees[0]; N.pense.dire(P.texte, { expression: P.expression }); yield () => !N.pense.active;
    q.scene = false; q.libre = true; D.vue = null; N.aide = 9; D.butee = C.couloir.halte + 40; const P1 = C.couloir.pensees[1]; yield () => q.x > P1.x && q.auSol; D.clip(q, 'repos', {}, 0.2); N.pense.dire(P1.texte, { expression: P1.expression });
    yield () => !N.pense.active && q.x > C.couloir.halte - 480 && q.auSol; yield* rencontre();
  }
  // l'armure sort de l'ombre de la grande salle et barre le passage
  function* rencontre() {
    N.etat.chapitre = 'rencontre'; const q = D.h, w = D.v; N.aide = 0; q.libre = false; q.scene = true; D.marcher(q, C.couloir.halte, 260); w.visible = true; w.x = C.couloir.arche + 420; w.regard = -1; w.m.tourner('profil', -1); D.vue = { cx: 5480, zoom: 1, duree: 0.9 };
    yield 0.35; N.bruit('maille', 0.7, 0.85); D.marcher(w, C.couloir.violetta, 215); yield () => !q.auto; q.m.tourner('profil', 1); q.m.expression('surprise'); D.clip(q, 'surprise', {}, 0.12); D.vue = { cx: 5520, zoom: 1.2, bas: 1064, duree: 0.8 }; yield () => !w.auto; N.bruit('clash lourd', 0.35, 0.75); D.camera.secouer(0.2); yield 0.7; q.m.expression('neutre'); D.clip(q, 'repos', {}, 0.25);
    yield* N.parler('rencontre', { reste: 0.35 }); q.m.expression('fierte'); D.clip(q, 'repos', {}, 0.2); yield* passage3D();
  }
  // ================================================================ 2 · de la vue de côté à la troisième personne
  function* passage3D() {
    N.etat.chapitre = 'passage'; const q = D.h, w = D.v, cx = 5560, pas = 1.3, e15 = 15 * PI / 180; N.bandesC = 1; D.vue = { cx, zoom: 1, duree: 0.7, libre: true }; yield 0.9; D.butee = 1e6;
    D.marcher(w, C.couloir.arche + 900, pas / D.PX); yield 0.5; D.camera.cadrer(cx, 1080, 1, { x0: -1e5, x1: 1e5 });
    // même cadre, mêmes places, même pas : la 3D remplace le dessin sans que rien ne bouge
    S.poserSol('dalles'); salleFermee(); G.uFeux.value = 0; G.uFeuxDirect.value = 1; G.uLune.value = 1; S.cache.visible = true; S.cache.material.opacity = 1; N.vue = '3d'; N.melange = 1; A.mode = 'cine'; A.orateurs();
    A.placer3(v, D.versX(w.x), 0, PI / 2, 'a marche', { haut: true }); A.placer3(h, D.versX(q.x), 0, PI / 2, 'repos'); v.vx = pas; v.p.m.phase = w.m.phase; A.marcher(v, -8.6, 0.0, pas);
    const x3 = D.versX(cx), cy = 2.05; K.souffle = 0; K.couper([x3, cy + 21.5 * Math.sin(e15), 21.5 * Math.cos(e15)], [x3, cy, 0], 15.03);
    yield* anime(0.95, u => { N.melange = 1 - u; }); N.melange = 0; K.souffle = 1; A.marcher(h, -11.0, 0.75, 1.55);
    // la caméra décrit un quart de tour et vient se poser derrière elles : le couloir devient profond
    let t = 0; const c0 = new T.Vector3(x3, cy, 0); K.suivre((dt, Q) => { t += dt; const u = tresDoux(t / 3.1), az = lerp(0, -PI / 2 + 0.10, u), r = Math.exp(lerp(Math.log(21.5), Math.log(3.7), Math.pow(u, 0.8))), el = lerp(e15, 0.13, u), m = lerp(2.835, 2.0, u), f = 2 * Math.atan(m / r); const mx = (h.pos.x * 0.72 + v.pos.x * 0.28), mz = lerp(0, h.pos.z * 0.5, u), my = lerp(cy, h.pos.y + 1.35, u); Q.c.set(lerp(c0.x, mx, doux(t / 1.6)), my, mz); Q.p.set(Q.c.x + Math.sin(az) * Math.cos(el) * r, Q.c.y + Math.sin(el) * r, Q.c.z + Math.cos(az) * Math.cos(el) * r); Q.fov = f * 180 / PI; S.cache.material.opacity = 1 - doux((t - 0.15) / 1.1); S.cache.visible = S.cache.material.opacity > 0.01; }, 0);
    yield () => h.pos.x > -18.4; yield* salle();
  }
  // la grande salle se dévoile : les torches s'allument de proche en proche, la caméra s'élève
  function* salle() {
    N.etat.chapitre = 'salle'; S.cache.visible = false; N.bandesC = 1; const ts = S.torches && S.torches.length ? S.torches : SALLE25.tete.torches; const allumees = new Set(); yield 0.5;
    fond(6.2, u => { G.uFeux.value = 46 * u; ts.forEach((q, i) => { if (q[0] > -21 && !allumees.has(i) && G.uFeux.value > 2 + Math.hypot(q[0] + 17, q[2])) { allumees.add(i); if (allumees.size % 2) { N.bruit('torche', 0.55); N.bruit('torche 2', 0.6); } S.emettre('lueur', q[0], q[1] + 0.6, q[2], { n: 8, v: 1, vie: 0.8, r: 0.14, c: [1.4, 0.7, 0.25], monte: 1.4 }); } }); }, u => u);
    yield 1.15; K.trajet([[0, K.p, K.c, K.fov], [2.8, [-15.2, 2.9, 3.6], [-6, 2.7, -1.6], 62], [6.2, [-14.6, 6.2, 8.8], [-4.5, 1.5, -2.0], 64], [8.6, [-13.2, 8.0, 10.6], [-3.6, 1.2, -2.0], 62]], { dp: [0.12, 0.1, 0.05], doux: 0.6 });
    yield () => !v.auto && !h.auto; A.vers(v, h.pos.x, h.pos.z); A.vers(h, 0, 0); yield 2.2; h.p.m.expression('surprise'); K.aller([h.pos.x - 1.5, 1.5, h.pos.z + 2.5], [v.pos.x - 1.1, 1.52, 0.2], 46, 2.4, { dp: [0.05, 0, -0.05] }); yield 1.7; A.orateurs(); yield* N.parler('salle', { reste: 0.4 }); h.p.m.expression('neutre'); yield* envol();
  }
  /** La caméra monte sous la voûte : toute la salle, comme une maquette ; Cacasouille et Violetta s'effacent */
  function* envol(vite) { effacer(h, 1.1); effacer(v, 1.1); K.trajet([[0, K.p, K.c, K.fov], [1.7, [K.p.x * 0.5, 11, 15], [0, 1.5, -2.5], 52], [4.2, AIR.p, AIR.c, AIR.f]], { doux: 1, dp: [0, 0.10, 0.06] }); yield vite || 4.0; }

  // ================================================================ 3 · première épreuve
  function* presentation1() {
    N.etat.chapitre = 'defi1'; A.orateurs({ voix: true }); yield* N.parler('aerien', { reste: 0.2 }); A.reinitCoffres(); kn.forEach(e => { e.p.visible = false; });
    // le sable se lève par vagues depuis le centre, puis les objets de l'arène
    K.aller([0, 29.5, 21.5], [0, 0, -0.6], 46, 1.4); yield 1.2; N.bruit('eboulis', 0.9, 0.75); S.changerSol('sable', { duree: 4.8, choc: chute }); K.aller([0, 34, 25], [0, 0, -0.8], 47, 4.6); yield 4.4; A.objets(true, 2.4); yield 3.2;
    // la porte de l'est : cinq officiers, l'un derrière l'autre
    N.voileC = 1; N.voileV = 4; yield 0.28; K.couper([10.4, 0.95, -2.7], [16.6, 1.75, 0.1], 42, { dp: [-0.22, 0.02, -0.05] }); N.voileC = 0; yield 0.5; N.bruit('serrure', 0.8, 0.8); yield 0.5; N.bruit('porte ouvre', 1, 0.7); fond(1.9, u => S.porteE.regler(u), doux); S.emettre('fumee', 16.2, 0.2, 0, { n: 16, v: 1.2, vie: 1.8, r: 0.7, dr: 1.4, c: [0.42, 0.44, 0.52], a: 0.4, monte: 0.4, disp: 2 }); yield 1.0;
    const L = C.arene.ligne; kn.forEach((e, i) => { A.placer3(e, 21.4 + i * 1.75, 0, -PI / 2, 'a marche', { haut: true }); N.lancer((function* () { yield* A.allerA(e, 13.2, 0, 1.75); yield* A.allerA(e, 8.2, L.z[i] * 0.35, 1.75); yield* A.allerA(e, L.x, L.z[i], 1.75); A.vers(e, -30, L.z[i]); })(), 'file'); });
    yield 3.4; K.trajet([[0, K.p, K.c, K.fov], [3.2, [5.6, 1.35, -3.4], [13.4, 1.35, 0], 44], [6.6, [-1.2, 2.2, -4.4], [8.6, 1.2, 0], 46], [9.6, [-5.6, 2.1, 2.2], [5.5, 1.35, 0], 44]], { dp: [0.05, 0, -0.03], doux: 0.5 });
    yield () => !kn.some(e => e.auto) && Math.abs(kn[4].pos.x - L.x) < 0.1; yield 0.5; N.bruit('porte ferme', 0.7, 0.8); fond(1.2, u => S.porteE.regler(1 - u));
    // Violetta les présente
    A.placer3(v, -4.2, -2.3, PI / 2); A.placer3(h, -5.4, 0.45, PI / 2); A.orateurs(); K.couper([-7.7, 1.9, 2.55], [-1.2, 1.35, 0.0], 47, { dp: [0.09, 0, -0.03] }); yield 0.5; yield* N.parler('chevaliers', { reste: 0.25 });
    // un regard pour chacun : panoramique vif, le nom se pose, le salut
    for (let i = 0; i < 5; i++) { const e = kn[i], c = C.chevaliers[i], s = i % 2 ? 1 : -1, p = [e.pos.x - 2.35, 1.42, e.pos.z + 0.75 * s], c1 = [e.pos.x, 1.38, e.pos.z]; if (i) K.aller(p, c1, 34, 0.62, { dp: [0.09, 0.01, -0.03 * s] }); else K.couper(p, c1, 34, { dp: [0.09, 0.01, -0.03 * s] }); yield i ? 0.42 : 0.15; A.clip(e, 'a salut', {}, 0.15); N.bruit('degaine', 0.6, 0.9 + i * 0.04); N.nomme = { nom: c.nom, encre: c.encre, t: 0, d: 2.0 }; son.jouerEchantillon('voix', { vitesse: 0.9, volume: 0.6 }); yield 1.75; }
    kn.forEach(e => A.clip(e, 'a repos', { haut: true }, 0.4)); A.vers(v, h.pos.x, h.pos.z); v.p.cap = v.capC; A.vers(h, v.pos.x, v.pos.z); h.p.cap = h.capC; K.couper([-8.2, 1.62, -1.7], [-4.3, 1.42, -0.62], 43, { dp: [0.05, 0, 0.02] }); yield 0.35; yield* N.parler('defi1', { reste: 0.2 }); yield* N.montrerEpreuve(1);
  }
  function* combat1() {
    N.etat.chapitre = 'combat1'; let essai = 0;
    for (;;) {
      N.voileC = 1; N.voileV = 3.2; yield 0.42; A.viderEnnemis(); A.epreuve = 1; h.vie = A.vieMax = R.vie + Math.min(3, essai); h.coup = null; h.ondeCd = 0; const garde = essai && N.etat.epee; if (!garde) N.etat.epee = false; h.p.m.expression('neutre'); if (essai) { if (!garde) A.reinitCoffres(); A.annonces = []; } A.placer3(h, C.arene.depart[0], C.arene.depart[1], PI / 2); h.p.m.tient = !!garde; A.placer3(v, 0, -15.5, 0); const L = C.arene.ligne; kn.forEach((e, i) => { A.placer3(e, L.x, L.z[i], -PI / 2); e.vulnerable = true; }); A.camera(0, (K.S0 = { p: new T.Vector3(), c: new T.Vector3(), fov: 50 })); A.yaw = PI / 2; A.tangage = 0.2; A.yy = 0; A.camera(0, K.S0); K.couper(K.S0.p, K.S0.c, K.S0.fov); N.voileC = 0;
      if (!essai) N.musique('chevaliers', R.sons.arene, 0.6, 0); else { N.volume(R.sons.arene, 0.8); if (essai < 4) A.dire(MS.koLune); } jouer(0, PI / 2); A.indice = garde ? MS.pousse : MS.coffre; if (!essai) N.aide = 9; let perdu = false; A.surKO = () => { perdu = true; }; yield 1.1; kn.forEach(e => A.reveiller(e));
      N.lancer((function* () { yield () => N.etat.epee || A.epreuve !== 1; if (A.epreuve === 1) { A.indice = MS.pousse; yield 7; if (A.indice === MS.pousse) A.indice = null; } })(), 'indice');
      yield () => perdu || kn.every(e => ['dehors', 'tombe'].includes(e.etat) && !e.enAir); if (!perdu) break;
      essai++; N.etat.essais++; N.volume(0.12, 0.8); yield 1.7; N.voileC = 1; N.voileV = 1.6; yield 0.8; A.dire(MS.ko); N.arreterFils('indice'); yield 0.6;
    }
    A.surKO = null; yield 0.8; cine(); yield* victoire(1, 'victoire1');
  }
  /** Fin d'une épreuve : la caméra tourne autour d'elle, elle exulte, le parchemin se déroule */
  function* victoire(n, dialogue) {
    A.viderEnnemis(); N.etat.defis = n; h.capC = null; h.auto = null; const a = h.p.cap, px = h.pos.x, pz = h.pos.z; N.volume(0.2, 1.2); h.p.m.expression('sourire'); A.clip(h, 'victoire', {}, 0.2); const lim = (x) => cl(x, -15.2, 15.2); K.aller([lim(px + Math.sin(a + 0.5) * 3.4), 1.15, lim(pz + Math.cos(a + 0.5) * 3.4)], [px, 1.05, pz], 42, 1.7, { dp: [Math.cos(a) * 0.12, 0.03, -Math.sin(a) * 0.12] }); yield 1.5; N.bandesC = 1;
    yield* N.montrerVictoire(MS.victoires[n - 1]); h.p.m.expression('neutre'); A.clip(h, 'repos', {}, 0.3); if (dialogue) { A.orateurs(); if (n === 1) { A.placer3(v, cl(px + Math.sin(a) * 2.4, -13, 13), cl(pz + Math.cos(a) * 2.4, -13, 13), a + PI); K.couper([lim(px - Math.sin(a - 0.7) * 1.9), 1.62, lim(pz - Math.cos(a - 0.7) * 1.9)], [v.pos.x, 1.5, v.pos.z], 44, { dp: [0, 0, 0] }); } yield 0.3; yield* N.parler(dialogue, { reste: 0.25 }); }
  }

  // ================================================================ 4 · deuxième épreuve : les échecs
  function* presentation2() {
    N.etat.chapitre = 'defi2'; N.musique('echecs', R.sons.echecs * 0.7, 2.2, 0); A.epreuve = 2; h.p.m.tient = false; yield* envol(3.4); A.objets(false, 1.2); yield 1.5; N.bruit('eboulis', 0.9, 0.75); S.changerSol('echecs', { duree: 5, choc: chute, centre: [0, 0] }); K.aller(AIRE.p, AIRE.c, AIRE.f, 4.6); yield 4.7; yield* EC.installer(3.4);
    // au ras du marbre, entre les pièces géantes
    A.placer3(v, -1.2, -2.2, 0.15); A.placer3(h, 0.9, 2.2, PI + 0.4); A.orateurs(); N.voileC = 1; N.voileV = 4; yield 0.28; K.couper([4.6, 1.15, 3.4], [0, 2.15, -0.45], 48, { dp: [-0.10, 0.02, -0.02] }); N.voileC = 0; yield 0.6; yield* N.parler('defi2', { reste: 0.2 }); yield* N.montrerEpreuve(2); effacer(h, 1); effacer(v, 1); K.trajet([[0, K.p, K.c, K.fov], [1.5, [1.4, 13, 17], [0, 1, -1], 48], [3.4, AIRE.p, AIRE.c, AIRE.f]], { doux: 1 }); yield 3.4;
  }
  function* echecs() {
    N.etat.chapitre = 'echecs'; let r; N.volume(R.sons.echecs, 1.5);
    for (;;) {
      N.bandesC = 0; N.libererSouris(); r = yield* EC.partie(); if (r.gagnant === 0) break; N.bandesC = 1; A.orateurs({ voix: true }); if (r.raison === 'mat') { EC.annonce = { t: 0, texte: MS.mat }; yield 1.6; } else if (r.gagnant === null) { A.dire(r.raison === 'pat' ? MS.pat : MS.nulle[r.raison]); yield 1.6; }
      yield* N.parler(r.gagnant === 1 ? 'defaite2' : 'nulle2', { reste: 0.2 }); yield* EC.ranger(); yield* EC.installer(3.0);
    }
    // le roi noir vacille et tombe
    N.bandesC = 1; if (r.raison === 'mat') { EC.annonce = { t: 0, texte: MS.mat }; yield 1.5; } const q = EC.P.roi(1), x = -14 + 3.5 * (q % 8 + 0.5), z = -14 + 3.5 * ((q >> 3) + 0.5), sx = x > 0 ? -1 : 1; K.aller([cl(x + sx * 5.2, -13, 13), 2.4, Math.min(z + 8.5, 15)], [x, 2.6, z], 42, 2.6, { dp: [-sx * 0.12, 0, -0.10] }); yield 2.3; EC.coucher(1); yield 1.9; A.orateurs({ voix: true }); yield* N.parler(r.raison === 'abandon' ? 'abandon2' : 'victoire2', { reste: 0.2 }); N.etat.defis = 2; N.volume(0.2, 1); yield* N.montrerVictoire(MS.victoires[1]);
  }

  // ================================================================ 5 · l'histoire de Violetta
  function* histoire() {
    N.etat.chapitre = 'histoire'; A.epreuve = 0; N.musique('donjon', 0.4, 3); K.aller(AIR.p, AIR.c, AIR.f, 2.6); yield* EC.ranger(); N.bruit('eboulis', 0.9, 0.7); S.changerSol('pierre', { duree: 5, choc: chute }); feux(0.42, 5); lune(1.35, 5); yield 5.2;
    A.placer3(v, 0.35, 0.3, 0); A.placer3(h, 0, 15.6, PI); h.p.visible = false; A.orateurs({ cachee: true }); N.voileC = 1; N.voileV = 2.4; yield 0.5; const F = (p, c, f, o) => () => K.couper(p, c, f, o); F([0.2, 0.75, 9.4], [0.3, 2.15, 0], 40, { dp: [0, 0.02, -0.28] })(); N.voileC = 0; N.voileV = 1.2; yield 1.8;
    yield* N.parler('histoire', { reste: 0.3, plans: {
      1: () => {}, 2: F([2.9, 1.55, 3.0], [0.25, 1.5, 0.25], 34, { dp: [-0.10, 0, -0.03] }), 3: F([0.0, 2.4, -7.2], [0, 5.5, -16.4], 42, { dp: [0, 0.10, -0.24] }), 4: F([-3.5, 1.05, 1.7], [0.35, 1.62, 0.2], 34, { dp: [0.06, 0.02, 0.07] }),
      5: () => { A.vers(v, 0, 14); K.couper([0.95, 1.66, 2.75], [0.32, 1.66, 0.3], 28, { dp: [-0.03, 0, -0.10] }); }, 6: () => { A.placer3(h, 0, 13.3, PI); h.p.m.expression('doute'); A.orateurs(); K.couper([-1.35, 1.42, 10.2], [0.1, 1.22, 13.3], 38, { dp: [0.05, 0, 0.07] }); } } });
    // les cinq officiers reviennent : cinq colonnes d'esprit, puis l'acier
    const P = [[-3.1, -0.4], [-1.9, -2.7], [0.35, -3.6], [2.6, -2.7], [3.8, -0.4]]; K.couper([-4.6, 1.2, 6.8], [0.4, 1.5, -1.2], 48, { dp: [0.32, 0.05, -0.05] }); h.p.m.expression('neutre'); A.clip(h, 'repos', {}, 0.2); yield 0.5;
    for (let i = 0; i < 5; i++) { const e = kn[[2, 1, 3, 0, 4][i]], [x, z] = P[[2, 1, 3, 0, 4][i]]; A.placer3(e, 0.35 + (x - 0.35), z + 0.3, Math.atan2(0 - x, 13 - z) * 0.4); e.p.U.uEsprit.value = 1; e.p.U.uOpac.value = 0; A.esprit(x, 0.6, z, 12); N.bruit('esprit', 0.55, 0.85 + i * 0.05); fond(0.7, u => { e.p.U.uOpac.value = u; }); N.lancer((function* () { yield 0.75; yield* anime(0.9, u => { e.p.U.uEsprit.value = 1 - u; }); N.bruit('maille tombe', 0.5); })(), 'retour'); yield 0.42; }
    yield 1.2; h.p.m.expression('fierte'); if (N.etat.epee) h.p.m.tient = true; A.marcher(h, 0.2, 6.4, 1.9); K.aller([2.9, 1.25, 9.4], [0.1, 1.45, 1.2], 46, 2.6, { dp: [-0.07, 0, -0.03] }); yield () => !h.auto; A.clip(h, 'h garde', {}, 0.3); feux(0.95, 2.5);
    // elle prend sa garde ; contre-plongée, l'arme devant la lune
    A.vers(v, h.pos.x, h.pos.z); yield 0.4; A.clip(v, 'a garde', {}, 0.45); kn.forEach(e => { A.vers(e, h.pos.x, h.pos.z); A.clip(e, 'a garde', {}, 0.5); }); N.bruit('degaine', 0.9, 0.8); K.couper([0.9, 0.55, 4.1], [0.32, 1.75, 0.2], 40, { dp: [-0.05, 0.01, -0.12] }); N.musique('Violetta', R.sons.boss, 0.3, 0); yield 0.8; A.orateurs({ fige: true }); yield* N.parler('defi3', { reste: 0.2 }); yield* N.montrerEpreuve(3);
  }

  // ================================================================ 6 · troisième épreuve : Violetta
  function* boss() {
    N.etat.chapitre = 'boss'; const PV = R.violetta.pv, pal = R.violetta.paliers, ETAPES = [{ pv: PV, fin: pal[0], phase: 0 }, { pv: pal[0], vague: [0, 1], appel: 'appel1' }, { pv: pal[0], fin: pal[1], phase: 1 }, { pv: pal[1], vague: [2, 3, 4], appel: 'appel2' }, { pv: pal[1], fin: 0, phase: 2 }]; let k = 0, neuf = true, rate = false, rates = 0; if (!N.etat.epee) N.etat.epee = true; h.p.m.tient = true; A.epreuve = 3; const TOUR = (i) => [Math.sin(-1.9 + i * 0.95) * 12.2, -Math.cos(-1.9 + i * 0.95) * 12.2 + 1.2];
    while (k < 5) {
      const P = ETAPES[k]; let perdu = false, passe = false; A.surKO = () => { perdu = true; }; A.palier = () => { passe = true; };
      if (neuf || rate) {   // début du combat, ou reprise au dernier palier
        A.viderEnnemis(); h.vie = A.vieMax = R.vie + Math.min(3, rates); h.coup = null; h.ondeCd = 0; h.p.m.expression('neutre'); v.pv = P.pv; A.pvAff = P.pv; A.auraC = 0; if (rate) { A.placer3(h, 0, 7.2, PI); h.p.m.tient = true; A.placer3(v, 0, -1.2, 0); v.clip = ''; A.clip(v, 'a garde', {}, 0); }
        const reste = k < 2 ? [0, 1, 2, 3, 4] : k < 4 ? [2, 3, 4] : []; kn.forEach((e, i) => { if (!reste.includes(i)) { e.p.visible = false; return; } if (rate) { const [x, z] = TOUR(i); A.placer3(e, x, z, Math.atan2(-x, -z)); } else { const [x, z] = TOUR(i); e.etat = 'cine'; A.marcher(e, x, z, 2.6, { fin: () => { A.vers(e, 0, 0); } }); } e.vulnerable = false; });
        if (rate) { N.voileC = 0; N.volume(R.sons.boss, 0.8); if (rates < 4) A.dire(MS.koLune); } A.barreC = 1; A.yaw = Math.atan2(v.pos.x - h.pos.x, v.pos.z - h.pos.z); jouer(rate ? 0 : 1.5, A.yaw); if (neuf) N.aide = 7; yield neuf ? 1.7 : 1.0; A.lancerBoss(P.phase === undefined ? (k < 2 ? 0 : 1) : P.phase); neuf = rate = false;
      }
      A.plancher = P.fin === undefined ? P.pv : P.fin;
      if (P.vague) {
        // elle lève l'arme : ses officiers quittent le cercle et l'entourent d'un voile de lune
        yield () => !['saute', 'tourne'].includes(v.etat) || perdu; if (perdu) { yield* echec(); rate = true; rates++; continue; } A.gelK = true; A.mode = 'cine'; N.bandesC = 1; N.hudC = 0; h.etat = 'cine'; h.vx = h.vz = 0; h.enAir = false; h.pos.y = 0; h.p.U.uOpac.value = 1; A.clip(h, 'h garde', {}, 0.2); v.etat = 'cine'; v.volonte = [0, 0]; v.capC = Math.atan2(h.pos.x - v.pos.x, h.pos.z - v.pos.z); A.clip(v, 'a repos', { haut: true }, 0.2); const a = v.capC; K.aller([cl(v.pos.x + Math.sin(a + 0.95) * 3.6, -15, 15), 0.9, cl(v.pos.z + Math.cos(a + 0.95) * 3.6, -15, 15)], [v.pos.x, 1.6, v.pos.z], 44, 0.9, { dp: [0, 0.05, 0] }); A.orateurs({ fige: true }); yield 0.6; A.auraC = 1; N.bruit('magie', 0.9, 0.9); S.anneau(v.pos.x, v.pos.z, { rayon: 5, duree: 0.9, e: 0.12, c: [0.5, 0.7, 1.5] }); yield* N.parler(P.appel, { auto: 0.9 });
        for (const i of P.vague) { const e = kn[i]; if (!e.p.visible) { const [x, z] = TOUR(i); A.placer3(e, x, z, 0); } e.auto = null; A.reveiller(e); e.etat = 'approche'; } A.gelK = false; h.etat = 'libre'; A.lancerBoss(k < 2 ? 0 : 1); jouer(0.7); h.inv = 1; yield () => perdu || P.vague.every(i => ['tombe', 'dehors'].includes(kn[i].etat)); if (!perdu) { A.auraC = 0; N.bruit('givre', 0.9, 0.8); h.vie = Math.min(A.vieMax, h.vie + 1); S.anneau(v.pos.x, v.pos.z, { rayon: 6, duree: 0.7, e: 0.08, c: [0.5, 0.7, 1.5] }); }
      } else { v.phase = P.phase; yield () => perdu || passe; }
      if (perdu) { yield* echec(); rate = true; rates++; continue; } k++;
    }
    A.surKO = null; A.palier = null;
  }
  function* echec() { N.etat.essais++; N.volume(0.14, 0.8); yield 1.7; N.voileC = 1; N.voileV = 1.6; yield 0.8; A.dire(MS.ko); for (const e of kn) { e.p.roulis = 0; } yield 0.6; }

  // ================================================================ 7 · la libération, le miroir
  function* fin() {
    N.etat.chapitre = 'liberation'; A.viderEnnemis(); cine(); A.auraC = 0; v.vulnerable = false; v.etat = 'cine'; v.vx = v.vz = 0; v.pos.y = 0; v.capC = null; S.oterAnneaux(); kn.forEach(e => { if (e.etat === 'cine') e.p.visible = false; });
    // le dernier coup : le temps se dilate
    let ux = h.pos.x - v.pos.x, uz = h.pos.z - v.pos.z, l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; N.ralenti = 0.3; N.musique(null, 0, 1.2); N.bruit('clash lourd', 1, 0.6); K.secouer(0.6); S.emettre('lueur', v.pos.x, 1.3, v.pos.z, { n: 40, v: 5, vie: 1.2, r: 0.2, c: [0.7, 0.85, 1.5], frein: 2 }); A.clip(v, 'a touche', { sens: 1 }, 0.03); A.clip(h, 'h garde', {}, 0.2); const lim = (a) => cl(a, -15.3, 15.3); K.aller([lim(v.pos.x + ux * 1.2 + uz * 3.6), 1.0, lim(v.pos.z + uz * 1.2 - ux * 3.6)], [v.pos.x, 1.35, v.pos.z], 40, 1.1); yield 0.42; N.ralenti = 1;
    A.barreC = 0; v.p.cap = Math.atan2(ux, uz); feux(0.35, 4); lune(1.45, 4); A.clip(v, 'a chancelle', {}, 0.25); { const d = Math.hypot(v.pos.x, v.pos.z), m = d > 8 ? (d - 8) / d : 0, x0 = v.pos.x, z0 = v.pos.z; fond(1.7, u => { v.pos.x = x0 * (1 - m * u); v.pos.z = z0 * (1 - m * u); }); } yield 1.7; N.musique('adieu', R.sons.adieu, 2.5, 0);
    // l'axe de la scène : elle fait face à Cacasouille, la porte et le miroir restent derrière
    const X = v.pos.x, Z = v.pos.z; if (Math.abs(ux) > 0.75 || uz < 0.5) { ux = 0.25 * Math.sign(ux || 1); uz = 0.968; } const wx = uz, wz = -ux, P = (a, b, y) => [lim(X + ux * a + wx * b), y, lim(Z + uz * a + wz * b)], hx = lim(X + ux * 2.35), hz = lim(Z + uz * 2.35); v.capC = Math.atan2(ux, uz); K.couper(P(1.1, 4.4, 1.2), P(1.0, 0, 1.0), 40, { dp: [-wx * 0.05, 0, -wz * 0.05] }); A.marcher(h, hx, hz, 1.5, { fin: () => { A.vers(h, X, Z); h.p.m.tient = false; } });
    A.clip(v, 'a genou', { k: 0, souffle: 1.5, bas: 1 }, 0.25); let kg = 0; N.lancer(anime(1.15, u => { kg = u; v.p.m.parametres({ k: u }); }, u => u * u * (3 - 2 * u)), 'genou'); yield 0.85; N.bruit('maille tombe', 0.9, 0.8); son.jouer('lourd', 0.7); K.secouer(0.25); S.emettre('fumee', X, 0.1, Z, { n: 10, v: 1, vie: 1, r: 0.4, dr: 1.4, c: [0.45, 0.45, 0.5], a: 0.4 }); yield () => !h.auto; h.p.m.expression('tristesse'); v.basse = 0.80; yield 1.0; A.orateurs({ fige: true });
    const dit = C.dialogues.adieu.map((r, i) => [r[0], r[1], Object.assign({}, r[2], { plan: i + 1 })]); v.p.m.parametres({ souffle: 1.2 });
    yield* N.parler(dit, { lent: true, faible: 0.75, reste: 0.7, plans: {
      1: () => K.couper(P(1.1, 4.0, 1.15), P(0.95, 0, 0.98), 38, { dp: [-wx * 0.05, 0, -wz * 0.05] }), 2: () => { v.p.m.parametres({ bas: 0.35 }); K.couper(P(2.0, 0.85, 1.12), P(0, 0, 1.06), 32, { dp: [-ux * 0.05, 0, -uz * 0.05] }); }, 3: () => K.couper(P(0.35, -0.8, 1.38), [hx, 1.36, hz], 32, { dp: [ux * 0.05, 0, uz * 0.05] }),
      4: () => K.couper([X * 0.45 + 1.0, 1.35, Math.min(Z - 1.6, 5)], [0.1, 3.1, -16.8], 42, { dp: [-0.05, 0.05, -0.26] }), 5: () => { v.p.m.parametres({ bas: 0.1 }); K.couper(P(1.75, 0.55, 1.02), P(0, 0, 1.08), 30, { dp: [-ux * 0.06, 0, -uz * 0.06] }); } } });
    K.couper(P(0.45, -0.75, 1.36), [hx, 1.38, hz], 31, { dp: [ux * 0.04, 0, uz * 0.04] }); yield 0.5; yield* N.parler('repos', { reste: 0.6, lent: true });
    // l'armure se défait, pièce après pièce ; l'esprit s'élève dans le rayon de lune
    N.etat.chapitre = 'esprit'; K.aller(P(2.9, 3.6, 1.05), P(0.3, 0, 1.0), 42, 1.6, { dp: [0, 0.03, 0] }); yield 1.0; const sp = A.fantome || (A.fantome = (() => { const p = S.ajouterPantin(PANTIN3D.creer(N.ATL.Violetta, { taille: 1.95, vie: 0 })); p.m.tient = false; return p; })()); sp.m.jouer('a repos', {}, 0); sp.pos.set(X, -0.15, Z); sp.cap = Math.atan2(ux, uz); sp.U.uEsprit.value = 1; sp.U.uOpac.value = 0; sp.visible = true; sp.m.tient = false; sp.sansTache = true;
    A.defaire(v); v.p.demonter({ retard: 1.5 }); v.basse = 1; N.lancer((function* () { let t = 0; while (t < 13) { yield 1 / 60; t += 1 / 60; sp.maj(1 / 60, S.cam); sp.placer(S.cam); } sp.visible = false; sp.objet.visible = false; })(), 'esprit'); fond(1.8, u => { sp.U.uOpac.value = 0.95 * u; }); yield 1.4; N.bruit('esprit', 0.8, 0.8); h.p.m.expression('surprise'); A.clip(h, 'repos', {}, 0.3);
    // les cinq officiers saluent une dernière fois, et s'éteignent avec elle
    kn.forEach((e, i) => { const a = -1.15 + i * 0.575, r = 4.4; A.placer3(e, cl(X - ux * r * Math.cos(a) + wx * r * Math.sin(a), -13.6, 13.6), cl(Z - uz * r * Math.cos(a) + wz * r * Math.sin(a), -13.6, 13.6), Math.atan2(ux, uz)); e.p.U.uEsprit.value = 1; e.p.U.uOpac.value = 0; N.lancer((function* () { yield 0.5 + i * 0.16; A.clip(e, 'a salut', {}, 0.2); yield* anime(1.0, u => { e.p.U.uOpac.value = 0.8 * u; }); yield 2.3 + i * 0.12; yield* anime(1.6, u => { e.p.U.uOpac.value = 0.8 * (1 - u); e.p.pos.y = 0.5 * u; }); e.p.visible = false; A.esprit(e.pos.x, 1, e.pos.z, 8); })(), 'salut'); });
    K.trajet([[0, K.p, K.c, K.fov], [2.6, P(4.6, 2.4, 1.0), P(0, 0, 1.9), 44], [6.2, P(4.9, 1.2, 0.8), P(0, 0, 4.4), 48], [8.8, P(5.1, 0.6, 0.75), P(-0.2, 0, 6.6), 50]], { doux: 0.8 }); fond(8.4, u => { sp.pos.y = -0.15 + 6.8 * Math.pow(u, 1.55); if (Math.random() < 0.5) S.emettre('lueur', X, sp.pos.y + 0.4 + Math.random(), Z, { n: 1, v: 0.3, vie: 1.5, r: 0.1, c: [0.75, 0.88, 1.4], disp: 0.9, monte: 0.2 }); }, u => u); yield 6.4; yield* anime(2.0, u => { sp.U.uOpac.value = 0.95 * (1 - u); }); son.jouer('eclat', 0.6); S.emettre('lueur', X, sp.pos.y + 1.2, Z, { n: 60, v: 2.2, vie: 2.4, r: 0.13, c: [0.75, 0.88, 1.4], frein: 1.1 }); lune(1.7, 1.4); yield 1.3; yield* miroir(hx, hz);
  }
  // le miroir quitte sa niche : griffes, tremblement, souffle, puis un long vol jusqu'à elle
  function* miroir(hx, hz) {
    N.etat.chapitre = 'miroir'; v.p.visible = false; const M = S.miroir, H0 = S.halo, U = S.miroirU, p0 = S.miroirPose.clone(); lune(1.25, 3); K.couper([1.5, 3.1, -8.6], [0, 5.4, -16.4], 42, { dp: [-0.10, 0.08, -0.22] }); fond(3.4, u => { U.uK.value = lerp(0.35, 1, u); U.uL.value.set(lerp(0.75, 1.1, u), lerp(0.75, 1.12, u), lerp(0.78, 1.2, u)); H0.material.uniforms.uK.value = lerp(0.35, 1.1, u); }); yield 1.0; N.bruit('magie', 0.7, 0.8);
    for (let i = 0; i < 4; i++) { const g = S.griffes[[0, 2, 1, 3][i]], a = g.userData.a, q = g.userData.p; N.bruit('serrure', 0.7, 0.8 + i * 0.05); son.jouer('clonk', 0.7); K.secouer(0.12); fond(0.5, u => { g.position.set(q.x + Math.cos(a) * 0.34 * u, q.y + Math.sin(a) * 0.34 * u, q.z - 0.12 * u); }, sortie); S.emettre('fumee', q.x, q.y, q.z + 0.15, { n: 4, v: 0.4, vie: 1.1, r: 0.16, dr: 1.4, c: [0.6, 0.58, 0.55], a: 0.45, g: 0.4 }); yield 0.42; }
    yield* anime(0.9, (u, t) => { M.position.set(p0.x + Math.sin((t || 0) * 52) * 0.012, p0.y + Math.sin((t || 0) * 61) * 0.012, p0.z + 0.10 * u); }); N.bruit('esprit', 0.7, 1.1);
    // il se décolle du mur, descend d'un souffle (anticipation), puis s'avance
    const cap = Math.atan2(0 - hx, -17 - hz); h.capC = cap; h.auto = null; h.p.m.expression('surprise'); A.clip(h, 'repos', {}, 0.3); const p3 = new T.Vector3(hx + Math.sin(cap) * 0.62, 1.42, hz + Math.cos(cap) * 0.62), B = [p0.clone().add(new T.Vector3(0, 0, 0.10)), new T.Vector3(0, 4.7, p0.z + 2.4), new T.Vector3(lerp(0, hx, 0.45), 5.6, lerp(p0.z, hz, 0.55)), p3], bez = (u, o) => { const w = 1 - u; return o.set(0, 0, 0).addScaledVector(B[0], w * w * w).addScaledVector(B[1], 3 * w * w * u).addScaledVector(B[2], 3 * w * u * u).addScaledVector(B[3], u * u * u); };
    const bx = -Math.sin(cap), bz = -Math.cos(cap), lat = [bz, -bx], pos = (a, b, y) => [cl(hx + bx * a + lat[0] * b, -15.3, 15.3), y, cl(hz + bz * a + lat[1] * b, -15.3, 15.3)]; let vol = true, tv = 0; const DV = 7.4, q = new T.Vector3();
    N.lancer((function* () { while (vol) { yield 1 / 60; tv += 1 / 60; const u = cl(tv / DV, 0, 1), e = lerp(doux(u), tresDoux(u), 0.5); bez(e, q); M.position.copy(q); M.position.y += 0.07 * Math.sin(tv * 1.7) * Math.sin(u * PI); M.scale.setScalar(lerp(1, 0.27, doux((u - 0.25) / 0.75))); M.rotation.z = 0.10 * Math.sin(tv * 1.1) * Math.sin(u * PI); const dx = K.p.x - M.position.x, dz = K.p.z - M.position.z; M.rotation.y = Math.atan2(dx, dz) * doux(u * 2.2) * 0.8; H0.position.copy(M.position).addScaledVector(q.copy(K.p).sub(M.position).normalize(), -0.08); H0.quaternion.copy(S.cam.quaternion); H0.scale.setScalar(lerp(1, 0.34, u)); if (Math.random() < 0.34) S.emettre('lueur', M.position.x, M.position.y, M.position.z, { n: 1, v: 0.14, vie: 1.7, r: 0.07, c: [0.8, 0.9, 1.35], disp: 1.5 * M.scale.x, g: 0.12 }); } })(), 'vol');
    K.trajet([[0, K.p, K.c, K.fov], [2.7, [cl(hx * 0.4 + 1.4, -14, 14), 2.3, cl(lerp(-16, hz, 0.62), -10, 15)], [0, 5.0, -13.2], 46], [5.2, pos(2.7, 1.25, 1.75), [lerp(0, hx, 0.6), 3.0, lerp(-16, hz, 0.62)], 48], [7.6, pos(2.1, 1.15, 1.6), [p3.x, 1.5, p3.z], 42]], { doux: 0.45, dp: [Math.sin(cap) * 0.05, 0, Math.cos(cap) * 0.05] }); yield 5.6; A.clip(h, 'h recoit', { k: 0 }, 0.2); h.etat = 'recoit'; N.lancer(anime(1.5, u => h.p.m.parametres({ k: u })), 'mains'); yield 1.75;
    // il se pose dans ses mains : éclat doux, puis son visage éclairé
    vol = false; son.jouer('artefact'); son.jouer('eclat', 0.7); S.emettre('lueur', p3.x, p3.y, p3.z, { n: 40, v: 1.8, vie: 1.6, r: 0.1, c: [0.85, 0.94, 1.4], frein: 1.6 }); N.voileCouleur = '226,236,255'; N.voile = 0; N.voileC = 0.75; N.voileV = 2.2; yield 0.36; const F = [hx + Math.sin(cap + 0.42) * 2.35, 1.30, hz + Math.cos(cap + 0.42) * 2.35]; K.couper(F, [hx + Math.sin(cap) * 0.2, 1.52, hz + Math.cos(cap) * 0.2], 42, { dp: [-Math.sin(cap) * 0.05, 0, -Math.cos(cap) * 0.05] }); N.voileC = 0; N.voileV = 1.1; M.scale.setScalar(0.25); M.position.set(hx + Math.sin(cap) * 0.34, 0.98, hz + Math.cos(cap) * 0.34); M.rotation.set(0, Math.atan2(F[0] - hx, F[2] - hz), 0); H0.position.copy(M.position); H0.scale.setScalar(0.3); H0.lookAt(F[0], F[1], F[2]); H0.position.addScaledVector(q.set(Math.sin(cap), 0, Math.cos(cap)), -0.05); h.p.m.expression('sourire'); yield 1.0; N.voileCouleur = '0,0,0';
    N.bandeau.montrer(MS.miroir[0], MS.miroir[1], { duree: 5 }); N.etat.artefact = true; J2D.message({ cadeau: 'artefact', nom: C.artefact }); yield () => !N.bandeau.liste.length; A.orateurs({ fige: true }); yield* N.parler('miroir', { reste: 0.3 }); yield* sceau(hx, hz, cap);
  }
  // le premier faisceau : le sceau de lune qui ferme la sortie
  function* sceau(hx, hz, cap) {
    N.etat.chapitre = 'faisceau'; S.miroir.visible = S.halo.visible = false; N.etat.miroir = true; h.p.m.expression('neutre'); if (!A.sceauM) { A.sceauM = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.ShaderMaterial({ uniforms: { uA: { value: 0 }, uP: { value: 0 }, uT: G.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float uA,uP,uT; void main(){ float d=length(u), a=atan(u.y,u.x); float an=smoothstep(.035,.0,abs(d-.86))+smoothstep(.02,.0,abs(d-.76))*.7; float ray=smoothstep(.10,.0,abs(fract(a/6.283*16.+uT*.02)-.5)-.12)*step(.77,d)*step(d,.85); float l=smoothstep(.02,-.02,length(u-vec2(-.02,0.))-.46)*smoothstep(-.02,.02,length(u-vec2(.20,.04))-.38); float g=pow(max(0.,1.-d),1.4)*.35; float v=an+ray*.6+l*(.8+.2*sin(uT*2.)); float fis=step(fract(sin(dot(floor(u*9.),vec2(12.9,78.2)))*43758.5),uP*1.05); vec3 c=mix(vec3(.45,.66,1.4),vec3(1.3,1.3,1.4),uP); gl_FragColor=vec4(c*(v*(1.-fis)+g)*uA,1.); }' })); A.sceauM.position.set(0, 1.5, -16.78); A.sceauM.renderOrder = 6; S.scene.add(A.sceauM); } const Sc = A.sceauM.material.uniforms; A.sceauM.visible = true; Sc.uP.value = 0; h.p.cap = cap; h.capC = null; h.etat = 'cine'; A.clip(h, 'repos', {}, 0.3); feux(0.8, 2); lune(1.1, 2);
    K.aller([cl(hx * 0.5, -12, 12), 2.0, -9.2], [0, 1.6, -16.8], 42, 1.8, { dp: [0, 0, -0.1] }); fond(1.6, u => { Sc.uA.value = u; }); N.bruit('givre', 0.7, 0.8); yield 2.1; A.epreuve = 0; h.vie = R.vie; jouer(1.4, Math.atan2(0 - h.pos.x, -17 - h.pos.z)); A.indice = MS.faisceau; let c = 0; while (c < 1) { yield 1 / 60; if (A.surSceau && A.faisceau >= 0.99) { c += 1 / 60 / 1.7; if (Math.random() < 0.1) K.secouer(0.12); } else c = Math.max(0, c - 1 / 60 / 3); Sc.uP.value = c; }
    // il cède : la porte s'ouvre sur la nuit
    A.faisceauForce = new T.Vector3(0, 1.55, -16.75); cine(); h.etat = 'faisceau'; son.jouer('eclat'); N.bruit('clash lourd', 0.8, 0.6); N.bruit('eboulis 2', 0.7); K.secouer(0.6); S.emettre('lueur', 0, 1.5, -16.4, { n: 70, v: 5, vie: 1.4, r: 0.16, c: [0.85, 0.95, 1.5], frein: 1.4 }); S.emettre('trait', 0, 1.5, -16.4, { n: 40, v: 7, vie: 0.8, r: 0.3, g: 5, c: [0.8, 0.95, 1.5], all: 3 }); yield* anime(0.45, u => { Sc.uA.value = 1 - u; }); A.sceauM.visible = false; A.faisceauForce = null; h.etat = 'cine'; A.clip(h, 'repos', {}, 0.3); N.bruit('porte ouvre', 1, 0.65); fond(2.4, u => { S.porteN.regler(u); S.lueurN.material.uniforms.uK.value = 1.6 * u; }); K.aller([cl(h.pos.x + 1.5, -12, 12), 1.75, cl(h.pos.z + 3.0, -11, 15)], [cl(h.pos.x * 0.3, -3, 3), 1.6, -14], 44, 2.4); yield 2.8; yield* versCote();
  }
  // la caméra revient de profil : on retrouve la vue de côté
  function* versCote() {
    N.etat.chapitre = 'retour'; const z0 = Math.max(-9, Math.min(h.pos.z, 0)); A.marcher(h, 0, -13.5, 1.575); let t = 0; const e = 15 * PI / 180, p0 = K.p.clone().sub(new T.Vector3(h.pos.x, 1.6, h.pos.z)), r0 = p0.length(), az0 = Math.atan2(p0.x, p0.z), el0 = Math.asin(cl(p0.y / r0, -1, 1)), m0 = Math.tan(K.fov * PI / 360) * r0; N.bandesC = 0;
    K.suivre((dt, Q) => { t += dt; const u = tresDoux(t / 3.6); let d = PI / 2 - az0; d = Math.atan2(Math.sin(d), Math.cos(d)); const az = az0 + d * u, r = Math.exp(lerp(Math.log(r0), Math.log(21.5), Math.pow(u, 1.3))), el = lerp(el0, e, u), m = lerp(m0, 2.835, u); Q.c.set(h.pos.x, lerp(1.6, h.pos.y + 2.5, u), h.pos.z - 0.9 * u); Q.p.set(Q.c.x + Math.sin(az) * Math.cos(el) * r, Q.c.y + Math.sin(el) * r, Q.c.z + Math.cos(az) * Math.cos(el) * r); Q.fov = 2 * Math.atan(m / r) * 180 / PI; S.cam.near = lerp(0.12, 15, doux((t - 1.2) / 2)); S.cam.updateProjectionMatrix(); }, 0.01);
    yield 2.7; D.aller('sortie', C.sortie.depart); D.orateurs(); D.h.libre = false; D.h.scene = true; D.v.visible = false; D.chat.a = D.chat.ac = 0; D.marcher(D.h, C.sortie.depart + 330, 300); D.camera.cadrer(C.sortie.depart + 340, 1080, 1, { x0: 0, x1: C.sortie.longueur }); D.vue = { cx: C.sortie.depart + 340, zoom: 1, duree: 0.6 }; yield* anime(1.0, u => { N.melange = u; }); N.vue = '2d'; N.melange = 0; S.cam.near = 0.12; S.cam.updateProjectionMatrix(); yield* sortieFinale();
  }
  // ================================================================ 8 · la sortie
  function* sortieFinale() {
    N.etat.chapitre = 'sortie'; garder('sortie'); const q = D.h; yield () => !q.auto; yield 0.3; N.pense.dire(C.sortie.pensee[0], { expression: C.sortie.pensee[1] }); yield () => !N.pense.active; q.scene = false; q.libre = true; D.vue = null; D.butee = C.sortie.porte + 40; N.hudC = 0; N.volume(0.45, 2);
    yield () => q.x > C.sortie.porte - 330 && q.auSol; q.libre = false; q.scene = true; D.vue = { cx: C.sortie.porte - 60, zoom: 1, duree: 0.9 }; D.marcher(q, C.sortie.porte - 150, 190); yield () => !q.auto; q.m.tourner('profil', 1); D.clip(q, 'repos', {}, 0.3); q.m.expression('fierte'); yield 1.1; N.etat.chapitre = 'derniere image'; yield 0.25;
    D.marcher(q, C.sortie.porte + 420, 210); yield 0.5; N.voileC = 1; N.voileV = 0.7; fond(1.2, u => { q.a = 1 - u; }); N.musique(null, 0, 2.2); yield 1.7; garder(null); N.etat.chapitre = 'fin'; N.fin = { t: 0 }; N.voileC = 0.35; J2D.message({ cadeau: 'fin' });
  }

  // ================================================================ enchaînement (et départs directs pour les essais : ?scene=…)
  const CH = ['debut', 'rencontre', 'passage', 'defi1', 'combat1', 'defi2', 'echecs', 'histoire', 'boss', 'fin', 'miroir', 'sceau', 'sortie'];
  function preparer(s) {   // met la salle dans l'état où ce chapitre commence
    const n = CH.indexOf(s); N.voile = 1; N.voileC = 0; if (n < 3) return; N.vue = s === 'sortie' ? '2d' : '3d'; salleFermee(); G.uFeux.value = 60; A.mode = 'cine'; S.poserSol(n < 4 ? 'dalles' : n < 6 ? 'sable' : n < 8 ? 'echecs' : 'pierre'); if (n === 4 || n === 5) A.objets(true, 0); if (n > 4) N.etat.epee = true; K.couper(AIR.p, AIR.c, AIR.f); N.bandesC = s === 'sortie' ? 0 : 1; if (n === 5) { A.placer3(h, 0, 0, PI / 2); A.placer3(v, 2, 0, -PI / 2); } if (n === 9) { A.placer3(h, 0.5, 4, PI); A.placer3(v, 0, 1, 0); }
    if (n > 9) { G.uFeuxDirect.value = 0.6; A.placer3(h, 0, 4, PI); } if (n === 8) { A.placer3(h, 0.2, 6.4, PI); A.placer3(v, 0.35, 0.3, 0); kn.forEach((e, i) => A.placer3(e, -3 + i * 1.6, -2, 0)); } if (n === 11) S.miroir.visible = S.halo.visible = false;
  }
  // point de reprise : si la page est rechargée en route, on peut repartir de la dernière épreuve commencée
  const CLE = 'cadeau-noel-2.5-reprise'; function garder(c) { try { if (c) localStorage.setItem(CLE, c); else localStorage.removeItem(CLE); } catch (e) { /* stockage indisponible */ } } N.oublier = () => garder(null);
  function* derouler(s) {
    if (s === 'debut' && !window.TEST25) { let c = null; try { c = localStorage.getItem(CLE); } catch (e) { /* rien */ } if (c && MS.chapitres[c]) { N.voile = N.voileC = 0; N.vue = '2d'; N.noir = true; const r = yield* N.demander([[MS.reprendre[0].replace('{chapitre}', MS.chapitres[c]), 'oui'], [MS.reprendre[1], 'non']]); N.noir = false; if (r === 'oui') s = c; else garder(null); } }
    const n = Math.max(0, CH.indexOf(s)); preparer(CH[n]);
    if (n === 0) yield* couloir(); else if (n === 1) { D.aller('couloir', 4700); D.orateurs(); N.musique('donjon', R.sons.donjon, 1); yield 0.3; yield* rencontre(); } else if (n === 2) { D.aller('couloir', C.couloir.halte); D.orateurs(); D.v.visible = true; D.v.x = C.couloir.violetta; D.camera.cadrer(5520, 1080, 1, { x0: -1e5, x1: 1e5 }); D.h.scene = true; yield* passage3D(); }
    if (n <= 3) { garder('defi1'); yield* presentation1(); } if (n <= 4) { garder('combat1'); yield* combat1(); } if (n <= 5) { garder('defi2'); yield* presentation2(); } else if (n === 6) { N.musique('echecs', R.sons.echecs, 1, 0); K.couper(AIRE.p, AIRE.c, AIRE.f); yield* EC.installer(); } if (n <= 6) { garder('echecs'); yield* echecs(); } if (n <= 7) { garder('histoire'); yield* histoire(); } if (n <= 8) { garder('boss'); yield* boss(); } if (n <= 9) { garder('fin'); yield* fin(); }  else if (n === 10) yield* miroir(0, 4); else if (n === 11) yield* sceau(0, 4, PI); else { D.aller('sortie'); D.orateurs(); D.h.scene = true; N.musique('adieu', 0.45, 1, 60); yield* sortieFinale(); }
  }
  N.demarrer = (s) => N.lancer(derouler(s), 'scenario'); N.chapitres = CH;
};
