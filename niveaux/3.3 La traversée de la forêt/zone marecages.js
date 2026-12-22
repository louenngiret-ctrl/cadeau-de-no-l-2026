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
    embarque(fini) {   // il descend d'abord dans sa barque ; puis elle saute, s'assoit face à lui ; la fée se pose au-dessus
      passeur.monte = { t: 0, x0: passeur.x, x1: BQ.x + 190 }; pm.jouer('passeur repos', { tete: 0 }, 0.2);
      N.plusTard(1.4, () => N.marcherVers(ponton.x1 - 90, () => Z.actions.embarque2(fini)));   // 22 déc. : elle parle au passeur de face, puis avance au bout du ponton pour sauter (avant, elle se tenait dans son dos)
    },
    embarque2(fini) {
      const h = N.h; scene = 'embarque'; N.clip('saut', { etat: 'elan' }, 0.05); h.saute = { t: 0, x0: h.x, y0: h.y, x1: BQ.x - 160, y1: SOL - 20 };
      N.bruit('atterrit bois', 0.5); N.musique(null, 0, 3);
      N.plusTard(0.8, () => { N.bruit('vague', 0.5); N.clip('assise', { houle: 0.6 }, 0.2); h.m.expression('neutre'); });
      N.plusTard(3.2, () => { N.allerZone('barque', 0, { vitesse: 0.9 }); fini && fini(); });
    },
  };
  const majSaut = (dt) => {
    const h = N.h, s = h.saute; if (!s) return; s.t += dt; const u = Math.min(1, s.t / 0.7);
    h.x = s.x0 + (s.x1 - s.x0) * u; h.y = s.y0 + (s.y1 - s.y0) * u - Math.sin(u * Math.PI) * 180; h.auSol = true; h.vy = 0;
    if (u >= 1) { h.saute = null; }
    if (N.fee) N.fee.cible = { x: BQ.x - 20, y: SOL - 360, vitesse: 2 }, N.fee.etat = 'cine';
  };
  const majMonte = (dt) => { const m = passeur.monte; if (!m) return; m.t += dt; const u = Math.min(1, m.t / 1.1); passeur.x = m.x0 + (m.x1 - m.x0) * u; passeur.hop = Math.sin(u * Math.PI) * 90; if (u >= 1) { passeur.monte = null; passeur.surPonton = false; passeur.hop = 0; N.bruit('atterrit bois', 0.5); N.bruit('vague', 0.4); } };
  const majBase = Z.maj; Z.maj = (dt, gel) => { majBase(dt, gel); if (!gel) { majSaut(dt); majMonte(dt); } };
  Z.solA = (x) => (N.h && (N.h.saute || scene === 'embarque') ? (N.h.saute ? Infinity : SOL - 20) : (Z.trouEn(x) ? Infinity : F.solA(x)));
  Z.camera = () => {
    const v = Z.zoomVise();
    if (scene !== 'avant' || N.h.x > ponton.x0 + 200) return { z: 0.82, bas: 1180, cx: (N.h.x + passeur.x) / 2 };
    return { z: v.z, bas: v.bas };
  };
  // ------------------------------------------------------------ dessin
  const yEau = SOL + 46;
  function barqueEtPasseur(g, k) {   // aussi pour le reflet (g = petite toile, k = échelle)
    const im = N.IMG.barque, w = im.width * BQ.k, hh = im.height * BQ.k, b = Math.sin(N.temps * 1.4) * 5, x = (g === ctx ? cam.sx(BQ.x) : BQ.x - cam.x), y = (g === ctx ? cam.sy(yEau) : yEau - cam.y) + b;
    // le passeur, assis à l'arrière, la rame posée en travers
    const yP = passeur.surPonton ? (g === ctx ? cam.sy(ponton.y) : ponton.y - cam.y) + 38 : y - hh * 0.28;
    const px = (g === ctx ? cam.sx(passeur.x) : passeur.x - cam.x), py = (passeur.monte ? yP + ((y - hh * 0.28) - yP) * Math.min(1, passeur.monte.t / 1.1) : yP) - (passeur.hop || 0);
    if (g === ctx) {
      const o = Z.acteur((gg, base) => pm.dessiner(gg, px, py, passeur.ech, { base }), px, py, passeur);
      passeur.cadreTete = N.cadre(pm, o, ['capuche']);
    } else pm.dessiner(g, px, py, passeur.ech, { base: [k, 0, 0, k, 0, 0] });
    g.save(); if (g === ctx) { g.beginPath(); g.rect(x - w, y - hh * 2, w * 2, hh * 2 + 8); g.clip(); }   // la coque s'enfonce dans l'eau
    g.translate(x, y); g.rotate(Math.sin(N.temps * 1.1) * 0.012); g.drawImage(im, -w / 2, -hh * 0.72, w, hh);
    const r = N.IMG.rame; g.save(); g.translate(w * 0.12, -hh * 0.48); g.rotate(1.42); g.drawImage(r, -r.width * 0.33, -r.height * 0.5, r.width * 0.66, r.height * 0.66); g.restore();
    g.restore();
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
    if (N.vis(RIV.x0, RIV.x1 + 4000)) { const a = cam.sx(RIV.x0), g = ctx.createLinearGradient(0, cam.sy(SOL - 260), 0, cam.sy(yEau)); g.addColorStop(0, 'rgba(163,171,146,0)'); g.addColorStop(1, 'rgba(163,171,146,0.95)'); ctx.fillStyle = g; ctx.fillRect(a, cam.sy(SOL - 260), W / z + 200, yEau - SOL + 260); }
    N.foretT(); F.sol(); F.decorArriere(); N.monde();
    for (const b of Z.betes) if (b.dessinerFond) b.dessinerFond();
    Z.dessinerArriere(); Z.dessinerLanternes();
    N.foretT(); F.levre(); F.taches(); N.monde();
    Z.dessinerEauTrous((g, k) => { barqueEtPasseur(g, k); });
    Z.dessinerSolHumide();
    for (const p of Z.plates) { if (p.bloc) Z.dessinerBloc(p); else if (p.style) Z.dessinerPlate(p); }
    if (N.vis(PON.x - 200, PAS.x + 1200)) { dessinerPonton(); barqueEtPasseur(ctx, 1); }
    for (const b of Z.betes) b.dessiner();
    N.acteurs();
    Z.dessinerDevant();
    N.foretT(); if (cam.z > 0.95) F.decorAvant(); F.rayonsDevant(); F.poussieres();
    // la brume épaisse qui traîne au ras de l'eau et du sol
    N.monde(); for (let i = 0; i < 6; i++) { const x = ((i * 640 - cam.x * 0.15 + N.temps * 14) % (W / z + 1200)) - 300; Z.brumeTache(x + 0, cam.sy(SOL - 60 - 40 * Math.sin(i * 1.7)), 1300, 260, 0.38); }
    N.ecran(); F.avantPlan(); F.voile();
  };
  Z.etatTest = () => ({ scene, reprise: N.etat.reprise.x });
  return Z;
};
