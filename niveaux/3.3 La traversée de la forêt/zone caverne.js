/* =====================================================================
   NIVEAU 3.3 · ZONE 2 · LA CAVERNE OUBLIÉE
   Le fond passe peu à peu au noir ; la torche éclaire autour de Roromanus.
   Galeries, premier squelette mineur, chauves-souris, corniches et puits,
   le coffre de l'artefact ; la mine abandonnée (étais, rails, wagonnet,
   charbon, lanternes, blocs taillés), le squelette à la pioche ; la galerie
   des cristaux qui s'allument à son passage, au-dessus d'un lac souterrain
   (musique à part) ; retour à la caverne ; végétation, gouttes, flaques et
   un ruisseau qui grandit et la guide ; la fontaine de Jouvence (grande
   salle où l'on va vers le fond avec Z et S, lucioles) et Nomène ; la
   sortie, où le fond repasse au blanc.
   ===================================================================== */
'use strict';
window.ZONES_33 = window.ZONES_33 || {};
window.ZONES_33.caverne = function (N) {
  const { cam, ctx, cl, SOL, part, son, LUM } = N, D = N.C.zones.caverne, W = N.W, H = N.H;
  const Z = window.ZONES_33.foretBase(N, 'caverne', N.F1, { poussiere: '#6f6a62', matiere: (x) => (x > 14000 && x < 22000 ? 'pierre' : x > 34800 ? 'eau' : 'pierre') });
  const ob = (t) => D.objets.filter(o => o.t === t);
  const sm = N.doux, hasard = Foret.hasard;
  Z.torche = true; Z.sombre = true; Z.rayonTorche = 1300;
  Z.solA = (x) => (Z.trouEn(x) ? Infinity : SOL);
  Z.acteur = (dessin) => { dessin(ctx, N.base()); return { ox: 0, oy: 0, k: cam.z }; };
  Z.profTrou = 600;
  Z.matiere = (x) => (Z.dansFlaque(x) || (x > RU.x0 && x < RU.x1 && largeurRuisseau(x) > 40) ? 'eau' : x > 14000 && x < 22000 ? 'pierre' : 'pierre');
  // ------------------------------------------------------------ sections
  const MINE = ob('mine')[0], GAL = ob('galerie')[0], VEG = ob('vegetation')[0], FON = ob('fontaine')[0], RU0 = ob('ruisseau')[0], SORTIE = ob('sortieCaverne')[0].x;
  const RU = { x0: RU0.x0, x1: RU0.x1, l0: RU0.largeur[0], l1: RU0.largeur[1] };
  function largeurRuisseau(x) { const u = cl((x - RU.x0) / (RU.x1 - RU.x0), 0, 1), bout = Math.min(1, Math.max(0, Math.min(x - RU.x0, RU.x1 - x) / 420)); return bout * bout * (3 - 2 * bout) * (0.86 + 0.14 * Math.sin(x * 0.0093) + 0.1 * Math.sin(x * 0.031)) * (RU.l0 + (RU.l1 - RU.l0) * Math.pow(u, 0.7) * (1 - 0.6 * Math.exp(-(((x - FON.x) / 700) ** 2)))); }   // 22 déc. : il s'amincit à ses deux bouts et ses rives ondulent
  Z.profondeur = (x) => x > FON.profondeur[0] && x < FON.profondeur[1];
  // ------------------------------------------------------------ coffre de l'artefact (sur une corniche)
  for (const c of ob('coffre')) Z.ajouterCoffre(Object.assign({}, c, { y: c.y ? SOL - c.y : SOL }));
  // ------------------------------------------------------------ décor fabriqué une fois (decor caverne.js) : plans de roche, voûte, cristaux, sanctuaire
  const DC = window.DECOR_CAVERNE(N, Z, { MINE, GAL, VEG, FON, SORTIE, D });
  const r = hasard(2033), avant = [];
  for (let x = 900; x < D.x1; x += 1700 + r() * 1900) if (!(x > FON.profondeur[0] - 1800 && x < FON.profondeur[1] + 1800) && x < SORTIE - 2500) avant.push({ nom: ['roche cave 10', 'roche cave 01', 'roche cave 09', 'roche cave 12', 'roche cave 10'][Math.floor(r() * 5)], x, h: 250 + r() * 130, miroir: r() < 0.5 });
  // la mine : étais tous les 640 px, rails (20 déc. : plus de blocs cubiques)
  const etais = []; for (let x = MINE.x0 + 200; x < MINE.x1; x += 640) etais.push({ x, k: etais.length });
  // 20 déc. : une pluie d'étoiles sur les parois de la galerie (points bleus et blancs qui s'allument à son passage)
  const etoiles = []; { const re = hasard(4242); for (let i = 0; i < 260; i++) etoiles.push({ x: GAL.x0 + re() * (GAL.x1 - GAL.x0), y: 60 + re() * (SOL - 260), p: 0.3 + re() * 0.5, k: 1 + re() * 2.6, c: re() < 0.7 ? '150,200,255' : '235,245,255', ph: re() * 6.28, a: 0 }); }
  function dessinerEtoiles() {
    const t = N.temps, hx = N.h.x; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const e of etoiles) { const x = W / 2 + (e.x - W / 2 - cam.x) * e.p; if (x < -50 || x > W / cam.z + 50) continue;
      if (hx > e.x - 1400) e.a = Math.min(1, e.a + 0.012); const a = e.a * (0.55 + 0.45 * Math.sin(t * 2 + e.ph)); if (a <= 0.01) continue;
      const y = cam.sy(e.y); ctx.fillStyle = `rgba(${e.c},${(0.9 * a).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, e.k, 0, 6.28); ctx.fill();
      ctx.fillStyle = `rgba(${e.c},${(0.18 * a).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, e.k * 6, 0, 6.28); ctx.fill(); if (a > 0.5 && Math.random() < 0.02) LUM.ajouter(x * cam.z, y * cam.z, 140 * cam.z, 0.3 * a, 'rgba(150,200,255,0.15)'); }
    ctx.restore();
  }
  // végétation : lierres qui pendent, racines, gouttes
  const lierres = []; { const rv = hasard(919); for (let x = VEG.x0; x < VEG.x1; x += 260 + rv() * 380) if (x < FON.profondeur[0] - 260 || x > FON.profondeur[1] + 260) lierres.push({ nom: 'lierre 0' + [1, 2, 5, 8, 7, 5][Math.floor(rv() * 6)], x, h: 240 + rv() * 380, plan: rv() < 0.6 ? 1 : 0.85, ph: rv() * 6, miroir: rv() < 0.5 }); }
  const gouttes = [];
  // lucioles de la fontaine
  const lucioles = []; { const rl = hasard(515); for (let i = 0; i < 46; i++) lucioles.push({ x: FON.profondeur[0] + rl() * (FON.profondeur[1] - FON.profondeur[0]), y: SOL - 200 - rl() * 620, ph: rl() * 6.28, v: 0.4 + rl() * 0.8, k: 0.5 + rl() * 0.7 }); }
  // la fontaine
  const fontaine = { etat: 'calme', t: 0, jet: 0, lueur: 0, debit: 1, faisceau: 1, attire: 0, col: 0, onde: -1, nuit: 0 };
  // où la caméra vise (grande salle : elle recule un peu)
  Z.cameras.push({ x0: FON.profondeur[0] - 300, x1: FON.profondeur[1] + 300, zoom: 0.82, bas: 1150 });

  // ------------------------------------------------------------ obscurité : de l'entrée (encore un peu de jour) jusqu'à la sortie (le jour revient)
  let alluMoy = 0;
  function obscurite(x) {
    // 22 déc. (2) : la grotte se voit (ses plans, sa brume colorée) ; la torche reste la lumière chaude autour d'elle
    if (x < 2600) return 0.16 + 0.42 * sm((x - 500) / 2100);
    if (x > SORTIE - 2400) return 0.58 - 0.34 * sm((x - (SORTIE - 2400)) / 2300);
    if (x > GAL.x0 && x < GAL.x1 + 600) return 0.62 - 0.34 * alluMoy;
    if (x > FON.profondeur[0] - 600 && x < FON.profondeur[1] + 600) return 0.4;
    if (x > MINE.x0 && x < MINE.x1) return 0.56;
    return 0.58;
  }
  let obsL = null;
  Z.entrer = () => { obsL = null; DC.preparer(); N.musique('recherche', 0.22); N.ambiance('caverne', 0.3); N.h.m.expression('neutre'); N.plusTard(0.8, () => N.bruit('torche allume', 0.6)); };
  Z.essai = () => { N.etat.torche = true; };

  // ------------------------------------------------------------ mise à jour
  Z.maj = (dt, gel) => {
    if (gel) return;
    Z.majBase(dt); const h = N.h;
    N.boucle('torche', 0.1);
    // cristaux : ils s'allument quand elle passe devant
    alluMoy = DC.majCristaux(dt);
    // ruisseau, cascade de la fontaine, gouttes
    const dr = h.x > RU.x0 - 1500 && h.x < RU.x1 ? 0.18 : 0; N.boucle('ruisseau', dr);
    N.boucle('cascade', Math.max(0, 0.22 - Math.abs(h.x - FON.x) / 6000));
    if (h.x > VEG.x0 - 400 && h.x < VEG.x1 && Math.random() < dt * 1.6) { const x = h.x + (Math.random() - 0.3) * 1600; gouttes.push({ x, y: 120, vy: 0 }); }
    for (const g of gouttes) { g.vy += 2200 * dt; g.y += g.vy * dt; if (g.y > SOL + 10) { g.fini = true; N.EAU.rond(g.x, SOL + 10, 0.35); if (Math.abs(g.x - h.x) < 900) son.jouer('goutte'); } }
    for (let i = gouttes.length - 1; i >= 0; i--) if (gouttes[i].fini) gouttes.splice(i, 1);
    // lucioles
    for (const l of lucioles) { l.ph += dt * l.v; }
    // la fontaine
    fontaine.t += dt;
    // la sortie : le jour, puis le blanc
    if (h.x > SORTIE && !Z.sortie) { Z.sortie = true; N.cine(); N.marcherVers(SORTIE + 250, null); N.allerZone('marecages', N.C.zones.marecages.depart, { blanc: true, blancRetour: true, vitesse: 0.9 }); }
  };
  // ------------------------------------------------------------ E : coffre, fontaine
  const procheFontaine = () => fontaine.etat === 'calme' && Math.abs(N.h.x - FON.x) < 380 && N.h.prof > 0.55;
  Z.invite = () => {
    const c = Z.coffreProche(); if (c) return { x: c.x, y: c.y - 300, cle: 'coffre' };
    if (procheFontaine()) return { x: FON.x, y: SOL - 220 - 560, cle: 'fontaine' };
    if (fontaine.etat === 'calme' && Math.abs(N.h.x - FON.x) < 420 && N.h.prof <= 0.55 && !Z.astuceProf) { Z.astuceProf = true; N.msg.dire(N.MS.profondeur, 4); }
    return null;
  };
  Z.agir = () => {
    const c = Z.coffreProche();
    if (c) { Z.ouvrirCoffre(c, () => donnerArtefact(c)); return; }
    if (procheFontaine()) { fontaine.etat = 'scene'; N.dialoguer('fontaine', () => { N.libre(); }); }
  };
  function donnerArtefact(c) {
    const h = N.h; Z.volant = { x: c.x, y: c.y - 150, t: 0 };
    N.plusTard(1.0, () => {
      Z.volant = null; N.artefact(); son.jouer('artefact'); h.m.expression('joie'); N.clip('joie', {}, 0.1);
      N.bandeau.montrer(N.MS.artefact, 'Un artefact de plus pour le Médaillon des Merveilles');
      N.plusTard(4.3, () => N.pense.dire(N.PE.artefact, { expression: 'joie', une: 'artefact', apres: () => N.libre() }));
    });
  }
  // ------------------------------------------------------------ la scène de la fontaine (moments joués pendant le dialogue)
  Z.actions = {
    inspecte(fini) {   // 20 déc. : on la voit de dos devant la fontaine, plan large ; 22 déc. (2) : bandes de cinéma, lent rapprochement
      const h = N.h; N.bandes(true); Z.torche = false; N.tourner(Math.sign(FON.x - h.x) || 1); h.m.tourner('dos'); N.clip('repos', {}, 0.2); h.m.expression('doute'); Z.profVise = 0.55;
      Z.camScene = { z: 0.62, bas: 1190, cx: FON.x, duree: 0.8, dureeZ: 1.1 }; N.plusTard(2.2, () => { Z.camScene = { z: 0.7, bas: 1150, cx: FON.x, duree: 1.4, dureeZ: 2.2 }; fini(); }); },
    emerge(fini) {
      // 22 déc. (2) : la naissance de Nomène. Les becs se taisent, la lumière du jour baisse, les lucioles se rassemblent au-dessus de l'eau ; une lueur monte du
      // bassin, l'eau bout ; une colonne d'eau jaillit et la fée monte dedans en tournoyant ; la colonne retombe en pluie, elle ouvre les ailes et s'étire.
      const h = N.h, cote = h.x <= FON.x ? 1 : -1; Z.feeSort = { t: 0, cote, ex: FON.x + cote * 232, yw: SOL - 220 - 178, fini }; N.musique(null, 0, 1.4); N.bruit('vague', 0.3, 0.7);
      Z.camScene = { z: 0.76, bas: 1125, cx: FON.x + cote * 70, duree: 0.9, dureeZ: 1.2 };
    },
    remarque(fini) {   // la caméra se rapproche, la fée file vers elle, elle se tourne de côté : la discussion peut commencer
      const f = N.fee, h = N.h, cote = h.x < FON.x ? 1 : -1; f.cible = { x: h.x + cote * 190, y: h.y - 250 - (h.prof || 0) * 220, vitesse: 2.2 }; f.prof = h.prof || 0;
      Z.camScene = { z: 1, bas: 1090, cx: h.x + cote * 90 }; N.bandes(false);
      N.plusTard(0.9, () => { f.m.tourner('profil', -cote); f.m.jouer('fee parle', {}, 0.1); h.m.tourner('profil', cote); h.regard = cote; N.bruit('voix fae question', 0.4); h.m.expression('malice'); fini(); }); },
    gene(fini) { const f = N.fee; f.m.tourner('profil', Math.sign(f.x - N.h.x) || 1); f.cible = { x: f.x + 60, y: f.y - 20, vitesse: 2 }; N.plusTard(0.8, fini); },
    rire(fini) { const f = N.fee; f.m.tourner('profil', Math.sign(N.h.x - f.x) || -1); N.clip('joie', {}, 0.1); N.h.m.expression('joie'); f.cible = { x: f.x, y: f.y - 30, vitesse: 4 }; N.bruit('voix fae', 0.4, 1.3); N.plusTard(1.6, () => { N.clip('repos', {}, 0.2); fini(); }); },
    alliance(fini) {
      const f = N.fee; f.etat = 'suit'; f.cible = null; f.prof = 0; Z.torche = true; Z.camScene = null; Z.profVise = null; N.etat.nomene = true; son.jouer('tresor'); son.jouer('artefact');
      N.bandeau.montrer(N.MS.nomene[0], N.MS.nomene[1]); fontaine.etat = 'fini';
      N.plusTard(1.5, () => { N.musique('recherche', 0.2, 4); fini(); });
    },
  };
  Z.orateur = () => {};
  // la naissance de Nomène, instant par instant
  const passe = (s, k, t) => (s.t >= t && !s[k] ? (s[k] = true) : false);
  const majFee = (dt) => {
    const F0 = fontaine, s = Z.feeSort, h = N.h, vers = (k, v, vit) => { F0[k] += (v - F0[k]) * Math.min(1, dt * vit); };
    if (F0.onde >= 0) { F0.onde += dt; if (F0.onde > 3) F0.onde = -1; }
    if (!s) { vers('debit', 1, 1.2); vers('faisceau', 1, 0.8); vers('attire', 0, 0.9); vers('col', 0, 5); vers('lueur', F0.etat === 'calme' ? 0 : 0.3, 0.8); vers('nuit', 0, 0.7); return; }
    s.t += dt; const t = s.t;
    vers('debit', 0, 4); vers('attire', t < 2.3 ? 1 : 0, t < 2.3 ? 1.1 : 2.6); vers('faisceau', t < 4.6 ? 0.12 : 0.8, t < 4.6 ? 2 : 0.9); vers('nuit', t < 4.6 ? 1 : 0.45, t < 4.6 ? 1.8 : 0.9); vers('lueur', t < 0.9 ? 0.1 : t < 2.3 ? 0.75 : t < 4.4 ? 1 : 0.6, t < 2.3 ? 1.4 : 5); vers('col', t > 2.3 && t < 4.05 ? 1 : 0, t < 4.05 ? 11 : 4.2);
    if (t > 0.9 && t < 2.3) { cam.trauma = Math.max(cam.trauma, 0.1 + 0.16 * (t - 0.9)); if (Math.random() < dt * 60) part.emettre('poussiere', s.ex + (Math.random() - 0.5) * 210, s.yw + 4, 1, { vitesse: 120, angle: -Math.PI / 2, dispersion: 0.7, vie: 0.5, taille: 5, couleur: '#cdeeff', gravite: 500 }); }
    if (passe(s, 'a', 0.75)) { h.m.expression('surprise'); N.bruit('voix fae question', 0.12, 0.6); }
    if (passe(s, 'b', 1.0)) { N.bruit('vague', 0.6, 0.8); son.jouer('mineral', 0.3); }
    if (passe(s, 'c', 1.7)) { Z.profVise = 0.3; son.jouer('mineral', 0.4); }
    if (passe(s, 'd', 2.3)) {   // l'eau jaillit
      F0.onde = 0; son.jouer('eclat'); N.bruit('eclaboussure', 1); N.bruit('vague', 0.8, 1.2); cam.secouer(0.55); h.regard = s.cote; h.m.tourner('profil', s.cote); N.clip('recule peur', { phase: 0, marche: 0, tremble: 0.6 }, 0.12); h.m.expression('surprise');
      Z.camScene = { z: 1.02, bas: 960, cx: s.ex - s.cote * 130, duree: 0.45, dureeZ: 0.6 };
      part.emettre('poussiere', s.ex, s.yw, 46, { vitesse: 780, angle: -Math.PI / 2, dispersion: 1.5, vie: 1.1, taille: 8, couleur: '#dff4ff', gravite: 1500 });
      const f = N.creerFee(s.ex, s.yw + 30); f.prof = 0.45; f.alpha = 0; f.vue = 'face'; f.m.tourner('dos'); f.m.jouer('fee vole', { amplitude: 0.35 }, 0); f.lueur = 2.2;
    }
    const f = N.fee;
    if (f && t >= 2.3) {
      f.alpha = cl((t - 2.42) / 0.45, 0, 1); f.x = s.ex + 12 * Math.sin(t * 3.1); f.y = s.yw + 30 - 235 * (1 - Math.pow(1 - cl((t - 2.35) / 1.75, 0, 1), 3)); f.lueur += ((t < 4.3 ? 2.2 : 1.2) - f.lueur) * Math.min(1, dt * 1.5);
      for (const [k, q, v, r2] of [['v1', 2.75, 'profil', 1], ['v2', 3.05, 'face'], ['v3', 3.35, 'profil', -1], ['v4', 3.65, 'dos'], ['v5', 3.95, 'face']]) if (passe(s, k, q)) f.m.tourner(v, r2);   // elle tournoie dans la colonne d'eau
      if (t < 4.1 && Math.random() < dt * 90) part.emettre('poussiere', s.ex + (Math.random() - 0.5) * 100, s.yw - 380 * Math.random() * F0.col, 1, { vitesse: 260, vie: 0.6, taille: 5, couleur: '#dff4ff', gravite: 900 });
      if (Math.random() < dt * 30) part.emettre('etincelle', f.x + (Math.random() - 0.5) * 160, f.y - 100 + (Math.random() - 0.5) * 180, 1, { vitesse: 60, vie: 1.1, couleur: '#ffe9a0', gravite: -20 });
    }
    if (passe(s, 'e', 2.9)) N.musique('sanctuaire', 0.5, 1.5);
    if (passe(s, 'f', 4.05)) { N.bruit('eclaboussure', 0.8, 0.8); F0.onde = 0; for (let i = 0; i < 3; i++) part.emettre('poussiere', s.ex + (i - 1) * 60, s.yw - 260, 16, { vitesse: 420, vie: 1.1, taille: 6, couleur: '#dff4ff', gravite: 1300 }); }
    if (passe(s, 'g', 4.2)) { f.m.jouer('fee eveil', {}, 0.25); son.jouer('tresor', 0.5); N.clip('repos', {}, 0.5); Z.camScene = { z: 1.24, bas: 742, cx: s.ex - s.cote * 170, duree: 0.8, dureeZ: 0.95 }; }
    if (t > 6.1) { Z.feeSort = null; f.m.jouer('fee vole', {}, 0.3); f.m.tourner('face'); f.lueur = 1; if (s.fini) s.fini(); }
  };
  const majBase = Z.maj; Z.maj = (dt, gel) => { majBase(dt, gel); if (!gel) majFee(dt); if (Z.profVise != null) { const h = N.h; h.prof += (Z.profVise - (h.prof || 0)) * Math.min(1, dt * 1.6); } };

  // ------------------------------------------------------------ caméra
  Z.camera = () => { if (Z.camScene) return Z.camScene; const v = Z.zoomVise(); return { z: v.z, bas: v.bas }; };

  // ------------------------------------------------------------ dessin
  const rv = (x, p) => W / 2 + (x - W / 2 - cam.x) * p;   // x écran (sans zoom) d'un objet d'un plan p (x = rendez-vous)
  function solBande(nom, a, b) {
    const S = N.IMG[nom], L = S.width, x0 = Math.max(a, cam.x - 20), x1 = Math.min(b, cam.x + W / cam.z + 20); if (x1 <= x0) return;
    ctx.save(); ctx.beginPath(); let u = x0;
    for (const t of Z.trous) { if (t.x1 < u || t.x0 > x1) continue; if (t.x0 > u) ctx.rect(cam.sx(u), -4000, t.x0 - u, 9000); u = Math.max(u, t.x1); }
    if (u < x1) ctx.rect(cam.sx(u), -4000, x1 - u, 9000); ctx.clip();
    for (let x = Math.floor(x0 / L) * L; x < x1; x += L) ctx.drawImage(S, cam.sx(x), cam.sy(SOL - 150));
    ctx.restore();
  }
  function fond() {
    const x0 = cam.x, x1 = cam.x + W / cam.z, gal = x0 < GAL.x1 + 900 && x1 > GAL.x0 - 900;
    DC.fond((k) => {
      if (k === 0 && gal) DC.dessinerCristaux('geant');
      if (k === 1) { DC.salleLoin(); if (gal) dessinerEtoiles(); }
      if (k === 2 && x0 < MINE.x1 + 600 && x1 > MINE.x0 - 600) etaisFond();
    });
    // entrée : le jour derrière elle (à gauche) ; sortie : le jour devant
    if (cam.x < 2800) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = cam.sx(-200), Y = cam.sy(SOL - 380), gr = ctx.createRadialGradient(X, Y, 0, X, Y, 1700); gr.addColorStop(0, 'rgba(220,235,200,0.85)'); gr.addColorStop(0.4, 'rgba(160,190,140,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(X - 1700, Y - 1700, 3400, 3400); ctx.restore(); LUM.ajouter(X * cam.z, Y * cam.z, 2600 * cam.z, 0.95, 'rgba(200,230,180,0.25)'); }
    if (cam.x + W / cam.z > SORTIE - 2600) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = cam.sx(SORTIE + 500), Y = cam.sy(SOL - 380), gr = ctx.createRadialGradient(X, Y, 0, X, Y, 2000); gr.addColorStop(0, 'rgba(250,250,235,1)'); gr.addColorStop(0.5, 'rgba(210,225,200,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(X - 2000, Y - 2000, 4000, 4000); ctx.restore(); LUM.ajouter(X * cam.z, Y * cam.z, 3600 * cam.z, 1, 'rgba(255,255,235,0.3)'); }
  }
  /** une seconde rangée d'étais, plus loin dans la mine */
  function etaisFond() {
    const po = sombreDe('poutre 02', 0.5, 'rgb(40,24,14)'), pl = sombreDe('planche 01', 0.5, 'rgb(40,24,14)');
    for (let x = MINE.x0 + 420; x < MINE.x1; x += 760) { const X = rv(x, 0.74); if (X < -500 || X > W / cam.z + 500) continue; const yt = cam.sy(SOL - 700), yb = cam.sy(SOL - 6); for (const d of [-170, 170]) ctx.drawImage(po, X + d - 19, yt, 38, yb - yt); ctx.drawImage(pl, X - 230, yt - 22, 460, 46); }
  }
  /** pose une image d'un plan qui défile autrement (x en coordonnées de la caméra, sans cam.x) */
  function poserP(nom, x, yBase, hh, o) {
    const im = N.IMG[nom]; if (!im) return; o = o || {}; const w = hh * im.width / im.height;
    const c = sombreDe(nom, o.sombre || 0, o.teinte);
    ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; ctx.translate(x, cam.sy(yBase) + 0); if (o.miroir) ctx.scale(-1, 1); if (o.retourne) ctx.scale(1, -1);
    ctx.drawImage(c, -w / 2, o.retourne ? 0 : -hh, w, hh); ctx.restore();
  }
  const SOMB = new Map();
  function sombreDe(nom, s, teinte) {
    const cle = nom + '|' + s + '|' + (teinte || ''); if (SOMB.has(cle)) return SOMB.get(cle);
    const im = N.IMG[nom]; if (!s) { SOMB.set(cle, im); return im; }
    const c = Z.toile(im.width / 2, im.height / 2), g = c.getContext('2d'); if (/^(stalactites|colonne)/.test(nom)) g.filter = 'saturate(0.25) sepia(0.25) brightness(0.95)'; g.drawImage(im, 0, 0, c.width, c.height); g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = teinte || `rgba(6,6,10,${s})`; g.globalAlpha = teinte ? s : 1; g.fillRect(0, 0, c.width, c.height); SOMB.set(cle, c); return c;
  }
  function dessinerMine() {
    if (!N.vis(MINE.x0 - 800, MINE.x1 + 800)) return;
    const po = [N.IMG['poutre 01'], N.IMG['poutre 02'], N.IMG['poutre 03']], pl = N.IMG['planche 01'];
    // étais : deux poteaux et une traverse
    for (const e of etais) {
      if (!N.vis(e.x - 400, e.x + 400)) continue; const xa = cam.sx(e.x - 230), xb = cam.sx(e.x + 230), yt = cam.sy(SOL - 820), yb = cam.sy(SOL + 10);
      ctx.drawImage(po[e.k % 3], xa - 26, yt, 52, yb - yt); ctx.drawImage(po[(e.k + 1) % 3], xb - 26, yt, 52, yb - yt);
      ctx.drawImage(pl, xa - 70, yt - 30, xb - xa + 140, 64);
      ctx.strokeStyle = 'rgba(60,40,22,0.9)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(xa + 10, yt + 140); ctx.lineTo(xa + 110, yt + 30); ctx.moveTo(xb - 10, yt + 140); ctx.lineTo(xb - 110, yt + 30); ctx.stroke();
    }
  }
  function dessinerRails() {
    if (!N.vis(MINE.x0, MINE.x1)) return;
    const a = Math.max(MINE.x0 + 200, cam.x - 50), b = Math.min(MINE.x1 - 200, cam.x + W / cam.z + 50); if (b <= a) return;
    for (let x = Math.floor(a / 90) * 90; x < b; x += 90) { ctx.fillStyle = '#3d2a18'; ctx.fillRect(cam.sx(x), cam.sy(SOL - 8), 54, 16); }
    ctx.strokeStyle = '#5b5a58'; ctx.lineWidth = 7; for (const dy of [-6, 8]) { ctx.beginPath(); ctx.moveTo(cam.sx(a), cam.sy(SOL + dy)); ctx.lineTo(cam.sx(b), cam.sy(SOL + dy)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,220,215,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cam.sx(a), cam.sy(SOL - 9)); ctx.lineTo(cam.sx(b), cam.sy(SOL - 9)); ctx.stroke();
  }
  function dessinerLac() {
    const L = GAL.lac; const a = rv(L[0], 0.8), b = rv(L[1], 0.8); if (b < -100 || a > W / cam.z + 100) return;
    const y = cam.sy(SOL - 168);
    // 21 déc. : le lac n'est plus une bande droite : rochers à demi noyés le long de la rive d'en face (posés AVANT l'eau, qui cache leur bas)
    const L0 = rv(L[0], 0.8), L1 = rv(L[1], 0.8);
    for (let i = 0; i < 9; i++) { const u = (i + 0.3 + 0.4 * Math.abs(Math.sin(i * 3.7))) / 9, xx = L0 + u * (L1 - L0); poserP(['roche cave 07', 'roche cave 12', 'roche cave 03', 'roche cave 09'][i % 4], xx, SOL - 168 + 50, 90 + 70 * Math.abs(Math.sin(i * 2.3)), { sombre: 0.6, teinte: 'rgb(14,18,40)', miroir: i % 2 === 0 }); }
    N.EAU.surface(a, b, y, 120, N.temps, { couleur: ['#102440', '#03070f'], ciel: '#34449a', courant: 4, vagues: 2, transparence: 0, eclats: 1.2, eclatsForce: 0.9, fond: 0.5, refletAlpha: 0.7, ecrase: 0.6, lisere: 'rgba(170,200,255,0.5)',
      reflet: (g) => DC.reflets(g) });
    for (const [xx, m] of [[L0 + 40, false], [L1 - 40, true]]) { poserP('roche cave 12', xx, SOL - 168 + 135, 230, { sombre: 0.55, teinte: 'rgb(14,18,40)', miroir: m }); poserP('roche cave 07', xx + (m ? -150 : 150), SOL - 168 + 128, 120, { sombre: 0.6, teinte: 'rgb(14,18,40)', miroir: !m }); }   // les deux rives
    LUM.ajouter(((a + b) / 2) * cam.z, y * cam.z, (b - a) * 0.8 * cam.z, 0.3 * alluMoy, 'rgba(90,120,255,0.15)');
  }
  function dessinerVegetation() {
    for (const l of lierres) {
      const x = l.plan === 1 ? cam.sx(l.x) : rv(l.x, l.plan); if (x < -500 || x > W / cam.z + 500) continue;
      const im = sombreDe(l.nom, l.plan === 1 ? 0.15 : 0.4), w = l.h * im.width / im.height;
      ctx.save(); ctx.translate(x, cam.sy(DC.voute(l.x) - 46)); ctx.rotate(Math.sin(N.temps * 0.6 + l.ph) * 0.02); if (l.miroir) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -10, w, l.h); ctx.restore();
    }
    for (let x = VEG.x0 + 300; x < VEG.x1; x += 1300) if (N.vis(x - 400, x + 400)) N.poser('racines mortes', x + 200 * Math.sin(x), SOL + 20, 260, { sombre: 0.3 });
    // gouttes qui tombent de la voûte
    ctx.save(); ctx.strokeStyle = 'rgba(200,230,240,0.7)'; ctx.lineWidth = 2.5; for (const g of gouttes) { ctx.beginPath(); ctx.moveTo(cam.sx(g.x), cam.sy(g.y)); ctx.lineTo(cam.sx(g.x), cam.sy(g.y - 22)); ctx.stroke(); } ctx.restore();
  }
  function dessinerRuisseau() {
    if (!N.vis(RU.x0, RU.x1)) return;
    const a = Math.max(RU.x0, cam.x - 60), b = Math.min(RU.x1, cam.x + W / cam.z + 60); if (b <= a) return;
    N.EAU.ruisseau(cam.sx(a), cam.sx(b), cam.sy(SOL + 30), (xs) => largeurRuisseau(xs + cam.x - cam.ox), N.temps, { courant: 150, couleur: '#1e3a42', ciel: '#6d8c95' });
  }
  function dessinerFontaine() {
    if (!N.vis(FON.profondeur[0] - 600, FON.profondeur[1] + 600)) return;
    DC.sallePres(); DC.nuit(fontaine.nuit); DC.salleSol(); DC.faisceau(fontaine.faisceau);
    const x = cam.sx(FON.x), yb = cam.sy(SOL - 220), hh = 760, im = N.IMG.fontaine, w = hh * im.width / im.height;
    // la fontaine, au fond de la salle, avec la lumière sous l'eau
    N.ombre(x, yb, w * 1.1, 0.8);
    ctx.drawImage(im, x - w / 2, yb - hh, w, hh);
    const p = 0.42 + 0.08 * Math.sin(N.temps * 1.3) + 0.4 * fontaine.lueur * 0.6 * (fontaine.etat === 'scene' ? 1 : 0.4);
    const gy = yb - hh * 0.235;
    {   // la lumière sous l'eau du bassin
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, gy); ctx.scale(1, 0.2); const R2 = w * 0.46, g = ctx.createRadialGradient(0, 0, 0, 0, 0, R2); g.addColorStop(0, `rgba(120,225,255,${Math.min(0.7, 0.22 * p + 0.4 * fontaine.lueur)})`); g.addColorStop(0.6, `rgba(90,200,240,${Math.min(0.4, 0.1 * p + 0.22 * fontaine.lueur)})`); g.addColorStop(1, 'rgba(90,200,240,0)'); ctx.fillStyle = g; ctx.fillRect(-R2, -R2, R2 * 2, R2 * 2); ctx.restore();
      if (fontaine.lueur > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R3 = w * 0.75, g2 = ctx.createRadialGradient(x, gy, 0, x, gy, R3); g2.addColorStop(0, `rgba(70,170,215,${0.26 * fontaine.lueur})`); g2.addColorStop(1, 'rgba(120,220,255,0)'); ctx.fillStyle = g2; ctx.fillRect(x - R3, gy - R3, R3 * 2, R3 * 2); ctx.restore(); }
    }
    // l'eau qui coule des becs : un filet qui s'élargit, une âme claire, et les ronds où il tombe
    if (fontaine.debit > 0.03) for (const c of [-1, 1]) {
      const q = fontaine.debit, x0 = x + c * w * 0.131, y0 = yb - hh * 0.543, x1 = x + c * w * (0.16 + 0.14 * q), y1 = yb - hh * 0.24; ctx.save(); ctx.lineCap = 'round';
      for (const [lw, st] of [[13 * q, 'rgba(150,205,225,0.28)'], [7 * q, 'rgba(205,235,245,0.5)'], [2.6 * q, 'rgba(255,255,255,0.75)']]) { ctx.lineWidth = lw; ctx.strokeStyle = st; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + c * 46 * q, y0 - 4, x1 - c * 4, y0 + 70, x1 + 2 * Math.sin(N.temps * 13), y1); ctx.stroke(); }
      ctx.setLineDash([16, 24]); ctx.lineDashOffset = -N.temps * 420; ctx.lineWidth = 4 * q; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + c * 46 * q, y0 - 4, x1 - c * 4, y0 + 70, x1, y1); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 3; i++) { const u = (N.temps * 0.9 + i / 3) % 1; ctx.strokeStyle = `rgba(230,248,255,${0.5 * (1 - u) * q})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x1, y1 + 2, 8 + 46 * u, 2 + 8 * u, 0, 0, 6.28); ctx.stroke(); }
      ctx.restore();
    }
    if (Z.feeSort || fontaine.onde >= 0) dessinerJaillissement(x, yb, gy, w);
    LUM.ajouter(x * cam.z, (yb - hh * 0.3) * cam.z, (1300 * p + 700 * fontaine.lueur) * cam.z, 0.6, 'rgba(80,170,215,0.08)');
    // lucioles
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const l of lucioles) {
      const at = fontaine.attire, so = Z.feeSort, ox = so ? so.ex + Math.cos(l.ph * 1.9 + l.k * 9) * (70 + 150 * l.k) : l.x, oy = so ? so.yw - 90 - 210 * l.k + Math.sin(l.ph * 1.9 + l.k * 9) * 42 : l.y, sa = at * at * (3 - 2 * at);
      const lx = cam.sx((l.x + Math.sin(l.ph) * 120) * (1 - sa) + ox * sa), ly = cam.sy((l.y + Math.sin(l.ph * 1.7) * 50) * (1 - sa) + oy * sa), a = 0.5 + 0.5 * Math.sin(l.ph * 3.1);
      const g2 = ctx.createRadialGradient(lx, ly, 0, lx, ly, 26 * l.k); g2.addColorStop(0, `rgba(230,255,150,${0.9 * a})`); g2.addColorStop(1, 'rgba(200,255,120,0)'); ctx.fillStyle = g2; ctx.fillRect(lx - 26, ly - 26, 52, 52);
      if (a > 0.6) LUM.ajouter(lx * cam.z, ly * cam.z, 220 * cam.z, 0.35 * a, 'rgba(200,255,120,0.2)');
    }
    ctx.restore();
  }
  // la colonne d'eau, ses ronds dans le bassin et la gloire de lumière derrière la fée (la margelle de devant cache leur pied)
  let COL = null;
  function dessinerJaillissement(x, yb, gy) {
    const s = Z.feeSort, F0 = fontaine, ex = s ? cam.sx(s.ex) : x, yw = yb - 178, marge = yb - 160;
    ctx.save(); ctx.beginPath(); ctx.rect(ex - 700, yb - 2000, 1400, 2000 - 160 + 0 * marge); ctx.clip();
    if (s && s.t > 2.3 && N.fee) {   // la gloire : de longs rayons doux qui tournent lentement
      const f = N.fee, fx = cam.sx(f.x), fy = cam.sy(f.y - 120), k = cl((s.t - 2.4) / 0.8, 0, 1) * (1 - sm((s.t - 4.9) / 1.2)), R2 = 560; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) { const a = N.temps * 0.22 + i * 0.5236 + 0.2 * Math.sin(i * 2.7), l = R2 * (0.7 + 0.3 * Math.sin(N.temps * 1.3 + i * 1.9)), g = ctx.createRadialGradient(fx, fy, 20, fx, fy, l); g.addColorStop(0, `rgba(255,232,170,${0.2 * k})`); g.addColorStop(1, 'rgba(190,235,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a - 0.07) * l, fy + Math.sin(a - 0.07) * l); ctx.lineTo(fx + Math.cos(a + 0.07) * l, fy + Math.sin(a + 0.07) * l); ctx.closePath(); ctx.fill(); }
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 330); g.addColorStop(0, `rgba(255,236,186,${0.34 * k})`); g.addColorStop(0.4, `rgba(150,205,235,${0.12 * k})`); g.addColorStop(1, 'rgba(190,235,255,0)'); ctx.fillStyle = g; ctx.fillRect(fx - 330, fy - 330, 660, 660); ctx.restore(); LUM.ajouter(fx * cam.z, fy * cam.z, 1500 * cam.z, 0.8 * k, 'rgba(220,240,230,0.2)');
    }
    if (F0.col > 0.02) {   // l'eau : la texture défile vers le haut, dans une forme évasée au pied et en couronne au sommet
      if (!COL) COL = Z.toile(180, 330); const g = COL.getContext('2d'), im = N.IMG['eau relief'], W2 = 180, H2 = 330, t = N.temps; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W2, H2);
      g.beginPath(); g.moveTo(20, H2); const n = 14; for (let i = 0; i <= n; i++) { const u = i / n, l = 34 + 34 * Math.pow(1 - u, 3) + 10 * Math.pow(u, 5) + 5 * Math.sin(u * 11 - t * 17); g.lineTo(90 - l, H2 - u * (H2 - 14)); } for (let i = 6; i >= 0; i--) g.lineTo(90 + (3 - i) * 17, 10 + 12 * Math.abs(Math.sin(t * 9 + i * 2.1))); for (let i = n; i >= 0; i--) { const u = i / n, l = 34 + 34 * Math.pow(1 - u, 3) + 10 * Math.pow(u, 5) + 5 * Math.sin(u * 13 + 2 - t * 15); g.lineTo(90 + l, H2 - u * (H2 - 14)); } g.closePath();
      const gr = g.createLinearGradient(0, 0, W2, 0); gr.addColorStop(0.1, 'rgba(215,242,255,0.9)'); gr.addColorStop(0.35, 'rgba(110,190,220,0.45)'); gr.addColorStop(0.6, 'rgba(150,215,238,0.5)'); gr.addColorStop(0.9, 'rgba(225,246,255,0.92)'); g.fillStyle = gr; g.fill(); g.globalCompositeOperation = 'source-atop';
      if (im) { g.globalAlpha = 0.55; for (let k = -1; k < 3; k++) g.drawImage(im, 0, k * 220 - (t * 620) % 220, W2, 220); g.globalAlpha = 1; }
      for (let i = 0; i < 16; i++) { const q = (i * 0.618) % 1, y = H2 - ((t * (380 + 200 * q) + i * 90) % (H2 + 80)); g.fillStyle = `rgba(255,255,255,${0.25 + 0.4 * q})`; g.fillRect(40 + q * 100, y, 1.6 + q * 2, 34 + 40 * q); }
      g.globalCompositeOperation = 'destination-in'; const gv = g.createLinearGradient(0, 0, 0, H2); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(0.3, 'rgba(0,0,0,0.7)'); gv.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gv; g.fillRect(0, 0, W2, H2);
      const hc = 520 * F0.col * (1 + 0.03 * Math.sin(t * 21)), wc = 300 * (0.75 + 0.25 * F0.col); ctx.save(); ctx.globalAlpha = Math.min(1, F0.col * 1.4); ctx.drawImage(COL, ex - wc / 2, yw + 16 - hc, wc, hc); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * F0.col; ctx.drawImage(COL, ex - wc / 2, yw + 16 - hc, wc, hc); ctx.restore();
    }
    if (F0.onde >= 0) for (let i = 0; i < 4; i++) { const u = (F0.onde - i * 0.22) / 1.5; if (u <= 0 || u >= 1) continue; ctx.strokeStyle = `rgba(230,250,255,${0.8 * (1 - u)})`; ctx.lineWidth = 5 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(ex, gy + 2, 20 + 190 * u, 3 + 26 * u, 0, 0, 6.28); ctx.stroke(); }
    ctx.restore();
  }
  function dessinerVolant() {   // l'artefact (un parchemin roulé, le double du cadeau) vole jusqu'à elle
    const v = Z.volant; if (!v) return; v.t += 1 / 60; const h = N.h, u = sm(v.t / 1.0);
    const x = cam.sx(v.x + ((h.x + 40) - v.x) * u), y = cam.sy(v.y + ((h.y - 250) - v.y) * u - Math.sin(u * Math.PI) * 180);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, 170); g.addColorStop(0, 'rgba(255,220,140,0.7)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(x - 170, y - 170, 340, 340); ctx.restore();
    parchemin(x, y, 1, v.t * 2.4);
    LUM.ajouter(x * cam.z, y * cam.z, 700 * cam.z, 0.9, 'rgba(255,210,120,0.4)');
  }
  /** parchemin roulé, noué d'un ruban rouge */
  function parchemin(x, y, k, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(rot) * 0.25); ctx.scale(k, k);
    const L = 150, R2 = 24, g = ctx.createLinearGradient(0, -R2, 0, R2); g.addColorStop(0, '#f6e7c1'); g.addColorStop(0.45, '#e6cf9c'); g.addColorStop(1, '#a58653');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-L / 2, -R2, L, R2 * 2, 10); ctx.fill();
    for (const c of [-1, 1]) { ctx.fillStyle = '#d9c08b'; ctx.beginPath(); ctx.ellipse(c * L / 2, 0, 9, R2, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(c * L / 2, 0, 5, R2 * 0.6, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#a3202a'; ctx.fillRect(-9, -R2 - 1, 18, R2 * 2 + 2); ctx.beginPath(); ctx.moveTo(0, R2); ctx.lineTo(-16, R2 + 30); ctx.lineTo(-4, R2 + 26); ctx.lineTo(0, R2 + 4); ctx.lineTo(4, R2 + 26); ctx.lineTo(16, R2 + 30); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  Z.parchemin = parchemin;
  const FLOUS = {};   // 22 déc. : les roches du tout premier plan sont floues (hors de la mise au point) et basses : elles cadrent, elles ne coupent plus la vue
  function avantPlan() {
    for (const a of avant) { const x = rv(a.x, 1.25); if (x < -600 || x > W / cam.z + 600) continue; const im = N.IMG[a.nom]; if (!im) continue;
      let c = FLOUS[a.nom]; if (!c) { c = FLOUS[a.nom] = Z.toile(Math.round(im.width / 4) + 24, Math.round(im.height / 4) + 24); const g = c.getContext('2d'); g.filter = 'blur(3px) brightness(0.16)'; g.drawImage(im, 12, 12, im.width / 4, im.height / 4); }
      const hh = a.h * 0.72, k = hh / (im.height / 4); ctx.save(); ctx.translate(x, cam.sy(SOL + 300)); if (a.miroir) ctx.scale(-1, 1); ctx.drawImage(c, -c.width * k / 2, -hh - 12 * k, c.width * k, c.height * k); ctx.restore(); }
  }
  Z.dessiner = function () {
    N.ecran(); ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, W, H);
    N.monde(); fond();
    const gal = cam.x < GAL.x1 + 500 && cam.x + W / cam.z > GAL.x0 - 500;
    if (gal) { DC.dessinerCristaux('rive'); dessinerLac(); DC.dessinerCristaux('voute'); }
    dessinerVegetation();
    DC.dessinerVoute();
    if (N.vis(MINE.x0, MINE.x1)) dessinerMine();
    // le sol (caverne, mine, humide) et le puits
    N.monde(); DC.sousSol();
    solBande('sol caverne', 0, MINE.x0 + 30); solBande('sol mine', MINE.x0, MINE.x1); solBande('sol caverne', MINE.x1 - 30, VEG.x0 + 30); solBande('sol humide', VEG.x0, D.x1 + 400);
    for (const xj of [MINE.x0, MINE.x1, VEG.x0]) { if (!N.vis(xj - 500, xj + 500)) continue; ctx.save(); ctx.translate(cam.sx(xj), cam.sy(SOL + 110)); ctx.scale(1, 0.38); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 460); g.addColorStop(0, 'rgba(8,6,6,0.85)'); g.addColorStop(0.5, 'rgba(8,6,6,0.6)'); g.addColorStop(1, 'rgba(8,6,6,0)'); ctx.fillStyle = g; ctx.fillRect(-460, -460, 920, 920); ctx.restore(); N.poser(['roche cave 03', 'roche cave 05', 'roche cave 08'][Math.floor(xj) % 3], xj, SOL + 30, 230, { sombre: 0.5 }); }   // 20 déc. : jonctions de sol cachées
    Z.dessinerTrous(); Z.dessinerBordsTrous();
    dessinerRails(); Z.dessinerSolHumide(); dessinerRuisseau();
    dessinerFontaine(); DC.dessinerPied(); if (gal) DC.dessinerCristaux('sol');
    Z.dessinerArriere(); Z.dessinerLanternes();
    for (const p of Z.plates) { if (p.bloc) Z.dessinerBloc(p); else if (p.style) Z.dessinerPlate(p); }
    Z.dessinerCoffres();
    for (const b of Z.betes) b.dessiner();
    Z.dessinerDevant();
    N.acteurs();
    dessinerVolant();
    avantPlan();
    // l'obscurité, trouée par la torche, les cristaux, les lanternes, la fée
    obsL = obsL === null ? obscurite(N.h.x) : obsL + (obscurite(N.h.x) - obsL) * 0.04; LUM.appliquer(ctx, obsL, 'rgba(5,4,12,1)', 0.45);
  };
  Z.etatTest = () => ({ cristaux: +alluMoy.toFixed(2), fontaine: fontaine.etat, obscurite: +obscurite(N.h.x).toFixed(2) });
  Z.reprendre0 = Z.reprendre;
  return Z;
};
