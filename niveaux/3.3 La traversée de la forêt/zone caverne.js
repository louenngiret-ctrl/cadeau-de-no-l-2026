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
  // ------------------------------------------------------------ décor fabriqué une fois (graine fixe)
  const r = hasard(2033);
  const ROCHES = ['roche cave 01', 'roche cave 02', 'roche cave 03', 'roche cave 04', 'roche cave 05', 'roche cave 06', 'roche cave 08', 'roche cave 09', 'roche cave 10', 'roche cave 11', 'roche cave 12', 'pic rocheux', 'rocher cave 01'];
  const milieu = [], plafond = [], avant = [];
  for (let x = 300; x < D.x1; x += 380 + r() * 420) { const n = ROCHES[Math.floor(r() * ROCHES.length)]; milieu.push({ nom: n, x, h: 260 + r() * 420, miroir: r() < 0.5 }); }
  for (let x = 200; x < D.x1; x += 520 + r() * 700) plafond.push({ nom: r() < 0.2 ? 'stalactites 01' : 'stalactites 0' + (1 + Math.floor(r() * 3)), x, h: 240 + r() * 260, miroir: r() < 0.5 });
  for (let x = 900; x < D.x1; x += 1500 + r() * 1700) if (!(x > FON.profondeur[0] - 1800 && x < FON.profondeur[1] + 1800) && x < SORTIE - 2500) avant.push({ nom: ['roche cave 02', 'roche cave 04', 'roche cave 05', 'roche cave 08', 'roche cave 03'][Math.floor(r() * 5)], x, h: 300 + r() * 240, miroir: r() < 0.5 });
  // 20 déc. : trois plans de piliers (stalactites et stalagmites qui se rejoignent), de plus en plus clairs et voilés au loin
  const PLANS_C = [{ p: 0.22, pas: 420, clair: 0.55 }, { p: 0.4, pas: 560, clair: 0.32 }, { p: 0.62, pas: 760, clair: 0.12 }].map((P, k) => {
    const rp = hasard(4100 + k), L = []; for (let x = -2000; x < D.x1 * P.p + 4000; x += P.pas * (0.6 + rp() * 0.8)) L.push({ x, w: 60 + rp() * 200 * (1 + k * 0.4), joint: rp() < 0.55, h1: 0.25 + rp() * 0.35, h2: 0.2 + rp() * 0.3, d: rp() });
    return Object.assign(P, { L });
  });
  function teinteCave() { const cx = cam.x + W / cam.z / 2; if (cx > GAL.x0 - 600 && cx < GAL.x1 + 600) return [70, 80, 160]; if (cx > MINE.x0 - 600 && cx < MINE.x1 + 600) return [120, 86, 54]; if (cx > FON.profondeur[0] - 900 && cx < FON.profondeur[1] + 900) return [60, 120, 130]; if (cx > VEG.x0 - 800) return [70, 96, 70]; return [150, 120, 84]; }
  // 21 déc. : les piliers sont de vraies photos (colonne soudée, stalactites, aiguilles de roche), voilées selon leur plan :
  // loin = clair et brumeux, près = sombre et détaillé. La teinte de la section est posée une fois sur tout le fond.
  const VOILE_P = ['rgba(64,66,76,0.6)', 'rgba(50,52,60,0.38)', 'rgba(8,8,10,0.2)'], PILV = new Map();
  function voilePlan(nom, k) {
    const cle = nom + '|' + k; if (PILV.has(cle)) return PILV.get(cle); const im = N.IMG[nom]; if (!im) return null;
    const c = Z.toile(Math.round(im.width / 2), Math.round(im.height / 2)), g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = VOILE_P[k]; g.fillRect(0, 0, c.width, c.height); PILV.set(cle, c); return c;
  }
  const PIEDS = ['pic rocheux', 'roche cave 02', 'roche cave 03'], PENDUS = ['stalactites 01', 'stalactites 02'];
  function colonnades() {
    const [tr, tg, tb] = teinteCave(), Wv = W / cam.z, yH = -340, yB = SOL + 40, Hh = yB - yH;
    PLANS_C.forEach((P, k) => {
      const ech = 0.55 + 0.22 * k;   // plus loin = plus petit
      for (const c of P.L) {
        const x = W / 2 + (c.x - W / 2 - cam.x * P.p); if (x < -800 || x > Wv + 800) continue;
        ctx.save(); ctx.translate(x, 0); if (c.w > 150) ctx.scale(-1, 1);
        if (c.joint && c.d < 0.5) {   // la colonne entière, du plafond au sol
          const im = voilePlan('colonne', k); if (im) { const hh = Hh * 1.06, ww = hh * im.width / im.height * (0.55 + 0.6 * c.h1) * ech * 1.4; ctx.drawImage(im, -ww / 2, cam.sy(yH - 50), ww, cam.sy(yB) - cam.sy(yH - 50)); }
        } else {
          const pe = voilePlan(PENDUS[Math.floor(c.d * 7) % 2], k), pi = voilePlan(PIEDS[Math.floor(c.d * 11) % 3], k);
          if (pe) { const hh = Hh * (0.22 + 0.3 * c.h1) * ech, ww = Math.min(hh * pe.width / pe.height, 520 * ech); ctx.drawImage(pe, -ww / 2, cam.sy(yH + 40), ww, hh); }
          if (pi) { const hh = Hh * (0.25 + 0.35 * c.h2) * ech, ww = hh * pi.width / pi.height; ctx.drawImage(pi, -ww / 2 + c.d * 60, cam.sy(yB) - hh, ww, hh); }
        }
        ctx.restore();
      }
    });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${Math.min(255, tr + 120)},${Math.min(255, tg + 120)},${Math.min(255, tb + 120)})`; ctx.fillRect(0, cam.sy(-1400), Wv, cam.sy(SOL + 300) - cam.sy(-1400)); ctx.restore();
  }
  // la mine : étais tous les 640 px, rails (20 déc. : plus de blocs cubiques)
  const etais = []; for (let x = MINE.x0 + 200; x < MINE.x1; x += 640) etais.push({ x, k: etais.length });
  const blocs = [];
  // la galerie des cristaux : chacun sur un plan, il s'allume quand elle passe
  const cristaux = [];
  { const rc = hasard(777), N0 = 46;
    for (let i = 0; i < N0; i++) {
      const x = GAL.x0 + 200 + i * (GAL.x1 - GAL.x0 - 400) / N0 + rc() * 120, t = rc(), k = 1 + Math.floor(rc() * 15), nom = 'cristal ' + String(k).padStart(2, '0');
      const plan = t < 0.3 ? 1 : t < 0.62 ? 0.86 : t < 0.88 ? 0.62 : 0.9;
      const c = { x, nom, couleur: (N.INFO[nom] && N.INFO[nom].lumiere) || '#8fd0ff', plan, plafond: t >= 0.88, allume: 0, ph: rc() * 6, hh: 0, y: 0, socle: ['roche cave 05', 'rocher cave 01', 'roche cave 05', 'roche cave 01'][Math.floor(rc() * 4)], sm: rc() < 0.5 };
      if (c.plafond) { c.hh = 220 + rc() * 220; c.y = 40 + rc() * 120; }
      else if (plan === 1) { c.hh = 120 + rc() * 150; c.y = SOL + 14; }
      else if (plan === 0.86) { c.hh = 170 + rc() * 190; c.y = SOL - 170 - rc() * 420; }
      else { c.hh = 200 + rc() * 220; c.y = SOL - 210 - rc() * 260; }
      c.hh *= 0.5; cristaux.push(c);
    }
  }
  // 20 déc. : une pluie d'étoiles sur les parois de la galerie (points bleus et blancs qui s'allument à son passage)
  const etoiles = []; { const re = hasard(4242); for (let i = 0; i < 520; i++) etoiles.push({ x: GAL.x0 + re() * (GAL.x1 - GAL.x0), y: 60 + re() * (SOL - 260), p: 0.3 + re() * 0.5, k: 1 + re() * 2.6, c: re() < 0.7 ? '150,200,255' : '235,245,255', ph: re() * 6.28, a: 0 }); }
  function dessinerEtoiles() {
    const t = N.temps, hx = N.h.x; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const e of etoiles) { const x = W / 2 + (e.x - W / 2 - cam.x) * e.p; if (x < -50 || x > W / cam.z + 50) continue;
      if (hx > e.x - 1400) e.a = Math.min(1, e.a + 0.012); const a = e.a * (0.55 + 0.45 * Math.sin(t * 2 + e.ph)); if (a <= 0.01) continue;
      const y = cam.sy(e.y); ctx.fillStyle = `rgba(${e.c},${(0.9 * a).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, e.k, 0, 6.28); ctx.fill();
      ctx.fillStyle = `rgba(${e.c},${(0.18 * a).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, e.k * 6, 0, 6.28); ctx.fill(); if (a > 0.5 && Math.random() < 0.02) LUM.ajouter(x * cam.z, y * cam.z, 140 * cam.z, 0.3 * a, 'rgba(150,200,255,0.15)'); }
    ctx.restore();
  }
  // végétation : lierres qui pendent, racines, gouttes
  const lierres = []; { const rv = hasard(919); for (let x = VEG.x0; x < VEG.x1; x += 260 + rv() * 380) lierres.push({ nom: 'lierre 0' + (1 + Math.floor(rv() * 8)), x, h: 240 + rv() * 380, plan: rv() < 0.6 ? 1 : 0.85, ph: rv() * 6, miroir: rv() < 0.5 }); }
  const gouttes = [];
  // lucioles de la fontaine
  const lucioles = []; { const rl = hasard(515); for (let i = 0; i < 46; i++) lucioles.push({ x: FON.profondeur[0] + rl() * (FON.profondeur[1] - FON.profondeur[0]), y: SOL - 200 - rl() * 620, ph: rl() * 6.28, v: 0.4 + rl() * 0.8, k: 0.5 + rl() * 0.7 }); }
  // la fontaine
  const fontaine = { etat: 'calme', t: 0, jet: 0, lueur: 0 };
  // où la caméra vise (grande salle : elle recule un peu)
  Z.cameras.push({ x0: FON.profondeur[0] - 300, x1: FON.profondeur[1] + 300, zoom: 0.82, bas: 1150 });

  // ------------------------------------------------------------ obscurité : de l'entrée (encore un peu de jour) jusqu'à la sortie (le jour revient)
  let alluMoy = 0;
  function obscurite(x) {
    // 20 déc. : moins noir (on voit les piliers du fond), et sans saut d'une salle à l'autre (lissé dans Z.dessiner)
    if (x < 2600) return 0.28 + 0.55 * sm((x - 500) / 2100);
    if (x > SORTIE - 2400) return 0.83 - 0.4 * sm((x - (SORTIE - 2400)) / 2300);
    if (x > GAL.x0 && x < GAL.x1 + 600) return 0.9 - 0.45 * alluMoy;
    if (x > FON.profondeur[0] - 600 && x < FON.profondeur[1] + 600) return 0.66;
    if (x > MINE.x0 && x < MINE.x1) return 0.8;
    return 0.83;
  }
  let obsL = null;
  Z.entrer = () => { obsL = null; N.musique('recherche', 0.22); N.ambiance('caverne', 0.3); N.h.m.expression('neutre'); N.plusTard(0.8, () => N.bruit('torche allume', 0.6)); };
  Z.essai = () => { N.etat.torche = true; };

  // ------------------------------------------------------------ mise à jour
  Z.maj = (dt, gel) => {
    if (gel) return;
    Z.majBase(dt); const h = N.h;
    N.boucle('torche', 0.1);
    // cristaux : ils s'allument quand elle passe devant
    let n = 0, s = 0;
    for (const c of cristaux) {
      if (c.allume < 1 && h.x > c.x - 260 * c.plan - 120) { if (c.allume === 0) { N.son.jouer('mineral', 0.35); part.emettre('etincelle', c.plan === 1 ? c.x : h.x + (c.x - h.x) * c.plan, c.plan === 1 ? c.y - c.hh * 0.5 : h.y - 400, 6, { vitesse: 160, vie: 0.8, couleur: c.couleur, gravite: -30 }); } c.allume = Math.min(1, c.allume + dt / 1.4); }
      n++; s += c.allume;
    }
    alluMoy = n ? s / n : 0;
    // ruisseau, cascade de la fontaine, gouttes
    const dr = h.x > RU.x0 - 1500 && h.x < RU.x1 ? 0.18 : 0; N.boucle('ruisseau', dr);
    N.boucle('cascade', Math.max(0, 0.22 - Math.abs(h.x - FON.x) / 6000));
    if (h.x > VEG.x0 - 400 && h.x < VEG.x1 && Math.random() < dt * 1.6) { const x = h.x + (Math.random() - 0.3) * 1600; gouttes.push({ x, y: 120, vy: 0 }); }
    for (const g of gouttes) { g.vy += 2200 * dt; g.y += g.vy * dt; if (g.y > SOL + 10) { g.fini = true; N.EAU.rond(g.x, SOL + 10, 0.35); if (Math.abs(g.x - h.x) < 900) son.jouer('goutte'); } }
    for (let i = gouttes.length - 1; i >= 0; i--) if (gouttes[i].fini) gouttes.splice(i, 1);
    // lucioles
    for (const l of lucioles) { l.ph += dt * l.v; }
    // la fontaine
    fontaine.t += dt; if (fontaine.jet > 0) fontaine.jet = Math.max(0, fontaine.jet - dt * 0.35);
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
    inspecte(fini) {   // 20 déc. : on la voit de dos devant la fontaine, plan large
      const h = N.h; N.tourner(Math.sign(FON.x - h.x) || 1); h.m.tourner('dos'); N.clip('repos', {}, 0.2); h.m.expression('doute'); Z.profVise = 0.55;
      Z.camScene = { z: 0.6, bas: 1200, cx: FON.x }; N.plusTard(1.8, fini); },
    emerge(fini) {   // l'eau jaillit, une lumière monte sous la surface, la fée sort de l'eau en bâillant et en s'étirant
      const h = N.h; fontaine.jet = 1; fontaine.lueur = 1; son.jouer('eclat'); N.bruit('eclaboussure', 0.8); N.bruit('vague', 0.5); N.clip('surprise', {}, 0.1); h.m.expression('surprise');
      cam.secouer(0.15);
      N.plusTard(1.0, () => {
        const f = N.creerFee(FON.x + 10, SOL - 220 - 330); f.prof = 0.45; f.m.tourner('face'); f.vue = 'face'; f.m.jouer('fee eveil', {}, 0.05); f.alpha = 0; f.monte = 0; Z.feeSort = { t: 0 };
        N.musique('sanctuaire', 0.42);
      });
      N.plusTard(3.6, fini);
    },
    remarque(fini) {   // la caméra se rapproche, la fée file vers elle, elle se tourne de côté : la discussion peut commencer
      const f = N.fee, h = N.h, cote = h.x < FON.x ? 1 : -1; f.cible = { x: h.x + cote * 190, y: h.y - 250 - (h.prof || 0) * 220, vitesse: 2.2 }; f.prof = h.prof || 0;
      Z.camScene = { z: 1, bas: 1090, cx: h.x + cote * 90 };
      N.plusTard(0.9, () => { f.m.tourner('profil', -cote); f.m.jouer('fee parle', {}, 0.1); h.m.tourner('profil', cote); h.regard = cote; N.bruit('voix fae question', 0.4); h.m.expression('malice'); fini(); }); },
    gene(fini) { const f = N.fee; f.m.tourner('profil', Math.sign(f.x - N.h.x) || 1); f.cible = { x: f.x + 60, y: f.y - 20, vitesse: 2 }; N.plusTard(0.8, fini); },
    rire(fini) { const f = N.fee; f.m.tourner('profil', Math.sign(N.h.x - f.x) || -1); N.clip('joie', {}, 0.1); N.h.m.expression('joie'); f.cible = { x: f.x, y: f.y - 30, vitesse: 4 }; N.bruit('voix fae', 0.4, 1.3); N.plusTard(1.6, () => { N.clip('repos', {}, 0.2); fini(); }); },
    alliance(fini) {
      const f = N.fee; f.etat = 'suit'; f.cible = null; f.prof = 0; Z.camScene = null; Z.profVise = null; N.etat.nomene = true; son.jouer('tresor'); son.jouer('artefact');
      N.bandeau.montrer(N.MS.nomene[0], N.MS.nomene[1]); fontaine.etat = 'fini';
      N.plusTard(1.5, () => { N.musique('recherche', 0.2, 4); fini(); });
    },
  };
  Z.orateur = () => {};
  // la fée sort de l'eau : elle monte lentement, s'ébroue, puis vole à hauteur de visage
  const majFee = (dt) => {
    const s = Z.feeSort, f = N.fee; if (!s || !f) return; s.t += dt;
    f.alpha = Math.min(1, s.t / 0.8); f.y = SOL - 220 - 330 - 260 * sm(s.t / 2.4); f.x = FON.x + 10;
    if (s.t > 2.6) { Z.feeSort = null; f.m.jouer('fee vole', {}, 0.3); f.m.tourner('face'); }
    if (Math.random() < 0.5 && s.t < 1.6) part.emettre('poussiere', f.x + (Math.random() - 0.5) * 60, f.y - 20, 2, { vitesse: 200, vie: 0.6, taille: 5, couleur: 'rgba(200,235,255,0.9)', gravite: 900 });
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
    // paroi du fond (défile lentement) : roche grise, roche taillée dans la mine, bleutée dans la galerie
    const mine = cam.x > MINE.x0 - W && cam.x < MINE.x1, gal = cam.x > GAL.x0 - W && cam.x < GAL.x1;
    ctx.fillStyle = Z.motif('tex roche sombre', 0.62, 0.6, 0.15); ctx.fillRect(cam.sx(cam.x - 100), cam.sy(cam.y - 100), W / cam.z + 200, H / cam.z + 200); ctx.fillStyle = 'rgba(12,12,16,0.6)'; ctx.fillRect(cam.sx(cam.x - 100), cam.sy(cam.y - 100), W / cam.z + 200, H / cam.z + 200);
    const cx = cam.x + W / cam.z / 2, km = cl(Math.min(cx - MINE.x0, MINE.x1 - cx) / 900, 0, 1);
    if (mine && km > 0) { ctx.save(); ctx.globalAlpha = km; ctx.fillStyle = Z.motif('tex mine', 0.3, 0.5, 0.3); ctx.fillRect(cam.sx(cam.x - 100), cam.sy(cam.y - 100), W / cam.z + 200, H / cam.z + 200); ctx.restore(); }
    if (gal) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(90,110,190,1)'; ctx.fillRect(cam.sx(cam.x - 100), cam.sy(cam.y - 100), W / cam.z + 200, H / cam.z + 200); ctx.restore(); }
    const g = ctx.createLinearGradient(0, cam.sy(0), 0, cam.sy(SOL)); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.5, 'rgba(0,0,0,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = g; ctx.fillRect(cam.sx(cam.x - 100), cam.sy(cam.y - 100), W / cam.z + 200, H / cam.z + 200);
    // entrée : le jour derrière elle (à gauche)
    if (cam.x < 2800) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = cam.sx(-200), Y = cam.sy(SOL - 380), gr = ctx.createRadialGradient(X, Y, 0, X, Y, 1700); gr.addColorStop(0, 'rgba(220,235,200,0.85)'); gr.addColorStop(0.4, 'rgba(160,190,140,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(X - 1700, Y - 1700, 3400, 3400); ctx.restore(); LUM.ajouter(X * cam.z, Y * cam.z, 2600 * cam.z, 0.95, 'rgba(200,230,180,0.25)'); }
    if (cam.x + W / cam.z > SORTIE - 2600) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = cam.sx(SORTIE + 500), Y = cam.sy(SOL - 380), gr = ctx.createRadialGradient(X, Y, 0, X, Y, 2000); gr.addColorStop(0, 'rgba(250,250,235,1)'); gr.addColorStop(0.5, 'rgba(210,225,200,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(X - 2000, Y - 2000, 4000, 4000); ctx.restore(); LUM.ajouter(X * cam.z, Y * cam.z, 3600 * cam.z, 1, 'rgba(255,255,235,0.3)'); }
    // 20 déc. : une lueur chaude au fond, derrière les piliers (comme l'inspiration), puis les trois plans de piliers
    { const [tr, tg, tb] = teinteCave(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = cam.sx(cam.x + W / cam.z * 0.5), Y = cam.sy(SOL - 520), gr = ctx.createRadialGradient(X, Y, 0, X, Y, 1600); gr.addColorStop(0, `rgba(${tr},${tg},${tb},0.35)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(X - 1600, Y - 1600, 3200, 3200); ctx.restore(); }
    colonnades();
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
  function plafondDessin() {
    // la voûte : ses stalactites (leur haut est caché dans la roche), puis la roche sombre au bord irrégulier
    const x0 = cam.x - 200, x1 = cam.x + W / cam.z + 200;
    const voute = (x) => 80 + 60 * Math.sin(x * 0.0021) + 40 * Math.sin(x * 0.0073) + 25 * Math.abs(Math.sin(x * 0.031)) - (Z.profondeur(x) ? 260 * Math.sin(Math.PI * cl((x - FON.profondeur[0]) / (FON.profondeur[1] - FON.profondeur[0]), 0, 1)) : 0);
    for (const s of plafond) { if (!N.vis(s.x - 600, s.x + 600)) continue; const im = sombreDe(s.nom, 0.25); const w = s.h * im.width / im.height; ctx.save(); ctx.translate(cam.sx(s.x), cam.sy(voute(s.x) - 45)); if (s.miroir) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, 0, w, s.h); ctx.restore(); }
    // 22 déc. : de vraies roches pendues tout le long du bord (la voûte n'est plus un aplat découpé)
    for (let k = Math.floor(x0 / 170); k * 170 < x1 + 200; k++) { const q = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, q2 = Math.abs(Math.sin(k * 78.233) * 12543.123) % 1, xx = k * 170 + 90 * q; if (Z.profondeur(xx)) continue; poserP(['roche cave 01', 'roche cave 11', 'roche cave 06', 'rocher cave 01', 'roche cave 09', 'roche cave 02'][Math.floor(q2 * 6)], cam.sx(xx), voute(xx) - 40, 110 + 130 * q, { sombre: 0.5, teinte: 'rgb(12,11,12)', miroir: q2 > 0.5, retourne: true }); }
    ctx.beginPath(); ctx.moveTo(cam.sx(x0), cam.sy(-1400));
    for (let x = Math.floor(x0 / 60) * 60; x <= x1; x += 60) ctx.lineTo(cam.sx(x), cam.sy(voute(x)));
    ctx.lineTo(cam.sx(x1), cam.sy(-1400)); ctx.closePath();
    ctx.fillStyle = Z.motif('tex roche sombre', 0.45); ctx.fill();
    { const g = ctx.createLinearGradient(0, cam.sy(-260), 0, cam.sy(150)); g.addColorStop(0, 'rgba(6,6,8,0.7)'); g.addColorStop(0.7, 'rgba(6,6,8,0.3)'); g.addColorStop(1, 'rgba(6,6,8,0)'); ctx.fillStyle = g; ctx.fill(); }
  }
  function dessinerMine() {
    if (!N.vis(MINE.x0 - 800, MINE.x1 + 800)) return;
    const po = [N.IMG['poutre 01'], N.IMG['poutre 02'], N.IMG['poutre 03']], pl = N.IMG['planche 01'];
    // blocs taillés empilés (comme des pierres cubiques)
    for (const b of blocs) for (let i = 0; i < b.l; i++) for (let j = 0; j < b.h - (i % 2); j++) {
      const s = 130, x = cam.sx(b.x + i * s), y = cam.sy(SOL - 40 - (j + 1) * s); if (x < -200 || x > W / cam.z + 200) continue;
      ctx.fillStyle = Z.motif('tex mine', 0.1, 0.25); ctx.fillRect(x, y, s, s); ctx.strokeStyle = 'rgba(20,14,10,0.8)'; ctx.lineWidth = 4; ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
      ctx.fillStyle = 'rgba(255,240,210,0.12)'; ctx.fillRect(x + 4, y + 4, s - 8, 10); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + 4, y + s - 14, s - 8, 10);
      if (j === b.h - (i % 2) - 1) { ctx.fillStyle = Z.motif('tex mine', 'rgba(255,240,220,0.18)', 0.25); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y - 30); ctx.lineTo(x + s + 34, y - 30); ctx.lineTo(x + s, y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      if ((i + j) % 3 === 1) { ctx.fillStyle = 'rgba(20,18,16,0.85)'; for (let q = 0; q < 5; q++) ctx.fillRect(x + 18 + ((q * 37 + j * 11) % 90), y + 22 + ((q * 53 + i * 7) % 80), 16, 12); }   // veines de charbon
    }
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
  function dessinerCristaux(plan) {
    const t = N.temps;
    for (const c of cristaux) {
      if (plan === 'loin' ? c.plan === 1 : c.plan !== 1) continue;
      const x = c.plan === 1 ? cam.sx(c.x) : rv(c.x, c.plan), y = cam.sy(c.y); if (x < -500 || x > W / cam.z + 500) continue;
      const im = sombreDe(c.nom, 0.55 - 0.55 * c.allume), w = c.hh * im.width / im.height;
      // 21 déc. : un cristal en hauteur pousse au sommet d'une aiguille de roche (il ne flotte plus dans le vide)
      if (!c.plafond && c.plan !== 1) { const so = sombreDe(c.socle, c.plan < 0.7 ? 0.62 : 0.5, 'rgb(16,20,40)'); if (so) { const yb = cam.sy(SOL + 40), yt = y - c.hh * 0.1, hs = yb - yt, ws = Math.max(w * 1.25, Math.min(hs * so.width / so.height, w * 2.4));
        ctx.save(); ctx.translate(x, yt); if (c.sm) ctx.scale(-1, 1); ctx.drawImage(so, -ws / 2, 0, ws, hs); ctx.restore(); } }
      ctx.save(); ctx.translate(x, y); if (c.plafond) ctx.scale(1, -1);
      ctx.drawImage(im, -w / 2, -c.hh, w, c.hh);
      if (c.allume > 0) {   // il s'allume : le cristal brille de l'intérieur, un halo de sa couleur
        const p = c.allume * (0.8 + 0.2 * Math.sin(t * 1.7 + c.ph));
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2 * p; ctx.drawImage(N.IMG[c.nom], -w / 2, -c.hh, w, c.hh);
        ctx.globalAlpha = 1; const R2 = c.hh * 1.1, g = ctx.createRadialGradient(0, -c.hh * 0.45, 0, 0, -c.hh * 0.45, R2); g.addColorStop(0, hexa(c.couleur, 0.32 * p)); g.addColorStop(1, hexa(c.couleur, 0)); ctx.fillStyle = g; ctx.fillRect(-R2, -c.hh * 0.45 - R2, R2 * 2, R2 * 2);
      }
      ctx.restore();
      if (c.allume > 0.05) LUM.ajouter(x * cam.z, (c.plafond ? y + c.hh * 0.45 : y - c.hh * 0.45) * cam.z, (380 + c.hh * 1.6) * c.plan * cam.z, 0.6 * c.allume, hexa(c.couleur, 0.4 * c.allume));
    }
  }
  function hexa(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`; }
  function dessinerLac() {
    const L = GAL.lac; const a = rv(L[0], 0.8), b = rv(L[1], 0.8); if (b < -100 || a > W / cam.z + 100) return;
    const y = cam.sy(SOL - 168);
    // 21 déc. : le lac n'est plus une bande droite : rochers à demi noyés le long de la rive d'en face (posés AVANT l'eau, qui cache leur bas)
    const L0 = rv(L[0], 0.8), L1 = rv(L[1], 0.8);
    for (let i = 0; i < 9; i++) { const u = (i + 0.3 + 0.4 * Math.abs(Math.sin(i * 3.7))) / 9, xx = L0 + u * (L1 - L0); poserP(['roche cave 07', 'roche cave 12', 'roche cave 03', 'roche cave 09'][i % 4], xx, SOL - 168 + 50, 90 + 70 * Math.abs(Math.sin(i * 2.3)), { sombre: 0.6, teinte: 'rgb(14,18,40)', miroir: i % 2 === 0 }); }
    N.EAU.surface(a, b, y, 120, N.temps, { couleur: ['#102440', '#03070f'], ciel: '#34449a', courant: 4, vagues: 2, transparence: 0, eclats: 1.2, eclatsForce: 0.9, fond: 0.5, refletAlpha: 0.7, ecrase: 0.6, lisere: 'rgba(170,200,255,0.5)',
      reflet: (g, kr) => { g.save(); for (const c of cristaux) { if (c.plan === 1 || c.plafond || c.allume <= 0) continue; const x = rv(c.x, c.plan), yy = cam.sy(c.y); const im = N.IMG[c.nom], w = c.hh * im.width / im.height; g.globalAlpha = c.allume; g.drawImage(im, x - w / 2, yy - c.hh, w, c.hh); } g.restore(); void kr; } });
    for (const [xx, m] of [[L0 + 40, false], [L1 - 40, true]]) { poserP('roche cave 12', xx, SOL - 168 + 135, 230, { sombre: 0.55, teinte: 'rgb(14,18,40)', miroir: m }); poserP('roche cave 07', xx + (m ? -150 : 150), SOL - 168 + 128, 120, { sombre: 0.6, teinte: 'rgb(14,18,40)', miroir: !m }); }   // les deux rives
    LUM.ajouter(((a + b) / 2) * cam.z, y * cam.z, (b - a) * 0.8 * cam.z, 0.3 * alluMoy, 'rgba(90,120,255,0.15)');
  }
  function dessinerVegetation() {
    for (const l of lierres) {
      const x = l.plan === 1 ? cam.sx(l.x) : rv(l.x, l.plan); if (x < -500 || x > W / cam.z + 500) continue;
      const im = sombreDe(l.nom, l.plan === 1 ? 0.15 : 0.4), w = l.h * im.width / im.height;
      ctx.save(); ctx.translate(x, cam.sy(60)); ctx.rotate(Math.sin(N.temps * 0.6 + l.ph) * 0.02); if (l.miroir) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -10, w, l.h); ctx.restore();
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
  // 20 déc. : la salle de la fontaine, un ancien sanctuaire des fées : dallage en perspective, mosaïque, arche et anges de pierre
  function dessinerSanctuaire() {
    const [a0, a1] = FON.profondeur; if (!N.vis(a0 - 800, a1 + 800)) return;
    const xc = cam.sx(FON.x), yF = cam.sy(SOL + 60), yB = cam.sy(SOL - 250);
    for (const [n, dx, hh, mi] of [['arche pierre', 0, 1250, false], ['statue ange 02', -820, 760, false], ['statue ange 01', 820, 760, true]]) {
      const im = N.IMG[n]; if (!im) continue; const c = sombreDe(n, 0.35, 'rgba(30,70,80,1)'), ww = hh * im.width / im.height;
      ctx.save(); ctx.translate(xc + dx, yB + 10); if (mi) ctx.scale(-1, 1); ctx.drawImage(c, -ww / 2, -hh, ww, hh); ctx.restore(); }
    ctx.save(); ctx.beginPath(); ctx.moveTo(cam.sx(a0 - 200), yF); ctx.lineTo(cam.sx(a1 + 200), yF); ctx.lineTo(cam.sx(a1 - 300), yB); ctx.lineTo(cam.sx(a0 + 300), yB); ctx.closePath();
    ctx.fillStyle = Z.motif('tex calcaire', 0.25, 0.35); ctx.fill(); ctx.clip();
    ctx.strokeStyle = 'rgba(20,30,30,0.45)'; ctx.lineWidth = 3;   // joints des dalles, fuyant vers la fontaine
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(xc + i * 170, yF); ctx.lineTo(xc + i * 95, yB); ctx.stroke(); }
    for (let k = 1; k < 6; k++) { const u = Math.pow(k / 6, 1.6), y = yB + (yF - yB) * u; ctx.beginPath(); ctx.moveTo(cam.sx(a0 - 400), y); ctx.lineTo(cam.sx(a1 + 400), y); ctx.stroke(); }
    for (let r = 6; r >= 1; r--) {   // mosaïque en anneaux autour du bassin
      ctx.beginPath(); ctx.ellipse(xc, yB + 40, 120 * r + 80, 26 * r + 20, 0, 0, 6.28); ctx.fillStyle = r % 2 ? 'rgba(120,170,175,0.22)' : 'rgba(230,220,190,0.16)'; ctx.fill(); ctx.stroke(); }
    const g = ctx.createRadialGradient(xc, yB, 0, xc, yB, 1400); g.addColorStop(0, 'rgba(150,220,230,0.25)'); g.addColorStop(1, 'rgba(0,10,12,0.55)'); ctx.fillStyle = g; ctx.fillRect(cam.sx(a0 - 400), yB, cam.sx(a1 + 400) - cam.sx(a0 - 400), yF - yB);
    ctx.restore();
    // 22 déc. : le devant du dallage est une marche de pierre usée (avant, le sol s'arrêtait sur un trait)
    { const xa = cam.sx(a0 - 200), xb = cam.sx(a1 + 200); ctx.fillStyle = Z.motif('tex calcaire', 0.62, 0.35); ctx.fillRect(xa, yF - 2, xb - xa, 40);
      let g2 = ctx.createLinearGradient(0, yF - 8, 0, yF + 60); g2.addColorStop(0, 'rgba(190,215,210,0.35)'); g2.addColorStop(0.14, 'rgba(190,215,210,0.05)'); g2.addColorStop(0.3, 'rgba(0,0,0,0.25)'); g2.addColorStop(0.62, 'rgba(0,0,0,0.8)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(xa, yF - 8, xb - xa, 68);
      ctx.strokeStyle = 'rgba(6,10,10,0.6)'; ctx.lineWidth = 3; for (let x = a0 - 200, k = 0; x < a1 + 200; x += 190 + 60 * Math.abs(Math.sin(k * 2.1)), k++) { ctx.beginPath(); ctx.moveTo(cam.sx(x), yF); ctx.lineTo(cam.sx(x) + 3 * Math.sin(k), yF + 38); ctx.stroke(); }
      for (const [xe, c] of [[a0 - 210, 1], [a1 + 210, -1]]) { N.poser('roche cave 11', xe, SOL + 104, 210, { sombre: 0.45, miroir: c > 0 }); N.poser('roche herbe 02', xe + c * 130, SOL + 84, 90, { sombre: 0.45, miroir: c < 0 }); } }
  }
  function dessinerFontaine() {
    if (!N.vis(FON.profondeur[0] - 600, FON.profondeur[1] + 600)) return;
    dessinerSanctuaire();
    const x = cam.sx(FON.x), yb = cam.sy(SOL - 220), hh = 760, im = N.IMG.fontaine, w = hh * im.width / im.height;
    // deux ruisseaux qui descendent vers la fontaine, de chaque côté de la salle
    for (const [xa, c] of [[FON.profondeur[0] + 150, 1], [FON.profondeur[1] - 150, -1]]) {
      const ax = cam.sx(xa), ay = cam.sy(SOL + 40), bx = x - c * w * 0.38, by = yb - 40;
      ctx.save(); ctx.beginPath(); ctx.moveTo(ax - 50, ay); ctx.quadraticCurveTo((ax + bx) / 2, ay - 40, bx - c * 10, by - 10); ctx.lineTo(bx + c * 30, by + 10); ctx.quadraticCurveTo((ax + bx) / 2 + c * 40, ay, ax + 70, ay + 20); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#284c56'; ctx.fillRect(Math.min(ax, bx) - 100, by - 60, Math.abs(bx - ax) + 200, ay - by + 120);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.fillStyle = Z.motif('eau relief', 'rgba(120,160,170,0.2)', 0.3); const m = ctx.fillStyle; m.setTransform(new DOMMatrix([1, 0, 0, 1, (N.temps * 90 * c) % 300, 0])); ctx.fillRect(Math.min(ax, bx) - 100, by - 60, Math.abs(bx - ax) + 200, ay - by + 120);
      ctx.restore();
    }
    // la fontaine, au fond de la salle, avec la lumière sous l'eau
    N.ombre(x, yb, w * 1.1, 0.8);
    ctx.drawImage(im, x - w / 2, yb - hh, w, hh);
    const p = 0.42 + 0.08 * Math.sin(N.temps * 1.3) + 0.4 * fontaine.lueur * 0.6 * (fontaine.etat === 'scene' ? 1 : 0.4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gy = yb - hh * 0.25, g = ctx.createRadialGradient(x, gy, 0, x, gy, w * 0.55); g.addColorStop(0, `rgba(150,220,255,${0.35 * p})`); g.addColorStop(1, 'rgba(150,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - w * 0.6, gy - w * 0.55, w * 1.2, w * 1.1);
    // l'eau qui coule des becs, et le jet quand la fée sort
    ctx.strokeStyle = 'rgba(220,240,255,0.55)'; ctx.lineWidth = 6; for (const c of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + c * w * 0.11, yb - hh * 0.56); ctx.quadraticCurveTo(x + c * w * 0.2, yb - hh * 0.52, x + c * w * 0.22, yb - hh * 0.3); ctx.stroke(); }
    if (fontaine.jet > 0) { for (let i = 0; i < 3; i++) part.emettre('poussiere', FON.x + (Math.random() - 0.5) * 90, SOL - 220 - hh * 0.3, 1, { vitesse: 700 * fontaine.jet, angle: -Math.PI / 2, dispersion: 0.5, vie: 1, taille: 6, couleur: 'rgba(210,240,255,0.9)', gravite: 1300 }); }
    ctx.restore();
    LUM.ajouter(x * cam.z, (yb - hh * 0.3) * cam.z, 1300 * cam.z * p, 0.62, 'rgba(110,180,235,0.12)');
    // lucioles
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const l of lucioles) {
      const lx = cam.sx(l.x + Math.sin(l.ph) * 120), ly = cam.sy(l.y + Math.sin(l.ph * 1.7) * 50), a = 0.5 + 0.5 * Math.sin(l.ph * 3.1);
      const g2 = ctx.createRadialGradient(lx, ly, 0, lx, ly, 26 * l.k); g2.addColorStop(0, `rgba(230,255,150,${0.9 * a})`); g2.addColorStop(1, 'rgba(200,255,120,0)'); ctx.fillStyle = g2; ctx.fillRect(lx - 26, ly - 26, 52, 52);
      if (a > 0.6) LUM.ajouter(lx * cam.z, ly * cam.z, 220 * cam.z, 0.35 * a, 'rgba(200,255,120,0.2)');
    }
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
    plafondDessin();
    if (cam.x < GAL.x1 && cam.x + W / cam.z > GAL.x0) { dessinerEtoiles(); dessinerCristaux('loin'); dessinerLac(); }
    dessinerVegetation();
    if (N.vis(MINE.x0, MINE.x1)) dessinerMine();
    // le sol (caverne, mine, humide) et le puits
    N.monde(); Z.dessinerSousSol();
    solBande('sol caverne', 0, MINE.x0 + 30); solBande('sol mine', MINE.x0, MINE.x1); solBande('sol caverne', MINE.x1 - 30, VEG.x0 + 30); solBande('sol humide', VEG.x0, D.x1 + 400);
    for (const xj of [MINE.x0, MINE.x1, VEG.x0]) { if (!N.vis(xj - 500, xj + 500)) continue; ctx.save(); ctx.translate(cam.sx(xj), cam.sy(SOL + 110)); ctx.scale(1, 0.38); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 460); g.addColorStop(0, 'rgba(8,6,6,0.85)'); g.addColorStop(0.5, 'rgba(8,6,6,0.6)'); g.addColorStop(1, 'rgba(8,6,6,0)'); ctx.fillStyle = g; ctx.fillRect(-460, -460, 920, 920); ctx.restore(); N.poser(['roche cave 03', 'roche cave 05', 'roche cave 08'][Math.floor(xj) % 3], xj, SOL + 30, 230, { sombre: 0.5 }); }   // 20 déc. : jonctions de sol cachées
    Z.dessinerTrous(); Z.dessinerBordsTrous();
    dessinerRails(); Z.dessinerSolHumide(); dessinerRuisseau();
    dessinerFontaine();
    Z.dessinerArriere(); Z.dessinerLanternes();
    for (const p of Z.plates) { if (p.bloc) Z.dessinerBloc(p); else if (p.style) Z.dessinerPlate(p); }
    Z.dessinerCoffres();
    if (cam.x < GAL.x1 && cam.x + W / cam.z > GAL.x0) dessinerCristaux('devant');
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
