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
  LIBRES.push([BF.x - 500, BF.x + 700], [OB.arene[0], OB.arene[1]], [ST.x - 2600, ST.x + 2000]);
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

  // ============================================================ LA CLAIRIÈRE DES CERFS
  const harde = []; let roi = null;
  const sc = { etat: 'avant', t: 0 };
  function cerf(x, plan, taille, espece) {
    const m = (N.MOD[espece] || N.MOD.Cerf).creer({ vue: 'profil', regard: -1 }); m.tourner('profil', Math.random() < 0.6 ? -1 : 1); m.jouer('cerf aguets', { alerte: 0 }, Math.random());
    return { m, x, plan, taille, espece: espece || 'Cerf', ech: taille / m.m.hauteur, alpha: 1, t: Math.random() * 5, dir: -1, vx: 0, broute: Math.random() < 0.7, ph: Math.random() * 6, dirV: m.regard || (Math.random() < 0.6 ? -1 : 1), tete: 0 };
  }
  function creerHarde() {
    // 20 déc. : des cerfs, des biches (sans bois) et des faons
    // 20 déc. (2) : en petits groupes sur plusieurs profondeurs (loin dans la brume, au milieu, deux plus près), tailles variées
    const pos = [[-620, 0.42, 420, 'Biche'], [-430, 0.44, 250, 'Biche'], [-260, 0.6, 470, 'Cerf'], [-80, 0.62, 410, 'Biche'], [70, 0.64, 240, 'Biche'],
      [380, 0.5, 450, 'Cerf'], [560, 0.52, 400, 'Biche'], [760, 0.72, 430, 'Biche'], [930, 0.74, 260, 'Biche'], [1150, 0.46, 430, 'Cerf'],
      [1330, 0.58, 390, 'Biche'], [1480, 0.4, 380, 'Biche'], [1650, 0.56, 480, 'Cerf'], [1820, 0.6, 230, 'Biche']];
    for (const [dx, p, t, e] of pos) harde.push(cerf(SC.x + 500 + dx, p, t, e));
    harde.sort((a, b) => a.plan - b.plan);   // les plus loin d'abord
  }
  function majScene(dt) {
    const h = N.h; sc.t += dt;
    if (sc.etat === 'avant') {
      if (h.x > SC.x - 2600 && !harde.length) creerHarde();
      if (h.x >= SC.x && h.etat === 'libre' && h.auSol) {
        sc.etat = 'arrivee'; sc.t = 0; N.cine(); N.marcherVers(SC.x + 120, () => {
          h.dos = true; h.m.tourner('dos'); N.clip('repos', {}, 0.3); sc.etat = 'dos'; sc.t = 0; h.m.expression('surprise');
          const f = N.fee; if (f) { f.etat = 'cine'; f.cible = { x: h.x + 170, y: h.y - 300, vitesse: 2 }; f.m.tourner('dos'); f.vue = 'dos'; }
        });
      }
    } else if (sc.etat === 'dos') {
      h.prof = Math.max(-0.32, h.prof - dt * 0.4); if (N.fee) N.fee.prof = h.prof;
      if (sc.t > 1.4 && !sc.p1) { sc.p1 = true; N.pense.dire(N.PE.cerfs, { expression: 'joie', apres: () => {
        for (const c of harde) { c.alerte = true; c.m.tourner('profil', 1); c.dirV = 1; }   // toutes les têtes se tournent vers la même direction
        N.plusTard(1.4, () => N.pense.dire(N.PE.direction, { expression: 'surprise', apres: () => { sc.etat = 'roi'; sc.t = 0; creerRoi(); N.pense.dire(N.PE.labas, { expression: 'surprise' }); } }));
      } }); }
    } else if (sc.etat === 'roi') {
      if (roi.etat === 'arrive' && sc.t > 4.6 && !sc.p2) { sc.p2 = true; roi.etat = 'la'; N.pense.dire(N.PE.immense, { expression: 'surprise', apres: () => { for (const c of harde) c.agite = true; roi.agite = true; son.jouer('hurle', 0.2); N.plusTard(2, () => N.pense.dire(N.PE.agites, { expression: 'inquietude', apres: () => { sc.etat = 'voix'; sc.t = 0; N.voix(0.2); } })); } }); }
    } else if (sc.etat === 'voix') {
      if (sc.t > 1.2 && !sc.fuite) { sc.fuite = true; roi.etat = 'regarde'; roi.tr = 0; harde.forEach((c, i) => { c.fuit = true; c.retard = i * 0.07; c.m.tourner('profil', -1); c.dirV = -1; c.m.jouer('qd marche', { cadence: 13, amplitude: 1 }, 0.2); c.vx = -(700 + (i % 3) * 40); }); son.jouer('pierre', 0.3); N.bruit('roches', 0.3, 0.6); }
      if (sc.t > 6.4) {
        sc.etat = 'fini'; h.dos = false; h.prof = 0; N.tourner(1); h.m.expression('inquietude'); N.libre();
        const f = N.fee; if (f) { f.etat = 'suit'; f.prof = 0; f.m.tourner('profil', 1); f.vue = 'profil'; }
        N.musique('aventure', 0.32);
      }
    }
    for (const c of harde) {
      c.t += dt;
      if (c.fuit) { if (c.retard > 0) { c.retard -= dt; } else { c.x += c.vx * dt; c.ph += dt * 12.5; c.galop = true; c.alpha = Math.max(0, c.alpha - dt * 0.22); } }
      else { c.m.parametres({ alerte: c.alerte ? 1 : 0, agite: c.agite ? 1 : 0, tete: c.alerte ? 0 : 18 }); const cible = c.alerte ? -0.04 : c.broute ? 0.62 + 0.05 * Math.sin(c.t * 2.3) : 0.08 * Math.sin(c.t * 0.6); c.tete += (cible - c.tete) * Math.min(1, dt * 3); }
      c.m.maj(dt);
    }
    if (roi) majRoi(dt);
  }
  function creerRoi() { roi = { x: SC.x + 2700, plan: 0.5, taille: 900, etat: 'arrive', cible: SC.x + 1050, alpha: 0, ph: 0, face: 0, marche: 1, agite: false }; son.jouer('hurle', 0.15); }
  function majRoi(dt) {
    const r = roi;
    if (r.etat === 'arrive') { r.alpha = Math.min(1, r.alpha + dt * 0.5); const dx = r.cible - r.x; if (Math.abs(dx) > 10) { r.x += Math.sign(dx) * 140 * dt; r.ph += dt * 3.2; r.marche = 1; } else r.marche = 0; }
    else if (r.etat === 'la') { r.marche = 0; }
    else if (r.etat === 'regarde') {   // la harde file ; lui reste, tourne la tête vers elle, la regarde… puis s'en va le dernier
      r.tr += dt; r.face = Math.min(1, Math.max(0, (r.tr - 0.8) / 0.5)) * (r.tr < 3.6 ? 1 : Math.max(0, 1 - (r.tr - 3.6) / 0.4));
      if (r.tr > 4.1) { r.etat = 'fuit'; son.jouer('hurle', 0.12); }
    }
    else if (r.etat === 'fuit') { r.marche = 2; r.ph += dt * 12; r.x -= 640 * dt; r.alpha = Math.max(0, r.alpha - dt * 0.28); }
  }
  // 20 déc. (2) : un cerf « photo » fait des pièces du roi cerf de Louenn (corps, paire de pattes avant, paire de pattes arrière,
  // tête de profil ou de face). Allures : 0 repos (respire, peut brouter), 1 marche, 2 galop bondissant : les pattes arrière
  // poussent ensemble, suspension étendue, les avant se posent, suspension groupée ; le corps tangue et décolle du sol.
  // Biches et faons : même corps éclairci, tête sans bois (on garde le bas de la tête).
  const TEINTE = new Map();
  function teinteCerf(im, cle) {
    if (!cle) return im; const k2 = cle + im.width; if (TEINTE.has(k2)) return TEINTE.get(k2);
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
    g.filter = cle === 'faon' ? 'brightness(1.28) saturate(1.05) sepia(0.25)' : 'brightness(1.16) saturate(0.95) sepia(0.12)'; g.drawImage(im, 0, 0); TEINTE.set(k2, c); return c;
  }
  // 20 déc. (3) : les deux pattes de chaque paire séparées (chaque patte a son pivot et sa phase), tête dessinée DERRIÈRE le corps
  // (le cou sort de l'épaule, plus de raccord visible), bois intacts ; galop transverse : arrière, arrière, avant, avant, suspension.
  const PATTES = {};
  function pattesSeparees(im, nom, avant) {
    const cle = nom + (avant ? 'A' : 'R') + im.width; if (PATTES[cle]) return PATTES[cle];
    const W2 = im.width, H2 = im.height, coupe = Math.round(W2 * (avant ? 0.5 : 0.52)), haut = avant ? 0 : Math.round(H2 * 0.34), res = [];
    for (const [x0, x1] of [[0, coupe], [coupe, W2]]) {
      const c = document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d');
      g.save(); g.beginPath(); g.rect(x0, haut, x1 - x0, H2 - haut); if (haut && x0 === 0) g.rect(0, 0, W2, haut + 2); g.clip(); g.drawImage(im, 0, 0); g.restore();   // la cuisse n'est gardée qu'une fois
      // on ne garde que le plus grand morceau (pas de bouts de l'autre patte qui flottent)
      const d = g.getImageData(0, 0, W2, H2), A = d.data, lab = new Int32Array(W2 * H2); let n = 0, best = 0, bestN = 0; const pile = [];
      for (let i = 0; i < W2 * H2; i++) { if (lab[i] || A[i * 4 + 3] < 30) continue; n++; let cnt = 0; pile.push(i); lab[i] = n;
        while (pile.length) { const q = pile.pop(); cnt++; const qx = q % W2, qy = (q - qx) / W2;
          for (const r of [q - 1, q + 1, q - W2, q + W2]) { if (r < 0 || r >= W2 * H2 || lab[r] || A[r * 4 + 3] < 30) continue; if ((r === q - 1 && qx === 0) || (r === q + 1 && qx === W2 - 1)) continue; lab[r] = n; pile.push(r); } void qy; }
        if (cnt > bestN) { bestN = cnt; best = n; } }
      for (let i = 0; i < W2 * H2; i++) if (lab[i] !== best && A[i * 4 + 3] >= 30) A[i * 4 + 3] = 0;
      g.putImageData(d, 0, 0);
      res.push({ c, cx: (x0 + x1) / 2 });
    }
    PATTES[cle] = res; return res;
  }
  function cerfPhoto(x, y, k, o) {
    const I = (n) => N.IMG['roi cerf ' + n]; let C2 = I('corps'), PA = I('patte avant'), PR = I('patte arriere'), TP = I('tete profil'); const TF = I('tete face');
    if (!C2 || !PA || !PR || !TP) return;
    const t2 = o.biche ? (o.faon ? 'faon' : 'biche') : null; C2 = teinteCerf(C2, t2); PA = teinteCerf(PA, t2); PR = teinteCerf(PR, t2); TP = teinteCerf(TP, t2);
    const ph = o.ph || 0, al = o.allure || 0, a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0) return;
    const sus = al === 2 ? Math.max(0, Math.sin(ph - 0.6)) : 0, lift = al === 2 ? -130 * sus : al === 1 ? -10 * Math.abs(Math.sin(ph)) : -3 * Math.sin(N.temps * 1.4 + ph);
    const pitch = al === 2 ? 0.08 * Math.cos(ph - 0.6) : al === 1 ? 0.012 * Math.sin(ph * 2) : 0;
    if (o.ombre !== false) N.ombre(x, y, 700 * k * (1 - 0.35 * sus), 0.42 * a * (1 - 0.4 * sus));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(k * (o.dir > 0 ? -1 : 1), k); ctx.translate(0, lift);
    const bx = -560, by = -976;
    ctx.translate(bx + 545, by + 380); ctx.rotate(pitch); ctx.translate(-(bx + 545), -(by + 380));
    // angle de chaque patte : galop (deux temps arrière puis deux temps avant) ou pas (quatre temps)
    const ang = (i) => {
      if (al === 2) { const d = [0, 0.45, 2.3, 2.75][i], A = i < 2 ? 0.5 : 0.58; return A * Math.sin(ph + d) + (i < 2 ? 0.06 : -0.04); }
      if (al === 1) return 0.24 * Math.sin(ph + [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5][i]);
      return 0;
    };
    const RR = pattesSeparees(PR, t2 || 'cerf', false), AA = pattesSeparees(PA, t2 || 'cerf', true);
    const FI = o.filtre || '', dI = (img, x2, y2, w2, h2, f2) => { const ff = (FI + ' ' + (f2 || '')).trim(); if (ff) Z.dessinerFiltre(ctx, img, ff, x2, y2, w2, h2); else ctx.drawImage(img, x2, y2, w2, h2); };   // 21 déc. : filtres en cache
    const patte = (P, im, px, an, loin) => { ctx.save(); ctx.translate(px, by + 430); ctx.rotate(an); dI(P.c, -P.cx, -40, im.width, im.height * 1.06, loin ? 'brightness(0.68)' : ''); ctx.restore(); };
    // les pattes du fond d'abord (plus sombres), puis le cou et la tête (derrière le corps), le corps, et les pattes de devant
    patte(RR[1], PR, bx + 885, ang(1), true); patte(AA[1], PA, bx + 255, ang(3), true);
    const hx = bx + 300, hy = by + 240, f = o.face || 0, ag = o.agite ? Math.sin(N.temps * 7 + ph) * 0.04 : 0;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.04 - (o.tete || 0) + ag + (al === 2 ? Math.sin(ph + 2.3) * 0.08 : al === 1 ? Math.sin(ph * 2) * 0.03 : 0));
    if (o.biche) { ctx.scale(0.86, 0.86); ctx.beginPath(); ctx.rect(-TP.width, -TP.height * 0.46, TP.width * 2, TP.height * 1.5); ctx.clip(); }   // plus petite tête, sans bois (les oreilles restent)
    if (f < 1) { ctx.globalAlpha = a * (1 - f); dI(TP, -TP.width * 0.62, -TP.height * 0.95, TP.width, TP.height); }
    if (f > 0 && TF && !o.biche) { ctx.globalAlpha = a * f; dI(TF, -TF.width * 0.58, -TF.height * 1.04, TF.width, TF.height); }   // de face : la tête un peu plus haute et en avant
    ctx.restore();
    dI(C2, bx, by, C2.width, C2.height);
    patte(RR[0], PR, bx + 860, ang(0)); patte(AA[0], PA, bx + 230, ang(2));
    ctx.restore();
  }
  function dessinerRoi(r) {   // 20 déc. (2) : le roi, avec le même cerf photo (galop, tête qui se tourne vers elle)
    if (r.alpha <= 0) return; const x = rv(r.x, r.plan), y = cam.sy(SOL - (1 - r.plan) * 380), k = r.taille * r.plan / 1150;
    if (x < -800 || x > W / cam.z + 800) return;
    cerfPhoto(x, y, k, { dir: -1, ph: r.ph, allure: r.marche || 0, face: r.face, agite: r.agite, alpha: r.alpha });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gy = y - 900 * k, g = ctx.createRadialGradient(x, gy, 0, x, gy, 620); g.addColorStop(0, `rgba(230,255,220,${(0.2 * r.alpha).toFixed(3)})`); g.addColorStop(1, 'rgba(230,255,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - 620, gy - 620, 1240, 1240); ctx.restore();
  }
  // la clairière, faite exprès pour cette scène : de grands troncs moussus, des colonnes de lumière dorée, des spores qui flottent
  const SPORES = []; { const rs = hasard(1414); for (let i = 0; i < 90; i++) SPORES.push({ x: SC.x - 1800 + rs() * 5200, y: SOL - 80 - rs() * 1100, p: 0.4 + rs() * 0.6, ph: rs() * 6.28, k: 1 + rs() * 2.5 }); }
  function dessinerClairiere() {
    if (!N.vis(SC.x - 2600, SC.x + 3800)) return;
    const k0 = cl(1 - Math.abs(cam.x + W / cam.z / 2 - (SC.x + 600)) / 3200, 0, 1); if (k0 <= 0) return;
    ctx.save(); ctx.globalAlpha = k0;
    for (const [dx, n, hh, p] of [[-1500, 'arbre noueux', 2300, 0.62], [2700, 'arbre noueux', 2500, 0.62], [-300, 'tronc debout 02', 1500, 0.55], [1900, 'tronc debout 01', 1600, 0.55]]) { const im = N.IMG[n]; if (!im) continue; const ww = hh * im.width / im.height, x = rv(SC.x + dx, p); Z.dessinerFiltre(ctx, im, 'brightness(0.45) saturate(0.8)', x - ww / 2, cam.sy(SOL - (1 - p) * 380) - hh * p, ww * p, hh * p); }
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const x = rv(SC.x - 900 + i * 650, 0.5), top = cam.sy(-600), bas = cam.sy(SOL), w2 = 120 + (i % 3) * 70, sh = 0.08 + 0.04 * Math.sin(N.temps * 0.4 + i);
      const g = ctx.createLinearGradient(0, top, 0, bas); g.addColorStop(0, `rgba(255,235,160,${sh})`); g.addColorStop(1, 'rgba(200,255,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w2 * 0.3, top); ctx.lineTo(x + w2 * 0.3, top); ctx.lineTo(x + w2 * 1.4 + 300, bas); ctx.lineTo(x - w2 * 0.6 + 300, bas); ctx.closePath(); ctx.fill(); }
    for (const sp of SPORES) { const x = rv(sp.x + Math.sin(N.temps * 0.3 + sp.ph) * 40, sp.p), y = cam.sy(sp.y + Math.sin(N.temps * 0.5 + sp.ph) * 30), a = 0.35 + 0.35 * Math.sin(N.temps * 1.3 + sp.ph); ctx.fillStyle = `rgba(230,255,190,${(a * 0.8).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, sp.k, 0, 6.28); ctx.fill(); ctx.fillStyle = `rgba(230,255,190,${(a * 0.12).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, sp.k * 6, 0, 6.28); ctx.fill(); }
    ctx.restore();
  }
  // 20 déc. (2) : le sol de la clairière, qui s'étend vers le fond : les cerfs posent leurs sabots dessus (plus de cerfs qui flottent)
  const TOUFFES = []; { const rs = hasard(1515); for (let i = 0; i < 70; i++) TOUFFES.push({ x: SC.x - 1700 + rs() * 5000, d: rs(), n: ['fougere 02', 'touffe mousse', 'fougere 03', 'roche herbe 01', 'buisson 05', 'fougere touffe 01', 'champignons 01'][Math.floor(rs() * 7)], k: 0.7 + rs() * 0.6, m: rs() < 0.5 });
    TOUFFES.sort((a, b) => a.d - b.d); }
  let SOLC = null;
  function solClairiere() {
    if (!N.vis(SC.x - 2600, SC.x + 3800)) return;
    const k0 = cl(1 - Math.abs(cam.x + W / cam.z / 2 - (SC.x + 600)) / 3200, 0, 1); if (k0 <= 0) return;
    // 21 déc. : le sol est peint UNE fois (demi-résolution, lié à la profondeur 0,6 comme la harde) puis simplement recopié
    const PL = 0.6, X0 = SC.x - 4200, X1 = SC.x + 5400, HS = 330, yH = cam.sy(SOL - 300);
    if (!SOLC) {
      const Wc = Math.ceil((X1 - X0) / 2), Hc = Math.ceil(HS / 2); SOLC = document.createElement('canvas'); SOLC.width = Wc; SOLC.height = Hc; const g2 = SOLC.getContext('2d');
      const tex = N.IMG['tex litiere']; if (tex) { const pat = g2.createPattern(tex, 'repeat'); pat.setTransform(new DOMMatrix([0.3, 0, 0, 0.22, 0, 0])); g2.fillStyle = pat; g2.fillRect(0, 0, Wc, Hc); }
      let g = g2.createLinearGradient(0, 0, 0, Hc); g.addColorStop(0, 'rgba(150,166,130,0.9)'); g.addColorStop(0.25, 'rgba(96,112,72,0.45)'); g.addColorStop(1, 'rgba(26,30,16,0.3)'); g2.fillStyle = g; g2.fillRect(0, 0, Wc, Hc);
      const xc = (SC.x + 700 - X0) / 2; g2.globalCompositeOperation = 'soft-light'; const gr = g2.createRadialGradient(xc, Hc * 0.4, 0, xc, Hc * 0.4, 900); gr.addColorStop(0, 'rgba(255,220,140,0.7)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, Wc, Hc);
      g2.globalCompositeOperation = 'destination-in'; const gm = g2.createLinearGradient(0, 0, 0, Hc); gm.addColorStop(0, 'rgba(0,0,0,0)'); gm.addColorStop(0.28, 'rgba(0,0,0,1)'); gm.addColorStop(1, 'rgba(0,0,0,1)'); g2.fillStyle = gm; g2.fillRect(0, 0, Wc, Hc);
      const gx = g2.createLinearGradient(0, 0, Wc, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.08, 'rgba(0,0,0,1)'); gx.addColorStop(0.92, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gx; g2.fillRect(0, 0, Wc, Hc);
    }
    ctx.save(); ctx.globalAlpha = k0; const xa = rv(X0, PL), xb = rv(X1, PL); ctx.drawImage(SOLC, xa, yH, xb - xa, cam.sy(SOL + 30) - yH);
    ctx.globalCompositeOperation = 'source-over';
    for (const t of TOUFFES) { const pl = 0.4 + 0.58 * t.d, yy = SOL - (1 - pl) * 380 + 6; N.poser(t.n, cam.x - (cam.ox || 0) + rv(t.x, pl), yy, (60 + 80 * t.d) * t.k, { sombre: 0.12 + 0.3 * (1 - t.d), miroir: t.m, alpha: k0 }); }
    ctx.restore();
  }
  function dessinerCerfFond(c, roiOuNon) {   // 20 déc. (2) : la harde, en cerfs photo (biches et faons sans bois)
    if (c.alpha <= 0) return; const x = rv(c.x, c.plan), y = SOL - (1 - c.plan) * 380;
    if (x < -700 || x > W / cam.z + 700) return; void roiOuNon;
    const biche = c.espece === 'Biche', faon = biche && c.taille < 280, k = c.taille * c.plan / (biche ? 1000 : 1150);
    // plus loin = plus voilé par la brume dorée de la clairière
    const voile = Math.round(cl((0.62 - c.plan) / 0.25, 0, 1) * 2) / 2;   // trois niveaux de brume seulement (filtres en cache)
    const fv = voile > 0 ? `brightness(${(1 + 0.25 * voile).toFixed(2)}) saturate(${(1 - 0.35 * voile).toFixed(2)}) blur(${(voile * 1.2).toFixed(1)}px)` : '';
    cerfPhoto(x, cam.sy(y), k, { dir: c.dirV, ph: c.ph, allure: c.galop ? 2 : 0, tete: c.galop ? 0 : c.tete, agite: c.agite, alpha: c.alpha, biche, faon, filtre: fv });
  }

  // ============================================================ LES ANIMAUX QUI FUIENT, PUIS LA GRANDE FUITE DES CERFS
  const fuyards = []; let prochain = 0;
  function lancerFuyard(espece, plan, o) {
    o = o || {}; const M = N.MOD[espece]; if (!M) return;
    const m = M.creer({ vue: 'profil', regard: -1 }); m.tourner('profil', -1);
    const taille = { Lapin: 120, Renard: 210, Sanglier: 230, Cerf: 520, Biche: 470, Loup: 290, Blaireau: 150 }[espece] * (o.taille || 1);
    m.jouer(espece === 'Lapin' ? 'lapin bond' : 'qd marche', espece === 'Lapin' ? { cadence: 3.2 } : { cadence: o.cadence || 15, amplitude: 1 }, 0);
    const xEcran = W / cam.z + 300 + Math.random() * 300;
    fuyards.push({ m, espece, plan, taille, ph: Math.random() * 6, ech: taille / m.m.hauteur, xs: xEcran, v: o.v || 640 + Math.random() * 300, alpha: 1, saut: o.saut, t: 0, k: o.k || 1 });
  }
  function majFuyards(dt) {
    const h = N.h;
    if (h.x > FU.x0 && h.x < FU.x1 && !N.dialogue) {
      prochain -= dt; const u = cl((h.x - FU.x0) / (FU.x1 - FU.x0), 0, 1);
      if (prochain <= 0) {
        prochain = 2.4 - 1.8 * u + Math.random() * 0.5;
        const e = N.choisir(['Lapin', 'Lapin', 'Renard', 'Sanglier', 'Renard', 'Lapin']); lancerFuyard(e, Math.random() < 0.5 ? 1 : 0.7 + Math.random() * 0.2);
        if (u > 0.5 && Math.random() < 0.4) lancerFuyard('Cerf', 0.6, { taille: 0.85, cadence: 12, v: 820 });
        if (Math.random() < 0.3) Z.betes.push(Z.B.creer({ t: 'nuee', x: h.x + 900, n: 6, espece: N.choisir(['pie', 'pigeon', 'hirondelle']) }));
      }
    }
    for (const f of fuyards) {
      f.t += dt; f.ph += dt * 13; f.xs -= f.v * dt * (f.plan === 1 ? 1 : f.plan);
      f.m.maj(dt);
    }
    for (let i = fuyards.length - 1; i >= 0; i--) if (fuyards[i].xs < -500) fuyards.splice(i, 1);
  }
  let OMBRE_T = null;
  function dessinerFuyards(devant) {
    const h = N.h;
    for (const f of fuyards) {
      if ((f.plan > 1) !== devant) continue;
      const k = f.ech * f.plan, y = SOL - (f.plan < 1 ? (1 - f.plan) * 300 : (f.plan - 1) * -260);
      let saut = 0; const xw = f.xs + cam.x;
      if (f.saut && Math.abs(xw - h.x) < 360) saut = Math.cos((xw - h.x) / 360 * Math.PI / 2) * 380;   // ils sautent par-dessus elle
      const xs = f.xs, ys = cam.sy(y) - saut;
      if (f.plan >= 1) N.ombre(xs, cam.sy(y), f.m.m.hauteur * k * 1.2, 0.6);
      // 21 déc. : au tout premier plan, silhouettes sombres et floues SANS ctx.filter (trop lent) : cerfs en images filtrées en cache,
      // autres bêtes dessinées à mi-résolution sur une petite toile (le flou vient de l'agrandissement), puis assombries
      const avantPlan = f.plan > 1;
      if (f.espece === 'Cerf' || f.espece === 'Biche') { const bi = f.espece === 'Biche'; cerfPhoto(xs, ys, f.taille * f.plan / (bi ? 1000 : 1150), { dir: -1, ph: f.ph, allure: 2, biche: bi, faon: bi && f.taille < 300, ombre: f.plan >= 1 && !saut, filtre: avantPlan ? 'brightness(0.35) blur(2px)' : '' }); }   // 20 déc. (2) : cerfs photo au galop
      else if (avantPlan) {
        const T = 760; if (!OMBRE_T) { OMBRE_T = document.createElement('canvas'); OMBRE_T.width = T; OMBRE_T.height = T; }
        const g2 = OMBRE_T.getContext('2d'); g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'source-over'; g2.clearRect(0, 0, T, T);
        const zz = cam.z || 1; f.m.dessiner(g2, T / 2, T - 20, k * 0.5 * zz, { base: new DOMMatrix([1, 0, 0, 1, 0, 0]) });
        g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = 'rgba(12,14,10,0.66)'; g2.fillRect(0, 0, T, T);
        ctx.drawImage(OMBRE_T, xs - T / zz, ys - (2 * T - 40) / zz, 2 * T / zz, 2 * T / zz);
      }
      else f.m.dessiner(ctx, xs, ys, k, { base: N.base() });
    }
  }
  const db = { etat: 'avant', t: 0, n: 0 };
  function majDebandade(dt) {
    const h = N.h;
    if (db.etat === 'avant' && h.x >= DB.x && h.etat === 'libre' && h.auSol) {
      db.etat = 'grondement'; db.t = 0; N.bruit('cerfs grande fuite', 0.95); N.cine(); N.tourner(1); N.clip('garde', {}, 0.2); h.m.expression('peur'); N.musique('combat', 0.42, 1.5); N.voix(0.2);
      if (N.fee) { N.fee.etat = 'cine'; N.fee.cible = { x: h.x - 120, y: h.y - 300, vitesse: 4 }; }
    }
    if (db.etat === 'grondement') {
      db.t += dt; cam.secouer(0.04 + db.t * 0.03); if (Math.random() < dt * 6) son.jouer('lourd', 0.4);
      if (db.t > 1.6 && !db.p) { db.p = true; N.pense.dire(N.PE.notreDirection, { expression: 'peur', apres: () => { db.etat = 'fuite'; db.t = 0; } }); }
    } else if (db.etat === 'fuite') {
      db.t += dt; cam.secouer(0.12); if (Math.random() < dt * 10) son.jouer('lourd', 0.6);
      if (db.n < 34 && db.t > db.n * 0.16) {
        db.n++; const r = Math.random();
        // 20 déc. : pas que des cerfs : biches, sangliers, renards, loups, lapins, et des nuées d'oiseaux
        const esp = r < 0.25 ? 'Cerf' : r < 0.42 ? 'Biche' : r < 0.55 ? 'Sanglier' : r < 0.66 ? 'Renard' : r < 0.74 ? 'Loup' : r < 0.84 ? 'Lapin' : 'Cerf';
        const plan = Math.random() < 0.45 ? 0.55 + Math.random() * 0.25 : Math.random() < 0.7 ? 1 : 1.28;
        lancerFuyard(N.MOD[esp] ? esp : 'Cerf', plan, { taille: (esp === 'Biche' && Math.random() < 0.3 ? 0.6 : 1) * (0.85 + Math.random() * 0.25), cadence: 15, v: (esp === 'Lapin' ? 900 : 1150) + Math.random() * 400, saut: plan === 1 && (esp === 'Cerf' || esp === 'Biche') });
        if (Math.random() < 0.12) Z.betes.push(Z.B.creer({ t: 'nuee', x: h.x + 600 + Math.random() * 400, n: 8, espece: N.choisir(['pie', 'pigeon', 'hirondelle']) }));
        part.emettre('poussiere', h.x + 900, SOL - 20, 10, { vitesse: 300, vie: 1.4, taille: 18, couleur: '#7d7563', gravite: -20 });
      }
      if (db.t > 7.5) {
        db.etat = 'fini'; N.libre(); h.m.expression('inquietude'); N.musique('magique', 0.3, 4);
        if (N.fee) { N.fee.etat = 'suit'; N.fee.cible = null; }
        N.plusTard(0.8, () => N.pense.dire(N.PE.quelqueChose, { expression: 'inquietude' }));
      }
    }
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
  // 20 déc. (2) : la bifurcation refaite. Le sentier de Louenn part vers le fond de la forêt : autour de lui, le sol de la forêt
  // s'enfonce en profondeur (fondu dans la brume, sans bord), fougères et buissons le bordent en rapetissant vers le fond,
  // une lumière dorée l'attend tout au bout ; à l'entrée, le petit panneau. Nomène s'y envole.
  let SENT = null, CHEM = null;
  const BORDS = []; { const rs = hasard(2626); for (let i = 0; i < 26; i++) { const u = Math.pow(i / 25, 0.8); BORDS.push({ u, cote: i % 2 ? 1 : -1, n: ['fougere 02', 'buisson 05', 'fougere touffe 01', 'fougere 03', 'buisson 06', 'touffe mousse', 'arbuste 02'][Math.floor(rs() * 7)], j: rs() }); } BORDS.sort((a, b) => b.u - a.u); }
  function bordSentier(u, cote) {   // point du bord du sentier (u = 0 devant, 1 tout au fond), en coordonnées du monde
    const xg = BF.x + 40 + (1010 - 40) * Math.pow(u, 0.9), xd = BF.x + 720 + (1085 - 720) * Math.pow(u, 1.3), y = SOL + 10 - 300 * Math.pow(u, 0.85);
    return [cote < 0 ? xg - 60 * (1 - u) : xd + 60 * (1 - u), y];
  }
  function dessinerSentier() {
    if (!N.vis(BF.x - 900, BF.x + 2200)) return;
    const X0 = BF.x - 120, X1 = BF.x + 1600, Y0 = SOL - 420, Y1 = SOL + 30, Wc = X1 - X0, Hc = Y1 - Y0;
    // 1. le sol de la forêt qui s'enfonce vers le fond, fondu par le haut et sur les côtés
    if (!SENT) {
      SENT = document.createElement('canvas'); SENT.width = Wc; SENT.height = Hc; const g = SENT.getContext('2d');
      const tex = N.IMG['tex litiere'] || N.IMG['sol foret profonde'];
      if (tex) { const pat = g.createPattern(tex, 'repeat'); pat.setTransform(new DOMMatrix([0.45, 0, 0, 0.32, 0, 0])); g.fillStyle = pat; g.fillRect(0, 0, Wc, Hc); }
      let gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, 'rgba(116,128,100,0.8)'); gr.addColorStop(0.35, 'rgba(56,66,40,0.58)'); gr.addColorStop(1, 'rgba(22,26,14,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
      g.globalCompositeOperation = 'destination-in';
      gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.3, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
      gr = g.createLinearGradient(0, 0, Wc, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.22, 'rgba(0,0,0,1)'); gr.addColorStop(0.8, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
    }
    ctx.drawImage(SENT, cam.sx(X0), cam.sy(Y0));
    // 2. la lumière qui attend au bout du chemin
    { const [xf, yf] = [cam.sx(BF.x + 1050), cam.sy(SOL - 300)]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(xf, yf, 0, xf, yf, 620); gl.addColorStop(0, 'rgba(255,236,170,0.42)'); gl.addColorStop(0.4, 'rgba(255,230,160,0.16)'); gl.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = gl; ctx.fillRect(xf - 620, yf - 620, 1240, 1240);
      for (let i = 0; i < 3; i++) { const sh = 0.07 + 0.03 * Math.sin(N.temps * 0.5 + i), g2 = ctx.createLinearGradient(0, cam.sy(-400), 0, yf + 80); g2.addColorStop(0, `rgba(255,235,170,${sh})`); g2.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(xf - 260 + i * 160, cam.sy(-400)); ctx.lineTo(xf - 160 + i * 160, cam.sy(-400)); ctx.lineTo(xf + 40 + i * 90, yf + 80); ctx.lineTo(xf - 80 + i * 90, yf + 80); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
    // 3. le chemin de terre, qui se fond dans la brume au loin
    const im = N.IMG['chemin terre face'];
    if (im) {
      const hh = 640, ww = hh * im.width / im.height, hv = 330;   // écrasé en hauteur : il fuit vers l'horizon
      if (!CHEM) { CHEM = document.createElement('canvas'); CHEM.width = Math.round(ww); CHEM.height = hh; const g = CHEM.getContext('2d'); g.filter = 'brightness(0.78) saturate(0.85)'; g.drawImage(im, 0, 0, ww, hh); g.filter = 'none';
        g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(0,0,0,0.15)'); gr.addColorStop(0.35, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.6, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, ww, hh);
        g.globalCompositeOperation = 'source-atop'; const gb = g.createLinearGradient(0, 0, 0, hh); gb.addColorStop(0, 'rgba(190,198,168,0.55)'); gb.addColorStop(0.5, 'rgba(190,198,168,0)'); g.fillStyle = gb; g.fillRect(0, 0, ww, hh); }
      ctx.drawImage(CHEM, cam.sx(BF.x + 560) - ww / 2, cam.sy(SOL + 26) - hv, ww, hv);
      { const yb = cam.sy(SOL + 26), gb = ctx.createLinearGradient(0, yb - 60, 0, yb); gb.addColorStop(0, 'rgba(40,34,22,0)'); gb.addColorStop(1, 'rgba(40,34,22,0.45)'); ctx.fillStyle = gb; ctx.fillRect(cam.sx(BF.x + 560) - ww / 2, yb - 60, ww, 60); }
    }
    // 3 bis. des troncs qui bordent le sentier en s'éloignant (comme dans l'inspiration de Louenn), de plus en plus voilés
    for (const [u, c, n] of [[0.62, -1, 'arbre noueux'], [0.5, 1, 'arbre mort 02'], [0.3, -1, 'arbre noueux'], [0.2, 1, 'arbre mort 01']]) { const [x, y] = bordSentier(u, c); N.poser(n, x + c * 90 * (1 - u), y + 20, 1500 * (1 - 0.62 * u), { sombre: 0.25 + 0.4 * u, miroir: c > 0 }); }
    // 4. fougères et buissons le long des deux bords, du fond vers l'avant (plus petits et voilés au loin)
    for (const b of BORDS) { const [x, y] = bordSentier(b.u, b.cote), k = Math.pow(1 - 0.85 * b.u, 1.3); N.poser(b.n, x + (b.j - 0.5) * 60 * k, y + 8, (70 + 110 * b.j) * k + 14, { sombre: 0.12 + 0.3 * b.u, miroir: b.cote > 0 }); }
    for (let i = 0; i < 3; i++) Z.brumeTache(cam.sx(BF.x + 900 + i * 120), cam.sy(SOL - 300 + i * 25), 700, 140, 0.4);
    // 5. à l'entrée : le panneau, une souche, et l'herbe haute qui cache les bords
    N.poser('panneau', BF.x - 60, SOL + 14, 300, { sombre: 0.1 });
    N.poser('souche mousse', BF.x - 230, SOL + 30, 170, { sombre: 0.15 });
    for (const [dx, n, hh] of [[-120, 'fougere touffe 01', 190], [800, 'fougere 02', 210], [940, 'buisson 05', 240]]) N.poser(n, BF.x + dx, SOL + 24, hh, { sombre: 0.12 });
    N.poser('lanterne arbre 02', BF.x + 1260, SOL - 20, 560, {});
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
        if (o.at > OU.epuise) { o.fatigue = 0; action('observe'); }   // 20 déc. : fenêtre plus longue pour l'apaiser
        break;
      }
      case 'apaise': {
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
  function suite() { action('observe'); }
  // E : l'apaiser quand il est épuisé
  const procheOurs = () => ours.etat === 'apaiser' && ours.act === 'epuise' && ours.calme < OU.vie && Math.abs(N.h.x - ours.x) < 900;
  // 20 déc. : barre de mini-boss, mais d'apaisement : trois crans de calme, et la jauge d'essoufflement qui annonce le moment d'agir
  const barre = { a: 0, calme: 0 };
  Z.interface = (g) => {
    const o = ours, vis = ['intro', 'combat', 'apaiser', 'part'].includes(o.etat); barre.a += ((vis ? 1 : 0) - barre.a) * 0.2; if (barre.a < 0.02) return;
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
  const st = { etat: 'avant', t: 0, lueur: 0 };
  Z.cameras.push({ x0: ST.x - 2200, x1: ST.x + 2000, zoom: 0.52, bas: 1010 });
  function majStatue(dt) {
    const h = N.h; st.t += dt; st.lueur = Math.max(0, st.lueur - dt * 0.3); if (N.duckT > 10) st.lueur = 1;
    if (st.etat === 'avant' && h.x > ST.x - 1900 && h.etat === 'libre') { st.etat = 'vue'; N.pense.dire(N.PE.gigantesque, { expression: 'surprise' }); N.musique('sanctuaire', 0.4); }
    if (st.etat === 'vue' && h.x > ST.x - 900 && h.etat === 'libre' && h.auSol) {
      st.etat = 'fin'; st.t = 0; N.cine(); N.marcherVers(ST.x - 760, () => { N.tourner(1); N.clip('contemple', { tete: -12 }, 0.6); h.m.expression('surprise'); N.voix(0.85); st.lueur = 1;
        N.plusTard(3.2, () => N.pense.dire(N.PE.entends, { expression: 'inquietude', apres: () => { N.plusTard(2.4, () => { Z.finale = true; N.terminer({ blanc: false, vitesse: 0.35 }); }); } })); });
    }
  }
  function dessinerStatue() {
    if (!N.vis(ST.x - 2000, ST.x + 2000)) return;
    const im = N.IMG['statue profil'] || N.IMG['statue face'], hh = 1700, w = hh * im.width / im.height, x = cam.sx(ST.x), y = cam.sy(SOL + 30);   // 20 déc. : vue de côté
    const a = cl((N.h.x - (ST.x - 4200)) / 2600, 0, 1);
    // un rayon de lumière tombe sur elle
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * a; const g = ctx.createLinearGradient(0, y - hh * 1.4, 0, y); g.addColorStop(0, 'rgba(255,246,214,0.55)'); g.addColorStop(1, 'rgba(255,246,214,0.05)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - 260 + 300, y - hh * 1.5); ctx.lineTo(x + 260 + 300, y - hh * 1.5); ctx.lineTo(x + w * 0.9, y); ctx.lineTo(x - w * 0.9, y); ctx.closePath(); ctx.fill(); ctx.restore();
    N.ombre(x, y - 20, w * 1.4, 0.9 * a);
    // derrière le socle : des racines et un arbre qui l'enlacent (la forêt a repris la statue)
    ctx.save(); ctx.globalAlpha = a;
    for (const [dx, n, h2, mi] of [[-w * 0.42, 'arbre noueux', 1500, false], [w * 0.5, 'tronc debout 02', 900, true]]) { const t = N.IMG[n]; if (!t) continue; const w2 = h2 * t.width / t.height; ctx.save(); ctx.translate(x + dx, y); if (mi) ctx.scale(-1, 1); Z.dessinerFiltre(ctx, t, 'brightness(0.7)', -w2 / 2, -h2, w2, h2); ctx.restore(); }
    ctx.drawImage(im, x - w / 2, y - hh, w, hh);
    // sur le socle : mousse, lierre, branches moussues ; contre lui : armes et instruments, pris dans les racines
    for (const [dx, dy, n, h2, rot, mi] of [[-w * 0.3, -hh * 0.2, 'branche mousse 02', 120, 0.1, false], [w * 0.2, -hh * 0.24, 'touffe mousse', 90, 0, true], [-w * 0.05, -hh * 0.27, 'branche mousse 03', 80, -0.05, false], [w * 0.35, -hh * 0.05, 'lierre 03', 420, 0, false], [-w * 0.38, -hh * 0.06, 'lierre 06', 380, 0, true]]) { const t = N.IMG[n]; if (!t) continue; const w2 = h2 * t.width / t.height; ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(rot); if (mi) ctx.scale(-1, 1); ctx.drawImage(t, -w2 / 2, -h2 * (n.startsWith('lierre') ? 0.1 : 0.85), w2, h2); ctx.restore(); }
    for (const [dx, n, L, rot] of [[-w * 0.4, 'rapiere', 560, -1.3], [-w * 0.22, 'luth debout', 300, -0.16], [w * 0.16, 'sceptre', 600, -1.86], [w * 0.34, 'dague ondulee', 400, -1.8], [-w * 0.02, 'luth couche', 380, -0.06]]) {
      const t = N.IMG[n]; if (!t) continue; ctx.save(); ctx.translate(x + dx, y - 8); ctx.rotate(rot);
      if (t.width > t.height) { const hg = L * t.height / t.width; ctx.drawImage(t, -L * 0.06, -hg / 2, L, hg); } else { const wg = L * t.width / t.height; ctx.drawImage(t, -wg / 2, -L, wg, L); }
      ctx.restore(); }
    for (const [dx, n, h2] of [[-w * 0.5, 'racines mortes', 220], [w * 0.46, 'racines mortes', 200], [-w * 0.15, 'fougere touffe 01', 170], [w * 0.4, 'fougere 03', 210]]) N.poser(n, ST.x + dx / cam.z * 0 + dx, SOL + 30, h2, { sombre: 0.15, miroir: dx > 0 });
    ctx.restore();
    if (st.lueur > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gy = y - hh * 0.83, p = st.lueur * (0.7 + 0.3 * Math.sin(N.temps * 5)), gg = ctx.createRadialGradient(x, gy, 0, x, gy, 360); gg.addColorStop(0, `rgba(255,236,190,${(0.4 * p).toFixed(3)})`); gg.addColorStop(1, 'rgba(255,236,190,0)'); ctx.fillStyle = gg; ctx.fillRect(x - 360, gy - 360, 720, 720); ctx.restore(); }
    // la brume se lève à mesure qu'elle approche
    for (let i = 0; i < 4; i++) Z.brumeTache(x - 600 + i * 400, y - hh * (0.2 + 0.18 * i), 1400, 520, 0.55 * (1 - a * 0.8));
  }

  // ============================================================ mise à jour, dessin
  Z.maj = (dt, gel) => {
    if (gel) return;
    Z.majBase(dt);
    majScene(dt); majFuyards(dt); majDebandade(dt); majBif(dt); majOurs(dt); majStatue(dt); majVoix(dt);
  };
  Z.camera = () => {
    const v = Z.zoomVise(), h = N.h;
    if (sc.etat === 'dos' || sc.etat === 'roi' || sc.etat === 'voix') return { z: 0.9, bas: 1110, cx: SC.x + 520 };
    if (db.etat === 'grondement' || db.etat === 'fuite') return { z: 0.86, bas: 1120, cx: h.x + 200 };
    if (['surgit', 'intro', 'combat', 'apaiser', 'part'].includes(ours.etat)) return { z: 0.85, bas: 1130, cx: (h.x + ours.x) / 2 };
    return { z: v.z, bas: v.bas };
  };
  Z.dessiner = function () {
    const z = cam.z; F.vue = W / z;
    F.fondT = z < 0.99 ? (() => { const k = 1 - (1 - z) * 0.45, ys = z * (SOL - cam.y); return [k, ys - 880 * k]; })() : null;
    F.fond();
    N.foretT(); Z.dessinerFond();
    N.monde(); Z.dessinerSousSol();
    // la harde et le roi au loin, les fuyards du fond
    dessinerClairiere(); solClairiere(); for (const c of harde) dessinerCerfFond(c, false); if (roi) dessinerRoi(roi);
    N.foretT(); F.sol(); N.monde(); dessinerSentier();
    N.foretT(); F.decorArriere(); N.monde();
    dessinerStatue();
    for (const b of Z.betes) if (b.dessinerFond) b.dessinerFond();
    Z.dessinerArriere(); Z.dessinerLanternes();
    N.foretT(); F.levre(); F.taches(); N.monde();
    Z.dessinerSolHumide();
    for (const p of Z.plates) { if (p.bloc) Z.dessinerBloc(p); else if (p.style) Z.dessinerPlate(p); }
    dessinerFuyards(false);
    for (const b of Z.betes) b.dessiner();
    dessinerOurs();
    N.acteurs();
    dessinerFuyards(true);
    Z.dessinerDevant();
    N.foretT(); if (cam.z > 0.95) F.decorAvant(); F.rayonsDevant(); F.poussieres();
    N.ecran(); F.avantPlan(); F.voile();
  };
  Z.etatTest = () => ({ scene: sc.etat, debandade: db.etat, bif: bif.etat, ours: ours.etat + ':' + ours.act + ' f' + ours.fatigue + ' c' + ours.calme, statue: st.etat, reprise: N.etat.reprise.x });
  Z.ours = ours; Z.cerfPhoto = cerfPhoto;
  /** pour les essais : les scènes d'avant x sont déjà jouées */
  Z.passerAvant = (x) => { if (x > SC.x) sc.etat = 'fini'; if (x > DB.x) db.etat = 'fini'; if (x > BF.x) { bif.etat = 'fini'; N.etat.nomene = false; if (N.fee) N.fee.etat = 'parti'; } for (const d of Z.decl) if (d.x < x) d.fait = true; if (x > OB.arene[1]) ours.etat = 'parti'; };
  return Z;
};
