/* =====================================================================
   NIVEAU 2.2 · LE COULOIR · code du niveau (version de test « jouabilité »)
   Lit CONTENU (contenu.js), le kit d'assets « Sous-sols de Chad City »,
   les marionnettes (Cacasouille, chauve-souris, rat, zombie) et la boîte à
   outils commune (commun/jeu2d.js, commun/clips.js).
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, R = C.reglages, MO = C.monde;
  const { W, H, cl, lerp, mat } = J2D;
  const RACINE = '../../';
  const KIT = RACINE + 'assets/' + C.kit + '/';
  const ctx = J2D.ecran(document.getElementById('jeu'));
  const E = J2D.entrees, cam = J2D.camera(), lum = J2D.lumieres(), part = J2D.particules(), son = J2D.sons(), pense = J2D.pensees();
  E.auPremierGeste(() => son.init());

  // ------------------------------------------------------------ état
  let IMG = {}, MOD = {}, PAT = {};
  let h = null, ennemis = [], cailloux = [], artefact = null, solides = [], decor = [];
  let region = MO.depart.region, reprise = MO.reprises[0].x;
  let fondu = { a: 1, cible: 0, vitesse: 1.6, apres: null };
  let cine = null, banniere = null, fin = null, aide = 14, temps = 0;
  const etat = { zombieFini: false, bouclier: false, sortieOuverte: 0, cercueilOuvert: false, cercueilSecoue: 0, coffre: { ouvert: false, t: 0 }, portesOuvertes: new Set(['retour']), vaincus: 0, artefacts: 0 };
  const T = (k) => C.textes[k] || k;
  const minuteries = [];   // actions différées en temps de jeu (s'arrêtent avec la pause)
  function plusTard(s, f) { minuteries.push({ t: s, f }); }

  // ------------------------------------------------------------ sol et collisions
  function solA(x) {   // hauteur du sol marchable en x (Infinity si aucun)
    for (const [x0, x1, y0, y1] of MO.sols) if (x >= x0 && x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    return Infinity;
  }
  function pente(x) { for (const [x0, x1, y0, y1] of MO.sols) if (x >= x0 && x <= x1) return (y1 - y0) / (x1 - x0); return 0; }
  function regionDe(x) { return x >= MO.regions.alcove.x0 ? 'alcove' : 'principal'; }
  function appui(x, demiL, yAvant) {   // le plus haut appui sous les pieds
    let s = solA(x);
    for (const b of solides) if (!b.dessinSeul && x + demiL > b.x0 && x - demiL < b.x1 && yAvant <= b.y0 + 8) s = Math.min(s, b.y0);
    return s;
  }
  function recouvre(a, b) { return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0; }

  // ------------------------------------------------------------ chargement
  async function charger() {
    const noms = new Set();
    for (const d of C.decor) if (d.img !== 'banniere') noms.add(d.img);
    for (const s of C.solides) noms.add(s.img);
    ['cercueil ferme', 'cercueil ouvert', 'porte fermee', 'porte ouverte', 'coffre', 'coffre couvercle', 'coffre base', 'socle',
      'lance pierre', 'lance pierre bois', 'caillou', 'bouclier', 'sol pave', 'sol dalle', 'mur pierre', 'mur brique', 'mur parement', 'sol beton', 'sol gravier'].forEach(n => noms.add(n));
    const liste = {}; for (const n of noms) liste[n] = n + '.webp';
    IMG = await J2D.images(liste, KIT);
    for (const n of ['mur pierre', 'mur brique', 'mur parement', 'sol beton', 'sol gravier', 'sol pave', 'sol dalle']) PAT[n] = ctx.createPattern(IMG[n], n.startsWith('sol p') || n.startsWith('sol d') ? 'repeat-x' : 'repeat');
    for (const n of ['Cacasouille', 'Chauve-souris', 'Rat', 'Zombie']) MOD[n] = await Marionnette.charger(MARIONNETTES[n]);
  }

  // ------------------------------------------------------------ construction du monde
  function taille(img, e) { const im = IMG[img]; return [im.width * e, im.height * e]; }
  function construire() {
    const parNom = {};
    for (const s of C.solides) {
      const [w, hh] = taille(s.img, s.e); const sous = s.sur ? parNom[s.sur] : null;
      const bas = sous ? sous.y0 : solA(s.x) + 6;
      const b = { img: s.img, e: s.e, x: s.x, w, h: hh, bas, x0: s.x - w / 2 + w * 0.05, x1: s.x + w / 2 - w * 0.05, y0: bas - hh + hh * 0.04, y1: bas };
      if (s.paliers) {   // objet en escalier (marches, pile de caisses) : un palier = [gauche, droite, hauteur] en fractions
        let y = bas; for (const [g, d, k] of s.paliers) {
          const yt = bas - hh * k + hh * 0.03;
          solides.push({ invisible: true, x0: s.x - w / 2 + w * g, x1: s.x - w / 2 + w * d, y0: yt, y1: y }); y = yt;
        }
        b.dessinSeul = true; solides.push(b);
      } else solides.push(b);
      parNom[s.img] = b;
    }
    decor = C.decor.map(d => Object.assign({ graine: Math.random() * 10 }, d));
    // ennemis
    let i = 0;
    for (const e of C.ennemis) {
      const nom = { 'chauve-souris': 'Chauve-souris', rat: 'Rat', zombie: 'Zombie' }[e.type];
      const m = MOD[nom].creer({ regard: -1 }); m.vie = 0;
      const ech = C.tailles[e.type] / m.m.hauteur;
      const o = Object.assign({ id: i++, type: e.type, m, ech, t: 0, vie: e.vie || 1, flash: 0, alpha: 1, dir: -1, graine: Math.random() * 6 }, e);
      if (e.type === 'chauve-souris') { o.etat = 'dort'; o.y = MO.plafond + 78; o.hx = e.x; o.cd = 1 + Math.random(); o.cote = i % 2 ? 1 : -1; m.jouer('cs dort', {}, 0); }
      if (e.type === 'rat') { o.etat = 'attend'; o.y = solA(e.x); o.vitesse = 0; m.tourner('profil', -1); m.jouer('rat court', { amplitude: 0, cadence: 0 }, 0); }
      if (e.type === 'zombie') { o.etat = 'dormant'; o.y = MO.sol; m.tourner('face'); m.jouer('z face', {}, 0); o.alpha = 0; }
      ennemis.push(o);
    }
    // héroïne
    const m = MOD.Cacasouille.creer({ vue: 'profil', regard: MO.depart.regard });
    h = { m, ech: R.taille / m.m.hauteur, x: MO.depart.x, y: MO.sol, vx: 0, vy: 0, auSol: true, regard: MO.depart.regard, vie: R.vie, inv: 0,
      etat: 'libre', t: 0, coyote: 0, tampon: 0, repos: 0, clip: '', frappe: null, tir: null, lancePierre: false, cote: 'D', dernierCoup: -9, pas: 0 };
    clip('repos');
    cam.placer(h.x - W / 2 + h.regard * 240, MO.regions.principal.y0);
  }
  function clip(nom, p, fondu) { if (h.clip !== nom || p) { h.m.jouer(nom, p, fondu); h.clip = nom; } }

  // ------------------------------------------------------------ héroïne
  const G = 2 * R.saut.hauteur / (R.saut.montee * R.saut.montee), V0 = G * R.saut.montee;
  const LH = 40, HH = R.taille * 0.9;   // demi-largeur et hauteur de la boîte de collision
  function boiteH() { return { x0: h.x - LH, x1: h.x + LH, y0: h.y - HH, y1: h.y }; }
  function blesser(src, degats) {
    if (h.inv > 0 || h.dieu || h.etat === 'ko' || fondu.apres) return;
    h.vie -= degats || 1; h.inv = R.invincible; son.jouer('touchee'); cam.secouer(0.45); J2D.boucle && (B.gel = 0.07);
    const d = Math.sign(h.x - src) || -h.regard; h.vx = d * 430; h.vy = -480; h.auSol = false;
    part.emettre('poussiere', h.x, h.y - 150, 10, { vitesse: 220, couleur: '#ddd', vie: 0.4, gravite: 0 });
    if (h.vie <= 0) { h.etat = 'ko'; h.t = 0; clip('chute', {}, 0.05); h.m.expression('tristesse'); pense.dire(T('perdu'), { urgent: true }); }
    else { h.etat = 'touche'; h.t = 0; clip('touche', {}, 0.04); h.m.expression('surprise'); }
  }
  function majHeroine(dt) {
    const m = h.m; h.t += dt; if (h.inv > 0) h.inv -= dt;
    const bloque = !!fondu.apres || !!cine || !!fin || h.etat === 'cine';
    let g = bloque ? 0 : (E.tenu('droite') ? 1 : 0) - (E.tenu('gauche') ? 1 : 0);
    const court = E.tenu('courir');
    // --- actions
    if (h.etat === 'ko') { g = 0; if (h.t > 1.4 && !fondu.apres) allerA(reprise, 'principal', () => { h.vie = R.vie; h.etat = 'libre'; h.m.expression('neutre'); clip('repos', {}, 0); reinitZombie(); }); }
    if (h.etat === 'touche' && h.t > 0.32) { h.etat = 'libre'; h.m.expression('neutre'); }
    if (!bloque && h.etat !== 'ko' && h.etat !== 'touche') {
      if (E.appuye('frapper') && (h.etat !== 'frappe' || h.t > R.poing.recharge)) {
        h.cote = (temps - h.dernierCoup < 0.55 && h.cote === 'D') ? 'G' : 'D'; h.dernierCoup = temps;
        h.etat = 'frappe'; h.t = 0; h.frappe = { touches: new Set() }; m.tourner('profil', h.regard); h.repos = 0; clip('frappe', { cote: h.cote }, 0.04); son.jouer('souffle');
        if (h.auSol) h.vx = h.regard * 160;
      }
      if (E.appuye('tirer') && h.lancePierre && h.etat !== 'tir') { m.tourner('profil', h.regard); h.repos = 0; h.etat = 'tir'; h.t = 0; h.tir = { charge: 0, lache: -1 }; clip('tir', { charge: 0, lache: -1 }, 0.06); son.jouer('elastique'); }
    }
    if (h.etat === 'frappe') {
      if (h.t > 0.075 && h.t < 0.17) toucherAuPoing();
      if (h.t > 0.34) h.etat = 'libre';
      if (h.auSol) g = 0;
    }
    if (h.etat === 'tir') {
      const T0 = h.tir;
      if (T0.lache < 0) {
        T0.charge = Math.min(1, h.t / R.caillou.charge); m.parametres({ charge: T0.charge });
        if (!E.tenu('tirer') || bloque) { T0.lache = 0; m.parametres({ lache: 0 }); lancerCaillou(T0.charge); }
        const vise = cibleVisee(); if (vise) { const d = Math.sign(vise.x - h.x) || h.regard; if (d !== h.regard) { h.regard = d; m.tourner('profil', d); } }
        else if (g) { h.regard = g; m.tourner('profil', g); }
        g = 0;
      } else { T0.lache += dt; m.parametres({ lache: T0.lache }); if (T0.lache > 0.22) h.etat = 'libre'; g = 0; }
    }
    // --- déplacement horizontal
    const vmax = court ? R.course : R.marche, acc = h.auSol ? 3400 : 1900;
    if (h.etat === 'ko') g = 0;
    if (g && h.etat !== 'touche') { h.vx += Math.sign(g * vmax - h.vx) * Math.min(Math.abs(g * vmax - h.vx), acc * dt); if (h.etat === 'libre' || !h.auSol) { h.regard = g; } }
    else if (h.etat !== 'touche') { const f = h.auSol ? 3600 : 500; h.vx -= Math.sign(h.vx) * Math.min(Math.abs(h.vx), f * dt); }
    // --- saut
    if (h.auSol) h.coyote = R.coyote; else h.coyote -= dt;
    if (!bloque && E.appuye('saut')) h.tampon = R.tampon; else h.tampon -= dt;
    if (h.tampon > 0 && h.coyote > 0 && (h.etat === 'libre' || h.etat === 'frappe')) {
      h.vy = -V0; h.auSol = false; h.coyote = 0; h.tampon = 0; h.etat = 'libre'; clip('saut', { etat: 'elan' }, 0.03); h.etatSaut = 'elan';
      part.emettre('poussiere', h.x, h.y - 6, 6, { vitesse: 120, angle: -Math.PI / 2, dispersion: 2.4, vie: 0.5, gravite: -40, couleur: '#9c8f7c' });
    }
    if (E.lache('saut') && h.vy < -300) h.vy *= 0.45;
    // --- physique
    const etaitSol = h.auSol, yAvant = h.y, Rg = MO.regions[region];
    h.x += h.vx * dt;
    for (const b of solides) if (!b.dessinSeul && h.y > b.y0 + 6 && h.y - HH < b.y1 && h.x + LH > b.x0 && h.x - LH < b.x1) {
      if (h.x < (b.x0 + b.x1) / 2) h.x = b.x0 - LH; else h.x = b.x1 + LH; h.vx = 0;
    }
    h.x = cl(h.x, Rg.x0 + 50, Rg.x1 - 50);
    h.vy = Math.min(2400, h.vy + G * (h.vy > 0 ? R.saut.chute : 1) * dt);
    h.y += h.vy * dt;
    const s = appui(h.x, LH * 0.6, yAvant);
    h.auSol = false;
    if (h.vy >= 0 && h.y >= s) { h.y = s; h.vy = 0; h.auSol = true; }
    else if (etaitSol && h.vy >= 0 && s - h.y < 50) { h.y = s; h.vy = 0; h.auSol = true; }
    if (h.y - HH < MO.plafond + 10) { h.y = MO.plafond + 10 + HH; if (h.vy < 0) h.vy = 0; }
    if (!etaitSol && h.auSol) { son.jouer('atterrit'); part.emettre('poussiere', h.x, h.y - 4, 8, { vitesse: 160, angle: -Math.PI / 2, dispersion: 3, vie: 0.45, gravite: -30, couleur: '#8f8372' }); }
    // --- animation
    if (h.etat === 'libre') {
      if (h.vx || g) m.tourner('profil', h.regard);
      if (!h.auSol) { const e = h.vy < 0 ? 'monte' : 'descend'; if (h.etatSaut !== e || h.clip !== 'saut') { clip('saut', { etat: e }, 0.1); h.etatSaut = e; } h.repos = 0; }
      else if (!etaitSol) { clip('saut', { etat: 'atterrit' }, 0.02); h.etatSaut = 'atterrit'; h.atterrit = 0.14; }
      else if (h.atterrit > 0) h.atterrit -= dt;
      else if (Math.abs(h.vx) > 25) {
        const n = Math.abs(h.vx) > R.marche + 40 ? 'course' : 'marche'; clip(n); m.parametres({ vitesse: Math.abs(h.vx) / h.ech }); h.repos = 0;
        h.pas += Math.abs(h.vx) * dt; if (h.pas > (n === 'course' ? 170 : 120)) { h.pas = 0; son.jouer('pas'); }
      } else { h.repos += dt; if (h.clip !== 'repos') clip('repos', null, 0.2); if (h.repos > 3 && m.vue === 'profil') m.tourner('face'); }
    }
    m.opacite = h.inv > 0 && h.etat !== 'ko' ? (Math.floor(h.inv * 14) % 2 ? 0.35 : 1) : 1;
    m.maj(dt);
    // --- reprises et déclencheurs
    if (region === 'principal') for (const r of MO.reprises) if (r.si && h.x < r.si && r.x < reprise) reprise = r.x;
    for (const d of C.declencheurs) {
      if ((d.region || 'principal') !== region || d.fait) continue;
      const ok = d.distance ? Math.abs(h.x - d.x) < d.distance : h.x < d.x;
      if (ok) { d.fait = true; pense.dire(T(d.sansArme && !h.lancePierre ? d.sansArme : d.texte)); }
    }
    // --- agir (portes, coffre, passage)
    if (!bloque && E.appuye('agir')) h.agirT = 0.35; else h.agirT = (h.agirT || 0) - dt;
    if (!bloque && h.agirT > 0 && h.auSol) { h.agirT = 0; agir(); }
  }
  function toucherAuPoing() {
    const d = h.regard, P = R.poing;
    const zone = { x0: Math.min(h.x + d * 20, h.x + d * P.portee), x1: Math.max(h.x + d * 20, h.x + d * P.portee), y0: h.y - HH * 0.95, y1: h.y - 15 };
    // contre les chauves-souris, le poing monte plus haut et porte un peu plus loin (coup vers le haut)
    const zoneHaute = { x0: Math.min(h.x + d * 10, h.x + d * (P.portee + 40)), x1: Math.max(h.x + d * 10, h.x + d * (P.portee + 40)), y0: h.y - HH * 1.35, y1: h.y - 15 };
    for (const e of ennemis) {
      if (h.frappe.touches.has(e.id) || !vulnerable(e)) continue;
      if (recouvre(e.type === 'chauve-souris' ? zoneHaute : zone, boiteE(e))) { h.frappe.touches.add(e.id); frapperEnnemi(e, P.degats, d, h.x + d * 110, h.y - HH * 0.6); }
    }
  }
  function cibleVisee() {   // point du monde sous le curseur (null si la souris n'a pas encore bougé)
    const S = E.souris; if (!S || !S.vue) return null;
    return { x: S.x + cam.x - cam.ox, y: S.y + cam.y - cam.oy };
  }
  function departCaillou() {
    const mainD = h.m.pointEcran('main D');
    return { x: mainD ? mainD[0] + cam.x - cam.ox : h.x + h.regard * 70, y: mainD ? mainD[1] + cam.y - cam.oy : h.y - HH * 0.65 };
  }
  function vitesseCaillou(ch, o) {   // vers le curseur si on vise, sinon droit devant comme avant
    const P = R.caillou, v = P.vitesse + P.bonus * ch, c = cibleVisee();
    if (c) {
      const dx = c.x - o.x, dy = c.y - o.y, dist = Math.hypot(dx, dy);
      if (dist > 40) { const t = Math.max(0.12, dist / v); return { vx: dx / t, vy: dy / t - 0.5 * P.gravite * t }; }
    }
    return { vx: h.regard * v, vy: -60 - 120 * ch };
  }
  function lancerCaillou(ch) {
    const o = departCaillou(), V = vitesseCaillou(ch, o);
    cailloux.push({ x: o.x, y: o.y, vx: V.vx, vy: V.vy, t: 0, rot: 0 });
    son.jouer('elastique'); son.jouer('caillou');
  }
  function dessinerVisee() {   // pointillés de la trajectoire pendant la tension
    if (!cibleVisee() || !h.tir || h.tir.lache >= 0) return;
    const o = departCaillou(), V = vitesseCaillou(h.tir.charge, o), g = R.caillou.gravite, c = cibleVisee();
    const tf = Math.hypot(c.x - o.x, c.y - o.y) / Math.hypot(V.vx, V.vy) * 1.15;
    ctx.save(); ctx.fillStyle = '#f3e7c4';
    for (let i = 1; i <= 12; i++) { const t = tf * i / 12, x = o.x + V.vx * t, y = o.y + V.vy * t + 0.5 * g * t * t; ctx.globalAlpha = 0.85 * (1 - i / 16); ctx.beginPath(); ctx.arc(cam.sx(x), cam.sy(y), 6, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 0.95; ctx.strokeStyle = '#f3e7c4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cam.sx(c.x), cam.sy(c.y), 14 + 3 * Math.sin(temps * 8), 0, 7); ctx.stroke();
    ctx.restore();
  }

  // ------------------------------------------------------------ ennemis
  function vulnerable(e) {
    if (e.etat === 'mort' || e.etat === 'fini') return false;
    if (e.type === 'zombie') return ['marche', 'attaque', 'touche', 'tourne'].includes(e.etat);
    return true;
  }
  function boiteE(e) {
    if (e.type === 'chauve-souris') return { x0: e.x - 48, x1: e.x + 48, y0: e.y - 55, y1: e.y + 45 };
    if (e.type === 'rat') { const d = e.dir, k = C.tailles.rat / 105; return { x0: Math.min(e.x - d * 80 * k, e.x + d * 140 * k), x1: Math.max(e.x - d * 80 * k, e.x + d * 140 * k), y0: e.y - 115 * k, y1: e.y }; }
    return { x0: e.x - 70, x1: e.x + 70, y0: e.y - 340, y1: e.y };
  }
  function frapperEnnemi(e, deg, d, px, py) {
    e.vie -= deg; e.flash = 0.09; B.gel = 0.065; cam.secouer(0.22); son.jouer('impact');
    part.emettre('etincelle', px, py, 9, { vitesse: 520, vie: 0.25, couleur: '#ffe2a8', gravite: 0 });
    part.emettre('poussiere', px, py, 5, { vitesse: 140, vie: 0.4, couleur: '#cfc3ad', gravite: -20 });
    if (e.type === 'chauve-souris') { son.jouer('couic'); e.etat = 'mort'; e.t = 0; e.vx = d * 260; e.vy = -260; e.m.jouer('cs chute', {}, 0); }
    if (e.type === 'rat') { son.jouer('rat'); e.etat = 'mort'; e.t = 0; e.vx = d * 220; }
    if (e.type === 'zombie') {
      e.recul = d * 260;
      if (e.vie <= 0) { e.etat = 'mort'; e.t = 0; e.m.jouer('z mort', {}, 0.05); son.jouer('grogne'); cam.secouer(0.35); }
      else { e.etat = 'touche'; e.t = 0; e.m.jouer('z touche', {}, 0.03); }
    }
    if (e.vie <= 0) etat.vaincus++;
  }
  function majEnnemis(dt) {
    const hb = boiteH();
    for (const e of ennemis) {
      e.t += dt; if (e.flash > 0) e.flash -= dt;
      const enVue = Math.abs(e.x - h.x) < 2600 && region === 'principal';
      if (e.type === 'chauve-souris') majChauve(e, dt, hb);
      else if (e.type === 'rat') majRat(e, dt, hb);
      else majZombie(e, dt, hb);
      if (enVue || e.type === 'zombie') e.m.maj(dt);
    }
    ennemis = ennemis.filter(e => e.etat !== 'fini' || e.type === 'zombie');
  }
  function majChauve(e, dt, hb) {
    const m = e.m, RC = R.chauve, haut = MO.plafond + 78;
    const eveillee = o => o.type === 'chauve-souris' && !['dort', 'mort', 'fini'].includes(o.etat);
    const loin = Math.abs(h.x - e.hx) > RC.rentre || region !== 'principal';
    if (e.etat === 'dort') {
      // une seule à la fois : les autres attendent qu'elle soit abattue ou rentrée
      if (region === 'principal' && Math.abs(h.x - e.x) < RC.reveil && h.etat !== 'ko' && !ennemis.some(o => o !== e && eveillee(o))) {
        e.etat = 'reveil'; e.t = 0; m.jouer('cs vol', { battement: 9 }, 0.2); son.jouer('couic'); pense.dire(T('chauves'), { une: 'chauves' });
      }
      return;
    }
    if (e.etat === 'reveil') { e.rot = Math.PI * (1 - Math.min(1, e.t / 0.45)); e.y = lerp(haut, MO.plafond + 210, Math.min(1, e.t / 0.6)); if (e.t > 0.6) { e.etat = 'vol'; e.t = 0; e.rot = 0; e.vx = 0; e.vy = 0; e.cd = RC.premier; } return; }
    if (e.etat === 'mort') {
      e.vy += 1500 * dt; e.x += e.vx * dt; e.y += e.vy * dt; const s = solA(e.x) - 30;
      if (e.y > s) { e.y = s; e.vx *= 0.5; e.vy = 0; e.posee = (e.posee || 0) + dt; e.alpha = Math.max(0, 1 - e.posee / 0.9); if (e.posee > 0.9) e.etat = 'fini'; }
      return;
    }
    if (e.etat === 'rentre') {   // l'héroïne est partie : retour au plafond, elle se rendort
      const dx = e.hx - e.x, dy = haut - e.y, d = Math.hypot(dx, dy);
      m.parametres({ cri: 0, battement: 8 });
      if (d < 12) { e.x = e.hx; e.y = haut; e.etat = 'dort'; e.t = 0; m.jouer('cs dort', {}, 0.2); return; }
      const v = Math.min(d, 320 * dt); e.x += dx / d * v; e.y += dy / d * v; return;
    }
    if (loin && e.etat !== 'pique') { e.etat = 'rentre'; e.t = 0; return; }
    const cible = { x: h.x, y: h.y - HH * 0.72 };
    if (e.etat === 'vol') {
      // tourne autour de l'héroïne, sans quitter sa zone
      const tx = cl(h.x + e.cote * 300 + Math.sin(e.t * 0.8 + e.graine) * 90, e.hx - RC.zone, e.hx + RC.zone), ty = MO.plafond + 210 + Math.sin(e.t * 2.3 + e.graine) * 45;
      e.vx += ((tx - e.x) * 2.6 - e.vx * 1.6) * dt; e.vy += ((ty - e.y) * 3.2 - e.vy * 2) * dt;
      const v = Math.hypot(e.vx, e.vy); if (v > 300) { e.vx *= 300 / v; e.vy *= 300 / v; }
      e.x += e.vx * dt; e.y += e.vy * dt; e.cd -= dt;
      m.parametres({ cri: 0, battement: 7 });
      if (e.cd <= 0 && h.inv <= 0 && h.etat !== 'ko' && Math.abs(h.x - e.x) < 620 && Math.abs(h.x - e.hx) < RC.zone) { e.etat = 'annonce'; e.t = 0; son.jouer('couic'); }
    } else if (e.etat === 'annonce') {   // avertissement : elle s'arrête, crie et frémit avant de piquer
      e.vx *= Math.max(0, 1 - 8 * dt); e.vy *= Math.max(0, 1 - 8 * dt); e.x += e.vx * dt; e.y += e.vy * dt - 40 * dt;
      e.tremble = Math.sin(e.t * 70) * 5;
      m.parametres({ cri: 1, battement: 15 });
      if (e.t >= RC.annonce) { e.tremble = 0; e.etat = 'pique'; e.t = 0; e.p0 = { x: e.x, y: e.y }; e.cib = { ...cible }; }
    } else if (e.etat === 'pique') {
      const u = Math.min(1, e.t / RC.pique), P0 = e.p0, Pc = e.cib, P1 = { x: Pc.x, y: Pc.y + 190 }, P2 = { x: Pc.x + (Pc.x - P0.x) * 0.85, y: P0.y - 10 };
      const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
      e.x = a * P0.x + b * P1.x + c * P2.x; e.y = a * P0.y + b * P1.y + c * P2.y;
      m.parametres({ cri: 1, battement: 11 });
      if (u >= 1) { e.etat = 'vol'; e.t = 0; e.cd = RC.recharge[0] + Math.random() * (RC.recharge[1] - RC.recharge[0]); e.cote = -e.cote; e.vx = 0; e.vy = 0; }
    } else if (e.etat === 'recule') {
      e.y -= 260 * dt; e.x += e.dirR * 200 * dt; if (e.t > 0.55) { e.etat = 'vol'; e.t = 0; e.cd = RC.recharge[0]; }
    }
    // elle ne blesse qu'en piqué
    const corps = { x0: h.x - 28, x1: h.x + 28, y0: h.y - HH * 0.8, y1: h.y - HH * 0.15 };   // on n'est touchée qu'au corps, pas au bout des cheveux
    if (e.etat === 'pique' && recouvre(corps, boiteE(e)) && h.inv <= 0 && h.etat !== 'ko') { blesser(e.x, 1); e.etat = 'recule'; e.t = 0; e.dirR = Math.sign(e.x - h.x) || 1; }
  }
  function majRat(e, dt, hb) {
    const m = e.m;
    if (e.etat === 'mort') { e.x += e.vx * dt; e.vx *= Math.max(0, 1 - 5 * dt); e.y = solA(e.x); e.alpha = Math.max(0, 1 - e.t / 0.9); if (e.t > 0.9) e.etat = 'fini'; return; }
    if (e.etat === 'attend') { if (region === 'principal' && Math.abs(h.x - e.x) < (e.eveil || 800)) { e.retard = (e.retard || 0) - dt; if (e.retard <= 0) { e.etat = 'patrouille'; e.t = 0; e.dir = 1; } } return; }
    const dx = h.x - e.x, proche = Math.abs(dx) < 500 && Math.abs(h.y - e.y) < 220 && h.etat !== 'ko';
    let v = 0;
    if (e.etat === 'patrouille') { v = 130; if (e.x < e.zone[0] + 20) e.dir = 1; if (e.x > e.zone[1] - 20) e.dir = -1; if (proche) { e.etat = 'charge'; e.t = 0; son.jouer('rat'); } }
    if (e.etat === 'charge') { if (Math.abs(dx) > 60) e.dir = Math.sign(dx); v = 360; if (!proche && e.t > 1) { e.etat = 'patrouille'; } if (recouvre(hb, boiteE(e))) { e.etat = 'mord'; e.t = 0; m.jouer('rat mord', {}, 0.04); } }
    if (e.etat === 'mord') { v = 0; if (e.t > 0.1 && e.t < 0.2 && recouvre(hb, boiteE(e))) blesser(e.x, 1); if (e.t > 0.34) { e.etat = 'recule'; e.t = 0; m.jouer('rat court', { cadence: 13 }, 0.05); } }
    if (e.etat === 'recule') { v = -200; if (e.t > 0.7) { e.etat = 'patrouille'; e.t = 0; } }
    e.x = cl(e.x + e.dir * v * dt, e.zone[0], e.zone[1]); e.y = solA(e.x);
    if (e.etat !== 'mord') { m.tourner('profil', v < 0 ? -e.dir : e.dir); if (m.clip.nom !== 'rat court') m.jouer('rat court', {}, 0.05); m.parametres({ cadence: Math.abs(v) / 13 + 2, amplitude: Math.min(1, Math.abs(v) / 200 + 0.2), cri: e.etat === 'charge' ? 1 : 0 }); }
  }
  function reinitZombie() {
    const z = ennemis.find(e => e.type === 'zombie'); if (!z || z.etat === 'mort' || z.etat === 'fini' || z.etat === 'dormant') return;
    z.vie = C.ennemis.find(e => e.type === 'zombie').vie; z.x = C.cercueil.x + 140; z.etat = 'marche'; z.t = 0;
  }
  function majZombie(e, dt, hb) {
    const m = e.m;
    if (e.recul) { const k = e.recul * Math.min(1, dt * 9); e.x += k; e.recul -= k; if (Math.abs(e.recul) < 1) e.recul = 0; }
    e.x = cl(e.x, e.zone[0], e.zone[1]); e.y = solA(e.x);
    if (e.etat === 'dormant') { if (region === 'principal' && h.x < e.x + 540 && h.x > e.x - 1300) { e.etat = 'reveil'; e.t = 0; etat.cercueilSecoue = 0.9; son.jouer('grogne'); cam.secouer(0.25); } return; }
    if (e.etat === 'reveil') {
      if (e.t > 0.9) { e.etat = 'sortie'; e.t = 0; etat.cercueilOuvert = true; son.jouer('grince'); cam.secouer(0.3); pense.dire(T('zombie'), { urgent: true, type: 'cri', duree: 1.6 });
        part.emettre('poussiere', C.cercueil.x, MO.sol - 220, 26, { vitesse: 260, vie: 1.2, taille: 18, couleur: '#6d6458', gravite: -20 }); }
      return;
    }
    if (e.etat === 'sortie') {   // il sort du cercueil, de face, et avance vers nous
      const u = Math.min(1, e.t / 1.3); e.alpha = Math.min(1, e.t / 0.4); e.prof = 1 - u; e.x = C.cercueil.x;
      if (e.t > 1.6) { e.etat = 'tourne'; e.t = 0; e.dir = Math.sign(h.x - e.x) || 1; m.tourner('profil', e.dir); m.jouer('z marche', {}, 0.2); }
      return;
    }
    if (e.etat === 'tourne') { if (e.t > 0.3) { e.etat = 'marche'; e.t = 0; } return; }
    if (e.etat === 'marche') {
      e.dir = Math.sign(h.x - e.x) || e.dir; m.tourner('profil', e.dir);
      const loin = Math.abs(h.x - e.x); if (loin > 120) e.x += e.dir * 95 * dt;
      if (m.clip.nom !== 'z marche') m.jouer('z marche', {}, 0.15);
      if (loin < 175 && Math.abs(h.y - e.y) < 160 && h.etat !== 'ko' && region === 'principal' && e.t > 0.4) { e.etat = 'attaque'; e.t = 0; m.jouer('z attaque', {}, 0.08); son.jouer('grogne'); }
    } else if (e.etat === 'attaque') {
      if (e.t > 0.45 && e.t < 0.6) { const z = { x0: Math.min(e.x + e.dir * 10, e.x + e.dir * 200), x1: Math.max(e.x + e.dir * 10, e.x + e.dir * 200), y0: e.y - 340, y1: e.y - 60 }; if (recouvre(hb, z)) blesser(e.x, 1); }
      if (e.t > 1.1) { e.etat = 'marche'; e.t = 0; }
    } else if (e.etat === 'touche') { if (e.t > 0.36) { e.etat = 'marche'; e.t = 0.2; } }
    else if (e.etat === 'mort') {
      if (e.t > 0.9) { e.alpha = Math.max(0, 1 - (e.t - 0.9) / 0.9); if (Math.random() < 0.6) part.emettre('poussiere', e.x + (Math.random() - 0.5) * 300, e.y - 60 - Math.random() * 80, 2, { vitesse: 80, vie: 1, taille: 16, couleur: '#7a6e5d', gravite: -60 }); }
      if (e.t > 1.8) { e.etat = 'fini'; etat.zombieFini = true; artefact = { x: e.x, y: e.y - 170, sol: e.y, t: 0, pris: false, vy: -500, posY: e.y - 60 }; son.jouer('tresor'); pense.dire(T('zombieKO')); }
    }
    if ((e.etat === 'marche') && recouvre(hb, boiteE(e)) && h.inv <= 0) blesser(e.x, 1);
  }

  // ------------------------------------------------------------ cailloux, artefact, coffre, portes, cible
  function majCailloux(dt) {
    for (const c of cailloux) {
      c.t += dt; c.vy += R.caillou.gravite * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * 14;
      const b = { x0: c.x - 14, x1: c.x + 14, y0: c.y - 12, y1: c.y + 12 };
      for (const e of ennemis) if (vulnerable(e) && recouvre(b, boiteE(e))) { frapperEnnemi(e, 1, Math.sign(c.vx), c.x, c.y); c.fin = true; break; }
      const ci = C.cible;
      if (!c.fin && !etat.bouclier && region === 'principal' && Math.abs(c.x - ci.x) < 80 && Math.abs(c.y - ci.y) < 110) { c.fin = true; toucherBouclier(); }
      for (const s of solides) if (!c.fin && !s.dessinSeul && c.x > s.x0 && c.x < s.x1 && c.y > s.y0 && c.y < s.y1) c.fin = true;
      if (!c.fin && (c.y > solA(c.x) - 10 || c.t > 2.2 || c.x < MO.regions[region].x0 + 10 || c.x > MO.regions[region].x1 - 10)) c.fin = true;
      if (c.fin) { part.emettre('poussiere', c.x, c.y, 6, { vitesse: 160, vie: 0.35, taille: 6, couleur: '#a39887' }); son.jouer('caillou'); }
    }
    cailloux = cailloux.filter(c => !c.fin);
  }
  function toucherBouclier() {
    etat.bouclier = true; etat.bouclierT = 0; son.jouer('clac'); cam.secouer(0.4); B.gel = 0.08;
    part.emettre('etincelle', C.cible.x, C.cible.y, 18, { vitesse: 600, vie: 0.35, couleur: '#ffd48a', gravite: 200 });
    const p = C.portes.find(q => q.id === 'sortie');
    cine = { x: p.x - W / 2 + 300, y: (p.sol || MO.sol) - 900, t: 0, duree: 2.4 };
    plusTard(0.9, () => { etat.portesOuvertes.add('sortie'); son.jouer('grince'); cam.secouer(0.3); pense.dire(T('porteOuverte'), { urgent: true, type: 'cri' }); });
  }
  function majArtefact(dt) {
    const a = artefact; if (!a || a.pris) return; a.t += dt;
    if (a.vy) { a.vy += 1400 * dt; a.y += a.vy * dt; if (a.y > a.posY) { a.y = a.posY; a.vy = 0; } } else a.y = a.posY - 40 + Math.sin(a.t * 2.4) * 12;
    if (Math.abs(h.x - a.x) < 80 && h.y - HH < a.y + 30 && h.y > a.y - 40 && a.t > 0.6) {
      a.pris = true; etat.artefacts++; son.jouer('artefact'); cam.secouer(0.15);
      part.emettre('etincelle', a.x, a.y, 26, { vitesse: 420, vie: 0.6, couleur: '#cfe0ff', gravite: 0 });
      banniere = { texte: 'Artefact trouvé · ' + C.artefact.nom, t: 0 };
      h.m.expression('joie'); plusTard(1.4, () => h.m.expression('neutre'));
      pense.dire(T('artefact'), { urgent: true });
      J2D.message({ cadeau: 'artefact', nom: C.artefact.nom });
    }
  }
  function porteProche() { return C.portes.find(p => p.region === region && Math.abs(h.x - p.x) < 140); }
  function agir() {
    const p = porteProche();
    if (p) {
      const verrou = (p.verrou === 'zombie' && !etat.zombieFini) || (p.verrou === 'bouclier' && !etat.portesOuvertes.has('sortie'));
      if (verrou) { pense.dire(T(p.verrou === 'zombie' ? 'porteVerrou' : 'sortieVerrou'), { urgent: true }); return; }
      etat.portesOuvertes.add(p.id); son.jouer('grince');
      if (p.fin) { terminer(); return; }
      const dest = p.vers; allerA(dest.x, dest.region, () => { if (dest.region === 'alcove') pense.dire(T('alcove'), { une: 'alcove' }); etat.portesOuvertes.add(dest.region === 'alcove' ? 'retour' : 'alcove'); });
      return;
    }
    if (region === 'alcove' && !etat.coffre.ouvert && Math.abs(h.x - C.coffre.x) < 190) { ouvrirCoffre(); return; }
  }
  function ouvrirCoffre() {
    etat.coffre.ouvert = true; etat.coffre.t = 0; son.jouer('grince'); plusTard(0.45, () => son.jouer('tresor'));
    h.m.tourner('face'); h.repos = 0; clip('ramasse', {}, 0.1); h.etat = 'cine'; h.t = 0;
    plusTard(1.5, () => { h.lancePierre = true; document.getElementById('jeu').style.cursor = 'crosshair'; h.etat = 'libre'; clip('joie', {}, 0.1); h.m.expression('joie'); pense.dire(T('lancePierre'), { urgent: true, duree: 5 }); aide = 9;
      plusTard(1.6, () => { h.m.expression('neutre'); if (h.clip === 'joie') clip('repos', {}, 0.2); }); });
  }
  function allerA(x, reg, apres) {
    fondu = { a: fondu.a, cible: 1, vitesse: 3, apres: () => {
      region = reg; h.x = x; h.y = solA(x); h.vx = 0; h.vy = 0; h.auSol = true; cailloux = [];
      const Rg = MO.regions[reg]; cam.placer(cl(h.x - W / 2, Rg.x0, Rg.x1 - W), reg === 'alcove' ? Rg.y0 : cl(h.y - 900, Rg.y0, 560));
      if (apres) apres();
    } };
  }
  function terminer() {
    pense.dire(T('fin'), { urgent: true });
    fondu = { a: fondu.a, cible: 1, vitesse: 0.8, apres: () => { fin = { t: 0 }; J2D.message({ cadeau: 'fin' }); } };
  }

  // ------------------------------------------------------------ mise à jour générale
  function maj(dt) {
    temps += dt; if (aide > 0) aide -= dt;
    for (const m of minuteries.splice(0)) { m.t -= dt; if (m.t <= 0) m.f(); else minuteries.push(m); }
    if (E.appuye('aide')) aide = aide > 0 ? 0 : 999;
    if (E.appuye('son')) son.basculer();
    if (fin) { fin.t += dt; if (E.appuye('rejouer')) location.reload(); }
    majHeroine(dt); majEnnemis(dt); majCailloux(dt); majArtefact(dt); part.maj(dt); pense.maj(dt);
    if (etat.cercueilSecoue > 0) etat.cercueilSecoue -= dt;
    if (etat.coffre.ouvert) etat.coffre.t += dt;
    if (etat.bouclier) etat.bouclierT += dt;
    if (etat.portesOuvertes.has('sortie')) etat.sortieOuverte = Math.min(1, etat.sortieOuverte + dt * 1.5);
    if (banniere) { banniere.t += dt; if (banniere.t > 3) banniere = null; }
    // fondu
    if (fondu.cible !== fondu.a) { fondu.a = fondu.cible > fondu.a ? Math.min(1, fondu.a + dt * fondu.vitesse) : Math.max(0, fondu.a - dt * fondu.vitesse); if (fondu.a === 1 && fondu.apres) { const f = fondu.apres; fondu.apres = null; f(); if (!fin) { fondu.cible = 0; fondu.vitesse = 2.5; } } }
    // caméra
    const Rg = MO.regions[region];
    if (cine) { cine.t += dt; cam.maj(dt, cine.x, cine.y, Rg, 3); if (cine.t > cine.duree) cine = null; }
    else if (region === 'alcove') cam.maj(dt, Rg.x0, Rg.y0, Rg, 6);
    else { h.vise = lerp(h.vise || 0, h.regard * 260, cl(dt * 2.2, 0, 1)); cam.maj(dt, h.x + h.vise - W / 2, h.x < MO.escalier.camera ? cl(h.y - 880, Rg.y0, 560) : Rg.y0, Rg, 5); }
  }

  // ------------------------------------------------------------ dessin
  const vis = (x0, x1) => x1 >= cam.x - 60 && x0 <= cam.x + W + 60;
  function motif(n, e, ox, oy) { const p = PAT[n]; p.setTransform(new DOMMatrix().translate(cam.sx(ox || 0), cam.sy(oy || 0)).scale(e)); return p; }
  function image(n, x, y, e, o) {   // x centre, y bas (o.centre : y centre)
    o = o || {}; const im = IMG[n]; const w = im.width * e, hh = im.height * e;
    const X = cam.sx(x) - w / 2, Y = o.centre ? cam.sy(y) - hh / 2 : cam.sy(y) - hh;
    if (o.rot) { ctx.save(); ctx.translate(X + w / 2, Y + hh / 2); ctx.rotate(o.rot); ctx.drawImage(im, -w / 2, -hh / 2, w, hh); ctx.restore(); }
    else ctx.drawImage(im, X, Y, w, hh);
    return [X, Y, w, hh];
  }
  function dessinerFond() {
    const Rg = MO.regions[region];
    ctx.fillStyle = '#07060b'; ctx.fillRect(0, 0, W, H);
    // plafond
    ctx.fillStyle = motif('sol gravier', 0.7); ctx.fillRect(0, 0, W, cam.sy(MO.plafond));
    ctx.fillStyle = 'rgba(8,6,12,0.62)'; ctx.fillRect(0, 0, W, cam.sy(MO.plafond));
    // murs du fond, salle par salle
    for (const s of MO.salles) {
      if (!vis(s.x0, s.x1)) continue;
      const bas = s.basse ? MO.solBas - 92 : MO.sol - (s.sol ? 105 : 92);
      ctx.fillStyle = motif(s.mur, s.echelle, s.x0, MO.plafond);
      const x0 = cam.sx(s.x0), x1 = cam.sx(s.x1); ctx.fillRect(x0, cam.sy(MO.plafond), x1 - x0, cam.sy(bas) - cam.sy(MO.plafond));
      // ombres au pied et en haut du mur
      let g = ctx.createLinearGradient(0, cam.sy(MO.plafond), 0, cam.sy(MO.plafond + 170)); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x0, cam.sy(MO.plafond), x1 - x0, 170);
      g = ctx.createLinearGradient(0, cam.sy(bas - 140), 0, cam.sy(bas)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(x0, cam.sy(bas - 140), x1 - x0, 140);
    }
    // poutres et rebord du plafond
    const py = cam.sy(MO.plafond);
    ctx.fillStyle = '#120d0a'; ctx.fillRect(0, py - 16, W, 22);
    for (let x = Math.floor((cam.x - 400) / 560) * 560 + 140; x < cam.x + W + 400; x += 560) {
      if (!(x > Rg.x0 && x < Rg.x1)) continue;
      const X = cam.sx(x); const g = ctx.createLinearGradient(X - 34, 0, X + 34, 0); g.addColorStop(0, '#1b130d'); g.addColorStop(0.5, '#3a2a1d'); g.addColorStop(1, '#120c08');
      ctx.fillStyle = g; ctx.fillRect(X - 34, py - 60, 68, 92); ctx.fillStyle = '#0c0806'; ctx.fillRect(X - 34, py + 24, 68, 8);
      ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.arc(X - 18, py + 8, 4, 0, 7); ctx.arc(X + 18, py + 8, 4, 0, 7); ctx.fill();
      if ((x / 560 | 0) % 3 === 0) toile(X + 34, py + 32, 1, x);
      if ((x / 560 | 0) % 4 === 1) toile(X - 34, py + 32, -1, x);
    }
  }
  function toile(x, y, s, graine) {   // toile d'araignée dans un coin
    ctx.save(); ctx.translate(x, y); ctx.scale(s, 1); ctx.strokeStyle = 'rgba(220,220,230,0.22)'; ctx.lineWidth = 1.2;
    const R0 = 70 + (graine % 5) * 12;
    for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R0, Math.sin(a) * R0); ctx.stroke(); }
    for (let r = 14; r < R0; r += 13) { ctx.beginPath(); for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2, rr = r * (1 - 0.12 * Math.sin(i * 2.3)); const px = Math.cos(a) * rr, py = Math.sin(a) * rr; i ? ctx.quadraticCurveTo(Math.cos(a - 0.15) * rr * 0.9, Math.sin(a - 0.15) * rr * 0.9, px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.restore();
  }
  function dessinerMur() {
    for (const d of decor) {
      if (d.plan !== 'mur') continue;
      if (d.rangee) {   // image répétée bord à bord (frise au pied du mur)
        if (!vis(d.x0, d.x1) || (d.x0 >= MO.regions.alcove.x0) !== (region === 'alcove')) continue;
        const im = IMG[d.img], w = im.width * d.e, hh = im.height * d.e;
        ctx.save(); ctx.beginPath(); ctx.rect(cam.sx(d.x0), 0, cam.sx(d.x1) - cam.sx(d.x0), H); ctx.clip();
        for (let x = d.x0; x < d.x1; x += w - 2) if (vis(x, x + w)) ctx.drawImage(im, cam.sx(x), cam.sy(d.bas) - hh, w, hh);
        ctx.restore(); continue;
      }
      if (!vis(d.x - 300, d.x + 300)) continue;
      if (d.bas) image(d.img, d.x, d.bas, d.e); else image(d.img, d.x, d.y, d.e, { centre: true });
      if (d.texte) { ctx.save(); ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(d.texte, cam.sx(d.x) + 1, cam.sy(d.y) + 10); ctx.fillStyle = '#d8b66a'; ctx.fillText(d.texte, cam.sx(d.x), cam.sy(d.y) + 8); ctx.restore(); }
    }
    flammes(true, 'mur');
    // portes
    for (const p of C.portes) {
      if (p.region !== region || !vis(p.x - 300, p.x + 300)) continue;
      const bas = (p.sol || MO.sol) - 74, ouv = etat.portesOuvertes.has(p.id) || p.ouverte;
      if (p.id === 'sortie') { image('porte fermee', p.x, bas, 0.85); if (etat.sortieOuverte > 0) { ctx.save(); ctx.globalAlpha = etat.sortieOuverte; image('porte ouverte', p.x, bas, 0.85); ctx.restore(); } }
      else image(ouv ? 'porte ouverte' : 'porte fermee', p.x, bas, 0.85);
    }
    // cercueil
    if (region === 'principal' && vis(C.cercueil.x - 200, C.cercueil.x + 200)) {
      const s = etat.cercueilSecoue > 0 ? Math.sin(temps * 70) * 0.03 * etat.cercueilSecoue : 0;
      image(etat.cercueilOuvert ? 'cercueil ouvert' : 'cercueil ferme', C.cercueil.x, MO.sol - 64, 0.9, { rot: s });
    }
    // cible (bouclier)
    if (region === 'principal' && vis(C.cible.x - 200, C.cible.x + 200)) {
      const ci = C.cible, k = etat.bouclier ? Math.sin(etat.bouclierT * 12) * Math.exp(-etat.bouclierT * 3) * 0.5 : 0;
      ctx.save(); ctx.strokeStyle = '#2b2622'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cam.sx(ci.x), cam.sy(MO.plafond)); ctx.lineTo(cam.sx(ci.x), cam.sy(ci.y - 80)); ctx.stroke(); ctx.restore();
      const [X, Y, w, hh] = image('bouclier', ci.x, ci.y, ci.e, { centre: true, rot: k + (etat.bouclier ? 0.35 * Math.min(1, etat.bouclierT * 3) : 0) });
      if (!etat.bouclier) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + 0.12 * Math.sin(temps * 3); ctx.strokeStyle = '#a9c8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X + w / 2, Y + hh * 0.45, 13, 0.6, 5.7); ctx.stroke(); ctx.restore(); }
    }
  }
  function dessinerSols() {
    if (region === 'alcove') {
      const s = MO.salles.find(q => q.x0 >= MO.regions.alcove.x0); const y = MO.sol - 110; ctx.fillStyle = motif('sol dalle', 0.8, 0, y); ctx.fillRect(cam.sx(s.x0), cam.sy(y), cam.sx(s.x1) - cam.sx(s.x0), 254);
      ctx.fillStyle = '#0b0a0d'; ctx.fillRect(cam.sx(s.x0), cam.sy(y + 250), cam.sx(s.x1) - cam.sx(s.x0), H);
      return;
    }
    const bande = (x0, x1, ys) => {
      if (!vis(x0, x1)) return; const y = ys - 100;
      ctx.fillStyle = motif('sol pave', 0.9, 0, y); ctx.fillRect(cam.sx(x0), cam.sy(y), cam.sx(x1) - cam.sx(x0), 179);
    };
    const maconnerie = (pts) => {
      ctx.save(); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(cam.sx(x), cam.sy(y)) : ctx.moveTo(cam.sx(x), cam.sy(y))); ctx.closePath();
      ctx.fillStyle = motif('mur pierre', 0.5, 0, 0); ctx.fill(); ctx.fillStyle = 'rgba(5,4,8,0.72)'; ctx.fill(); ctx.restore();
    };
    // une seule maçonnerie : sol bas, profil de l'escalier, palier et couloirs
    const E0 = MO.escalier, n = E0.marches, tw = (E0.x1 - E0.x0) / n, rh = (MO.solBas - MO.sol) / n;
    const pts = [[0, 1700], [0, MO.solBas + 79], [E0.x0, MO.solBas + 79]];
    for (let i = 0; i < n; i++) { const x0 = E0.x0 + i * tw, ys = MO.solBas - rh * (i + 1); pts.push([x0, ys + 79], [x0 + tw, ys + 79]); }
    const X1 = MO.regions.principal.x1; pts.push([X1, MO.sol + 79], [X1, 1700]);
    maconnerie(pts);
    bande(E0.x1, X1, MO.sol); bande(0, E0.x0, MO.solBas);
    if (vis(E0.x0, E0.x1)) {
      const im = IMG['sol pave'], sk = 0.9;
      for (let i = 0; i < n; i++) {
        const x0 = E0.x0 + i * tw, ys = MO.solBas - rh * (i + 1);
        const sxSrc = ((x0 / sk) % (im.width - 80));
        ctx.drawImage(im, sxSrc, 0, (tw + 2) / sk, im.height, cam.sx(x0), cam.sy(ys - 100), tw + 2, 179);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(cam.sx(x0), cam.sy(ys - 100), 3, 179);
      }
    }
  }
  function dessinerObjets() {
    // décor posé au sol (au fond)
    for (const d of decor) {
      if (d.plan !== 'sol' || !vis(d.x - 300, d.x + 300)) continue;
      if (d.id === 'socle') continue;
      if (d.fond) { const im = sombreNet(d.img, d.fond), w = IMG[d.img].width * d.e, hh = IMG[d.img].height * d.e; ctx.drawImage(im, cam.sx(d.x) - w / 2, cam.sy(solA(d.x) - 52) - hh, w, hh); continue; }
      image(d.img, d.x, solA(d.x) - 38, d.e, d.rot ? { rot: d.rot } : null);
    }
    flammes(true, 'sol');
    // alcôve : socle et coffre
    if (region === 'alcove') {
      const so = decor.find(d => d.id === 'socle'); const [, Ys, , hs] = image('socle', so.x, MO.sol - 30, so.e);
      const top = Ys + hs * 0.18 + cam.y - cam.oy, cx = C.coffre.x;
      const tc = etat.coffre.t;
      if (!etat.coffre.ouvert || tc < 0.2) {   // fermé ; à l'ouverture il tressaute d'abord
        const r = etat.coffre.ouvert ? Math.sin(tc * 60) * 0.025 * (1 - tc / 0.2) : 0;
        image('coffre', cx, top + 6, 0.8, r ? { rot: r } : null);
      } else {
        const [Xb, Yb, wb] = image('coffre base', cx, top + 6, 0.8);
        const lid = IMG['coffre couvercle'], lw = lid.width * 0.8, lh = lid.height * 0.8, D = lw * 0.36, xc = Xb + wb / 2, yh = Yb + 3;
        // angle du couvercle : bascule de 0 à 104°, léger rebond en butée
        const k = Math.min(1, (tc - 0.2) / 0.5), rebond = 1 + 0.12 * Math.sin(k * Math.PI) * (k > 0.6 ? 1 : 0);
        const ang = Math.min(1, 1 - Math.pow(1 - k, 3)) * 104 * rebond * Math.PI / 180;
        // intérieur du coffre, éclairé par ce qu'il contient
        ctx.save(); ctx.fillStyle = '#1a0f08'; ctx.fillRect(xc - lw * 0.46, yh - 5, lw * 0.92, 12);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, k * 1.5) * 0.55; const gl = ctx.createLinearGradient(0, yh - 30, 0, yh + 6); gl.addColorStop(0, 'rgba(255,200,120,0)'); gl.addColorStop(1, 'rgba(255,200,120,0.9)'); ctx.fillStyle = gl; ctx.fillRect(xc - lw * 0.44, yh - 30, lw * 0.88, 36); ctx.restore();
        // dessous du couvercle (visible quand il bascule) puis sa face avant tant qu'elle nous regarde
        const hs = D * Math.sin(ang), hf = lh * Math.cos(ang);
        if (hs > 1) {   // le creux du couvercle, éclairé par le bas
          ctx.save(); ctx.translate(xc, yh); ctx.scale(1, -1); ctx.filter = 'brightness(0.55) sepia(0.35)'; ctx.drawImage(lid, -lw / 2, 0, lw, hs); ctx.filter = 'none';
          ctx.globalCompositeOperation = 'lighter'; const gc = ctx.createLinearGradient(0, 0, 0, hs); gc.addColorStop(0, 'rgba(255,190,110,0.35)'); gc.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = gc; ctx.fillRect(-lw / 2 + 6, 0, lw - 12, hs); ctx.restore();
        }
        if (hf > 1) ctx.drawImage(lid, xc - lw / 2, yh - hs - hf, lw, hf);
        // le lance-pierre sort du coffre
        const ts = tc - 0.55;
        if (ts > 0 && ts < 2.2) {
          const kk = Math.min(1, ts / 1.0), y = top - 30 - 170 * Math.sin(kk * Math.PI / 2);
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cam.sx(cx), cam.sy(y), 0, cam.sx(cx), cam.sy(y), 160); g.addColorStop(0, 'rgba(255,220,150,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(cam.sx(cx) - 160, cam.sy(y) - 160, 320, 320); ctx.restore();
          ctx.save(); ctx.globalAlpha = Math.min(1, ts * 4, (2.2 - ts) * 3); image('lance pierre', cx, y, 0.75, { centre: true, rot: Math.sin(ts * 3) * 0.15 }); ctx.restore();
        }
      }
      CHEST_TOP = top;
    }
    // objets solides
    for (const s of solides) if (!s.invisible && vis(s.x0 - 50, s.x1 + 50)) image(s.img, s.x, s.bas, s.e);
  }
  let CHEST_TOP = 0;
  function dessinerActeurs() {
    const ombre = (x, y, r) => { ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(cam.sx(x), cam.sy(y) + 2, r, r * 0.18, 0, 0, 7); ctx.fill(); };
    const pantin = (e, x, y, base, filtre) => {
      if (filtre) ctx.filter = filtre;
      e.m.dessiner(ctx, cam.sx(x), cam.sy(y), e.ech, { base: base || [1, 0, 0, 1, 0, 0], opacite: e.alpha });
      ctx.setTransform(1, 0, 0, 1, 0, 0); if (filtre) ctx.filter = 'none';
    };
    if (region === 'principal') {
      const z = ennemis.find(e => e.type === 'zombie');
      if (z && z.etat !== 'dormant' && z.etat !== 'reveil' && z.etat !== 'fini') {
        const p = z.prof || 0; ombre(z.x, z.y, 70 * (1 - p * 0.3));
        const k = 1 - 0.16 * p, sx = cam.sx(z.x), sy = cam.sy(z.y - 58 * p);
        const base = [k, 0, 0, k, sx - sx * k, sy - sy * k];
        pantin(z, z.x, z.y - 58 * p, base, z.flash > 0 ? 'brightness(2.6) saturate(0.3)' : (p > 0.05 ? `brightness(${1 - 0.55 * p})` : null));
      }
      for (const e of ennemis) if (e.type === 'rat' && e.etat !== 'fini' && vis(e.x - 200, e.x + 200)) {
        ombre(e.x, e.y, 60 * C.tailles.rat / 105); const a = Math.atan(pente(e.x)), sx = cam.sx(e.x), sy = cam.sy(e.y);
        let base = mat.rot(sx, sy, a); if (e.etat === 'mort') base = mat.rot(sx, sy - 40, Math.PI * Math.min(1, e.t * 3));
        pantin(e, e.x, e.y, base, e.flash > 0 ? 'brightness(2.6)' : null);
      }
    }
    // artefact
    if (artefact && !artefact.pris && region === 'principal') {
      const a = artefact, x = cam.sx(a.x), y = cam.sy(a.y);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, 110); g.addColorStop(0, 'rgba(190,210,255,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - 110, y - 110, 220, 220); ctx.restore();
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(a.t * 1.7) * 0.2); ctx.fillStyle = '#eef2ff'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.fillStyle = '#7f8fb8'; ctx.beginPath(); ctx.arc(12, -8, 26, 0, 7); ctx.fill();
      ctx.fillStyle = '#eef2ff'; for (let i = 0; i < 3; i++) { const an = a.t * 2 + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(an) * 48, Math.sin(an) * 18, 3, 0, 7); ctx.fill(); } ctx.restore();
    }
    // héroïne
    const sup = appui(h.x, LH * 0.6, h.y); if (sup < Infinity) ombre(h.x, sup, 62 * Math.max(0.4, 1 - (sup - h.y) / 600));
    h.m.dessiner(ctx, cam.sx(h.x), cam.sy(h.y), h.ech, { base: [1, 0, 0, 1, 0, 0] }); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (h.etat === 'tir') { dessinerLancePierre(); dessinerVisee(); }
    // chauves-souris
    if (region === 'principal') for (const e of ennemis) if (e.type === 'chauve-souris' && e.etat !== 'fini' && vis(e.x - 200, e.x + 200)) {
      const sx = cam.sx(e.x), sy = cam.sy(e.y); let base = [1, 0, 0, 1, 0, 0];
      if (e.tremble) base = [1, 0, 0, 1, e.tremble, 0];
      if (e.etat === 'dort') base = mat.rot(sx, sy, Math.PI); else if (e.etat === 'reveil') base = mat.rot(sx, sy, e.rot || 0);
      pantin(e, e.x, e.y, base, e.flash > 0 ? 'brightness(2.6)' : (e.etat === 'annonce' ? `brightness(${1.5 + 0.5 * Math.sin(temps * 30)})` : null));
    }
    // cailloux
    for (const c of cailloux) { image('caillou', c.x, c.y, 0.85, { centre: true, rot: c.rot }); ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cam.sx(c.x), cam.sy(c.y)); ctx.lineTo(cam.sx(c.x - c.vx * 0.035), cam.sy(c.y - c.vy * 0.035)); ctx.stroke(); ctx.restore(); }
  }
  function dessinerLancePierre() {
    const mD = h.m.pointEcran('main D'), mG = h.m.pointEcran('main G'); if (!mD || !mG) return;
    const im = IMG['lance pierre bois'], e = 0.5, w = im.width * e, hh = im.height * e, d = h.regard;
    // bois tenu droit dans la main tendue ; fourche vers le haut, légèrement penchée vers l'avant
    ctx.save(); ctx.translate(mD[0], mD[1]); ctx.rotate(d * 0.12); ctx.scale(d, 1);
    ctx.drawImage(im, -w * 0.55, -hh * 0.82, w, hh);
    const tips = [[-w * 0.55 + w * 0.08, -hh * 0.78], [-w * 0.55 + w * 0.92, -hh * 0.68]];
    ctx.restore();
    const M = (p) => { const c = Math.cos(d * 0.12), s = Math.sin(d * 0.12); const x = p[0] * d; return [mD[0] + x * c - p[1] * s, mD[1] + x * s + p[1] * c]; };
    const A = M(tips[0]), Bp = M(tips[1]);
    const ch = h.tir ? (h.tir.lache < 0 ? h.tir.charge : 0) : 0;
    const poche = h.tir.lache < 0 ? [mG[0], mG[1] - 6] : [(A[0] + Bp[0]) / 2 + d * 10, (A[1] + Bp[1]) / 2];
    ctx.save(); ctx.strokeStyle = '#2aa197'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(poche[0], poche[1]); ctx.lineTo(Bp[0], Bp[1]); ctx.stroke();
    ctx.fillStyle = '#5b3a22'; ctx.beginPath(); ctx.ellipse(poche[0], poche[1], 12, 8, 0, 0, 7); ctx.fill();
    if (h.tir.lache < 0) { const c = IMG.caillou; ctx.drawImage(c, poche[0] - 13, poche[1] - 10, 26, 19); }
    if (ch > 0.98) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,160,0.35)'; ctx.beginPath(); ctx.arc(poche[0], poche[1], 18 + 4 * Math.sin(temps * 20), 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function dessinerAvant() {
    for (const d of decor) {
      if (d.plan !== 'avant') continue;
      const p = d.parallaxe || 1.2, X = (d.x - (cam.x + W / 2)) * p + W / 2 + cam.ox, im = IMG[d.img], w = im.width * d.e, hh = im.height * d.e;
      if (X + w < -100 || X - w > W + 100) continue;
      if ((d.x < MO.regions.alcove.x0) !== (region === 'principal')) continue;
      ctx.save(); const src = d.sombre ? assombri(d.img, d.sombre) : im;
      const hx = cam.sx(h.x); if (Math.abs(X - hx) < w / 2 + 70) ctx.globalAlpha = 0.28; else if (Math.abs(X - hx) < w / 2 + 220) ctx.globalAlpha = 0.28 + 0.72 * (Math.abs(X - hx) - w / 2 - 70) / 150;
      if (d.bas) ctx.drawImage(src, X - w / 2, cam.sy(d.bas) - hh + (cam.y - 100) * (p - 1) * -0.3, w, hh);
      else ctx.drawImage(src, X - w / 2, cam.sy(d.y), w, hh);
      ctx.restore();
    }
  }
  const CACHE = {};
  function sombreNet(n, k) {   // version assombrie, sans flou (objets posés au fond, contre le mur)
    const cle = 'net' + n + k; if (CACHE[cle]) return CACHE[cle];
    const im = IMG[n], c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.filter = `brightness(${1 - k})`; g.drawImage(im, 0, 0); return (CACHE[cle] = c);
  }
  function assombri(n, k) {   // version sombre et floue d'une image de premier plan (calculée une seule fois)
    const cle = n + k; if (CACHE[cle]) return CACHE[cle];
    const im = IMG[n], c = document.createElement('canvas'); c.width = im.width + 16; c.height = im.height + 16;
    const g = c.getContext('2d'); g.filter = `brightness(${1 - k}) blur(3px)`; g.drawImage(im, 8, 8); return (CACHE[cle] = c);
  }
  function lumieresEtFlammes() {
    lum.debut();
    for (const [x, y, t, g, mur] of flammes(false)) { const f = 0.92 + 0.08 * Math.sin(temps * 11 + g); if (mur) lum.ajouter(x, y, 640 * f, 0.97, 'rgba(255,130,45,0.20)'); else if (t > 6.5) lum.ajouter(x, y, 380 * f, 0.9, 'rgba(255,170,80,0.16)'); }
    lum.ajouter(cam.sx(h.x), cam.sy(h.y - HH * 0.6), 560, 0.62, 'rgba(110,140,255,0.05)');
    // la chauve-souris éveillée reste visible dans le noir ; sa lueur rougit et pulse quand elle va piquer
    if (region === 'principal') for (const e of ennemis) if (e.type === 'chauve-souris' && ['vol', 'annonce', 'pique', 'recule', 'reveil'].includes(e.etat)) {
      const alerte = e.etat === 'annonce' || e.etat === 'pique', k = alerte ? 0.75 + 0.25 * Math.sin(temps * 30) : 1;
      lum.ajouter(cam.sx(e.x), cam.sy(e.y), (alerte ? 300 : 230) * k, alerte ? 0.85 : 0.6, alerte ? 'rgba(255,70,50,0.30)' : 'rgba(170,190,255,0.10)');
    }
    if (artefact && !artefact.pris && region === 'principal') lum.ajouter(cam.sx(artefact.x), cam.sy(artefact.y), 420, 0.95, 'rgba(160,190,255,0.25)');
    if (region === 'alcove' && etat.coffre.ouvert) lum.ajouter(cam.sx(C.coffre.x), cam.sy(CHEST_TOP - 60), 520, Math.max(0.5, 1 - etat.coffre.t / 4), 'rgba(255,210,140,0.22)');
    if (region === 'principal' && etat.sortieOuverte > 0) { const p = C.portes.find(q => q.id === 'sortie'); lum.ajouter(cam.sx(p.x), cam.sy(p.sol - 300), 620 * etat.sortieOuverte, 0.9, 'rgba(255,200,130,0.18)'); }
    if (region === 'principal' && !etat.bouclier) lum.ajouter(cam.sx(C.cible.x), cam.sy(C.cible.y), 260, 0.5, 'rgba(140,170,255,0.12)');
    lum.appliquer(ctx, region === 'alcove' ? R.obscurite * 0.85 : R.obscurite);
  }
  function flammes(dessin, plan) {   // positions écran des flammes visibles ; dessin = les dessiner tout de suite
    const fl = [];
    for (const d of decor) {
      if (!d.flamme || !vis(d.x - 600, d.x + 600)) continue;
      if ((d.x >= MO.regions.alcove.x0) !== (region === 'alcove')) continue;
      if (plan && d.plan !== plan) continue;
      const im = IMG[d.img], w = im.width * d.e, hh = im.height * d.e;
      if (d.plan === 'mur') { const x = cam.sx(d.x), y = cam.sy(d.y) - hh / 2 + hh * 0.2; fl.push([x, y, 15, d.graine, true]); }
      else { const base = solA(d.x) - 38, x = cam.sx(d.x), y = cam.sy(base - hh) + 4; fl.push([x, y, 7, d.graine]);
        if (d.img === 'bougies trio') { fl.push([x + w * 0.18, y + hh * 0.11, 6, d.graine + 1]); fl.push([x - w * 0.3, y + hh * 0.22, 6, d.graine + 2]); } }
    }
    if (dessin) for (const [x, y, t, g] of fl) J2D.flamme(ctx, x, y, t, temps, g);
    return fl;
  }
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    // vie : petites lunes
    for (let i = 0; i < R.vie; i++) { const x = 60 + i * 52, y = 60, plein = i < h.vie;
      ctx.fillStyle = plein ? '#efe6c8' : 'rgba(239,230,200,0.18)'; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.fill();
      ctx.fillStyle = plein ? '#0b0a12' : 'rgba(11,10,18,0.6)'; ctx.beginPath(); ctx.arc(x + 8, y - 5, 16, 0, 7); ctx.fill(); }
    // invite à agir
    const p = porteProche(); let invite = null;
    if (p) invite = [p.x, (p.sol || MO.sol) - 640]; else if (region === 'alcove' && !etat.coffre.ouvert && Math.abs(h.x - C.coffre.x) < 190) invite = [C.coffre.x, CHEST_TOP - 150];
    if (invite && !fondu.apres && !fin) { const x = cam.sx(invite[0]), y = cam.sy(invite[1]) + Math.sin(temps * 4) * 6; ctx.fillStyle = 'rgba(12,10,20,0.75)'; ctx.strokeStyle = '#e6d6aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 34, y - 30, 68, 52, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#efe4cc'; ctx.font = 'bold 28px Georgia'; ctx.textAlign = 'center'; ctx.fillText('E', x, y + 8); }
    // bannière d'artefact
    if (banniere) { const a = Math.min(1, banniere.t * 3, (3 - banniere.t) * 2); ctx.globalAlpha = a; ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(12,10,20,0.75)'; const w = ctx.measureText(banniere.texte).width + 80; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 70, w, 62, 30); ctx.fill(); ctx.fillStyle = '#dfe8ff'; ctx.fillText(banniere.texte, W / 2, 113); ctx.globalAlpha = 1; }
    pense.dessiner(ctx);
    // aide des touches
    if (aide > 0) {
      const l = ['← →  ou  Q D : marcher   ·   Maj : courir   ·   Espace : sauter', 'X  ou  clic gauche : frapper   ·   E  ou  ↑ : ouvrir, fouiller'];
      if (h.lancePierre) l.push('Clic droit (ou C) : lance-pierre vers la souris (maintenir pour tendre)');
      l.push('H : afficher ou cacher l’aide   ·   M : son   ·   Échap : pause');
      ctx.globalAlpha = Math.min(1, aide); ctx.font = '22px Georgia'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(10,8,16,0.6)'; ctx.beginPath(); ctx.roundRect(40, 104, 760, l.length * 32 + 24, 14); ctx.fill();
      ctx.fillStyle = '#d9ccb0'; l.forEach((s, i) => ctx.fillText(s, 60, 140 + i * 32)); ctx.globalAlpha = 1;
    }
    // fondu
    if (fondu.a > 0) { ctx.fillStyle = `rgba(0,0,0,${fondu.a})`; ctx.fillRect(0, 0, W, H); }
    if (fin) {
      const a = Math.min(1, fin.t / 0.8); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.fillStyle = '#efe4cc'; ctx.font = 'italic 64px Georgia'; ctx.fillText('Fin du test · niveau 2.2', W / 2, H / 2 - 60);
      ctx.font = '30px Georgia'; ctx.fillStyle = '#cbbd9e'; const m = Math.floor(temps / 60), s = Math.floor(temps % 60);
      ctx.fillText(`Temps : ${m} min ${String(s).padStart(2, '0')} s   ·   Ennemis vaincus : ${etat.vaincus} / ${C.ennemis.length}   ·   Artefacts : ${etat.artefacts} / 1`, W / 2, H / 2 + 20);
      ctx.fillText('R : rejouer', W / 2, H / 2 + 90); ctx.globalAlpha = 1;
    }
    if (B.enPause) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#efe4cc'; ctx.font = 'italic 64px Georgia'; ctx.textAlign = 'center'; ctx.fillText('Pause', W / 2, H / 2); ctx.font = '26px Georgia'; ctx.fillText('Échap pour reprendre', W / 2, H / 2 + 60); }
    ctx.restore();
  }
  function dessiner() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    dessinerFond(); dessinerMur(); dessinerSols(); dessinerObjets(); dessinerActeurs(); part.dessiner(ctx, cam); dessinerAvant();
    lumieresEtFlammes(); J2D.vignette(ctx, 0.55); interface_();
  }

  // ------------------------------------------------------------ lancement
  const B = J2D.boucle(maj, dessiner);
  addEventListener('keydown', e => { if (e.code === 'Escape' && !fin) B.enPause = !B.enPause; });
  charger().then(() => {
    construire(); document.getElementById('charge').remove();
    fondu = { a: 1, cible: 0, vitesse: 1.2, apres: null };
    plusTard(0.9, () => pense.dire(T('debut')));
    B.lancer(); window.jeuPret = true;
  }).catch(err => { document.getElementById('charge').textContent = 'Erreur de chargement : ' + err.message; console.error(err); });

  // ------------------------------------------------------------ accès pour les tests automatiques
  window.jeu = {
    get etat() { return { region, x: Math.round(h.x), y: Math.round(h.y), vie: h.vie, etatH: h.etat, auSol: h.auSol, lancePierre: h.lancePierre, cam: [Math.round(cam.x), Math.round(cam.y)],
      ennemis: ennemis.map(e => ({ type: e.type, etat: e.etat, x: Math.round(e.x), y: Math.round(e.y), vie: e.vie })), zombieFini: etat.zombieFini, bouclier: etat.bouclier, sortie: etat.portesOuvertes.has('sortie'), coffre: etat.coffre.ouvert, artefacts: etat.artefacts, fin: !!fin, pensee: pense.actuelle && pense.actuelle.texte }; },
    placer(x, reg) { region = reg || regionDe(x); h.x = x; h.y = solA(x); h.vy = 0; const Rg = MO.regions[region]; cam.placer(cl(x - W / 2, Rg.x0, Rg.x1 - W), region === 'alcove' ? Rg.y0 : cl(h.y - 880, Rg.y0, 560)); },
    pas(n) { for (let i = 0; i < (n || 1); i++) B.pas(); },
    dessiner, presse: E.presse, relache: E.relache,
    invincible(v) { h.dieu = !!v; },
    figer(v) { B.arret = !!v; if (!v) B.lancer(); },
    lancePierre() { h.lancePierre = true; },
    viser(x, y) { E.souris.x = x; E.souris.y = y; E.souris.vue = true; },
    ecran(x, y) { return [cam.sx(x), cam.sy(y)]; },
  };
})();
