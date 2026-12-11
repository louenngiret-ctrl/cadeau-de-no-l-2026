/* =====================================================================
   BASE DE LA FORÊT DE BROCÈLYENDEUX · code
   Décor commun aux niveaux 3.2 et 3.3 : on s'y promène avec Roromanus.
   - 4 couches de fond fabriquées au chargement à partir des photos du kit,
     chacune se raccorde à elle-même : la forêt continue à l'infini ;
   - perspective atmosphérique : plus c'est loin, plus c'est clair, flou et
     fondu dans la brume ; plus c'est proche, plus c'est sombre et net ;
   - brume qui dérive entre les couches, rayons de soleil doux, poussières qui
     brillent dans les rayons, taches de lumière sur le chemin ;
   - sol en bande photo, petits décors posés dessus, avant-plan flou.
   Même boîte à outils, même interface et mêmes réglages de jeu que le niveau 1.
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, R = C.reglages, A = C.ambiance;
  const { W, H, cl, lerp } = J2D;
  const RACINE = '../../';
  const KIT = RACINE + 'assets/' + C.kit + '/';
  const ctx = J2D.ecran(document.getElementById('jeu'));
  const E = J2D.entrees, cam = J2D.camera(), part = J2D.particules(), son = J2D.sons('foret');
  E.auPremierGeste(() => son.init());
  const SOL = C.sol.ligne;
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const mod = (a, n) => ((a % n) + n) % n;
  // hasard reproductible (même graine = même forêt)
  function hasard(graine) { let s = graine >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const entre = (r, a) => a[0] + (a[1] - a[0]) * r();
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  const F = Foret.creer({ contenu: C, ctx, cam, racine: RACINE });
  let MOD = {}, h = null, temps = 0, aide = 0, menu = null;
  const REG = { volume: 1, aide: true };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* rien */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }
  const TOUCHES = [
    { touches: ['Q', 'D'], action: 'Marcher' }, { touches: ['Maj'], action: 'Courir' }, { touches: ['Espace'], action: 'Sauter' },
    { touches: ['A', 'Clic'], action: 'Frapper' }, { touches: ['Échap'], action: 'Pause et réglages' },
  ];
  async function charger() {
    await F.charger();
    MOD.heroine = await Marionnette.charger(MARIONNETTES[C.heroine]);
    await UI.charger(RACINE, J2D.VERSION);
  }

  // ------------------------------------------------------------ l'héroïne (mêmes règles que le niveau 1)
  const G = 2 * R.saut.hauteur / (R.saut.montee * R.saut.montee), V0 = G * R.saut.montee;
  function creerHeroine() {
    const m = MOD.heroine.creer({ vue: 'profil' }); m.jouer('repos', {}, 0);
    h = { m, ech: R.taille / m.m.hauteur, x: 0, y: SOL, vx: 0, vy: 0, auSol: true, regard: 1, etat: 'libre', t: 0, coyote: 0, tampon: 0, repos: 0, pas: 0, clip: 'repos', vie: R.vie };
    m.tourner('profil', 1);
  }
  function clip(nom, p, f) { if (h.clip !== nom || p) { h.m.jouer(nom, p, f); h.clip = nom; } }
  function majHeroine(dt) {
    const m = h.m; h.t += dt;
    let g = (E.tenu('droite') ? 1 : 0) - (E.tenu('gauche') ? 1 : 0);
    if (E.appuye('frapper') && (h.etat !== 'frappe' || h.t > R.poing.recharge)) {
      h.cote = h.cote === 'D' ? 'G' : 'D'; h.etat = 'frappe'; h.t = 0; m.tourner('profil', h.regard); clip('frappe', { cote: h.cote }, 0.04); son.jouer('souffle');
    }
    if (h.etat === 'frappe') { if (h.t > 0.34) h.etat = 'libre'; if (h.auSol) g = 0; }
    const vmax = E.tenu('courir') ? R.course : R.marche, acc = h.auSol ? 3400 : 1900;
    if (g) { h.vx += Math.sign(g * vmax - h.vx) * Math.min(Math.abs(g * vmax - h.vx), acc * dt); if (h.etat === 'libre' || !h.auSol) h.regard = g; }
    else { const f = h.auSol ? 3600 : 500; h.vx -= Math.sign(h.vx) * Math.min(Math.abs(h.vx), f * dt); }
    if (h.auSol) h.coyote = R.coyote; else h.coyote -= dt;
    if (E.appuye('saut')) h.tampon = R.tampon; else h.tampon -= dt;
    if (h.tampon > 0 && h.coyote > 0) { h.vy = -V0; h.auSol = false; h.coyote = 0; h.tampon = 0; h.etat = 'libre'; clip('saut', { etat: 'elan' }, 0.03); h.etatSaut = 'elan'; son.jouer('feuilles'); }
    if (E.lache('saut') && h.vy < -300) h.vy *= 0.45;
    const etaitSol = h.auSol;
    h.x += h.vx * dt;
    h.vy = Math.min(2400, h.vy + G * (h.vy > 0 ? R.saut.chute : 1) * dt); h.y += h.vy * dt;
    h.auSol = false; if (h.y >= SOL) { h.y = SOL; h.vy = 0; h.auSol = true; }
    if (!etaitSol && h.auSol) { son.jouer('atterrit'); son.jouer('feuilles'); part.emettre('poussiere', h.x, h.y - 4, 7, { vitesse: 140, angle: -Math.PI / 2, dispersion: 3, vie: 0.5, gravite: -20, couleur: '#8d8a63' }); }
    if (h.etat === 'libre') {
      if (h.vx || g) m.tourner('profil', h.regard);
      if (!h.auSol) { const e = h.vy < 0 ? 'monte' : 'descend'; if (h.etatSaut !== e || h.clip !== 'saut') { clip('saut', { etat: e }, 0.1); h.etatSaut = e; } h.repos = 0; }
      else if (!etaitSol) { clip('saut', { etat: 'atterrit' }, 0.02); h.atterrit = 0.14; }
      else if (h.atterrit > 0) h.atterrit -= dt;
      else if (Math.abs(h.vx) > 25) {
        const n = Math.abs(h.vx) > R.marche + 40 ? 'course' : 'marche'; clip(n); m.parametres({ vitesse: Math.abs(h.vx) / h.ech }); h.repos = 0;
        h.pas += Math.abs(h.vx) * dt; if (h.pas > (n === 'course' ? 170 : 120)) { h.pas = 0; son.jouer('feuilles'); }
      } else { h.repos += dt; if (h.clip !== 'repos') clip('repos', null, 0.2); if (h.repos > 3 && m.vue === 'profil') m.tourner('face'); }
    }
    m.maj(dt);
  }
  // l'héroïne est fondue dans la lumière de la forêt (teinte, soleil qui vient de la droite, plus fort dans un rayon)
  function dessinerHeroine() {
    const sx = cam.sx(h.x), sy = cam.sy(h.y), k = cl(1 - (SOL - h.y) / 400, 0.35, 1);
    F.ombre(sx, cam.sy(SOL), 150 * k, 0.9 * k);
    F.acteur((g, base) => h.m.dessiner(g, sx, sy, h.ech, { base }), sx, sy, { soleil: F.lumiere(sx, sy - 160) });
  }

  // ------------------------------------------------------------ dessin
  function dessiner() {
    F.temps = temps;
    F.fond(); F.sol(); F.decorArriere(); F.levre(); F.taches();
    part.dessiner(ctx, cam);
    dessinerHeroine();
    F.decorAvant(); F.rayonsDevant(); F.poussieres(); F.avantPlan(); F.voile();
    interface_();
  }
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    UI.vies(ctx, h.vie, R.vie, 'etoile', temps, null);
    if (aide > 0 && !menu.ouvert) {
      const P = UI.IMG['fond parchemin'], w = 700, hh = 110 + TOUCHES.length * 64, x = W - w - 30, y = 24;
      ctx.globalAlpha = Math.min(1, aide * 2); ctx.drawImage(P, x, y, w, hh);
      TOUCHES.forEach((l, i) => {
        const yy = y + 88 + i * 64; let xx = x + 92;
        for (const k of l.touches) { const lw = UI.touche(ctx, k, xx, yy, 60) || 60; xx += lw / 2 + 36 + (lw > 60 ? lw / 2 - 30 : 0); }
        UI.texte(ctx, l.action, x + 300, yy + 13, { taille: 36, align: 'left' });
      });
      ctx.globalAlpha = 1;
    }
    if (fondu > 0) { ctx.fillStyle = `rgba(0,0,0,${fondu})`; ctx.fillRect(0, 0, W, H); }
    menu.dessiner(ctx);
    ctx.restore();
  }

  // ------------------------------------------------------------ boucle
  let fondu = 1;
  function maj(dt) {
    temps += dt; if (aide > 0) aide -= dt; fondu = Math.max(0, fondu - dt * 1.2);
    if (E.appuye('pause')) { menu.ouvrir(); B.enPause = true; return; }
    if (E.appuye('aide')) aide = aide > 0 ? 0 : 999;
    if (E.appuye('son')) son.basculer();
    majHeroine(dt); part.maj(dt);
    cam.maj(dt, h.x - W / 2 + h.regard * 160, 0, { x0: -1e9, x1: 1e9, y0: 0, y1: H }, 4);
  }
  const B = J2D.boucle(maj, dessiner);
  B.pause = (dt) => menu.maj(dt, E);
  charger().then(() => {
    F.cuire(); creerHeroine();
    menu = UI.menuPause({ son, touches: TOUCHES, reglages: REG, appliquer: appliquerReglages, recommencer: () => location.reload(), ferme: () => { B.enPause = false; } });
    appliquerReglages();
    cam.placer(h.x - W / 2, 0);
    if (REG.aide) aide = 10;
    return J2D.prechauffer(ctx, [...Object.values(F.IMG), ...Object.values(UI.IMG), ...Object.values(MOD.heroine.imgs)].filter(im => im instanceof HTMLImageElement));
  }).then(() => {
    document.getElementById('charge').remove();
    B.lancer(); window.jeuPret = true;
  }).catch(err => { document.getElementById('charge').textContent = 'Erreur de chargement : ' + err.message; console.error(err); });

  // ------------------------------------------------------------ accès pour les tests automatiques
  window.jeu = {
    get etat() { return { x: Math.round(h.x), y: Math.round(h.y), auSol: h.auSol, cam: Math.round(cam.x), menu: !!(menu && menu.ouvert) }; },
    placer(x) { h.x = x; h.y = SOL; h.vy = 0; cam.placer(x - W / 2, 0); },
    pas(n) { for (let i = 0; i < (n || 1); i++) B.pas(); },
    dessiner, presse: E.presse, relache: E.relache,
    figer(v) { B.arret = !!v; if (!v) B.lancer(); },
    profil() { return F.profil(); },
  };
})();
