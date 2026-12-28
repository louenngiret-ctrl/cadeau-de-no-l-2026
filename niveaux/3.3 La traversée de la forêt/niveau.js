/* =====================================================================
   NIVEAU 3.3 · LA TRAVERSÉE DE LA FORÊT · cœur du niveau
   Niveau 2 de Roromanus. Lit CONTENU (contenu.js). Les cinq zones sont
   dans les fichiers « zone … .js » (grande forêt, caverne, marécages,
   barque, forêt du roi des cerfs) ; les bêtes dans « betes.js ».
   Ici : chargement, héroïne (marche, course, sauts, bâton, boîte du Soleil,
   lianes, champignons, boue, chutes), Nomène quand elle suit, dialogues et
   choix, pensées, musiques, passage d'une zone à l'autre, interface, fin.
   Tout ce que les zones utilisent passe par l'objet N.
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, R = C.reglages, PE = C.pensees, MS = C.messages;
  const { W, H, cl, lerp } = J2D;
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const RACINE = '../../', KIT33 = RACINE + 'assets/La traversée de la forêt/';
  const ctx = J2D.ecran(document.getElementById('jeu'));
  const E = J2D.entrees, cam = J2D.camera(), part = J2D.particules(), son = J2D.sons('foret'), boite = J2D.boiteMagique('soleil'), LUM = J2D.lumieres();
  const SOL = FORET_DECOR.sol.ligne;
  const msg = UI.messages();
  let pense = null, menu = null, intro = null, bandeau = null, choixQ = null;
  const REG = { volume: 1, aide: true };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* stockage indisponible */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }
  const TOUCHES = [
    { touches: ['Q', 'D'], action: 'Marcher' }, { touches: ['Maj'], action: 'Courir' }, { touches: ['Espace'], action: 'Sauter (lâcher une liane)' },
    { touches: ['A', 'Clic'], action: 'Frapper avec le bâton' }, { touches: ['F'], action: 'Ouvrir la boîte du Soleil' },
    { touches: ['E'], action: 'Agir, ouvrir, parler' }, { touches: ['M'], action: 'Passer toutes les bulles' }, { touches: ['Échap'], action: 'Pause et réglages' },
  ];
  const EXPRS = new Set(['neutre', 'sourire', 'joie', 'surprise', 'colere', 'malice', 'doute', 'tristesse', 'inquietude', 'peur', 'fatigue', 'clin d oeil', 'fierte']);
  const expr = (e) => (EXPRS.has(e) ? e : 'doute');

  // ------------------------------------------------------------ état commun
  const etat = { baton: true, boite: true, torche: false, artefact: false, artefacts: 0, nomene: false, reprise: { zone: 'foret', x: C.zones.foret.depart }, notes: {}, sautes: 0, chutes: 0 };
  let MOD = {}, IMG = {}, F1 = null, EAU = null, h = null, Z = null, zoneNom = '';
  let temps = 0, aide = 0, coupVie = null, fin = null, gel = false, dialogue = null, choix = null, invite = { cle: null, t0: 0 };
  let fondu = { a: 1, cible: 0, vitesse: 1.2, apres: null, blanc: false };
  const minuteries = [];
  function plusTard(s, f) { minuteries.push({ t: s, f }); }
  const N = window.N33 = { C, R, PE, MS, ctx, E, cam, part, son, boite, LUM, SOL, W, H, cl, lerp, doux, etat, plusTard, msg, expr };
  Object.defineProperties(N, { h: { get: () => h }, Z: { get: () => Z }, IMG: { get: () => IMG }, MOD: { get: () => MOD }, F1: { get: () => F1 }, EAU: { get: () => EAU },
    pense: { get: () => pense }, bandeau: { get: () => bandeau }, temps: { get: () => temps }, dialogue: { get: () => dialogue }, gel: { get: () => gel }, fondu: { get: () => fondu }, fin: { get: () => fin } });

  // ------------------------------------------------------------ chargement
  async function charger() {
    // le kit du niveau (en double-clic, kit.js ; sinon kit.json)
    let kit = null;
    if (location.protocol === 'file:' && window.KIT_TRAVERSEE) kit = window.KIT_TRAVERSEE;
    else try { kit = await (await fetch(KIT33 + 'kit.json?v=' + J2D.VERSION)).json(); } catch (e) { kit = window.KIT_TRAVERSEE; }
    const liste = {}; for (const [nom, el] of Object.entries(kit.elements)) liste[nom] = el.fichier;
    N.INFO = kit.elements;
    IMG = await J2D.images(liste, KIT33);
    // oiseaux, papillons, hérissons (images), pioche du squelette
    const ois = {}; for (const f of ['pie 1', 'pie 2', 'pie 3', 'pie 4', 'pie 5', 'hirondelle 1', 'hirondelle 2', 'hirondelle 3', 'hirondelle 4', 'pigeon 1', 'pigeon 2', 'pigeon 3', 'pigeon 4', 'pigeon 5',
      'papillon clair 1', 'papillon clair 2', 'papillon clair 3', 'papillon clair 4', 'papillon clair 5', 'papillon jaune 1', 'papillon jaune 2', 'papillon jaune 3', 'papillon jaune 4', 'papillon jaune 5', 'papillon orange 1', 'papillon orange 2', 'papillon orange 3', 'papillon orange 4', 'papillon orange 5']) ois[f] = f + '.webp';
    Object.assign(IMG, await J2D.images(ois, RACINE + 'marionnettes/oiseaux/'));
    Object.assign(IMG, await J2D.images({ 'herisson 1': 'pose 1.webp', 'herisson 2': 'pose 2.webp', 'herisson 3': 'pose 3.webp', 'herisson 4': 'pose 4.webp' }, RACINE + 'marionnettes/herisson/poses/'));
    if (window.PIOCHE_SQUELETTE) IMG.pioche = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = window.PIOCHE_SQUELETTE; });
    // la grande forêt (les autres forêts reprennent ses images)
    F1 = Foret.creer({ contenu: N.decorForet('foret'), ctx, cam, racine: RACINE, images: { 'sol ruines': IMG['sol ruines'] } });
    await F1.charger();
    for (const n of ['Roromanus', 'Nomene', 'Passeur', 'Passeur debout', 'Squelette mineur', 'Ours', 'Cerf', 'Renard', 'Blaireau', 'Lapin', 'Loup', 'Chauve-souris', 'Sanglier', 'Biche', 'Faon', 'Roi cerf']) if (window.MARIONNETTES[n]) MOD[n] = await Marionnette.charger(MARIONNETTES[n]);
    await UI.charger(RACINE, J2D.VERSION);
    for (const [k, uri] of Object.entries(window.BRUITAGES || {})) son.echantillon(k, uri);
    EAU = Eau.creer(ctx, IMG);
  }
  /** réglages de la forêt d'une zone : ceux de commun/foret decor.js, changés par la zone (voir zone … .js) */
  N.decorForet = (nom) => {
    const D = JSON.parse(JSON.stringify(FORET_DECOR)), o = (window.ZONES_33.reglagesForet || {})[nom];
    if (o) for (const [k, v] of Object.entries(o)) D[k] = (v && typeof v === 'object' && !Array.isArray(v) && D[k] && typeof D[k] === 'object' && !Array.isArray(D[k])) ? Object.assign(D[k], v) : v;
    return D;
  };

  // ------------------------------------------------------------ sons : musiques, ambiances et boucles, voix
  const PISTES = {};
  function piste(chemin) { if (!PISTES[chemin]) PISTES[chemin] = son.piste(chemin, { boucle: true }); return PISTES[chemin]; }
  let musiqueEnCours = null, ambianceEnCours = null;
  /** change de musique (fondu enchaîné) ; nom = clé de C.sons.musiques, ou null pour se taire */
  N.musique = (nom, volume, d) => {
    const ch = nom && C.sons.musiques[nom], v = volume === undefined ? 0.3 : volume;
    if (musiqueEnCours && musiqueEnCours.ch === ch) { musiqueEnCours.v = v; if (son.ac) piste(ch).volume(v * N.duck, d || 2); return; }
    if (musiqueEnCours) piste(musiqueEnCours.ch).arreter(d || 3);
    musiqueEnCours = ch ? { ch, v, nom } : null;
    if (ch && son.ac) piste(ch).jouer(v * N.duck, d || 3, 0);
  };
  N.ambiance = (nom, volume, d) => {
    const ch = nom && C.sons.ambiances[nom], v = volume === undefined ? 0.5 : volume;
    if (ambianceEnCours && ambianceEnCours.ch === ch) { ambianceEnCours.v = v; if (son.ac) piste(ch).volume(v, d || 2); return; }
    if (ambianceEnCours) piste(ambianceEnCours.ch).arreter(d || 3);
    ambianceEnCours = ch ? { ch, v } : null;
    if (ch && son.ac) piste(ch).jouer(v, d || 3);
  };
  N.duck = 1;   // la musique baisse pendant la voix
  /** boucles d'ambiance réglées chaque image par la zone (torche, ruisseau, cascade, rivière) : N.boucle(nom, volume) */
  const BOUCLES = {};
  N.boucle = (nom, v) => { BOUCLES[nom] = Math.max(BOUCLES[nom] || 0, v); };
  function majBoucles(dt) {
    if (fin && fin.direct && window.parent !== window) return;
    for (const nom of Object.keys(C.sons.ambiances)) {
      const v = BOUCLES[nom] || 0, P = PISTES[C.sons.ambiances[nom]];
      if (ambianceEnCours && ambianceEnCours.ch === C.sons.ambiances[nom]) continue;
      if (v > 0.005 && son.ac) { const p = piste(C.sons.ambiances[nom]); if (!p.joue || p.stop) p.jouer(v, 1.5); else p.volume(v, 0.6); }
      else if (P && P.joue && !P.stop) P.arreter(1.5);
    }
    for (const k in BOUCLES) delete BOUCLES[k];
  }
  let voixP = null;
  /** la voix féminine mystérieuse : volume 0..1 ; elle couvre un peu la musique */
  N.voix = (v) => { if (!son.ac) return; voixP = voixP || son.piste(C.sons.voix, {}); voixP.jouer(v, 0.6, 0); N.duckT = 14; };
  N.duckT = 0;
  function demarrerSons() {
    son.init(); son.preparerEchantillons && son.preparerEchantillons();
    if (musiqueEnCours && !piste(musiqueEnCours.ch).joue) piste(musiqueEnCours.ch).jouer(musiqueEnCours.v, 3, 0);
    if (ambianceEnCours && !piste(ambianceEnCours.ch).joue) piste(ambianceEnCours.ch).jouer(ambianceEnCours.v, 3);
  }
  E.auPremierGeste(demarrerSons);
  /** bruitage enregistré (bruitages.js), avec une petite variation */
  N.bruit = (nom, v, vit) => son.jouerEchantillon(nom, { volume: v === undefined ? 0.7 : v, vitesse: (vit || 1) * (0.94 + Math.random() * 0.12) });
  N.pas = (matiere) => { const n = { terre: 3, pierre: 3, bois: 3, eau: 3 }[matiere] ? matiere : 'terre'; N.bruit('pas ' + n + ' ' + (1 + Math.floor(Math.random() * 3)), n === 'eau' ? 0.45 : 0.35); };

  // ------------------------------------------------------------ héroïne
  const G = 2 * R.saut.hauteur / (R.saut.montee * R.saut.montee), V0 = G * R.saut.montee;
  const LH = 40, HH = R.taille * 0.9;
  N.G = G; N.V0 = V0; N.LH = LH; N.HH = HH;
  const boiteH = () => ({ x0: h.x - LH, x1: h.x + LH, y0: h.y - HH, y1: h.y });
  N.boiteH = boiteH;
  const recouvre = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  N.recouvre = recouvre;
  function creerHeroine(x) {
    const m = MOD.Roromanus.creer({ vue: 'profil', regard: 1 }); m.tourner('profil', 1);
    h = { m, ech: R.taille / m.m.hauteur, x, y: SOL, vx: 0, vy: 0, auSol: true, regard: 1, vie: R.vie, inv: 0, etat: 'libre', t: 0, coyote: 0, tampon: 0, repos: 0, clip: '', frappe: null,
      dernierCoup: -9, pas: 0, auto: null, prof: 0, rot: 0, liane: null, lianeCd: 0, ondeCd: 0, maxX: x, dans: null };
    clip('repos', {}, 0);
  }
  function clip(nom, p, f) { if (h.clip !== nom || p) { h.m.jouer(nom, p, f); h.clip = nom; } }
  N.clip = clip;
  N.libre = () => { h.etat = 'libre'; h.m.expression('neutre'); h.auto = null; clip('repos', {}, 0.2); };
  // 22 déc. (2) : les bandes noires du cinéma, pendant les grandes scènes (N.bandes(true) puis N.bandes(false))
  let cineB = 0, cineC = 0; N.bandes = (v) => { cineC = v ? 1 : 0; };
  N.cine = () => { h.etat = 'cine'; h.vx = 0; if (h.auSol && /marche|course|cours/.test(h.clip || '')) clip('repos', {}, 0.2); };   // 20 déc. : plus de marche sur place pendant les dialogues
  /** marche automatique jusqu'à x, puis f() */
  N.marcherVers = (x, f, o) => { h.etat = 'cine'; h.auto = { x, f, vite: o && o.vite }; };
  N.tourner = (d) => { h.regard = d; h.m.tourner('profil', d); };
  function blesser(src, k) {
    if (h.inv > 0 || h.etat === 'ko' || h.etat === 'cine' || fondu.apres || h.dieu) return false;
    h.vie -= k || 1; h.inv = R.invincible; coupVie = { t: 0 }; son.jouer('touchee'); cam.secouer(0.45); B.gel = 0.07;
    if (h.etat === 'liane') lacherLiane(false);
    const d = Math.sign(h.x - src) || -h.regard; h.vx = d * 430; h.vy = -480; h.auSol = false;
    if (h.vie <= 0) { h.etat = 'ko'; h.t = 0; clip('chute', {}, 0.05); h.m.expression('tristesse'); msg.dire(MS.perdu, 2.4); }
    else { h.etat = 'touche'; h.t = 0; clip('touche', {}, 0.04); h.m.expression('surprise'); }
    return true;
  }
  N.blesser = blesser;
  // ---- appuis : sol de la zone (Infinity dans un trou), plateformes (on monte dessus, on passe dessous), blocs (pleins)
  function yPlate(p, x) { return p.yA ? p.yA(x) : p.y; }
  function appui(x, demi, yAvant) {
    let s = Z.solA(x), q = null;
    for (const p of Z.plates) {
      if (p.inactif || !(x + demi > p.x0 && x - demi < p.x1)) continue;
      const y = yPlate(p, x); if (yAvant > y + (p.tolerance || 26) || (p.traversable && h.traverse > 0)) continue;
      if (y < s) { s = y; q = p; }
    }
    appui.p = q; return s;
  }
  N.appui = (x, yAvant) => appui(x, LH * 0.6, yAvant === undefined ? -1e9 : yAvant);
  function majHeroine(dt) {
    const m = h.m; h.t += dt; if (h.inv > 0) h.inv -= dt; if (h.lianeCd > 0) h.lianeCd -= dt; if (h.ondeCd > 0) h.ondeCd -= dt;
    const bloque = !!fondu.apres || !!fin || h.etat === 'cine' || gel || !!dialogue || !Z || Z.bloque;
    let g = bloque ? 0 : (E.tenu('droite') ? 1 : 0) - (E.tenu('gauche') ? 1 : 0);
    if (h.auto && !gel) {
      const dx = h.auto.x - h.x;
      if (Math.abs(dx) > 12) { g = Math.sign(dx); h.regard = g; m.tourner('profil', g); if (h.clip !== 'marche' && h.clip !== 'course') clip(h.auto.vite ? 'course' : 'marche'); m.parametres({ vitesse: Math.abs(h.vx) / h.ech }); }
      else { const f = h.auto.f; h.auto = null; h.vx = 0; if (h.etat !== 'cine' || !f) clip('repos', {}, 0.15); else clip('repos', {}, 0.15); if (f) f(); }
    }
    if (h.etat === 'liane') { majLiane(dt, bloque ? 0 : g); return; }
    if (h.etat === 'ko') { g = 0; if (h.t > 1.4 && !fondu.apres) reprendre(); }
    if (h.etat === 'touche' && h.t > 0.32) { h.etat = 'libre'; h.m.expression('neutre'); }
    if (h.etat === 'chute') { majChute(dt); return; }
    // --- la boîte du Soleil : F ouvre la boîte, l'onde de soleil éloigne les bêtes sans leur faire de mal
    h.ondeT = !bloque && etat.boite && E.appuye('boite') ? 0.5 : (h.ondeT || 0) - dt;
    if (!bloque && h.etat === 'libre' && h.ondeT > 0 && !(h.ondeCd > 0) && h.auSol) { h.ondeT = 0; h.inv = Math.max(h.inv, 0.6); m.tourner('profil', h.regard); h.repos = 0; h.etat = 'onde'; h.t = 0; h.lancee = false; clip('onde', {}, 0.05); son.jouer('enclenche'); }
    if (h.etat === 'onde') {
      g = 0; h.vx *= 0.8;
      if (h.t > 0.28 && !h.lancee) { h.lancee = true; h.ondeCd = R.onde.recharge; boite.lancer(h.x + h.regard * 120, h.y - 190, { rayon: R.onde.rayon }); son.jouer('onde'); cam.secouer(0.3); B.gel = 0.04; h.m.expression('fierte'); }
      if (h.t > 0.95) { h.etat = 'libre'; h.m.expression('neutre'); clip('repos', {}, 0.15); }
    }
    // --- coup de bâton
    if (!bloque && !['ko', 'touche', 'onde'].includes(h.etat) && E.appuye('frapper') && !(Z.pasDeCombat)) {
      if (h.etat !== 'frappe' || h.t > R.baton.recharge) {
        h.dernierCoup = temps; h.etat = 'frappe'; h.t = 0; h.frappe = { touches: new Set() }; m.tourner('profil', h.regard); h.repos = 0;
        clip('coup baton', {}, 0.03); son.jouer('baton'); if (h.auSol) h.vx = h.regard * 160;
      }
    }
    if (h.etat === 'frappe') { if (h.t > 0.13 && h.t < 0.22) toucher(); if (h.t > 0.42) h.etat = 'libre'; if (h.auSol) g = 0; }
    // --- déplacement (boue : plus lent ; profondeur : Z et S dans les grandes salles)
    const lent = Z.boue && Z.boue(h.x) && h.auSol ? R.boue : 1;
    const vmax = (h.auto ? (h.auto.vite ? R.course : R.marche * 0.85) : E.tenu('courir') ? R.course : R.marche) * lent, acc = h.auSol ? 3400 : 1900;
    if (h.assist > 0) { h.assist -= dt; if (h.auSol) h.assist = 0; }   // 20 déc. : lâcher de liane assisté, la trajectoire mène au champignon suivant
    else if (g && h.etat !== 'touche') { h.vx += Math.sign(g * vmax - h.vx) * Math.min(Math.abs(g * vmax - h.vx), acc * dt); if (h.etat === 'libre' || !h.auSol) h.regard = g; }
    else if (h.etat !== 'touche' && !(h.assist > 0)) { const f = h.auSol ? 3600 : 500; h.vx -= Math.sign(h.vx) * Math.min(Math.abs(h.vx), f * dt); }
    if (Z.profondeur && Z.profondeur(h.x) && !bloque && h.auSol) {
      const p = (E.tenu('haut') ? 1 : 0) - (E.tenu('bas') ? 1 : 0); h.prof = cl(h.prof + p * dt * 1.1, 0, 1);
      if (p && !g && Math.abs(h.vx) < 30) { h.pas += 160 * dt; if (h.clip !== 'marche') clip('marche'); m.parametres({ vitesse: 150 / h.ech }); if (m.vue !== (p > 0 ? 'dos' : 'face')) m.tourner(p > 0 ? 'dos' : 'face'); }   // 20 déc. : de dos quand elle monte, de face quand elle descend
      else if (g && m.vue !== 'profil') m.tourner('profil', g);
    } else if (h.prof > 0 && !(Z.profondeur && Z.profondeur(h.x))) h.prof = Math.max(0, h.prof - dt * 1.5);
    if (h.auSol) h.coyote = R.coyote; else h.coyote -= dt;
    if (!bloque && E.appuye('saut')) h.tampon = R.tampon; else h.tampon -= dt;
    if (h.tampon > 0 && h.coyote > 0 && (h.etat === 'libre' || h.etat === 'frappe')) {
      const ch = h.sur && h.sur.champignon ? h.sur : null;   // 20 déc. : on tient debout sur un chapeau ; on rebondit seulement si on saute
      h.vy = -V0 * (ch ? R.champignon : 1); h.auSol = false; h.coyote = 0; h.tampon = 0; h.etat = 'libre'; clip('saut', { etat: 'elan' }, 0.03); h.etatSaut = 'elan'; son.jouer('feuilles'); etat.sautes++;
      if (ch) { ch.ecrase = 1; h.rebond = true; son.jouer('elastique'); part.emettre('poussiere', h.x, h.y - 6, 10, { vitesse: 160, vie: 0.6, taille: 6, couleur: ch.spores || '#e8d9a8', gravite: 60 }); }
    }
    if (E.lache('saut') && h.vy < -300 && !h.rebond) h.vy *= 0.45;
    // passer sous une plateforme : flèche du bas
    const sur = h.auSol && appui.p;
    if (sur && sur.traversable && !bloque && E.appuye('bas') && !(Z.profondeur && Z.profondeur(h.x))) { h.traverse = 0.35; h.auSol = false; h.vy = 120; }
    if (h.traverse > 0) h.traverse -= dt;
    // --- physique
    const etaitSol = h.auSol, yAvant = h.y;
    if (h.etat !== 'cine' || h.auto) h.x += h.vx * dt;
    for (const p of Z.plates) if (p.solide && !p.inactif && h.y > yPlate(p, h.x) + 8 && h.x + LH > p.x0 && h.x - LH < p.x1 && h.y - HH < (p.bas === undefined ? 1e9 : p.bas)) { h.x = (h.x - h.vx * dt) < (p.x0 + p.x1) / 2 ? p.x0 - LH : p.x1 + LH; h.vx = 0; }
    h.x = cl(h.x, Z.x0 + 120, Z.x1 - 120);
    if (h.etat !== 'cine' || !h.auSol) { h.vy = Math.min(2600, h.vy + G * (h.vy > 0 ? R.saut.chute : 1) * (E.tenu('saut') && Math.abs(h.vy) < 240 && !(h.assist > 0) ? 0.5 : 1) * dt); h.y += h.vy * dt; }
    const s = appui(h.x, LH * 0.6, yAvant), p = appui.p;
    h.auSol = false;
    if (h.vy >= 0 && h.y >= s) { h.y = s; h.vy = 0; h.auSol = true; }
    else if (etaitSol && h.vy >= 0 && s - h.y < 50 && s < 1e8) { h.y = s; h.vy = 0; h.auSol = true; }
    h.sur = h.auSol ? p : null;
    if (h.auSol && p && p.champignon) {   // 20 déc. : un chapeau de champignon tient debout ; il s'écrase un peu quand on s'y pose
      if (!etaitSol) { p.ecrase = 1; son.jouer('elastique', 0.4); part.emettre('poussiere', h.x, h.y - 6, 6, { vitesse: 110, vie: 0.5, taille: 5, couleur: p.spores || '#e8d9a8', gravite: 60 }); }
      h.dernierChamp = p.cx;
    } else if (h.auSol && !(Z.trouEn && Z.trouEn(h.x))) h.dernierChamp = null;
    if (h.auSol) h.rebond = false;
    if (!etaitSol && h.auSol) {
      const mat = (p && p.matiere) || (Z.matiere ? Z.matiere(h.x) : 'terre');
      son.jouer('atterrit'); N.bruit('atterrit ' + (mat === 'eau' ? 'eau' : mat === 'bois' ? 'bois' : 'pierre'), 0.3);
      if (mat === 'eau' && EAU) EAU.rond(h.x, h.y, 0.8);
      part.emettre('poussiere', h.x, h.y - 4, 7, { vitesse: 140, angle: -Math.PI / 2, dispersion: 3, vie: 0.5, gravite: -20, couleur: Z.poussiere || '#8d8a63' });
    }
    // une liane à portée de main, en l'air : elle l'attrape
    if (!h.auSol && h.etat === 'libre' && Z.lianes && h.lianeCd <= 0) attraperLiane();
    // tombée dans un trou (ravin, marais, mare) : on perd une étoile et on reprend plus haut
    if (h.y > SOL + (Z.profTrou || 420) && h.etat !== 'chute') { const tr = Z.trouEn ? Z.trouEn(h.x) : null; tomber(tr); return; }
    if (Z.eauEn && !h.auSol && h.vy > 0 && h.etat !== 'chute') { const e = Z.eauEn(h.x); if (e && h.y > e.y + 20) { tomber(e); return; } }
    // --- animation
    if (h.etat === 'libre') {
      if (h.vx || g) m.tourner(h.dos ? 'dos' : 'profil', h.regard);
      if (!h.auSol) { const e = h.vy < 0 ? 'monte' : 'descend'; if (h.etatSaut !== e || h.clip !== 'saut') { clip('saut', { etat: e }, 0.1); h.etatSaut = e; } h.repos = 0; }
      else if (!etaitSol) { clip('saut', { etat: 'atterrit' }, 0.02); h.etatSaut = 'atterrit'; h.atterrit = 0.14; }
      else if (h.atterrit > 0) h.atterrit -= dt;
      else if (Math.abs(h.vx) > 25) {
        const n = Math.abs(h.vx) > R.marche + 40 ? 'course' : 'marche'; clip(n); m.parametres({ vitesse: Math.abs(h.vx) / h.ech }); h.repos = 0;
        h.pas += Math.abs(h.vx) * dt; if (h.pas > (n === 'course' ? 170 : 120)) { h.pas = 0; pas(); }
      } else if (!(Z.profondeur && Z.profondeur(h.x) && (E.tenu('haut') || E.tenu('bas')))) { h.repos += dt; if (h.clip !== 'repos') clip('repos', null, 0.2); }
      else if (h.pas > 120) { h.pas = 0; pas(); }
    }
    m.opacite = h.inv > 0 && h.etat !== 'ko' ? (Math.floor(h.inv * 14) % 2 ? 0.35 : 1) : 1;
    m.maj(dt);
    h.maxX = Math.max(h.maxX, h.x);
    if (!bloque && h.auSol && h.etat === 'libre' && (Z.profondeur && Z.profondeur(h.x) ? E.appuye('examiner') : E.appuye('agir'))) { if (Z.agir) Z.agir(); }
  }
  function pas() {
    const p = h.sur, mat = (p && p.matiere) || (Z.matiere ? Z.matiere(h.x) : 'terre');
    N.pas(mat); if (mat === 'eau' && EAU) { EAU.rond(h.x + h.regard * 20, h.y, 0.45); part.emettre('poussiere', h.x, h.y - 4, 4, { vitesse: 120, vie: 0.35, taille: 4, couleur: 'rgba(200,230,240,0.8)', gravite: 500 }); }
    else if (Z.boue && Z.boue(h.x)) { part.emettre('poussiere', h.x, h.y - 2, 5, { vitesse: 90, vie: 0.5, taille: 6, couleur: '#4a3b26', gravite: 600 }); N.bruit('pas eau ' + (1 + Math.floor(Math.random() * 3)), 0.35, 0.75); }
    else son.jouer('feuilles');
  }
  function toucher() {
    const d = h.regard, P = R.baton;
    const zone = { x0: Math.min(h.x + d * 20, h.x + d * P.portee), x1: Math.max(h.x + d * 20, h.x + d * P.portee), y0: h.y - HH * 1.05, y1: h.y - 10 };
    for (const e of Z.ennemis || []) {
      if (!e.actif || !e.actif() || h.frappe.touches.has(e) || !recouvre(zone, e.boite())) continue;
      h.frappe.touches.add(e); B.gel = 0.06; cam.secouer(0.2);
      const b = e.boite(); part.emettre('etincelle', (b.x0 + b.x1) / 2 - d * 30, (b.y0 + b.y1) / 2, 8, { vitesse: 480, vie: 0.25, couleur: '#ffe2a8', gravite: 0 });
      e.frapper(d, h);
    }
    if (Z.frappe) Z.frappe(zone, d);
  }
  N.toucherZone = toucher;
  // ---- lianes : pendule ; les flèches donnent de l'élan, Espace lâche (et la lance), flèche du bas la fait descendre
  function attraperLiane() {
    const mx = h.x, my = h.y - HH * 0.95;
    for (const l of Z.lianes) {
      const bx = l.x + Math.sin(l.ang) * l.L, by = l.y0 + Math.cos(l.ang) * l.L;
      // distance de la main au segment (attache → bout)
      const vx = bx - l.x, vy = by - l.y0, u = cl(((mx - l.x) * vx + (my - l.y0) * vy) / (vx * vx + vy * vy), 0, 1), px = l.x + vx * u, py = l.y0 + vy * u;
      if (u < 0.3 || Math.hypot(mx - px, my - py) > 135) continue;   // 20 déc. : prise plus large
      const r = cl(Math.hypot(mx - l.x, my - l.y0), l.L * 0.5, l.L), th = Math.atan2(mx - l.x, my - l.y0);
      h.etat = 'liane'; h.liane = l; l.r = r; l.th = th; l.om = (h.vx * Math.cos(th) - h.vy * Math.sin(th)) / r; l.prise = true;
      h.vx = h.vy = 0; h.auSol = false; clip('liane', { elan: 0 }, 0.06); son.jouer('feuilles'); N.bruit('atterrit bois', 0.2, 1.3);
      if (!etat.astuceLiane) { etat.astuceLiane = true; msg.dire(MS.liane, 4); }
      return;
    }
  }
  function majLiane(dt, g) {
    const l = h.liane, Rg = R.liane, m = h.m;
    l.om += (-(Rg.gravite / l.r) * Math.sin(l.th) + g * Rg.elan * (Math.cos(l.th) > 0.2 ? 1 : 0)) * dt; l.om *= Math.max(0, 1 - dt * 0.25);
    l.om = cl(l.om, -3.2, 3.2); l.th = cl(l.th + l.om * dt, -1.25, 1.25); l.ang = l.th;
    const hx = l.x + Math.sin(l.th) * l.r, hy = l.y0 + Math.cos(l.th) * l.r;
    h.x = hx + Math.sin(l.th) * HH * 0.95; h.y = hy + Math.cos(l.th) * HH * 0.95; h.rot = -l.th; h.main = [hx, hy];
    if (g) h.regard = g; else if (Math.abs(l.om) > 0.3) h.regard = Math.sign(l.om * Math.cos(l.th)) || h.regard;
    m.tourner('profil', h.regard); m.parametres({ elan: cl(l.om / 2.5, -1, 1) * h.regard });
    m.maj(dt);
    if (!gel && !dialogue && (E.appuye('saut') || E.appuye('bas'))) lacherLiane(E.appuye('saut'));
  }
  function lacherLiane(lance) {
    const l = h.liane; if (!l) return;
    const v = l.om * l.r * (lance ? R.liane.lacher : 0.6);
    h.vx = v * Math.cos(l.th); h.vy = -v * Math.sin(l.th) - (lance ? 420 : 0);
    if (lance && Math.abs(h.vx) < 200) h.vx = h.regard * 260;
    if (lance) visee(Math.sign(h.vx) || h.regard);
    h.etat = 'libre'; h.liane = null; h.rot = 0; h.lianeCd = 0.45; l.prise = false; h.etatSaut = null;
    clip('saut', { etat: 'monte' }, 0.08); son.jouer('feuilles');
  }
  /** 20 déc. : lâcher assisté. On cherche le chapeau suivant dans le sens du lâcher et on règle la vitesse
      pour s'y poser au milieu (même physique que le jeu : montée G, descente G × chute). */
  function visee(dir) {
    const cs = (Z.champis || []).map(c => c.p).filter(p => (p.cx - h.x) * dir > 160 && Math.abs(p.cx - h.x) < 1700).sort((a, b) => Math.abs(a.cx - h.x) - Math.abs(b.cx - h.x));
    const p = cs[0]; if (!p) return;
    const dx = p.cx - h.x, vx = dir * cl(Math.abs(dx) / 0.7, 600, 1250), T = Math.abs(dx / vx), ty = p.y - 2;
    const yA = (vy) => { let y = h.y, v = vy; for (let t = 0; t < T; t += 1 / 240) { v = Math.min(2600, v + G * (v > 0 ? R.saut.chute : 1) / 240); y += v / 240; } return { y, v }; };
    let a = -2800, b = 400;
    for (let i = 0; i < 30; i++) { const m2 = (a + b) / 2, r = yA(m2); if (r.y > ty) b = m2; else a = m2; }
    const vy = (a + b) / 2; if (yA(vy).v < 0) return;   // on doit arriver en descendant sur le chapeau
    h.vx = vx; h.vy = vy; h.assist = T + 0.25; h.regard = dir;
  }
  // ---- chute dans un trou
  function tomber(tr) {
    h.etat = 'chute'; h.t = 0; h.vx *= 0.3; etat.chutes++; h.assist = 0;
    const tz = Z.trouEn ? Z.trouEn(h.x) : null; h.chuteDouce = !!(tz && tz.fond === 'marais');   // 20 déc. : le marais des champignons ne coûte pas d'étoile
    const eau = tr && tr.eau;
    if (eau) { N.bruit('eclaboussure', 0.8); EAU && EAU.rond(h.x, tr.y, 1.6); part.emettre('poussiere', h.x, tr.y, 22, { vitesse: 420, angle: -Math.PI / 2, dispersion: 1.6, vie: 0.8, taille: 7, couleur: tr.couleur || 'rgba(190,220,215,0.9)', gravite: 1400 }); h.eau = tr.y; }
    else { son.jouer('touchee'); h.eau = null; }
    cam.secouer(0.3); h.m.expression('peur');
  }
  function majChute(dt) {
    if (h.eau) { h.y = Math.min(h.y + 260 * dt, h.eau + 260); h.vx *= 0.9; } else { h.vy = Math.min(2600, h.vy + G * dt); h.y += h.vy * dt; }
    h.m.maj(dt);
    if (h.t > (h.eau ? (h.chuteDouce ? 0.45 : 0.7) : 0.45) && !fondu.apres) {
      fondu = { a: fondu.a, cible: 1, vitesse: h.chuteDouce ? 5 : 3, apres: () => {
        if (!h.chuteDouce) { h.vie -= R.chute; coupVie = { t: 0 }; }
        if (h.vie <= 0) h.vie = R.vie;   // dernière étoile : on reprend au point de reprise avec toutes les étoiles
        const x = h.chuteDouce && h.dernierChamp ? h.dernierChamp : Z.reprise ? Z.reprise(h.x) : etat.reprise.x;
        placerHeroine(x); h.inv = 1.2; msg.dire(MS.chute, 2.2);
      } };
    }
  }
  function placerHeroine(x) {
    h.x = x; h.vx = 0; h.vy = 0; h.etat = 'libre'; h.liane = null; h.rot = 0; h.auto = null; h.eau = null; h.y = appui(x, LH * 0.6, -1e9); if (h.y > 1e8) h.y = SOL;
    h.m.expression('neutre'); clip('repos', {}, 0); N.cadrer();
  }
  N.placerHeroine = placerHeroine;
  function reprendre() {
    fondu = { a: fondu.a, cible: 1, vitesse: 2.5, apres: () => { h.vie = R.vie; placerHeroine(Z.reprise ? Z.reprise(h.x) : etat.reprise.x); if (Z.reprendre) Z.reprendre(); } };
  }

  // ------------------------------------------------------------ Nomène : elle suit Roromanus (après la fontaine), aide contre les bêtes, éclaire un peu
  let fee = null;
  function creerFee(x, y) {
    const m = MOD.Nomene.creer({ vue: 'profil', regard: -1 }); m.tourner('profil', -1); m.jouer('fee vole', {}, 0);
    fee = { m, ech: R.fee.taille / m.m.hauteur, x, y, vx: 0, vy: 0, etat: 'cine', cd: 2, t: 0, alpha: 1, vue: 'profil', regard: -1, cible: null, parle: false, lueur: 1 };
    return fee;
  }
  N.creerFee = creerFee;
  Object.defineProperty(N, 'fee', { get: () => fee, set: (v) => { fee = v; } });
  function majFee(dt) {
    const f = fee; if (!f || f.etat === 'parti') return;
    f.t += dt; if (f.cd > 0) f.cd -= dt;
    if (f.etat === 'suit') {
      // elle vole juste derrière l'épaule, un peu plus haut ; elle se rapproche dans le noir
      const cote = -h.regard, tx = h.x + cote * (Z && Z.sombre ? 120 : 160), ty = h.y - HH * 0.98 - 40 + Math.sin(f.t * 2.1) * 18 - (h.prof || 0) * 220;
      const k = 1 - Math.exp(-dt * 4.5); f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
      f.regard = Math.abs(h.vx) > 40 ? Math.sign(h.vx) : h.regard;
      if (f.vue !== 'profil' || f.m.regard !== f.regard) { f.vue = 'profil'; f.m.tourner('profil', f.regard); }
      // aide : une bête hostile trop près → elle l'éblouit (les bêtes fuient, les squelettes vacillent)
      if (f.cd <= 0 && Z && Z.ennemis && !gel && !dialogue) {
        const cibles = Z.ennemis.filter(e => e.actif && e.actif() && e.hostile && e.effraie && Math.abs(e.x - h.x) < R.nomene.portee);
        if (cibles.length) { const e = cibles.sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; f.cible = e; f.etat = 'aide'; f.t2 = 0; f.m.jouer('fee magie', {}, 0.05); f.regard = Math.sign(e.x - f.x) || 1; f.m.tourner('profil', f.regard); }
      }
    } else if (f.etat === 'aide') {
      f.t2 += dt; const e = f.cible, b = e.boite(), tx = (b.x0 + b.x1) / 2 - f.regard * 180, ty = b.y0 - 60;
      const k = 1 - Math.exp(-dt * 6); f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
      if (f.t2 > 0.25 && !f.lance) {
        f.lance = true; N.bruit('voix fae', 0.35, 1.2); son.jouer('mineral');
        part.emettre('etincelle', (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 18, { vitesse: 520, vie: 0.5, couleur: '#fff2b0', gravite: 0 });
        f.rayon = { x0: f.x + f.regard * 40, y0: f.y - 30, x1: (b.x0 + b.x1) / 2, y1: (b.y0 + b.y1) / 2, t: 0 };
        e.effraie(f);
      }
      if (f.t2 > 0.7) { f.etat = 'suit'; f.lance = false; f.cd = R.nomene.aide; f.m.jouer('fee vole', {}, 0.2); }
    } else if (f.etat === 'cine' && f.cible && f.cible.x !== undefined) {   // déplacement commandé par une scène
      const k = 1 - Math.exp(-dt * (f.cible.vitesse || 3)); f.x += (f.cible.x - f.x) * k; f.y += (f.cible.y - f.y) * k;
    }
    if (f.rayon) { f.rayon.t += dt; if (f.rayon.t > 0.35) f.rayon = null; }
    f.m.parametres({ battement: f.etat === 'aide' ? 34 : 26 });
    f.m.maj(dt);
  }
  N.dessinerFee = function () {
    const f = fee; if (!f || f.etat === 'parti' || f.alpha <= 0) return;
    const sx = cam.sx(f.x), sy = cam.sy(f.y), k = 1 - (f.prof || 0) * 0.25;
    // halo doré autour d'elle (plus fort dans le noir)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const p = 0.8 + 0.2 * Math.sin(f.t * 3), r = (Z && Z.sombre ? 170 : 110) * k;
    const gr = ctx.createRadialGradient(sx, sy - 70 * k, 0, sx, sy - 70 * k, r); gr.addColorStop(0, `rgba(255,236,170,${(0.35 * p * f.alpha * f.lueur).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = gr; ctx.fillRect(sx - r, sy - 70 * k - r, r * 2, r * 2); ctx.restore();
    f.m.dessiner(ctx, sx, sy, f.ech * k, { opacite: f.alpha, base: N.base() });
    // poussière de fée qui tombe de ses ailes
    if (Math.random() < 0.3 && f.alpha > 0.5) part.emettre('etincelle', f.x + (Math.random() - 0.5) * 40, f.y - 60 * k, 1, { vitesse: 30, angle: Math.PI / 2, dispersion: 1, vie: 0.7, couleur: '#ffe9a0', gravite: 60 });
    if (f.rayon) { const u = f.rayon.t / 0.35; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,240,180,${1 - u})`; ctx.lineWidth = 10 * (1 - u) + 2; ctx.beginPath(); ctx.moveTo(cam.sx(f.rayon.x0), cam.sy(f.rayon.y0)); ctx.lineTo(cam.sx(f.rayon.x1), cam.sy(f.rayon.y1)); ctx.stroke(); ctx.restore(); }
    const t = N.pt(f.m, 'tete'); f.tete = t ? [t[0], t[1] - 40 * k] : [sx, sy - 150];
    if (Z && Z.sombre) LUM.ajouter(sx * cam.z, sy * cam.z, 520 * cam.z, 0.5 * f.alpha * f.lueur, 'rgba(255,214,130,0.13)');
  };

  // ------------------------------------------------------------ dialogues : bulles au-dessus des têtes, choix cliquables
  const STYLE = { R: 'papier', N: 'beige', P: 'terre' };
  N.orateurs = {};   // N.orateurs.P = () => [x, y] (pointe de la bulle, écran)
  function dialoguer(nom, apres, vars) {
    dialogue = { liste: C.dialogues[nom].slice(), i: 0, vars: vars || {}, apres, ligne: null, attente: false };
    if (h.etat !== 'liane') { h.etat = 'cine'; h.vx = 0; }
    suivante();
  }
  N.dialoguer = dialoguer;
  const remplir = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] === undefined ? '' : v[k]).replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  N.remplir = remplir;
  function suivante() {
    const D = dialogue; if (!D) return;
    if (D.i >= D.liste.length) { dialogue = null; if (fee) fee.parle = false; const f = D.apres; if (f) f(); return; }
    const it = D.liste[D.i++];
    if (fee) fee.parle = false;
    if (Array.isArray(it)) {
      if (D.saute) { suivante(); return; }   // M : on passe les répliques jusqu'au prochain choix
      const [qui, t, o] = it, morceaux = couperLongue(remplir(t, D.vars)), texte = morceaux[0];
      if (morceaux.length > 1) D.liste.splice(D.i, 0, ...morceaux.slice(1).map(m => [qui, m, { deja: true, expression: o && o.expression }]));
      D.ligne = { qui, texte, t: 0, n: 0, fin: false, blip: 0 };
      if (qui === 'R') { if (o && o.expression) h.m.expression(expr(o.expression)); h.m.dire(texte.replace(/[…?!.]/g, ' '), texte.length / 34); if (h.clip === 'repos' && h.etat === 'cine') clip('parle', {}, 0.2); }
      else { if (h.clip === 'parle') clip('repos', {}, 0.2); if (qui === 'N' && fee) { fee.parle = true; if (fee.etat === 'cine' || fee.etat === 'suit') fee.m.jouer('fee parle', {}, 0.2); } }
      if (Z && Z.orateur) Z.orateur(qui);
    } else if (it.action) { D.ligne = null; D.attente = true; const f = (Z && Z.actions && Z.actions[it.action]) || ACTIONS[it.action]; f(() => { D.attente = false; suivante(); }); }
    else if (it.choix) { D.ligne = null; D.saute = false; choix = { liste: it.choix, Q: UI.choix(it.choix.map(c => c[0]), { son }) }; }
    else if (it.aller) { D.liste = C.dialogues[it.aller].slice(); D.i = 0; suivante(); }
    else if (it.pause && D.saute) suivante();
    else if (it.pensee && D.saute) suivante();
    else if (it.pause) { D.ligne = null; D.attente = true; plusTard(it.pause, () => { D.attente = false; suivante(); }); }
    else if (it.pensee) { D.ligne = null; pense.dire(PE[it.pensee], { expression: 'doute', apres: suivante }); }
    else suivante();
  }
  function couperLongue(t) {
    if (t.length <= 96) return [t];
    const coupes = [], re = /[.!?…]+ /g; let mm;
    while ((mm = re.exec(t))) coupes.push(mm.index + mm[0].length);
    const mil = t.length / 2; let k = -1;
    for (const c of coupes) if (c > 24 && t.length - c > 24 && (k < 0 || Math.abs(c - mil) < Math.abs(k - mil))) k = c;
    return k < 0 ? [t] : [t.slice(0, k).trim(), ...couperLongue(t.slice(k).trim())];
  }
  function blip(L) {
    if (L.qui === 'R') son.jouer('blip');
    else if (L.qui === 'N') N.bruit(/\?/.test(L.texte) ? 'voix fae question' : 'voix fae', 0.28, 1.05 + Math.random() * 0.1);
    else if (L.qui === 'P') N.bruit(/\?/.test(L.texte) ? 'peddler question' : 'peddler', 0.3, 0.92);
  }
  function majDialogue(dt) {
    if (dialogue && !choix && E.appuye('passer') && !dialogue.saute) { dialogue.saute = true; son.jouer('page'); if (fee) fee.parle = false; h.m.labiale = null; if (dialogue.ligne) { dialogue.ligne = null; suivante(); } return; }
    if (choix) {
      const k = choix.Q.maj(dt, E);
      if (k >= 0) { const suite = choix.liste[k][1]; choix = null; dialogue.liste = C.dialogues[suite].slice(); dialogue.i = 0; suivante(); }
      return;
    }
    const L = dialogue && dialogue.ligne; if (!L) return;
    L.t += dt;
    const total = L.texte.length, avant = Math.floor(L.n);
    if (L.t > 0.18) L.n = Math.min(total, L.n + dt * (L.qui === 'P' ? 30 : 40) * (/[.…,?!]/.test(L.texte[Math.floor(L.n)] || '') ? 0.35 : 1));
    if (Math.floor(L.n) > avant) { const c = L.texte[Math.floor(L.n) - 1]; if (c && c !== ' ' && (L.blip++ % (L.qui === 'R' ? 2 : 4) === 0)) blip(L); }
    if (L.n >= total) L.fin = true;
    if (L.t > 0.25 && (E.appuye('agir') || E.appuye('saut') || E.appuye('frapper') || E.appuye('examiner'))) {
      if (!L.fin) { L.n = total; L.fin = true; h.m.labiale = null; } else { son.jouer('page'); suivante(); }
    }
  }
  /** réplique qui s'affiche sans arrêter le jeu (pendant le combat contre l'ours) */
  let repl = null;
  N.replique = (qui, texte, duree) => { repl = { qui, texte: remplir(texte, {}), t: 0, n: 0, duree: duree || Math.max(2.6, texte.length / 16) }; if (qui === 'R') { h.m.dire(texte.replace(/[…?!.]/g, ' '), texte.length / 34); } };
  Object.defineProperty(N, 'repl', { get: () => repl });
  const ACTIONS = {};   // actions communes (les zones ont les leurs : Z.actions)

  /** petit fondu au noir pendant lequel f() change quelque chose (un saut dans le temps) */
  N.fondre = (f, v) => { if (fondu.apres || fin) return false; fondu = { a: fondu.a, cible: 1, vitesse: v || 3, apres: () => { f(); } }; return true; };
  // ------------------------------------------------------------ zones : chargement, entrée, passage (fondu au noir ou au blanc)
  const FAB = window.ZONES_33;
  async function ouvrirZone(nom, x) {
    if (Z && Z.sortir) Z.sortir(); cineC = 0;
    Z = FAB[nom](N); zoneNom = nom;
    if (Z.charger) await Z.charger();
    if (!h) creerHeroine(x);
    placerHeroine(x); h.maxX = x; h.prof = 0;
    if (Z.entrer) Z.entrer(x);
    etat.reprise = { zone: nom, x };
    N.cadrer();
  }
  /** passe à une autre zone : fondu (noir, ou blanc avec o.blanc), chargement pendant le noir, puis la zone s'ouvre */
  N.allerZone = (nom, x, o) => {
    o = o || {}; h.etat = 'cine'; h.vx = 0;
    fondu = { a: fondu.a, cible: 1, vitesse: o.vitesse || 0.8, blanc: !!o.blanc, apres: () => ouvrirZone(nom, x === undefined ? C.zones[nom].depart : x).then(() => { fondu.blanc = !!o.blancRetour; }) };
  };
  N.cadrer = () => { if (!Z) return; const c = (Z.camera && Z.camera(0)) || {}, z = c.z || 1; cam.cadrer(c.cx === undefined ? h.x + h.regard * 180 / z : c.cx, c.bas || H, z, { x0: Z.x0, x1: Z.x1 }); };
  N.cameraSuivre = (dt, o) => {
    o = o || {}; const z = o.z || 1, cx = o.cx === undefined ? h.x + h.regard * 180 / z : o.cx;
    cam.suivre(dt, cx, o.bas || H, z, { x0: Z.x0, x1: Z.x1 }, o.duree || 0.35, o.dureeZ || 0.9);
  };
  /** transformations de dessin : le monde (positions avec cam.sx, cam.sy), et la forêt (qui ne lit que cam.x) */
  N.monde = () => ctx.setTransform(cam.z, 0, 0, cam.z, 0, 0);
  N.foretT = () => ctx.setTransform(cam.z, 0, 0, cam.z, cam.ox * cam.z, (cam.oy - cam.y) * cam.z);
  N.ecran = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
  N.vis = (x0, x1) => x1 >= cam.x - 120 && x0 <= cam.x + W / cam.z + 120;
  /** pose une image du kit, le milieu du bas en (x, yBase) du monde, hauteur hh ; o.miroir, o.alpha, o.rot, o.sombre (0..1), o.pivot */
  const SOMBRES = new Map();
  N.poser = (nom, x, yBase, hh, o) => {
    o = o || {}; let im = IMG[nom] || (F1 && F1.IMG[nom]); if (!im) return null; const w = hh * im.width / im.height;
    if (!N.vis(x - w, x + w)) return null;
    if (o.sombre) { const cle = nom + '|' + o.sombre + '|' + (o.teinte || ''); if (!SOMBRES.has(cle)) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.teinte || `rgba(10,16,12,${o.sombre})`; g.globalAlpha = o.teinte ? o.sombre : 1; g.fillRect(0, 0, c.width, c.height); SOMBRES.set(cle, c); } im = SOMBRES.get(cle); }
    const X = cam.sx(x), Y = cam.sy(yBase);
    ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    ctx.translate(X, Y); if (o.rot) ctx.rotate(o.rot); if (o.miroir) ctx.scale(-1, 1);
    ctx.drawImage(im, -w * (o.ax === undefined ? 0.5 : o.ax), -hh * (o.ay === undefined ? 1 : o.ay), w, hh); ctx.restore();
    return [X - w / 2, Y - hh, w, hh];
  };

  // ------------------------------------------------------------ dessin des personnages (appelé par la zone, à sa place dans les plans)
  /** base de dessin d'une marionnette dessinée directement (sans F.acteur) : le zoom de la caméra ; N.pt la ramène aux coordonnées de cam.sx */
  N.base = () => [cam.z, 0, 0, cam.z, 0, 0];
  N.pt = (m, id, l) => { const p = m.pointEcran(id, l); return p ? [p[0] / cam.z, p[1] / cam.z] : null; };
  function cadre(m, o, ids) {
    o = o || { ox: 0, oy: 0, k: cam.z }; const k = o.k || 1;
    const info = m._info; if (!info) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const id of ids || Object.keys(info.parts)) {
      const p = info.parts[id]; if (!p || p.type === 'main') continue;
      for (const [u, v] of [[p.x, p.y], [p.x + p.w, p.y], [p.x, p.y + p.h], [p.x + p.w, p.y + p.h]]) {
        const q = m.pointEcran(id, [u - p.pivot[0], v - p.pivot[1]]); if (!q) continue;
        const qx = q[0] / k + o.ox, qy = q[1] / k + o.oy; x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
    }
    return x0 < x1 ? { x0, y0, x1, y1 } : null;
  }
  N.cadre = cadre;
  /** l'héroïne : fondue dans la lumière de la zone (Z.acteur), avec son bâton et, dans le noir, sa torche */
  N.dessinerHeroine = function () {
    if (h.cache) return;
    const k = 1 - (h.prof || 0) * 0.25, yp = h.y - (h.prof || 0) * 220;
    const sx = cam.sx(h.x), sy = cam.sy(yp), sup = h.etat === 'liane' ? 1e9 : appui(h.x, LH * 0.6, h.y), ks = sup > 1e8 ? 0 : cl(1 - (sup - h.y) / 400, 0.35, 1);
    if (ks > 0 && !h.eau) N.ombre(sx, cam.sy(sup - (h.prof || 0) * 220), 150 * ks * k, 0.9 * ks);
    const dessin = (g, base) => {
      let b = base; kb = Math.hypot(base[0], base[1]);
      if (h.rot) { const hx = cam.sx(h.main[0]), hy = cam.sy(h.main[1]), c = Math.cos(h.rot), s = Math.sin(h.rot); const M = [c, s, -s, c, hx - c * hx + s * hy, hy - s * hx - c * hy]; b = mulM(base, M); }
      if (h.eau) { g.save(); g.beginPath(); g.rect(-5000, -5000, 10000, cam.sy(h.eau) + 5000 + base[5]); g.clip(); }
      const avant = {};
      h.m.main('D', batonVisible() ? 'poing cote' : null); h.m.main('G', etat.torche && Z && Z.torche ? 'poing cote' : null);
      if (batonVisible()) avant['main D'] = (gg, paume, poignet) => dessinerBaton(gg, kb, paume);
      if (etat.torche && Z && Z.torche) avant['main G'] = (gg, paume, poignet) => dessinerTorche(gg, kb, paume); else h.flamme = null;
      h.m.dessiner(g, sx, sy, h.ech * k, { base: b, avant });
      if (h.eau) g.restore();
    };
    let kb = 1;
    const o = Z.acteur ? Z.acteur(dessin, sx, sy, h) : (dessin(ctx, N.base()), { ox: 0, oy: 0, k: cam.z });
    const ko = o.k || 1, pc = (p) => (p ? [p[0] / ko + o.ox, p[1] / ko + o.oy] : null);
    h.tete = pc(h.m.pointEcran('tete')) || [sx, sy - 300];
    h.mainEcran = pc(h.m.pointEcran('main D'));
    h.cadreTete = cadre(h.m, o, ['tete']);
    if (etat.torche && Z && Z.torche && h.flamme) {   // la flamme (après le personnage) et sa lumière
      const [fx, fy] = pc(h.flamme); J2D.flamme(ctx, fx, fy, 22 * k, temps, 1.7);
      const fl = 0.92 + 0.08 * Math.sin(temps * 17) * Math.sin(temps * 6.3);
      LUM.ajouter(fx * cam.z, fy * cam.z, (Z.rayonTorche || 1250) * fl * cam.z, 1, 'rgba(255,150,60,0.42)');
      if (Math.random() < 0.25) part.emettre('etincelle', (fx / 1) / 1 + cam.x - cam.ox, fy + cam.y - cam.oy - 10, 1, { vitesse: 80, angle: -Math.PI / 2, dispersion: 0.8, vie: 0.6, couleur: '#ffb050', gravite: -60 });
    }
  };
  function mulM(m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; }
  // 20 déc. : le bâton n'apparaît que pendant le coup (touche A), tenu dans la paume ; la torche aussi est tenue dans la paume
  function batonVisible() { return etat.baton && (h.etat === 'frappe' || temps - (h.dernierCoup || -9) < 0.5) && h.etat !== 'onde' && h.etat !== 'liane'; }
  function dessinerBaton(g, kb, paume) {
    const m = h.m, p1 = m.pointEcran('avant bras D'), p2 = m.pointEcran('main D'); if (!p1 || !p2) return;
    const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) - 0.6 * h.regard, b = F1.IMG.baton, L = 215 * (1 - (h.prof || 0) * 0.25) * (kb || 1), w = L * b.width / b.height;
    const vu = cl((temps - (h.dernierCoup || 0)) / 0.06, 0, 1) * cl((h.dernierCoup + 0.5 - temps) / 0.12, 0, 1);   // apparaît et disparaît vite
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= vu; g.translate(paume[0], paume[1]); g.rotate(ang - Math.PI / 2); g.drawImage(b, -w / 2, -L * 0.3, w, L);
  }
  function dessinerTorche(g, kb, paume) {   // la torche, tenue dans l'autre main, levée devant elle
    const m = h.m, p1 = m.pointEcran('avant bras G'), p2 = m.pointEcran('main G'); if (!p1 || !p2) { h.flamme = null; return; }
    const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), T = IMG.torche, L = 170 * (1 - (h.prof || 0) * 0.25) * (kb || 1), w = L * T.width / T.height;
    const a = -Math.PI / 2 + cl(ang + Math.PI / 2, -0.5, 0.5) * 0.4 + h.regard * 0.18;   // reste à peu près droite, suit un peu le bras
    g.setTransform(1, 0, 0, 1, 0, 0); g.translate(paume[0], paume[1]); g.rotate(a + Math.PI / 2); g.drawImage(T, -w / 2, -L * 0.7, w, L);
    h.flamme = [paume[0] + Math.cos(a) * L * 0.72, paume[1] + Math.sin(a) * L * 0.72];
  }
  N.ombre = (x, y, w, a) => { if (F1) F1.ombre(x, y, w, a); };

  // ------------------------------------------------------------ fin du niveau
  N.terminer = function (o) {
    o = o || {}; h.etat = 'cine';
    if (o.direct) {
      fin = { t: 0, direct: true };
      if (window.parent !== window) { for (const k in PISTES) if (PISTES[k].joue) PISTES[k].arreter(1.3); if (voixP) voixP.arreter(1.3); musiqueEnCours = ambianceEnCours = null; if (son.ac && son.maitre) son.maitre.gain.setTargetAtTime(0, son.ac.currentTime, 0.35); }   // ses sons s'éteignent sous le début du film
      J2D.message({ cadeau: 'fin' }); return;
    }   // 23 déc. : pas de fondu, la vidéo part exactement de cette image
    son.jouer('eclat');
    fondu = { a: fondu.a, cible: 1, vitesse: o.vitesse || 0.5, blanc: o.blanc !== false, apres: () => { fin = { t: 0 }; J2D.message({ cadeau: 'fin' }); } };
  };
  N.artefact = function () {
    etat.artefact = true; etat.artefacts++; son.jouer('artefact'); J2D.message({ cadeau: 'artefact', nom: C.artefact.nom });
    try { const o = JSON.parse(localStorage.getItem('cadeau-noel-objets') || '{}'); o.secondaire2 = true; localStorage.setItem('cadeau-noel-objets', JSON.stringify(o)); } catch (e) { /* rien */ }
  };

  // ------------------------------------------------------------ mise à jour
  // 22 déc. (2) : M pendant une scène filmée (bandes noires) : elle se déroule en accéléré jusqu'au bout, ou jusqu'au prochain texte
  let rapide = false; const texteLa = () => pense.active || !!choix || !!(dialogue && dialogue.ligne) || !!fondu.apres || !!fin;
  function maj(dt) {
    if (cineC && !texteLa() && E.appuye('passer')) rapide = true;
    majUn(dt); if (B.enPause) return;
    for (let i = 0; i < 7 && rapide; i++) { if (!cineC || texteLa()) { rapide = false; break; } majUn(dt); }
    if (rapide && (!cineC || texteLa())) rapide = false;
  }
  function majUn(dt) {
    temps += dt;
    if (E.appuye('pause') && !fin && !(intro && !intro.fini)) { menu.ouvrir(); B.enPause = true; son.pausePistes(true); return; }
    if (!B.enPause && son.ac) son.pausePistes(false);
    if (son.ac && musiqueEnCours && !piste(musiqueEnCours.ch).joue && !fin) demarrerSons();
    gel = pense.active || !!(intro && !intro.fini);
    if (intro && !intro.fini) intro.maj(dt, E); else pense.maj(dt, E);
    if (!gel) {
      if (aide > 0) aide -= dt;
      for (const m of minuteries.splice(0)) { m.t -= dt; if (m.t <= 0) m.f(); else minuteries.push(m); }
      if (dialogue) majDialogue(dt);
    }
    if (E.appuye('aide')) aide = aide > 0 ? 0 : 999;
    if (E.appuye('son') && !E.appuye('passer')) son.basculer();
    if (fin) { fin.t += dt; if (E.appuye('rejouer')) location.reload(); }
    if (Z && h) {
      majHeroine(dt);
      majFee(dt);
      if (Z.maj) Z.maj(dt, gel);
      for (const e of Z.ennemis || []) if (!gel) e.maj(dt); else e.maj(dt * 0.0);
      boite.maj(dt, (o, r0, r1) => { for (const e of Z.ennemis || []) if (e.actif && e.actif() && e.onde && !o.touches.has(e)) { const b = e.boite(); if (Math.hypot((b.x0 + b.x1) / 2 - o.x, (b.y0 + b.y1) / 2 - o.y) < r1 + 60) { o.touches.add(e); e.onde(o); } } if (Z.onde) Z.onde(o, r1); });
      if (repl) { repl.t += dt; repl.n = Math.min(repl.texte.length, repl.n + dt * 40); if (repl.t > repl.duree || (repl.t > 0.2 && !dialogue && E.appuye('passer'))) repl = null; }
      if (!fin && !fondu.apres && Z.camera) { const c = Z.camera(dt); if (c) N.cameraSuivre(dt, c); }
    }
    // la musique s'efface un peu sous la voix
    if (N.duckT > 0) N.duckT -= dt;
    const duck = N.duckT > 0 ? 0.45 : 1; if (Math.abs(duck - N.duck) > 0.01) { N.duck += (duck - N.duck) * Math.min(1, dt * 1.5); if (musiqueEnCours && son.ac) piste(musiqueEnCours.ch).volume(musiqueEnCours.v * N.duck, 0.3); }
    majBoucles(dt); son.majPistes(dt);
    part.maj(dt); msg.maj(dt); bandeau.maj(dt); if (EAU) EAU.maj(dt);
    cineB += Math.sign(cineC - cineB) * Math.min(Math.abs(cineC - cineB), dt * 1.7);
    if (coupVie) { coupVie.t += dt; if (coupVie.t > 0.7) coupVie = null; }
    if (fondu.cible !== fondu.a && !fondu.attente) {
      fondu.a = fondu.cible > fondu.a ? Math.min(1, fondu.a + dt * fondu.vitesse) : Math.max(0, fondu.a - dt * fondu.vitesse);
      if (fondu.a === 1 && fondu.apres) {
        const f = fondu.apres; fondu.apres = null; const r = f();
        if (r && r.then) { fondu.attente = true; r.then(() => { fondu.attente = false; fondu.cible = 0; fondu.vitesse = 1.1; }).catch(e => console.error(e)); }
        else if (!fin) { fondu.cible = 0; fondu.vitesse = 2.5; }
      }
    }
  }

  // ------------------------------------------------------------ interface
  let icones = {};
  function icone(nom, f) { if (!icones[nom]) icones[nom] = f(); return icones[nom]; }
  function iconeBaton() { return icone('baton', () => { const b = F1.IMG.baton, L = 236, w = L * b.width / b.height, c = document.createElement('canvas'); c.width = 224; c.height = 112; const g = c.getContext('2d'); g.translate(112, 56); g.rotate(1.18); g.drawImage(b, -w / 2, -L / 2, w, L); return c; }); }
  function iconeTorche() { return icone('torche', () => { const b = IMG.torche, L = 200, w = L * b.width / b.height, c = document.createElement('canvas'); c.width = 200; c.height = 112; const g = c.getContext('2d'); g.translate(100, 56); g.rotate(1.1); g.drawImage(b, -w / 2, -L / 2, w, L); J2D.flamme(g, 100 + Math.sin(1.1) * L * 0.42, 56 - Math.cos(1.1) * L * 0.42, 12, 0, 1); return c; }); }
  function iconeFee() { return icone('fee', () => { const c = document.createElement('canvas'); c.width = 160; c.height = 160; const g = c.getContext('2d'); const m = MOD.Nomene.creer({ vue: 'face' }); m.jouer('fee vole', {}, 0); m.maj(0.1); m.dessiner(g, 80, 150, 140 / m.m.hauteur); return c; }); }
  function dessinerBulles() {
    const L = dialogue && dialogue.ligne, rp = !L && repl ? repl : null, B2 = L || rp; if (!B2) return;
    const a = Math.min(1, B2.t / 0.15), inv = L && L.fin ? temps : 0, qui = B2.qui;
    let p = null;
    if (qui === 'R') { const c = h.cadreTete; p = c ? [c.x0 + (c.x1 - c.x0) * 0.62, c.y0 - 8] : (h.tete || [cam.sx(h.x), cam.sy(h.y) - 300]); p = [p[0] * cam.z, p[1] * cam.z]; }
    else if (qui === 'N' && fee) { const t = fee.tete || [cam.sx(fee.x), cam.sy(fee.y) - 150]; p = [t[0] * cam.z, t[1] * cam.z - 10]; }
    else if (N.orateurs[qui]) { p = N.orateurs[qui](); }
    if (!p) p = [W / 2, H * 0.4];
    if (L) UI.passer(ctx, W - 250, H - 52, 0.9 * a, '#ead8b6');
    UI.bulle(ctx, B2.texte, p[0], p[1], STYLE[qui] || 'papier', a * (rp ? Math.min(1, (rp.duree - rp.t) / 0.3) : 1), { n: B2.n, haut: 16, invite: inv, taille: qui === 'N' ? 32 : 34, largeur: qui === 'P' ? 470 : qui === 'N' ? 370 : 400,
      miroir: qui === 'P' && p[0] > cam.sx(h.x) * cam.z && p[0] < W - 580 });   // 22 déc. : la bulle du passeur part du côté opposé à Romane (elle lui cachait le visage)
  }
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const libreUI = !fondu.apres && !fin && !gel && !dialogue && h && h.etat === 'libre';
    if (cineB > 0) { const hb = 96 * cineB * cineB * (3 - 2 * cineB); ctx.fillStyle = '#050504'; ctx.fillRect(0, 0, W, hb); ctx.fillRect(0, H - hb, W, hb); if (cineB > 0.95 && !rapide && !texteLa() && !(menu && menu.ouvert)) UI.passer(ctx, W - 250, H - 52, 0.55, '#ead8b6'); }
    if (!fin && h && cineB < 0.5 && !(Z && Z.finale)) UI.vies(ctx, Math.max(0, h.vie), R.vie, 'etoile', temps, coupVie);
    if (Z && Z.interface) Z.interface(ctx);
    // équipement (en bas à gauche) : bâton, boîte du Soleil, torche, Nomène
    if (h && !fin && !gel && !dialogue && h.etat !== 'cine' && !(menu && menu.ouvert) && !(Z && Z.sansEquipement)) {
      const L = [{ icone: iconeBaton(), touche: 'A', l: 112, tenu: h.etat === 'frappe' }];
      if (etat.boite) L.push({ icone: F1.IMG['boite soleil'], touche: 'F', l: 100, recharge: Math.max(0, h.ondeCd || 0) / R.onde.recharge, tenu: h.etat === 'onde' });
      if (etat.torche) L.push({ icone: iconeTorche(), touche: 'Auto', l: 110, tenu: !!(Z && Z.torche) });
      if (fee && fee.etat !== 'parti' && etat.nomene) L.push({ icone: iconeFee(), touche: 'Auto', l: 70, recharge: Math.max(0, fee.cd) / R.nomene.aide, tenu: fee.etat === 'aide' });
      UI.equipement(ctx, L);
    }
    // icône E au-dessus de ce qu'on peut faire
    let cible = null, cle = null;
    if (libreUI && Z && Z.invite) { const iv = Z.invite(); if (iv) { cible = [iv.x, iv.y]; cle = iv.cle; } }
    if (cle !== invite.cle) invite = { cle, t0: temps };
    if (cible) UI.iconeAgir(ctx, cam.sx(cible[0]) * cam.z, cam.sy(cible[1]) * cam.z, temps, Math.min(1, (temps - invite.t0) / 0.35));
    dessinerBulles();
    msg.dessiner(ctx); bandeau.dessiner(ctx);
    if (aide > 0 && !fin && !menu.ouvert && !dialogue) {
      const P = UI.IMG['fond parchemin'], w = 860, hh = 120 + TOUCHES.length * 64, x = W - w - 30, y = 24;
      ctx.globalAlpha = Math.min(1, aide * 2); ctx.drawImage(P, x, y, w, hh);
      TOUCHES.forEach((l, i) => {
        const yy = y + 92 + i * 64; UI.touches(ctx, l.touches, x + 58, yy, 60);
        UI.texte(ctx, l.action, x + 310, yy + 13, { taille: 34, align: 'left' });
      });
      ctx.globalAlpha = 1;
    }
    if (choix) choix.Q.dessiner(ctx);
    pense.dessiner(ctx);
    if (intro) intro.dessiner(ctx);
    if (fondu.a > 0) { ctx.fillStyle = fondu.blanc ? `rgba(255,252,240,${fondu.a})` : `rgba(0,0,0,${fondu.a})`; ctx.fillRect(0, 0, W, H); }
    if (fin && !(fin.direct && (window.parent !== window || fin.t < 1))) {   // dans « Cadeau Noël », la vidéo suit aussitôt : pas de carte de fin
      const m = Math.floor(temps / 60), s = Math.floor(temps % 60);
      UI.carte(ctx, [
        { t: 'Fin du niveau ' + C.titre.numero, taille: 76 },
        { t: C.titre.nom, taille: 46, couleur: '#6b4a2c' },
        { t: `Temps : ${m} min ${String(s).padStart(2, '0')} s`, taille: 38 },
        { t: `Sauts : ${etat.sautes}   ·   Artefacts : ${etat.artefacts} sur 1`, taille: 34 },
        { t: 'R : rejouer', taille: 34, couleur: '#6b4a2c' },
      ], Math.min(1, (fin.t - (fin.direct ? 1 : 0)) / 0.8), { largeur: 1150 });
    }
    menu.dessiner(ctx);
    ctx.restore();
  }
  function dessiner() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (Z && h && !(fondu.a >= 1 && fondu.attente)) { LUM.debut(); Z.dessiner(); }
    else { ctx.fillStyle = fondu.blanc ? '#fffcf0' : '#000'; ctx.fillRect(0, 0, W, H); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (h && !N.sansInterface) interface_();
    else if (fondu.a > 0) { ctx.fillStyle = fondu.blanc ? `rgba(255,252,240,${fondu.a})` : `rgba(0,0,0,${fondu.a})`; ctx.fillRect(0, 0, W, H); }
  }
  /** les acteurs dans l'ordre (appelé par la zone) : bêtes, héroïne, fée, particules, onde de la boîte */
  N.acteurs = function (o) {
    o = o || {};
    for (const e of Z.ennemis || []) if (!e.devant) e.dessiner();
    if (fee && fee.derriere) N.dessinerFee();
    N.dessinerHeroine();
    dessinerBoiteEnMain();
    if (fee && !fee.derriere) N.dessinerFee();
    for (const e of Z.ennemis || []) if (e.devant) e.dessiner();
    part.dessiner(ctx, cam);
    ctx.save(); boite.dessiner(ctx, cam); ctx.restore();
    if (EAU) EAU.ronds(cam);
  };
  function dessinerBoiteEnMain() {   // la boîte vue de côté, dans ses mains : le couvercle s'ouvre, l'onde part devant
    if (h.etat !== 'onde' || h.t < 0.05 || h.t > 0.92 || !h.mainEcran) return;
    const t = h.t, d = h.regard, ouv = cl((t - 0.2) / 0.1, 0, 1) * (1 - cl((t - 0.72) / 0.1, 0, 1)) * (1 + 0.12 * Math.sin(t * 40) * Math.exp(-Math.max(0, t - 0.28) * 7)), a = cl((t - 0.05) / 0.06, 0, 1) * cl((0.92 - t) / 0.08, 0, 1);
    ctx.save(); ctx.globalAlpha = a; boite.dessinerBoite(ctx, F1.IMG, h.mainEcran[0] + d * 30, h.mainEcran[1] + 34, 96, ouv, d); ctx.restore();
  }

  // ------------------------------------------------------------ lancement
  const B = J2D.boucle(maj, dessiner);
  N.B = B;
  B.pause = (dt) => { msg.maj(0); menu.maj(dt, E); son.pausePistes(B.enPause); son.majPistes(0); };
  charger().then(async () => {
    F1.cuire();
    pense = UI.pensees({ modele: MOD.Roromanus, son });
    bandeau = UI.bandeau({ son });
    menu = UI.menuPause({ son, astre: 'soleil', touches: TOUCHES, reglages: REG, appliquer: appliquerReglages, recommencer: () => location.reload(), ferme: () => { B.enPause = false; } });
    appliquerReglages();
    const depart = new URLSearchParams(location.search).get('zone');   // pour essayer une zone : ?zone=caverne
    await ouvrirZone(depart && FAB[depart] ? depart : 'foret', depart && FAB[depart] ? C.zones[depart].depart : C.zones.foret.depart);
    if (depart && depart !== 'foret') { etat.torche = true; if (['marecages', 'barque', 'cerfs'].includes(depart)) { etat.nomene = true; etat.artefact = true; } if (Z.essai) Z.essai(); }
    return J2D.prechauffer(ctx, [...Object.values(IMG), ...Object.values(F1.IMG), ...Object.values(UI.IMG), ...Object.values(MOD).flatMap(m => Object.values(m.imgs))].filter(im => im instanceof HTMLImageElement));
  }).then(() => {
    document.getElementById('charge').remove();
    fondu = { a: 1, cible: 0, vitesse: 1.2, apres: null };
    if (zoneNom === 'foret') intro = UI.rouleau('Niveau ' + C.titre.numero, C.titre.nom, { son });
    if (REG.aide) plusTard(1, () => { aide = 8; });
    B.lancer(); window.jeuPret = true;
  }).catch(err => { document.getElementById('charge').textContent = 'Erreur de chargement : ' + err.message; console.error(err); });

  // ------------------------------------------------------------ raccourci de Louenn (20 déc.)
  // Ctrl + T (ou Alt + T, car Chrome garde Ctrl + T pour ouvrir un onglet) : passe directement après la zone des champignons, torche en poche
  addEventListener('keydown', e => {
    if (e.code !== 'KeyT' || !(e.ctrlKey || e.altKey) || e.repeat || !h || fin) return;
    e.preventDefault();
    dialogue = null; choix = null; gel = false;
    if (pense && pense.toutPasser) { pense.file.length = 0; pense.actuelle = null; pense.active = false; }
    etat.torche = true;
    ouvrirZone('foret', 48800).then(() => { (Z.decl || []).forEach(d => { if (d.x < 48500) d.fait = true; }); (Z.coffres || []).forEach(c => { if (c.x < 48500) { c.ouvert = true; c.rappel = true; } }); if (pense) { pense.file.length = 0; pense.actuelle = null; pense.active = false; } N.libre(); N.msg.dire('Après les champignons', 2.5); });
  }, true);

  // ------------------------------------------------------------ accès pour les tests automatiques
  window.jeu = {
    get etat() {
      return { zone: zoneNom, x: Math.round(h.x), y: Math.round(h.y), vie: h.vie, etatH: h.etat, clip: h.clip, auSol: h.auSol, prof: +(h.prof || 0).toFixed(2), torche: etat.torche, artefact: etat.artefact, nomene: etat.nomene,
        fee: fee && fee.etat, dialogue: !!dialogue, ligne: dialogue && dialogue.ligne && dialogue.ligne.texte, choix: choix && choix.liste.map(c => c[0]), pensee: pense && pense.actuelle && pense.actuelle.texte,
        gel, intro: !!(intro && !intro.fini), fin: !!fin, fondu: +fondu.a.toFixed(2), cam: Math.round(cam.x), z: +cam.z.toFixed(2), ennemis: (Z.ennemis || []).map(e => e.type + ':' + e.etat), zoneEtat: Z.etatTest ? Z.etatTest() : null };
    },
    aller(nom, x) { return ouvrirZone(nom, x === undefined ? C.zones[nom].depart : x); },
    placer(x) { placerHeroine(x); },
    pas(n, d) { for (let i = 0; i < (n || 1); i++) B.pas(d); },
    dessiner, presse: E.presse, relache: E.relache,
    invincible(v) { h.dieu = !!v; },
    figer(v) { B.arret = !!v; if (!v) B.lancer(); },
    choisir(k) { if (choix) { const suite = choix.liste[k][1]; choix = null; dialogue.liste = C.dialogues[suite].slice(); dialogue.i = 0; suivante(); } },
    passerLigne() { if (dialogue && dialogue.ligne) { dialogue.ligne.n = dialogue.ligne.texte.length; dialogue.ligne.fin = true; son.jouer('page'); suivante(); } },
    passerPensee() { if (pense) pense.passer(); },
    passerIntro() { if (intro) intro.fini = true; },
    donner(o) { Object.assign(etat, o); },
    aide(v) { aide = v ? 999 : 0; },
    sansInterface(v) { N.sansInterface = !!v; },
    reprise(x) { etat.reprise = { zone: zoneNom, x }; },
    N,
  };
})();
