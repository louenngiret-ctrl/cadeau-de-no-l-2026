/* =====================================================================
   NIVEAU 3.2 · LES CAILLOUX DU GOLEM · code du niveau
   Niveau 1 de Roromanus. Lit CONTENU (contenu.js), le décor de la forêt
   (commun/foret.js, commun/foret decor.js), les marionnettes (Roromanus,
   golem, loup, sanglier), l'interface parchemin et la boîte à outils.
   Déroulé : réveil au sol face au golem → dialogue à choix → quête des
   cailloux (bons et mauvais, buissons à fouiller, bâton, sangliers, loup)
   → le golem mange, se relève, donne l'artefact → panneau → flash blanc.
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, R = C.reglages, MO = C.monde, PE = C.pensees, MS = C.messages;
  const { W, H, cl, lerp } = J2D;
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const RACINE = '../../';
  // 30 déc. : dans « Cadeau Noël », le niveau se charge derrière la vidéo 3.1 (?attendre=1). Il télécharge tout de suite, prépare ses images au signal
  // « chauffe » (un moment calme du film) et s'ouvre au signal « go », dans le noir de la fin. Joué seul, il démarre comme avant.
  const ATTENDRE = /[?&]attendre=1/.test(location.search) && parent !== window, RECU = {}, ATTENTES = {};
  const quand = (nom) => new Promise(r => { if (RECU[nom]) r(); else ATTENTES[nom] = r; }), prevenir = () => { try { parent.postMessage({ cadeau: 'pret' }, '*'); } catch (e) { /* seul */ } };
  const recevoir = (nom) => { if (RECU[nom]) return; RECU[nom] = true; if (ATTENTES[nom]) ATTENTES[nom](); };
  addEventListener('message', (ev) => { const c = ev.data && ev.data.cadeau; if (!ATTENDRE) return; if (c === 'chauffe' || c === 'go') recevoir('chauffe'); if (c === 'go') recevoir('go'); });
  if (ATTENDRE) { const z = document.getElementById('charge'), texte = z.textContent; z.textContent = ''; quand('go').then(() => setTimeout(() => { if (z.isConnected) z.textContent = texte; }, 1500)); }   // le texte ne vient que si le niveau n'est pas prêt
  const ctx = J2D.ecran(document.getElementById('jeu'));
  const E = J2D.entrees, cam = J2D.camera(), part = J2D.particules(), son = J2D.sons('foret'), boite = J2D.boiteMagique('soleil');
  const SO = C.sons || {}; let pistes = {};
  function demarrerSons() {   // v0.4 : ambiance de forêt et musique d'exploration (enregistrées), dès le premier geste
    son.init(); if (!pistes.ambiance) return;
    if (!pistes.ambiance.joue || pistes.ambiance.refus) pistes.ambiance.jouer(SO.ambiance.volume, 2.5);
    if (!pistes.exploration.joue || pistes.exploration.refus) pistes.exploration.jouer(SO.exploration.volume, 4);
  }
  E.auPremierGeste(demarrerSons);
  const F = Foret.creer({ contenu: C, ctx, cam, racine: RACINE });
  const SOL = C.sol.ligne;
  const msg = UI.messages();
  let entree = 0;   // après la vidéo 3.1 : secondes où l'on découvre la scène, avant le rouleau
  let pense = null, menu = null, intro = null, bandeau = null;
  const REG = { volume: 1, aide: true };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* stockage indisponible */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }
  const TOUCHES = [
    { touches: ['Q', 'D'], action: 'Marcher' }, { touches: ['Maj'], action: 'Courir' }, { touches: ['Espace'], action: 'Sauter' },
    { touches: ['A', 'Clic'], action: 'Frapper' }, { touches: ['E'], action: 'Parler, fouiller, ramasser' }, { touches: ['M'], action: 'Passer toutes les bulles' }, { touches: ['Échap'], action: 'Pause et réglages' },
  ];
  const TOUCHE_BOITE = { touches: ['F'], action: 'Ouvrir la boîte du Soleil' };

  // ------------------------------------------------------------ état
  let MOD = {}, h = null, golem = null, loup = null, sangliers = [], cailloux = [], buissons = [], volants = [];
  let temps = 0, aide = 0, coupVie = null, fin = null, gel = false, dialogue = null, choix = null, invite = { cle: null, t0: 0 };
  let fondu = { a: 1, cible: 0, vitesse: 1.2, apres: null, blanc: false };
  const etat = {
    quete: 'avant', sac: [], donnes: 0, baton: false, principal: false, secondaire: false, artefacts: 0,
    sangliers: 'caches', sangliersFrappes: false, notes: {}, loupVu: false, golemParti: false, quinze: false, cpt: 0, cptT: 0, ramasses: 0, boite: false,
  };
  const minuteries = [];
  function plusTard(s, f) { minuteries.push({ t: s, f }); }
  const IMGP = {};   // images préparées (cailloux, chêne, amas…)

  // ------------------------------------------------------------ chargement
  async function charger() {
    await F.charger();
    if (ATTENDRE) { prevenir(); await quand('chauffe'); }
    for (const n of ['Roromanus', 'Golem', 'Loup', 'Sanglier']) MOD[n] = await Marionnette.charger(MARIONNETTES[n]);
    await UI.charger(RACINE, J2D.VERSION);
  }

  // ------------------------------------------------------------ sol, relief et appuis
  const solA = (x) => F.solA(x);
  const plates = [];   // { x0, x1, y, solide } : souche (solide : on ne la traverse pas), rondin du pont (on monte dessus, on passe dessous)
  function appui(x, demi, yAvant) {
    let s = solA(x);
    for (const p of plates) if (x + demi > p.x0 && x - demi < p.x1 && yAvant <= p.y + 26 && !(p.pont && h && h.traverse > 0)) s = Math.min(s, p.y);
    return s;
  }
  const recouvre = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

  // ------------------------------------------------------------ construction du monde
  const ZONES = [];   // là où le décor automatique ne pose rien (objets du niveau)
  function construire() {
    F.reliefs = C.reliefs;
    const z = (x, d) => ZONES.push([x - d, x + d]);
    z(C.barriere.x, 900); z(C.amas.x, 330); z(C.chene.x, 420); z(C.panneau.x, 260); z(MO.golem, 360); z(C.souche.x, 200); z((C.pont.x0 + C.pont.x1) / 2, 820);
    for (const b of C.buissons) z(b.x, 200);
    for (const c of C.caches || []) z(c.x, 160);
    z(C.baton.x, 260);
    for (const r of C.reliefs) z(r.x, r.demi + 60);
    // passages calmes : un îlot de décor sur deux seulement
    const calme = (cx) => (C.calmes || []).some(([a, b]) => cx > a && cx < b);
    F.libre = (cx, d) => !ZONES.some(([a, b]) => cx + d * 0.4 > a && cx - d * 0.4 < b) && !(calme(cx) && Math.floor(cx / 211) % 2 === 0);
    // souche à franchir
    const S = C.souche, im = F.IMG[S.nom], sw = S.hauteur * im.width / im.height;
    plates.push({ x0: S.x - sw * 0.36, x1: S.x + sw * 0.36, y: solA(S.x) - S.hauteur * 0.86, solide: true, souche: true, w: sw });
    // rondin du pont (posé sur les deux buttes)
    plates.push({ x0: C.pont.x0 - 40, x1: C.pont.x1 + 40, y: SOL - C.pont.hauteur - 16, pont: true });
    // buissons
    buissons = C.buissons.map(b => Object.assign({ secoue: 0, fouille: false, ph: Math.random() * 6 }, b));
    // cailloux posés
    cailloux = C.cailloux.map((c, i) => {
      let y = solA(c.x); if (c.surSouche) y = plates[0].y + 4; if (c.derriere) y -= 22;
      return { id: i, x: c.x, y, bon: c.bon, derriere: !!c.derriere, v: i % 3, pris: false, ph: Math.random() * 6 };
    });
    // héroïne, allongée après sa chute, face au golem
    const m = MOD.Roromanus.creer({ vue: 'profil', regard: 1 });
    h = { m, ech: R.taille / m.m.hauteur, x: MO.depart, y: SOL, vx: 0, vy: 0, auSol: true, regard: 1, vie: R.vie, inv: 0,
      etat: 'cine', t: 0, coyote: 0, tampon: 0, repos: 0, clip: '', frappe: null, cote: 'D', dernierCoup: -9, pas: 0, auto: null };
    m.tourner('profil', 1); clip('allongee', { peur: 1 }, 0); m.expression('peur');
    // golem, assis en panne
    const gm = MOD.Golem.creer({ vue: 'profil', regard: -1 }); gm.tourner('profil', -1);
    golem = { m: gm, ech: R.golem.taille / gm.m.hauteur, x: MO.golem, y: SOL, e: 0.12, eCible: 0.12, etat: 'assis', parle: false, alpha: 1, t: 0 };
    gm.jouer('g assis', { e: golem.e }, 0);
    // loup
    const lm = MOD.Loup.creer({ vue: 'profil', regard: -1 }); lm.tourner('profil', -1); lm.jouer('qd repos', {}, 0);
    loup = { m: lm, ech: C.loup.taille / lm.m.hauteur, x: C.loup.x, y: solA(C.loup.x), dir: -1, etat: 'guette', t: 0, vie: C.loup.vie, flash: 0, alpha: 1, cd: 0, recul: 0 };
    cam.placer(cl((MO.depart + MO.golem) / 2 - W / 2, MO.x0, MO.x1 - W), 0);
    preparerImages();
  }
  function clip(nom, p, f) { if (h.clip !== nom || p) { h.m.jouer(nom, p, f); h.clip = nom; } }

  // images préparées une fois : cailloux (bons : veines violettes), amas de pierres, couronne du chêne, rondin
  function preparerImages() {
    const r = Foret.hasard(C.graine + 31), toile = F.toile;
    const roches = ['rocher 02', 'rocher 05', 'rocher 06', 'rocher 07', 'rocher 09', 'rocher 11'].filter(n => F.IMG[n]);
    IMGP.cailloux = [];
    for (let k = 0; k < 3; k++) {
      const im = F.IMG[roches[k % roches.length]], w = 64, hh = w * im.height / im.width;
      const mk = (bon) => {
        const c = toile(w + 8, hh + 8), g = c.getContext('2d'); g.drawImage(im, 4, 4, w, hh);
        g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,40,46,0.25)'; g.fillRect(0, 0, c.width, c.height);
        if (bon) {
          g.strokeStyle = '#d9a8ff'; g.lineWidth = 2.2; g.shadowColor = '#b060ff'; g.shadowBlur = 6; g.lineCap = 'round';
          for (let i = 0; i < 4; i++) { let x = 8 + r() * w * 0.8, y = 8 + r() * hh * 0.7; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 22; y += 4 + r() * 9; g.lineTo(x, y); } g.stroke(); }
        }
        return c;
      };
      IMGP.cailloux.push({ bon: mk(true), mauvais: mk(false) });
    }
    // amas de pierres
    IMGP.amas = toile(620, 300); { const g = IMGP.amas.getContext('2d'); const pos = [[90, 270, 120], [230, 280, 170], [400, 275, 150], [520, 285, 110], [170, 200, 130], [330, 190, 150], [460, 215, 105], [260, 120, 110]];
      for (const [x, y, hh] of pos) { const n = roches[Math.floor(r() * roches.length)], im = F.IMG[n], w = hh * im.width / im.height; g.drawImage(im, x - w / 2, y - hh, w, hh); }
      g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 120, 0, 300); gr.addColorStop(0, 'rgba(22,36,26,0)'); gr.addColorStop(1, 'rgba(22,36,26,0.45)'); g.fillStyle = gr; g.fillRect(0, 0, 620, 300); }
    // tronc du grand chêne à sa taille d'écran, le bas assombri (il sort de l'ombre du sol)
    { const im = F.IMG['grand chene tronc'], hh = CHENE.hauteur, w = Math.round(hh * im.width / im.height); IMGP.chene = toile(w, hh); const g = IMGP.chene.getContext('2d'); g.drawImage(im, 0, 0, w, hh);
      g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, hh - 420, 0, hh); gr.addColorStop(0, 'rgba(14,20,12,0)'); gr.addColorStop(0.7, 'rgba(14,20,12,0.32)'); gr.addColorStop(1, 'rgba(14,20,12,0.62)'); g.fillStyle = gr; g.fillRect(0, hh - 420, w, 420); }
    // couronne du grand chêne : feuillages photo assombris
    IMGP.couronne = toile(1900, 760); { const g = IMGP.couronne.getContext('2d'); const L = [['arbre proche 02', 120, 0, 1250], ['arbre proche 03', 820, 30, 1200], ['arbre loin 07', 430, -80, 1100]];
      for (const [n, x, y, w] of L) { const im = F.IMG[n]; if (!im) continue; const hh = w * im.height / im.width; g.drawImage(im, 0, 0, im.width, im.height * 0.62, x, y, w, hh * 0.62); }
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = F.rgba(C.ambiance.ombre, 0.42); g.fillRect(0, 0, 1900, 760);
      g.globalCompositeOperation = 'destination-out'; const gf = g.createLinearGradient(0, 520, 0, 760); gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gf; g.fillRect(0, 520, 1900, 240); }
  }

  // ------------------------------------------------------------ héroïne
  const G = 2 * R.saut.hauteur / (R.saut.montee * R.saut.montee), V0 = G * R.saut.montee;
  const LH = 40, HH = R.taille * 0.9;
  const boiteH = () => ({ x0: h.x - LH, x1: h.x + LH, y0: h.y - HH, y1: h.y });
  function blesser(src) {
    if (h.inv > 0 || h.etat === 'ko' || h.etat === 'cine' || fondu.apres || h.dieu) return;
    h.vie -= 1; h.inv = R.invincible; coupVie = { t: 0 }; son.jouer('touchee'); cam.secouer(0.45); B.gel = 0.07;
    const d = Math.sign(h.x - src) || -h.regard; h.vx = d * 430; h.vy = -480; h.auSol = false;
    if (h.vie <= 0) { h.etat = 'ko'; h.t = 0; clip('chute', {}, 0.05); h.m.expression('tristesse'); msg.dire(MS.perdu, 2.4); }
    else { h.etat = 'touche'; h.t = 0; clip('touche', {}, 0.04); h.m.expression('surprise'); }
  }
  function majHeroine(dt) {
    const m = h.m; h.t += dt; if (h.inv > 0) h.inv -= dt;
    const bloque = !!fondu.apres || !!fin || h.etat === 'cine' || gel || !!dialogue;
    let g = bloque ? 0 : (E.tenu('droite') ? 1 : 0) - (E.tenu('gauche') ? 1 : 0);
    if (h.auto && !gel) {   // petite marche automatique (elle revient d'une limite, s'approche du golem…)
      const dx = h.auto.x - h.x;
      if (Math.abs(dx) > 12) { g = Math.sign(dx); h.regard = g; m.tourner('profil', g); if (h.clip !== 'marche') clip('marche'); m.parametres({ vitesse: Math.abs(h.vx) / h.ech }); }
      else { const f = h.auto.f; h.auto = null; h.vx = 0; if (h.auto === null && h.etat !== 'cine') clip('repos', {}, 0.15); if (f) f(); }
    }
    if (h.etat === 'ko') { g = 0; if (h.t > 1.4 && !fondu.apres) reprendre(); }
    if (h.etat === 'touche' && h.t > 0.32) { h.etat = 'libre'; h.m.expression('neutre'); }
    // --- la boîte du Soleil (v0.4) : F ouvre la boîte, l'onde de soleil fait fuir les bêtes sans leur faire de mal
    h.ondeT = !bloque && etat.boite && E.appuye('boite') ? 0.5 : (h.ondeT || 0) - dt; if (h.ondeCd > 0) h.ondeCd -= dt;
    if (!bloque && h.etat === 'libre' && h.ondeT > 0 && !(h.ondeCd > 0) && h.auSol) { h.ondeT = 0; h.inv = Math.max(h.inv, 0.6); m.tourner('profil', h.regard); h.repos = 0; h.etat = 'onde'; h.t = 0; h.lancee = false; clip('onde', {}, 0.05); son.jouer('enclenche'); }
    if (h.etat === 'onde') {
      g = 0; h.vx *= 0.8;
      if (h.t > 0.28 && !h.lancee) { h.lancee = true; h.ondeCd = R.onde.recharge; boite.lancer(h.x + h.regard * 120, h.y - 190, { rayon: R.onde.rayon }); son.jouer('onde'); cam.secouer(0.3); B.gel = 0.04; h.m.expression('fierte'); }
      if (h.t > 0.95) { h.etat = 'libre'; h.m.expression('neutre'); clip('repos', {}, 0.15); }
    }
    // --- attaque : poing, ou bâton quand elle l'a
    if (!bloque && h.etat !== 'ko' && h.etat !== 'touche' && h.etat !== 'onde' && E.appuye('frapper')) {
      const P = etat.baton ? R.baton : R.poing;
      if (h.etat !== 'frappe' || h.t > P.recharge) {
        h.cote = (temps - h.dernierCoup < 0.55 && h.cote === 'D' && !etat.baton) ? 'G' : 'D'; h.dernierCoup = temps;
        h.etat = 'frappe'; h.t = 0; h.frappe = { touches: new Set() }; m.tourner('profil', h.regard); h.repos = 0;
        if (etat.baton) { clip('coup baton', {}, 0.03); son.jouer('baton'); } else { clip('frappe', { cote: h.cote }, 0.04); son.jouer('souffle'); }
        if (h.auSol) h.vx = h.regard * 160;
      }
    }
    if (h.etat === 'frappe') {
      const fen = etat.baton ? [0.13, 0.22] : [0.075, 0.17];
      if (h.t > fen[0] && h.t < fen[1]) toucher();
      if (h.t > (etat.baton ? 0.42 : 0.34)) h.etat = 'libre';
      if (h.auSol) g = 0;
    }
    // --- déplacement
    const vmax = h.auto ? R.marche * 0.85 : E.tenu('courir') ? R.course : R.marche, acc = h.auSol ? 3400 : 1900;
    if (g && h.etat !== 'touche') { h.vx += Math.sign(g * vmax - h.vx) * Math.min(Math.abs(g * vmax - h.vx), acc * dt); if (h.etat === 'libre' || !h.auSol) h.regard = g; }
    else if (h.etat !== 'touche') { const f = h.auSol ? 3600 : 500; h.vx -= Math.sign(h.vx) * Math.min(Math.abs(h.vx), f * dt); }
    if (h.auSol) h.coyote = R.coyote; else h.coyote -= dt;
    if (!bloque && E.appuye('saut')) h.tampon = R.tampon; else h.tampon -= dt;
    if (h.tampon > 0 && h.coyote > 0 && (h.etat === 'libre' || h.etat === 'frappe')) {
      h.vy = -V0; h.auSol = false; h.coyote = 0; h.tampon = 0; h.etat = 'libre'; clip('saut', { etat: 'elan' }, 0.03); h.etatSaut = 'elan'; son.jouer('feuilles');
    }
    if (E.lache('saut') && h.vy < -300) h.vy *= 0.45;
    // sur le rondin du pont : flèche du bas pour sauter en dessous (buissons et cailloux sous le pont)
    const surPont = h.auSol && plates.some(p => p.pont && h.x > p.x0 && h.x < p.x1 && Math.abs(h.y - p.y) < 4);
    if (surPont && !bloque && E.appuye('bas')) { h.traverse = 0.35; h.auSol = false; h.vy = 120; }
    if (h.traverse > 0) h.traverse -= dt;
    if (surPont && !etat.astucePont && !bloque && Math.abs(h.x - (C.pont.x0 + C.pont.x1) / 2) < 200) { etat.astucePont = true; msg.dire('Flèche du bas : descendre sous le pont', 3.2); }
    // --- physique (relief, souche, rondin)
    const etaitSol = h.auSol, yAvant = h.y;
    if (h.etat !== 'cine' || h.auto) h.x += h.vx * dt;
    for (const p of plates) if (p.solide && h.y > p.y + 8 && h.x + LH > p.x0 && h.x - LH < p.x1) { h.x = h.x < (p.x0 + p.x1) / 2 ? p.x0 - LH : p.x1 + LH; h.vx = 0; }
    h.x = cl(h.x, MO.x0 + 300, MO.x1 - 300);
    if (h.etat !== 'cine' || !h.auSol) { h.vy = Math.min(2400, h.vy + G * (h.vy > 0 ? R.saut.chute : 1) * dt); h.y += h.vy * dt; }
    const s = appui(h.x, LH * 0.6, yAvant);
    h.auSol = false;
    if (h.vy >= 0 && h.y >= s) { h.y = s; h.vy = 0; h.auSol = true; }
    else if (etaitSol && h.vy >= 0 && s - h.y < 50) { h.y = s; h.vy = 0; h.auSol = true; }
    if (!etaitSol && h.auSol) { son.jouer('atterrit'); son.jouer('feuilles'); part.emettre('poussiere', h.x, h.y - 4, 7, { vitesse: 140, angle: -Math.PI / 2, dispersion: 3, vie: 0.5, gravite: -20, couleur: '#8d8a63' }); }
    // --- animation
    if (h.etat === 'libre') {
      if (h.vx || g) m.tourner('profil', h.regard);
      if (!h.auSol) { const e = h.vy < 0 ? 'monte' : 'descend'; if (h.etatSaut !== e || h.clip !== 'saut') { clip('saut', { etat: e }, 0.1); h.etatSaut = e; } h.repos = 0; }
      else if (!etaitSol) { clip('saut', { etat: 'atterrit' }, 0.02); h.etatSaut = 'atterrit'; h.atterrit = 0.14; }
      else if (h.atterrit > 0) h.atterrit -= dt;
      else if (Math.abs(h.vx) > 25) {
        const n = Math.abs(h.vx) > R.marche + 40 ? 'course' : 'marche'; clip(n); m.parametres({ vitesse: Math.abs(h.vx) / h.ech }); h.repos = 0;
        h.pas += Math.abs(h.vx) * dt; if (h.pas > (n === 'course' ? 170 : 120)) { h.pas = 0; son.jouer('feuilles'); }
      } else if (!dialogue) { h.repos += dt; if (h.clip !== 'repos') clip('repos', null, 0.2); if (h.repos > 3 && m.vue === 'profil' && !etat.baton) m.tourner('face'); }
    }
    m.opacite = h.inv > 0 && h.etat !== 'ko' ? (Math.floor(h.inv * 14) % 2 ? 0.35 : 1) : 1;
    m.maj(dt);
    if (!bloque && h.etat === 'libre') { limites(); ramasser(); }
    if (!bloque && h.auSol && (h.etat === 'libre') && E.appuye('agir')) agir();
  }
  function toucher() {
    const d = h.regard, P = etat.baton ? R.baton : R.poing;
    const zone = { x0: Math.min(h.x + d * 20, h.x + d * P.portee), x1: Math.max(h.x + d * 20, h.x + d * P.portee), y0: h.y - HH * 1.05, y1: h.y - 10 };
    const cibles = sangliers.filter(s => ['charge', 'touche', 'arret'].includes(s.etat)).concat(loup && ['guette', 'approche', 'attaque', 'recul', 'touche', 'hurle'].includes(loup.etat) ? [loup] : []);
    for (const e of cibles) {
      if (h.frappe.touches.has(e) || !recouvre(zone, boiteA(e))) continue;
      h.frappe.touches.add(e); e.flash = 0.09; B.gel = 0.06; cam.secouer(0.2); son.jouer('impact');
      part.emettre('etincelle', e.x + d * 20, e.y - 90, 8, { vitesse: 480, vie: 0.25, couleur: '#ffe2a8', gravite: 0 });
      if (e === loup) frapperLoup(d); else frapperSanglier(e, d);
    }
  }
  function limites() {
    if (h.x < MO.limiteGauche && !h.auto) {
      h.vx = 0; h.auto = { x: MO.limiteGauche + 170 };
      pense.dire(PE.limiteGauche, { une: 'limiteGauche', expression: 'doute' });
    }
    if (etat.quete !== 'finie' && h.x > MO.limiteDroite && !h.auto) {
      h.vx = 0; h.auto = { x: MO.limiteDroite - 170 };
      if (pense.deja.has('limiteDroite')) msg.dire('Il faut d’abord aider le golem', 2.2);
      pense.dire(PE.limiteDroite, { une: 'limiteDroite', expression: 'doute' });
    }
    // sortie : le panneau franchi (après la quête)
    if (etat.quete === 'finie' && h.x > C.panneau.x + 60 && !fin && !fondu.apres) {
      if (!etat.secondaire) { if (!h.auto) { h.vx = 0; h.auto = { x: C.panneau.x - 220 }; pense.dire(PE.oubliCreux, { expression: 'doute' }); } }
      else terminer();
    }
  }
  function reprendre() {
    fondu = { a: fondu.a, cible: 1, vitesse: 2.5, apres: () => {
      h.x = MO.reprise; h.y = solA(h.x); h.vx = 0; h.vy = 0; h.vie = R.vie; h.etat = 'libre'; h.m.expression('neutre'); clip('repos', {}, 0);
      for (const s of sangliers) if (s.etat !== 'parti') { s.etat = 'parti'; s.alpha = 0; }
      if (etat.sangliers === 'chasse') etat.sangliers = 'partis';
      if (loup.etat !== 'parti' && loup.etat !== 'fuit') { loup.x = C.loup.x; loup.etat = 'guette'; }
      cam.placer(cl(h.x - W / 2, MO.x0, MO.x1 - W), 0);
    } };
  }

  // ------------------------------------------------------------ cailloux
  function ramasser() {
    if (etat.quete === 'avant') return;
    for (const c of cailloux) {
      if (c.pris || Math.abs(h.x - c.x) > 52 || Math.abs(h.y - c.y) > (c.derriere ? 140 : 110)) continue;
      c.pris = true; etat.sac.push(c.bon); etat.cptT = 0.5; etat.ramasses++;
      son.jouer('ramasse'); if (c.bon) son.jouer('mineral');
      part.emettre(c.bon ? 'etincelle' : 'poussiere', c.x, c.y - 20, c.bon ? 10 : 5, { vitesse: c.bon ? 300 : 120, vie: 0.45, couleur: c.bon ? '#d9a8ff' : '#a49e90', gravite: c.bon ? 0 : -20 });
      volants.push({ x: c.x, y: c.y - 20, t: 0, bon: c.bon, v: c.v });
      if (!etat.quinze && compte() >= C.quete.requis) { etat.quinze = true; plusTard(0.6, () => { msg.dire(MS.quinze, 3.5); son.jouer('tresor'); }); }
    }
  }
  const compte = () => etat.donnes + etat.sac.length;
  const reste = () => Math.max(0, C.quete.requis - etat.donnes);

  // ------------------------------------------------------------ interactions (E)
  function procheGolem() { return golem.etat !== 'parti' && golem.etat !== 'marche' && h.x > golem.x - 760 && h.x < golem.x + 260; }
  function procheBaton() { return !etat.baton && Math.abs(h.x - C.baton.x) < 110; }
  function procheCreux() { return !etat.secondaire && Math.abs(h.x - (C.chene.x + C.chene.creux.dx)) < 150; }
  function procheBuisson() { return buissons.find(b => !b.fouille && !(b.id === C.sangliers.buisson && etat.sangliers === 'caches') && Math.abs(h.x - b.x) < 130 && Math.abs(h.y - solA(b.x)) < 60); }
  function agir() {
    if (etat.quete === 'en cours' && procheGolem()) { parlerGolem(); return; }
    if (procheBaton()) { prendreBaton(); return; }
    if (procheCreux()) { prendreSecondaire(); return; }
    const b = procheBuisson(); if (b) fouiller(b);
  }
  function versGolem(f) {   // elle se place face au golem avant de lui parler
    const x = golem.x - (golem.etat === 'assis' ? 600 : 420); h.etat = 'cine';
    h.auto = { x, f: () => { h.regard = 1; h.m.tourner('profil', 1); clip('repos', {}, 0.1); f(); } };
  }
  function parlerGolem() {
    const bons = etat.sac.filter(b => b).length;
    versGolem(() => {
      if (!etat.sac.length) dialoguer('encore', { n: reste() }, libre);
      else if (etat.donnes + bons >= C.quete.requis) dialoguer('retour', {}, libre);
      else dialoguer('livraison', {}, libre);
    });
  }
  const libre = () => { h.etat = 'libre'; h.m.expression('neutre'); clip('repos', {}, 0.2); };
  function fouiller(b) {
    h.etat = 'cine'; h.vx = 0; h.regard = Math.sign(b.x - h.x) || h.regard; h.m.tourner('profil', h.regard); clip('fouille', {}, 0.1);
    b.secoue = 1.1; son.jouer('buisson');
    part.emettre('poussiere', b.x, solA(b.x) - 120, 12, { vitesse: 220, vie: 0.9, taille: 7, couleur: '#5d7a3a', gravite: 260 });
    plusTard(0.95, () => {
      b.fouille = true; libre();
      if (b.contient) {
        const c = { id: 'b' + b.id, x: b.x, y: solA(b.x) - 120, bon: b.contient === 'bon', v: 1, pris: false, ph: 0, vole: { vx: (h.x - b.x) * 1.6, vy: -520 } };
        cailloux.push(c); son.jouer(c.bon ? 'mineral' : 'caillou');
      } else msg.dire(MS.buissonVide, 1.8);
    });
  }
  function prendreBaton() {
    h.etat = 'cine'; h.vx = 0; h.regard = Math.sign(C.baton.x - h.x) || h.regard; h.m.tourner('profil', h.regard); clip('ramasse', {}, 0.1);
    plusTard(0.6, () => { etat.baton = true; son.jouer('ramasse'); try { const o = JSON.parse(localStorage.getItem('cadeau-noel-objets') || '{}'); o.baton = true; localStorage.setItem('cadeau-noel-objets', JSON.stringify(o)); } catch (e) { /* rien */ } });
    plusTard(1.25, () => {
      clip('joie', {}, 0.1); h.m.expression('joie'); son.jouer('tresor');
      pense.dire(PE.baton, { expression: 'joie', apres: () => { libre(); bandeau.montrer(MS.baton[0], MS.baton[1], { touches: ['A', 'Clic'] }); TOUCHES[3].action = 'Frapper avec le bâton'; } });
    });
  }
  function prendreSecondaire() {
    h.etat = 'cine'; h.vx = 0; h.regard = 1; h.m.tourner('profil', 1); clip('tend', {}, 0.1);
    const xc = C.chene.x + C.chene.creux.dx, yc = solA(C.chene.x) - C.chene.creux.haut;
    plusTard(0.4, () => { volants.push({ artefact: 'secondaire', x: xc, y: yc, t: 0, x1: h.x + 40, y1: h.y - 230 }); son.jouer('artefact'); });
    plusTard(1.3, () => {
      etat.secondaire = true; etat.artefacts++; msg.dire(MS.artefact, 3); clip('joie', {}, 0.1); h.m.expression('joie');
      J2D.message({ cadeau: 'artefact', nom: C.artefacts.secondaire.nom });
      pense.dire(PE.creux, { expression: 'joie', apres: libre });
    });
  }

  // ------------------------------------------------------------ dialogues : bulles au-dessus des têtes, choix cliquables
  function dialoguer(nom, vars, apres) {
    dialogue = { liste: C.dialogues[nom].slice(), i: 0, vars: vars || {}, apres, ligne: null, attente: false };
    h.etat = 'cine'; h.vx = 0; suivante();
  }
  const remplir = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] === undefined ? '' : v[k]).replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  function suivante() {
    const D = dialogue; if (!D) return;
    if (D.i >= D.liste.length) { dialogue = null; golem.parle = false; const f = D.apres; if (f) f(); return; }
    const it = D.liste[D.i++];
    if (Array.isArray(it)) {
      if (D.saute) { suivante(); return; }   // M : on passe les répliques jusqu'au prochain choix
      const [qui, t, o] = it, morceaux = couperLongue(remplir(t, D.vars)), texte = morceaux[0];
      if (morceaux.length > 1) D.liste.splice(D.i, 0, ...morceaux.slice(1).map(m => [qui, m, { deja: true }]));
      D.ligne = { qui, texte, t: 0, n: 0, fin: false, blip: 0 };
      golem.parle = qui === 'G';
      if (qui === 'R') { if (o && o.expression) h.m.expression(o.expression); h.m.dire(texte.replace(/[…?!.]/g, ' '), texte.length / 34); if (h.clip === 'repos') clip('parle', {}, 0.2); }
      else if (h.clip === 'parle') clip('repos', {}, 0.2);
    } else if (it.action) { D.ligne = null; D.attente = true; golem.parle = false; ACTIONS[it.action](() => { D.attente = false; suivante(); }); }
    else if (it.choix) { D.ligne = null; D.saute = false; golem.parle = false; choix = { liste: it.choix, Q: UI.choix(it.choix.map(c => c[0]), { son }) }; }
    else if (it.aller) { D.liste = C.dialogues[it.aller].slice(); D.i = 0; suivante(); }
    else if (it.noter) { etat.notes[it.noter] = true; suivante(); }
    else if (it.si) { D.liste = C.dialogues[etat.notes[it.si] ? it.alors : it.sinon].slice(); D.i = 0; suivante(); }
  }
  /** une réplique trop longue pour une bulle est coupée à la fin d'une phrase, au plus près du milieu */
  function couperLongue(t) {
    if (t.length <= 96) return [t];
    const coupes = [], re = /[.!?…]+ /g; let mm;
    while ((mm = re.exec(t))) coupes.push(mm.index + mm[0].length);
    const mil = t.length / 2; let k = -1;
    for (const c of coupes) if (c > 24 && t.length - c > 24 && (k < 0 || Math.abs(c - mil) < Math.abs(k - mil))) k = c;
    return k < 0 ? [t] : [t.slice(0, k).trim(), ...couperLongue(t.slice(k).trim())];
  }
  /** insère des répliques juste après le moment en cours (réaction du golem aux mauvais cailloux…) */
  function inserer(nom, vars) { if (!dialogue) return; const L = C.dialogues[nom].map(l => Array.isArray(l) ? [l[0], remplir(l[1], vars || {}), l[2]] : l); dialogue.liste.splice(dialogue.i, 0, ...L); }
  function majDialogue(dt) {
    if (dialogue && !choix && E.appuye('passer') && !dialogue.saute) { dialogue.saute = true; son.jouer('page'); golem.parle = false; h.m.labiale = null; if (dialogue.ligne) { dialogue.ligne = null; suivante(); } return; }
    if (choix) {
      const k = choix.Q.maj(dt, E);
      if (k >= 0) { const suite = choix.liste[k][1]; choix = null; dialogue.liste = C.dialogues[suite].slice(); dialogue.i = 0; suivante(); }
      return;
    }
    const L = dialogue && dialogue.ligne; if (!L) return;
    L.t += dt;
    const total = L.texte.length, avant = Math.floor(L.n);
    if (L.t > 0.18) L.n = Math.min(total, L.n + dt * 40 * (/[.…,?!]/.test(L.texte[Math.floor(L.n)] || '') ? 0.35 : 1));
    if (Math.floor(L.n) > avant) { const c = L.texte[Math.floor(L.n) - 1]; if (c && c !== ' ' && (L.blip++ % 2 === 0)) son.jouer(L.qui === 'G' ? 'lourd' : 'blip'); }
    if (L.n >= total) L.fin = true;
    if (L.t > 0.25 && (E.appuye('agir') || E.appuye('saut') || E.appuye('frapper'))) {
      if (!L.fin) { L.n = total; L.fin = true; h.m.labiale = null; } else { son.jouer('page'); suivante(); }
    }
  }
  // moments joués pendant les dialogues : chaque action appelle fini() quand elle est terminée
  const ACTIONS = {
    releve(fini) { clip('releve', {}, 0.05); h.m.expression('peur'); son.jouer('feuilles'); part.emettre('poussiere', h.x + 120, SOL - 10, 10, { vitesse: 160, vie: 0.7, couleur: '#8d8a63', gravite: -10 });
      plusTard(0.9, () => { clip('garde', {}, 0.2); fini(); }); },
    calme(fini) { clip('repos', {}, 0.4); h.m.expression('neutre'); plusTard(0.5, fini); },
    queteAcceptee(fini) {
      etat.quete = 'en cours'; bandeau.montrer(MS.queteAcceptee[0], MS.queteAcceptee[1]); son.jouer('tresor');
      plusTard(4.6, () => { if (REG.aide) aide = 10; });   // après le bandeau
      fini();
    },
    mange(fini) {
      const bons = etat.sac.filter(b => b).length, mauvais = etat.sac.length - bons, n = etat.sac.length;
      clip('tend', {}, 0.15);
      // les cailloux volent de ses mains à celles du golem
      for (let i = 0; i < Math.min(n, 12); i++) plusTard(0.1 + i * 0.08, () => { volants.push({ lance: true, x: h.x + 50, y: h.y - 200, t: 0, x1: golem.x - 120, y1: golem.y - 260, bon: i < bons, v: i % 3 }); son.jouer('caillou'); });
      const cycles = Math.max(1, Math.min(5, Math.ceil(bons / 3)));
      plusTard(0.6 + Math.min(n, 12) * 0.08, () => {
        clip('repos', {}, 0.2); golem.etat = 'mange'; golem.m.jouer('g mange', { e: golem.e }, 0.15);
        for (let i = 0; i < cycles; i++) plusTard(0.45 + i * 0.9, () => { son.jouer('croque'); cam.secouer(0.05); part.emettre('poussiere', golem.x - 140, golem.y - 330, 4, { vitesse: 120, vie: 0.5, taille: 5, couleur: '#8a8193', gravite: 400 }); });
        plusTard(cycles * 0.9 + 0.2, () => {
          etat.donnes += bons; etat.sac = []; etat.quinze = etat.donnes >= C.quete.requis; etat.cptT = 0.6;
          golem.eCible = 0.12 + 0.6 * Math.min(1, etat.donnes / C.quete.requis);
          golem.etat = 'assis'; golem.m.jouer('g assis', { e: golem.e }, 0.2);
          const v = { m: mauvais, n: reste() };
          // ce qui suit dans le dialogue : réaction aux cailloux ordinaires, puis « encore n » (sauf si c'est fini)
          if (etat.donnes < C.quete.requis) inserer('partiel', v);
          if (mauvais === 1) inserer('mauvais1', v); else if (mauvais > 1) inserer('mauvaisN', v);
          if (etat.donnes < C.quete.requis) etat.quinze = false;
          fini();
        });
      });
    },
    reveil(fini) {
      golem.eCible = 1; son.jouer('golem'); cam.secouer(0.25);
      plusTard(0.6, () => { golem.etat = 'leve'; golem.m.jouer('g leve', {}, 0.1); });
      plusTard(1.6, () => { son.jouer('lourd'); cam.secouer(0.35); part.emettre('poussiere', golem.x, SOL - 6, 18, { vitesse: 260, vie: 1, taille: 14, couleur: '#7d7563', gravite: -30 }); });
      plusTard(2.6, () => { golem.etat = 'debout'; golem.m.jouer('g debout', {}, 0.3); etat.quete = 'finie'; bandeau.montrer(MS.queteFinie[0], MS.queteFinie[1]); plusTard(4.25, fini); });   // il parle quand le bandeau est parti
    },
    donne(fini) {
      golem.etat = 'donne'; golem.m.jouer('g donne', {}, 0.2); clip('tend', {}, 0.2);
      plusTard(0.6, () => { volants.push({ artefact: 'boite', x: golem.x - 250, y: golem.y - 420, t: 0, x1: h.x + 50, y1: h.y - 230 }); son.jouer('artefact'); });
      plusTard(1.7, () => {   // v0.4 : l'artefact principal n°1 est la boîte du Soleil ; elle rejoint son équipement (touche F)
        etat.principal = true; etat.boite = true; etat.artefacts++; msg.dire(MS.artefact, 3); son.jouer('tresor'); h.m.expression('joie'); clip('joie', {}, 0.1);
        J2D.message({ cadeau: 'artefact', nom: C.artefacts.principal.nom });
        try { const o = JSON.parse(localStorage.getItem('cadeau-noel-objets') || '{}'); o.boiteSoleil = true; localStorage.setItem('cadeau-noel-objets', JSON.stringify(o)); } catch (e) { /* rien */ }
        if (!TOUCHES.includes(TOUCHE_BOITE)) TOUCHES.splice(4, 0, TOUCHE_BOITE);
        golem.etat = 'debout'; golem.m.jouer('g debout', {}, 0.3);
        plusTard(0.9, () => { clip('repos', {}, 0.2); bandeau.montrer(MS.boite[0], MS.boite[1], { touches: ['F'] }); plusTard(4.4, fini); });
      });
    },
    pointe(fini) { golem.m.tourner('profil', 1); golem.etat = 'pointe'; golem.m.jouer('g pointe', {}, 0.15); plusTard(0.7, fini); },
    depart(fini) {
      golem.m.tourner('profil', -1); golem.etat = 'marche'; golem.m.jouer('g marche', {}, 0.2); etat.golemParti = true;
      fini();
    },
  };

  // ------------------------------------------------------------ golem
  function majGolem(dt) {
    const g = golem; g.t += dt;
    g.e = lerp(g.e, g.eCible, cl(dt * 0.9, 0, 1));
    if (g.etat === 'assis') g.m.parametres({ e: g.e, parle: g.parle ? 1 : 0 });
    if (g.etat === 'debout') g.m.parametres({ parle: g.parle ? 1 : 0 });
    if (g.etat === 'mange') g.m.parametres({ e: g.e });
    if (g.etat === 'marche') {   // il repart rejoindre son équipe, vers la gauche, et se fond dans la forêt
      g.x -= 190 * dt; g.m.parametres({ cadence: 4.2 });
      if (Math.floor(g.t * 4.2 / Math.PI) !== g.pasT) { g.pasT = Math.floor(g.t * 4.2 / Math.PI); if (Math.abs(g.x - h.x) < 1400) son.jouer('lourd'); }
      if (h.x - g.x > 1300 || g.x < cam.x - 300) g.alpha = Math.max(0, g.alpha - dt * 0.8);
      if (g.alpha <= 0) g.etat = 'parti';
    }
    g.y = solA(g.x);
    if (g.etat !== 'parti') g.m.maj(dt);
  }

  // ------------------------------------------------------------ sangliers
  function boiteA(e) { const k = e.ech * e.m.m.hauteur; return { x0: e.x - k * 0.75, x1: e.x + k * 0.75, y0: e.y - k * 0.95, y1: e.y }; }
  // la rencontre : elle s'arrête net → le buisson tremble → les sangliers sortent et lui font face
  // → elle ne bouge pas, bulle de pensée → ils chargent (on peut fuir : ils s'arrêtent et rentrent)
  function majSangliers(dt) {
    const S = C.sangliers, bu = buissons.find(b => b.id === S.buisson);
    if (etat.sangliers === 'caches' && etat.quete !== 'avant' && h.x < bu.x + S.distance && h.x > bu.x - 200 && h.etat === 'libre' && h.auSol && !h.auto) {
      etat.sangliers = 'tremble'; h.etat = 'cine'; h.vx = 0;
      h.regard = Math.sign(bu.x - h.x) || -1; h.m.tourner('profil', h.regard); clip('repos', {}, 0.12); h.m.expression('surprise');
      bu.secoue = 1.5; son.jouer('buisson'); plusTard(0.6, () => { son.jouer('buisson'); son.jouer('sanglier'); });
      part.emettre('poussiere', bu.x, solA(bu.x) - 140, 10, { vitesse: 200, vie: 0.9, taille: 7, couleur: '#5d7a3a', gravite: 260 });
      plusTard(1.45, () => {   // ils sortent du buisson, l'un après l'autre
        etat.sangliers = 'sortent'; son.jouer('sanglier'); cam.secouer(0.18);
        part.emettre('poussiere', bu.x, solA(bu.x) - 110, 18, { vitesse: 300, vie: 1, taille: 8, couleur: '#5d7a3a', gravite: 300 });
        const dir = Math.sign(h.x - bu.x) || 1;
        sangliers = S.tailles.map((t, i) => {
          const m = MOD.Sanglier.creer({ vue: 'profil', regard: dir }); m.tourner('profil', dir); m.jouer('qd marche', { cadence: 9, amplitude: 0.7 }, 0);
          return { m, ech: t / m.m.hauteur, x: bu.x - dir * 10, y: solA(bu.x), dir, etat: 'sort', t: -i * 0.35, v: S.vitesse[i], alpha: 0, flash: 0, k: i, cible: bu.x + dir * S.sortie[i] };
        });
      });
    }
    // tous dehors, face à elle : un temps, puis sa pensée ; à la fin de la pensée, ils chargent
    if (etat.sangliers === 'sortent' && sangliers.length && sangliers.every(s => s.etat === 'face')) {
      etat.sangliers = 'face'; h.m.expression('peur');
      plusTard(0.55, () => pense.dire(PE.sangliers, { expression: 'peur', apres: () => {
        etat.sangliers = 'chasse'; son.jouer('sanglier'); cam.secouer(0.25);
        for (const s of sangliers) { s.etat = 'charge'; s.t = -s.k * 0.3; s.m.jouer('qd marche', { cadence: 15, amplitude: 1 }, 0.08); }
        h.etat = 'libre'; clip('repos', {}, 0.1);
      } }));
    }
    const rentrer = () => { for (const s of sangliers) if (s.etat !== 'parti') { s.etat = 'retour'; s.t = 0; } };
    for (const s of sangliers) {
      if (gel) { s.m.maj(dt * 0.3); continue; }
      s.t += dt; if (s.flash > 0) s.flash -= dt;
      if (s.etat === 'parti') continue;
      if (s.etat === 'sort') {   // il sort du buisson au pas et s'arrête à sa place
        if (s.t < 0) continue;
        s.alpha = Math.min(1, s.t / 0.35);
        const dx = s.cible - s.x;
        if (Math.abs(dx) > 4) { s.x += Math.sign(dx) * Math.min(Math.abs(dx), 240 * dt); s.m.parametres({ cadence: 11, amplitude: 0.8, cri: 0 }); }
        else { s.etat = 'face'; s.t = 0; s.m.jouer('qd repos', { flaire: 1 }, 0.25); if (s.k === 0) son.jouer('sanglier'); }
        s.y = solA(s.x); s.m.maj(dt); continue;
      }
      if (s.etat === 'face') { s.alpha = 1; s.y = solA(s.x); s.m.maj(dt); continue; }
      s.alpha = Math.min(1, s.alpha + dt * 4);
      if (s.etat === 'charge') {
        if (s.t < 0) { s.y = solA(s.x); s.m.maj(dt); continue; }
        const dx = h.x - s.x; if (Math.abs(dx) > 60) s.dir = Math.sign(dx);
        s.x += s.dir * s.v * dt; s.m.tourner('profil', s.dir); s.m.parametres({ cadence: 16 - s.k * 2, amplitude: 1, cri: 1 });
        if (recouvre(boiteH(), boiteA(s)) && Math.abs(h.y - s.y) < 120 && h.inv <= 0) { blesser(s.x); s.etat = 'touche'; s.t = 0; s.m.jouer('qd touche', {}, 0.05); son.jouer('sanglier'); }
        if (h.x - bu.x > S.arret || s.t > S.duree) { s.etat = 'arret'; s.t = 0; s.m.jouer('qd repos', { flaire: 1 }, 0.2); son.jouer('sanglier'); }
      } else if (s.etat === 'touche') { s.x -= s.dir * 160 * dt * Math.max(0, 1 - s.t * 2); if (s.t > 0.9) { s.etat = 'charge'; s.m.jouer('qd marche', { cadence: 15, amplitude: 1 }, 0.1); } }
      else if (s.etat === 'arret') { if (s.t > 1.4) { s.etat = 'retour'; s.t = 0; } }
      else if (s.etat === 'retour') {   // ils rentrent dans leur buisson
        s.dir = Math.sign(bu.x - s.x) || -1; s.m.tourner('profil', s.dir); if (s.m.clip.nom !== 'qd marche') s.m.jouer('qd marche', {}, 0.15);
        s.m.parametres({ cadence: etat.sangliersFrappes ? 17 : 10, amplitude: 0.8, cri: 0 });
        s.x += s.dir * (etat.sangliersFrappes ? 480 : 230) * dt;
        if (Math.abs(s.x - bu.x) < 40) { s.alpha = Math.max(0, s.alpha - dt * 5); if (s.alpha <= 0) s.etat = 'parti'; }
      }
      s.y = solA(s.x); s.m.maj(dt);
    }
    if (etat.sangliers === 'chasse' && sangliers.length && sangliers.every(s => s.etat === 'retour' || s.etat === 'parti')) {
      etat.sangliers = 'partis'; plusTard(1.2, () => pense.dire(etat.sangliersFrappes ? PE.sangliersFrappes : PE.sangliersPartis, { expression: etat.sangliersFrappes ? 'inquietude' : 'fierte' }));
    }
    if (etat.sangliers === 'chasse' && sangliers.length && sangliers.every(s => s.etat === 'arret' || s.etat === 'retour' || s.etat === 'parti') && sangliers.some(s => s.etat === 'arret') === false) rentrer();
  }
  function frapperSanglier(s, d) {
    etat.sangliersFrappes = true; s.x += d * 60; son.jouer('sanglier');
    for (const o of sangliers) if (o.etat !== 'parti') { o.etat = 'retour'; o.t = 0; }
  }

  // ------------------------------------------------------------ loup
  function majLoup(dt) {
    const L = loup, P = C.loup; if (L.etat === 'parti') return;
    if (gel) { L.m.maj(dt * 0.3); return; }
    L.t += dt; if (L.flash > 0) L.flash -= dt; if (L.cd > 0) L.cd -= dt;
    const dx = h.x - L.x, loin = Math.abs(dx), vise = h.etat !== 'ko' && etat.quete !== 'avant';
    if (L.recul) { const k = L.recul * Math.min(1, dt * 8); L.x += k; L.recul -= k; if (Math.abs(L.recul) < 1) L.recul = 0; }
    if (L.etat === 'guette') {
      L.m.parametres({ tete: 4 * Math.sin(L.t * 0.7) });
      if (!etat.loupVu && vise && loin < 1500) { etat.loupVu = true; L.etat = 'hurle'; L.t = 0; L.m.tourner('profil', Math.sign(dx) || -1); L.m.jouer('qd hurle', {}, 0.2); son.jouer('hurle'); plusTard(2.2, () => pense.dire(PE.loup, { expression: 'inquietude' })); }
      else if (vise && loin < P.alerte) { L.etat = 'approche'; L.t = 0; son.jouer('grogneLoup'); }
    } else if (L.etat === 'hurle') { if (L.t > 2.1) { L.etat = 'guette'; L.m.jouer('qd repos', {}, 0.3); } }
    else if (L.etat === 'approche') {
      L.dir = Math.sign(dx) || L.dir; L.m.tourner('profil', L.dir);
      if (L.m.clip.nom !== 'qd marche') L.m.jouer('qd marche', {}, 0.15);
      L.m.parametres({ cadence: 9, amplitude: 0.8, cri: Math.sin(L.t * 3) > 0.6 ? 1 : 0 });
      if (loin > 140) L.x += L.dir * P.vitesse * dt;
      if (loin < P.portee && L.cd <= 0 && Math.abs(h.y - L.y) < 140) { L.etat = 'attaque'; L.t = 0; L.m.jouer('qd attaque', {}, 0.05); son.jouer('grogneLoup'); }
      if (!vise || loin > P.alerte * 1.6) { L.etat = 'guette'; L.m.jouer('qd repos', {}, 0.3); }
    } else if (L.etat === 'attaque') {
      if (L.t > 0.22 && L.t < 0.36 && recouvre(boiteH(), boiteA(L))) blesser(L.x);
      if (L.t > 0.6) { L.etat = 'recul'; L.t = 0; L.cd = 1.6; L.m.jouer('qd marche', {}, 0.1); }
    } else if (L.etat === 'recul') {
      L.m.tourner('profil', L.dir); L.m.parametres({ cadence: 8, amplitude: 0.6, cri: 0 }); L.x -= L.dir * 160 * dt;
      if (L.t > 0.8) { L.etat = 'approche'; L.t = 0; }
    } else if (L.etat === 'touche') { if (L.t > 0.4) { L.etat = L.vie <= 0 ? 'fuit' : 'recul'; L.t = 0; L.m.jouer('qd marche', {}, 0.1); if (L.vie <= 0) son.jouer('jappe'); } }
    else if (L.etat === 'fuit') {   // il s'enfuit dans la forêt (on ne tue pas d'animaux)
      L.dir = Math.sign(L.x - h.x) || 1; L.m.tourner('profil', L.dir); L.m.parametres({ cadence: 16, amplitude: 1, cri: 0 }); L.x += L.dir * 620 * dt;
      L.alpha = Math.max(0, 1 - L.t / 1.6); if (L.alpha <= 0) L.etat = 'parti';
    }
    if (L.etat !== 'fuit') L.x = cl(L.x, P.zone[0], P.zone[1]);
    L.y = solA(L.x); L.m.maj(dt);
  }
  function frapperLoup(d) {
    const L = loup; L.vie -= etat.baton ? R.baton.degats : R.poing.degats; L.recul = d * 120; L.etat = 'touche'; L.t = 0; L.m.jouer('qd touche', {}, 0.03); son.jouer('jappe');
  }

  // ------------------------------------------------------------ fin
  function terminer() {
    h.etat = 'cine'; son.jouer('eclat');
    fondu = { a: fondu.a, cible: 1, vitesse: 0.9, blanc: true, apres: () => { fin = FIN.creer(); } };
  }

  // ------------------------------------------------------------ mise à jour
  function maj(dt) {
    temps += dt; F.temps = temps;
    if (E.appuye('pause') && !fin && !(intro && !intro.fini)) { menu.ouvrir(); B.enPause = true; son.pausePistes(true); return; }
    if (!B.enPause && son.ac) son.pausePistes(false);
    if (son.ac && pistes.ambiance && (!pistes.ambiance.joue || pistes.ambiance.refus) && !fin) demarrerSons();
    gel = pense.active || !!(intro && !intro.fini);
    if (intro && !intro.fini) { if (entree > 0) entree -= dt; else intro.maj(dt, E); } else pense.maj(dt, E);
    if (intro && intro.fini && !intro.suite) { intro.suite = true; plusTard(0.5, () => pense.dire(PE.monstre, { expression: 'peur', apres: () => dialoguer('rencontre', {}, libre) })); }
    if (!gel) {
      if (aide > 0) aide -= dt;
      for (const m of minuteries.splice(0)) { m.t -= dt; if (m.t <= 0) m.f(); else minuteries.push(m); }
      if (dialogue) majDialogue(dt);
    }
    if (E.appuye('aide')) aide = aide > 0 ? 0 : 999;
    if (E.appuye('son') && !E.appuye('passer')) son.basculer();
    if (fin) FIN.maj(fin, dt, E);   // 31 déc. : la page de fin reste le temps d'être lue
    majHeroine(dt); majGolem(dt); if (!fin) { majSangliers(dt); majLoup(dt); }
    boite.maj(dt, (o, r0, r1) => {   // l'onde de soleil : les bêtes qu'elle touche s'enfuient (on ne fait de mal à personne)
      if (loup && !['parti', 'fuit'].includes(loup.etat) && !o.touches.has('loup') && Math.hypot(loup.x - o.x, loup.y - 80 - o.y) < r1 + 40) { o.touches.add('loup'); loup.vie = 0; loup.etat = 'fuit'; loup.t = 0; loup.flash = 0.15; son.jouer('jappe'); }
      for (const sg of sangliers) if (!['parti', 'retour'].includes(sg.etat) && !o.touches.has(sg) && Math.hypot(sg.x - o.x, sg.y - 60 - o.y) < r1 + 40) { o.touches.add(sg); sg.flash = 0.15; for (const q of sangliers) if (q.etat !== 'parti') { q.etat = 'retour'; q.t = 0; } }
    });
    // sons enregistrés : la musique du golem pendant ses dialogues, l'exploration s'efface un peu
    if (pistes.golem) {
      const parleGolem = !!dialogue || (golem.etat !== 'parti' && h.etat === 'cine' && etat.quete === 'avant');
      if (parleGolem && !pistes.golem.joue && son.ac) pistes.golem.jouer(SO.golem.volume, 2.5); else if (parleGolem && pistes.golem.stop) pistes.golem.volume(SO.golem.volume, 2.5);
      if (!parleGolem && pistes.golem.joue && !pistes.golem.stop) pistes.golem.arreter(3);
      if (pistes.exploration.joue) pistes.exploration.volume(parleGolem ? SO.exploration.volume * 0.25 : SO.exploration.volume, 2.5);
    }
    son.majPistes(dt);
    if (!gel) majVolants(dt);
    for (const b of buissons) if (b.secoue > 0) b.secoue -= dt;
    part.maj(dt); msg.maj(dt); bandeau.maj(dt);
    if (coupVie) { coupVie.t += dt; if (coupVie.t > 0.7) coupVie = null; }
    if (etat.cptT > 0) etat.cptT -= dt;
    if (fondu.cible !== fondu.a) { fondu.a = fondu.cible > fondu.a ? Math.min(1, fondu.a + dt * fondu.vitesse) : Math.max(0, fondu.a - dt * fondu.vitesse); if (fondu.a === 1 && fondu.apres) { const f = fondu.apres; fondu.apres = null; f(); if (!fin) { fondu.cible = 0; fondu.vitesse = 2.5; } } }
    // caméra : pendant un dialogue, cadrée sur les deux personnages
    const duo = dialogue || (h.etat === 'cine' && etat.quete === 'avant');
    const scene = ['tremble', 'sortent', 'face'].includes(etat.sangliers) ? buissons.find(b => b.id === C.sangliers.buisson) : null;   // la rencontre des sangliers : les deux dans le cadre
    const vise = duo ? (h.x + golem.x) / 2 - W / 2 : scene ? (h.x + scene.x) / 2 - W / 2 + 60 : h.x - W / 2 + h.regard * 180;
    cam.maj(dt, vise, 0, { x0: MO.x0, x1: MO.x1, y0: 0, y1: H }, duo || scene ? 2.5 : 4);
  }
  function majVolants(dt) {
    for (const v of volants) {
      v.t += dt;
      if (v.artefact || v.lance) { if (v.t > (v.lance ? 0.45 : v.artefact === 'boite' ? 1.1 : 1.0)) v.fini = true; continue; }
      if (v.t > 0.5) v.fini = true;
    }
    volants = volants.filter(v => !v.fini);
    for (const c of cailloux) if (c.vole) {   // caillou qui saute d'un buisson
      c.vole.vy += 1800 * dt; c.x += c.vole.vx * dt; c.y += c.vole.vy * dt; c.vole.vx *= Math.max(0, 1 - dt * 1.5);
      const s = solA(c.x); if (c.y >= s && c.vole.vy > 0) { c.y = s; c.vole = null; son.jouer('caillou'); }
    }
  }

  // ------------------------------------------------------------ dessin
  const vis = (x0, x1) => x1 >= cam.x - 80 && x0 <= cam.x + W + 80;
  function poserMonde(nom, x, base, hh, o) { return F.poser({ nom, x: cam.sx(x), hh, miroir: o && o.miroir, hmax: o && o.hmax }, cam.sy(base), o); }
  function dessinerArriere() {
    // grand arbre déraciné, couché, et ronces : la fin du niveau à gauche
    const Bx = C.barriere.x;
    if (vis(Bx - 1000, Bx + 900)) {
      poserMonde('arbuste 03', Bx - 420, SOL - 30, 540); poserMonde('arbuste 05', Bx - 820, SOL - 30, 450);
      poserMonde('tronc couche 12', Bx - 60, SOL + 30, 500, { hmax: 500 });
      poserMonde('buisson 04', Bx + 420, SOL - 20, 260); poserMonde('buisson 05', Bx - 200, SOL - 10, 120);
    }
    // amas de pierres
    if (vis(C.amas.x - 320, C.amas.x + 320)) { const w = 560, hh = w * IMGP.amas.height / IMGP.amas.width; F.ombre(cam.sx(C.amas.x), cam.sy(SOL - 30), w * 1.1, 0.9); ctx.drawImage(IMGP.amas, cam.sx(C.amas.x) - w / 2, cam.sy(SOL - 22) - hh, w, hh); }
    // grand chêne
    dessinerChene();
    // buissons à fouiller
    for (const b of buissons) {
      if (!vis(b.x - 300, b.x + 300)) continue;
      const k = b.secoue > 0 ? Math.sin(temps * 46) * 0.05 * Math.min(1, b.secoue * 2) : Math.sin(temps * 1.2 + b.ph) * 0.006;
      ctx.save(); ctx.translate(cam.sx(b.x), cam.sy(solA(b.x) - 26)); ctx.rotate(k); ctx.translate(-cam.sx(b.x), -cam.sy(solA(b.x) - 26));
      poserMonde(b.nom, b.x, solA(b.x) - 26, b.hauteur);
      ctx.restore();
    }
    // cailloux à moitié cachés (derrière la lèvre de sol et les décors)
    for (const c of cailloux) if (c.derriere && !c.pris) dessinerCaillou(c);
    // panneau en bois
    if (vis(C.panneau.x - 300, C.panneau.x + 300)) poserMonde('panneau', C.panneau.x, solA(C.panneau.x) - 12, 360, { hmax: 360 });
  }
  // grand chêne : tronc enfoncé dans le sol (la lèvre de mousse passe devant son pied), racines qui plongent,
  // bas du tronc assombri ; devant : fougères, petit buisson, champignons (voir dessinerCheneDevant)
  const CHENE = { hauteur: 1560, enfonce: 58 };
  function dessinerChene() {
    const x = C.chene.x; if (!vis(x - 1000, x + 1000)) return;
    const im = IMGP.chene, hh = CHENE.hauteur, w = im.width, base = solA(x) + CHENE.enfonce, sx = cam.sx(x), sb = cam.sy(base);
    F.ombre(sx, cam.sy(solA(x)) + 6, w * 1.9, 1); F.ombre(sx, cam.sy(solA(x)) + 2, w * 1.2, 0.9);
    // racines qui partent du pied et plongent dans le sol (derrière la lèvre)
    racine('racine 02', x - w * 0.47, solA(x) + 10, 120, -0.1, true);
    racine('racine 01', x + w * 0.5, solA(x) + 16, 110, 0.18, false);
    ctx.drawImage(im, sx - w / 2, sb - hh, w, hh);
    // le creux : sombre, avec un reflet tant que l'artefact y est
    const cx = cam.sx(x + C.chene.creux.dx), cy = cam.sy(solA(x) - C.chene.creux.haut);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 1.5);
    let g = ctx.createRadialGradient(0, 0, 4, 0, 0, 58); g.addColorStop(0, 'rgba(8,6,4,0.95)'); g.addColorStop(0.7, 'rgba(14,10,6,0.85)'); g.addColorStop(1, 'rgba(30,22,14,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.fill();
    ctx.restore();
    if (!etat.secondaire) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const p = 0.5 + 0.5 * Math.sin(temps * 2.6);
      g = ctx.createRadialGradient(cx, cy + 10, 0, cx, cy + 10, 60); g.addColorStop(0, `rgba(255,220,140,${0.35 + 0.3 * p})`); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 60, cy - 50, 120, 120);
      etincelle(cx + 8 * Math.sin(temps * 1.3), cy + 12, 14 * p + 6); ctx.restore();
    }
  }
  function racine(nom, x, y, hh, rot, miroir) {   // racine qui part du pied d'un arbre
    const im = F.IMG[nom]; if (!im) return; const w = hh * im.width / im.height;
    ctx.save(); ctx.translate(cam.sx(x), cam.sy(y)); ctx.rotate(rot); if (miroir) ctx.scale(-1, 1);
    ctx.drawImage(im, -w * 0.12, -hh * 0.92, w * 0.55, hh); ctx.restore();
  }
  function dessinerCheneDevant() {   // après la lèvre de sol : ce qui pousse devant le pied du chêne, et le bâton
    const x = C.chene.x; if (!vis(x - 1000, x + 1000)) return;
    const w = IMGP.chene.width, y = solA(x);
    poserMonde('buisson 06', x - w * 0.36, y + 18, 92, { ombre: 0.4, enfonce: 10 });
    poserMonde('fougere touffe 01', x - w * 0.56, y + 16, 170, { ombre: 0.5, enfonce: 8, miroir: true });
    poserMonde('champignon grand 02', x - w * 0.18, y + 14, 70, { ombre: 0.3, enfonce: 6 });
    poserMonde('buisson 05', x + w * 0.28, y + 18, 70, { ombre: 0.4, enfonce: 8 });
    dessinerBatonSol();
  }
  // le bâton, appuyé contre une pierre moussue, dans un rayon de lumière : on le voit de loin
  function dessinerBatonSol() {
    if (etat.baton) return;
    const bx = C.baton.x, y = solA(bx), X = cam.sx(bx), Y = cam.sy(y), p = 0.5 + 0.5 * Math.sin(temps * 2.2);
    if (X < -400 || X > W + 400) return;
    // rayon de lumière qui tombe sur lui, et flaque de lumière au sol
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    let g = ctx.createLinearGradient(0, Y - 900, 0, Y); g.addColorStop(0, 'rgba(255,230,160,0)'); g.addColorStop(1, `rgba(255,230,160,${0.16 + 0.05 * p})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - 40 + 160, Y - 900); ctx.lineTo(X + 70 + 160, Y - 900); ctx.lineTo(X + 130, Y); ctx.lineTo(X - 130, Y); ctx.fill();
    ctx.save(); ctx.translate(X, Y - 4); ctx.scale(1, 0.22); g = ctx.createRadialGradient(0, 0, 0, 0, 0, 220); g.addColorStop(0, `rgba(255,226,150,${0.38 + 0.12 * p})`); g.addColorStop(1, 'rgba(255,226,150,0)'); ctx.fillStyle = g; ctx.fillRect(-220, -220, 440, 440); ctx.restore();
    ctx.restore();
    poserMonde('rocher 05', bx + 70, y + 10, 64, { ombre: 0.6, enfonce: 10 });
    // le bâton, presque debout, avec un liseré doré qui palpite
    const b = F.IMG.baton, bh = 270, bw = bh * b.width / b.height;
    ctx.save(); ctx.translate(X - 10, Y + 6); ctx.rotate(0.42);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = 'rgba(255,214,120,1)'; ctx.shadowBlur = 18 + 10 * p; ctx.globalAlpha = 0.55 + 0.35 * p; ctx.drawImage(b, -bw / 2, -bh, bw, bh); ctx.restore();
    ctx.drawImage(b, -bw / 2, -bh, bw, bh);
    ctx.restore();
    // étincelles qui montent le long du bâton
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const u = (temps * 0.35 + i / 3) % 1, a = Math.sin(u * Math.PI); const ex = X - 10 + Math.sin(0.42) * bh * u, ey = Y + 6 - Math.cos(0.42) * bh * u; ctx.globalAlpha = a; etincelle(ex + 6 * Math.sin(temps * 3 + i), ey, 5 + 7 * a); }
    ctx.restore();
  }
  function dessinerCouronne() {   // feuillage du grand chêne, en haut, devant le ciel
    const x = C.chene.x; if (!vis(x - 1100, x + 1100)) return;
    ctx.drawImage(IMGP.couronne, cam.sx(x) - 950 + 40, -330, 1900, 760);
  }
  function etincelle(x, y, r) {
    ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
  }
  function dessinerCaillou(c) {
    if (!vis(c.x - 60, c.x + 60)) return;
    const im = IMGP.cailloux[c.v][c.bon ? 'bon' : 'mauvais'], w = 54, hh = w * im.height / im.width, x = cam.sx(c.x), y = cam.sy(c.y);
    F.ombre(x, y, 70, 0.7);
    ctx.drawImage(im, x - w / 2, y - hh + 6, w, hh);
    if (c.bon && etat.quete !== 'avant') {   // reflets violets qui pulsent
      const p = 0.5 + 0.5 * Math.sin(temps * 2.2 + c.ph);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y - 16, 0, x, y - 16, 46); g.addColorStop(0, `rgba(190,120,255,${0.18 + 0.2 * p})`); g.addColorStop(1, 'rgba(190,120,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 46, y - 62, 92, 92);
      if (p > 0.85) { ctx.strokeStyle = `rgba(240,220,255,${(p - 0.85) * 6})`; ctx.lineWidth = 2; const r = 9; ctx.beginPath(); ctx.moveTo(x + 10 - r, y - 30); ctx.lineTo(x + 10 + r, y - 30); ctx.moveTo(x + 10, y - 30 - r); ctx.lineTo(x + 10, y - 30 + r); ctx.stroke(); }
      ctx.restore();
    }
  }
  function dessinerChemin() {
    // racines qui sortent du sol, sur le chemin
    for (const r of C.racines) if (vis(r.x - 400, r.x + 400)) poserMonde(r.nom, r.x, solA(r.x) + 20, r.hauteur, { ombre: 0.5, enfonce: 14 });
    // butte du pont : le rondin posé d'une butte à l'autre
    const P = C.pont, y = SOL - P.hauteur;
    if (vis(P.x0 - 200, P.x1 + 200)) {
      const im = F.IMG[P.rondin], x0 = cam.sx(P.x0 - 70), x1 = cam.sx(P.x1 + 70), hh = 120;
      F.ombre((x0 + x1) / 2, cam.sy(SOL), (x1 - x0) * 0.8, 0.5);
      ctx.drawImage(im, 0, 0, im.width, im.height, x0, cam.sy(y) - hh + 34, x1 - x0, hh);
    }
    dessinerCheneDevant();
    // petits décors devant les cailloux à moitié cachés
    for (const c of C.caches || []) if (vis(c.x - 300, c.x + 300)) poserMonde(c.nom, c.x, solA(c.x) + 14, c.hauteur, { ombre: 0.5, enfonce: 8 });
    // souche à franchir
    const S = C.souche, p = plates[0];
    if (vis(S.x - 300, S.x + 300)) poserMonde(S.nom, S.x, solA(S.x) + 6, S.hauteur, { hmax: S.hauteur, enfonce: 2 });
    // cailloux posés sur le chemin
    for (const c of cailloux) if (!c.derriere && !c.pris) dessinerCaillou(c);
  }
  // personnages fondus dans la lumière de la forêt
  function dessinerAnimal(e, o) {
    if (e.alpha <= 0 || e.etat === 'parti' || !vis(e.x - 400, e.x + 400)) return;
    const sx = cam.sx(e.x), sy = cam.sy(e.y);
    F.ombre(sx, sy, e.ech * e.m.m.hauteur * 1.4, 0.8 * e.alpha);
    F.acteur((g, base) => e.m.dessiner(g, sx, sy, e.ech, { base, opacite: e.alpha }), sx, sy, { soleil: F.lumiere(sx, sy - 100), blanc: e.flash > 0 ? 'rgba(255,246,232,0.7)' : null });
  }
  function dessinerGolem() {
    const g = golem; if (g.etat === 'parti' || !vis(g.x - 600, g.x + 600)) return;
    const sx = cam.sx(g.x), sy = cam.sy(g.y), e = g.e;
    F.ombre(sx, sy, 420, 0.9 * g.alpha);
    const o = F.acteur((c, base) => g.m.dessiner(c, sx, sy, g.ech, { base, opacite: g.alpha }), sx, sy, { haut: 800, teinte: `rgba(18,10,28,${(0.1 + 0.22 * (1 - e)).toFixed(3)})`, soleil: F.lumiere(sx, sy - 300) * 0.6 });
    // son énergie : lueur violette des yeux, du cœur et de la sphère du dos
    const pt = (n, l) => { const p = g.m.pointEcran(n, l); return p ? [p[0] + o.ox, p[1] + o.oy] : null; };
    const yeux = pt('tete'), coeur = pt('torse');
    const pulse = 0.75 + 0.25 * Math.sin(temps * (1.5 + e * 2)), a = (0.12 + 0.5 * e) * pulse * g.alpha;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lueur = (p, r, k) => { if (!p) return; const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); gr.addColorStop(0, `rgba(190,110,255,${(a * k).toFixed(3)})`); gr.addColorStop(1, 'rgba(190,110,255,0)'); ctx.fillStyle = gr; ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); };
    if (yeux) lueur([yeux[0] - 40 * (g.m.regard < 0 ? 1 : -1), yeux[1] - 70], 90, 1.2);
    if (coeur) { lueur([coeur[0], coeur[1] - 230], 260, 0.8); lueur([coeur[0] + 120 * (g.m.regard < 0 ? 1 : -1), coeur[1] - 430], 140, 1.4); }
    ctx.restore();
    g.tete = yeux; g.cadre = cadre(g.m, o); g.cadreTete = cadre(g.m, o, ['tete']);
  }
  /** cadre à l'écran d'une marionnette (ou de quelques-unes de ses parties), d'après son dernier dessin */
  function cadre(m, o, ids) {
    const info = m._info; if (!info) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const id of ids || Object.keys(info.parts)) {
      const p = info.parts[id]; if (!p || p.type === 'main') continue;
      for (const [u, v] of [[p.x, p.y], [p.x + p.w, p.y], [p.x, p.y + p.h], [p.x + p.w, p.y + p.h]]) {
        const q = m.pointEcran(id, [u - p.pivot[0], v - p.pivot[1]]); if (!q) continue;
        x0 = Math.min(x0, q[0] + o.ox); x1 = Math.max(x1, q[0] + o.ox); y0 = Math.min(y0, q[1] + o.oy); y1 = Math.max(y1, q[1] + o.oy);
      }
    }
    return x0 < x1 ? { x0, y0, x1, y1 } : null;
  }
  function dessinerHeroine() {
    const sx = cam.sx(h.x), sy = cam.sy(h.y), sup = appui(h.x, LH * 0.6, h.y), k = cl(1 - (sup - h.y) / 400, 0.35, 1);
    F.ombre(sx, cam.sy(sup), (h.clip === 'allongee' ? 320 : 150) * k, 0.9 * k);
    const o = F.acteur((g, base) => {
      const vu = etat.baton && h.etat !== 'onde' && temps - h.dernierCoup < 0.5;   // 20 déc. : le bâton n'apparaît que pendant le coup, tenu dans la paume
      h.m.main('D', vu ? 'poing cote' : null);
      h.m.dessiner(g, sx, sy, h.ech, { base, avant: vu ? { 'main D': (gg, paume) => dessinerBaton(gg, paume) } : null });
    }, sx, sy, { soleil: F.lumiere(sx, sy - 160) });
    const t = h.m.pointEcran('tete'); h.tete = t ? [t[0] + o.ox, t[1] + o.oy] : [sx, sy - 300];
    const mn = h.m.pointEcran('main D'); h.mainEcran = mn ? [mn[0] + o.ox, mn[1] + o.oy] : null;
    h.cadreTete = cadre(h.m, o, ['tete']);
  }
  function dessinerBaton(g, paume) {   // le bâton tenu dans la main proche, dans l'axe de l'avant-bras
    const m = h.m, p1 = m.pointEcran('avant bras D'), p2 = m.pointEcran('main D'); if (!p1 || !p2) return;
    const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) - 0.6 * h.regard, b = F.IMG.baton, L = 215, w = L * b.width / b.height;
    const vu = Math.min(1, (temps - h.dernierCoup) / 0.06, (h.dernierCoup + 0.5 - temps) / 0.12);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= Math.max(0, vu); g.translate(paume[0], paume[1]); g.rotate(ang - Math.PI / 2);
    g.drawImage(b, -w / 2, -L * 0.3, w, L);
  }
  function dessinerVolants() {
    for (const v of volants) {
      if (v.artefact) {   // l'artefact vole jusqu'à Roromanus
        const u = doux(v.t / 1.0), x = lerp(v.x, v.x1, u), y = lerp(v.y, v.y1, u) - Math.sin(u * Math.PI) * 140;
        if (v.artefact === 'boite') dessinerBoiteVolante(cam.sx(x), cam.sy(y), v.t, 1 - Math.max(0, (v.t - 0.95) / 0.15));
        else dessinerArtefact(cam.sx(x), cam.sy(y), v.artefact === 'principal' ? 1 : 0.7, 1 - Math.max(0, (v.t - 0.85) / 0.15));
      } else if (v.lance) {   // cailloux qu'elle tend au golem
        const u = cl(v.t / 0.45, 0, 1), x = lerp(v.x, v.x1, u), y = lerp(v.y, v.y1, u) - Math.sin(u * Math.PI) * 120;
        const im = IMGP.cailloux[v.v][v.bon ? 'bon' : 'mauvais']; ctx.drawImage(im, cam.sx(x) - 20, cam.sy(y) - 16, 40, 32);
      } else {   // caillou ramassé qui file vers le compteur
        const u = doux(v.t / 0.5), x = lerp(cam.sx(v.x), 150, u), y = lerp(cam.sy(v.y), 150, u) - Math.sin(u * Math.PI) * 120;
        const im = IMGP.cailloux[v.v][v.bon ? 'bon' : 'mauvais']; ctx.globalAlpha = 1 - u * 0.5; ctx.drawImage(im, x - 22, y - 18, 44, 36); ctx.globalAlpha = 1;
      }
    }
  }
  function dessinerBoiteVolante(x, y, t, a) {   // la boîte du Soleil passe des mains du golem à celles de Roromanus, dans un halo d'or
    const I = F.IMG['boite soleil']; if (!I) return dessinerArtefact(x, y, 1, a); const w = 190, hh = w * I.height / I.width;
    ctx.save(); ctx.globalAlpha = cl(a, 0, 1); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, 170); g.addColorStop(0, 'rgba(255,214,120,0.75)'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - 170, y - 170, 340, 340);
    ctx.globalCompositeOperation = 'source-over'; ctx.translate(x, y); ctx.rotate(Math.sin(t * 5) * 0.08); ctx.drawImage(I, -w / 2, -hh / 2, w, hh); ctx.restore();
  }
  function dessinerBoiteEnMain() {   // la boîte vue de côté, dans ses mains : le couvercle s'ouvre, l'onde part devant
    if (h.etat !== 'onde' || h.t < 0.05 || h.t > 0.92 || !h.mainEcran) return;
    const t = h.t, d = h.regard, ouv = cl((t - 0.2) / 0.1, 0, 1) * (1 - cl((t - 0.72) / 0.1, 0, 1)) * (1 + 0.12 * Math.sin(t * 40) * Math.exp(-Math.max(0, t - 0.28) * 7)), a = cl((t - 0.05) / 0.06, 0, 1) * cl((0.92 - t) / 0.08, 0, 1);
    ctx.save(); ctx.globalAlpha = a; boite.dessinerBoite(ctx, F.IMG, h.mainEcran[0] + d * 30, h.mainEcran[1] + 34, 96, ouv, d); ctx.restore();
  }
  function dessinerArtefact(x, y, k, a) {   // double de l'artefact : disque doré qui rayonne (le vrai cadeau reste secret)
    ctx.save(); ctx.globalAlpha = cl(a, 0, 1); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, 140 * k); g.addColorStop(0, 'rgba(255,220,140,0.7)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 140 * k, y - 140 * k, 280 * k, 280 * k);
    ctx.globalCompositeOperation = 'source-over'; ctx.translate(x, y); ctx.rotate(temps * 0.6);
    ctx.fillStyle = '#ffe9a8'; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -46 * k); ctx.lineTo(9 * k, -24 * k); ctx.lineTo(-9 * k, -24 * k); ctx.fill(); }
    ctx.fillStyle = '#f2c95c'; ctx.beginPath(); ctx.arc(0, 0, 26 * k, 0, 7); ctx.fill(); ctx.fillStyle = '#fff4cf'; ctx.beginPath(); ctx.arc(-6 * k, -6 * k, 10 * k, 0, 7); ctx.fill();
    ctx.restore();
  }
  let derniereBulle = null;
  function dessinerBulles() {
    const L = dialogue && dialogue.ligne; if (!L) { derniereBulle = null; return; }
    const a = Math.min(1, L.t / 0.15), inv = L.fin ? temps : 0; UI.passer(ctx, W - 250, H - 52, 0.9 * a, '#ead8b6');
    if (L.qui === 'R') {   // au-dessus de sa tête, la queue sur le haut de son crâne
      const c = h.cadreTete, allongee = h.clip === 'allongee';
      const p = c ? [c.x0 + (c.x1 - c.x0) * 0.62, c.y0 - 8] : (h.tete || [cam.sx(h.x), cam.sy(h.y) - 300]);
      derniereBulle = UI.bulle(ctx, L.texte, p[0] + (allongee ? 20 : 0), p[1], 'papier', a, { n: L.n, haut: 16, invite: inv, taille: 34, largeur: 380 });
      derniereBulle.qui = 'R';
    } else {   // centrée au-dessus du golem, la queue sur le haut de sa tête (jamais sur son visage) ;
      // debout, sa tête est trop haut : la bulle se met à côté de son visage, du côté où il regarde
      const c = golem.cadre, t = golem.cadreTete, g = golem.m.regard < 0 ? -1 : 1;
      const xq = t ? t.x0 + (t.x1 - t.x0) * (g < 0 ? 0.4 : 0.6) : cam.sx(golem.x), yq = t ? t.y0 - 10 : cam.sy(golem.y) - 560;
      let cote = g; if (t && g > 0 && t.x1 + 700 > W) cote = -1; if (t && g < 0 && t.x0 - 700 < 0) cote = 1;   // du côté où il regarde, s'il y a la place
      const repli = t ? { x: cote < 0 ? t.x0 - 6 : t.x1 + 6, y: t.y0 + (t.y1 - t.y0) * 0.42, cote } : null;
      derniereBulle = UI.bulle(ctx, L.texte, xq, yq, 'carton', a, { n: L.n, haut: 14, invite: inv, taille: 34, largeur: 430, centre: c ? (c.x0 + c.x1) / 2 : xq, repli });
      derniereBulle.qui = 'G'; derniereBulle.tete = t;
    }
  }
  let icB = null;
  function iconeBaton() {   // le bâton, posé en travers de l'onglet
    if (icB) return icB; const b = F.IMG.baton, L = 236, w = L * b.width / b.height; icB = document.createElement('canvas'); icB.width = 224; icB.height = 112; const g = icB.getContext('2d');
    g.translate(112, 56); g.rotate(1.18); g.drawImage(b, -w / 2, -L / 2, w, L); return icB;
  }
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const libreUI = !fondu.apres && !fin && !gel && !dialogue && h.etat === 'libre';
    if (!fin) UI.vies(ctx, Math.max(0, h.vie), R.vie, 'etoile', temps, coupVie);
    // compteur de cailloux (après avoir accepté la quête)
    if (etat.quete !== 'avant' && !fin) {
      const n = compte(), k = 1 + 0.18 * Math.max(0, etat.cptT) / 0.5, plein = n >= C.quete.requis, x = 30, y = 102;
      ctx.drawImage(UI.IMG.onglet, x, y, 300 * k, 74 * k);
      ctx.drawImage(IMGP.cailloux[0].bon, x + 26, y + 14 * k, 54 * k, 44 * k);
      UI.texte(ctx, `${n} / ${C.quete.requis}`, x + 190 * k, y + 52 * k, { taille: 44 * k, couleur: plein ? '#5a2a8a' : undefined });
      if (plein) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.15 * Math.sin(temps * 4); ctx.fillStyle = '#b070ff'; ctx.fillRect(x + 10, y + 8, 280, 58); ctx.restore(); }
    }
    // équipement (en bas à gauche) : le bâton, dès qu'elle l'a ramassé
    if (etat.baton && !fin && !gel && !dialogue && h.etat !== 'cine' && !(menu && menu.ouvert)) {
      const L = [{ icone: iconeBaton(), touche: 'A', l: 112, tenu: h.etat === 'frappe' }];
      if (etat.boite) L.push({ icone: F.IMG['boite soleil'], touche: 'F', l: 100, recharge: Math.max(0, h.ondeCd || 0) / R.onde.recharge, tenu: h.etat === 'onde' });
      UI.equipement(ctx, L);
    }
    // icône E au-dessus de ce qu'on peut faire
    let cible = null, cle = null;
    if (libreUI) {
      const b = procheBuisson();
      if (etat.quete === 'en cours' && procheGolem()) { cible = [golem.x - 60, golem.y - 560]; cle = 'golem'; }
      else if (procheBaton()) { cible = [C.baton.x + 40, solA(C.baton.x) - 340]; cle = 'baton'; }
      else if (procheCreux()) { cible = [C.chene.x + C.chene.creux.dx, solA(C.chene.x) - C.chene.creux.haut - 150]; cle = 'creux'; }
      else if (b) { cible = [b.x, solA(b.x) - b.hauteur - 90]; cle = b.id; }
    }
    if (cle !== invite.cle) invite = { cle, t0: temps };
    if (cible) UI.iconeAgir(ctx, cam.sx(cible[0]), cam.sy(cible[1]), temps, Math.min(1, (temps - invite.t0) / 0.35));
    dessinerBulles();
    msg.dessiner(ctx); bandeau.dessiner(ctx);
    if (aide > 0 && !fin && !menu.ouvert && !dialogue) {
      const P = UI.IMG['fond parchemin'], w = 820, hh = 120 + TOUCHES.length * 64, x = W - w - 30, y = 24;
      ctx.globalAlpha = Math.min(1, aide * 2); ctx.drawImage(P, x, y, w, hh);
      TOUCHES.forEach((l, i) => {
        const yy = y + 92 + i * 64; UI.touches(ctx, l.touches, x + 58, yy, 60);
        UI.texte(ctx, l.action, x + 310, yy + 13, { taille: 34, align: 'left' });
      });
      ctx.globalAlpha = 1;
    }
    if (choix) choix.Q.dessiner(ctx);
    pense.dessiner(ctx);
    if (intro && !(entree > 0)) intro.dessiner(ctx);
    if (fondu.a > 0) { ctx.fillStyle = fondu.blanc ? `rgba(255,252,240,${fondu.a})` : `rgba(0,0,0,${fondu.a})`; ctx.fillRect(0, 0, W, H); }
    if (fin) {
      const m = Math.floor(temps / 60), s = Math.floor(temps % 60);
      UI.carte(ctx, [
        { t: 'Fin du niveau ' + C.titre.numero, taille: 92 },
        { t: C.titre.nom, taille: 56, couleur: '#6b4a2c', pas: 1.9 },
        { t: `Temps : ${m} min ${String(s).padStart(2, '0')} s`, taille: 44 },
        { t: `Cailloux ramassés : ${etat.ramasses}   ·   Artefacts : ${etat.artefacts} sur 2`, taille: 40, pas: 2 },
        { t: FIN.ligne, taille: 38, couleur: '#6b4a2c' },
      ], Math.min(1, fin.t / 0.8), { largeur: 1150, centre: true });
    }
    menu.dessiner(ctx);
    ctx.restore();
  }
  function dessiner() {
    F.temps = temps;
    F.fond(); F.sol(); F.decorArriere();
    dessinerArriere();
    F.levre(); F.taches();
    dessinerChemin();
    dessinerGolem();
    for (const s of sangliers) dessinerAnimal(s);
    dessinerAnimal(loup);
    dessinerHeroine();
    dessinerBoiteEnMain();
    part.dessiner(ctx, cam);
    ctx.save(); boite.dessiner(ctx, cam); ctx.restore();
    dessinerVolants();
    F.decorAvant(); F.rayonsDevant(); F.poussieres();
    dessinerCouronne();
    F.avantPlan(); F.voile();
    interface_();
  }

  // ------------------------------------------------------------ lancement
  const B = J2D.boucle(maj, dessiner);
  B.pause = (dt) => { msg.maj(0); menu.maj(dt, E); son.pausePistes(B.enPause); son.majPistes(0); };
  charger().then(() => {
    F.cuire(); construire();
    pense = UI.pensees({ modele: MOD.Roromanus, son });
    if (SO.ambiance) { pistes = { ambiance: son.piste(SO.ambiance.fichier, { boucle: true }), exploration: son.piste(SO.exploration.fichier, { boucle: true }), golem: son.piste(SO.golem.fichier, { boucle: true }) }; }
    bandeau = UI.bandeau({ son });
    menu = UI.menuPause({ son, astre: 'soleil', touches: TOUCHES, reglages: REG, appliquer: appliquerReglages, recommencer: () => location.reload(), ferme: () => { B.enPause = false; } });
    appliquerReglages();
    return J2D.prechauffer(ctx, [...Object.values(F.IMG), ...Object.values(UI.IMG), ...Object.values(MOD).flatMap(m => Object.values(m.imgs))].filter(im => im instanceof HTMLImageElement));
  }).then(async () => {
    if (ATTENDRE) {   // tout est prêt derrière la vidéo ; elle rouvre les yeux au sol, là où le film la laisse, face au golem
      dessiner(); window.jeuChaud = true; prevenir(); await quand('go');
      demarrerSons(); if (son.ac && son.ac.state === 'suspended') son.ac.resume(); entree = 2.0;
    }
    document.getElementById('charge').remove();
    fondu = { a: 1, cible: 0, vitesse: ATTENDRE ? 0.6 : 1.2, apres: null };
    intro = UI.rouleau('Niveau ' + C.titre.numero, C.titre.nom, { son });
    B.lancer(); window.jeuPret = true;
  }).catch(err => { document.getElementById('charge').textContent = 'Erreur de chargement : ' + err.message; console.error(err); });

  // ------------------------------------------------------------ accès pour les tests automatiques
  window.jeu = {
    get entree() { return entree; }, get sons() { return [son.ac && son.ac.state, pistes.ambiance && pistes.ambiance.active, pistes.exploration && pistes.exploration.active, +fondu.a.toFixed(2)]; },
    get etat() {
      return { x: Math.round(h.x), y: Math.round(h.y), vie: h.vie, etatH: h.etat, clip: h.clip, auSol: h.auSol, quete: etat.quete, sac: etat.sac.length, bons: etat.sac.filter(b => b).length, donnes: etat.donnes,
        baton: etat.baton, boite: etat.boite, ondes: boite.ondes.length, principal: etat.principal, secondaire: etat.secondaire, sangliers: etat.sangliers, loup: loup.etat, loupVie: loup.vie, golem: golem.etat, golemE: +golem.e.toFixed(2),
        dialogue: !!dialogue, ligne: dialogue && dialogue.ligne && dialogue.ligne.texte, choix: choix && choix.liste.map(c => c[0]), pensee: pense && pense.actuelle && pense.actuelle.texte,
        gel, intro: !!(intro && !intro.fini), fin: !!fin, menu: !!(menu && menu.ouvert), cam: Math.round(cam.x), restants: cailloux.filter(c => !c.pris).length };
    },
    placer(x) { h.x = x; h.y = solA(x); h.vy = 0; h.auto = null; cam.placer(cl(x - W / 2, MO.x0, MO.x1 - W), 0); },
    pas(n) { for (let i = 0; i < (n || 1); i++) B.pas(); },
    dessiner, presse: E.presse, relache: E.relache,
    invincible(v) { h.dieu = !!v; },
    figer(v) { B.arret = !!v; if (!v) B.lancer(); },
    choisir(k) { if (choix) { const suite = choix.liste[k][1]; choix = null; dialogue.liste = C.dialogues[suite].slice(); dialogue.i = 0; suivante(); } },
    passerLigne() { if (dialogue && dialogue.ligne) { dialogue.ligne.n = dialogue.ligne.texte.length; dialogue.ligne.fin = true; son.jouer('page'); suivante(); } },
    passerPensee() { if (pense) pense.passer(); },
    donnerCailloux(nb, mauvais) { for (let i = 0; i < nb; i++) etat.sac.push(true); for (let i = 0; i < (mauvais || 0); i++) etat.sac.push(false); },
    cadres() { return { golem: golem.cadre, golemTete: golem.cadreTete, golemYeux: golem.tete, heroineTete: h.cadreTete, bulle: derniereBulle }; },
    tout() { return { cailloux: cailloux.map(c => [c.x, c.bon, c.pris]), buissons: buissons.map(b => [b.id, b.fouille]) }; },
    profil() {
      const f = () => ctx.getImageData(0, 0, 1, 1), r = {}; f(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const parts = { foret: () => { F.fond(); F.sol(); F.decorArriere(); }, arriere: dessinerArriere, levre: () => { F.levre(); F.taches(); }, chemin: dessinerChemin, golem: dessinerGolem, animaux: () => { for (const s of sangliers) dessinerAnimal(s); dessinerAnimal(loup); }, heroine: dessinerHeroine, devant: () => { F.decorAvant(); F.rayonsDevant(); F.poussieres(); dessinerCouronne(); F.avantPlan(); F.voile(); }, interface: interface_ };
      for (const [n, fn] of Object.entries(parts)) { const t0 = performance.now(); fn(); f(); r[n] = Math.round((performance.now() - t0) * 10) / 10; }
      return r;
    },
  };
})();
