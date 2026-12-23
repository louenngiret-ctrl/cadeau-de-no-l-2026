/* =====================================================================
   NIVEAU 3.3 · ZONE 3 · LES MARÉCAGES
   Sortie de la caverne dans le blanc du jour ; une forêt morte et humide,
   brume épaisse, boue qui ralentit, flaques, mares à franchir sur des
   pierres ou un rondin ; un vieux ponton de bois au bord de la rivière,
   et le passeur, assis dans sa barque. Le dialogue du ponton, puis on
   embarque (zone 4).
   ===================================================================== */
'use strict';
window.ZONES_33 = window.ZONES_33 || {};
window.ZONES_33.marecages = function (N) {
  const { cam, ctx, cl, SOL, part, son } = N, D = N.C.zones.marecages, W = N.W;
  const F = Foret.creer({ contenu: N.decorForet('marecages'), ctx, cam, racine: '../../', images: { 'sol marais': N.IMG['sol marais'] }, depuis: N.F1 });
  const Z = window.ZONES_33.foretBase(N, 'marecages', F, { brume: '#a3ab92', cielEau: '#cfd5bd', couleurFlaque: '#1c2620', teinte: 'rgba(16,30,22,0.3)', poussiere: '#5a5440' });
  const ob = (t) => D.objets.filter(o => o.t === t);
  const RIV = ob('riviere')[0], PON = ob('ponton')[0], PAS = ob('passeur')[0];
  // la rivière : de l'eau jusqu'au bout (on y tombe : on reprend sur la berge)
  Z.trous.push({ x0: RIV.x0, x1: RIV.x1 + 4000, fond: 'riviere', eau: true });
  F.trous = Z.trous.map(t => [t.x0, t.x1]);
  const nivBase = Z.niveauEau; Z.niveauEau = (t) => (t.fond === 'riviere' ? SOL + 46 : nivBase(t));
  // le ponton : une plateforme qui avance sur l'eau
  const ponton = { x0: PON.x - 60, x1: PON.x + 1020, y: SOL - 22, matiere: 'bois', ponton: true };
  Z.plates.push(ponton);
  // la barque, au bout du ponton, et le passeur assis dedans
  const BQ = { x: PAS.x + 520, k: 1050 / N.IMG.barque.width };
  const pm = N.MOD.Passeur.creer({ vue: 'profil', regard: -1 }); pm.tourner('profil', -1); pm.jouer('passeur repos', { tete: 22 }, 0);
  // 20 déc. : il dort assis au bout du ponton ; réveillé, il monte dans sa barque (vue de côté)
  const passeur = { m: pm, ech: 250 / pm.m.hauteur, x: ponton.x1 - 110, tete: 22, leve: 0, cadreTete: null, surPonton: true, monte: null };
  // 22 déc. (2) : les vues debout de la planche de Louenn. Assis, il se lève ; debout, il marche de côté jusqu'à sa barque ; il y monte et se rassoit.
  const pd = N.MOD['Passeur debout'].creer({ vue: 'face', regard: 1 }); pd.jouer('debout repos', { leve: 0 }, 0);
  Object.assign(passeur, { debout: false, md: pd, echD: 335 / pd.m.hauteur, t: 0, y: 0, dansBarque: false });
  const balance = { a: 0, v: 0, y: 0, vy: 0 };   // la barque réagit au poids de ceux qui montent (ressort amorti)
  const peser = (a, y) => { balance.v += a; balance.vy += y; };
  N.orateurs.P = () => { const c = passeur.cadreTete; return c ? [((c.x0 + c.x1) / 2) * cam.z, (c.y0 - 6) * cam.z] : null; };
  const LIBRES = []; for (const t of Z.trous) LIBRES.push([t.x0 - 300, t.x1 + 300]); LIBRES.push([0, 1400]); LIBRES.push([PON.x - 400, 40000]);
  for (const p of Z.plates) if (p.style || p.bloc) LIBRES.push([p.x0 - 160, p.x1 + 160]);
  F.libre = (cx, d) => !LIBRES.some(([a, b]) => cx + d * 0.4 > a && cx - d * 0.4 < b);
  F.reliefs = D.reliefs || [];
  Z.charger = async () => { await F.charger(); F.cuire(); N.F1.liberer(); };
  Z.entrer = (x) => {
    N.musique('sauvage', 0.26); N.ambiance('nuit', 0.4);
    if (N.etat.nomene) { const f = N.fee || N.creerFee(x - 160, SOL - 330); f.etat = 'suit'; f.x = x - 160; f.y = SOL - 330; f.alpha = 1; f.prof = 0; }
    N.h.m.expression('neutre');
  };
  Z.essai = () => { if (!N.fee) { const f = N.creerFee(N.h.x - 160, SOL - 330); f.etat = 'suit'; } };
  let scene = 'avant';
  Z.maj = (dt, gel) => {
    if (gel) return;
    Z.majBase(dt); const h = N.h;
    N.boucle('riviere', Math.max(0, 0.32 - Math.abs(h.x - RIV.x0) / 7000));
    // le passeur : il somnole, la tête basse ; il la relève quand elle approche
    passeur.leve += ((scene !== 'avant' || h.x > PON.x + 200 ? 1 : 0) - passeur.leve) * Math.min(1, dt * 2);
    if (pm.clip.nom === 'passeur repos') pm.parametres({ tete: 22 * (1 - passeur.leve) });
    pm.maj(dt);
    // des bulles qui remontent des mares
    if (Math.random() < dt * 0.8) for (const t of Z.trous) if (t.fond === 'mare' && Math.abs(t.x0 - h.x) < 2500) N.EAU.rond(t.x0 + Math.random() * (t.x1 - t.x0), Z.niveauEau(t), 0.3);
  };
  // ------------------------------------------------------------ le ponton et l'embarquement
  const procheBarque = () => scene === 'avant' && N.h.x > ponton.x1 - 420 && N.h.sur === ponton;
  Z.invite = () => (procheBarque() ? { x: passeur.x, y: SOL - 470, cle: 'passeur' } : null);
  Z.agir = () => { if (procheBarque()) { scene = 'dialogue'; N.marcherVers(passeur.x - 300, () => { N.tourner(1); N.dialoguer('ponton', () => {}); }); } };
  Z.actions = {
    passeurLeve(fini) { passeur.leve = 1; pm.jouer('passeur parle', { tete: 0 }, 0.3); N.bruit('peddler question', 0.3, 0.9); N.plusTard(0.9, fini); },
    embarque(fini) {
      // pose à pose : il se penche (anticipation), se lève d'un coup, se tourne de côté, marche, enjambe le bord, gagne l'arrière, se retourne, s'assoit.
      // Elle le suit quand il est monté : elle marche, elle aussi, enjambe le bord et s'assoit face à lui. Personne ne saute.
      scene = 'embarque'; N.bandes(true); passeur.seq = { t: 0, e: 0 }; pm.jouer('passeur repos', { tete: 0 }, 0.2); passeur.fini = fini; N.h.m.expression('neutre');
    },
  };
  const bordB = BQ.x - 1050 * 0.43, plancher = SOL + 8;   // là où l'on enjambe, et le fond de la barque (comme dans la traversée)
  /** hauteur des pieds quand on passe du ponton au fond de la barque : on enjambe le bord */
  const marcheY = (x) => { const u = cl((x - (bordB - 70)) / 170, 0, 1), k = u * u * (3 - 2 * u); return ponton.y + (plancher + balance.y - ponton.y) * k - 34 * Math.sin(u * Math.PI); };
  function majEmbarque(dt) {
    balance.v += (-balance.a * 60 - balance.v * 3.2) * dt; balance.a += balance.v * dt; balance.vy += (-balance.y * 70 - balance.vy * 4) * dt; balance.y += balance.vy * dt;
    const s = passeur.seq; if (!s) return; s.t += dt; const h = N.h, P = passeur, etape = (e) => { s.e = e; s.t = 0; };
    if (P.debout) P.md.maj(dt); else pm.parametres({ penche: P.penche || 0 });
    if (s.e === 0) {   // il se penche en avant, prend appui
      const u = cl(s.t / 0.42, 0, 1), k = u * u * (3 - 2 * u); P.penche = -11 * k; P.tasse = 10 * k;
      if (s.t > 0.46) { etape(1); P.debout = true; P.penche = 0; P.tasse = 0; P.md.tourner('face'); P.md.jouer('debout repos', { leve: 0 }, 0); N.bruit('pas bois 1', 0.4, 0.7); N.bruit('peddler question', 0.16, 0.7); }
    } else if (s.e === 1) {   // il se redresse (la coupe est cachée par le mouvement), dépasse un peu, se pose
      P.md.parametres({ leve: cl(s.t / 0.55, 0, 1) });
      if (s.t > 0.95) { etape(2); P.md.tourner('profil', 1); P.md.jouer('debout repos', { leve: 1 }, 0.15); N.bruit('pas bois 2', 0.3, 0.8); }
    } else if (s.e === 2) { if (s.t > 0.5) { etape(3); P.md.jouer('debout marche', { vitesse: 200 / P.echD }, 0.15); s.p = 0; } }
    else if (s.e === 3) {   // il marche jusqu'à sa place
      const but = BQ.x + 190, rest = but - P.x, v = 205 * Math.min(1, s.t / 0.35) * Math.min(1, Math.max(0.35, rest / 90)); P.x += v * dt; P.md.parametres({ vitesse: v / P.echD });
      s.p += v * dt; if (s.p > 88) { s.p = 0; N.bruit('pas bois ' + (1 + Math.floor(Math.random() * 3)), 0.3, 0.8); if (P.dansBarque) peser(0.03, 10); }
      if (!P.dansBarque && P.x > bordB + 10) { P.dansBarque = true; P.surPonton = false; peser(-0.42, 95); N.bruit('vague', 0.5); N.bruit('atterrit bois', 0.4, 0.8); N.EAU.rond(bordB, SOL + 50, 1.3); N.EAU.rond(BQ.x + 420, SOL + 50, 1); }
      if (P.x > BQ.x - 130 && !s.elle) { s.elle = true; h.auto = null; N.marcherVers(BQ.x - 170, () => { s.assise = true; N.tourner(1); N.clip('assise', { houle: 0.6 }, 0.38); peser(0.12, 40); N.bruit('atterrit bois', 0.3); h.m.expression('sourire'); }); }
      if (P.x >= but - 2) { etape(4); P.md.jouer('debout repos', { leve: 1 }, 0.25); }
    } else if (s.e === 4) {   // il se retourne vers elle, puis se laisse tomber assis
      if (s.t > 0.35 && !s.f) { s.f = true; P.md.tourner('face'); }
      if (s.t > 0.85) P.md.parametres({ leve: 1 - cl((s.t - 0.85) / 0.3, 0, 1) });
      if (s.t > 1.16) { etape(5); P.debout = false; P.tasse = 22; pm.jouer('passeur repos', { tete: 0 }, 0); peser(0.2, 70); N.bruit('atterrit bois', 0.5, 0.8); N.bruit('vague', 0.35); }
    } else if (s.e === 5) {
      P.tasse = 22 * Math.exp(-s.t * 7) * Math.cos(s.t * 13); if (s.assise) s.fin = (s.fin || 0) + dt;
      if (s.fin > 1.1 && !s.ok) { s.ok = true; N.musique(null, 0, 2.4); N.allerZone('barque', 0, { vitesse: 0.9 }); if (P.fini) P.fini(); }
    }
    // elle monte à son tour : ses pieds suivent le ponton, le bord, puis le fond de la barque
    if (s.elle) { h.y = marcheY(h.x); h.auSol = true; h.vy = 0; if (!s.dedans && h.x > bordB + 10) { s.dedans = true; peser(-0.3, 70); N.bruit('vague', 0.4); N.EAU.rond(bordB, SOL + 50, 1); } if (N.fee) { N.fee.etat = 'cine'; N.fee.cible = { x: h.x - 190, y: h.y - 330, vitesse: 2 }; } }
  }
  const majBase = Z.maj; Z.maj = (dt, gel) => { majBase(dt, gel); if (!gel) majEmbarque(dt); };
  Z.solA = (x) => (scene === 'embarque' && passeur.seq && passeur.seq.elle && x > ponton.x1 - 260 ? marcheY(x) : (Z.trouEn(x) ? Infinity : F.solA(x)));
  Z.camera = () => {
    const v = Z.zoomVise();
    if (scene === 'embarque') { const s = passeur.seq || { e: 0 }; return s.e < 3 ? { z: 1.02, bas: 1120, cx: passeur.x - 120, duree: 0.7, dureeZ: 1 } : { z: 0.94, bas: 1140, cx: Math.min(BQ.x - 60, passeur.x + 40), duree: 0.8, dureeZ: 1.2 }; }
    if (scene !== 'avant' || N.h.x > ponton.x0 + 200) return { z: 0.82, bas: 1180, cx: (N.h.x + passeur.x) / 2 };
    return { z: v.z, bas: v.bas };
  };
  // ------------------------------------------------------------ dessin
  const yEau = SOL + 46; let NAPPE = null;
  // dans la barque (ou en train d'y monter), on est dessiné AVANT la coque : elle cache les jambes et le bas de la robe
  const elleDedans = () => !!(passeur.seq && passeur.seq.elle && N.h.x > bordB - 60);
  function barqueEtPasseur(g, k) {   // aussi pour le reflet (g = petite toile, k = échelle)
    const im = N.IMG.barque, w = im.width * BQ.k, hh = im.height * BQ.k, b = Math.sin(N.temps * 1.4) * 5 + balance.y * 0.6, vrai = g === ctx, X = (v) => (vrai ? cam.sx(v) : v - cam.x), Y = (v) => (vrai ? cam.sy(v) : v - cam.y), x = X(BQ.x), y = Y(yEau) + b;
    const P = passeur, px = X(P.x), assisY = P.surPonton ? Y(ponton.y) + 38 : y - hh * 0.28;
    const lui = (m, ech, py, tete) => { if (vrai) { const o = Z.acteur((gg, base) => m.dessiner(gg, px, py, ech, { base }), px, py, P); P.cadreTete = N.cadre(m, o, [tete]); } else m.dessiner(g, px, py, ech, { base: [k, 0, 0, k, 0, 0] }); };
    const devantCoque = P.debout && !P.dansBarque && P.x < bordB - 20;   // sur le ponton, il est devant la barque
    const dessinLui = () => { if (P.debout) lui(P.md, P.echD, Y(marcheY(P.x)) + 8 + (P.dansBarque ? 10 : 0), 'capuche'); else {  lui(pm, P.ech, assisY + (P.tasse || 0), 'capuche'); } };
    if (vrai && elleDedans()) { N.dessinerHeroine(); }
    if (!devantCoque) dessinLui();
    g.save(); if (vrai) { g.beginPath(); g.rect(x - w, y - hh * 2, w * 2, hh * 2 + 8); g.clip(); }   // la coque s'enfonce dans l'eau
    g.translate(x, y); g.rotate(Math.sin(N.temps * 1.1) * 0.012 + balance.a * 0.1); g.drawImage(im, -w / 2, -hh * 0.72, w, hh);
    const r = N.IMG.rame; g.save(); g.translate(w * 0.12, -hh * 0.48); g.rotate(1.42); g.drawImage(r, -r.width * 0.33, -r.height * 0.5, r.width * 0.66, r.height * 0.66); g.restore();
    g.restore();
    if (devantCoque) dessinLui();
  }
  function dessinerPonton() {
    const im = N.IMG['ponton cote'] || N.IMG.ponton, w = ponton.x1 - ponton.x0 + 160, hh = w * im.height / im.width, x0 = cam.sx(ponton.x0 - 60), y = cam.sy(ponton.y) - hh * 0.3;   // 20 déc. : le nouveau ponton, vu de côté
    ctx.drawImage(im, x0, y, w, hh);
  }
  Z.dessiner = function () {
    const z = cam.z; F.vue = N.W / z;
    F.fondT = z < 0.99 ? (() => { const k = 1 - (1 - z) * 0.45, ys = z * (SOL - cam.y); return [k, ys - 880 * k]; })() : null;
    F.fond();
    N.foretT(); Z.dessinerFond();
    N.monde(); Z.dessinerTrous();
    // l'autre rive, très loin dans la brume
    if (N.vis(RIV.x0, RIV.x1 + 4000)) {   // 22 déc. (2) : nappe de brume sans bord net, à gauche comme à droite
      if (!NAPPE) { NAPPE = Z.toile(128, 64); const g = NAPPE.getContext('2d'), im = g.createImageData(128, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) { const u = cl(x / 40, 0, 1), v = y / 63, k = (y * 128 + x) * 4; im.data[k] = 163; im.data[k + 1] = 171; im.data[k + 2] = 146; im.data[k + 3] = 242 * u * u * (3 - 2 * u) * v * v; } g.putImageData(im, 0, 0); }
      const a = cam.sx(RIV.x0) - 260, y0 = cam.sy(SOL - 260), hb = yEau - SOL + 260; ctx.drawImage(NAPPE, 0, 0, 128, 64, a, y0, 1600, hb); const b = a + 1600; if (b < W / cam.z + 60) ctx.drawImage(NAPPE, 100, 0, 20, 64, b - 1, y0, W / cam.z + 80 - b, hb);
    }
    N.foretT(); F.sol(); F.decorArriere(); N.monde();
    for (const b of Z.betes) if (b.dessinerFond) b.dessinerFond();
    Z.dessinerArriere(); Z.dessinerLanternes();
    N.foretT(); F.levre(); F.taches(); N.monde();
    Z.dessinerEauTrous((g, k) => { barqueEtPasseur(g, k); });
    Z.dessinerSolHumide();
    for (const p of Z.plates) { if (p.bloc) Z.dessinerBloc(p); else if (p.style) Z.dessinerPlate(p); }
    if (N.vis(PON.x - 200, PAS.x + 1200)) { dessinerPonton(); barqueEtPasseur(ctx, 1); }
    for (const b of Z.betes) b.dessiner();
    { const h = N.h, dd = elleDedans(); if (dd) h.cache = true; N.acteurs(); if (dd) h.cache = false; }
    Z.dessinerDevant();
    N.foretT(); if (cam.z > 0.95) F.decorAvant(); F.rayonsDevant(); F.poussieres();
    // la brume épaisse qui traîne au ras de l'eau et du sol
    N.monde(); for (let i = 0; i < 6; i++) { const x = ((i * 640 - cam.x * 0.15 + N.temps * 14) % (W / z + 1200)) - 300; Z.brumeTache(x + 0, cam.sy(SOL - 60 - 40 * Math.sin(i * 1.7)), 1300, 260, 0.38); }
    N.ecran(); F.avantPlan(); F.voile();
  };
  Z.etatTest = () => ({ scene, reprise: N.etat.reprise.x });
  return Z;
};
