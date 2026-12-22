/* =====================================================================
   NIVEAU 3.3 · ZONE 4 · LA TRAVERSÉE EN BARQUE (environ cinq minutes)
   Roromanus assise face au passeur, Nomène qui volette entre eux ; la
   barque flotte et tangue, la rame plonge, le sillage s'ouvre derrière ;
   l'autre rive défile : forêt, villages en ruine, puis la forêt brûlée
   (cendres, braises, fumée) pendant le récit de Drakulah ; la brume, la
   rive d'arrivée, le ponton. Le passeur repart sans un mot.
   Pas de déplacement ici : on lit, on choisit ; Maj accélère la traversée
   quand personne ne parle.
   ===================================================================== */
'use strict';
window.ZONES_33 = window.ZONES_33 || {};
window.ZONES_33.reglagesForet.barque = Object.assign({}, window.ZONES_33.reglagesForet.marecages, {
  graine: 3341,
  ambiance: { brume: '#cbb894', ombre: '#1c1610', soleil: '#f4dcae', ciel: ['#e6d3aa', '#b79c74', '#5e4e3c'], canopee: 0.32, vignette: 0.55, teinteHeroine: 'rgba(40,26,14,0.2)' },   // 20 déc. : automne
  rayons: { angle: 0.36, fond: { parallaxe: 0.55, tous: 1100, chance: 0.6, largeur: [160, 320], force: [0.16, 0.26] }, devant: { parallaxe: 1.0, tous: 1600, chance: 0.4, largeur: [140, 240], force: [0.06, 0.1] }, poussieres: 40 },
});
window.ZONES_33.barque = function (N) {
  const { cam, ctx, cl, part, son } = N, D = N.C.zones.barque, W = N.W, H = N.H;
  const F = Foret.creer({ contenu: N.decorForet('barque'), ctx, cam, racine: '../../', depuis: N.F1, images: { 'sol marais': N.IMG['sol marais'] } });
  const YE = 806, LONG = D.longueur;
  const Z = { nom: 'barque', x0: -3000, x1: 1e6, plates: [], ennemis: [], trous: [], bloque: true, pasDeCombat: true, sansEquipement: true, actions: {} };
  const bq = { x: 0, v: D.vitesse, k: 1050 / N.IMG.barque.width, ph: 0, rame: 0, coup: 0, sillage: 0, arret: false, repart: false, vr: D.vitesse, phase: 0, du: 1.6, a: 0, va: 0, by: 0, vby: 0 };
  const peser = (a, y) => { bq.va += a; bq.vby += y; };   // la barque réagit au poids de ceux qui bougent
  const pm = N.MOD.Passeur.creer({ vue: 'profil', regard: -1 }); pm.tourner('profil', -1); pm.jouer('passeur rame', { cadence: 1.6 }, 0);
  const passeur = { m: pm, ech: 250 / pm.m.hauteur, cadreTete: null, main: null, parle: false };
  N.orateurs.P = () => { const c = passeur.cadreTete; return c ? [(c.x0 + c.x1) / 2 + 20, c.y0 - 6] : null; };
  const parties = D.parties.map(p => Object.assign({ fait: false }, p));
  let enCours = null, fini = false, arrivee = null, calme = 0;
  const hh = N.IMG.barque.height * bq.k, wB = N.IMG.barque.width * bq.k, rebord = () => YE - hh * 0.72 + 30;
  Z.solA = () => rebord() + 64;
  Z.charger = async () => { await F.charger(); F.cuire(); };
  Z.entrer = () => {
    N.musique('refuge', 0.3); N.ambiance('riviere', 0.45);
    const h = N.h; h.etat = 'cine'; N.tourner(1); N.clip('assise', { houle: 0.6 }, 0); h.m.expression('neutre');
    const f = N.fee || N.creerFee(0, 300); f.etat = 'cine'; f.cible = null; f.alpha = 1; f.prof = 0;
    N.plusTard(4, () => { if (!N.etat.astuceBarque) { N.etat.astuceBarque = true; N.msg.dire('Maj : accélérer la traversée', 3.5); } });
  };
  Z.essai = () => {};
  Z.interface = (g) => { if (calme > 0.6 && parties.some(q => !q.fait && (q.dialogue || q.pensee) && q.x > bq.x + 400)) UI.passer(g, W - 250, H - 52, 0.8 * Math.min(1, (calme - 0.6) * 2), '#ead8b6'); };
  Z.camera = () => (bq.debarque ? { cx: bq.x0 + 330, z: 1.04, bas: H - 20, duree: 0.9, dureeZ: 1.4 } : { cx: bq.x + 40, z: 1, bas: H });   // 22 déc. (2) : quand il repart, la caméra reste avec elles (avant, elle suivait la barque)

  // ------------------------------------------------------------ la traversée
  Z.maj = (dt, gel) => {
    if (gel) return;
    const h = N.h, parle = !!N.dialogue;
    // 22 déc. : M hors dialogue : un fondu, et la barque est déjà au moment suivant de l'histoire (la traversée dure près de 4 minutes)
    calme = parle || enCours || N.pense.active || arrivee ? 0 : calme + dt;
    if (calme > 0.4 && N.E.appuye('passer')) { const p = parties.find(q => !q.fait && (q.dialogue || q.pensee)); if (p && p.x > bq.x + 400) N.fondre(() => {
      const d = p.x - 90 - bq.x; for (const q of parties) if (!q.fait && q !== p && q.x < p.x) { q.fait = true; if (q.musique) N.musique(q.musique, 0.3); }
      bq.x += d; h.x += d; if (N.fee) N.fee.x += d; cam.placer(cam.x + d, cam.y); calme = 0; }); }
    // la barque avance (plus vite avec Maj quand personne ne parle), ralentit pour accoster
    let v = D.vitesse * (!parle && (N.E.tenu('courir') || N.E.tenu('haut')) && !arrivee ? 3.2 : 1);
    // 22 déc. (2) : l'accostage est réglé d'avance. Le ponton l'attend juste hors de l'image, la barque glisse jusqu'à lui et s'arrête exactement contre (avant, selon le temps de lecture, elle le dépassait)
    if (arrivee && !bq.repart) { const A = arrivee, u = Math.min(1, (A.t + dt) / A.T), xx = A.x0 + A.v0 * A.T * (u * u * u - 2 * u * u + u) + A.d * (3 * u * u - 2 * u * u * u); v = (xx - bq.x) / Math.max(dt, 1e-4); bq.vr = v; }
    if (bq.repart) v = -D.vitesse * 1.3;
    bq.vr += (v - bq.vr) * Math.min(1, dt * (bq.repart ? 0.9 : 3)); if (Math.abs(bq.vr) < 0.6 && !v) bq.vr = 0; v = bq.vr;   // il démarre et s'arrête en douceur
    bq.x += v * dt; bq.ph += dt;
    bq.va += (-bq.a * 55 - bq.va * 2.8) * dt; bq.a += bq.va * dt; bq.vby += (-bq.by * 70 - bq.vby * 4) * dt; bq.by += bq.vby * dt;
    // les rames : un coup toutes les 1,6 s environ, la pale plonge et fait des ronds
    // 22 déc. (2) : le coup de rame a sa propre horloge, qui avance ou RECULE sans jamais sauter (en marche arrière, il pousse au lieu de tirer).
    // Avant, on retournait la marionnette pour repartir : le calcul du bras se faisait alors à l'envers et le bras s'affolait.
    const ramer = !arrivee || Math.abs(v) > 14 || bq.repart, u0 = (((bq.phase / 6.2832) % 1) + 1) % 1;
    const duV = ramer ? (v < 0 ? -1 : 1) * 1.6 * Math.max(0.6, Math.abs(v) / D.vitesse) : (u0 > 0.58 && u0 < 0.74 ? 0 : 1.1);
    bq.du += (duV - bq.du) * Math.min(1, dt * (ramer ? 1.8 : 5)); bq.phase += bq.du * dt; bq.ramer = ramer; pm.parametres({ parle: passeur.parle ? 1 : 0, salue: bq.salue || 0 });
    if (pm.clip.nom !== 'passeur rame') pm.jouer('passeur rame', { cadence: 1.6 }, 0.4);   // 20 déc. : il continue de ramer en parlant (la tête bouge)
    pm.maj(dt);
    bq.rame += dt; if (ramer && bq.rame > 1.6 / Math.max(0.6, Math.abs(v) / D.vitesse)) { bq.rame = 0; N.EAU.rond(bq.x + 330, YE + 4, 0.9); N.bruit('vague', 0.18, 1.2); }
    bq.sillage += dt; if (bq.sillage > 0.45 && Math.abs(v) > 20) { bq.sillage = 0; N.EAU.rond(bq.x - Math.sign(v) * wB * 0.48, YE + 6, 1.2); }
    Z.triste = (Z.triste || 0) + (((enCours === 'barque3') ? 1 : 0) - (Z.triste || 0)) * Math.min(1, dt * 0.6);
    if (Math.random() < dt * 3) part.emettre('poussiere', cam.x + Math.random() * W, cam.y + 80 + Math.random() * 200, 1, { vitesse: 60, angle: Math.PI * 0.6, dispersion: 0.8, vie: 6, taille: 7, couleur: ['#c2702a', '#d8a040', '#9c4a1e'][Math.floor(Math.random() * 3)], gravite: 40 });
    // Roromanus, assise face au passeur ; Nomène volette au-dessus
    const b = Math.sin(bq.ph * 1.4) * 5;
    if (!bq.debarque) { h.x = bq.x - 210; h.y = Z.solA() + b; h.vx = 0; h.vy = 0; h.auSol = true; h.etat = 'cine'; if (h.clip !== 'assise') N.clip('assise', { houle: 0.6 }, 0.2); }
    const f = N.fee; if (f && f.etat !== 'parti' && !bq.debarque) { f.x = bq.x - 420 + Math.sin(bq.ph * 0.7) * 40; f.y = rebord() - 300 + Math.sin(bq.ph * 1.9) * 16;   /* 20 déc. : à l'avant, loin de la bulle du passeur */ if (f.m.regard !== (N.dialogue && N.dialogue.ligne && N.dialogue.ligne.qui === 'P' ? 1 : -1)) f.m.tourner('profil', N.dialogue && N.dialogue.ligne && N.dialogue.ligne.qui === 'P' ? 1 : -1); }
    // les étapes : dialogues, pensées, musiques, à leur place sur la rivière
    if (!parle && !enCours && !N.pense.active) for (const p of parties) {
      if (p.fait || bq.x < p.x) continue; p.fait = true;
      if (p.musique) N.musique(p.musique, 0.3);
      if (p.pensee) N.pense.dire(N.PE[p.pensee], { expression: 'tristesse' });
      if (p.dialogue) { enCours = p.dialogue; N.dialoguer(p.dialogue, () => { enCours = null; passeur.parle = false; N.h.etat = 'cine'; }); }
      break;
    }
    passeur.parle = !!(N.dialogue && N.dialogue.ligne && N.dialogue.ligne.qui === 'P');
    if (arrivee) arrivee.t += dt;
    N.boucle('riviere', 0.4);
    // la forêt brûlée : braises et cendres qui montent de l'autre rive
    const br = D.brulee; if (bq.x > br[0] - 800 && bq.x < br[1] + 600 && Math.random() < dt * 9) part.emettre('etincelle', bq.x + (Math.random() - 0.2) * 2200, 760, 1, { vitesse: 60, angle: -Math.PI / 2, dispersion: 0.8, vie: 2.4, couleur: Math.random() < 0.5 ? '#ff8a3c' : '#ffcf7a', gravite: -30 });
    majDebarque(dt);
  };
  Z.actions = {
    accoste(fini2) { arrivee = { t: 0, T: 5.6, d: 720, x0: bq.x, v0: Math.max(60, bq.vr) }; bq.quai = bq.x + 720 + wB * 0.43 - 30; N.musique('refuge', 0.24); N.plusTard(5.9, () => { peser(0.12, 0); N.bruit('atterrit bois', 0.4, 0.8); fini2(); }); },
    debarque(fini2) {   // 22 déc. (2) : elle se lève, passe derrière lui, enjambe le bord et marche sur le ponton (plus de saut) ; lui la salue de la capuche et repart
      N.bandes(true); bq.x0 = bq.x; bq.debarque = { t: 0, e: 0, fini2 }; N.clip('repos', {}, 0.45); N.h.m.expression('sourire'); N.bruit('pas bois 1', 0.3); peser(-0.1, 40);
    },
  };
  const bordD = () => bq.x0 + wB * 0.43, QUAI = YE - 54;
  const marcheY = (x) => { const u = cl((x - (bordD() - 80)) / 170, 0, 1), k = u * u * (3 - 2 * u); return YE - 38 + bq.by + (QUAI - (YE - 38) - bq.by) * k - 38 * Math.sin(u * Math.PI); };
  function majDebarque(dt) {
    const s = bq.debarque, h = N.h; if (!s) return; s.t += dt; const etape = (e) => { s.e = e; s.t = 0; };
    if (s.e === 0) { h.x = bq.x - 210; h.vx = 0; if (s.t > 0.7) { etape(1); N.marcherVers(bq.x0 + wB * 0.43 + 270, () => { etape(2); }); } }
    else if (s.e === 1) { if (!s.sorti && h.x > bordD()) { s.sorti = true; peser(0.34, -80); N.bruit('atterrit bois', 0.4); N.bruit('vague', 0.4); N.EAU.rond(bordD(), YE + 4, 1.2); } }
    else if (s.e === 2) { if (s.t > 0.3 && !s.tourne) { s.tourne = true; N.tourner(-1); N.clip('repos', {}, 0.2); } bq.salue = Math.sin(cl((s.t - 0.7) / 1.3, 0, 1) * Math.PI); if (s.t > 0.8 && !s.voix) { s.voix = true; N.bruit('peddler question', 0.18, 0.75); } if (s.t > 1.9) { bq.repart = true; bq.salue = 0; etape(3); N.musique('refuge', 0.14, 3); } }
    else if (s.e === 3 && s.t > 4.6 && !s.ok) { s.ok = true; fini = true; N.allerZone('cerfs', N.C.zones.cerfs.depart, { vitesse: 0.7 }); s.fini2(); }
    h.y = marcheY(h.x); h.vy = 0; h.auSol = true;
    const f = N.fee; if (f && f.etat !== 'parti') { const k = 1 - Math.exp(-dt * 1.8), tx = s.e < 1 ? bq.x - 420 : h.x + (s.e >= 2 ? 170 : -170), ty = h.y - 330 + Math.sin(bq.ph * 1.9) * 14; f.x += (tx - f.x) * k; f.y += (ty - f.y) * k; if (s.e >= 2 && f.m.regard !== -1) f.m.tourner('profil', -1); if (s.e === 1 && f.m.regard !== 1) f.m.tourner('profil', 1); }
  }
  Z.solA = (x) => (bq.debarque ? marcheY(x) : YE - 38);

  // ------------------------------------------------------------ dessin
  const rvx = (x, p) => W / 2 + (x - W / 2 - cam.x) * p;   // x écran d'un objet de l'autre rive (x = distance où il passe au milieu)
  const SOMB = new Map();
  function teinte(nom, s, c) { const cle = nom + s + c; if (SOMB.has(cle)) return SOMB.get(cle); const im = N.IMG[nom] || F.IMG[nom]; const t = document.createElement('canvas'); t.width = im.width / 2; t.height = im.height / 2; const g = t.getContext('2d'); g.drawImage(im, 0, 0, t.width, t.height); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = s; g.fillStyle = c; g.fillRect(0, 0, t.width, t.height); SOMB.set(cle, t); return t; }
  function autreRive(g, k) {
    // la bande de la berge d'en face, et ce qui y passe
    const S = N.IMG['sol rive'], L = S.width * 0.5, off = ((cam.x * 0.62) % L + L) % L;
    for (let x = -off; x < W; x += L) g.drawImage(S, x, 700, L, S.height * 0.42);
    const br = D.brulee;
    for (const r of D.rive) {
      const x = rvx(r.x, 0.62); if (x < -500 || x > W + 500) continue;
      const brule = r.brule || (r.x > br[0] && r.x < br[1]), im = teinte(r.nom, brule ? 0.72 : (r.sombre || 0.18), brule ? '#24160e' : '#b3bba4'), hh2 = r.h * 0.52, w = hh2 * im.width / im.height;
      g.save(); g.translate(x, 752); if (r.miroir) g.scale(-1, 1); g.drawImage(im, -w / 2, -hh2, w, hh2); g.restore();
    }
    void k;
  }
  function brulee() {   // la forêt de l'autre rive est grise de cendres, enfumée
    const br = D.brulee, a = cl(Math.min(bq.x - (br[0] - 1500), (br[1] + 1500) - bq.x) / 1500, 0, 1); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 200, 0, 800); g.addColorStop(0, 'rgba(70,64,60,0.15)'); g.addColorStop(0.6, 'rgba(50,40,34,0.55)'); g.addColorStop(1, 'rgba(30,22,18,0.75)'); ctx.fillStyle = g; ctx.fillRect(0, 200, W, 610);
    for (let i = 0; i < 5; i++) { const x = ((i * 520 - cam.x * 0.3 + N.temps * 10) % (W + 900)) - 400; ctx.globalAlpha = a * 0.35; ctx.fillStyle = 'rgba(80,76,74,1)'; ctx.beginPath(); ctx.ellipse(x, 560 - 60 * Math.sin(i * 2.3 + N.temps * 0.1), 420, 120, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function dessinerBarque(g, k) {
    const im = N.IMG.barque, b = Math.sin(bq.ph * 1.4) * 5 + bq.by * 0.6, x = cam.sx(bq.x), y = YE + b, rot = Math.sin(bq.ph * 1.1) * 0.014 + bq.a * 0.1;
    // le passeur, assis à l'arrière, face à elle ; sa rame qui plonge dans l'eau
    const px = x + 230, py = rebord() + 70 + b;
    if (g === ctx) { const o = F.acteur((gg, base) => pm.dessiner(gg, px, py, passeur.ech, { base }), px, py, { soleil: 0.3 }); passeur.o = o; passeur.cadreTete = N.cadre(pm, o, ['capuche']); const cb = N.cadre(pm, o, ['bras']); passeur.main = cb ? [cb.x0 + (cb.x1 - cb.x0) * 0.15, cb.y1 - 12] : null; }
    else pm.dessiner(g, px, py, passeur.ech, { base: [k, 0, 0, k, 0, 0] });
    g.save(); if (g === ctx) { g.beginPath(); g.rect(x - wB, y - hh * 2.5, wB * 2, hh * 2.5 + 6); g.clip(); }
    g.translate(x, y); g.rotate(rot); g.drawImage(im, -wB / 2, -hh * 0.72, wB, hh); g.restore();
    // 20 déc. (soir) : la rame, du côté du spectateur. Elle passe sur le plat-bord (tolet fixe), sa pale sort de la coque et plonge
    // dans l'eau : attaque (la pale entre devant), propulsion (elle balaie l'eau vers l'arrière), dégagé, puis retour pale levée
    // (la rame pivote vers nous : vue de côté, elle paraît plus courte en hauteur). La main du passeur suit la poignée.
    if (g === ctx && passeur.o) {
      const o2 = passeur.o, k2 = o2.k || 1, ecr = (q) => q ? [q[0] / k2 + o2.ox, q[1] / k2 + o2.oy] : null;
      const S = ecr(pm.pointEcran('bras', [0, 0])), Hr = ecr(pm.pointEcran('bras', [-522, 448]));
      if (S && Hr) {
        const d = 1, TAU = Math.PI * 2, s2 = (v2) => v2 * v2 * (3 - 2 * v2), PD = 0.45;
        const u = ((bq.phase % TAU) + TAU) % TAU / TAU;
        const psiD = u < PD ? 58 + 70 * s2(u / PD) : 128 - 70 * s2((u - PD) / (1 - PD));
        const w = cl(Math.min((u + 0.05) / 0.09, (PD + 0.04 - u) / 0.09, 1), 0, 1), wl = u > 0.95 ? cl((u - 0.95) / 0.09, 0, 1) : 0, c = 0.4 + 0.6 * s2(Math.max(w, wl));
        const psi = (d > 0 ? psiD : 180 - psiD) * Math.PI / 180, dx = Math.cos(psi), dy = Math.sin(psi) * c;
        const T = [S[0] - 62 * d, y - hh * 0.72 + hh * 0.285 + 2], Lb = 270, Lh = 74;   // le tolet, sur le plat-bord, devant ses mains
        const Hd = [T[0] - dx * Lh, T[1] - dy * Lh], B = [T[0] + dx * Lb, T[1] + dy * Lb];
        // le bras vise la poignée ; le buste se penche en avant à l'attaque, en arrière au dégagé
        const lean = u < PD ? -7 + 14 * s2(u / PD) : 7 - 14 * s2((u - PD) / (1 - PD));
        // calibrage : l'angle actuel de la main moins la rotation appliquée donne l'angle de repos du bras
        const thA = Math.atan2(Hr[1] - S[1], Hr[0] - S[0]) * 180 / Math.PI, th0 = thA - (passeur.rotBras || 0);
        const th = Math.atan2(Hd[1] - S[1], Hd[0] - S[0]) * 180 / Math.PI;
        let rb = th - th0; rb = ((rb + 540) % 360) - 180; passeur.rotBras = rb;
        pm.parametres({ bras: rb - lean, corps: lean });
        const Ha = Hr;
        const r = N.IMG.rame, L = Math.hypot(B[0] - Ha[0], B[1] - Ha[1]) * 1.06, ww = r.width * L / r.height * 1.45, ang = Math.atan2(B[0] - Ha[0], B[1] - Ha[1]), yl = y + 2;
        const rame = (alpha) => { g.save(); g.globalAlpha = alpha; g.translate(Ha[0], Ha[1]); g.rotate(-ang); g.drawImage(r, -ww / 2, -L * 0.04, ww, L); g.restore(); };
        g.save(); g.beginPath(); g.rect(0, -1e4, W / cam.z + 400, yl + 1e4); g.clip(); rame(1); g.restore();   // hors de l'eau
        g.save(); g.beginPath(); g.rect(0, yl, W / cam.z + 400, 1e4); g.clip(); rame(0.42); g.fillStyle = 'rgba(40,70,70,0.25)'; g.globalCompositeOperation = 'source-atop'; g.restore();   // sous l'eau : vue à travers l'eau
        if (B[1] > yl) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(230,245,250,0.3)'; g.lineWidth = 2; const xi = Ha[0] + (B[0] - Ha[0]) * (yl - Ha[1]) / (B[1] - Ha[1]); g.beginPath(); g.ellipse(xi, yl, 26, 5, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
        passeur.main = Ha; Z.rameDbg = { u: +u.toFixed(2), c: +c.toFixed(2), Ha: Ha.map(Math.round), T: T.map(Math.round), B: B.map(Math.round), S: S.map(Math.round), YE };
        // la pale entre dans l'eau : un rond et des gouttes ; elle en sort : des gouttes qui tombent
        const dedans = B[1] > YE + 6;
        if (dedans && !bq.plonge) { bq.plonge = true; const xw = cam.x + B[0] - cam.ox * 0; N.EAU.rond(bq.x + (B[0] - x), YE + 4, 0.9); part.emettre('poussiere', bq.x + (B[0] - x), YE - 4, 8, { vitesse: 260, angle: -Math.PI / 2, dispersion: 1.2, vie: 0.5, taille: 4, couleur: 'rgba(220,235,240,0.85)', gravite: 1200 }); void xw; }
        if (!dedans && bq.plonge) { bq.plonge = false; part.emettre('poussiere', bq.x + (B[0] - x), YE - 10, 6, { vitesse: 120, angle: -Math.PI / 2, dispersion: 0.8, vie: 0.6, taille: 3.5, couleur: 'rgba(220,235,240,0.8)', gravite: 1400 }); }
      }
    }
  }
  function reflet(g, k) {   // ce que l'eau reflète : la barque et ses passagers, la berge d'en face
    g.save(); g.drawImage(ctx.canvas, 0, 120, W, 625, 0, 120, W, 625); g.restore();   // 22 déc. : la vraie forêt d'en face se reflète (avant, le reflet s'arrêtait net sous la berge)
    g.save(); autreRive(g, k); g.restore();
    const im = N.IMG.barque, x = bq.x - cam.x, y = YE; g.save(); g.translate(x, y); g.drawImage(im, -wB / 2, -hh * 0.72, wB, hh); g.restore();
    N.h.m.dessiner(g, N.h.x - cam.x, N.h.y, N.h.ech, { base: [k, 0, 0, k, 0, 0] });
  }
  function pontons() {
    // le ponton de départ (derrière, à gauche) et celui d'arrivée, avec la rive
    const im = N.IMG.ponton, w = 1150, hp = w * im.height / im.width;
    for (const [x, miroir] of [[-900, false], [bq.quai === undefined ? 1e7 : bq.quai, true]]) {
      const sx = cam.sx(x); if (sx < -1400 || sx > W + 1400) continue;
      if (miroir) { const S = N.IMG['sol rive']; ctx.drawImage(S, sx + 300, YE - 150, 2600, S.height); }
      ctx.save(); ctx.translate(sx, YE - 40 - hp * 0.58); if (miroir) { ctx.translate(w, 0); ctx.scale(-1, 1); } ctx.drawImage(im, 0, 0, w, hp); ctx.restore();
    }
  }
  Z.dessiner = function () {
    F.vue = W; F.fondT = null; F.temps = N.temps;
    F.fond();
    N.ecran(); { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(230,120,40,0.55)'; ctx.fillRect(0, 0, W, 760); ctx.restore(); }   // 20 déc. : l'automne sur l'autre rive
    N.monde(); autreRive(ctx, 1); brulee();
    { const t2 = Z.triste || 0; if (t2 > 0.01) { N.ecran(); ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(60,60,60,${0.6 * t2})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(14,18,28,${0.32 * t2})`; ctx.fillRect(0, 0, W, H); ctx.restore(); N.monde(); } }   // le récit de Drakulah : tout s'assombrit
    // brume au ras de l'eau
    for (let i = 0; i < 5; i++) { const x = ((i * 700 - cam.x * 0.5 + N.temps * 12) % (W + 1400)) - 500; ctx.save(); ctx.globalAlpha = 0.32; ctx.translate(x, 780); ctx.scale(1, 0.17); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 640); g.addColorStop(0, 'rgba(220,226,210,0.9)'); g.addColorStop(1, 'rgba(220,226,210,0)'); ctx.fillStyle = g; ctx.fillRect(-640, -640, 1280, 1280); ctx.restore(); }   // 22 déc. : nappe ovale (le haut faisait une ligne droite)
    pontons();
    N.EAU.surface(-20, W / cam.z + 20, YE, H - YE + 40, N.temps, { couleur: ['#5e7468', '#16231f'], ciel: '#d0d6c2', courant: -40 - (bq.repart ? -50 : 60), vagues: 3.5, transparence: 0.1, eclats: 1, reflet, refletAlpha: 0.5, ecrase: 0.85, fond: 0.45, lisere: 'rgba(235,240,225,0.5)' });
    const surQuai = bq.debarque && N.h.x > bordD() + 40; if (!surQuai) N.dessinerHeroine();   // dans la barque, la coque cache ses jambes ; sur le ponton, elle est devant
    dessinerBarque(ctx, 1); if (surQuai) N.dessinerHeroine();
    N.dessinerFee();
    part.dessiner(ctx, cam); N.EAU.ronds(cam);
    N.foretT(); F.rayonsDevant(); F.poussieres();
    N.ecran(); F.voile();
  };
  Z.etatTest = () => ({ x: Math.round(bq.x), enCours, arrivee: !!arrivee, fini });
  Z.bq = bq;
  Z.passeur = passeur; Z.bq = bq;
  return Z;
};
