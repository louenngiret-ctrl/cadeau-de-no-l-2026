/* =====================================================================
   FORÊT DE BROCÈLYENDEUX · moteur du décor (commun aux niveaux 3.2 et 3.3)
   - fond en couches fabriquées au chargement à partir des photos du kit,
     chacune raccordée à elle-même (la forêt continue à l'infini) ;
   - perspective atmosphérique : plus c'est loin, plus c'est clair, flou et
     fondu dans la brume ; plus c'est proche, plus c'est sombre et net ;
   - brume qui dérive, rayons de soleil, poussières dans la lumière, taches
     de lumière sur le chemin ;
   - sol en bande photo, avec relief possible (buttes) ;
   - petits décors posés par « îlots » variés (buisson, souche, rochers,
     bois mort…), jamais deux fois le même à la suite, ancrés dans le sol :
     pied enfoncé, ombre de contact, bas assombri, et une lèvre de sol
     redessinée devant leur pied ;
   - avant-plan flou (fougères en bas, mousse pendante en haut).
   Depuis le 19 décembre (niveau 3.3) : plusieurs forêts dans un même niveau
   (marécages, forêt du roi des cerfs), chacune avec sa bande de sol
   (C.sol.image, prise dans o.images), des trous dans le sol (F.trous), et le
   zoom de la caméra (F.vue = largeur vue, en pixels du monde).
   Utilisation : const F = Foret.creer({ contenu, ctx, cam, racine });
   await F.charger(); F.cuire(); puis, à chaque image, F.fond(), F.sol(),
   F.decorArriere(), F.levre(), … (voir l'ordre dans les niveaux).
   ===================================================================== */
(function () {
  'use strict';
  const { W, H, cl } = J2D;
  function hasard(graine) { let s = graine >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const entre = (r, a) => a[0] + (a[1] - a[0]) * r();
  const mod = (a, n) => ((a % n) + n) % n;
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  // familles dont le « pied » (là où l'objet touche le sol) se lit sur l'image : souches à racines, fougères…
  const AVEC_PIED = ['arbre mort', 'souche', 'fougere', 'fougere touffe', 'buisson', 'buisson baies', 'arbuste', 'tronc couche', 'bois mort', 'rocher', 'racine', 'champignons'];

  function creer(o) {
    const C = o.contenu, A = C.ambiance, ctx = o.ctx, cam = o.cam;
    const KIT = (o.racine || '../../') + 'assets/' + C.kit + '/';
    const SOL = C.sol.ligne, BANDE = C.largeurBande, MARGE = 240;
    const F = { IMG: {}, FAM: {}, INFO: {}, temps: 0, reliefs: [], libre: null, hasard, rgba, toile, SOL, trous: [], vue: W };
    const SOLNOM = (C.sol && C.sol.image) || 'sol bande';
    let COUCHES = [], CIEL, VOILE, HALO, BRUME, RAYON, POUSSIERE, TACHE, OMBRE, AVANT = {}, PRET = {};
    let SOLR, LEVRE, LEVRER;

    // ---------------------------------------------------------- chargement
    F.charger = async function () {
      if (o.depuis) { Object.assign(F.IMG, o.depuis.IMG, o.images || {}); for (const [nom, el] of Object.entries(o.depuis.INFO)) { F.INFO[nom] = el; if ((C.exclus || []).includes(nom)) continue; const f = nom.replace(/ \d+$/, ''); (F.FAM[f] = F.FAM[f] || []).push(nom); } return; }   // images déjà chargées par une autre forêt du niveau
      let kit = null;
      if (location.protocol === 'file:' && window.KIT_FORET) kit = window.KIT_FORET;
      else try { kit = await (await fetch(KIT + 'kit.json?v=' + J2D.VERSION)).json(); } catch (e) { kit = window.KIT_FORET || null; }   // en double-clic (file://) : kit.js, sinon liste de secours
      const els = kit ? kit.elements : SECOURS;
      const liste = {}; for (const [nom, el] of Object.entries(els)) liste[nom] = el.fichier;
      F.IMG = await J2D.images(liste, KIT);
      if (o.images) Object.assign(F.IMG, o.images);   // images d'un autre kit (bande de sol des marécages…)
      for (const [nom, el] of Object.entries(els)) {
        F.INFO[nom] = el;
        if ((C.exclus || []).includes(nom)) continue;
        const f = nom.replace(/ \d+$/, ''); (F.FAM[f] = F.FAM[f] || []).push(nom);   // famille = nom sans numéro
      }
    };
    const SECOURS = {};
    (function () {
      const n = { 'arbre loin': 19, 'arbre proche': 6, buisson: 7, 'buisson baies': 3, arbuste: 5, fougere: 5, 'fougere touffe': 1, souche: 8, 'tronc couche': 14, 'bois mort': 3, rocher: 11, 'arbre mort': 3, liane: 2, champignons: 2, champignon: 13, 'champignon grand': 2, racine: 2 };
      for (const [t, k] of Object.entries(n)) for (let i = 1; i <= k; i++) { const nom = `${t} ${String(i).padStart(2, '0')}`; SECOURS[nom] = { fichier: nom + '.webp' }; }
      for (const nom of ['sol bande', 'baton', 'panneau', 'grand chene tronc']) SECOURS[nom] = { fichier: nom + '.webp' };
    })();
    F.pied = (nom) => { const i = F.INFO[nom]; const f = nom.replace(/ \d+$/, ''); return i && i.pied && AVEC_PIED.includes(f) ? cl(i.pied, 0.72, 1) : 1; };

    // ---------------------------------------------------------- fabrication (une fois)
    // 22 déc. (2) : chaque plan a son propre SOL. Avant, les arbres, souches et ruines du fond n'avaient que de la brume sous le pied : ils flottaient.
    // Un terrain de mousse légèrement vallonné, peint dans la couche, voilé selon sa distance ; tout ce qui y pousse suit son relief.
    function terrain(L, x) {   // hauteur du sol du plan (ligne du pied) à la position x de la bande ; se raccorde à elle-même
      const a = L.vallon === undefined ? 7 + 14 * L.parallaxe : L.vallon, u = x / BANDE * 6.2832, g = (L.parallaxe * 97) % 6.28;
      return L.base + a * (0.55 * Math.sin(u * 3 + g) + 0.3 * Math.sin(u * 7 + g * 2) + 0.15 * Math.sin(u * 17 + g * 3));
    }
    function cuireTerrain(g, L, q) {
      if (L.sol === false || !L.parallaxe || L.groupes.some(G => G.couronne)) return;
      const r = hasard(C.graine + Math.round(L.parallaxe * 1000)), p = L.parallaxe, haut = L.base + MARGE - 60, HT = H + MARGE - haut, t = toile(BANDE * q, HT * q), gt = t.getContext('2d'), Y = (x) => terrain(L, x) + MARGE - haut; gt.scale(q, q);
      gt.beginPath(); gt.moveTo(0, HT); for (let x = 0; x <= BANDE; x += 24) gt.lineTo(x, Y(x) - 3 + 2.5 * Math.sin(x / BANDE * 6.2832 * 128) * (0.5 + p)); gt.lineTo(BANDE, HT); gt.closePath();
      let gr = gt.createLinearGradient(0, 50, 0, 50 + 170 * (0.6 + p)); gr.addColorStop(0, A.mousse || '#6d7a40'); gr.addColorStop(1, A.mousseOmbre || '#3e4826'); gt.fillStyle = gr; gt.fill();
      gt.globalCompositeOperation = 'source-atop';
      // le grain : la terre du chemin, en transparence, puis des plaques de mousse et des creux d'ombre aplatis par la distance
      const S = F.IMG[SOLNOM]; if (S) { gt.globalAlpha = 0.3; for (let x = 0; x < BANDE; x += BANDE / 2) gt.drawImage(S, 0, S.height * 0.42, S.width, S.height * 0.5, x, 48, BANDE / 2, 210 * (0.6 + p)); gt.globalAlpha = 1; }
      for (let i = 0; i < 420; i++) {
        const v = Math.pow(r(), 1.5), y = 56 + v * 230 * (0.6 + p), rx = (20 + r() * 90) * (0.35 + v) * (0.6 + p), ry = rx * (0.09 + 0.12 * v), x = r() * BANDE, clair = r() < 0.55, a = (clair ? 0.34 : 0.42) * (0.4 + 0.6 * r());
        for (const dx of [-BANDE, 0, BANDE]) { if (x + dx + rx < 0 || x + dx - rx > BANDE) continue; gt.save(); gt.translate(x + dx, y); gt.scale(1, ry / rx); const k = gt.createRadialGradient(0, 0, 0, 0, 0, rx); k.addColorStop(0, clair ? `rgba(150,168,84,${a})` : `rgba(24,32,18,${a})`); k.addColorStop(1, clair ? 'rgba(150,168,84,0)' : 'rgba(24,32,18,0)'); gt.fillStyle = k; gt.fillRect(-rx, -rx, rx * 2, rx * 2); gt.restore(); }
      }
      gt.globalCompositeOperation = 'source-over';
      // petites touffes le long de la crête et dans la pente, pour une lisière d'herbe et non un bord découpé
      const noms = [...(F.FAM.fougere || []), ...(F.FAM.buisson || []), ...(F.FAM['fougere touffe'] || [])].filter(n => F.IMG[n]), T = [];
      if (noms.length) for (let i = 0; i < 64; i++) { const x = (i + r()) / 64 * BANDE, pente = i % 3 === 0 ? r() * 70 * (0.4 + p) : 0; T.push({ x, y: Y(x) + pente, im: F.IMG[noms[Math.floor(r() * noms.length)]], hh: (18 + r() * 36) * (0.55 + p) * (1 + pente / 120) }); }
      T.sort((u, v) => u.y - v.y); for (const o of T) { const ww = o.hh * o.im.width / o.im.height; for (const dx of [-BANDE, 0, BANDE]) if (o.x + dx + ww > 0 && o.x + dx - ww < BANDE) gt.drawImage(o.im, o.x + dx - ww / 2, o.y - o.hh * 0.68, ww, o.hh); }
      gt.globalCompositeOperation = 'source-atop'; gt.fillStyle = rgba(A.ombre, 0.1 + (L.sombre || 0) * 0.7); gt.fillRect(0, 0, BANDE, HT);
      const b = L.brume; gr = gt.createLinearGradient(0, 30, 0, 200 + 160 * p); gr.addColorStop(0, rgba(A.brume, Math.min(0.9, b + 0.1))); gr.addColorStop(0.35, rgba(A.brume, b * 0.85)); gr.addColorStop(1, rgba(A.brume, b * 0.7)); gt.fillStyle = gr; gt.fillRect(0, 0, BANDE, HT);
      g.save(); g.drawImage(t, 0, 0, t.width, t.height, 0, haut, BANDE, HT); g.restore();
    }
    function cuireCouche(L, r) {
      const q = L.resolution, Wc = BANDE * q, Hc = (H + MARGE) * q;
      const c = toile(Wc, Hc), g = c.getContext('2d'); g.scale(q, q);
      const tmp = toile(1600, 3200), gt = tmp.getContext('2d');
      const items = [];
      for (const G of L.groupes) {
        const noms = (G.noms || F.FAM[G.famille] || []).filter(n => F.IMG[n]); if (!noms.length) continue;
        for (let i = 0; i < G.nombre; i++) {
          const nom = noms[Math.floor(r() * noms.length)], im = F.IMG[nom];
          const hh = entre(r, G.hauteur), ww = hh * im.width / im.height, cr = G.couronne || 1;
          { const x = (i + 0.15 + r() * 0.7) / G.nombre * BANDE, dec = (r() - 0.5) * G.ecart * 2; items.push({ im, x, hh: hh * cr, ww, sh: im.height * cr, base: (cr < 1 ? L.base + dec : terrain(L, x) + 5 + Math.abs(dec) * 0.35 * (0.4 + L.parallaxe)) + MARGE + (1 - F.pied(nom)) * hh * 0.7 + (G.enfonce || 0) * hh, miroir: r() < 0.5, ordre: hh + r() * 200, couronne: cr < 1 }); }
        }
      }
      items.sort((a, b) => a.ordre - b.ordre);
      for (const it of items) {
        const k = Math.min(1, 1600 / it.ww, 3200 / it.hh), tw = it.ww * k, th = it.hh * k;
        gt.setTransform(1, 0, 0, 1, 0, 0); gt.globalCompositeOperation = 'source-over'; gt.clearRect(0, 0, tw + 2, th + 2);
        if (it.miroir) gt.setTransform(-1, 0, 0, 1, tw, 0);
        gt.drawImage(it.im, 0, 0, it.im.width, it.sh, 0, 0, tw, th); gt.setTransform(1, 0, 0, 1, 0, 0);
        gt.globalCompositeOperation = 'source-atop';
        if (L.sombre) { gt.fillStyle = A.ombre; gt.globalAlpha = L.sombre; gt.fillRect(0, 0, tw, th); }
        const gr = gt.createLinearGradient(0, 0, 0, th);
        if (it.couronne) { gr.addColorStop(0, rgba(A.ombre, 0.15)); gr.addColorStop(1, rgba(A.brume, L.brume)); }
        else { gr.addColorStop(0, rgba(A.brume, L.brume * 0.85)); gr.addColorStop(0.7, rgba(A.brume, L.brume)); gr.addColorStop(1, rgba(A.brume, Math.min(1, L.brume + (L.sol === false ? 0.35 : 0.08)))); }
        gt.globalAlpha = 1; gt.fillStyle = gr; gt.fillRect(0, 0, tw, th);
        if (it.couronne) {
          gt.globalCompositeOperation = 'destination-out'; const gf = gt.createLinearGradient(0, th * 0.55, 0, th);
          gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(1, 'rgba(0,0,0,1)'); gt.fillStyle = gf; gt.fillRect(0, th * 0.55, tw, th * 0.45 + 1);
        }
        gt.globalCompositeOperation = 'source-over';
        for (const dx of [-BANDE, 0, BANDE]) {
          const x = it.x + dx - it.ww / 2; if (x > BANDE || x + it.ww < 0) continue;
          g.drawImage(tmp, 0, 0, tw, th, x, it.base - it.hh, it.ww, it.hh);
        }
      }
      cuireTerrain(g, L, q);   // le sol passe devant le pied des arbres : ils sont plantés dedans
      if (!L.flou) return c;
      const pad = Math.ceil(L.flou * 4 * q), c2 = toile(Wc + pad * 2, Hc), g2 = c2.getContext('2d');
      g2.drawImage(c, pad, 0); g2.drawImage(c, pad - Wc, 0); g2.drawImage(c, pad + Wc, 0);
      const c3 = toile(Wc + pad * 2, Hc), g3 = c3.getContext('2d'); g3.filter = `blur(${L.flou * q}px)`; g3.drawImage(c2, 0, 0);
      const out = toile(Wc, Hc); out.getContext('2d').drawImage(c3, pad, 0, Wc, Hc, 0, 0, Wc, Hc);
      return out;
    }
    function cuireAmbiance() {
      CIEL = toile(W / 2, H / 2); let g = CIEL.getContext('2d');
      let gr = g.createLinearGradient(0, 0, 0, H / 2); gr.addColorStop(0, A.ciel[0]); gr.addColorStop(0.6, A.ciel[1]); gr.addColorStop(1, A.ciel[2]);
      g.fillStyle = gr; g.fillRect(0, 0, W / 2, H / 2);
      gr = g.createRadialGradient(W * 0.38, 40, 10, W * 0.38, 40, 420); gr.addColorStop(0, 'rgba(255,246,214,0.95)'); gr.addColorStop(1, 'rgba(255,246,214,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W / 2, H / 2);
      VOILE = toile(W, H); g = VOILE.getContext('2d');
      gr = g.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, rgba(A.ombre, A.canopee)); gr.addColorStop(1, rgba(A.ombre, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, 520);
      gr = g.createLinearGradient(0, H - 160, 0, H); gr.addColorStop(0, rgba(A.ombre, 0)); gr.addColorStop(1, rgba(A.ombre, 0.35)); g.fillStyle = gr; g.fillRect(0, H - 160, W, 160);
      gr = g.createRadialGradient(W / 2, H * 0.55, H * 0.45, W / 2, H * 0.55, H * 1.05); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${A.vignette})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      HALO = toile(W / 2, H / 2); g = HALO.getContext('2d');
      gr = g.createRadialGradient(W * 0.4, 0, 0, W * 0.4, 0, 520); gr.addColorStop(0, 'rgba(255,214,140,0.22)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, W / 2, H / 2);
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
      // ombre de contact : tache sombre et douce (posée sous chaque objet)
      OMBRE = toile(256, 64); g = OMBRE.getContext('2d'); g.translate(128, 32); g.scale(1, 0.25); gr = g.createRadialGradient(0, 0, 0, 0, 0, 128); gr.addColorStop(0, rgba(A.ombre, 0.85)); gr.addColorStop(0.55, rgba(A.ombre, 0.45)); gr.addColorStop(1, rgba(A.ombre, 0)); g.fillStyle = gr; g.fillRect(-128, -128, 256, 256);
      // avant-plan : fougères floues et sombres ; mousse pendante (seulement la liane d'un seul tenant)
      const AP = C.avantPlan;
      for (const [fam, noms] of [['fougere', F.FAM.fougere || []], ['liane', AP.lianesNoms || F.FAM.liane || []], ['buisson', AP.buissons || []]]) AVANT[fam] = noms.filter(n => F.IMG[n]).map(n => {
        const im = F.IMG[n], k = Math.min(1, 700 / im.height), w = im.width * k, hh = im.height * k, p = AP.flou * 3;
        const c = toile(w + p * 2, hh + p * 2), gc = c.getContext('2d'); gc.filter = `blur(${AP.flou}px)`; gc.drawImage(im, p, p, w, hh); gc.filter = 'none';
        gc.globalCompositeOperation = 'source-atop'; gc.fillStyle = rgba(A.ombre, AP.sombre); gc.fillRect(0, 0, c.width, c.height); return c;
      });
      cuireSol();
    }
    // sol : la bande, sa version pour le relief (bas fondu) et la « lèvre » (le sol redessiné devant le pied des décors)
    function cuireSol() {
      const S = F.IMG[SOLNOM], w = S.width, h = S.height;
      SOLR = toile(w, h); let g = SOLR.getContext('2d'); g.drawImage(S, 0, 0);
      g.globalCompositeOperation = 'destination-out'; let gr = g.createLinearGradient(0, h - 90, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, h - 90, w, 90);
      const L = C.sol.levre || { haut: 118, fondu: 16, bosses: 9 };
      // masque fabriqué à part (sans relire les pixels de la photo : ouvert en double-clic, le navigateur l'interdit)
      const masque = toile(w, h), gm = masque.getContext('2d'), im = gm.createImageData(w, h), d = im.data, r = hasard(C.graine + 5);
      const ph = [r() * 6.28, r() * 6.28, r() * 6.28], touf = []; for (let i = 0; i < 70; i++) touf.push([r() * w, 4 + r() * 10, 6 + r() * 12]);
      for (let x = 0; x < w; x++) {
        let e = L.haut + L.bosses * (0.5 * Math.sin(x / w * 6.283 * 7 + ph[0]) + 0.3 * Math.sin(x / w * 6.283 * 19 + ph[1]) + 0.2 * Math.sin(x / w * 6.283 * 43 + ph[2]));
        for (const [tx, tw, th] of touf) { let dx = Math.abs(x - tx); dx = Math.min(dx, w - dx); if (dx < tw) e -= th * (1 - dx / tw); }
        for (let y = 0; y < h; y++) d[(y * w + x) * 4 + 3] = 255 * cl((y - e) / L.fondu, 0, 1);
      }
      gm.putImageData(im, 0, 0);
      const mk = (src) => { const c = toile(w, h), gc = c.getContext('2d'); gc.drawImage(src, 0, 0); gc.globalCompositeOperation = 'destination-in'; gc.drawImage(masque, 0, 0); return c; };
      LEVRE = mk(S); LEVRER = mk(SOLR);
    }
    // version prête d'un élément de décor : réduite, bas assombri (là où il entre dans l'ombre du sol)
    function pret(nom, hmax) {
      const cle = nom + '|' + hmax; if (PRET[cle]) return PRET[cle];
      const im = F.IMG[nom], k = Math.min(1, hmax / im.height), w = im.width * k, hh = im.height * k;
      const c = toile(w, hh), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, hh);
      g.globalCompositeOperation = 'source-atop'; const p = F.pied(nom);
      const gr = g.createLinearGradient(0, hh * (p - 0.3), 0, hh); gr.addColorStop(0, rgba(A.ombre, 0)); gr.addColorStop(1, rgba(A.ombre, 0.5)); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
      return (PRET[cle] = c);
    }
    F.pret = pret;
    F.couchesPeintes = () => COUCHES;
    F.cuire = function () {
      const r = hasard(C.graine);
      COUCHES = C.couches.map(def => ({ def, toile: cuireCouche(def, r) }));
      cuireAmbiance(); initPoussieres();
    };

    // ---------------------------------------------------------- relief (buttes) : hauteur du sol en x
    F.hauteur = function (x) {
      let h = 0;
      for (const b of F.reliefs) { const u = (x - b.x) / b.demi; if (u > -1 && u < 1) h = Math.max(h, b.h * Math.pow(0.5 + 0.5 * Math.cos(u * Math.PI), b.forme || 1)); }
      return h;
    };
    F.solA = (x) => SOL - F.hauteur(x);

    // ---------------------------------------------------------- décors posés par îlots (même graine = mêmes places, à l'infini)
    function tranche(k, sel) { return hasard((C.graine * 2654435761 + k * 40503 + sel * 977) >>> 0); }
    function choixMotif(def, k, sel) {
      const tire = (kk) => { const r = tranche(kk, sel + 50), tot = def.motifs.reduce((s, m) => s + m.poids, 0); let v = r() * tot; for (let i = 0; i < def.motifs.length; i++) { v -= def.motifs[i].poids; if (v <= 0) return i; } return 0; };
      let i = tire(k); if (i === tire(k - 1)) i = (i + 1 + (k & 1)) % def.motifs.length;   // jamais deux fois le même îlot à la suite
      return def.motifs[i];
    }
    F.decors = function (def, sel, p) {
      const out = [], x0 = cam.x * p - 500, x1 = cam.x * p + F.vue + 500;
      for (let k = Math.floor(x0 / def.tous); k <= Math.floor(x1 / def.tous); k++) {
        const r = tranche(k, sel), cx = k * def.tous + def.tous * (0.25 + r() * 0.5);
        if (F.libre && !F.libre(cx - cam.x * (p - 1), def.tous * 0.5)) continue;   // (en x du monde, pour les plans qui défilent plus vite)
        const M = choixMotif(def, k, sel);
        for (const e of M.elements) {
          if (e.chance !== undefined && r() > e.chance) { r(); r(); r(); continue; }
          const noms = (e.noms || F.FAM[e.famille] || []).filter(n => F.IMG[n]); if (!noms.length) continue;
          const nom = noms[Math.floor(r() * noms.length)];
          out.push({ nom, x: cx + (e.dx ? entre(r, e.dx) : 0) - cam.x * p, hh: entre(r, e.hauteur), miroir: r() < 0.5, dy: (e.dy || 0) + r() * (def.jeu || 10), hmax: e.hauteur[1] });
        }
      }
      return out.sort((a, b) => a.dy - b.dy);
    };
    // pose un élément (x écran, yBase écran) : pied enfoncé, ombre de contact, bas assombri
    F.poser = function (it, yBase, o) {
      o = o || {};
      const c = pret(it.nom, it.hmax || it.hh), ww = it.hh * c.width / c.height, s = (1 - F.pied(it.nom)) * it.hh * 0.8 + (o.enfonce === undefined ? 4 : o.enfonce);
      ctx.globalAlpha = o.ombre === undefined ? 0.8 : o.ombre; ctx.drawImage(OMBRE, it.x - ww * 0.62, yBase - 12, ww * 1.24, 26); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
      if (it.miroir) { ctx.save(); ctx.translate(it.x, 0); ctx.scale(-1, 1); ctx.drawImage(c, -ww / 2, yBase + s - it.hh, ww, it.hh); ctx.restore(); }
      else ctx.drawImage(c, it.x - ww / 2, yBase + s - it.hh, ww, it.hh);
      ctx.globalAlpha = 1;
      return [it.x - ww / 2, yBase + s - it.hh, ww, it.hh];
    };
    F.ombre = function (x, y, w, a) { ctx.globalAlpha = a === undefined ? 0.8 : a; ctx.drawImage(OMBRE, x - w / 2, y - 12, w, 26); ctx.globalAlpha = 1; };

    // ---------------------------------------------------------- lumière
    function rayonsVisibles(def, sel) {
      const out = [], p = def.parallaxe, x0 = cam.x * p - 600, x1 = cam.x * p + (def === C.rayons.fond ? W : F.vue) + 900;
      for (let k = Math.floor(x0 / def.tous); k <= Math.floor(x1 / def.tous); k++) {
        const r = tranche(k, sel); if (r() > def.chance) continue;
        out.push({ x: k * def.tous + r() * def.tous - cam.x * p, w: entre(r, def.largeur), a: entre(r, def.force), ph: r() * 6.28 });
      }
      return out;
    }
    function dessinerRayons(def, sel, mult) {
      const ang = C.rayons.angle, L = 1700, t = F.temps, base = ctx.getTransform();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const ry of rayonsVisibles(def, sel)) {
        const vie = 0.75 + 0.25 * Math.sin(t * 0.35 + ry.ph) * Math.sin(t * 0.21 + ry.ph * 2);
        ctx.globalAlpha = ry.a * vie * mult;
        ctx.setTransform(base); ctx.transform(Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang), ry.x + 300, -160);
        ctx.drawImage(RAYON, -ry.w / 2, 0, ry.w, L);
      }
      ctx.restore();
    }
    F.taches = function () {
      const ang = C.rayons.angle, def = C.rayons.devant;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const ry of rayonsVisibles(def, 2)) {
        const t = (SOL + 160) / Math.cos(ang), x = ry.x + 300 - Math.sin(ang) * t, vie = 0.7 + 0.3 * Math.sin(F.temps * 0.5 + ry.ph);
        ctx.globalAlpha = 0.5 * vie; ctx.drawImage(TACHE, x - ry.w * 0.9, SOL - 10 - F.hauteur(x + cam.x), ry.w * 1.8, 60);
      }
      ctx.restore();
    };
    F.rayonsDevant = () => dessinerRayons(C.rayons.devant, 2, 1);
    /** Lumière reçue en x écran (0 à 1) : pour éclairer un personnage qui passe dans un rayon */
    F.lumiere = function (sx, sy) {
      const ang = C.rayons.angle; let l = 0;
      for (const ry of rayonsVisibles(C.rayons.devant, 2)) { const cx = ry.x + 300 - Math.sin(ang) * ((sy + 160) / Math.cos(ang)); const d = Math.abs(sx - cx); if (d < ry.w * 0.5) l = Math.max(l, 1 - d / (ry.w * 0.5)); }
      return l;
    };
    const POUSS = [];
    function initPoussieres() { const r = hasard(C.graine + 7); POUSS.length = 0; for (let i = 0; i < C.rayons.poussieres; i++) POUSS.push({ x: r() * W * 1.5, y: r() * (SOL + 40), v: 6 + r() * 14, ph: r() * 6.28, t: 0.6 + r() * 1.4, p: 0.75 + r() * 0.4 }); }
    F.poussieres = function () {
      const ang = C.rayons.angle, tous = rayonsVisibles(C.rayons.devant, 2).concat(rayonsVisibles(C.rayons.fond, 1)), t = F.temps;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const q of POUSS) {
        const x = mod(q.x - cam.x * q.p + Math.sin(t * 0.3 + q.ph) * 30, F.vue * 1.5) - F.vue * 0.25, yy = mod(q.y + Math.sin(t * 0.5 + q.ph * 2) * 20 - (t * q.v) % (SOL + 40), SOL + 40);
        let lum = 0.08;
        for (const ry of tous) { const cx = ry.x + 300 - Math.sin(ang) * ((yy + 160) / Math.cos(ang)); const d = Math.abs(x - cx); if (d < ry.w * 0.5) lum = Math.max(lum, 0.85 * (1 - d / (ry.w * 0.5))); }
        ctx.globalAlpha = lum * (0.6 + 0.4 * Math.sin(t * 2 + q.ph)); const s = 7 * q.t;
        ctx.drawImage(POUSSIERE, x - s / 2, yy - s / 2, s, s);
      }
      ctx.restore();
    };

    // ---------------------------------------------------------- dessin
    const VF = () => F.fondT ? W / F.fondT[0] : W;
    function bande(c, p, q, y) {
      const L = BANDE, off = mod(cam.x * p, L), WV = VF(); let x = -off;
      while (x < WV) {
        const vis0 = Math.max(0, -x), vis1 = Math.min(L, WV - x);
        if (vis1 > vis0) ctx.drawImage(c, vis0 * q, 0, (vis1 - vis0) * q, c.height, x + vis0, y, vis1 - vis0, c.height / q);
        x += L;
      }
    }
    function dessinerBrume(B) {
      const L = BANDE, off = mod(cam.x * B.parallaxe + F.temps * B.vitesse, L);
      ctx.globalAlpha = B.opacite; for (let x = -off; x < VF(); x += L) ctx.drawImage(BRUME, x, B.y - B.hauteur / 2, L, B.hauteur); ctx.globalAlpha = 1;
    }
    /** Tout ce qui est derrière le sol : ciel, couches, brumes, rayons du fond */
    F.fond = function () {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(CIEL, 0, 0, W, H);
      if (F.fondT) ctx.setTransform(F.fondT[0], 0, 0, F.fondT[0], 0, F.fondT[1]);   // caméra qui recule : le fond recule moins que le premier plan
      COUCHES.forEach((K, i) => {
        bande(K.toile, K.def.parallaxe, K.def.resolution, -MARGE);
        if (i === 0) dessinerBrume(C.brumes[0]);
        if (i === 2) dessinerBrume(C.brumes[1]);
        if (i === 3) { dessinerBrume(C.brumes[2]); dessinerRayons(C.rayons.fond, 1, 1); }
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (F.fondT) {   // caméra reculée : le haut des couches descend ; la canopée sombre ferme le ciel au-dessus
        const haut = F.fondT[1] - MARGE * F.fondT[0];
        if (haut > -40) { const L = haut + 420, u = (v) => cl(v / L, 0.001, 0.999), g = ctx.createLinearGradient(0, 0, 0, L); g.addColorStop(0, rgba(A.ombre, 1)); g.addColorStop(u(haut + 24), rgba(A.ombre, 1)); g.addColorStop(u(haut + 130), rgba(A.ombre, 0.72)); g.addColorStop(u(haut + 270), rgba(A.ombre, 0.28)); g.addColorStop(1, rgba(A.ombre, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, L); }   // 22 déc. : opaque jusqu'au bord des couches (plus de ligne horizontale dans le ciel)
      }
    };
    F.couches = () => COUCHES.length;
    F.liberer = () => { COUCHES = []; PRET = {}; };   // la forêt n'est plus vue : on rend la mémoire
    // bande de sol avec relief : à plat partout, puis tranches relevées là où il y a des buttes
    function morceaux() {   // parties visibles du sol, sans les trous (x écran)
      const a0 = -8, a1 = F.vue + 8; let seg = [[a0, a1]];
      for (const [t0, t1] of F.trous) { const u0 = t0 - cam.x, u1 = t1 - cam.x; seg = seg.flatMap(([a, b]) => (u1 <= a || u0 >= b) ? [[a, b]] : [[a, Math.max(a, u0)], [Math.min(b, u1), b]].filter(([c, d]) => d - c > 1)); }
      return seg;
    }
    // 22 déc. : la terre sous la bande de sol. Le bas de la bande se prolonge en miroir (aucune couture) et s'enfonce dans le noir.
    let SOUSSOL = null;
    function creerSousSol(img) {
      const h1 = Math.min(190, img.height * 0.5), HS = 620, c = toile(img.width, HS), g = c.getContext('2d');
      for (let y = 0, k = 0; y < HS; y += h1, k++) { g.save(); if (k % 2) { g.translate(0, y); g.drawImage(img, 0, img.height - h1, img.width, h1, 0, 0, img.width, h1); } else { g.translate(0, y + h1); g.scale(1, -1); g.drawImage(img, 0, img.height - h1, img.width, h1, 0, 0, img.width, h1); } g.restore(); }
      const gr = g.createLinearGradient(0, 0, 0, HS); gr.addColorStop(0, 'rgba(8,7,5,0)'); gr.addColorStop(0.25, 'rgba(8,7,5,0.42)'); gr.addColorStop(0.6, 'rgba(8,7,5,0.82)'); gr.addColorStop(1, 'rgba(8,7,5,1)'); g.fillStyle = gr; g.fillRect(0, 0, img.width, HS);
      return c;
    }
    function bandeSol(img, imgR, y) {
      const L = img.width, off = mod(cam.x, L), seg = F.trous.length ? morceaux() : null;
      if (seg) { ctx.save(); ctx.beginPath(); for (const [a, b] of seg) ctx.rect(a, -4000, b - a, 9000); ctx.clip(); }
      if (img === F.IMG[SOLNOM]) { if (!SOUSSOL) SOUSSOL = creerSousSol(img); for (let x = -off; x < F.vue; x += L) ctx.drawImage(SOUSSOL, x, y + img.height - 2); ctx.fillStyle = '#080705'; ctx.fillRect(-20, y + img.height - 3 + SOUSSOL.height, F.vue + 40, 900); }   // 22 déc. : sous la bande de sol, la terre continue (plus de ligne grise en bas quand la caméra recule)
      for (let x = -off; x < F.vue; x += L) ctx.drawImage(img, x, y);
      for (const b of F.reliefs) {
        const a = Math.max(b.x - b.demi, cam.x - 8), z = Math.min(b.x + b.demi, cam.x + F.vue + 8); if (z <= a) continue;
        for (let wx = Math.floor(a / 8) * 8; wx < z; wx += 8) {
          const hh = F.hauteur(wx + 4); if (hh < 0.5) continue;
          ctx.drawImage(imgR, mod(wx, L), 0, 8, imgR.height, wx - cam.x, y - hh, 8.6, imgR.height);
        }
      }
      if (seg) ctx.restore();
    }
    F.terre = () => SOLR;   // la bande de sol (haut à 150 pixels du bord), pour habiller une corniche
    F.sol = () => bandeSol(F.IMG[SOLNOM], SOLR, SOL - 150);
    F.solLibre = () => { const t = F.trous; F.trous = []; F.sol(); F.levre(); F.trous = t; };   // 22 déc. : la même bande de sol, sans les trous (pour peindre une berge avec le vrai sol)
    F.levre = () => bandeSol(LEVRE, LEVRER, SOL - 150);
    F.decorArriere = function () {
      for (const it of F.decors(C.decorSol.arriere, 3, 1)) F.poser(it, SOL - C.decorSol.arriere.recul + it.dy);
    };
    F.decorAvant = function () {
      const D = C.decorSol.avant;
      for (const it of F.decors(D, 4, D.parallaxe || 1.12)) F.poser(it, H + D.enfonce + it.dy, { ombre: 0 });
    };
    // 22 déc. : quand la caméra recule (scènes, combat, statue), l'avant-plan flou s'efface : il cachait l'héroïne et l'action.
    // Et les buissons du premier plan restent bas : ils bordent l'image, ils ne passent plus devant son visage.
    F.avantPlan = function () {
      const vuAP = cl(((cam.z || 1) - 0.9) / 0.08, 0, 1); if (vuAP <= 0) return;
      const AP = C.avantPlan, p = AP.parallaxe, x0 = cam.x * p - 800, x1 = cam.x * p + F.vue + 800, t = F.temps;
      for (let k = Math.floor(x0 / AP.tous); k <= Math.floor(x1 / AP.tous); k++) {
        const r = tranche(k, 5); if (r() > AP.chance) continue;
        const haut = r() < AP.lianes, bas = haut ? null : (r() < (AP.partBuissons || 0) ? 'buisson' : 'fougere');
        const liste = AVANT[haut ? 'liane' : bas]; if (!liste || !liste.length) continue;
        const c = liste[Math.floor(r() * liste.length)], x = k * AP.tous + r() * AP.tous - cam.x * p;
        const hh = haut ? 560 + r() * 160 : bas === 'buisson' ? 250 + r() * 70 : 330 + r() * 110, ww = hh * c.width / c.height, bal = Math.sin(t * 0.9 + k) * (haut ? 0.02 : 0.015);
        ctx.save(); ctx.globalAlpha = vuAP;
        if (haut) { ctx.translate(x, -hh * 0.42); ctx.rotate(bal); ctx.drawImage(c, -ww / 2, 0, ww, hh); }   // accrochée bien au-dessus de l'écran : on ne voit que ce qui pend
        else { ctx.translate(x, H + 90); ctx.rotate(bal); ctx.drawImage(c, -ww / 2, -hh, ww, hh); }
        ctx.restore();
      }
    };
    F.voile = function () {
      ctx.drawImage(VOILE, 0, 0);
      ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(HALO, 0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    };
    // ---------------------------------------------------------- personnage fondu dans la lumière de la forêt
    const TT = toile(900, 900), TTg = TT.getContext('2d');
    /** dessin(g, base) dessine le personnage sur la petite toile ; (sx, sy) = ses pieds à l'écran. o.teinte, o.soleil (0..1), o.blanc */
    F.acteur = function (dessin, sx, sy, o) {
      o = o || {};
      const ox = Math.round(sx - 450), oy = Math.round(sy - (o.haut || 760));
      TTg.setTransform(1, 0, 0, 1, 0, 0); TTg.globalAlpha = 1; TTg.globalCompositeOperation = 'source-over'; TTg.clearRect(0, 0, 900, 900);
      dessin(TTg, [1, 0, 0, 1, -ox, -oy]);
      TTg.setTransform(1, 0, 0, 1, 0, 0); TTg.globalCompositeOperation = 'source-atop';
      if (o.blanc) { TTg.fillStyle = o.blanc; TTg.fillRect(0, 0, 900, 900); }
      else {
        TTg.fillStyle = o.teinte || A.teinteHeroine; TTg.fillRect(0, 0, 900, 900);
        const lum = 0.16 + 0.22 * (o.soleil || 0), gr = TTg.createLinearGradient(450 + 140, 0, 450 - 100, 0); gr.addColorStop(0, rgba(A.soleil, lum)); gr.addColorStop(1, rgba(A.soleil, 0));
        TTg.fillStyle = gr; TTg.fillRect(0, 0, 900, 900);
      }
      TTg.globalCompositeOperation = 'source-over';
      ctx.drawImage(TT, ox, oy);
      return { ox, oy };
    };
    F.profil = function () {
      const f = () => ctx.getImageData(0, 0, 1, 1), r = {}; f(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const parts = { fond: F.fond, sol: F.sol, arriere: F.decorArriere, levre: F.levre, taches: F.taches, avant: F.decorAvant, rayons: F.rayonsDevant, poussieres: F.poussieres, avantPlan: F.avantPlan, voile: F.voile };
      for (const [n, fn] of Object.entries(parts)) { const t0 = performance.now(); fn(); f(); r[n] = Math.round((performance.now() - t0) * 10) / 10; }
      return r;
    };
    return F;
  }
  window.Foret = { creer, hasard };
})();
