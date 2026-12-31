/* =====================================================================
   NIVEAU 2.3 · LA FRESQUE DES HÉROS · code du niveau
   Part du code du niveau 1 (2.2 Le couloir) : mêmes déplacements, combats,
   ennemis, lumières, murs et sols. Ajoute : caméra avec zoom, salle de la
   fresque en profondeur, dialogue (moteur du 3.2), quête des engrenages,
   machine et cage, boîte magique (commun/boite magique.js).
   Lit CONTENU (contenu.js) et PANNEAUX_23 (panneaux.js).
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, R = C.reglages, MO = C.monde, MS = C.messages, FR = C.fresque;
  const { W, H, cl, lerp, mat } = J2D, SOL = MO.sol;
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3);
  const RACINE = '../../';
  const ctx = J2D.ecran(document.getElementById('jeu')), toile = document.getElementById('jeu');
  const E = J2D.entrees, cam = J2D.camera(), lum = J2D.lumieres(), part = J2D.particules(), son = J2D.sons(), boite = J2D.boiteMagique();
  const voix = C.squelette.voix; if (window.VOIX && VOIX[voix]) { son.echantillon('voix', VOIX[voix].lettre); son.echantillon('voix question', VOIX[voix].question); }
  E.auPremierGeste(() => { son.init(); son.preparerEchantillons(); });
  let pense = null, menu = null, intro = null, bandeau = null, PAN = null, panneau = null;
  const msg = UI.messages();
  const REG = { volume: 1, aide: true };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* stockage indisponible */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }
  const TOUCHES = [
    { touches: ['Q', 'D'], action: 'Marcher (Maj : courir)' }, { touches: ['Espace'], action: 'Sauter' },
    { touches: ['A', 'Clic'], action: 'Frapper' }, { touches: ['Clic droit'], action: 'Lance-pierre : viser', si: () => h && h.lancePierre },
    { touches: ['F'], action: 'Ouvrir la boîte magique', si: () => etat.boite },
    { touches: ['E'], action: 'Ouvrir, examiner, parler' }, { touches: ['M'], action: 'Passer toutes les bulles' },
    { touches: ['Z', 'S'], action: 'S’avancer, reculer (fresque)' }, { touches: ['Échap'], action: 'Pause et réglages' },
  ];

  // ------------------------------------------------------------ état
  let IMG = {}, MOD = {}, h = null, ennemis = [], cailloux = [], decor = [], roues = [], volants = [];
  let obstacles = [], cine = null, ouverture = false, musique = null, voixOff = null;   // cine = la caméra longe la fresque (pendant les pensées) ; ouverture = de la première torche allumée à la fin des pensées (musique présente)
  let region = MO.depart.region, reprise = 0, fondu = { a: 1, cible: 0, vitesse: 1.6, apres: null };
  let fin = null, aide = 0, temps = 0, coupVie = null, invite = { cle: null, t0: 0 }, gel = false, dialogue = null, choix = null, sq = null;
  let vueCam = null, obsc = 0.8;   // vueCam = cadrage imposé (scène) : { cx, zoom, bas, duree, dureeZ }
  const etat = {
    quete: 'avant', sac: [], pose: [null, null, null, null, null, null], posees: false, tourneT: 0, cptT: 0, boite: false, cle: false, boitePrise: false,
    cageVue: false, fresqueVue: false, feu: [0, 0], porteVue: false, porteOuverte: 0, porteCle: null, portes: {}, vaincus: 0, artefacts: 0, lus: {}, squeletteVu: false,
  };
  const cage = { h: 0, etat: 'basse', t: 0, compte: 0, v: 0, secoue: 0, dec: 0 };
  let recompense = null;
  const minuteries = []; const plusTard = (s, f) => { minuteries.push({ t: s, f }); };
  const salle = (id) => MO.salles.find(s => s.id === id);
  const salleA = (x) => MO.salles.find(s => x >= s.x0 && x < s.x1) || MO.salles[0];
  const S_FR = salle('fresque'), dansFresque = () => region === 'bas' && h.x > S_FR.x0 && h.x < S_FR.x1;
  const regionDe = (x) => (x >= MO.regions.haut.x0 ? 'haut' : 'bas');
  const dire = (serie, apres) => serie.forEach(([t, e], i) => pense.dire(t, { expression: e, apres: i === serie.length - 1 ? apres : null }));
  const compte = () => etat.sac.length;
  const recouvre = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

  // ------------------------------------------------------------ chargement
  async function charger() {
    const K1 = new Set(['porte fermee', 'pilier sombre', 'socle', 'lance pierre', 'lance pierre bois', 'caillou', 'sol pave', 'sol dalle', 'mur pierre', 'mur brique', 'mur parement', 'sol gravier', 'engrenage']);
    const K2 = new Set(['fresque mur', 'chaine pierre', 'seuil', 'armure grise', 'armure jaune', 'armure verte', 'armure bleue', 'tuyau four', 'tuyau mur', 'sol fresque', 'encadre', 'pilier torche', 'tablette', 'machine', 'cadran', 'plaque manivelle', 'manivelle', 'cage', 'chaine', 'four', 'cle',
      'boite', 'boite couvercle', 'boite devant', 'boite leve', 'boite cote', 'boite cote base', 'boite cote couvercle', 'porte cuivre fermee', 'porte cuivre ouverte', 'porte cote fermee', 'porte cote ouverte', 'echelle', 'seau', 'baril jaune', 'baril couche']);
    K1.delete('engrenage'); for (const e of C.engrenages) K2.add(e.img);
    for (const c of C.coffres) for (const s of ['', ' dessus', ' devant', ' leve', ' ouvert']) K2.add(c.img + s);
    for (const d of C.decor) if (!K2.has(d.img)) K1.add(d.img);
    const lot = (noms, kit) => { const l = {}; for (const n of noms) l[n] = n + '.webp'; return J2D.images(l, RACINE + 'assets/' + kit + '/'); };
    const [a, b] = await Promise.all([lot(K1, C.kits[0]), lot(K2, C.kits[1])]); IMG = Object.assign({}, a, b);
    motifPret('sol gravier', 0.7, 'rgba(6,4,9,0.9)'); motifPret('mur pierre', 0.5, 'rgba(5,4,8,0.72)'); motifPret('sol dalle', 0.8); motifPret('sol pave', 0.9);
    for (const s of MO.salles) if (s.sol !== 'fresque') motifPret(s.mur, s.echelle);
    for (const n of ['Cacasouille', 'Chauve-souris', 'Rat', 'Squelette']) MOD[n] = await Marionnette.charger(MARIONNETTES[n]);
    await UI.charger(RACINE, J2D.VERSION);
    for (const d of C.decor) { if (d.fond) sombreNet(d.img, d.fond); if (d.sombre) assombri(d.img, d.sombre); }
    sombreNet('socle', 0.35); sombreNet('socle', 0.5); sombreNet('pilier sombre', 0.25); sombreNet('engrenage 2', 0.4);
    const toutes = [...Object.values(IMG), ...Object.values(UI.IMG)]; for (const n in MOD) toutes.push(...Object.values(MOD[n].imgs));
    await J2D.prechauffer(ctx, toutes.filter(im => im instanceof HTMLImageElement));
  }

  // ------------------------------------------------------------ construction
  function construire() {
    decor = C.decor.map(d => Object.assign({ graine: Math.random() * 10, osc: 0, oscT: 0, vu: 0 }, d));
    obstacles = decor.filter(d => d.solide).map(d => ({ x: d.x, l: d.solide[0] / 2, haut: SOL - d.solide[1], region: regionDe(d.x) }));
    C.ennemis.forEach((e, i) => {
      const m = MOD[{ 'chauve-souris': 'Chauve-souris', rat: 'Rat' }[e.type]].creer({ regard: -1 }); m.vie = 0;
      const o = Object.assign({ id: i, m, ech: C.tailles[e.type] / m.m.hauteur, t: 0, vie: 1, flash: 0, alpha: 1, dir: -1, graine: Math.random() * 6, region: regionDe(e.x) }, e);
      if (e.type === 'chauve-souris') { o.plafond = salleA(e.x).plafond; o.etat = 'dort'; o.y = o.plafond + 78; o.hx = e.x; o.cd = 1 + Math.random(); o.cote = i % 2 ? 1 : -1; m.jouer('cs dort', {}, 0); }
      else { o.etat = 'attend'; o.y = SOL; m.tourner('profil', -1); m.jouer('rat court', { amplitude: 0, cadence: 0 }, 0); }
      if (e.apres) o.etat = 'absent';
      ennemis.push(o);
    });
    for (const c of C.coffres) { c.ouvert = false; c.t = 0; }
    const s = C.squelette, ms = MOD.Squelette.creer({ vue: 'profil', regard: s.regard }); ms.vie = 0; ms.jouer('squelette', { eveil: 0, bouche: 0 }, 0);
    sq = { m: ms, x: s.x, ech: s.taille / ms.m.hauteur, eveil: 0, cible: 0, bouche: 0, boucheC: 0, las: 0, lasC: 0 };
    const m = MOD.Cacasouille.creer({ vue: 'profil', regard: MO.depart.regard });
    h = { m, ech: R.taille / m.m.hauteur, x: MO.depart.x, y: SOL, prof: 0, vx: 0, vy: 0, auSol: true, regard: MO.depart.regard, vie: R.vie, inv: 0, etat: 'libre', t: 0, coyote: 0, tampon: 0, repos: 0, clip: '',
      frappe: null, tir: null, lancePierre: !!C.equipement.lancePierre, cote: 'D', dernierCoup: -9, pas: 0, ondeCd: 0, mains: [60, -190] };
    clip('repos'); const sa = salleA(h.x); cam.cadrer(h.x - 240, sa.bas || MO.bas, sa.zoom, MO.regions[region]);
  }
  function clip(nom, p, f) { if (h.clip !== nom || p) { h.m.jouer(nom, p, f); h.clip = nom; } }

  // ------------------------------------------------------------ héroïne (mêmes sensations qu'au niveau 1)
  const G = 2 * R.saut.hauteur / (R.saut.montee * R.saut.montee), V0 = G * R.saut.montee, LH = 40, HH = R.taille * 0.9;
  const boiteH = () => ({ x0: h.x - LH, x1: h.x + LH, y0: h.y - HH, y1: h.y });
  function blesser(src) {
    if (h.inv > 0 || h.dieu || h.etat === 'ko' || fondu.apres) return;
    h.vie -= 1; h.inv = R.invincible; coupVie = { t: 0 }; son.jouer('touchee'); cam.secouer(0.45); B.gel = 0.07;
    const d = Math.sign(h.x - src) || -h.regard; h.vx = d * 430; h.vy = -480; h.auSol = false;
    part.emettre('poussiere', h.x, h.y - 150, 10, { vitesse: 220, couleur: '#ddd', vie: 0.4, gravite: 0 });
    if (h.vie <= 0) { h.etat = 'ko'; h.t = 0; clip('chute', {}, 0.05); h.m.expression('tristesse'); msg.dire(MS.perdu, 2.2); }
    else { h.etat = 'touche'; h.t = 0; clip('touche', {}, 0.04); h.m.expression('surprise'); }
  }
  const libre = () => { h.etat = 'libre'; h.vx = 0; h.repos = 0; h.m.expression('neutre'); clip('repos', {}, 0.15); vueCam = null; };
  const scene = () => { h.etat = 'cine'; h.vx = 0; h.repos = 0; };
  const marcher = (x, f, prof) => { h.auto = { x, f, prof }; };
  function majHeroine(dt) {
    const m = h.m; h.t += dt; if (h.inv > 0) h.inv -= dt; if (h.ondeCd > 0) h.ondeCd -= dt;
    const bloque = !!fondu.apres || !!fin || h.etat === 'cine' || gel || !!dialogue;
    let g = bloque ? 0 : (E.tenu('droite') ? 1 : 0) - (E.tenu('gauche') ? 1 : 0), dp = 0;
    const fr = dansFresque();
    if (h.auto && !gel) {
      const dx = h.auto.x - h.x, ok = Math.abs(dx) <= 10, pr = h.auto.prof, okP = pr === undefined || Math.abs(pr - h.prof) < 0.02;
      if (!ok) { g = Math.sign(dx); h.regard = g; if (h.clip !== 'marche') clip('marche'); m.tourner('profil', g); m.parametres({ vitesse: Math.abs(h.vx) / h.ech }); }
      else if (!okP) { h.vx = 0; dp = Math.sign(pr - h.prof); }
      else { const f = h.auto.f; h.auto = null; h.vx = 0; if (f) f(); }
    } else if (fr && !bloque && h.auSol) dp = (E.tenu('haut') ? 1 : 0) - (E.tenu('bas') ? 1 : 0);
    const court = E.tenu('courir');
    // --- actions
    if (h.etat === 'ko') { g = 0; if (h.t > 1.4 && !fondu.apres) { const r = MO.reprises[reprise]; allerA(r.x, r.region, () => { h.vie = R.vie; h.etat = 'libre'; h.m.expression('neutre'); clip('repos', {}, 0); }); } }
    if (h.etat === 'touche' && h.t > 0.32) { h.etat = 'libre'; h.m.expression('neutre'); }
    h.ondeT = !bloque && etat.boite && E.appuye('boite') ? 0.5 : (h.ondeT || 0) - dt;   // F est retenu une demi-seconde : l'onde part dès qu'elle retombe sur ses pieds ou se remet d'un coup
    if (!bloque && h.etat !== 'ko' && h.etat !== 'touche' && h.etat !== 'onde') {
      const surEncadre = fr && E.appuye('clic') && visEncadre();
      if (surEncadre) allerLire();
      else if (E.appuye('frapper') && h.prof < 0.2 && (h.etat !== 'frappe' || h.t > R.poing.recharge)) {
        h.cote = (temps - h.dernierCoup < 0.55 && h.cote === 'D') ? 'G' : 'D'; h.dernierCoup = temps;
        h.etat = 'frappe'; h.t = 0; h.frappe = { touches: new Set() }; m.tourner('profil', h.regard); h.repos = 0; clip('frappe', { cote: h.cote }, 0.04); son.jouer('souffle'); if (h.auSol) h.vx = h.regard * 160;
      } else if (E.appuye('tirer') && h.lancePierre && h.etat !== 'tir') { m.tourner('profil', h.regard); h.repos = 0; h.etat = 'tir'; h.t = 0; h.tir = { charge: 0, lache: -1 }; clip('tir', { charge: 0, lache: -1 }, 0.06); son.jouer('elastique'); }
      else if (h.ondeT > 0 && h.ondeCd <= 0 && h.auSol) { h.ondeT = 0; h.inv = Math.max(h.inv, 0.6); m.tourner('profil', h.regard); h.repos = 0; h.etat = 'onde'; h.t = 0; h.lancee = false; clip('onde', {}, 0.05); son.jouer('enclenche'); }
    }
    if (h.etat === 'onde') {
      g = 0; dp = 0;
      if (h.t > 0.28 && !h.lancee) { h.lancee = true; h.ondeCd = R.onde.recharge; boite.lancer(h.x + h.regard * 120, h.y - 190 - h.prof * R.profondeur.recul, { rayon: R.onde.rayon }); son.jouer('onde'); cam.secouer(0.3); B.gel = 0.04; h.m.expression('fierte'); }
      if (h.t > 0.95) { h.etat = 'libre'; h.m.expression('neutre'); }
    }
    if (h.etat === 'frappe') { if (h.t > 0.075 && h.t < 0.17) toucherAuPoing(); if (h.t > 0.34) h.etat = 'libre'; if (h.auSol) g = 0; }
    if (h.etat === 'tir') {
      const T0 = h.tir;
      if (T0.lache < 0) {
        T0.charge = Math.min(1, h.t / R.caillou.charge); m.parametres({ charge: T0.charge });
        if (!E.tenu('tirer') || bloque) { T0.lache = 0; m.parametres({ lache: 0 }); lancerCaillou(T0.charge); }
        const v = cibleVisee(); if (v) { const d = Math.sign(v.x - h.x) || h.regard; if (d !== h.regard) { h.regard = d; m.tourner('profil', d); } } else if (g) { h.regard = g; m.tourner('profil', g); }
      } else { T0.lache += dt; m.parametres({ lache: T0.lache }); if (T0.lache > 0.22) h.etat = 'libre'; }
      g = 0; dp = 0;
    }
    // --- profondeur (salle de la fresque) : vers le mur, ou vers nous
    const RP = R.profondeur, pMax = fr ? cl((Math.min(h.x - (S_FR.x0 + 620), S_FR.x1 - 620 - h.x)) / 220, 0, 1) : 0;
    if (dp && (h.etat === 'libre' || h.auto)) h.prof = cl(h.prof + dp * RP.vitesse * dt, 0, 1);
    if (h.prof > pMax) h.prof = Math.max(pMax, h.prof - dt * 2.2);
    // --- déplacement
    const vmax = h.auto ? R.marche * 0.8 : court ? R.course : R.marche, acc = h.auSol ? 3400 : 1900;
    if (g && h.etat !== 'touche') { h.vx += Math.sign(g * vmax - h.vx) * Math.min(Math.abs(g * vmax - h.vx), acc * dt); if (h.etat === 'libre' || !h.auSol) h.regard = g; }
    else if (h.etat !== 'touche') { const f = h.auSol ? 3600 : 500; h.vx -= Math.sign(h.vx) * Math.min(Math.abs(h.vx), f * dt); }
    // --- saut
    if (h.auSol) h.coyote = R.coyote; else h.coyote -= dt;
    if (!bloque && E.appuye('saut')) h.tampon = R.tampon; else h.tampon -= dt;
    if (h.tampon > 0 && h.coyote > 0 && (h.etat === 'libre' || h.etat === 'frappe')) {
      h.vy = -V0; h.auSol = false; h.coyote = 0; h.tampon = 0; h.etat = 'libre'; clip('saut', { etat: 'elan' }, 0.03); h.etatSaut = 'elan';
      part.emettre('poussiere', h.x, yPied() - 6, 6, { vitesse: 120, angle: -Math.PI / 2, dispersion: 2.4, vie: 0.5, gravite: -40, couleur: '#9c8f7c' });
    }
    if (E.lache('saut') && h.vy < -300) h.vy *= 0.45;
    // --- physique
    const etaitSol = h.auSol, Rg = MO.regions[region], gauche = region === 'haut' ? (etat.porteOuverte ? Rg.x0 + 20 : C.porteScellee.x + 105) : Rg.x0 + 50;
    h.x = cl(h.x + h.vx * dt, gauche, Rg.x1 - 50); const yAvant = h.y;
    for (const o of obstacles) if (o.region === region && h.y > o.haut + 10 && Math.abs(h.x - o.x) < o.l + LH * 0.8) {   // le gros baril : il faut sauter
      h.x = o.x + (Math.sign(h.x - o.x) || 1) * (o.l + LH * 0.8); if (h.auto && h.auSol) { h.vy = -V0 * 0.8; h.auSol = false; } else h.vx = 0;
    }
    h.vy = Math.min(2400, h.vy + G * (h.vy > 0 ? R.saut.chute : 1) * dt); h.y += h.vy * dt; h.auSol = false;
    h.sur = SOL; for (const o of obstacles) if (o.region === region && Math.abs(h.x - o.x) < o.l + LH * 0.5 && yAvant <= o.haut + 10) h.sur = o.haut;
    if (h.vy >= 0 && h.y >= h.sur) { h.y = h.sur; h.vy = 0; h.auSol = true; }
    const pl = salleA(h.x).plafond; if (h.y - HH < pl + 10) { h.y = pl + 10 + HH; if (h.vy < 0) h.vy = 0; }
    if (!etaitSol && h.auSol) { son.jouer('atterrit'); part.emettre('poussiere', h.x, yPied() - 4, 8, { vitesse: 160, angle: -Math.PI / 2, dispersion: 3, vie: 0.45, gravite: -30, couleur: '#8f8372' }); }
    // --- animation
    if (h.etat === 'libre' || (h.etat === 'cine' && h.auto)) {
      if (h.etat === 'libre' && (Math.abs(h.vx) > 25 || g)) m.tourner('profil', h.regard);
      if (!h.auSol) { const e = h.vy < 0 ? 'monte' : 'descend'; if (h.etatSaut !== e || h.clip !== 'saut') { clip('saut', { etat: e }, 0.1); h.etatSaut = e; } h.repos = 0; }
      else if (!etaitSol) { clip('saut', { etat: 'atterrit' }, 0.02); h.etatSaut = 'atterrit'; h.atterrit = 0.14; }
      else if (h.atterrit > 0) h.atterrit -= dt;
      else if (Math.abs(h.vx) > 25) { const n = Math.abs(h.vx) > R.marche + 40 ? 'course' : 'marche'; clip(n); m.parametres({ vitesse: Math.abs(h.vx) / h.ech }); h.repos = 0; pas(Math.abs(h.vx) * dt, n === 'course' ? 170 : 120); }
      else if (dp) { m.tourner(dp > 0 ? 'dos' : 'face'); clip('marche'); m.parametres({ vitesse: 230 / h.ech }); h.repos = 0; pas(230 * dt, 120); }
      else if (h.etat === 'libre') { h.repos += dt; if (h.clip !== 'repos') clip('repos', null, 0.2); if (h.repos > 3 && m.vue === 'profil' && !dialogue) m.tourner(h.prof > 0.5 ? 'dos' : 'face'); }
    }
    m.opacite = h.inv > 0 && h.etat !== 'ko' ? (Math.floor(h.inv * 14) % 2 ? 0.35 : 1) : 1;
    m.maj(dt);
    MO.reprises.forEach((r, i) => { if (r.region === region && h.x <= r.x && i > reprise) reprise = i; });
    if (h.sourd > 0) h.sourd -= dt;
    if (!bloque && !(h.sourd > 0) && (E.appuye('examiner') || (!fr && E.appuye('agir')))) h.agirT = 0.35; else h.agirT = (h.agirT || 0) - dt;
    if (!bloque && h.agirT > 0 && h.auSol) { h.agirT = 0; agir(); }
  }
  function pas(d, n) { h.pas += d; if (h.pas > n) { h.pas = 0; son.jouer('pas'); } }
  const yPied = () => h.y - h.prof * R.profondeur.recul;
  const petit = () => 1 - h.prof * R.profondeur.petit;
  function toucherAuPoing() {
    const d = h.regard, P = R.poing, z = { x0: Math.min(h.x + d * 20, h.x + d * P.portee), x1: Math.max(h.x + d * 20, h.x + d * P.portee), y0: h.y - HH * 0.95, y1: h.y - 15 };
    const zH = { x0: Math.min(h.x + d * 10, h.x + d * (P.portee + 40)), x1: Math.max(h.x + d * 10, h.x + d * (P.portee + 40)), y0: h.y - HH * 1.35, y1: h.y - 15 };
    for (const e of ennemis) if (!h.frappe.touches.has(e.id) && vulnerable(e) && recouvre(e.type === 'chauve-souris' ? zH : z, boiteE(e))) { h.frappe.touches.add(e.id); frapperEnnemi(e, P.degats, d, h.x + d * 110, h.y - HH * 0.6); }
  }
  // lance-pierre : vise le curseur (le zoom de la caméra est pris en compte)
  const monde = () => { const S = E.souris; return S && S.vue ? { x: S.x / cam.z + cam.x - cam.ox, y: S.y / cam.z + cam.y - cam.oy } : null; };
  const cibleVisee = monde;
  const pointMonde = (p) => ({ x: p[0] / cam.z + cam.x - cam.ox, y: p[1] / cam.z + cam.y - cam.oy });
  function departCaillou() { const p = h.m.pointEcran('main D'); return p ? pointMonde(p) : { x: h.x + h.regard * 70, y: h.y - HH * 0.65 }; }
  function vitesseCaillou(ch, o) {
    const P = R.caillou, v = P.vitesse + P.bonus * ch, c = cibleVisee();
    if (c) { const dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy); if (d > 40) { const t = Math.max(0.12, d / v); return { vx: dx / t, vy: dy / t - 0.5 * P.gravite * t }; } }
    return { vx: h.regard * v, vy: -60 - 120 * ch };
  }
  function lancerCaillou(ch) { const o = departCaillou(), V = vitesseCaillou(ch, o); cailloux.push({ x: o.x, y: o.y, vx: V.vx, vy: V.vy, t: 0, rot: 0 }); son.jouer('elastique'); son.jouer('caillou'); }
  function majCailloux(dt) {
    for (const c of cailloux) {
      c.t += dt; c.vy += R.caillou.gravite * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * 14;
      const b = { x0: c.x - 14, x1: c.x + 14, y0: c.y - 12, y1: c.y + 12 };
      for (const e of ennemis) if (vulnerable(e) && e.region === region && recouvre(b, boiteE(e))) { frapperEnnemi(e, 1, Math.sign(c.vx), c.x, c.y); c.fin = true; break; }
      const Rg = MO.regions[region]; if (!c.fin && (c.y > SOL - 10 || c.t > 2.2 || c.x < Rg.x0 + 10 || c.x > Rg.x1 - 10)) c.fin = true;
      if (c.fin) { part.emettre('poussiere', c.x, c.y, 6, { vitesse: 160, vie: 0.35, taille: 6, couleur: '#a39887' }); son.jouer('caillou'); }
    }
    cailloux = cailloux.filter(c => !c.fin);
  }

  // ------------------------------------------------------------ ennemis (comportements du niveau 1)
  const vulnerable = (e) => !['mort', 'fini', 'absent'].includes(e.etat);
  function boiteE(e) {
    if (e.type === 'chauve-souris') return { x0: e.x - 48, x1: e.x + 48, y0: e.y - 55, y1: e.y + 45 };
    const d = e.dir, k = C.tailles.rat / 105; return { x0: Math.min(e.x - d * 80 * k, e.x + d * 140 * k), x1: Math.max(e.x - d * 80 * k, e.x + d * 140 * k), y0: e.y - 115 * k, y1: e.y };
  }
  function frapperEnnemi(e, deg, d, px, py) {
    e.vie -= deg; e.flash = 0.09; B.gel = 0.065; cam.secouer(0.22); son.jouer('impact');
    part.emettre('etincelle', px, py, 9, { vitesse: 520, vie: 0.25, couleur: '#ffe2a8', gravite: 0 }); part.emettre('poussiere', px, py, 5, { vitesse: 140, vie: 0.4, couleur: '#cfc3ad', gravite: -20 });
    if (e.type === 'chauve-souris') { son.jouer('couic'); e.etat = 'mort'; e.t = 0; e.vx = d * 260; e.vy = -260; e.m.jouer('cs chute', {}, 0); }
    else { son.jouer('rat'); e.etat = 'mort'; e.t = 0; e.vx = d * 220; }
    etat.vaincus++;
    if (e.engrenage !== undefined && !e.lache) { e.lache = true; lacherRoue(e.engrenage, e.x, e.y - 40, d * 120, -520); }
  }
  function majEnnemis(dt) {
    const hb = boiteH();
    for (const e of ennemis) {
      if (e.etat === 'fini') continue;
      if (e.etat === 'absent') { if (etat.boite && region === e.region) { e.etat = e.type === 'rat' ? 'attend' : 'dort'; e.t = 0; if (e.type === 'rat' && Math.abs(e.x - h.x) < 3200) son.jouer('rat'); } continue; }
      const enVue = Math.abs(e.x - h.x) < 2600 && region === e.region;
      if (gel || dialogue) { if (enVue) e.m.maj(dt * 0.5); continue; }
      e.t += dt; if (e.flash > 0) e.flash -= dt;
      if (e.type === 'chauve-souris') majChauve(e, dt); else majRat(e, dt, hb);
      if (enVue) e.m.maj(dt);
    }
  }
  function majChauve(e, dt) {
    const m = e.m, RC = R.chauve, ici = region === e.region, haut = e.plafond + 78, eveillee = o => o.type === 'chauve-souris' && !['dort', 'mort', 'fini', 'absent'].includes(o.etat), loin = Math.abs(h.x - e.hx) > RC.rentre || !ici;
    if (e.etat === 'dort') { if (ici && Math.abs(h.x - e.x) < RC.reveil && h.etat !== 'ko' && !ennemis.some(o => o !== e && eveillee(o))) { e.etat = 'reveil'; e.t = 0; m.jouer('cs vol', { battement: 9 }, 0.2); son.jouer('couic'); } return; }
    if (e.etat === 'reveil') { e.rot = Math.PI * (1 - Math.min(1, e.t / 0.45)); e.y = lerp(haut, e.plafond + 210, Math.min(1, e.t / 0.6)); if (e.t > 0.6) { e.etat = 'vol'; e.t = 0; e.rot = 0; e.vx = 0; e.vy = 0; e.cd = RC.premier; } return; }
    if (e.etat === 'mort') { e.vy += 1500 * dt; e.x += e.vx * dt; e.y += e.vy * dt; const s = SOL - 30; if (e.y > s) { e.y = s; e.vx *= 0.5; e.vy = 0; e.posee = (e.posee || 0) + dt; e.alpha = Math.max(0, 1 - e.posee / 0.9); if (e.posee > 0.9) e.etat = 'fini'; } return; }
    if (e.etat === 'rentre') {
      const dx = e.hx - e.x, dy = haut - e.y, d = Math.hypot(dx, dy); m.parametres({ cri: 0, battement: 8 });
      if (d < 12) { e.x = e.hx; e.y = haut; e.etat = 'dort'; e.t = 0; m.jouer('cs dort', {}, 0.2); return; }
      const v = Math.min(d, 320 * dt); e.x += dx / d * v; e.y += dy / d * v; return;
    }
    if (loin && e.etat !== 'pique') { e.etat = 'rentre'; e.t = 0; return; }
    if (e.etat === 'vol') {
      const tx = cl(h.x + e.cote * 300 + Math.sin(e.t * 0.8 + e.graine) * 90, e.hx - RC.zone, e.hx + RC.zone), ty = e.plafond + 210 + Math.sin(e.t * 2.3 + e.graine) * 45;
      e.vx += ((tx - e.x) * 2.6 - e.vx * 1.6) * dt; e.vy += ((ty - e.y) * 3.2 - e.vy * 2) * dt; const v = Math.hypot(e.vx, e.vy); if (v > 300) { e.vx *= 300 / v; e.vy *= 300 / v; }
      e.x += e.vx * dt; e.y += e.vy * dt; e.cd -= dt; m.parametres({ cri: 0, battement: 7 });
      if (e.cd <= 0 && h.inv <= 0 && h.etat !== 'ko' && Math.abs(h.x - e.x) < 620 && Math.abs(h.x - e.hx) < RC.zone) { e.etat = 'annonce'; e.t = 0; son.jouer('couic'); }
    } else if (e.etat === 'annonce') {
      e.vx *= Math.max(0, 1 - 8 * dt); e.vy *= Math.max(0, 1 - 8 * dt); e.x += e.vx * dt; e.y += e.vy * dt - 40 * dt; e.tremble = Math.sin(e.t * 70) * 5; m.parametres({ cri: 1, battement: 15 });
      if (e.t >= RC.annonce) { e.tremble = 0; e.etat = 'pique'; e.t = 0; e.p0 = { x: e.x, y: e.y }; e.cib = { x: h.x, y: h.y - HH * 0.72 }; }
    } else if (e.etat === 'pique') {
      const u = Math.min(1, e.t / RC.pique), A = e.p0, Pc = e.cib, M1 = { x: Pc.x, y: Pc.y + 190 }, Z = { x: Pc.x + (Pc.x - A.x) * 0.85, y: A.y - 10 }, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
      e.x = a * A.x + b * M1.x + c * Z.x; e.y = a * A.y + b * M1.y + c * Z.y; m.parametres({ cri: 1, battement: 11 });
      if (u >= 1) { e.etat = 'vol'; e.t = 0; e.cd = RC.recharge[0] + Math.random() * (RC.recharge[1] - RC.recharge[0]); e.cote = -e.cote; e.vx = 0; e.vy = 0; }
    } else if (e.etat === 'recule') { e.y -= 260 * dt; e.x += e.dirR * 200 * dt; if (e.t > 0.55) { e.etat = 'vol'; e.t = 0; e.cd = RC.recharge[0]; } }
    const corps = { x0: h.x - 28, x1: h.x + 28, y0: h.y - HH * 0.8, y1: h.y - HH * 0.15 };
    if (e.etat === 'pique' && recouvre(corps, boiteE(e)) && h.inv <= 0 && h.etat !== 'ko') { blesser(e.x); e.etat = 'recule'; e.t = 0; e.dirR = Math.sign(e.x - h.x) || 1; }
  }
  function majRat(e, dt, hb) {
    const m = e.m, ici = region === e.region;
    if (e.etat === 'mort') { e.x += e.vx * dt; e.vx *= Math.max(0, 1 - 5 * dt); e.alpha = Math.max(0, 1 - e.t / 0.9); if (e.t > 0.9) e.etat = 'fini'; return; }
    if (e.etat === 'attend') { if (ici && Math.abs(h.x - e.x) < (e.eveil || 800)) { e.etat = 'patrouille'; e.t = 0; e.dir = 1; } return; }
    const dx = h.x - e.x, proche = ici && Math.abs(dx) < 500 && Math.abs(h.y - e.y) < 220 && h.etat !== 'ko' && h.etat !== 'cine'; let v = 0;
    if (e.etat === 'patrouille') { v = 130; if (e.x < e.zone[0] + 20) e.dir = 1; if (e.x > e.zone[1] - 20) e.dir = -1; if (proche) { e.etat = 'charge'; e.t = 0; son.jouer('rat'); } }
    if (e.etat === 'charge') { if (Math.abs(dx) > 60) e.dir = Math.sign(dx); v = 360; if (!proche && e.t > 1) e.etat = 'patrouille'; if (ici && recouvre(hb, boiteE(e))) { e.etat = 'mord'; e.t = 0; m.jouer('rat mord', {}, 0.04); } }
    if (e.etat === 'mord') { v = 0; if (e.t > 0.1 && e.t < 0.2 && recouvre(hb, boiteE(e))) blesser(e.x); if (e.t > 0.34) { e.etat = 'recule'; e.t = 0; m.jouer('rat court', { cadence: 13 }, 0.05); } }
    if (e.etat === 'recule') { v = -200; if (e.t > 0.7) { e.etat = 'patrouille'; e.t = 0; } }
    e.x = cl(e.x + e.dir * v * dt, e.zone[0], e.zone[1]); e.y = SOL;
    if (e.etat !== 'mord') { m.tourner('profil', v < 0 ? -e.dir : e.dir); if (m.clip.nom !== 'rat court') m.jouer('rat court', {}, 0.05); m.parametres({ cadence: Math.abs(v) / 13 + 2, amplitude: Math.min(1, Math.abs(v) / 200 + 0.2), cri: e.etat === 'charge' ? 1 : 0 }); }
  }

  // ------------------------------------------------------------ engrenages : lâchés ou sortis d'un coffre, ramassés, comptés
  function lacherRoue(k, x, y, vx, vy) { roues.push({ k, x, y, vx, vy, t: 0, rot: Math.random() * 6, pose: false, region }); son.jouer('enclenche'); }
  function majRoues(dt) {
    for (const r of roues) {
      r.t += dt;
      if (!r.pose) { r.vy += 1500 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vx * dt * 0.02; if (r.y > SOL - 36) { r.y = SOL - 36; if (Math.abs(r.vy) > 160) { r.vy *= -0.42; r.vx *= 0.6; son.jouer('enclenche'); } else { r.pose = true; r.vy = r.vx = 0; } } }
      const Rg = MO.regions[r.region]; r.x = cl(r.x, r.region === 'haut' ? C.porteScellee.x + 130 : Rg.x0 + 80, Rg.x1 - 80);
      if (r.region === region && r.t > 0.5 && Math.abs(h.x - r.x) < 78 && h.y > r.y - 90 && h.etat !== 'ko') { r.fini = true; prendreRoue(r); }
    }
    roues = roues.filter(r => !r.fini);
    for (const v of volants) v.t += dt; volants = volants.filter(v => v.t < v.duree);
  }
  function prendreRoue(r) {
    etat.sac.push(r.k); son.jouer('ramasse'); son.jouer('mineral'); part.emettre('etincelle', r.x, r.y, 12, { vitesse: 360, vie: 0.35, couleur: '#ffd48a', gravite: 100 });
    volants.push({ k: r.k, x: r.x, y: r.y, t: 0, duree: 0.55 });
    plusTard(0.5, () => { etat.cptT = 0.5; });
    if (etat.quete === 'avant') msg.dire(MS.engrenage, 2.4);
    else if (compte() >= 6) plusTard(0.7, () => { msg.dire(MS.six, 4); son.jouer('tresor'); });
  }
  function ouvrirCoffre(c) {
    scene(); const s = h.x >= c.x ? 1 : -1;
    marcher(c.x + s * 205, () => {   // elle se met à côté, on voit le coffre s'ouvrir et les engrenages jaillir
      h.regard = -s; h.m.tourner('profil', -s); clip('tend main', {}, 0.12);
      plusTard(0.3, () => { c.ouvert = true; c.t = 0; son.jouer('grince'); plusTard(0.5, () => son.jouer('tresor')); c.contient.forEach((k, i) => plusTard(0.75 + i * 0.3, () => lacherRoue(k, c.x + (i ? 20 : -20), SOL - 190, i ? 62 : -78, -640))); plusTard(1.7, libre); });
    });
  }

  // ------------------------------------------------------------ salle de la fresque : arrivée, puis lecture de l'encadré
  // elle entre dans le noir, la caméra recule, les deux vasques s'embrasent l'une après l'autre et la fresque apparaît
  function arriveeFresque() {
    const large = { cx: FR.x, zoom: S_FR.zoom, bas: S_FR.bas, duree: 1.5, dureeZ: 1.5 };
    etat.fresqueVue = true; scene(); vueCam = large;
    allumer(1, 1.7); allumer(0, 2.5);
    plusTard(1.7, () => { ouverture = true; if (musique) musique.jouer(C.musique.pensees, 0, 0); });   // la musique part de 0:00 avec la première flamme
    plusTard(2.6, () => h.m.expression('surprise'));
    marcher(FR.arrivee, () => {
      h.m.tourner('dos'); clip('repos', {}, 0.15);
      marcher(FR.arrivee, () => { clip('repos', {}, 0.2); plusTard(1.5, () => {
        cine = { k: -1, i: 0, t: 0, a: 0 };
        dire(C.pensees.fresque, () => { cine = null; ouverture = false; vueCam = Object.assign({}, large, { duree: 1.1, dureeZ: 1.1 }); plusTard(1.5, () => { libre(); h.m.tourner('dos'); msg.dire(MS.avancer, 5); }); });
      }); }, 0.8);
    });
  }
  /** Pendant les pensées : la caméra longe la fresque, plan après plan (C.camera), et change de liste de plans à chaque pensée */
  const EF = () => FR_L / 1600, FR_X0 = S_FR.x0 + 210, FR_L = S_FR.x1 - S_FR.x0 - 420, COUPE = 110 * 1600 / 1686;   // du dessin réduit à 1600 px de large vers le monde (le haut vide de l'image est coupé)
  const surFresque = (p) => [FR_X0 + p[0] * EF(), FR.haut + (p[1] - COUPE) * EF(), p[2] * EF()];
  function majCine(dt) {
    const e = pense.actuelle, k = e ? C.pensees.fresque.findIndex(p => p[0] === e.texte) : cine.k; cine.a = Math.min(1, cine.a + dt * 3);
    if (k >= 0 && k !== cine.k) { cine.k = k; cine.i = 0; cine.t = 0; } if (cine.k < 0) return;
    const L = C.camera[cine.k]; cine.t += dt; while (cine.i < L.length - 1 && cine.t >= L[cine.i][2]) { cine.t -= L[cine.i][2]; cine.i++; }
    const [a, b, d] = L[cine.i], der = cine.i === L.length - 1, fin_ = der && cine.k === C.camera.length - 1, v = cine.t / d;
    const u = fin_ ? doux(v) : der && v > 0.7 ? 0.7 + 0.3 * (1 - Math.exp(-(v - 0.7) / 0.3)) : v, A = surFresque(a), Z = surFresque(b);   // le dernier plan ralentit sans jamais s'arrêter net
    const l = Math.exp(lerp(Math.log(A[2]), Math.log(Z[2]), u)), z = W / l, x = lerp(A[0], Z[0], u) + Math.sin(temps * 0.7) * l * 0.004, y = lerp(A[1], Z[1], u) + Math.sin(temps * 0.9 + 1) * l * 0.004;
    cam.cadrer(x, y + 0.60 * H / z, z, MO.regions.bas);   // le sujet un peu au-dessus du milieu : le cadre des pensées occupe le bas
  }
  function allumer(i, s) { plusTard(s, () => { son.jouer('braise'); cam.secouer(0.18); etat.allume = etat.allume || [0, 0]; etat.allume[i] = 1; const x = FR.piliers[i]; for (let k = 0; k < 46; k++) braise(x + (Math.random() - 0.5) * 130, YF - 20 - Math.random() * 90, 480); }); }
  const YF = 880 - FR.hauteurPilier + 34;   // hauteur du feu des vasques
  const visEncadre = () => { const p = monde(), e = FR.encadre; return !!p && etat.fresqueVue && Math.abs(p.x - e.x) < e.largeur / 2 + 20 && Math.abs(p.y - e.y) < e.largeur * 0.33 + 20; };
  const procheEncadre = () => dansFresque() && etat.fresqueVue && Math.abs(h.x - FR.encadre.x) < 420 && h.prof > 0.45;
  function allerLire() { scene(); const c = h.x >= FR.encadre.x ? 1 : -1; marcher(FR.encadre.x + c * (FR.lecture - FR.encadre.x), () => { h.m.tourner('dos'); clip('repos', {}, 0.15); plusTard(0.25, () => { son.jouer('pierre'); ouvrirPanneau(PAN.stele(voixOff), () => { libre(); h.m.tourner('dos'); }); }); }, 1); }

  // ------------------------------------------------------------ interfaces plein écran (cadran, manivelle, stèle)
  let apresPanneau = null;
  function ouvrirPanneau(P, apres) { panneau = P; apresPanneau = apres; }
  function majPanneau(dt) { const r = panneau.maj(dt); if (r) { const P = panneau, f = apresPanneau; panneau = null; apresPanneau = null; toile.style.cursor = h.lancePierre ? 'crosshair' : 'default'; if (f) f(r, P); } }

  // ------------------------------------------------------------ salle des machines : la cage, la machine, la quête
  const CA = C.cage, MA = C.machine;
  const procheCage = () => region === 'bas' && Math.abs(h.x - CA.x) < 290 && ((etat.quete === 'avant' && cage.etat === 'basse') || (cage.etat === 'haute' && !etat.boitePrise));
  const procheMachine = () => region === 'bas' && Math.abs(h.x - MA.x) < 190 && etat.quete === 'en cours' && cage.etat === 'basse';
  function essayerCage() {   // elle attrape les barreaux, tire de toutes ses forces… rien ; puis elle remarque la machine
    scene(); const c = h.x >= CA.x ? 1 : -1;
    marcher(CA.x + c * 178, () => {
      h.regard = -c; h.m.tourner('profil', -c); clip('souleve', { force: 0 }, 0.15); vueCam = { cx: CA.x, zoom: 1.05, bas: 1140, duree: 0.5, dureeZ: 0.5 };
      plusTard(0.5, () => { h.effort = 0.001; h.m.expression('colere'); son.jouer('effort'); son.jouer('chaine'); });
      plusTard(1.2, () => { son.jouer('effort'); son.jouer('chaine'); });
      plusTard(2.0, () => { h.effort = 0; h.m.parametres({ force: 0 }); son.jouer('clonk'); cam.secouer(0.2); h.m.expression('fatigue'); part.emettre('poussiere', CA.x + c * 120, SOL - 36, 12, { vitesse: 130, vie: 0.7, taille: 10, couleur: '#8a7c6a', gravite: -20 }); });
      plusTard(2.4, () => { clip('repos', {}, 0.3); dire(C.pensees.lourde, () => {
        h.regard = -1; h.m.tourner('profil', -1); vueCam = { cx: MA.x + 60, zoom: 0.95, bas: 1160, duree: 0.8, dureeZ: 0.8 };
        plusTard(1.3, () => dire(C.pensees.machine, () => { etat.quete = 'en cours'; son.jouer('tresor'); bandeau.montrer(MS.queteAcceptee[0], MS.queteAcceptee[1]); libre(); if (REG.aide) plusTard(4.6, () => { aide = 8; }); }));
      }); });
    });
  }
  function ouvrirMachine() {
    scene(); marcher(MA.x + (h.x >= MA.x ? 150 : -150), () => {
      const c = Math.sign(h.x - MA.x); h.regard = -c; h.m.tourner('profil', -c); clip('tend main', {}, 0.15);
      plusTard(0.3, () => {
        if (etat.posees) { ouvrirManivelle(); return; }
        son.jouer('enclenche');
        ouvrirPanneau(PAN.cadran(etat), (r) => {
          if (r === 'fini') { etat.posees = true; son.jouer('vapeur'); ouvrirManivelle(); }
          else { libre(); const n = 6 - compte(); if (n > 0) { msg.dire(n === 1 ? MS.manque1 : MS.manque.replace('{n}', n), 3); if (C.coffres.every(c => c.ouvert) && roues.length === 0) msg.dire(MS.porteurs, 4); } }
        });
      });
    });
  }
  function ouvrirManivelle() {
    clip('manivelle', { angle: 0 }, 0.2); vueCam = { cx: CA.x - 560, zoom: 0.86, bas: MO.bas, duree: 0.6, dureeZ: 0.6 };
    ouvrirPanneau(PAN.manivelle(), (r) => {
      if (r !== 'fini') { cage.h = 0; libre(); return; }
      cage.etat = 'monte'; cage.t = 0; son.jouer('rouages'); clip('repos', {}, 0.2);
    });
  }
  function majCage(dt) {
    cage.t += dt; if (cage.secoue > 0) cage.secoue -= dt; const avant = cage.h;
    if (panneau && panneau.type === 'manivelle') { const u = panneau.progres; h.m.parametres({ angle: panneau.rot }); if (panneau.tenu) cage.secoue = 0.12; cage.h = 0.1 * u; }
    if (cage.etat === 'monte') {
      const u = cage.t / 1.5; cage.h = lerp(0.1, 1, doux(u)); if ((cage.cl = (cage.cl || 0) - dt) < 0) { cage.cl = 0.13; son.jouer('cliquet'); son.jouer('chaine'); }
      if (u >= 1) { cage.etat = 'haute'; cage.t = 0; cage.compte = CA.duree; cage.sec = Math.ceil(CA.duree); son.jouer('clac'); cam.secouer(0.15); msg.dire(MS.attrape, 2.2); libre(); }
    } else if (cage.etat === 'haute') {
      if (etat.boitePrise) { if (cage.t > 0.9) { cage.etat = 'tombe'; cage.v = 0; son.jouer('chaine'); } }
      else {
        cage.compte -= dt; const s = Math.ceil(cage.compte); if (s < cage.sec && s > 0) { cage.sec = s; son.jouer(s <= 3 ? 'alerte' : 'seconde'); }
        if (cage.compte < 3) cage.secoue = 0.1;
        cage.h = cage.compte < 3 ? 1 - 0.05 * (3 - cage.compte) / 3 : 1;
        if (cage.compte <= 0) { cage.etat = 'tombe'; cage.v = 0; son.jouer('chaine'); }
      }
    } else if (cage.etat === 'tombe') {
      cage.v += 2600 * dt; cage.h = Math.max(0, cage.h - cage.v * dt / CA.levee);
      if (cage.h <= 0) { cage.etat = 'basse'; cage.t = 0; cage.secoue = 0.25; son.jouer('cage'); cam.secouer(0.5); part.emettre('poussiere', CA.x - 120, SOL - 34, 14, { vitesse: 260, vie: 0.9, taille: 14, couleur: '#8a7c6a', gravite: -20 }); part.emettre('poussiere', CA.x + 120, SOL - 34, 14, { vitesse: 260, vie: 0.9, taille: 14, couleur: '#8a7c6a', gravite: -20 }); if (!etat.boitePrise) msg.dire(MS.tard, 3.2); }
    }
    cage.dec += (cage.h - avant) * CA.levee;
    if (etat.posees) etat.tourneT += dt * (cage.etat === 'monte' ? 5 : cage.etat === 'tombe' ? -9 : panneau && panneau.type === 'manivelle' ? Math.min(6, Math.abs(panneau.rot - (cage.pr || 0)) / dt) : 0.5);
    cage.pr = panneau && panneau.rot || 0;
  }
  /** Elle attrape la boîte : la cage retombe derrière, la boîte flotte, s'ouvre, libère sa première onde, et la clé en sort */
  function prendreBoite() {
    etat.boitePrise = true; cage.t = 0; scene(); h.m.expression('joie'); son.jouer('tresor'); const c = h.x >= CA.x ? 1 : -1;
    recompense = { t: 0, x0: CA.x, y0: SOL - 104, x1: CA.x + c * 330, y1: SOL - 520, ouv: 0, ouvC: 0, cle: -1, fin: -1 };
    clip('tend main', {}, 0.1);
    plusTard(0.35, () => marcher(recompense.x1, () => { h.m.tourner('face'); clip('repos', {}, 0.2); }));
    vueCam = { cx: recompense.x1, zoom: 1.12, bas: 1120, duree: 0.8, dureeZ: 0.8 };
    plusTard(1.7, () => { etat.artefacts++; msg.dire(MS.artefact, 3); son.jouer('artefact'); J2D.message({ cadeau: 'artefact', nom: C.artefact.nom }); clip('joie', {}, 0.15); });
    plusTard(3.4, () => { clip('repos', {}, 0.25); recompense.ouvC = 1; son.jouer('grince'); h.m.expression('surprise'); });
    plusTard(3.95, () => { boite.lancer(recompense.x1, recompense.y1 - 30, { rayon: 1700, duree: 1.5, motifs: 34 }); son.jouer('onde'); cam.secouer(0.55); etat.souffle = 1; });
    plusTard(5.2, () => { recompense.cle = 0; son.jouer('cle'); });
    plusTard(6.6, () => { etat.cle = true; dire([...(etat.porteVue ? C.pensees.cleConnue : C.pensees.cle), ...C.pensees.magie], () => {
      recompense.ouvC = 0; recompense.fin = 0; etat.boite = true; etat.quete = 'finie'; son.jouer('page');
      bandeau.montrer(MS.queteFinie[0], MS.queteFinie[1]); bandeau.montrer(MS.arme[0], MS.arme[1], { duree: 5.5 }); libre();
    }); });
  }

  // ------------------------------------------------------------ la porte scellée, au bout du couloir des tableaux
  const PS = C.porteScellee, prochePorte = () => region === 'haut' && h.x < PS.x + 340 && !etat.porteOuverte;
  // sa main se pose sur la poignée : le bras vise le point (PS.poignee), le corps se place à la bonne distance
  const ALLONGE = 106, poigneeX = PS.x + PS.poignee[0], poigneeY = SOL - PS.poignee[1];
  const tenirPoignee = (tire) => { h.regard = -1; h.m.tourner('profil', -1); clip('poignee', { tire: tire || 0 }, 0.18); };
  function examinerScellee() {
    scene(); etat.porteVue = true; marcher(poigneeX + ALLONGE, () => {
      h.x = poigneeX + ALLONGE; tenirPoignee(0);
      for (const t of [0.45, 0.85]) plusTard(t, () => { son.jouer('toc'); etat.porteSecoue = 0.22; h.m.parametres({ tire: 1 }); plusTard(0.16, () => h.m.parametres({ tire: 0 })); });   // elle secoue la poignée : rien
      plusTard(1.35, () => { clip('repos', {}, 0.25); dire([...C.pensees.scellee, ...C.pensees.rapprochement], libre); });
    });
  }
  function ouvrirScellee() {
    scene(); marcher(poigneeX + ALLONGE, () => {
      h.x = poigneeX + ALLONGE; tenirPoignee(0); etat.porteCle = { t: 0 }; msg.dire(MS.cle, 2.2); vueCam = { cx: PS.x + 500, zoom: 1.1, bas: 1150, duree: 0.7, dureeZ: 0.7 };
      plusTard(0.9, () => { son.jouer('serrure'); cam.secouer(0.1); });
      plusTard(1.45, () => { etat.porteCle = null; h.m.parametres({ tire: 1 }); son.jouer('enclenche'); });
      plusTard(1.75, () => { etat.porteOuverte = 0.001; son.jouer('grince'); clip('repos', {}, 0.25); h.m.expression('sourire'); });
      plusTard(2.7, terminer);   // la porte est ouverte : noir. Cacasouille n'entre pas ici, elle entre dans la vidéo 2.4 (de face)
    });
  }

  // ------------------------------------------------------------ portes et actions
  const porteProche = () => C.portes.find(p => p.vers && p.region === region && Math.abs(h.x - p.x) < 130);
  const coffreProche = () => C.coffres.find(c => !c.ouvert && region === 'haut' && Math.abs(h.x - c.x) < 150);
  const procheSquelette = () => region === 'haut' && etat.squeletteVu && Math.abs(h.x - sq.x - 120) < 320;
  function agir() {
    if (procheEncadre()) { allerLire(); return; }
    if (procheCage()) { if (cage.etat === 'haute') prendreBoite(); else essayerCage(); return; }
    if (procheMachine()) { ouvrirMachine(); return; }
    const c = coffreProche(); if (c) { ouvrirCoffre(c); return; }
    if (prochePorte()) { if (etat.cle) ouvrirScellee(); else examinerScellee(); return; }
    const p = porteProche();
    if (p) {
      if (p.id === 'cuivre bas' && etat.quete === 'avant') { scene(); dire(C.pensees.dabord, libre); return; }
      etat.portes[p.id] = true; etat.portes[p.vers.porte] = true; son.jouer('grince'); allerA(p.vers.x, p.vers.region, () => { h.regard = p.vers.region === 'haut' ? -1 : 1; h.m.tourner('profil', h.regard); }); return;
    }
    if (procheSquelette()) parlerSquelette();
  }
  function allerA(x, reg, apres) {
    fondu = { a: fondu.a, cible: 1, vitesse: 3, apres: () => { region = reg; h.x = x; h.y = SOL; h.prof = 0; h.vx = h.vy = 0; h.auSol = true; cailloux = []; const s = salleA(x); obsc = s.obscurite; cam.cadrer(x + (reg === 'haut' ? -240 : 240), s.bas || MO.bas, s.zoom, MO.regions[reg]); if (apres) apres(); } };
  }
  // dans « Cadeau Noël », la vidéo 2.4 suit sans fondu : les sons du niveau s'éteignent avec l'image, et pas de carte de fin
  const SEUL = parent === window;
  function eteindre() { if (!SEUL && son.ac && son.maitre) { son.maitre.gain.setTargetAtTime(0, son.ac.currentTime, 0.25); if (musique) musique.arreter(1); if (voixOff) voixOff.arreter(1); } }
  function terminer() { fondu = { a: fondu.a, cible: 1, vitesse: 0.8, apres: () => { fin = FIN.creer({ t: -0.3, fondu: 0.9, sortir: eteindre }); } }; }

  // ------------------------------------------------------------ dialogue avec le squelette (moteur du 3.2, voix fournies par Louenn)
  function parlerSquelette() {
    scene(); const x = sq.x + C.squelette.distance;
    marcher(x, () => { h.regard = -1; h.m.tourner('profil', -1); clip('repos', {}, 0.15); vueCam = { cx: sq.x + 185, zoom: 1.32, bas: 1096, duree: 0.7, dureeZ: 0.7, dialogue: true }; plusTard(0.45, () => { const premier = !etat.squeletteVu; etat.squeletteVu = true; sq.cible = 1; son.jouer('os'); if (premier) plusTard(0.7, () => dialoguer('rencontre')); else plusTard(0.4, () => dialoguer('menu')); }); });
  }
  function dialoguer(nom) { dialogue = { liste: C.dialogues[nom].slice(), i: 0, ligne: null, branche: nom }; scene(); suivante(); }
  const propre = (t) => t.replace(/ ([!?:;»])/g, ' $1').replace(/« /g, '« ');
  function finDialogue() { dialogue = null; sq.bouche = 0; sq.cible = 0.35; sq.lasC = 0; libre(); h.sourd = 0.3; }
  function suivante() {
    const D = dialogue; if (!D) return; sq.boucheC = 0;
    if (D.i >= D.liste.length) { finDialogue(); return; }
    const it = D.liste[D.i++];
    if (Array.isArray(it)) {
      const [qui, t, o] = it, mo = couperLongue(propre(t)), texte = mo[0];
      if (mo.length > 1) D.liste.splice(D.i, 0, ...mo.slice(1).map(m => [qui, m, Object.assign({}, o)]));
      D.ligne = { qui, texte, t: 0, n: 0, fin: false, blip: 0 };
      if (qui === 'C') { if (o && o.expression) h.m.expression(o.expression); h.m.dire(texte.replace(/[…?!.]/g, ' '), texte.length / 34); if (h.clip !== 'parle') clip('parle', {}, 0.2); sq.lasC = 0; }
      else { if (h.clip === 'parle') clip('repos', {}, 0.2); sq.lasC = o && o.las ? 1 : 0; sq.cible = 1; }
    } else if (it.action) { D.ligne = null; ACTIONS[it.action](suivante); }
    else if (it.choix) { D.ligne = null; if (h.clip === 'parle') clip('repos', {}, 0.2); sq.lasC = 0; choix = { liste: it.choix, Q: UI.choix(it.choix.map(c => propre(c[0])), { son, icone: 'vie lune', lus: it.choix.map(c => etat.lus[c[1]]) }) }; }
    else if (it.aller) { D.liste = C.dialogues[it.aller].slice(); D.i = 0; suivante(); }
  }
  function couperLongue(t) {
    if (t.length <= 118) return [t]; const coupes = [], re = /[.!?…]+\s/g; let m; while ((m = re.exec(t))) coupes.push(m.index + m[0].length);
    const mil = t.length / 2; let k = -1; for (const c of coupes) if (c > 24 && t.length - c > 24 && (k < 0 || Math.abs(c - mil) < Math.abs(k - mil))) k = c;
    return k < 0 ? [t] : [t.slice(0, k).trim(), ...couperLongue(t.slice(k).trim())];
  }
  const ACTIONS = { sursaut(f) { h.m.expression('peur'); son.jouer('touchee'); cam.secouer(0.25); h.vy = -420; h.auSol = false; h.vx = 320; plusTard(0.55, () => { h.vx = 0; clip('repos', {}, 0.1); f(); }); } };
  function choisir(k) { const s = choix.liste[k][1]; choix = null; etat.lus[s] = true; dialogue.liste = C.dialogues[s].slice(); dialogue.i = 0; suivante(); }
  function majDialogue(dt) {
    if (choix) { const k = choix.Q.maj(dt, E); if (k >= 0) choisir(k); return; }
    const L = dialogue && dialogue.ligne; if (!L) return; L.t += dt;
    if (E.appuye('passer') && L.t > 0.1) { son.jouer('page'); for (let i = 0; i < 80 && dialogue && dialogue.ligne; i++) { dialogue.ligne = null; suivante(); } h.m.labiale = null; return; }   // M : jusqu'au prochain choix
    const total = L.texte.length, avant = Math.floor(L.n), vit = L.qui === 'S' ? 30 : 40;
    if (L.t > 0.18) L.n = Math.min(total, L.n + dt * vit * (/[.…,?!]/.test(L.texte[Math.floor(L.n)] || '') ? 0.35 : 1));
    if (Math.floor(L.n) > avant) {
      const c = L.texte[Math.floor(L.n) - 1];
      if (c && /[\p{L}\d]/u.test(c)) {
        if (L.qui === 'S') { if (L.blip++ % 2 === 0) son.jouerEchantillon('voix', { vitesse: 0.9 + Math.random() * 0.22, volume: R.sons.squelette }); sq.boucheC = 0.35 + Math.random() * 0.65; }
        else if (L.blip++ % 2 === 0) son.jouer('blip', R.sons.voix);
      } else if (L.qui === 'S') { sq.boucheC = 0; if (c === '?') son.jouerEchantillon('voix question', { volume: R.sons.squelette }); }
    }
    if (L.n >= total) { L.fin = true; sq.boucheC = 0; }
    if (L.t > 0.25 && (E.appuye('agir') || E.appuye('saut') || E.appuye('frapper'))) { if (!L.fin) { L.n = total; L.fin = true; h.m.labiale = null; } else { son.jouer('page'); suivante(); } }
  }
  function majSquelette(dt) {
    const k = (v) => cl(dt * v, 0, 1);
    sq.eveil = lerp(sq.eveil, sq.cible, k(sq.cible > sq.eveil ? 3.2 : 1.4)); sq.bouche = lerp(sq.bouche, sq.boucheC, k(26)); sq.las = lerp(sq.las, sq.lasC, k(3));
    sq.m.parametres({ eveil: sq.eveil, bouche: sq.bouche, las: sq.las }); sq.m.maj(dt);
    // première rencontre : il parle quand elle passe devant lui
    if (!etat.squeletteVu && region === 'haut' && h.auSol && h.etat === 'libre' && !h.auto && h.x < sq.x + 470 && h.x > sq.x - 100) parlerSquelette();
  }

  // ------------------------------------------------------------ braises de la salle de la fresque
  let braises = [];
  const BR = ['255,214,120', '255,138,42', '214,48,14'].map(c => { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(0.4, `rgba(${c},0.5)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return k; });
  function braise(x, y, v) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, s = v * (0.3 + Math.random() * 0.7); braises.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, vie: 3 + Math.random() * 5, r: 5 + Math.random() * 11, f: Math.random() * 6.28, d: Math.random() < 0.5 ? -1 : 1 }); }
  function majBraises(dt) {
    etat.allume = etat.allume || [0, 0]; for (const i of [0, 1]) etat.feu[i] = lerp(etat.feu[i], etat.allume[i], cl(dt * 2.6, 0, 1));
    const pres = region === 'bas' && h.x > S_FR.x0 - 1200 && h.x < S_FR.x1 + 1200;
    if (pres && !gel || pres && braises.length < 150) for (const i of [0, 1]) if (etat.feu[i] > 0.3 && Math.random() < dt * 11) braise(FR.piliers[i] + (Math.random() - 0.5) * 180, YF - 10, 300);
    if (pres && etat.feu[0] + etat.feu[1] > 1 && Math.random() < dt * 13) { const x = S_FR.x0 + 260 + Math.random() * (S_FR.x1 - S_FR.x0 - 520); braises.push({ x, y: 760 - Math.random() * 1500, vx: 0, vy: -20, t: 0, vie: 4 + Math.random() * 4, r: 4 + Math.random() * 8, f: Math.random() * 6.28, d: Math.random() < 0.5 ? -1 : 1 }); }
    for (const b of braises) { b.t += dt; b.vx += (b.d * 46 * Math.sin(b.t * 0.9 + b.f) + (FR.x - b.x) * 0.012 - b.vx * 0.5) * dt * 2; b.vy += (-46 - b.vy) * dt * 0.9; b.x += b.vx * dt; b.y += b.vy * dt; }
    braises = braises.filter(b => b.t < b.vie && b.y > S_FR.plafond);
    const proxF = pres ? cl(1 - Math.max(0, Math.abs(h.x - FR.x) - 2000) / 900, 0, 1) * (etat.feu[0] + etat.feu[1]) / 2 : 0, proxO = region === 'bas' ? cl(1 - Math.abs(h.x - C.four.x) / 1500, 0, 1) : 0, v = Math.max(proxF * R.sons.vasques, proxO * R.sons.four), vk = Math.max(proxF, proxO * 0.7);
    son.feu(v); if (vk > 0.25 && !pense.active && !(panneau && panneau.type === 'stele') && Math.random() < dt * 3 * vk) son.jouer('crepite', R.sons.crepite);
    // la musique : présente de la première torche à la fin des pensées, puis très très basse ; presque rien sous la voix de la légende ; elle s'éteint quand on quitte la salle
    if (musique && musique.joue) { const M = C.musique, c = ouverture ? M.pensees : panneau && panneau.type === 'stele' ? M.lecture : dansFresque() ? M.ensuite : 0; if (Math.abs(c - (musique.vise === undefined ? -1 : musique.vise)) > 1e-6) { musique.vise = c; musique.volume(c, c ? 2.8 : 4); } }
  }

  // ------------------------------------------------------------ mise à jour générale
  function maj(dt) {
    temps += dt;
    son.majPistes(dt);
    if (E.appuye('pause') && !fin && !panneau && !(intro && !intro.fini)) { menu.ouvrir(); B.enPause = true; son.pausePistes(true); return; }
    gel = pense.active || !!panneau || !!(intro && !intro.fini);
    if (intro && !intro.fini) intro.maj(dt, E); else if (panneau) majPanneau(dt); else pense.maj(dt, E);
    if (intro && intro.fini && !intro.suite) { intro.suite = true; if (REG.aide) aide = 12; }
    if (!gel) {
      if (aide > 0) aide -= dt; if (dialogue) majDialogue(dt);
      for (const m of minuteries.splice(0)) { m.t -= dt; if (m.t <= 0) m.f(); else minuteries.push(m); }
    }
    if (E.appuye('aide')) aide = aide > 0 ? 0 : 999;
    if (E.appuye('son') && !E.appuye('passer')) son.basculer();
    if (fin) FIN.maj(fin, dt, E);   // 31 déc. : la page de fin reste le temps d'être lue
    if (h.effort) { h.effort = Math.min(1, h.effort + dt * 1.3); h.m.parametres({ force: h.effort }); cage.secoue = 0.1; }
    majHeroine(dt); if (!fin) majEnnemis(dt); majCage(dt); majSquelette(dt); majBraises(dt);
    if (!gel) { majCailloux(dt); majRoues(dt); }
    boite.maj(dt, (o, r0, r1) => {
      for (const e of ennemis) if (vulnerable(e) && e.region === region && !o.touches.has(e.id)) { const d = Math.hypot(e.x - o.x, e.y - 40 - o.y); if (d < r1 + 30) { o.touches.add(e.id); frapperEnnemi(e, R.onde.degats, Math.sign(e.x - o.x) || 1, e.x, e.y - 30); } }
      for (const d of decor) if (d.tableau || d.armure) { const k = Math.abs(d.x - o.x); if (k >= r0 && k < r1) d.osc = 1; }
    });
    for (const d of decor) if (d.armure) d.vu = cl(d.vu + dt * (!fondu.apres && !dialogue && region === regionDe(d.x) && Math.abs(h.x - d.x) < 250 ? 3.2 : -4), 0, 1);   // l'écriteau se déplie quand elle s'approche
    if (etat.porteSecoue > 0) etat.porteSecoue -= dt;
    for (const d of decor) if (d.osc > 0) { d.oscT += dt; d.osc = Math.max(0, d.osc - dt * 0.55); }
    if (recompense) { const r = recompense; r.t += dt; r.ouv = lerp(r.ouv, r.ouvC, cl(dt * 6, 0, 1)); if (r.cle >= 0) r.cle += dt; if (r.fin >= 0) { r.fin += dt; if (r.fin > 0.7) recompense = null; } }
    if (etat.souffle > 0) etat.souffle = Math.max(0, etat.souffle - dt * 0.7);
    for (const c of C.coffres) if (c.ouvert) c.t += dt;
    if (etat.porteOuverte) etat.porteOuverte = Math.min(1, etat.porteOuverte + dt * 1.8); if (etat.porteCle) etat.porteCle.t += dt;
    if (etat.cptT > 0) etat.cptT -= dt;
    part.maj(dt); msg.maj(dt); bandeau.maj(dt); if (coupVie) { coupVie.t += dt; if (coupVie.t > 0.7) coupVie = null; }
    // vapeur de la machine et du four
    if (region === 'bas' && h.x < 3600) { if (Math.random() < dt * 3) part.emettre('poussiere', C.four.x + 88, SOL - 40 - C.four.hauteur, 1, { vitesse: 60, vie: 1.8, taille: 22, couleur: '#8b8078', gravite: -50, angle: -1.3, dispersion: 0.6 }); if (etat.posees && Math.random() < dt * 5) part.emettre('poussiere', MA.x, SOL - 40 - MA.hauteur, 1, { vitesse: 90, vie: 1.3, taille: 18, couleur: '#b8aea2', gravite: -60, angle: -1.57, dispersion: 0.9 }); }
    // déclencheurs
    if (h.etat === 'libre' && h.auSol && !gel && !dialogue && !fondu.apres) {
      if (!etat.fresqueVue && region === 'bas' && h.x < S_FR.x1 - 120) arriveeFresque();
      else if (!etat.cageVue && region === 'bas' && h.x < CA.x + 480) { etat.cageVue = true; scene(); clip('repos', {}, 0.15); vueCam = { cx: CA.x + 160, zoom: 1, bas: 1150, duree: 0.6, dureeZ: 0.6 }; plusTard(0.8, () => dire(C.pensees.boite, libre)); }
      else if (!etat.porteVue && !etat.cle && region === 'haut' && h.x < PS.x + 190) examinerScellee();
    }
    // fondu
    if (fondu.cible !== fondu.a) { fondu.a = fondu.cible > fondu.a ? Math.min(1, fondu.a + dt * fondu.vitesse) : Math.max(0, fondu.a - dt * fondu.vitesse); if (fondu.a === 1 && fondu.apres) { const f = fondu.apres; fondu.apres = null; f(); if (!fin) { fondu.cible = 0; fondu.vitesse = 2.5; } } }
    // caméra : chaque salle a son zoom ; une scène peut imposer son cadrage
    const Rg = MO.regions[region], s = salleA(h.x);
    if (cine) majCine(dt);
    else if (vueCam) cam.suivre(dt, vueCam.cx, vueCam.bas + (choix ? 235 : 0), vueCam.zoom, Rg, vueCam.duree, vueCam.dureeZ);
    else if (s.id === 'fresque') cam.suivre(dt, FR.x, s.bas, s.zoom, Rg, 0.8, 0.8);
    else { h.vise = lerp(h.vise || 0, h.regard * 260, cl(dt * 2.2, 0, 1)); cam.suivre(dt, h.x + h.vise, MO.bas, s.zoom, Rg, cam.z < 0.8 ? 0.6 : 0.32, 0.7); }
    const feux = (etat.feu[0] + etat.feu[1]) / 2; obsc = lerp(obsc, s.id === 'fresque' ? lerp(0.93, s.obscurite, feux) : s.obscurite, cl(dt * 2, 0, 1));
  }

  // ------------------------------------------------------------ dessin : le monde est dessiné sous un zoom (cam.z)
  const LV = () => W / cam.z, HV = () => H / cam.z;   // largeur et hauteur visibles, en pixels du monde
  const vis = (x0, x1) => x1 >= cam.x - 80 && x0 <= cam.x + LV() + 80;
  const zoomer = () => ctx.setTransform(cam.z, 0, 0, cam.z, 0, 0);
  const MOTIFS = {}, MAT = new DOMMatrix();
  function motifPret(n, e, sombre) {
    const cle = n + '|' + e + '|' + (sombre || 0); if (MOTIFS[cle]) return MOTIFS[cle];
    const im = IMG[n], c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * e)); c.height = Math.max(1, Math.round(im.height * e));
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); if (sombre) { g.fillStyle = sombre; g.fillRect(0, 0, c.width, c.height); }
    return (MOTIFS[cle] = ctx.createPattern(c, n.startsWith('sol p') || n.startsWith('sol d') ? 'repeat-x' : 'repeat'));
  }
  function motif(n, e, ox, oy, sombre) { const p = motifPret(n, e, sombre); MAT.e = Math.round(cam.sx(ox || 0)); MAT.f = Math.round(cam.sy(oy || 0)); p.setTransform(MAT); return p; }
  function image(n, x, y, e, o) {   // x centre, y bas (o.centre : y centre)
    o = o || {}; const im = typeof n === 'string' ? IMG[n] : n, w = im.width * e, hh = im.height * e, X = cam.sx(x) - w / 2, Y = o.centre ? cam.sy(y) - hh / 2 : cam.sy(y) - hh;
    if (o.rot || o.miroir) { ctx.save(); ctx.translate(X + w / 2, Y + (o.pivot === undefined ? 0.5 : o.pivot) * hh); if (o.rot) ctx.rotate(o.rot); if (o.miroir) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -(o.pivot === undefined ? 0.5 : o.pivot) * hh, w, hh); ctx.restore(); } else ctx.drawImage(im, X, Y, w, hh);
    return [X, Y, w, hh];
  }
  const CACHE = {};
  function sombreNet(n, k) { const cle = 'net' + n + k; if (CACHE[cle]) return CACHE[cle]; const im = IMG[n], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.filter = `brightness(${1 - k})`; g.drawImage(im, 0, 0); return (CACHE[cle] = c); }
  function assombri(n, k) { const cle = n + k; if (CACHE[cle]) return CACHE[cle]; const im = IMG[n], c = document.createElement('canvas'); c.width = im.width + 16; c.height = im.height + 16; const g = c.getContext('2d'); g.filter = `brightness(${1 - k}) blur(3px)`; g.drawImage(im, 8, 8); return (CACHE[cle] = c); }
  const poly = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(cam.sx(x), cam.sy(y)) : ctx.moveTo(cam.sx(x), cam.sy(y)))); ctx.closePath(); };
  const degV = (y0, y1, c0, c1) => { const g = ctx.createLinearGradient(0, cam.sy(y0), 0, cam.sy(y1)); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
  const degH = (x0, x1, c0, c1) => { const g = ctx.createLinearGradient(cam.sx(x0), 0, cam.sx(x1), 0); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
  const halo = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); };

  function dessinerFond() {
    ctx.fillStyle = '#07060b'; ctx.fillRect(0, 0, LV(), HV());
    for (const s of MO.salles) {
      if (s.region !== region || !vis(s.x0, s.x1)) continue;
      if (s.sol === 'fresque') { dessinerFresque(s); continue; }
      const bas = SOL - (s.sol === 'dalle' ? 105 : 92), x0 = cam.sx(s.x0), L = s.x1 - s.x0, P = s.plafond;
      ctx.fillStyle = motif('sol gravier', 0.7, 0, 0, 'rgba(6,4,9,0.9)'); ctx.fillRect(x0, Math.min(0, cam.sy(P)), L, Math.max(0, cam.sy(P)));   // la roche au-dessus de la salle
      ctx.fillStyle = motif(s.mur, s.echelle, s.x0, P); ctx.fillRect(x0, cam.sy(P), L, bas - P);
      ctx.fillStyle = degV(P, P + 170, 'rgba(0,0,0,0.75)', 'rgba(0,0,0,0)'); ctx.fillRect(x0, cam.sy(P), L, 170);
      ctx.fillStyle = degV(bas - 140, bas, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.55)'); ctx.fillRect(x0, cam.sy(bas - 140), L, 140);
      for (const [a, b] of [[s.x0, s.x0 + 190], [s.x1, s.x1 - 190]]) { ctx.fillStyle = degH(a, b, 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(Math.min(a, b)), cam.sy(P), 190, bas - P); }
      poutres(s.x0, s.x1, P);
    }
  }
  function poutres(x0, x1, P) {
    const py = cam.sy(P); ctx.save(); ctx.beginPath(); ctx.rect(cam.sx(x0), py - 400, x1 - x0, 1400); ctx.clip();
    ctx.fillStyle = '#120d0a'; ctx.fillRect(cam.sx(x0), py - 16, x1 - x0, 22);
    for (let x = Math.ceil((x0 - 100) / 560) * 560 + 140; x < x1; x += 560) {
      if (!vis(x - 200, x + 200)) continue; const X = cam.sx(x), g = ctx.createLinearGradient(X - 34, 0, X + 34, 0); g.addColorStop(0, '#1b130d'); g.addColorStop(0.5, '#3a2a1d'); g.addColorStop(1, '#120c08');
      ctx.fillStyle = g; ctx.fillRect(X - 34, py - 60, 68, 92); ctx.fillStyle = '#0c0806'; ctx.fillRect(X - 34, py + 24, 68, 8); ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.arc(X - 18, py + 8, 4, 0, 7); ctx.arc(X + 18, py + 8, 4, 0, 7); ctx.fill();
      if ((x / 560 | 0) % 3 === 0) toileA(X + 34, py + 32, 1, x); if ((x / 560 | 0) % 4 === 1) toileA(X - 34, py + 32, -1, x);
    }
    ctx.restore();
  }
  function toileA(x, y, s, graine) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, 1); ctx.strokeStyle = 'rgba(220,220,230,0.22)'; ctx.lineWidth = 1.2; const R0 = 70 + (graine % 5) * 12;
    for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R0, Math.sin(a) * R0); ctx.stroke(); }
    for (let r = 14; r < R0; r += 13) { ctx.beginPath(); for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2, rr = r * (1 - 0.12 * Math.sin(i * 2.3)), px = Math.cos(a) * rr, py = Math.sin(a) * rr; i ? ctx.quadraticCurveTo(Math.cos(a - 0.15) * rr * 0.9, Math.sin(a - 0.15) * rr * 0.9, px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.restore();
  }
  // ---- la salle de la fresque : la gravure EST le mur du fond, d'une colonne géante à l'autre ; murs de côté, voûte dans l'ombre, dalles qui la reflètent
  const DP = 210;
  function dessinerFresque(s) {
    const x0 = s.x0, x1 = s.x1, b0 = x0 + DP, b1 = x1 - DP, P = FR.haut, mur = FR.mur, yc = FR.bas, I = IMG['fresque mur'], w = b1 - b0, hh = w * I.height / I.width;
    ctx.fillStyle = '#040205'; ctx.fillRect(cam.sx(x0), cam.sy(P) - 900, x1 - x0, 940 - P + 900);
    ctx.drawImage(I, cam.sx(b0), cam.sy(yc) - hh, w, hh);
    ctx.fillStyle = degV(P, P + 620, 'rgba(4,2,4,0.86)', 'rgba(4,2,4,0)'); ctx.fillRect(cam.sx(b0), cam.sy(P), w, 620);   // la voûte se perd dans le noir
    ctx.fillStyle = degV(yc - 420, yc, 'rgba(0,0,0,0)', 'rgba(8,3,1,0.42)'); ctx.fillRect(cam.sx(b0), cam.sy(yc - 420), w, 420);
    // soubassement mouluré, d'un bord à l'autre
    ctx.fillStyle = motif('mur pierre', 0.62, x0, yc + 12); ctx.fillRect(cam.sx(b0), cam.sy(yc), w, mur - yc); ctx.fillStyle = 'rgba(70,34,12,0.42)'; ctx.fillRect(cam.sx(b0), cam.sy(yc), w, mur - yc);
    ctx.fillStyle = degV(yc, mur, 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.7)'); ctx.fillRect(cam.sx(b0), cam.sy(yc), w, mur - yc);
    for (const [y, h1, c0, c1] of [[yc - 34, 14, '#8a5c38', '#55351e'], [yc - 20, 22, '#6d4527', '#301b0e'], [mur - 16, 18, '#4a2f1b', '#1c100a']]) { ctx.fillStyle = degV(y, y + h1, c0, c1); ctx.fillRect(cam.sx(b0), cam.sy(y), w, h1); ctx.fillStyle = 'rgba(255,190,120,0.28)'; ctx.fillRect(cam.sx(b0), cam.sy(y), w, 2.5); }
    ctx.fillStyle = degV(yc + 2, yc + 26, 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(b0), cam.sy(yc + 2), w, 24);
    // murs de côté, en fuite
    for (const [a, b] of [[x0, b0], [x1, b1]]) { poly([[a, P - 200], [b, P], [b, mur], [a, 915]]); ctx.fillStyle = '#0d0705'; ctx.fill(); ctx.fillStyle = degH(a, b, 'rgba(0,0,0,0.5)', 'rgba(90,42,16,0.35)'); ctx.fill(); }
    // colonnes géantes aux deux angles : elles encadrent la fresque et portent la voûte
    const C0 = sombreNet('pilier sombre', 0.25), hc = 2180, ec = hc / C0.height, lc = C0.width * ec;
    for (const [x, d] of [[b0 + 26, 1], [b1 - 26, -1]]) {
      ctx.fillStyle = degH(x + d * lc * 0.2, x + d * (lc * 0.5 + 330), 'rgba(0,0,0,0.72)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(Math.min(x + d * lc * 0.2, x + d * (lc * 0.5 + 330))), cam.sy(P), lc * 0.3 + 330, yc - P);   // leur ombre sur la pierre gravée
      image(C0, x, 752, ec, { miroir: d < 0 });
    }
    // l'encadré de la légende
    const e = FR.encadre, EI = IMG.encadre, k = e.largeur / EI.width, pr = etat.fresqueVue && !panneau && !cine ? (visEncadre() || procheEncadre() ? 1 : 0.35) : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(cam.sx(e.x) - e.largeur / 2 + 6, cam.sy(e.y) - EI.height * k / 2 + 12, e.largeur, EI.height * k); image('encadre', e.x, e.y, k, { centre: true });
    ctx.save(); ctx.fillStyle = 'rgba(46,24,12,0.75)'; for (let i = 0; i < 7; i++) { const l = e.largeur * [0.62, 0.66, 0.6, 0.66, 0.64, 0.55, 0.4][i]; ctx.fillRect(cam.sx(e.x) - l / 2, cam.sy(e.y) - 50 + i * 15, l, 5); } ctx.restore();   // lignes gravées, illisibles de loin
    if (pr) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = pr * (0.5 + 0.3 * Math.sin(temps * 3)); halo(cam.sx(e.x), cam.sy(e.y), 260, 'rgba(255,170,80,0.55)'); ctx.restore(); }
  }
  function solFresque(s) {
    const x0 = s.x0, x1 = s.x1, mur = FR.mur, b0 = x0 + DP, b1 = x1 - DP; ctx.save(); poly([[b0, mur], [b1, mur], [x1, 915], [x1, SOL + 79], [x0, SOL + 79], [x0, 915]]); ctx.clip();
    ctx.drawImage(IMG['sol fresque'], cam.sx(x0), cam.sy(mur), x1 - x0, SOL + 79 - mur);
    // les dalles polies renvoient la fresque, à l'envers et brouillée
    { const I = IMG['fresque mur'], f = (etat.feu[0] + etat.feu[1]) / 2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2 * f; ctx.translate(0, cam.sy(mur)); ctx.scale(1, -1); ctx.drawImage(I, 0, I.height * 0.42, I.width, I.height * 0.58, cam.sx(b0), -330, b1 - b0, 330); ctx.restore(); }
    ctx.fillStyle = degV(mur, mur + 80, 'rgba(0,0,0,0.72)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(x0), cam.sy(mur), x1 - x0, 80);
    // reflets du feu sur les dalles
    ctx.globalCompositeOperation = 'lighter'; FR.piliers.forEach((x, i) => { const f = etat.feu[i] * (0.9 + 0.1 * Math.sin(temps * 11 + i * 2)); if (f > 0.02) { ctx.save(); ctx.translate(cam.sx(x), cam.sy(880)); ctx.scale(1, 0.24); halo(0, 0, 1250, `rgba(255,120,40,${0.36 * f})`); ctx.restore(); } }); ctx.restore();
    const im = IMG['sol pave'], ph = im.height * 0.26, y = SOL + 34; ctx.save(); ctx.beginPath(); ctx.rect(cam.sx(x0), cam.sy(y), x1 - x0, 46); ctx.clip();   // tranche du sol, comme dans les couloirs
    for (let x = x0; x < x1; x += im.width * 0.9 - 2) if (vis(x, x + im.width)) ctx.drawImage(im, 0, im.height - ph, im.width, ph, cam.sx(x), cam.sy(y), im.width * 0.9, 46); ctx.fillStyle = 'rgba(40,18,4,0.35)'; ctx.fillRect(cam.sx(x0), cam.sy(y), x1 - x0, 46); ctx.restore();
  }
  // ---- les passages : une chaîne de pierre sort du mur entre deux salles, un linteau la coiffe, un seuil de dalles usées sépare les deux sols
  const proprePassage = (p) => p.region === region && vis(p.x - 420, p.x + 420);
  function lueurPassage(p) {   // force de la lumière qui déborde de la salle voisine
    if (!p.lueur) return 0; return p.lueur[2] === 'vasques' ? (etat.feu[0] + etat.feu[1]) / 2 * (0.93 + 0.07 * Math.sin(temps * 9)) : 0.9 + 0.1 * Math.sin(temps * 12);
  }
  function dessinerPassages() {
    for (const p of MO.passages) {
      if (!proprePassage(p)) continue; const x = p.x, base = SOL - 98, mt = p.monte === undefined ? p.haut : p.monte, I = IMG['chaine pierre'], Se = IMG.seuil, so = sombreNet('socle', 0.5), f = lueurPassage(p);
      // ombres portées sur les deux murs et sur les deux sols
      for (const d of [-1, 1]) { const a = x + d * 130, b = x + d * 360; ctx.fillStyle = degH(a, b, 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(Math.min(a, b)), cam.sy(p.haut - 6), 230, base - p.haut + 12); ctx.fillStyle = degH(a, b, 'rgba(0,0,0,0.62)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(Math.min(a, b)), cam.sy(base - 12), 230, SOL + 80 - base + 12); }
      // la lumière de la salle voisine glisse sur le sol et le mur du couloir
      if (f > 0.02) { const d = p.lueur[0], a = x + d * 120, b = x + d * 1250; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = degH(a, b, `rgba(${p.lueur[1]},${0.26 * f})`, `rgba(${p.lueur[1]},0)`); ctx.fillRect(cam.sx(Math.min(a, b)), cam.sy(base), 1130, SOL + 79 - base); ctx.beginPath(); ctx.rect(cam.sx(Math.min(x, b)), cam.sy(p.haut), 1250, base - p.haut); ctx.clip(); ctx.translate(cam.sx(x + d * 60), cam.sy(base - 60)); ctx.scale(1, 0.72); halo(0, 0, 720, `rgba(${p.lueur[1]},${0.24 * f})`); ctx.restore(); }
      // la chaîne de pierre
      ctx.save(); ctx.beginPath(); ctx.rect(cam.sx(x - 170), cam.sy(mt - 8), 340, base - mt + 10); ctx.clip(); for (let y = base - I.height; y > mt - 8 - I.height; y -= I.height) ctx.drawImage(I, cam.sx(x) - I.width / 2, cam.sy(y), I.width, I.height);
      const g = ctx.createLinearGradient(cam.sx(x - 160), 0, cam.sx(x + 160), 0); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.3, 'rgba(0,0,0,0.12)'); g.addColorStop(0.7, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g; ctx.fillRect(cam.sx(x - 170), cam.sy(mt - 8), 340, base - mt + 10); if (mt < p.haut) { ctx.fillStyle = degV(mt, p.haut, 'rgba(0,0,0,0.75)', 'rgba(0,0,0,0.25)'); ctx.fillRect(cam.sx(x - 170), cam.sy(mt - 8), 340, p.haut - mt + 8); } ctx.restore();
      if (f > 0.02) { const d = -p.lueur[0]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createLinearGradient(cam.sx(x + d * 158), 0, cam.sx(x - d * 30), 0); gl.addColorStop(0, `rgba(${p.lueur[1]},0.02)`); gl.addColorStop(0.25, `rgba(${p.lueur[1]},${0.24 * f})`); gl.addColorStop(1, `rgba(${p.lueur[1]},0)`); ctx.fillStyle = gl; ctx.fillRect(cam.sx(Math.min(x + d * 158, x - d * 30)), cam.sy(p.haut), 188, base - p.haut); ctx.restore(); }   // la face éclairée
      // linteau mouluré en haut, plinthe en bas
      const ks = 392 / so.width, hs = so.height * ks; ctx.save(); ctx.translate(cam.sx(x), cam.sy(p.haut - 10)); ctx.drawImage(so, 0, 0, so.width, so.height * 0.42, -196, 0, 392, hs * 0.42); ctx.restore(); ctx.fillStyle = degV(p.haut + 46, p.haut + 130, 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(x - 158), cam.sy(p.haut + 46), 316, 84);
      if (p.pilier) { ctx.fillStyle = degH(x - 125, x, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.6)'); ctx.fillRect(cam.sx(x - 125), cam.sy(p.haut + 40), 125, base - p.haut - 40); ctx.fillStyle = degH(x, x + 125, 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(x), cam.sy(p.haut + 40), 125, base - p.haut - 40); }
      // le seuil
      ctx.drawImage(Se, cam.sx(x) - Se.width / 2, cam.sy(SOL - 114), Se.width, Se.height);
      if (f > 0.02) { const d = -p.lueur[0]; ctx.save(); ctx.beginPath(); poly([[x - 148, SOL - 114], [x + 148, SOL - 114], [x + 176, SOL + 34], [x - 176, SOL + 34]]); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = degH(x + d * 180, x - d * 180, `rgba(${p.lueur[1]},${0.34 * f})`, `rgba(${p.lueur[1]},0.02)`); ctx.fillRect(cam.sx(x - 180), cam.sy(SOL - 114), 360, 150); ctx.restore(); }
      if (p.pilier) image('pilier sombre', x, SOL - 58, (SOL - 58 - p.haut - 30) / IMG['pilier sombre'].height); else { const hp = 78; ctx.drawImage(so, 0, so.height * 0.5, so.width, so.height * 0.5, cam.sx(x) - 178, cam.sy(base - hp + 8), 356, hp); }
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(cam.sx(x), cam.sy(p.pilier ? SOL - 58 : base + 8), 170, 13, 0, 0, 7); ctx.globalCompositeOperation = 'destination-over'; ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    }
  }
  function ombrePassages() {   // sous l'arche, il fait plus sombre : elle passe dans l'ombre avant d'entrer dans la salle suivante
    for (const p of MO.passages) { if (!proprePassage(p)) continue; for (const d of [-1, 1]) { const b = p.x + d * 300; ctx.fillStyle = degH(p.x, b, 'rgba(0,0,0,0.42)', 'rgba(0,0,0,0)'); ctx.fillRect(cam.sx(Math.min(p.x, b)), cam.sy(p.haut), 300, SOL + 80 - p.haut); } }
  }
  // feu stylisé : des langues de lumière qui montent, rétrécissent et passent du jaune au rouge (sans état, donc sans coût de calcul)
  function grandFeu(x, y, l, hh, f, n, graine) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const al = (k) => { const s = Math.sin((i + 1) * k + graine * 91.7) * 43758.5453; return s - Math.floor(s); }, q = al(12.9898), v = 0.75 + 0.7 * al(78.233), u = (temps * v + al(39.425) * 7) % 1, lat = (al(26.651) + al(7.137) - 1) * 1.15;
      const px = x + lat * l * Math.pow(1 - u, 0.8) + Math.sin(temps * 6 + i * 1.7 + u * 6) * l * 0.13 * u, py = y - u * hh * (1.12 - 0.72 * lat * lat) * f, s = l * (0.62 - 0.46 * u) * (0.6 + 0.6 * q) * f;
      ctx.globalAlpha = Math.min(1, u * 7) * Math.pow(1 - u, 1.1) * 0.56 * f; const k = BR[u < 0.2 && Math.abs(lat) < 0.6 ? 0 : u < 0.55 ? 1 : 2]; ctx.drawImage(k, px - s * 0.8, py - s * 1.9, 1.6 * s, 3.4 * s);
    }
    ctx.restore();
  }
  function dessinerPiliers() {
    if (region !== 'bas' || !vis(S_FR.x0, S_FR.x1)) return; const I = IMG['pilier torche'], hh = FR.hauteurPilier, k = hh / I.height, q = hh / 1080, y = 880;
    FR.piliers.forEach((x, i) => {
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(cam.sx(x), cam.sy(y - 10), 215, 26, 0, 0, 7); ctx.fill(); ctx.restore();
      const f = etat.feu[i] * (1 + 0.5 * (etat.souffle || 0)); if (f > 0.02) grandFeu(cam.sx(x), cam.sy(y - hh + 60 * q), 185 * q, 640 * q, Math.min(1.35, f), 46, i * 0.31);
      image('pilier torche', x, y, k, i ? { miroir: true } : null);
      if (f > 0.02) grandFeu(cam.sx(x), cam.sy(y - hh + 40 * q), 135 * q, 400 * q, Math.min(1.35, f), 14, 0.5 + i * 0.23);
    });
  }
  function dessinerBraises() {
    if (!braises.length) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const b of braises) { if (!vis(b.x, b.x)) continue; const u = b.t / b.vie, r = b.r * (1 - u * 0.5); ctx.globalAlpha = Math.min(1, b.t * 4) * (1 - u) * (0.65 + 0.35 * Math.sin(b.t * 9 + b.f)); ctx.drawImage(BR[u < 0.35 ? 0 : 1], cam.sx(b.x) - r, cam.sy(b.y) - r, 2 * r, 2 * r); }
    ctx.restore();
  }

  function dessinerMur() {
    for (const d of decor) {
      if (d.plan !== 'mur' || regionDe(d.x === undefined ? d.x0 : d.x) !== region) continue;
      if (d.rangee) { if (!vis(d.x0, d.x1)) continue; const im = IMG[d.img], w = im.width * d.e, hh = im.height * d.e; ctx.save(); ctx.beginPath(); ctx.rect(cam.sx(d.x0), cam.sy(0) - 2000, d.x1 - d.x0, 6000); ctx.clip(); for (let x = d.x0; x < d.x1; x += w - 2) if (vis(x, x + w)) ctx.drawImage(im, cam.sx(x), cam.sy(d.bas) - hh, w, hh); ctx.restore(); continue; }
      if (!vis(d.x - 300, d.x + 300)) continue; if (d.armure) { dessinerArmure(d); continue; }
      const rot = (d.rot || 0) + (d.osc > 0 ? Math.sin(d.oscT * 7) * 0.11 * d.osc : 0);
      if (d.bas) image(d.img, d.x, d.bas, d.e, { rot, miroir: d.miroir }); else {
        if (d.tableau) { const im = IMG[d.img]; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(cam.sx(d.x) - im.width * d.e / 2 + 8, cam.sy(d.y) - im.height * d.e / 2 + 14, im.width * d.e, im.height * d.e); }
        image(d.img, d.x, d.y, d.e, { centre: true, rot, miroir: d.miroir, pivot: d.tableau ? -0.1 : undefined });
      }
    }
    flammes(true, 'mur');
    for (const p of C.portes) {
      if (p.region !== region || !vis(p.x - 300, p.x + 300)) continue;
      if (p.style === 'bois') image('porte fermee', p.x, SOL - 74, 0.85); else image(etat.portes[p.id] ? 'porte cuivre ouverte' : 'porte cuivre fermee', p.x, SOL - 74, 0.86);
    }
  }
  // une armure sur son socle, avec sa petite plaque de laiton ; l'onde magique la fait trembler
  function dessinerArmure(d) {
    const I = IMG[d.img], so = IMG.socle, ys = SOL - 62, hs = 92, ls = 246, e = 452 / 747, tr = d.osc > 0 ? Math.sin(d.oscT * 46) * 0.012 * d.osc : 0, X = cam.sx(d.x);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(X, cam.sy(ys) - 2, 160, 15, 0, 0, 7); ctx.fill();
    { const g = ctx.createRadialGradient(X + 12, cam.sy(ys - 330), 60, X + 12, cam.sy(ys - 330), 270); g.addColorStop(0, 'rgba(0,0,0,0.62)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(X - 260, cam.sy(ys - 620), 540, 620); }
    const ds = sombreNet('socle', 0.35); ctx.drawImage(ds, X - ls / 2, cam.sy(ys) - hs, ls, hs); ctx.fillStyle = '#2a1c0c'; ctx.fillRect(X - 49, cam.sy(ys) - 60, 98, 32); const g = ctx.createLinearGradient(X - 46, 0, X + 46, 0); g.addColorStop(0, '#8d6a2e'); g.addColorStop(0.45, '#e2bd6a'); g.addColorStop(1, '#8a642a'); ctx.fillStyle = g; ctx.fillRect(X - 46, cam.sy(ys) - 57, 92, 26); ctx.fillStyle = 'rgba(60,36,10,0.8)'; ctx.fillRect(X - 34, cam.sy(ys) - 50, 68, 3); ctx.fillRect(X - 26, cam.sy(ys) - 42, 52, 3);
    image(d.img, d.x, ys - hs + 15, e, tr ? { rot: tr, pivot: 1 } : null);
  }
  function dessinerSols() {
    const X0 = MO.regions[region].x0, X1 = MO.regions[region].x1;
    ctx.fillStyle = motif('mur pierre', 0.5, 0, 0, 'rgba(5,4,8,0.72)'); ctx.fillRect(cam.sx(X0), cam.sy(SOL + 79), X1 - X0, HV());
    for (const s of MO.salles) {
      if (s.region !== region || !vis(s.x0, s.x1)) continue; const L = s.x1 - s.x0;
      if (s.sol === 'fresque') solFresque(s);
      else if (s.sol === 'dalle') { const y = SOL - 110; ctx.fillStyle = motif('sol dalle', 0.8, 0, y); ctx.fillRect(cam.sx(s.x0), cam.sy(y), L, 190); }
      else { const y = SOL - 100; ctx.fillStyle = motif('sol pave', 0.9, 0, y); ctx.fillRect(cam.sx(s.x0), cam.sy(y), L, 179); }
    }
  }
  function dessinerObjets() {
    for (const d of decor) {
      if (d.plan !== 'sol' || regionDe(d.x) !== region || !vis(d.x - 300, d.x + 300)) continue;
      const o = d.rot || d.miroir ? { rot: d.rot, miroir: d.miroir } : null; if (d.bas) ombreSol(d.x, d.bas - 4, IMG[d.img].width * d.e * 0.5);
      if (d.fond) image(sombreNet(d.img, d.fond), d.x, d.bas || SOL - 52, d.e, o); else image(d.img, d.x, d.bas || SOL - 38, d.e, o);
    }
    flammes(true, 'sol');
    if (region === 'bas' && vis(0, 3200)) dessinerMachines();
    if (region === 'haut') { for (const c of C.coffres) if (vis(c.x - 200, c.x + 200)) dessinerCoffre(c); if (vis(sq.x - 300, sq.x + 400)) dessinerSquelette(); }
  }
  // ---- le four, la machine, la chaîne, la cage et la boîte
  const CHS = 1;   // échelle de la chaîne
  function chaine(x0, y0, x1, y1, dec) {   // chaîne tendue d'un point à l'autre ; dec la fait défiler
    const I = IMG.chaine, w = I.width * CHS, hh = I.height * CHS, L = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(cam.sx(x0), cam.sy(y0)); ctx.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2);
    ctx.beginPath(); ctx.rect(-w, 0, 2 * w, L); ctx.clip(); for (let y = (((dec || 0) % hh) + hh) % hh - hh; y < L; y += hh - 8) ctx.drawImage(I, -w / 2, y, w, hh); ctx.restore();
  }
  const poulie = (x, y, r, rot) => { const I = sombreNet('engrenage 2', 0.4); ctx.save(); ctx.translate(cam.sx(x), cam.sy(y)); ctx.rotate(rot); ctx.drawImage(I, -r, -r, 2 * r, 2 * r); ctx.restore(); };
  function dessinerMachines() {
    const base = SOL - 40;
    // four allumé
    { const F = C.four, I = IMG.four, k = F.hauteur / I.height, w = I.width * k, X = cam.sx(F.x) - w / 2, Y = cam.sy(base) - F.hauteur; ombreSol(F.x, base + 4, w * 0.46); ctx.drawImage(I, X, Y, w, F.hauteur);
      const mx = X + w * 0.237, my = Y + F.hauteur * 0.632, mw = w * 0.401, mh = F.hauteur * 0.18, s = 1 + 0.5 * (etat.souffle || 0);
      ctx.save(); ctx.beginPath(); ctx.moveTo(mx, my + mh); ctx.lineTo(mx, my + mh * 0.3); ctx.quadraticCurveTo(mx + mw / 2, my - mh * 0.28, mx + mw, my + mh * 0.3); ctx.lineTo(mx + mw, my + mh); ctx.closePath(); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,90,20,${0.34 + 0.08 * Math.sin(temps * 13)})`; ctx.fillRect(mx, my - 30, mw, mh + 40); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(mx - 4, my - mh * 0.12, mw + 8, mh * 1.1); ctx.clip(); grandFeu(mx + mw / 2, my + mh, mw * 0.42, mh * 1.25, s, 22, 0.17); ctx.restore(); }
    // chaîne : de la machine au plafond, le long du plafond, puis jusqu'à la cage
    const P = salle('machines').plafond, yp = P + 92, yM = base - MA.hauteur + 26, lev = cage.h * CA.levee, yC = SOL - 30 - CA.hauteur - lev + 6, xM = MA.x + 4, tr = cage.secoue > 0 ? Math.sin(temps * 80) * 3 : 0;
    ctx.fillStyle = '#17110c'; for (const x of [xM, CA.x]) ctx.fillRect(cam.sx(x) - 7, cam.sy(P), 14, 92);
    chaine(xM, yp, xM, yM, -cage.dec); chaine(xM, yp - 48, CA.x, yp - 48, cage.dec); chaine(CA.x, yp, CA.x + tr, yC, -cage.dec);
    poulie(xM, yp, 58, cage.dec / 58); poulie(CA.x, yp, 58, cage.dec / 58);
    // la machine, avec ses engrenages quand ils sont posés
    { const I = IMG.machine, k = MA.hauteur / I.height, w = I.width * k, X = cam.sx(MA.x) - w / 2 + (cage.etat === 'monte' ? Math.sin(temps * 70) * 1.5 : 0), Y = cam.sy(base) - MA.hauteur; ombreSol(MA.x, base + 4, w * 0.6); ctx.drawImage(I, X, Y, w, MA.hauteur);
      etat.pose.forEach((g, i) => { if (g === null) return; const e = C.engrenages[g], r = (e.grand ? 0.0865 : 0.058) * w, gx = X + w * [0.371, 0.502, 0.633][i % 3], gy = Y + MA.hauteur * [0.4374, 0.5][i / 3 | 0]; ctx.save(); ctx.translate(gx, gy); ctx.rotate(etat.tourneT * ((i % 3 + (i / 3 | 0)) % 2 ? -1 : 1) * (e.grand ? 1 : 1.5)); ctx.drawImage(IMG[e.img], -r, -r, 2 * r, 2 * r); ctx.restore(); });
      if (etat.quete === 'en cours' && !etat.posees) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 + 0.2 * Math.sin(temps * 3); halo(X + w * 0.502, Y + MA.hauteur * 0.468, 130, 'rgba(255,170,80,0.6)'); ctx.restore(); } }
    // la cage et la boîte
    ombreSol(CA.x, SOL - 28, 170 * (1 - cage.h * 0.35)); const so = sombreNet('socle', 0.35), ks = 190 / so.width; image(so, CA.x, SOL - 34, ks);
    const yB = SOL - 34 - so.height * ks + 5; if (!etat.boitePrise) { const hte = cage.etat === 'haute'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; halo(cam.sx(CA.x), cam.sy(yB - 40), hte ? 210 : 150, `rgba(130,170,255,${hte ? 0.5 + 0.15 * Math.sin(temps * 5) : 0.26 + 0.08 * Math.sin(temps * 2.2)})`); ctx.restore(); image('boite', CA.x, yB, 165 / IMG.boite.width); }
    const IC = IMG.cage, kc = CA.hauteur / IC.height, bal = cage.etat === 'haute' ? Math.sin(temps * 1.6) * 0.012 : 0; ctx.save(); ctx.translate(cam.sx(CA.x) + tr, cam.sy(SOL - 30 - lev) - CA.hauteur); ctx.rotate(bal); ctx.drawImage(IC, -IC.width * kc / 2, 0, IC.width * kc, CA.hauteur); ctx.restore();
  }
  const ombreSol = (x, y, r) => { ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.ellipse(cam.sx(x), cam.sy(y), r, r * 0.16, 0, 0, 7); ctx.fill(); };
  function dessinerCoffre(c) {   // le couvercle fermé bascule en arrière, puis le couvercle levé se déploie
    const y = SOL - 34, k = 285 / IMG[c.img].width, t = c.t; ombreSol(c.x, y, 150);
    if (!c.ouvert || t < 0.18) { image(c.img, c.x, y, k, c.ouvert ? { rot: Math.sin(t * 60) * 0.02 } : null); return; }
    const u = cl((t - 0.18) / 0.2, 0, 1), v = sortie((t - 0.38) / 0.3), De = IMG[c.img + ' devant'], Ds = IMG[c.img + ' dessus'], Ou = IMG[c.img + ' ouvert'], Le = IMG[c.img + ' leve'];
    if (v <= 0) { const [X, Y, w] = image(De, c.x, y, k); ctx.drawImage(Ds, X, Y - Ds.height * k * (1 - u), w, Ds.height * k * (1 - u)); }
    else { const ko = 285 / Ou.width, [, Y] = image(Ou, c.x, y, ko), lh = Le.height * ko * v * (1 + 0.06 * Math.sin(v * Math.PI)); ctx.drawImage(Le, cam.sx(c.x) - Le.width * ko / 2, Y - lh + 3, Le.width * ko, lh); if (t < 4) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; halo(cam.sx(c.x), Y + 14, 190, `rgba(255,200,110,${0.6 * cl((4 - t) / 3, 0, 1)})`); ctx.restore(); } }
  }
  function dessinerSquelette() { ombreSol(sq.x - 10, SOL - 34, 105); sq.m.dessiner(ctx, cam.sx(sq.x), cam.sy(SOL - 36), sq.ech, { base: [cam.z, 0, 0, cam.z, 0, 0] }); zoomer(); sq.tete = sq.m.pointEcran('tete', [sq.m.regard > 0 ? -85 : -85, -150]); }

  // ---- personnages
  const TEINTE = document.createElement('canvas'); TEINTE.width = 820; TEINTE.height = 700; const TG = TEINTE.getContext('2d'), BLANC = 'rgba(255,246,232,0.7)';
  function pantin(e, x, y, base, teinte) {   // base : matrice en pixels du monde ; le zoom est ajouté ici
    base = base || [1, 0, 0, 1, 0, 0]; const z = cam.z, Z = [z, 0, 0, z, 0, 0];
    if (!teinte) { e.m.dessiner(ctx, cam.sx(x), cam.sy(y), e.ech, { base: mat.mul(Z, base), opacite: e.alpha }); zoomer(); return; }
    const sx = cam.sx(x), sy = cam.sy(y), ox = Math.round(sx - TEINTE.width / 2), oy = Math.round(sy - TEINTE.height / 2); TG.setTransform(1, 0, 0, 1, 0, 0); TG.globalAlpha = 1; TG.globalCompositeOperation = 'source-over'; TG.clearRect(0, 0, TEINTE.width, TEINTE.height);
    e.m.dessiner(TG, sx, sy, e.ech, { base: [base[0], base[1], base[2], base[3], base[4] - ox, base[5] - oy], opacite: e.alpha });
    TG.setTransform(1, 0, 0, 1, 0, 0); TG.globalAlpha = 1; TG.globalCompositeOperation = 'source-atop'; TG.fillStyle = teinte; TG.fillRect(0, 0, TEINTE.width, TEINTE.height); TG.globalCompositeOperation = 'source-over'; ctx.drawImage(TEINTE, ox, oy);
  }
  function roue(k, x, y, r, rot, lueur) { if (lueur) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; halo(x, y, r * 2.3, `rgba(255,190,90,${lueur})`); ctx.restore(); } ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(IMG[C.engrenages[k].img], -r, -r, 2 * r, 2 * r); ctx.restore(); }
  function dessinerActeurs() {
    const ombre = (x, y, r) => { ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(cam.sx(x), cam.sy(y) + 2, r, r * 0.18, 0, 0, 7); ctx.fill(); };
    for (const e of ennemis) if (e.type === 'rat' && e.region === region && !['fini', 'absent'].includes(e.etat) && vis(e.x - 200, e.x + 200)) {
      ombre(e.x, e.y, 60 * C.tailles.rat / 105); const sx = cam.sx(e.x), sy = cam.sy(e.y); let base = null; if (e.etat === 'mort') base = mat.rot(sx, sy - 40, Math.PI * Math.min(1, e.t * 3));
      pantin(e, e.x, e.y, base, e.flash > 0 ? BLANC : null);
      if (e.engrenage !== undefined && !e.lache) roue(e.engrenage, sx + e.dir * 30, sy - 62 + Math.sin(temps * 14) * 3, 27, temps * 1.5, 0.35);   // l'engrenage coincé sur son dos
    }
    for (const r of roues) if (r.region === region && vis(r.x - 60, r.x + 60)) { const b = r.pose ? Math.sin(temps * 3 + r.k) * 4 - 6 : 0; ombre(r.x, SOL - 2, 30); roue(r.k, cam.sx(r.x), cam.sy(r.y) + b, 36, r.rot + (r.pose ? temps * 0.6 : 0), 0.4 + 0.15 * Math.sin(temps * 4)); }
    if (!dansFresque() || h.prof <= 0) ombre(h.x, h.sur || SOL, 62 * Math.max(0.4, 1 - ((h.sur || SOL) - h.y) / 600)); else ombre(h.x, SOL - h.prof * R.profondeur.recul, 58 * petit());
    if (h.etat === 'onde' && h.t > 0.05 && h.t < 0.92) dessinerBoiteEnMain();
    h.m.dessiner(ctx, cam.sx(h.x), cam.sy(yPied()), h.ech * petit(), { base: [cam.z, 0, 0, cam.z, 0, 0] }); zoomer();
    { const a = h.m.pointEcran('main D'), b = h.m.pointEcran('main G'); if (a && b) { const k = (p) => [p[0] / cam.z - cam.sx(h.x), p[1] / cam.z - cam.sy(h.y)], A = k(a), Bm = k(b); h.mains = [(A[0] + Bm[0]) / 2, (A[1] + Bm[1]) / 2]; } h.tete = h.m.pointEcran('tete'); }
    if (h.etat === 'tir') { dessinerLancePierre(); dessinerVisee(); }
    for (const e of ennemis) if (e.type === 'chauve-souris' && e.region === region && !['fini', 'absent'].includes(e.etat) && vis(e.x - 200, e.x + 200)) {
      const sx = cam.sx(e.x), sy = cam.sy(e.y); let base = null; if (e.tremble) base = [1, 0, 0, 1, e.tremble, 0]; if (e.etat === 'dort') base = mat.rot(sx, sy, Math.PI); else if (e.etat === 'reveil') base = mat.rot(sx, sy, e.rot || 0);
      if (e.engrenage !== undefined && !e.lache) { const b = Math.sin(temps * 3.1) * 0.2, yy = e.etat === 'dort' ? 46 : 54; roue(e.engrenage, sx + Math.sin(b) * 20, sy + yy, 27, b * 3, 0.45); }
      pantin(e, e.x, e.y, base, e.flash > 0 ? BLANC : (e.etat === 'annonce' ? `rgba(255,150,120,${(0.3 + 0.2 * Math.sin(temps * 30)).toFixed(3)})` : null));
    }
    for (const c of cailloux) { image('caillou', c.x, c.y, 0.85, { centre: true, rot: c.rot }); ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cam.sx(c.x), cam.sy(c.y)); ctx.lineTo(cam.sx(c.x - c.vx * 0.035), cam.sy(c.y - c.vy * 0.035)); ctx.stroke(); ctx.restore(); }
  }
  function dessinerBoiteEnMain() {   // la boîte vue de côté, dans ses mains ; le couvercle s'ouvre vers elle, l'onde part devant
    const t = h.t, d = h.regard, ouv = cl((t - 0.2) / 0.1, 0, 1) * (1 - cl((t - 0.72) / 0.1, 0, 1)) * (1 + 0.12 * Math.sin(t * 40) * Math.exp(-Math.max(0, t - 0.28) * 7)), a = cl((t - 0.05) / 0.06, 0, 1) * cl((0.92 - t) / 0.08, 0, 1);
    ctx.save(); ctx.globalAlpha = a; boite.dessinerBoite(ctx, IMG, cam.sx(h.x) + h.mains[0] + d * 34, cam.sy(h.y) + h.mains[1] + 30, 92, ouv, d); ctx.restore();
  }
  function dessinerVisee() {
    const c = cibleVisee(); if (!c || !h.tir || h.tir.lache >= 0) return; const o = departCaillou(), V = vitesseCaillou(h.tir.charge, o), g = R.caillou.gravite, tf = Math.hypot(c.x - o.x, c.y - o.y) / Math.hypot(V.vx, V.vy) * 1.15; ctx.save(); ctx.fillStyle = '#f3e7c4';
    for (let i = 1; i <= 12; i++) { const t = tf * i / 12; ctx.globalAlpha = 0.85 * (1 - i / 16); ctx.beginPath(); ctx.arc(cam.sx(o.x + V.vx * t), cam.sy(o.y + V.vy * t + 0.5 * g * t * t), 6, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 0.95; ctx.strokeStyle = '#f3e7c4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cam.sx(c.x), cam.sy(c.y), 14 + 3 * Math.sin(temps * 8), 0, 7); ctx.stroke(); ctx.restore();
  }
  function dessinerLancePierre() {
    let D = h.m.pointEcran('main D'), Ga = h.m.pointEcran('main G'); if (!D || !Ga) return; D = [D[0] / cam.z, D[1] / cam.z]; Ga = [Ga[0] / cam.z, Ga[1] / cam.z];
    const im = IMG['lance pierre bois'], e = 0.5 * petit(), w = im.width * e, hh = im.height * e, d = h.regard; ctx.save(); ctx.translate(D[0], D[1]); ctx.rotate(d * 0.12); ctx.scale(d, 1); ctx.drawImage(im, -w * 0.55, -hh * 0.82, w, hh); ctx.restore();
    const M = (x, y) => { const c = Math.cos(d * 0.12), s = Math.sin(d * 0.12); x *= d; return [D[0] + x * c - y * s, D[1] + x * s + y * c]; }, A = M(-w * 0.47, -hh * 0.78), Z = M(w * 0.37, -hh * 0.68), ch = h.tir.lache < 0 ? h.tir.charge : 0, po = h.tir.lache < 0 ? [Ga[0], Ga[1] - 6] : [(A[0] + Z[0]) / 2 + d * 10, (A[1] + Z[1]) / 2];
    ctx.save(); ctx.strokeStyle = '#2aa197'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(po[0], po[1]); ctx.lineTo(Z[0], Z[1]); ctx.stroke(); ctx.fillStyle = '#5b3a22'; ctx.beginPath(); ctx.ellipse(po[0], po[1], 12, 8, 0, 0, 7); ctx.fill();
    if (h.tir.lache < 0) ctx.drawImage(IMG.caillou, po[0] - 13, po[1] - 10, 26, 19); if (ch > 0.98) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,160,0.35)'; ctx.beginPath(); ctx.arc(po[0], po[1], 18 + 4 * Math.sin(temps * 20), 0, 7); ctx.fill(); } ctx.restore();
  }
  // ---- la porte scellée vue de côté : le montant passe devant Cacasouille, le battant derrière
  function dessinerPorteScellee(devant) {
    if (region !== 'haut' || !vis(PS.x - 400, PS.x + 400)) return; const F = IMG['porte cote fermee'], O = IMG['porte cote ouverte'], k = PS.hauteur / F.height, y = cam.sy(SOL + 26), X = cam.sx(PS.x) - F.width * k * 0.5 + (etat.porteSecoue > 0 ? Math.sin(temps * 75) * 2.5 : 0), o = etat.porteOuverte;
    if (!devant) {
      const g = ctx.createLinearGradient(cam.sx(PS.x - 60), 0, cam.sx(PS.x + 30), 0); g.addColorStop(0, 'rgba(3,2,5,0.97)'); g.addColorStop(1, 'rgba(3,2,5,0)'); ctx.fillStyle = g; ctx.fillRect(cam.sx(MO.regions.haut.x0) - 600, cam.sy(280), PS.x + 40 - MO.regions.haut.x0 + 600, 800);
      if (o > 0) { const s = O.width * 0.43, wl = (O.width - s) * k * sortie(o); ctx.drawImage(O, s, 0, O.width - s, O.height, X + s * k, y - O.height * k, wl, O.height * k); }
    } else if (o > 0) ctx.drawImage(O, 0, 0, O.width * 0.435, O.height, X, y - O.height * k, O.width * 0.435 * k, O.height * k);
    else { ctx.drawImage(F, X, y - PS.hauteur, F.width * k, PS.hauteur); ctx.save(); ctx.globalCompositeOperation = 'lighter'; halo(X + F.width * k * 0.95, y - PS.hauteur * 0.4, 90, `rgba(255,200,110,${etat.cle ? 0.4 + 0.2 * Math.sin(temps * 4) : 0.12})`); ctx.restore(); }
    if (devant && etat.porteCle) { const u = doux(etat.porteCle.t / 0.7), t = etat.porteCle.t, ax = cam.sx(h.x) + h.mains[0], ay = cam.sy(h.y) + h.mains[1], bx = X + F.width * k * 1.0, by = y - PS.hauteur * 0.4, I = IMG.cle, kk = 0.25; ctx.save(); ctx.globalCompositeOperation = 'lighter'; halo(lerp(ax, bx + 34, u), lerp(ay, by, u), 130, 'rgba(255,205,110,0.5)'); ctx.restore(); ctx.save(); ctx.translate(lerp(ax, bx + 34, u), lerp(ay, by, u)); ctx.rotate(Math.PI / 2 * u); ctx.scale(Math.cos(cl((t - 0.85) / 0.35, 0, 1) * Math.PI), 1); ctx.drawImage(I, -I.width * kk / 2, -I.height * kk * 0.5, I.width * kk, I.height * kk); ctx.restore(); }
  }
  // ---- la récompense : la boîte, de face, flotte au-dessus d'elle, s'ouvre, et la clé en sort
  function dessinerRecompense() {
    const r = recompense; if (!r) return; const u = doux(r.t / 1.1), f = r.fin >= 0 ? cl(r.fin / 0.6, 0, 1) : 0, x = cam.sx(lerp(lerp(r.x0, r.x1, u), h.x, f)), y = cam.sy(lerp(lerp(r.y0, r.y1, u) - Math.sin(u * Math.PI) * 60 + Math.sin(r.t * 2.2) * 7 * u, h.y - 170, doux(f))), L = lerp(165, 300, u) * (1 - 0.85 * f), o = r.ouv;
    ctx.save(); ctx.globalAlpha = 1 - f * f; ctx.globalCompositeOperation = 'lighter'; halo(x, y - 30, 330, `rgba(120,155,255,${0.28 + 0.07 * Math.sin(r.t * 3)})`);
    ctx.save(); ctx.translate(x, y - 40); ctx.rotate(r.t * 0.25); const lr = 520 * (0.55 + 0.45 * o), gr = ctx.createLinearGradient(0, 0, 0, -lr); gr.addColorStop(0, `rgba(190,210,255,${0.1 + 0.16 * o})`); gr.addColorStop(1, 'rgba(160,190,255,0)'); ctx.fillStyle = gr; for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); const l = (i % 2 ? 26 : 52) * (1 + 0.25 * Math.sin(r.t * 2 + i)); ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-l, -lr); ctx.lineTo(l, -lr); ctx.lineTo(4, 0); ctx.fill(); } ctx.restore(); ctx.globalCompositeOperation = 'source-over';
    if (o < 0.03) { const I = IMG.boite, k = L / I.width; ctx.drawImage(I, x - L / 2, y - I.height * k / 2, L, I.height * k); }
    else {
      const D = IMG['boite devant'], Le = IMG['boite leve'], k = L / D.width, yb = y - D.height * k / 2 + 10, lf = cl(1 - o / 0.45, 0, 1), lo = cl((o - 0.4) / 0.55, 0, 1);
      if (lo > 0) { const lh = Le.height * k * lo; ctx.drawImage(Le, x - Le.width * k / 2, yb - lh + 4 * k, Le.width * k, lh); }
      ctx.drawImage(D, x - L / 2, yb, L, D.height * k);
      if (lf > 0) { const Co = IMG['boite couvercle'], kc = L / Co.width, lh = Co.height * kc * lf; ctx.drawImage(Co, x - L / 2, yb + 22 * k - lh, L, lh); }
      ctx.globalCompositeOperation = 'lighter'; halo(x, yb + 14, 210, `rgba(200,218,255,${0.5 * o})`); const g = ctx.createLinearGradient(0, yb + 20, 0, yb - 420); g.addColorStop(0, `rgba(185,208,255,${0.34 * o})`); g.addColorStop(1, 'rgba(160,190,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - L * 0.36, yb + 20); ctx.lineTo(x + L * 0.36, yb + 20); ctx.lineTo(x + L * 0.75, yb - 420); ctx.lineTo(x - L * 0.75, yb - 420); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    }
    if (r.cle >= 0 && f < 1) { const v = sortie(r.cle / 0.9), I = IMG.cle, hc = 190 * lerp(0.4, 1, v), wc = hc * I.width / I.height, yk = y - 20 - v * 165; ctx.globalAlpha = Math.min(1, r.cle * 3) * (1 - f); ctx.globalCompositeOperation = 'lighter'; halo(x, yk, 150, 'rgba(255,215,130,0.6)'); ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.translate(x, yk); ctx.scale(Math.cos(r.cle * 2.2), 1); ctx.drawImage(I, -wc / 2, -hc / 2, wc, hc); ctx.restore(); }
    ctx.restore();
  }
  function dessinerAvant() {
    for (const d of decor) {
      if (d.plan !== 'avant' || regionDe(d.x) !== region) continue; const p = d.parallaxe || 1.2, X = (d.x - cam.cx) * p + LV() / 2 + cam.ox, im = IMG[d.img], w = im.width * d.e, hh = im.height * d.e; if (X + w < -100 || X - w > LV() + 100) continue;
      ctx.save(); const src = d.sombre ? assombri(d.img, d.sombre) : im, dx = Math.abs(X - cam.sx(h.x)); let a = dx < w / 2 + 70 ? 0.28 : dx < w / 2 + 220 ? 0.28 + 0.72 * (dx - w / 2 - 70) / 150 : 1; if (dialogue || recompense) a *= 0.15; ctx.globalAlpha = a;
      if (d.bas) ctx.drawImage(src, X - w / 2, cam.sy(d.bas) - hh, w, hh); else ctx.drawImage(src, X - w / 2, cam.sy(d.y), w, hh); ctx.restore();
    }
  }
  function flammes(dessin, plan) {
    const fl = []; for (const d of decor) {
      if (!d.flamme || regionDe(d.x) !== region || !vis(d.x - 600, d.x + 600) || (plan && d.plan !== plan)) continue; const im = IMG[d.img], w = im.width * d.e, hh = im.height * d.e;
      if (d.plan === 'mur') fl.push([cam.sx(d.x), cam.sy(d.y) - hh / 2 + hh * 0.2, 15, d.graine, true]);
      else { const x = cam.sx(d.x), y = cam.sy(SOL - 38 - hh) + 4; fl.push([x, y, 7, d.graine]); if (d.img === 'bougies trio') { fl.push([x + w * 0.18, y + hh * 0.11, 6, d.graine + 1]); fl.push([x - w * 0.3, y + hh * 0.22, 6, d.graine + 2]); } }
    }
    if (dessin) for (const [x, y, t, g] of fl) J2D.flamme(ctx, x, y, t * (1 + 0.6 * (etat.souffle || 0)), temps, g); return fl;
  }
  function eclairer() {
    const z = cam.z, L = (x, y, r, i, c) => lum.ajouter(x * z, y * z, r * z, i, c); lum.debut();
    for (const [x, y, t, g, mur] of flammes(false)) { const f = 0.92 + 0.08 * Math.sin(temps * 11 + g); if (mur) L(x, y, 640 * f, 0.97, 'rgba(255,130,45,0.20)'); else if (t > 6.5) L(x, y, 380 * f, 0.9, 'rgba(255,170,80,0.16)'); }
    L(cam.sx(h.x), cam.sy(yPied() - HH * 0.6), dansFresque() ? 760 : 560, 0.62, 'rgba(110,140,255,0.05)');
    for (const e of ennemis) if (e.region === region && e.type === 'chauve-souris' && ['vol', 'annonce', 'pique', 'recule', 'reveil'].includes(e.etat)) { const al = e.etat === 'annonce' || e.etat === 'pique', k = al ? 0.75 + 0.25 * Math.sin(temps * 30) : 1; L(cam.sx(e.x), cam.sy(e.y), (al ? 300 : 230) * k, al ? 0.85 : 0.6, al ? 'rgba(255,70,50,0.30)' : 'rgba(170,190,255,0.10)'); }
    for (const e of ennemis) if (e.region === region && e.engrenage !== undefined && !e.lache && e.etat !== 'absent') L(cam.sx(e.x), cam.sy(e.y - (e.type === 'rat' ? 60 : -50)), 200, 0.6, 'rgba(255,190,90,0.16)');
    for (const r of roues) if (r.region === region) L(cam.sx(r.x), cam.sy(r.y), 260, 0.8, 'rgba(255,190,90,0.2)');
    if (region === 'bas') {
      FR.piliers.forEach((x, i) => { const f = etat.feu[i] * (0.94 + 0.06 * Math.sin(temps * 9 + i * 3) * Math.sin(temps * 5.1 + i)); if (f > 0.02) { L(cam.sx(x), cam.sy(-330), 3500 * f, 0.97, `rgba(255,116,36,${0.25 * f})`); L(cam.sx(x), cam.sy(560), 2100 * f, 0.75, `rgba(255,110,40,${0.12 * f})`); } });
      for (const p of MO.passages) if (proprePassage(p) && p.lueur) { const f = lueurPassage(p); if (f > 0.02) L(cam.sx(p.x + p.lueur[0] * 120), cam.sy(SOL - 120), 1250 * f, 0.62 * f, `rgba(${p.lueur[1]},${0.10 * f})`); }
      if (cine) L(W / cam.z / 2, H / cam.z * 0.4, 1500 / cam.z, 0.55, null);
      if (etat.feu[0] > 0.1) L(cam.sx(FR.x), cam.sy(-380), 3900 * etat.feu[0], 0.88, 'rgba(255,130,50,0.06)');
      const f = 0.92 + 0.08 * Math.sin(temps * 12); L(cam.sx(C.four.x - 20), cam.sy(SOL - 40 - C.four.hauteur * 0.28), 980 * f, 0.97, 'rgba(255,104,30,0.30)');
      if (!etat.boitePrise) L(cam.sx(CA.x), cam.sy(SOL - 140), cage.etat === 'haute' ? 560 : 400, 0.85, 'rgba(120,160,255,0.08)');
      if (etat.quete !== 'avant') L(cam.sx(MA.x), cam.sy(SOL - 40 - MA.hauteur * 0.55), 620, 0.75, 'rgba(255,170,90,0.10)');
    } else {
      L(cam.sx(sq.x + 30), cam.sy(SOL - 200), dialogue ? 760 : 480, 0.8, 'rgba(150,170,230,0.08)');
      for (const c of C.coffres) L(cam.sx(c.x), cam.sy(SOL - 170), c.ouvert && c.t < 4 ? 560 : 330, c.ouvert ? 0.8 : 0.6, c.ouvert && c.t < 4 ? 'rgba(255,200,110,0.22)' : null);
      if (etat.cle || h.x < PS.x + 900) L(cam.sx(PS.x + 20), cam.sy(SOL - 250), 460, 0.75, 'rgba(255,200,120,0.08)');
    }
    for (const d of decor) if (d.armure && regionDe(d.x) === region && vis(d.x - 300, d.x + 300)) L(cam.sx(d.x), cam.sy(SOL - 360), 620, 0.55 + 0.25 * d.vu, d.vu > 0 ? `rgba(255,205,130,${0.10 * d.vu})` : null);
    if (recompense) { const r = recompense; L(cam.sx(r.x1), cam.sy(r.y1), 900 + 500 * r.ouv, 0.97, `rgba(130,165,255,${0.22 + 0.16 * r.ouv})`); }
    if (h.etat === 'onde' && h.t > 0.2) L(cam.sx(h.x + h.regard * 110), cam.sy(yPied() - 200), 420, 0.9, 'rgba(150,180,255,0.3)');
    boite.eclairer(lum, cam); lum.appliquer(ctx, obsc * (etat.souffle ? 1 - 0.45 * etat.souffle : 1), null, dansFresque() ? 0.4 : 0.55);
  }
  function dessinerBulles() {
    const L = dialogue && dialogue.ligne; if (!L) return; const a = Math.min(1, L.t / 0.15), o = { n: L.n, haut: 14, invite: L.fin ? temps : 0, taille: 34, largeur: 420 }, z = cam.z;
    if (L.qui === 'C') { const p = h.tete || [cam.sx(h.x) * z, cam.sy(h.y - 250) * z]; UI.bulle(ctx, L.texte, p[0] + 26 * z, p[1] - 76 * z, 'papier', a, o); }
    else { const p = sq.tete || [cam.sx(sq.x) * z, cam.sy(SOL - 260) * z]; o.miroir = true; o.largeur = 460; UI.bulle(ctx, L.texte, p[0] - 8 * z, p[1] - 16 * z, 'froissee', a, o); }
    UI.passer(ctx, W - 250, H - 52, 0.9 * a, '#ead8b6');
  }
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const z = cam.z, libreUI = !fondu.apres && !fin && !gel && !dialogue && h.etat === 'libre', cache = panneau && panneau.type !== 'manivelle';
    const sort = etat.porteOuverte ? 1 - cl((etat.sortieT = (etat.sortieT || 0) + 1 / 60) / 0.5, 0, 1) : 1;   // l'interface s'efface pendant la sortie : la dernière image raccorde avec la vidéo 2.4
    if (sort > 0 && !fin && !cache && !cine && !(panneau && panneau.type === 'manivelle')) { ctx.globalAlpha = sort; UI.vies(ctx, Math.max(0, h.vie), R.vie, 'lune', temps, coupVie); ctx.globalAlpha = 1; }
    // compteur d'engrenages : le même onglet de papier que les cailloux du golem
    if (etat.quete === 'en cours' && !etat.posees && !fin && !panneau) { const n = compte(), k = 1 + 0.18 * Math.max(0, etat.cptT) / 0.5; UI.compteur(ctx, { x: 30, y: 102, k, icone: IMG['engrenage 3'], rot: temps * 0.4, texte: n + ' / 6', couleur: n >= 6 ? '#8a4a10' : undefined, lueur: n >= 6 ? 0.2 + 0.1 * Math.sin(temps * 4) : 0 }); }
    for (const v of volants) { const u = doux(v.t / v.duree), x = lerp(cam.sx(v.x) * z, 80, u), y = lerp(cam.sy(v.y) * z, 138, u) - Math.sin(u * Math.PI) * 120; ctx.globalAlpha = 1 - u * 0.4; roue(v.k, x, y, lerp(36 * z, 26, u), v.t * 9, 0.4); ctx.globalAlpha = 1; }
    // compte à rebours de la cage, sur papier
    if (cage.etat === 'haute' && !etat.boitePrise) { const s = Math.ceil(cage.compte), p = cage.compte - Math.floor(cage.compte), presse = cage.compte < 3, k = 1.5 * (1 + (presse ? 0.16 : 0.07) * Math.pow(p, 5)); UI.compteur(ctx, { x: W / 2 - 150 * k, y: 120, k, icone: IMG['engrenage 6'], rot: -cage.compte * 2, texte: String(Math.max(0, s)), couleur: presse ? '#a3241a' : undefined, lueur: presse ? 0.22 * p : 0, lueurCouleur: '#ff5030' }); }
    // équipement : le lance-pierre, puis la boîte magique et son temps de recharge (le même menu qu'aux niveaux 2.2 et 3.2)
    if (!fin && !panneau && !pense.active && !dialogue && sort > 0) { const L = []; if (h.lancePierre) L.push({ icone: IMG['lance pierre'], touche: 'Clic droit', l: 60, tenu: h.etat === 'tir' }); if (etat.boite) L.push({ icone: IMG.boite, touche: 'F', l: 100, recharge: h.ondeCd / R.onde.recharge, tenu: h.etat === 'onde' }); UI.equipement(ctx, L, sort); }
    for (const d of decor) if (d.armure && d.vu > 0.01) UI.ecriteau(ctx, d.armure, cam.sx(d.x) * z, Math.max(150, cam.sy(SOL - 630) * z), d.vu);
    if (cine && cine.a > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 64 * doux(cine.a)); ctx.fillRect(0, H - 64 * doux(cine.a), W, 64); }
    let cible = null, cle = null;
    if (libreUI) {
      const c = coffreProche(), p = porteProche();
      if (procheEncadre()) { cible = [FR.encadre.x, FR.encadre.y - 190]; cle = 'encadre'; } else if (procheCage()) { cible = [CA.x, cage.etat === 'haute' ? SOL - 290 : SOL - 30 - CA.hauteur - 70]; cle = 'cage' + cage.etat; }
      else if (procheMachine()) { cible = [MA.x - 210, SOL - 560]; cle = 'machine'; } else if (c) { cible = [c.x, SOL - 320]; cle = c.id; } else if (prochePorte()) { cible = [PS.x + 120, SOL - 560]; cle = 'scellee'; }
      else if (p) { cible = [p.x, SOL - 770]; cle = p.id; } else if (procheSquelette()) { cible = [sq.x + 30, SOL - 380]; cle = 'squelette'; }
    }
    if (cle !== invite.cle) invite = { cle, t0: temps }; if (cible) UI.iconeAgir(ctx, cam.sx(cible[0]) * z, Math.max(70, cam.sy(cible[1]) * z), temps, Math.min(1, (temps - invite.t0) / 0.35));
    if (panneau) panneau.dessiner(ctx);
    dessinerBulles(); msg.dessiner(ctx); if (!pense.active) bandeau.dessiner(ctx);
    if (aide > 0 && !fin && !menu.ouvert && !dialogue && !panneau && !pense.active && h.etat !== 'cine' && cage.etat === 'basse' && !msg.liste.length && !bandeau.liste.length) {
      const Ls = TOUCHES.filter(l => !l.si || l.si()), w = 860, hh = 112 + Ls.length * 54, x = W - w - 30, y = 24; ctx.globalAlpha = Math.min(1, aide * 2); ctx.drawImage(UI.IMG['fond parchemin'], x, y, w, hh);
      Ls.forEach((l, i) => { const yy = y + 80 + i * 54; UI.touches(ctx, l.touches, x + 66, yy, 50); UI.texte(ctx, l.action, x + 310, yy + 12, { taille: 33, align: 'left' }); }); ctx.globalAlpha = 1;
    }
    if (choix) choix.Q.dessiner(ctx); pense.dessiner(ctx); if (intro) intro.dessiner(ctx);
    if (fondu.a > 0) { ctx.fillStyle = `rgba(0,0,0,${fondu.a})`; ctx.fillRect(0, 0, W, H); }
    if (fin && fin.t > 0) { const m = Math.floor(temps / 60), s = Math.floor(temps % 60); UI.carte(ctx, [{ t: 'Fin du niveau ' + C.titre.numero, taille: 92 }, { t: C.titre.nom, taille: 56, couleur: '#6b4a2c', pas: 1.9 }, { t: `Temps : ${m} min ${String(s).padStart(2, '0')} s`, taille: 44 }, { t: `Ennemis vaincus : ${etat.vaincus} sur ${C.ennemis.length}   ·   Artefacts : ${etat.artefacts} sur 1`, taille: 40, pas: 2 }, { t: FIN.ligne, taille: 38, couleur: '#6b4a2c' }], Math.min(1, fin.t / 0.8) * FIN.a(fin), { largeur: 1150, centre: true }); }
    menu.dessiner(ctx); ctx.restore();
  }
  function dessiner() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.save(); zoomer();
    dessinerFond(); dessinerSols(); dessinerMur(); dessinerPassages(); dessinerPiliers(); dessinerObjets(); dessinerPorteScellee(false); dessinerActeurs(); dessinerPorteScellee(true); part.dessiner(ctx, cam); ombrePassages(); dessinerAvant();
    ctx.restore(); eclairer(); ctx.save(); zoomer(); dessinerBraises(); boite.dessiner(ctx, cam); dessinerRecompense(); ctx.restore(); interface_();
  }

  // ------------------------------------------------------------ lancement
  const B = J2D.boucle(maj, dessiner); B.pause = (dt) => { msg.maj(0); menu.maj(dt, E); };
  charger().then(() => {
    construire(); PAN = PANNEAUX_23({ C, IMG, son, E }); PAN.graver();
    pense = UI.pensees({ modele: MOD.Cacasouille, son, voix: R.sons.voix }); musique = son.piste(C.musique.fichier, { boucle: true, cle: '2.3/musique' }); voixOff = son.piste(C.voixOff.fichier, { cle: '2.3/legende' }); { const AMB = son.piste('sons/ambiance donjon.ogg', { boucle: true, cle: '2.3/ambiance' }); let parti = false; const go = () => { if (parti) return; parti = true; AMB.jouer(0.35, 3); }; addEventListener('keydown', go); addEventListener('pointerdown', go); /* ambiance de donjon (CC0), 22 déc. */ } bandeau = UI.bandeau({ son });
    menu = UI.menuPause({ son, touches: () => TOUCHES.filter(l => !l.si || l.si()), reglages: REG, appliquer: appliquerReglages, recommencer: () => location.reload(), ferme: () => { B.enPause = false; son.pausePistes(false); } });
    appliquerReglages(); if (h.lancePierre) toile.style.cursor = 'crosshair'; document.getElementById('charge').remove();
    fondu = { a: 1, cible: 0, vitesse: 1.2, apres: null }; intro = UI.rouleau('Niveau ' + C.titre.numero, C.titre.nom, { son }); B.lancer(); window.jeuPret = true;
  }).catch(err => { document.getElementById('charge').textContent = 'Erreur de chargement : ' + err.message; console.error(err); });

  // ------------------------------------------------------------ accès pour les tests automatiques
  window.jeu = {
    get heros() { return h; }, son,
    get etat() { return { region, x: Math.round(h.x), y: Math.round(h.y), prof: +h.prof.toFixed(2), vie: h.vie, etatH: h.etat, clip: h.clip, quete: etat.quete, sac: etat.sac.slice(), pose: etat.pose.slice(), posees: etat.posees, cage: cage.etat, cageH: +cage.h.toFixed(2), compte: +cage.compte.toFixed(1), boite: etat.boite, boitePrise: etat.boitePrise, cle: etat.cle, porteVue: etat.porteVue, porteOuverte: etat.porteOuverte, fresqueVue: etat.fresqueVue,
      salle: region === regionDe(h.x) ? salleA(h.x).id : '?', zoom: +cam.z.toFixed(3), ennemis: ennemis.map(e => ({ type: e.type, etat: e.etat, x: Math.round(e.x), y: Math.round(e.y) })), roues: roues.map(r => ({ k: r.k, x: Math.round(r.x) })), vaincus: etat.vaincus, artefacts: etat.artefacts, cine: cine && [cine.k, cine.i], musique: musique && [+musique.v.toFixed(3), musique.active, +musique.temps.toFixed(1)], voixOff: voixOff && [+voixOff.v.toFixed(3), voixOff.active, +voixOff.temps.toFixed(1)],
      dialogue: !!dialogue, ligne: dialogue && dialogue.ligne && [dialogue.ligne.qui, dialogue.ligne.texte], choix: choix && choix.liste.map(c => c[0]), pensee: pense && pense.actuelle && pense.actuelle.texte, panneau: panneau && panneau.type, intro: !!(intro && !intro.fini), gel, fin: !!fin, menu: !!(menu && menu.ouvert), bandeau: bandeau && bandeau.liste[0] && bandeau.liste[0].titre, braises: braises.length }; },
    placer(x, reg) { region = reg || regionDe(x); h.x = x; h.y = SOL; h.vy = 0; h.auto = null; const s = salleA(x); obsc = s.obscurite; cam.cadrer(x, s.bas || MO.bas, s.zoom, MO.regions[region]); }, pas(n) { for (let i = 0; i < (n || 1); i++) B.pas(); }, dessiner, presse: E.presse, relache: E.relache, invincible(v) { h.dieu = !!v; }, figer(v) { B.arret = !!v; if (!v) B.lancer(); },
    viser(x, y) { E.souris.x = x; E.souris.y = y; E.souris.vue = true; }, ecran(x, y) { return [cam.sx(x) * cam.z, cam.sy(y) * cam.z]; }, get panneau() { return panneau; }, E: etat, feux() { etat.fresqueVue = true; etat.allume = [1, 1]; etat.feu = [1, 1]; },
    profil() { const f = () => ctx.getImageData(0, 0, 1, 1), r = {}; f(); const pt = { fond: dessinerFond, sols: dessinerSols, mur: dessinerMur, passages: dessinerPassages, piliers: dessinerPiliers, objets: dessinerObjets, acteurs: dessinerActeurs, avant: dessinerAvant, braises: dessinerBraises }; ctx.save(); zoomer(); for (const [n, fn] of Object.entries(pt)) { const t0 = performance.now(); fn(); f(); r[n] = Math.round((performance.now() - t0) * 10) / 10; } ctx.restore(); for (const [n, fn] of [['lumieres', eclairer], ['interface', interface_]]) { const t0 = performance.now(); fn(); f(); r[n] = Math.round((performance.now() - t0) * 10) / 10; } return r; },
  };
})();
