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
  const SOL = C.sol.ligne, BANDE = C.largeurBande, MARGE = 240;   // marge au-dessus de l'écran (pour les sauts plus tard)
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const mod = (a, n) => ((a % n) + n) % n;
  // hasard reproductible (même graine = même forêt)
  function hasard(graine) { let s = graine >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const entre = (r, a) => a[0] + (a[1] - a[0]) * r();
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  let IMG = {}, FAM = {}, MOD = {};
  let COUCHES = [], CIEL = null, VOILE = null, HALO = null, BRUME = null, RAYON = null, POUSSIERE = null, TACHE = null, AVANT = {};
  let h = null, temps = 0, aide = 0, menu = null;
  const REG = { volume: 1, aide: true };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* rien */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }
  const TOUCHES = [
    { touches: ['Q', 'D'], action: 'Marcher' }, { touches: ['Maj'], action: 'Courir' }, { touches: ['Espace'], action: 'Sauter' },
    { touches: ['A', 'Clic'], action: 'Frapper' }, { touches: ['Échap'], action: 'Pause et réglages' },
  ];

  // ------------------------------------------------------------ chargement
  async function charger() {
    let kit = null;
    try { kit = await (await fetch(KIT + 'kit.json')).json(); } catch (e) { kit = null; }   // en double-clic (file://), on prend la liste de secours
    const liste = {};
    for (const [nom, el] of Object.entries(kit ? kit.elements : KIT_SECOURS)) liste[nom] = el.fichier;
    IMG = await J2D.images(liste, KIT);
    for (const [nom, el] of Object.entries(kit ? kit.elements : KIT_SECOURS)) { if ((C.exclus || []).includes(nom)) continue; const f = nom.replace(/ \d+$/, ''); (FAM[f] = FAM[f] || []).push(nom); }   // famille = nom sans numéro
    MOD.heroine = await Marionnette.charger(MARIONNETTES[C.heroine]);
    await UI.charger(RACINE, J2D.VERSION);
  }
  // si kit.json ne se lit pas (fichier ouvert en double-cliquant), on retrouve les éléments par leur nom
  const KIT_SECOURS = {};
  (function () {
    const n = { 'arbre loin': 19, 'arbre proche': 6, buisson: 3, fougere: 5, souche: 9, 'tronc couche': 14, 'bois mort': 3, rocher: 11, 'arbre mort': 3, liane: 2, champignons: 2 };
    for (const [t, k] of Object.entries(n)) for (let i = 1; i <= k; i++) { const nom = `${t} ${String(i).padStart(2, '0')}`; KIT_SECOURS[nom] = { fichier: nom + '.webp', type: t }; }
    KIT_SECOURS['sol bande'] = { fichier: 'sol bande.webp', type: 'sol' };
  })();

  // ------------------------------------------------------------ fabrication des couches (une fois, au chargement)
  function cuireCouche(L, r) {
    const q = L.resolution, Wc = BANDE * q, Hc = (H + MARGE) * q;
    const c = toile(Wc, Hc), g = c.getContext('2d'); g.scale(q, q);
    const tmp = toile(1600, 3200), gt = tmp.getContext('2d');
    // les éléments à poser, des plus petits (plus loin) aux plus grands
    const items = [];
    for (const G of L.groupes) {
      const noms = (G.noms || FAM[G.famille] || []).filter(n => IMG[n]); if (!noms.length) continue;
      for (let i = 0; i < G.nombre; i++) {
        const nom = noms[Math.floor(r() * noms.length)], im = IMG[nom];
        const hh = entre(r, G.hauteur), ww = hh * im.width / im.height;
        const cr = G.couronne || 1;   // couronne : seulement le haut de l'image
        items.push({ im, x: (i + 0.15 + r() * 0.7) / G.nombre * BANDE, hh: hh * cr, ww, sh: im.height * cr, base: L.base + MARGE + (r() - 0.5) * G.ecart * 2, miroir: r() < 0.5, ordre: hh + r() * 200, couronne: cr < 1 });
      }
    }
    items.sort((a, b) => a.ordre - b.ordre);
    const brume = A.brume, ombre = A.ombre;
    for (const it of items) {
      // l'élément teinté seul sur une petite toile (pour que la brume ne touche que lui)
      const k = Math.min(1, 1600 / it.ww, 3200 / it.hh), tw = it.ww * k, th = it.hh * k;
      gt.setTransform(1, 0, 0, 1, 0, 0); gt.globalCompositeOperation = 'source-over'; gt.clearRect(0, 0, tw + 2, th + 2);
      if (it.miroir) { gt.setTransform(-1, 0, 0, 1, tw, 0); }
      gt.drawImage(it.im, 0, 0, it.im.width, it.sh, 0, 0, tw, th); gt.setTransform(1, 0, 0, 1, 0, 0);
      gt.globalCompositeOperation = 'source-atop';
      if (L.sombre) { gt.fillStyle = ombre; gt.globalAlpha = L.sombre; gt.fillRect(0, 0, tw, th); }
      // brume plus épaisse vers le pied (les bases se perdent dans la brume au sol)
      const gr = gt.createLinearGradient(0, 0, 0, th);
      if (it.couronne) { gr.addColorStop(0, rgba(ombre, 0.15)); gr.addColorStop(1, rgba(brume, L.brume)); }   // canopée : plus sombre en haut
      else { gr.addColorStop(0, rgba(brume, L.brume * 0.85)); gr.addColorStop(0.7, rgba(brume, L.brume)); gr.addColorStop(1, rgba(brume, Math.min(1, L.brume + 0.35))); }
      gt.globalAlpha = 1; gt.fillStyle = gr; gt.fillRect(0, 0, tw, th);
      if (it.couronne) {   // le bas de la couronne s'efface en douceur (pas de coupe droite)
        gt.globalCompositeOperation = 'destination-out'; const gf = gt.createLinearGradient(0, th * 0.55, 0, th);
        gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(1, 'rgba(0,0,0,1)'); gt.fillStyle = gf; gt.fillRect(0, th * 0.55, tw, th * 0.45 + 1);
      }
      gt.globalCompositeOperation = 'source-over';
      for (const dx of [-BANDE, 0, BANDE]) {
        const x = it.x + dx - it.ww / 2; if (x > BANDE || x + it.ww < 0) continue;
        g.drawImage(tmp, 0, 0, tw, th, x, it.base - it.hh, it.ww, it.hh);
      }
    }
    if (!L.flou) return c;
    // flou sans couture : on floute la bande entourée de ses propres bouts
    const pad = Math.ceil(L.flou * 4 * q), c2 = toile(Wc + pad * 2, Hc), g2 = c2.getContext('2d');
    g2.drawImage(c, pad, 0); g2.drawImage(c, pad - Wc, 0); g2.drawImage(c, pad + Wc, 0);
    const c3 = toile(Wc + pad * 2, Hc), g3 = c3.getContext('2d'); g3.filter = `blur(${L.flou * q}px)`; g3.drawImage(c2, 0, 0);
    const out = toile(Wc, Hc); out.getContext('2d').drawImage(c3, pad, 0, Wc, Hc, 0, 0, Wc, Hc);
    return out;
  }
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

  function cuireAmbiance() {
    // fond : ciel brumeux, plus lumineux en haut à droite (le soleil derrière la canopée)
    CIEL = toile(W / 2, H / 2); let g = CIEL.getContext('2d');
    let gr = g.createLinearGradient(0, 0, 0, H / 2); gr.addColorStop(0, A.ciel[0]); gr.addColorStop(0.6, A.ciel[1]); gr.addColorStop(1, A.ciel[2]);
    g.fillStyle = gr; g.fillRect(0, 0, W / 2, H / 2);
    gr = g.createRadialGradient(W * 0.38, 40, 10, W * 0.38, 40, 420); gr.addColorStop(0, 'rgba(255,246,214,0.95)'); gr.addColorStop(1, 'rgba(255,246,214,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W / 2, H / 2);
    // voile final : ombre de la canopée en haut, vignette
    VOILE = toile(W, H); g = VOILE.getContext('2d');
    gr = g.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, rgba(A.ombre, A.canopee)); gr.addColorStop(1, rgba(A.ombre, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, 520);
    gr = g.createLinearGradient(0, H - 160, 0, H); gr.addColorStop(0, rgba(A.ombre, 0)); gr.addColorStop(1, rgba(A.ombre, 0.35)); g.fillStyle = gr; g.fillRect(0, H - 160, W, 160);
    gr = g.createRadialGradient(W / 2, H * 0.55, H * 0.45, W / 2, H * 0.55, H * 1.05); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${A.vignette})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // halo du soleil (ajouté en lumière par-dessus tout, très doux)
    HALO = toile(W / 2, H / 2); g = HALO.getContext('2d');
    gr = g.createRadialGradient(W * 0.4, 0, 0, W * 0.4, 0, 520); gr.addColorStop(0, 'rgba(255,214,140,0.22)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, W / 2, H / 2);
    // brume : bande de nappes douces, raccordable
    const r = hasard(C.graine + 99);
    BRUME = toile(BANDE / 2, 200); g = BRUME.getContext('2d');
    for (let i = 0; i < 90; i++) {
      const x = r() * BANDE / 2, y = 60 + r() * 90, rx = 60 + r() * 160, a = 0.12 + r() * 0.2;
      for (const dx of [-BANDE / 2, 0, BANDE / 2]) {
        g.save(); g.translate(x + dx, y); g.scale(1, 0.32 + r() * 0.12);
        const gg = g.createRadialGradient(0, 0, 0, 0, 0, rx); gg.addColorStop(0, rgba(A.brume, a)); gg.addColorStop(1, rgba(A.brume, 0));
        g.fillStyle = gg; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
      }
    }
    // rayon : gradient long, bords doux, quelques filaments
    RAYON = toile(128, 512); g = RAYON.getContext('2d');
    const img = g.createImageData(128, 512), d = img.data, sun = parseInt(A.soleil.slice(1), 16), sr = sun >> 16, sg = (sun >> 8) & 255, sb = sun & 255;
    const fil = []; for (let i = 0; i < 6; i++) fil.push([r() * 128, 4 + r() * 10, 0.2 + r() * 0.4]);
    for (let y = 0; y < 512; y++) for (let x = 0; x < 128; x++) {
      const u = (x - 64) / 64, bord = Math.exp(-u * u * 2.6);
      let f = 0.75; for (const [fx, fw, fa] of fil) f += fa * Math.exp(-(((x - fx) / fw) ** 2));
      const v = y / 512, long = Math.min(1, v / 0.12) * Math.pow(1 - v, 1.3);
      const a = cl(bord * f * long, 0, 1), i = (y * 128 + x) * 4; d[i] = sr; d[i + 1] = sg; d[i + 2] = sb; d[i + 3] = a * 255;
    }
    g.putImageData(img, 0, 0);
    POUSSIERE = toile(32, 32); g = POUSSIERE.getContext('2d'); gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.3, 'rgba(255,230,170,0.5)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    TACHE = toile(256, 64); g = TACHE.getContext('2d'); g.translate(128, 32); g.scale(1, 0.25); gr = g.createRadialGradient(0, 0, 0, 0, 0, 128); gr.addColorStop(0, rgba(A.soleil, 0.9)); gr.addColorStop(1, rgba(A.soleil, 0)); g.fillStyle = gr; g.fillRect(-128, -128, 256, 256);
    // avant-plan : versions floues et sombres des fougères et des lianes
    const AP = C.avantPlan;
    for (const fam of ['fougere', 'liane']) AVANT[fam] = (FAM[fam] || []).map(n => {
      const im = IMG[n], k = Math.min(1, 700 / im.height), w = im.width * k, hh = im.height * k, p = AP.flou * 3;
      const c = toile(w + p * 2, hh + p * 2), gc = c.getContext('2d'); gc.filter = `blur(${AP.flou}px)`; gc.drawImage(im, p, p, w, hh); gc.filter = 'none';
      gc.globalCompositeOperation = 'source-atop'; gc.fillStyle = rgba(A.ombre, AP.sombre); gc.fillRect(0, 0, c.width, c.height); return c;
    });
  }

  // ------------------------------------------------------------ éléments posés par tranches (même graine = mêmes places, à l'infini)
  function tranche(tous, k, sel) { return hasard((C.graine * 2654435761 + k * 40503 + sel * 977) >>> 0); }
  function rayonsVisibles(def, sel) {
    const out = [], p = def.parallaxe, x0 = cam.x * p - 600, x1 = cam.x * p + W + 900;
    for (let k = Math.floor(x0 / def.tous); k <= Math.floor(x1 / def.tous); k++) {
      const r = tranche(def.tous, k, sel); if (r() > def.chance) continue;
      out.push({ x: k * def.tous + r() * def.tous - cam.x * p, w: entre(r, def.largeur), a: entre(r, def.force), ph: r() * 6.28 });
    }
    return out;
  }
  function dessinerRayons(def, sel, mult) {
    const ang = C.rayons.angle, L = 1700;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const ry of rayonsVisibles(def, sel)) {
      const vie = 0.75 + 0.25 * Math.sin(temps * 0.35 + ry.ph) * Math.sin(temps * 0.21 + ry.ph * 2);
      ctx.globalAlpha = ry.a * vie * mult;
      ctx.setTransform(Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang), ry.x + 300, -160);
      ctx.drawImage(RAYON, -ry.w / 2, 0, ry.w, L);
    }
    ctx.restore();
  }
  // tache de lumière là où un rayon de devant touche le chemin
  function dessinerTaches() {
    const ang = C.rayons.angle, def = C.rayons.devant;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const ry of rayonsVisibles(def, 2)) {
      const t = (SOL + 160) / Math.cos(ang), x = ry.x + 300 - Math.sin(ang) * t;
      const vie = 0.7 + 0.3 * Math.sin(temps * 0.5 + ry.ph);
      ctx.globalAlpha = 0.5 * vie; ctx.drawImage(TACHE, x - ry.w * 0.9, SOL - 10, ry.w * 1.8, 60);
    }
    ctx.restore();
  }
  function decorsSol(def, sel, p) {
    const out = [], x0 = cam.x * p - 400, x1 = cam.x * p + W + 400;
    for (let k = Math.floor(x0 / def.tous); k <= Math.floor(x1 / def.tous); k++) {
      const r = tranche(def.tous, k, sel);
      const n = def.nombre ? Math.floor(entre(r, [def.nombre[0], def.nombre[1] + 0.999])) : (r() < def.chance ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const fam = def.familles[Math.floor(r() * def.familles.length)], noms = FAM[fam]; if (!noms) continue;
        const nom = noms[Math.floor(r() * noms.length)];
        out.push({ im: IMG[nom], fam, x: k * def.tous + r() * def.tous - cam.x * p, hh: entre(r, def.hauteurs[fam]), miroir: r() < 0.5, dy: r() });
      }
    }
    return out;
  }
  function poser(it, yBase) {
    const ww = it.hh * it.im.width / it.im.height;
    ctx.save(); ctx.translate(it.x, yBase);
    if (it.miroir) ctx.scale(-1, 1);
    // ombre de contact
    ctx.fillStyle = 'rgba(10,18,8,0.28)'; ctx.beginPath(); ctx.ellipse(0, -4, ww * 0.45, 9, 0, 0, 7); ctx.fill();
    ctx.drawImage(it.im, -ww / 2, -it.hh, ww, it.hh);
    ctx.restore();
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
  // l'héroïne est dessinée sur une petite toile puis légèrement teintée par la lumière de la forêt
  const TT = toile(700, 620), TTg = TT.getContext('2d');
  function dessinerHeroine() {
    const sx = cam.sx(h.x), sy = cam.sy(h.y);
    // ombre au sol (s'écrase quand elle saute)
    const k = cl(1 - (SOL - h.y) / 400, 0.35, 1);
    ctx.fillStyle = `rgba(12,20,8,${0.38 * k})`; ctx.beginPath(); ctx.ellipse(sx, cam.sy(SOL) - 2, 62 * k, 13 * k, 0, 0, 7); ctx.fill();
    const ox = Math.round(sx - 350), oy = Math.round(sy - 560);
    TTg.setTransform(1, 0, 0, 1, 0, 0); TTg.globalCompositeOperation = 'source-over'; TTg.clearRect(0, 0, 700, 620);
    h.m.dessiner(TTg, sx, sy, h.ech, { base: [1, 0, 0, 1, -ox, -oy] });
    TTg.setTransform(1, 0, 0, 1, 0, 0); TTg.globalCompositeOperation = 'source-atop'; TTg.fillStyle = A.teinteHeroine; TTg.fillRect(0, 0, 700, 620);
    // lumière du soleil sur le haut du corps, venue de la droite
    const gr = TTg.createLinearGradient(350 + 120, 0, 350 - 80, 0); gr.addColorStop(0, rgba(A.soleil, 0.16)); gr.addColorStop(1, rgba(A.soleil, 0));
    TTg.fillStyle = gr; TTg.fillRect(0, 0, 700, 620); TTg.globalCompositeOperation = 'source-over';
    ctx.drawImage(TT, ox, oy);
  }

  // ------------------------------------------------------------ poussières dans la lumière
  const POUSS = [];
  function initPoussieres() { const r = hasard(C.graine + 7); for (let i = 0; i < C.rayons.poussieres; i++) POUSS.push({ x: r() * W * 1.5, y: r() * (SOL + 40), v: 6 + r() * 14, ph: r() * 6.28, t: 0.6 + r() * 1.4, p: 0.75 + r() * 0.4 }); }
  function dessinerPoussieres() {
    const ang = C.rayons.angle, devant = rayonsVisibles(C.rayons.devant, 2), fond = rayonsVisibles(C.rayons.fond, 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const q of POUSS) {
      const x = mod(q.x - cam.x * q.p + Math.sin(temps * 0.3 + q.ph) * 30, W * 1.5) - W * 0.25, y = q.y + Math.sin(temps * 0.5 + q.ph * 2) * 20 - (temps * q.v) % (SOL + 40);
      const yy = mod(y, SOL + 40);
      // plus brillant à l'intérieur d'un rayon
      let lum = 0.08;
      for (const ry of devant.concat(fond)) { const cx = ry.x + 300 - Math.sin(ang) * ((yy + 160) / Math.cos(ang)); const d = Math.abs(x - cx); if (d < ry.w * 0.5) lum = Math.max(lum, 0.85 * (1 - d / (ry.w * 0.5))); }
      ctx.globalAlpha = lum * (0.6 + 0.4 * Math.sin(temps * 2 + q.ph)); const s = 7 * q.t;
      ctx.drawImage(POUSSIERE, x - s / 2, yy - s / 2, s, s);
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ dessin
  function bande(c, p, q, y, dy) {   // pose une bande raccordable, seulement la partie visible
    const L = BANDE, off = mod(cam.x * p, L);
    let x = -off;
    while (x < W) {
      const vis0 = Math.max(0, -x), vis1 = Math.min(L, W - x);
      if (vis1 > vis0) ctx.drawImage(c, vis0 * q, 0, (vis1 - vis0) * q, c.height, x + vis0, y + (dy || 0), vis1 - vis0, c.height / q);
      x += L;
    }
  }
  function dessinerBrume(B) {
    const L = BANDE, off = mod(cam.x * B.parallaxe + temps * B.vitesse, L);
    ctx.globalAlpha = B.opacite;
    for (let x = -off; x < W; x += L) ctx.drawImage(BRUME, x, B.y - B.hauteur / 2, L, B.hauteur);
    ctx.globalAlpha = 1;
  }
  function dessinerSol() {
    const S = IMG['sol bande'], L = S.width, off = mod(cam.x, L), y = SOL - 150;
    for (let x = -off; x < W; x += L) ctx.drawImage(S, x, y);
  }
  function dessiner() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(CIEL, 0, 0, W, H);
    COUCHES.forEach((K, i) => {
      bande(K.toile, K.def.parallaxe, K.def.resolution, -MARGE);
      if (i === 0) dessinerBrume(C.brumes[0]);
      if (i === 2) dessinerBrume(C.brumes[1]);
      if (i === 3) { dessinerBrume(C.brumes[2]); dessinerRayons(C.rayons.fond, 1, 1); }
    });
    dessinerSol();
    const arr = decorsSol(C.decorSol.arriere, 3, 1);
    for (const it of arr) poser(it, SOL - 34 + it.dy * 14);
    dessinerTaches();
    part.dessiner(ctx, cam);
    dessinerHeroine();
    for (const it of decorsSol(C.decorSol.avant, 4, 1)) poser(it, SOL + 150 + it.dy * 30);
    dessinerRayons(C.rayons.devant, 2, 1);
    dessinerPoussieres();
    dessinerAvantPlan();
    ctx.drawImage(VOILE, 0, 0);
    ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(HALO, 0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    interface_();
  }
  function dessinerAvantPlan() {
    const AP = C.avantPlan, p = AP.parallaxe, x0 = cam.x * p - 800, x1 = cam.x * p + W + 800;
    for (let k = Math.floor(x0 / AP.tous); k <= Math.floor(x1 / AP.tous); k++) {
      const r = tranche(AP.tous, k, 5); if (r() > AP.chance) continue;
      const haut = r() < (AP.lianes === undefined ? 0.4 : AP.lianes), liste = AVANT[haut ? 'liane' : 'fougere']; if (!liste || !liste.length) continue;
      const c = liste[Math.floor(r() * liste.length)], x = k * AP.tous + r() * AP.tous - cam.x * p;
      const hh = haut ? 480 + r() * 160 : 380 + r() * 160, ww = hh * c.width / c.height, bal = Math.sin(temps * 0.9 + k) * (haut ? 0.025 : 0.015);
      ctx.save();
      if (haut) { ctx.translate(x, -140); ctx.rotate(bal); ctx.drawImage(c, -ww / 2, 0, ww, hh); }
      else { ctx.translate(x, H + 70); ctx.rotate(bal); ctx.drawImage(c, -ww / 2, -hh, ww, hh); }
      ctx.restore();
    }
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
    const r = hasard(C.graine);
    for (const def of C.couches) COUCHES.push({ def, toile: cuireCouche(def, r) });
    cuireAmbiance(); initPoussieres(); creerHeroine();
    menu = UI.menuPause({ son, touches: TOUCHES, reglages: REG, appliquer: appliquerReglages, recommencer: () => location.reload(), ferme: () => { B.enPause = false; } });
    appliquerReglages();
    cam.placer(h.x - W / 2, 0);
    if (REG.aide) aide = 10;
    return J2D.prechauffer(ctx, [...Object.values(IMG), ...Object.values(UI.IMG), ...Object.values(MOD.heroine.imgs)].filter(im => im instanceof HTMLImageElement));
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
    profil() {
      const f = () => ctx.getImageData(0, 0, 1, 1), r = {}; f(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const parts = {
        couches: () => { ctx.drawImage(CIEL, 0, 0, W, H); COUCHES.forEach(K => bande(K.toile, K.def.parallaxe, K.def.resolution, -MARGE)); },
        brumes: () => C.brumes.forEach(dessinerBrume), rayons: () => { dessinerRayons(C.rayons.fond, 1, 1); dessinerRayons(C.rayons.devant, 2, 1); dessinerTaches(); },
        sol: () => { dessinerSol(); for (const it of decorsSol(C.decorSol.arriere, 3, 1)) poser(it, SOL - 30); }, heroine: dessinerHeroine,
        poussieres: dessinerPoussieres, avant: dessinerAvantPlan, voile: () => { ctx.drawImage(VOILE, 0, 0); }, interface: interface_,
      };
      for (const [n, fn] of Object.entries(parts)) { const t0 = performance.now(); fn(); f(); r[n] = Math.round((performance.now() - t0) * 10) / 10; }
      return r;
    },
  };
})();
