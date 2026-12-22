/* =====================================================================
   NIVEAU 3.3 · outils communs des zones en forêt (grande forêt,
   marécages, forêt du roi des cerfs)
   - lit la liste d'objets de la zone (contenu.js) : images posées sur
     trois plans, plateformes et blocs, trous (ravin, gouffre, marais,
     mare), bêtes, points de reprise, déclencheurs (musique, pensées),
     caméra qui recule, boue, flaques, lanternes ;
   - dessine les plateformes avec les textures du kit (dalles et piliers
     de pierre, troncs, corniches, échafaudages, pierres de gué) ;
   - dessine les trous : ravin aux parois de roche, gouffre avec sa rivière
     tout au fond, marais où plongent les champignons, mares ;
   - réglages des forêts des marécages et du roi des cerfs.
   ===================================================================== */
'use strict';
window.ZONES_33 = window.ZONES_33 || {};
(function () {
  const Zs = window.ZONES_33;
  // ------------------------------------------------------------ les autres forêts (changent commun/foret decor.js)
  Zs.reglagesForet = {
    foret: { graine: 3301, exclus: ['buisson 03', 'liane 01', 'arbuste 01', 'tronc couche 10', 'arbre mort 03', 'tronc couche 08', 'tronc couche 09', 'bois mort 03', 'souche 08'] },   // 20 déc. : le tronc à grosse motte moussue flottait au-dessus du sol au dézoom
    marecages: {
      graine: 3317, exclus: ['buisson 03', 'liane 01', 'arbuste 01', 'tronc couche 10', 'buisson baies 01', 'buisson baies 02', 'buisson baies 03'],
      ambiance: { mousse: '#6c6a48', mousseOmbre: '#38341f', brume: '#a3ab92', ombre: '#0f1913', soleil: '#e3e8c0', ciel: ['#c6cbb2', '#8b9784', '#4d5a4b'], canopee: 0.46, vignette: 0.62, teinteHeroine: 'rgba(16,30,22,0.3)' },
      couches: [
        { nom: 'lointain', parallaxe: 0.10, base: 650, brume: 0.72, flou: 3, resolution: 0.5, groupes: [{ famille: 'arbre loin', nombre: 40, hauteur: [380, 560], ecart: 50 }, { famille: 'arbre mort', nombre: 8, hauteur: [400, 560], ecart: 30 }] },
        { nom: 'loin', parallaxe: 0.22, base: 720, brume: 0.58, flou: 2, resolution: 0.5, groupes: [{ famille: 'arbre mort', nombre: 10, hauteur: [620, 820], ecart: 30 }, { famille: 'arbre loin', nombre: 20, hauteur: [700, 900], ecart: 40 }] },
        { nom: 'milieu', parallaxe: 0.42, base: 815, brume: 0.42, sombre: 0.15, flou: 0.8, resolution: 0.75, groupes: [{ famille: 'arbre mort', nombre: 6, hauteur: [900, 1150], ecart: 10 }, { famille: 'arbre loin', nombre: 6, hauteur: [1100, 1400], ecart: 30 }, { famille: 'souche', nombre: 6, hauteur: [120, 180], ecart: 10 }, { famille: 'bois mort', nombre: 5, hauteur: [80, 120], ecart: 10 }, { famille: 'fougere', nombre: 6, hauteur: [110, 150], ecart: 10 }] },
        { nom: 'proche', parallaxe: 0.68, base: 905, brume: 0.12, sombre: 0.42, flou: 0, resolution: 1, groupes: [{ famille: 'arbre mort', nombre: 4, hauteur: [1500, 1900], ecart: 10 }, { famille: 'grand chene', noms: ['grand chene tronc'], nombre: 2, hauteur: [1650, 2050], ecart: 14, enfonce: 0.07 }, { famille: 'arbre noueux', noms: ['arbre noueux', 'arbre mort 02'], nombre: 1, hauteur: [1500, 1750], ecart: 10, enfonce: 0.03 }, { famille: 'arbre proche', noms: ['arbre proche 06'], nombre: 1, hauteur: [2700, 3100], ecart: 20 }, { famille: 'tronc couche', nombre: 4, hauteur: [110, 160], ecart: 10 }, { famille: 'fougere', nombre: 4, hauteur: [150, 200], ecart: 10 }] },
        { nom: 'canopée', parallaxe: 0.84, base: 120, brume: 0.06, sombre: 0.58, flou: 1.4, resolution: 0.75, groupes: [{ famille: 'arbre loin', nombre: 10, hauteur: [700, 1000], ecart: 140, couronne: 0.5 }] },
      ],
      brumes: [{ parallaxe: 0.16, y: 620, hauteur: 300, opacite: 0.45, vitesse: 5 }, { parallaxe: 0.5, y: 760, hauteur: 260, opacite: 0.37, vitesse: 9 }, { parallaxe: 0.85, y: 860, hauteur: 180, opacite: 0.3, vitesse: 13 }],
      rayons: { angle: 0.36, fond: { parallaxe: 0.55, tous: 1400, chance: 0.4, largeur: [150, 300], force: [0.12, 0.2] }, devant: { parallaxe: 1.0, tous: 1900, chance: 0.35, largeur: [140, 240], force: [0.06, 0.1] }, poussieres: 50 },
      sol: { ligne: 880, image: 'sol marais', levre: { haut: 120, fondu: 14, bosses: 8 } },
      avantPlan: { parallaxe: 1.35, tous: 1400, chance: 0.6, lianes: 0.45, lianesNoms: ['liane 02'], buissons: ['buisson 04', 'arbuste 05'], partBuissons: 0.4, flou: 6, sombre: 0.62 },
    },
    cerfs: {
      graine: 3353,
      ambiance: { mousse: '#56683f', mousseOmbre: '#2a3820', brume: '#93aaa2', ombre: '#0a1614', soleil: '#dff3e2', ciel: ['#b8ccc4', '#76918a', '#3a4f4b'], canopee: 0.56, vignette: 0.6, teinteHeroine: 'rgba(10,30,28,0.3)' },
      couches: [
        { nom: 'lointain', parallaxe: 0.10, base: 640, brume: 0.66, flou: 3, resolution: 0.5, groupes: [{ famille: 'arbre loin', nombre: 80, hauteur: [440, 640], ecart: 50 }] },
        { nom: 'loin', parallaxe: 0.22, base: 700, brume: 0.5, flou: 2, resolution: 0.5, groupes: [{ famille: 'arbre loin', nombre: 56, hauteur: [760, 1000], ecart: 40 }] },
        { nom: 'milieu', parallaxe: 0.42, base: 800, brume: 0.36, sombre: 0.14, flou: 0.8, resolution: 0.75, groupes: [{ famille: 'arbre loin', nombre: 22, hauteur: [1200, 1600], ecart: 30 }, { famille: 'arbre mort', nombre: 2, hauteur: [800, 950], ecart: 10 }, { famille: 'souche', nombre: 4, hauteur: [120, 180], ecart: 10 }, { famille: 'rocher', nombre: 5, hauteur: [90, 160], ecart: 10 }, { famille: 'fougere', nombre: 6, hauteur: [110, 150], ecart: 10 }] },
        { nom: 'proche', parallaxe: 0.68, base: 905, brume: 0.1, sombre: 0.44, flou: 0, resolution: 1, groupes: [{ famille: 'grand chene', noms: ['grand chene tronc'], nombre: 2, hauteur: [1650, 2050], ecart: 14, enfonce: 0.07 }, { famille: 'arbre noueux', noms: ['arbre noueux', 'arbre mort 02'], nombre: 2, hauteur: [1500, 1750], ecart: 10, enfonce: 0.03 }, { famille: 'arbre proche', noms: ['arbre proche 06'], nombre: 2, hauteur: [2700, 3100], ecart: 20 }, { famille: 'buisson', nombre: 3, hauteur: [200, 280], ecart: 15 }, { famille: 'fougere', nombre: 4, hauteur: [150, 200], ecart: 10 }, { famille: 'tronc couche', nombre: 2, hauteur: [110, 160], ecart: 10 }] },
        { nom: 'canopée', parallaxe: 0.84, base: 140, brume: 0.04, sombre: 0.62, flou: 1.4, resolution: 0.75, groupes: [{ famille: 'arbre loin', nombre: 22, hauteur: [800, 1100], ecart: 140, couronne: 0.5 }] },
      ],
      brumes: [{ parallaxe: 0.16, y: 600, hauteur: 280, opacite: 0.37, vitesse: 4 }, { parallaxe: 0.5, y: 740, hauteur: 240, opacite: 0.3, vitesse: 8 }, { parallaxe: 0.85, y: 845, hauteur: 160, opacite: 0.22, vitesse: 11 }],
      rayons: { angle: 0.3, fond: { parallaxe: 0.55, tous: 1100, chance: 0.6, largeur: [120, 260], force: [0.18, 0.3] }, devant: { parallaxe: 1.0, tous: 1500, chance: 0.5, largeur: [120, 220], force: [0.1, 0.15] }, poussieres: 90 },
      sol: { ligne: 880, image: 'sol foret profonde', levre: { haut: 120, fondu: 14, bosses: 8 } },
    },
  };

  // ------------------------------------------------------------ la zone « forêt » de base
  Zs.foretBase = function (N, nom, F, o) {
    o = o || {};
    const { cam, ctx, cl, SOL, part } = N, D = N.C.zones[nom], B = window.BETES_33(N);
    const Z = { nom, x0: D.x0, x1: D.x1, F, plates: [], ennemis: [], betes: [], trous: [], lianes: [], reprises: [], decl: [], fond: [], arriere: [], devant: [], lanternes: [], cameras: [], boues: [], flaques: [], coffres: [], actions: {}, poussiere: o.poussiere || '#8d8a63', t: 0 };
    const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
    Z.toile = toile;
    // ---------------------------------------------------------- lecture des objets
    for (const ob of D.objets) {
      switch (ob.t) {
        case 'reprise': Z.reprises.push(ob.x); break;
        case 'musique': case 'pensee': case 'voix': Z.decl.push(Object.assign({ fait: false }, ob)); break;
        case 'image': (ob.plan === 'fond' ? Z.fond : ob.plan === 'devant' ? Z.devant : Z.arriere).push(ob); break;
        case 'lanterne': Z.lanternes.push(Object.assign({ ph: Math.random() * 6 }, ob)); break;
        case 'camera': Z.cameras.push(ob); break;
        case 'boue': Z.boues.push(ob); break;
        case 'flaque': Z.flaques.push(Object.assign({ ph: Math.random() }, ob)); break;
        case 'trou': Z.trous.push(Object.assign({ eau: ob.fond === 'marais' || ob.fond === 'mare' }, ob)); break;
        case 'plateforme': if (['dalle', 'muraille', 'tertre', 'corniche'].includes(ob.style)) { const roc = ob.style === 'corniche'; Z.plates.push({ x0: ob.x0, x1: ob.x1, y: SOL - ob.y, style: 'tertre', roche: roc, solide: true, matiere: roc ? 'pierre' : 'terre', k: Z.plates.length, graine: ob.x0 * 0.013 }); break; }
          Z.plates.push({ x0: ob.x0, x1: ob.x1, y: SOL - ob.y, style: ob.style, traversable: true, matiere: { dalle: 'pierre', muraille: 'pierre', corniche: 'pierre', pierre: 'pierre' }[ob.style] || 'bois', k: Z.plates.length }); break;
        case 'bloc': {
          const im = N.IMG[ob.nom] || (F && F.IMG[ob.nom]), hi = ob.haut * 1.22, w = im ? hi * im.width / im.height : ob.x1 - ob.x0, cx = (ob.x0 + ob.x1) / 2;
          Z.plates.push({ x0: cx - w * 0.36, x1: cx + w * 0.36, y: SOL - ob.haut, solide: true, bloc: true, nom: ob.nom, hi, cx, style: ob.style, matiere: 'pierre' }); break;
        }
        case 'bete': case 'pose': case 'vol': case 'nuee': { const b = B.creer(ob); if (b) Z.betes.push(b); break; }
        case 'ennemi': { const e = B.creer(ob); if (e) Z.ennemis.push(e); break; }
      }
    }
    Z.reprises.sort((a, b) => a - b);
    Z.B = B;
    // ---------------------------------------------------------- sol, trous, matières
    Z.trouEn = (x) => Z.trous.find(t => x > t.x0 && x < t.x1) || null;
    Z.niveauEau = (t) => SOL + (t.fond === 'marais' ? 300 : t.fond === 'mare' ? 70 : 1e9);
    Z.solA = (x) => (Z.trouEn(x) ? Infinity : F.solA(x));
    Z.eauEn = (x) => { const t = Z.trouEn(x); return t && t.eau ? { y: Z.niveauEau(t), eau: true, couleur: t.fond === 'marais' ? 'rgba(120,140,90,0.9)' : 'rgba(150,170,140,0.9)' } : null; };
    Z.boue = (x) => Z.boues.some(b => x > b.x0 && x < b.x1);
    Z.dansFlaque = (x) => Z.flaques.some(f => Math.abs(x - f.x) < f.w * 0.42);
    Z.matiere = (x) => (Z.dansFlaque(x) ? 'eau' : Z.boue(x) ? 'eau' : (o.matiere ? o.matiere(x) : 'terre'));
    Z.reprise = () => N.etat.reprise.x;
    Z.reprendre = () => { for (const e of Z.ennemis) if (e.reset) e.reset(); if (o.reprendre) o.reprendre(); };
    F.trous = Z.trous.map(t => [t.x0, t.x1]);
    // ---------------------------------------------------------- caméra : elle recule au-dessus des grands passages
    Z.zoomVise = () => {
      const x = N.h.x; for (const c of Z.cameras) if (x > c.x0 && x < c.x1) return { z: c.zoom, bas: c.bas };
      return { z: 1, bas: N.H };
    };
    Z.camera = () => { const v = Z.zoomVise(); return { z: v.z, bas: v.bas }; };
    // ---------------------------------------------------------- lumière : les personnages fondus dans la lumière de la forêt
    Z.acteur = (dessin, sx, sy, qui, oo) => F.acteur(dessin, sx, sy, { soleil: F.lumiere(sx, sy - 160), blanc: oo && oo.blanc, teinte: o.teinte });
    // ---------------------------------------------------------- mise à jour commune
    Z.majBase = (dt) => {
      Z.t += dt; F.temps = N.temps; F.vue = N.W / cam.z;
      const h = N.h;
      // points de reprise passés
      for (const x of Z.reprises) if (h.x >= x && x > N.etat.reprise.x - 1 && h.auSol && !Z.trouEn(h.x)) N.etat.reprise = { zone: nom, x };
      if (h.sur && h.sur.reprise && N.etat.reprise.x !== h.sur.cx) N.etat.reprise = { zone: nom, x: h.sur.cx };
      // déclencheurs : musique, pensées (une seule fois, quand elle passe)
      if (h.etat === 'libre' && !N.dialogue && !N.gel) for (const d of Z.decl) {
        if (d.fait || h.x < d.x || (d.t === 'pensee' && !h.auSol)) continue; d.fait = true;
        if (d.t === 'musique') N.musique(d.nom, d.volume === undefined ? 0.3 : d.volume);
        else if (d.t === 'voix') N.voix(d.volume || 0.1);   // 20 déc. : la voix de la statue, de plus en plus présente au fil du niveau
        else N.pense.dire(N.PE[d.cle], { une: d.cle, expression: N.expr(d.expression) });
        break;
      }
      for (const b of Z.betes) b.maj(dt);
      for (const p of Z.plates) if (p.ecrase > 0) p.ecrase = Math.max(0, p.ecrase - dt * 3.2);
    };
    // ---------------------------------------------------------- textures (motifs ancrés dans le monde)
    const MOTIFS = {};
    Z.motif = (nom, sombre, k, p) => {
      const cle = nom + '|' + sombre + '|' + (k || 0.5);
      if (!MOTIFS[cle]) {
        const im = N.IMG[nom] || F.IMG[nom], s = k || 0.5, c = toile(im.width * s, im.height * s), g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
        if (sombre) { g.fillStyle = typeof sombre === 'string' ? sombre : `rgba(8,12,8,${sombre})`; g.fillRect(0, 0, c.width, c.height); }
        MOTIFS[cle] = ctx.createPattern(c, 'repeat');
      }
      const m = MOTIFS[cle]; m.setTransform(new DOMMatrix([1, 0, 0, 1, -cam.x * (p || 1) + cam.ox, -cam.y + cam.oy])); return m;
    };
    // ---------------------------------------------------------- dessin des plateformes et des blocs
    const TRONCS = ['tronc couche 03', 'tronc couche 05', 'tronc couche 07', 'tronc couche 09', 'tronc couche 11'].filter(n => F.IMG[n]);
    const SOUCHES = ['rocher mousse', 'roche herbe 02', 'souche mousse', 'roche champignons'].filter(n => N.IMG[n] || F.IMG[n]);   // 20 déc. : les troncs reposent sur des rochers moussus
    const ROCHERS = ['rocher 02', 'rocher 05', 'rocher 06', 'rocher 09'].filter(n => F.IMG[n]);
    function mousse(x0, x1, y, ep) {   // liseré de mousse irrégulier sur le dessus
      ctx.beginPath(); ctx.moveTo(x0, y + 2);
      for (let x = x0; x <= x1; x += 18) ctx.lineTo(x, y - 3 - 4 * Math.abs(Math.sin(x * 0.07)) - 3 * Math.abs(Math.sin(x * 0.23)));
      ctx.lineTo(x1, y + 2); for (let x = x1; x >= x0; x -= 22) ctx.lineTo(x, y + ep * (0.35 + 0.45 * Math.abs(Math.sin(x * 0.051 + 1)))); ctx.closePath();
      const g = ctx.createLinearGradient(0, y - 8, 0, y + ep); g.addColorStop(0, '#7f9a46'); g.addColorStop(0.5, '#4f6a2c'); g.addColorStop(1, 'rgba(40,58,24,0)'); ctx.fillStyle = g; ctx.fill();
    }
    Z.dessinerPlate = function (p) {
      const x0 = cam.sx(p.x0), x1 = cam.sx(p.x1), y = cam.sy(p.y + (p.ecrase || 0) * 0), w = x1 - x0, sol = cam.sy(SOL + 20);
      if (!N.vis(p.x0 - 300, p.x1 + 300) || p.cache) return;
      switch (p.style) {
        case 'tertre': {   // 21 déc. (3) : en forêt, un vrai rocher photo. Son profil (le haut de la pierre) est mesuré une fois :
          // le milieu de la pierre arrive exactement à la hauteur où elle marche ; la mousse est posée sur le vrai bord de la pierre
          const H = sol - y, r = (k) => 0.5 + 0.5 * Math.sin(p.graine * 7.1 + k * 2.3);
          // 21 déc. (4) : on choisit la pierre ET la part de sa largeur sous la plateforme pour que le dessus soit le plus plat possible
          // sous les pieds : le point le plus BAS du dessus (sur la plateforme) est calé à la hauteur de marche, donc jamais de pied dans le vide
          if (!p.roc) { let bd = 1e9; for (const n of (p.roche ? ['dalle cave', 'roche cave 01', 'rocher cave 01', 'dalle cave'] : ['roche mousse 02', 'roche mousse 01', 'rocher mousse', 'roche mousse 03', 'rocher 05', 'rocher 09'])) { const im = N.IMG[n] || (F.IMG && F.IMG[n]); if (!im) continue; const pr = Z.profil(im), T = pr.t.length - 1;
              for (let f = 0.6; f <= 0.85; f += 0.025) { let tA = 0, tB = 1; for (let k = 0; k <= 10; k++) { const u = 0.5 + (k / 10 - 0.5) * f * 0.9, v = pr.t[Math.round(u * T)]; tA = Math.max(tA, v); tB = Math.min(tB, v); }
                if (tA > 0.6) continue; const ww = w / f, hh = (H + 26) / (1 - tA), d = Math.abs(Math.log(hh / (ww * im.height / im.width))) + (tA - tB) * hh / 70 + (n === 'rocher 05' && H < w ? 0.6 : 0);
                if (d < bd) { bd = d; p.roc = n; p.f = f; p.tA = tA; } } } p.mir = r(60) > 0.5; }
          const im = N.IMG[p.roc] || (F.IMG && F.IMG[p.roc]);
          if (im) {
            const pr = Z.profil(im), f = p.f || 0.72, tA = p.tA === undefined ? pr.moy : p.tA, ww = w / f, hh = (sol + 26 - y) / (1 - tA), left = x0 - (1 - f) / 2 * ww, top = y - tA * hh;
            ctx.save(); if (p.mir) { ctx.translate(x0 + w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(x0 + w / 2), 0); }
            Z.dessinerFiltre(ctx, im, p.roche ? 'brightness(0.72) saturate(0.85)' : 'brightness(0.82) saturate(0.9)', left, top, ww, hh); ctx.restore();
            const t = !p.roche && N.IMG['touffe mousse'];   // quelques touffes de mousse posées sur le vrai bord de la pierre
            if (t) for (let i = 0; i < 2 + Math.floor(w / 220); i++) { const u = 0.2 + 0.6 * ((i + 0.3 + 0.4 * r(i + 90)) / (2 + Math.floor(w / 220))), uu = p.mir ? 1 - u : u, yy = top + pr.t[Math.min(pr.t.length - 1, Math.round(uu * (pr.t.length - 1)))] * hh, th = 34 + 22 * r(i + 31), tw = th * t.width / t.height; ctx.drawImage(t, left + u * ww - tw / 2, yy - th * 0.55, tw, th); }
          }
          const base = (cam.y + sol - cam.oy); if (p.roche) break;
          N.poser(r(51) > 0.5 ? 'roche herbe 02' : 'fougere touffe 01', p.x0 - 60, base + 16, Math.min(140, H * 0.3), { sombre: 0.25, miroir: true });
          N.poser(r(52) > 0.5 ? 'fougere touffe 01' : 'roche herbe 01', p.x1 + 60, base + 18, Math.min(140, H * 0.32), { sombre: 0.2 });
          break;
        }
        case 'tertre-roche': {   // 21 déc. : affleurement rocheux naturel (photo de roche, strates, lumière par le haut, terre et mousse sur le dessus,
          // pierres et fougères au pied) ; plus de flancs plats « en carton » ni de touffes collées en l'air sur les côtés
          const H = sol - y, ev = Math.min(120, H * 0.18), r = (k) => 0.5 + 0.5 * Math.sin(p.graine * 7.1 + k * 2.3), N2 = 14;
          const bordG = [], bordD = [];
          for (let i = 0; i <= N2; i++) { const u = i / N2, yy = y + 8 + (H - 8) * u, bosse = Math.sin(u * Math.PI * 2.2 + r(i) * 2) * 10 + (r(i * 2 + 1) - 0.5) * 26;
            bordG.push([x0 + 6 - ev * Math.pow(u, 1.6) - Math.max(0, bosse), yy]); bordD.push([x1 - 6 + ev * Math.pow(u, 1.6) + Math.max(0, (r(i * 3 + 7) - 0.5) * 26 + Math.sin(u * 7 + 1) * 10), yy]); }
          ctx.save(); ctx.beginPath(); ctx.moveTo(x0 + 18, y - 4);
          for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; ctx.lineTo(x0 + 18 + (w - 36) * u, y - 4 - 6 * r(i + 40)); }
          ctx.lineTo(x1 - 18, y - 4); for (const [a2, b2] of bordD) ctx.lineTo(a2, b2); for (let i = bordG.length - 1; i >= 0; i--) ctx.lineTo(bordG[i][0], bordG[i][1]); ctx.closePath();
          ctx.fillStyle = Z.motif(p.roche ? 'tex roche sombre' : 'tex roche grise', p.roche ? 0.3 : 0.18, 0.55); ctx.fill(); ctx.clip();
          ctx.globalAlpha = 0.45; ctx.fillStyle = Z.motif('tex roche sombre', 0.25, 0.5); ctx.fillRect(x0 - ev, y + H * 0.45, w + 2 * ev, H); ctx.globalAlpha = 1;
          if (!p.roche) { ctx.globalAlpha = 0.85; ctx.fillStyle = Z.motif('tex litiere', 0.15, 0.5); ctx.fillRect(x0 - ev, y - 10, w + 2 * ev, Math.min(70, H * 0.22)); ctx.globalAlpha = 1;
            const gt = ctx.createLinearGradient(0, y + Math.min(70, H * 0.22) - 30, 0, y + Math.min(70, H * 0.22) + 10); gt.addColorStop(0, 'rgba(0,0,0,0)'); gt.addColorStop(1, 'rgba(20,16,10,0.35)'); ctx.fillStyle = gt; ctx.fillRect(x0 - ev, y, w + 2 * ev, Math.min(70, H * 0.22) + 12); }
          // strates : de longues fissures presque horizontales
          ctx.strokeStyle = 'rgba(10,10,8,0.35)'; ctx.lineCap = 'round';
          for (let i = 0; i < 2 + Math.floor(H / 160); i++) { const yy = y + 60 + (H - 90) * ((i + 0.5 + (r(i + 11) - 0.5) * 0.5) / (2 + Math.floor(H / 160))); ctx.lineWidth = 2 + 3 * r(i + 5); ctx.beginPath(); ctx.moveTo(x0 - ev, yy); ctx.bezierCurveTo(x0 + w * 0.3, yy + 18 * (r(i) - 0.5), x0 + w * 0.6, yy - 16 * (r(i + 3) - 0.5), x1 + ev, yy + 10 * (r(i + 6) - 0.5)); ctx.stroke(); }
          // lumière : claire en haut, sombre au pied, bords dans l'ombre
          let g = ctx.createLinearGradient(0, y, 0, sol); g.addColorStop(0, 'rgba(255,240,200,0.16)'); g.addColorStop(0.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,8,4,0.62)'); ctx.fillStyle = g; ctx.fillRect(x0 - ev - 30, y - 10, w + 2 * ev + 60, H + 40);
          g = ctx.createLinearGradient(x0 - ev, 0, x1 + ev, 0); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.2, 'rgba(0,0,0,0)'); g.addColorStop(0.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(x0 - ev - 30, y - 10, w + 2 * ev + 60, H + 40);
          if (!p.roche) { ctx.strokeStyle = 'rgba(52,36,22,0.8)'; for (let i = 0; i < 2 + Math.floor(w / 220); i++) { const rx = x0 + w * (0.12 + 0.76 * r(i * 3)), ry = y + Math.min(60, H * 0.2); ctx.lineWidth = 3 + 4 * r(i); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.bezierCurveTo(rx + 30 * (r(i + 9) - 0.5), ry + 50, rx - 20 * (r(i + 2) - 0.5), ry + 90, rx + 26 * (r(i + 4) - 0.5), ry + 120 + 60 * r(i + 8)); ctx.stroke(); } }   // racines qui pendent de la terre du dessus
          ctx.restore();
          // le dessus : une frange de mousse et d'herbe qui déborde un peu (posée sur le bord, pas en l'air)
          if (!p.roche) { const t = N.IMG['touffe mousse']; if (t) for (let xx = x0 - 6, i = 0; xx < x1 + 6; xx += 95 + 40 * r(i + 30), i++) { const th = 46 + 26 * r(i + 31), tw = th * t.width / t.height; ctx.drawImage(t, xx - tw / 2, y - th * 0.62, tw, th); } }
          else { const t = N.IMG['dalle schiste']; if (t) ctx.drawImage(t, x0 - 20, y - 16, w + 40, Math.max(40, (w + 40) * t.height / t.width * 0.6)); }
          // le pied : pierres moussues et fougères qui l'ancrent dans le sol
          const base = (cam.y + sol - cam.oy);
          N.poser(r(51) > 0.5 ? 'roche herbe 02' : 'rocher mousse', p.x0 - ev * 0.6, base + 16, Math.min(150, H * 0.32), { sombre: 0.25, miroir: true });
          N.poser(r(52) > 0.5 ? 'fougere touffe 01' : 'roche herbe 01', p.x1 + ev * 0.6, base + 18, Math.min(150, H * 0.34), { sombre: 0.2 });
          if (w > 380) N.poser('touffe mousse', (p.x0 + p.x1) / 2 + (r(53) - 0.5) * w * 0.4, base + 14, 70, { sombre: 0.25 });
          break;
        }
        case 'tronc': case 'branche': case 'rondin': {
          const n = TRONCS[(p.k || 0) % TRONCS.length], im = F.IMG[n]; if (!im) break; const hh = p.style === 'rondin' ? 100 : p.style === 'branche' ? 92 : 118;
          if (p.style !== 'rondin' && sol - y > 60) {   // ce qui le porte : une souche haute, ou un arbre mort
            const sn = p.style === 'branche' ? 'arbre mort 0' + (1 + (p.k || 0) % 3) : SOUCHES[(p.k || 0) % SOUCHES.length];
            if (p.style === 'branche') N.poser(sn, p.x0 + 40, SOL + 30, (SOL - p.y) + 520, { sombre: 0.25 });
            else N.poser(sn, (p.x0 + p.x1) / 2 + ((p.k || 0) % 2 ? -60 : 60), SOL + 24, SOL - p.y + 70, { sombre: 0.15 });
          }
          const im2 = p.style === 'rondin' && N.IMG['tronc mousse 01'] ? N.IMG['tronc mousse 01'] : im; ctx.drawImage(im2, 0, 0, im2.width, im2.height, x0 - 30, y - hh * 0.22, w + 60, p.style === 'rondin' ? hh * 1.25 : hh);
          if (p.style === 'branche') N.poser('buisson 05', p.x1 - 40, p.y + 10, 150, {});
          break;
        }
        case 'corniche': {
          ctx.beginPath(); ctx.moveTo(x0, y);
          ctx.lineTo(x1, y); ctx.lineTo(x1 - 20, y + 50); for (let x = x1 - 20; x > x0 + 20; x -= 40) ctx.lineTo(x, y + 60 + 50 * Math.abs(Math.sin(x * 0.03)) + 30 * Math.abs(Math.sin(x * 0.11))); ctx.lineTo(x0 + 20, y + 50); ctx.closePath();
          ctx.fillStyle = Z.motif('tex roche sombre', 0.35); ctx.fill();
          const g = ctx.createLinearGradient(0, y, 0, y + 140); g.addColorStop(0, 'rgba(220,210,190,0.16)'); g.addColorStop(0.15, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fill();
          ctx.strokeStyle = 'rgba(230,220,200,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 4, y + 2); ctx.lineTo(x1 - 4, y + 2); ctx.stroke();
          break;
        }
        case 'echafaudage': {
          const pl = N.IMG['planche 0' + (1 + (p.k || 0) % 3)], po = N.IMG['poutre 0' + (1 + (p.k || 0) % 3)];
          if (po) for (const xx of [x0 + 26, x1 - 26]) ctx.drawImage(po, xx - 22, y + 10, 44, sol - y);
          if (pl) ctx.drawImage(pl, x0 - 16, y - 12, w + 32, 54);
          ctx.strokeStyle = 'rgba(40,26,14,0.8)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0 + 26, y + 40); ctx.lineTo(x1 - 26, sol - 40); ctx.stroke();
          break;
        }
        case 'pierre': {   // 22 déc. : la pierre sort vraiment de l'eau (avant, elle flottait au-dessus) ; son pied est coupé par la surface, avec son reflet et un rond
          const nom = ['rocher mousse', 'roche mousse 03'][(p.k || 0) % 2], t = Z.trouEn((p.x0 + p.x1) / 2), yn = t ? Z.niveauEau(t) : SOL + 70, xm = (p.x0 + p.x1) / 2, yw = cam.sy(yn + 4);
          ctx.save(); ctx.beginPath(); ctx.rect(-50, -4000, N.W / cam.z + 100, yw + 4000); ctx.clip(); N.poser(nom, xm, yn + 70, yn + 70 - p.y + 14, { sombre: 0.12, ombre: false }); ctx.restore();
          ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = 'rgba(8,12,8,0.8)'; ctx.beginPath(); ctx.ellipse(cam.sx(xm), yw + 5, w * 0.62, 9, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(215,225,195,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cam.sx(xm), yw + 4, w * (0.62 + 0.03 * Math.sin(N.temps * 2 + xm)), 10, 0, 0.1, 3.04); ctx.stroke(); ctx.restore();
          if (Math.random() < 0.01) N.EAU.rond(xm, yn, 0.4); break; }
      }
    };
    Z.dessinerBloc = function (p) {
      if (!N.vis(p.x0 - 400, p.x1 + 400) || p.cache) return;
      N.ombre(cam.sx(p.cx), cam.sy(SOL), (p.x1 - p.x0) * 1.5, 0.85);
      N.poser(p.nom, p.cx, SOL + p.hi * 0.12, p.hi, { sombre: p.sombre });
    };
    // ---------------------------------------------------------- images posées sur les plans
    /** plan du fond : défilement plus lent (parallaxe p), voilées par la brume de la forêt */
    const VOILEES = new Map(), TALUS = new Map();
    function talus(graine, p) {
      const cle = graine + '|' + p; if (TALUS.has(cle)) return TALUS.get(cle);
      let sg = 7; for (const ch of cle) sg = (sg * 31 + ch.charCodeAt(0)) >>> 0; const rs = () => { sg = (sg + 0x6D2B79F5) >>> 0; let q = Math.imul(sg ^ (sg >>> 15), 1 | sg); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
      const c = toile(1100, 210), g = c.getContext('2d'), noms = ['roche mousse 03', 'buisson 05', 'fougere touffe 01', 'roche mousse 01', 'fougere 02', 'buisson 06', 'touffe mousse', 'roche herbe 02', 'fougere 03'];
      const L = []; for (let i = 0; i < 26; i++) { const u = (i + rs()) / 26, k = Math.sin(Math.PI * Math.min(1, Math.max(0.04, u))); L.push({ x: 40 + u * 1020, y: 196 - rs() * 34 * k, hh: (34 + rs() * 74) * (0.45 + 0.55 * k), n: noms[Math.floor(rs() * noms.length)], m: rs() < 0.5 }); }
      L.sort((a, b) => a.y - b.y); g.fillStyle = '#2c3520'; g.beginPath(); g.ellipse(550, 206, 520, 44, 0, 0, 7); g.fill();
      for (const o2 of L) { const im = N.IMG[o2.n] || F.IMG[o2.n]; if (!im) continue; const ww = o2.hh * im.width / im.height; g.save(); g.translate(o2.x, o2.y); if (o2.m) g.scale(-1, 1); g.drawImage(im, -ww / 2, -o2.hh * 0.9, ww, o2.hh); g.restore(); }
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#16241a'; g.globalAlpha = 0.3; g.fillRect(0, 0, 1100, 210); g.fillStyle = o.brume || '#bfc9a3'; g.globalAlpha = (1 - p) * 0.75 + 0.04; g.fillRect(0, 0, 1100, 210); g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-out'; const gb = g.createLinearGradient(0, 150, 0, 210); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gb; g.fillRect(0, 150, 1100, 60);
      TALUS.set(cle, c); return c;
    }
    Z.dessinerFond = function () {
      const A = F.IMG && N.decorForet ? null : null; void A;
      for (const im0 of Z.fond) {
        const im = N.IMG[im0.nom] || F.IMG[im0.nom]; if (!im) continue; const p = im0.p || 0.7, hh = im0.h * (0.55 + 0.45 * p), w = hh * im.width / im.height;
        const x = N.W / 2 + (im0.x - N.W / 2 - cam.x) * p, yb = SOL + 10 - (1 - p) * 120;   // x de l'objet = là où elle est quand il passe au milieu de l'écran
        if (x + w < -200 || x - w > N.W / cam.z + 200) continue;
        const cle = im0.nom + '|' + p + '|' + (im0.sombre || 0);
        if (!VOILEES.has(cle)) { const c = toile(im.width / 2, im.height / 2), g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.brume || '#bfc9a3'; g.globalAlpha = (1 - p) * 0.9 + 0.05; g.fillRect(0, 0, c.width, c.height); if (im0.sombre) { g.globalAlpha = im0.sombre; g.fillStyle = '#16241a'; g.fillRect(0, 0, c.width, c.height); } VOILEES.set(cle, c); }
        ctx.drawImage(VOILEES.get(cle), x - w / 2, yb - hh, w, hh);
        // 22 déc. (2) : au pied, un talus de pierres, de buissons et de fougères, à la distance de la ruine : elle est posée, plus suspendue dans la brume
        { const T = talus(im0.nom, p); const wt = w * 1.36, ht = wt * T.height / T.width; ctx.drawImage(T, x - wt / 2, yb + 34 - ht, wt, ht); }
        Z.brumeTache(x, yb + 20, w * 1.5, 170, 0.3);   // 20 déc. : le pied de la ruine se fond dans la brume, elle ne flotte plus
      }
    };
    Z.dessinerArriere = function () {
      for (const im of Z.arriere) N.poser(im.nom, im.x, SOL - (im.recul || 0) + (im.y || 0), im.h, { sombre: im.sombre, miroir: im.miroir, rot: im.rot });
    };
    Z.dessinerDevant = function () { for (const im of Z.devant) N.poser(im.nom, im.x, SOL + 30, im.h, { miroir: im.miroir, rot: im.rot, sombre: im.sombre }); };
    Z.dessinerLanternes = function () {
      for (const l of Z.lanternes) {
        if (!N.vis(l.x - 400, l.x + 400)) continue;
        const r = N.poser(l.nom, l.x, l.y ? SOL - l.y : SOL + 14, l.h, {}); if (!r) continue;
        const f = 0.85 + 0.15 * Math.sin(N.temps * 7 + l.ph) * Math.sin(N.temps * 3.1 + l.ph);
        // 22 déc. : la lueur est centrée sur chaque lanterne (elle flottait entre les deux)
        for (const [u, v] of l.mine ? [[0.5, 0.62]] : l.nom.endsWith('01') ? [[0.21, 0.23], [0.74, 0.52]] : [[0.7, 0.46]]) {
          const lx = r[0] + r[2] * u, ly = r[1] + r[3] * v, R2 = (l.mine ? 260 : 200) * f;
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, R2); g.addColorStop(0, 'rgba(255,190,90,0.5)'); g.addColorStop(0.3, 'rgba(255,150,60,0.19)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(lx - R2, ly - R2, R2 * 2, R2 * 2); ctx.restore();
          if (Z.sombre) N.LUM.ajouter(lx * cam.z, ly * cam.z, 760 * f * cam.z, 0.85, 'rgba(255,160,70,0.35)');
        }
      }
    };
    /** boue : flaques de terre mouillée qui luisent ; flaques d'eau qui reflètent la lumière */
    Z.dessinerSolHumide = function () {
      for (const b of Z.boues) {   // 22 déc. : la boue se fond dans le sol (l'ovale à bord net faisait une planche)
        if (!N.vis(b.x0 - 80, b.x1 + 80)) continue; const L = b.x1 - b.x0 + 160, HB = 150;
        if (!b.toile) {
          b.toile = toile(Math.round(L / 2), HB / 2); const g = b.toile.getContext('2d'), tex = N.IMG['tex boue']; g.scale(0.5, 0.5);
          if (tex) { const q = g.createPattern(tex, 'repeat'); q.setTransform(new DOMMatrix([0.4, 0, 0, 0.18, 0, 0])); g.fillStyle = q; g.fillRect(0, 0, L, HB); }
          g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6b5a42'; g.fillRect(0, 0, L, HB); g.globalCompositeOperation = 'destination-in';
          const m = toile(Math.round(L / 4), Math.round(HB / 4)), gm = m.getContext('2d'); let sg = Math.round(b.x0); const rs = () => ((sg = (sg * 16807) % 2147483647) / 2147483647); gm.scale(0.25, 0.25);
          for (let x = 90; x < L - 60; x += 34) { const k = Math.sin(Math.PI * Math.min(1, Math.max(0.02, (x - 40) / (L - 80)))), rx = 60 + rs() * 70, ry = (14 + rs() * 16) * (0.5 + 0.5 * Math.sqrt(k)), y = 62 + (rs() - 0.5) * 30 * k; gm.save(); gm.translate(x, y); gm.scale(1, ry / rx); const gr = gm.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gm.fillStyle = gr; gm.fillRect(-rx, -rx, rx * 2, rx * 2); gm.restore(); }
          g.drawImage(m, 0, 0, L, HB);
        }
        const x0 = cam.sx(b.x0 - 80), y = cam.sy(SOL - 34); ctx.drawImage(b.toile, x0, y, L, HB);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.13 + 0.05 * Math.sin(N.temps * 1.3); ctx.translate(x0 + L / 2 - 80, y + 58); ctx.scale(1, 0.1);   // reflet mouillé
        const R3 = L * 0.34, g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, R3); g2.addColorStop(0, 'rgba(220,230,200,1)'); g2.addColorStop(1, 'rgba(220,230,200,0)'); ctx.fillStyle = g2; ctx.fillRect(-R3, -R3, R3 * 2, R3 * 2); ctx.restore();
      }
      for (const f of Z.flaques) if (N.vis(f.x - f.w, f.x + f.w)) N.EAU.flaque(cam.sx(f.x), cam.sy(SOL + 8), f.w, N.temps, { ph: f.ph, ciel: o.cielEau, couleur: o.couleurFlaque });
    };
    // ---------------------------------------------------------- trous : ravin, gouffre, marais, mare
    const BRUME = toile(256, 128); { const g = BRUME.getContext('2d'); g.scale(1, 0.5); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
    // 21 déc. : un filtre (assombrir, désaturer, flouter) est calculé UNE fois par image et mis en cache.
    // ctx.filter à chaque image coûte très cher (c'était la cause des saccades de la clairière des cerfs).
    const FILTRES = new WeakMap();
    Z.filtre = (im, f) => {
      if (!im || !f || f === 'none') return im; let m = FILTRES.get(im); if (!m) { m = new Map(); FILTRES.set(im, m); }
      let c = m.get(f); if (c) return c;
      const pad = /blur/.test(f) ? 12 : 0; c = document.createElement('canvas'); c.width = im.width + pad * 2; c.height = im.height + pad * 2; c.pad = pad;
      const g = c.getContext('2d'); g.filter = f; g.drawImage(im, pad, pad); m.set(f, c); return c;
    };
    // dessine une image filtrée (en cache) à la place exacte où drawImage(im, x, y, w, h) l'aurait mise
    // 21 déc. : profil du haut d'une image (pour poser une plateforme sur le vrai bord d'un rocher) : t[u] = hauteur relative du premier pixel opaque
    const PROFILS = new WeakMap();
    Z.profil = (im) => { let p = PROFILS.get(im); if (p) return p; const W2 = 80, H2 = Math.max(8, Math.round(80 * im.height / im.width)), c = document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d'); g.drawImage(im, 0, 0, W2, H2);
      const d = g.getImageData(0, 0, W2, H2).data, t = []; for (let x = 0; x < W2; x++) { let y = 0; while (y < H2 && d[(y * W2 + x) * 4 + 3] < 60) y++; t.push(y / H2); }
      let s2 = 0, n = 0; for (let x = Math.round(W2 * 0.2); x < Math.round(W2 * 0.8); x++) { s2 += t[x]; n++; } p = { t, moy: s2 / n }; PROFILS.set(im, p); return p; };
    // 21 déc. : un massif rocheux (falaise, paroi de ravin) peint UNE fois : des dizaines de vraies roches photo serrées les unes
    // contre les autres dans la forme voulue, sur un fond de roche, éclairé par le haut, mousse sur le dessus. Puis recopié à chaque image.
    const MASSIFS = {};
    Z.massif = (cle, pts, o = {}) => {
      if (MASSIFS[cle]) return MASSIFS[cle];
      const R = 0.5; let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const [x, y] of pts) { xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y); }
      const mg = o.bord ? (o.taille || 360) * 0.5 : 40; xa -= mg; xb += mg; ya -= mg; yb += 40;
      const c = document.createElement('canvas'); c.width = Math.ceil((xb - xa) * R); c.height = Math.ceil((yb - ya) * R); const g = c.getContext('2d');
      const X = (x) => (x - xa) * R, Y = (y) => (y - ya) * R, chemin = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); };
      g.save(); chemin(); g.clip();
      const tex = N.IMG['tex roche sombre']; if (tex) { const pat = g.createPattern(tex, 'repeat'); pat.setTransform(new DOMMatrix([0.35, 0, 0, 0.35, 0, 0])); g.fillStyle = pat; g.fillRect(0, 0, c.width, c.height); }
      g.fillStyle = 'rgba(20,22,18,0.45)'; g.fillRect(0, 0, c.width, c.height);
      const noms = ['roche cave 01', 'roche cave 02', 'roche cave 03', 'roche cave 04', 'roche cave 05', 'roche cave 06', 'roche cave 07', 'roche cave 08', 'roche cave 09', 'roche cave 10', 'roche cave 11', 'roche cave 12', 'rocher cave 01'].filter(n => N.IMG[n]);
      let sg = (o.graine || 9191) >>> 0; const rs = () => { sg = (sg + 0x6D2B79F5) >>> 0; let t = Math.imul(sg ^ (sg >>> 15), 1 | sg); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, lum = o.lum || 0.78;
      if (noms.length) for (let y = yb + 80; y > ya - 120; y -= 150 + rs() * 70) for (let x = xa - 150 + rs() * 120; x < xb + 150; x += 190 + rs() * 140) {
        const im = N.IMG[noms[Math.floor(rs() * noms.length)]], hh = (o.taille || 360) * (0.7 + rs() * 0.7), ww = hh * im.width / im.height;
        g.save(); g.translate(X(x), Y(y)); g.rotate((rs() - 0.5) * 0.5); if (rs() < 0.5) g.scale(-1, 1); g.filter = `brightness(${(lum * (0.8 + rs() * 0.35)).toFixed(2)}) sepia(0.18) saturate(0.85)`; g.drawImage(im, -ww * R / 2, -hh * R * 0.6, ww * R, hh * R); g.restore();
      }
      g.filter = 'none';
      // mousse et herbe sèche sur le haut, lumière par le haut, ombre en bas
      const herbe = N.IMG['tex herbe seche'] || (F && F.IMG['sol mousse']); if (herbe && o.mousse !== false) { const pat = g.createPattern(herbe, 'repeat'); pat.setTransform(new DOMMatrix([0.4, 0, 0, 0.4, 0, 0])); const gm = g.createLinearGradient(0, 0, 0, c.height * 0.45); gm.addColorStop(0, 'rgba(0,0,0,1)'); gm.addColorStop(1, 'rgba(0,0,0,0)');
        const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; const g2 = c2.getContext('2d'); g2.fillStyle = pat; g2.fillRect(0, 0, c.width, c.height); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = 'rgba(90,120,50,1)'; g2.fillRect(0, 0, c.width, c.height); g2.globalCompositeOperation = 'destination-in'; g2.fillStyle = gm; g2.fillRect(0, 0, c.width, c.height);
        g.globalAlpha = o.mousse || 0.55; g.drawImage(c2, 0, 0); g.globalAlpha = 1; }
      const gl = g.createLinearGradient(0, 0, 0, c.height); gl.addColorStop(0, 'rgba(255,240,200,0.14)'); gl.addColorStop(0.4, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(4,6,4,' + (o.ombre || 0.6) + ')'); g.fillStyle = gl; g.fillRect(0, 0, c.width, c.height);
      g.restore();
      // le bord : une ombre douce à l'intérieur du contour (le relief)
      g.save(); chemin(); g.clip(); g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 18; g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,0.5)'; chemin(); g.stroke(); g.restore();
      // le contour : de vraies roches posées À CHEVAL sur le bord, pour que la silhouette soit cassée et non une droite
      if (o.bord && noms.length) for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, by - ay), pas = (o.taille || 360) * 0.42;
        for (let d = rs() * pas; d < L; d += pas * (0.7 + rs() * 0.5)) {
          const x = ax + (bx - ax) * d / L, y = ay + (by - ay) * d / L; if (y > o.bord || y < (o.bordMin === undefined ? -1e9 : o.bordMin)) continue;
          const im = N.IMG[noms[Math.floor(rs() * noms.length)]], hh = (o.taille || 360) * (0.45 + rs() * 0.4), ww = hh * im.width / im.height, v = 1 - Math.max(0, Math.min(1, (y - ya) / (yb - ya)));
          g.save(); g.translate(X(x), Y(y)); g.rotate((rs() - 0.5) * 0.7); if (rs() < 0.5) g.scale(-1, 1); g.filter = `brightness(${(lum * (0.5 + 0.3 * v) * (0.85 + rs() * 0.25)).toFixed(2)}) sepia(0.2) saturate(0.8)`; g.drawImage(im, -ww * R / 2, -hh * R * 0.55, ww * R, hh * R); g.restore();
        }
      }
      g.filter = 'none';
      return (MASSIFS[cle] = { c, xa, ya, R });
    };
    Z.dessinerMassif = (m) => ctx.drawImage(m.c, cam.sx(m.xa), cam.sy(m.ya), m.c.width / m.R, m.c.height / m.R);
    Z.dessinerFiltre = (g, im, f, x, y, w, h) => { const c = Z.filtre(im, f), p = c.pad || 0, kx = w / im.width, ky = h / im.height; g.drawImage(c, x - p * kx, y - p * ky, c.width * kx, c.height * ky); };
    Z.brumeTache = (x, y, w, h, a, couleur) => { ctx.save(); ctx.globalAlpha = a; if (couleur) { ctx.filter = 'none'; } ctx.drawImage(BRUME, x - w / 2, y - h / 2, w, h); ctx.restore(); };
    function paroiMassif(t, cote, largeur) {   // 21 déc. : la paroi d'un trou, en vraies roches (cote 1 : bord gauche du trou, -1 : bord droit)
      const X = cote > 0 ? t.x0 : t.x1, pts = [[X - cote * 80, SOL - 4]];
      for (let y = SOL; y <= SOL + 1500; y += 40) pts.push([X + cote * (largeur * (0.22 + 0.25 * Math.abs(Math.sin(y * 0.013)) + 0.15 * Math.abs(Math.sin(y * 0.041)))), y]);
      pts.push([X - cote * 80, SOL + 1500]);
      Z.dessinerMassif(Z.massif('paroi ' + t.x0 + ' ' + cote, pts, { graine: Math.round(t.x0) + (cote > 0 ? 1 : 2), taille: 260, mousse: 0.35, ombre: 0.85, bord: SOL + 1400 }));
    }
    function paroi(x, y0, y1, cote, largeur) {   // paroi de roche d'un ravin (cote : -1 à gauche du trou, 1 à droite)
      ctx.beginPath(); ctx.moveTo(x, y0 - 10);
      for (let y = y0; y <= y1; y += 30) ctx.lineTo(x + cote * (largeur * (0.2 + 0.25 * Math.abs(Math.sin(y * 0.013)) + 0.15 * Math.abs(Math.sin(y * 0.041)))), y);
      ctx.lineTo(x - cote * 40, y1); ctx.lineTo(x - cote * 40, y0 - 10); ctx.closePath();
      ctx.fillStyle = Z.motif('tex roche grise', 0.3); ctx.fill();
      const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(10,14,10,0.15)'); g.addColorStop(1, 'rgba(5,8,6,0.85)'); ctx.fillStyle = g; ctx.fill();
    }
    Z.dessinerTrous = function () {
      const bas = cam.y + N.H / cam.z + 60;
      for (const t of Z.trous) {
        if (!N.vis(t.x0 - 300, t.x1 + 300)) continue;
        const x0 = cam.sx(t.x0), x1 = cam.sx(t.x1), yh = cam.sy(SOL - 38), yb = cam.sy(bas);   // 21 déc. : le trou commence à la ligne du sol (plus de boîte qui dépasse au-dessus)
        if (t.fond === 'gouffre') {   // 20 déc. : le grand ravin s'ouvre sur le vide, le ciel et une vallée lointaine dans la brume
          // 21 déc. : le vide se fond dans la forêt du fond (plus de bord net « d'aquarium » à hauteur du sol)
          const ybr = cam.sy(SOL + 640), yf = yh - 30; let g = ctx.createLinearGradient(0, yf, 0, ybr);
          g.addColorStop(0, 'rgba(191,201,163,0)'); g.addColorStop(0.15, 'rgba(190,200,165,0.95)'); g.addColorStop(0.5, '#b4c1a6'); g.addColorStop(1, '#6f8274'); ctx.fillStyle = g; ctx.fillRect(x0 - 2, yf, x1 - x0 + 4, yb - yf + 2);
          const lx = x0 + 40, lw = x1 - x0 - 80;   // la vallée : trois rangées d'arbres lointains, de plus en plus voilées
          for (let r = 0; r < 3; r++) { const yr2 = yh + 140 + r * 120, hh2 = 360 - r * 70; for (let i = 0; i < 14; i++) { const xx = lx + ((i + 0.37 * r) / 14) * lw + 30 * Math.sin(i * 3 + r); const n = 'arbre loin ' + String(1 + (i * 7 + r * 3) % 19).padStart(2, '0'), im = F.IMG[n]; if (!im) continue; const ww = hh2 * im.width / im.height; ctx.globalAlpha = 0.35 - r * 0.08; ctx.drawImage(im, xx - ww / 2, yr2 + 200 - hh2, ww, hh2); } }
          ctx.globalAlpha = 1; g = ctx.createLinearGradient(0, yh, 0, ybr); g.addColorStop(0, 'rgba(196,204,172,0.5)'); g.addColorStop(0.6, 'rgba(150,166,140,0.3)'); g.addColorStop(1, 'rgba(50,66,56,0.6)'); ctx.fillStyle = g; ctx.fillRect(x0, yh, x1 - x0, yb - yh);
          { const P = [[t.x0 - 40, SOL - 40]]; for (let x = t.x0; x <= t.x1; x += 70) P.push([x, SOL - 40 - 10 * Math.abs(Math.sin(x * 0.013))]); P.push([t.x1 + 40, SOL - 40]);
            for (let x = t.x1; x >= t.x0; x -= 70) P.push([x, SOL + 120 + 110 * Math.abs(Math.sin(x * 0.0071)) + 60 * Math.abs(Math.sin(x * 0.031))]);
            Z.dessinerMassif(Z.massif('en face ' + t.x0, P, { graine: Math.round(t.x0) + 3, taille: 230, lum: 0.7, mousse: 0.7, ombre: 0.2, bord: SOL + 400, bordMin: SOL + 60 }));
            const gv = ctx.createLinearGradient(0, yh, 0, cam.sy(SOL + 330)); gv.addColorStop(0, 'rgba(190,200,165,0.35)'); gv.addColorStop(1, 'rgba(180,192,160,0.75)'); ctx.fillStyle = gv; ctx.fillRect(x0, yh, x1 - x0, cam.sy(SOL + 330) - yh); }
          // la cascade, sortie de la paroi de gauche, et sa brume
          const xc = x0 + 230, ycb = cam.sy(SOL + 640);
          ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = Z.motif('eau relief', 'rgba(235,248,252,0.4)', 0.25); ctx.fillStyle.setTransform(new DOMMatrix([1, 0, 0, 1, xc, (N.temps * 460) % 256]));
          ctx.beginPath(); ctx.moveTo(xc - 46, yh + 40); ctx.bezierCurveTo(xc - 10, yh + 60, xc + 30, yh + 120, xc + 40, yh + 220); ctx.lineTo(xc + 90, ycb); ctx.lineTo(xc - 70, ycb); ctx.lineTo(xc - 60, yh + 200); ctx.closePath(); ctx.fill();
          ctx.globalCompositeOperation = 'lighter'; const gc = ctx.createLinearGradient(xc - 80, 0, xc + 90, 0); gc.addColorStop(0, 'rgba(210,235,245,0)'); gc.addColorStop(0.5, 'rgba(210,235,245,0.3)'); gc.addColorStop(1, 'rgba(210,235,245,0)'); ctx.fillStyle = gc; ctx.fillRect(xc - 80, yh + 40, 170, ycb - yh);
          ctx.restore(); Z.brumeTache(xc, ycb - 30, 700, 260, 0.6);
          if (Math.random() < 0.5) part.emettre('poussiere', t.x0 + (xc - x0) / cam.z + (Math.random() - 0.5) * 140, SOL + 620, 1, { vitesse: 140, vie: 1.4, taille: 16, couleur: 'rgba(235,245,248,0.6)', gravite: -50 });
          // au fond : la rivière entre les rochers
          const yr = SOL + 640;
          for (let i = 0; i < 7; i++) { const xx = t.x0 + (i + 0.5) / 7 * (t.x1 - t.x0) + Math.sin(i * 7.3) * 160; N.poser(ROCHERS[i % ROCHERS.length], xx, yr + 30, 220 + 120 * Math.abs(Math.sin(i * 3.1)), { sombre: 0.45 }); }
          N.EAU.surface(x0 + 80, x1 - 80, cam.sy(yr), 900, N.temps, { couleur: ['#5d7a80', '#16262a'], ciel: '#c9d6cf', courant: -110, vagues: 3, transparence: 0, eclats: 0.7, fond: 0.6 });
          for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, xx = x0 + u * (x1 - x0) + Math.sin(N.temps * 0.1 + i) * 120; Z.brumeTache(xx, cam.sy(yr - 120 - 80 * Math.sin(i * 2.1)), 900, 300, 0.38, null); }
          paroiMassif(t, 1, 340); paroiMassif(t, -1, 340);
          for (const [xe, c] of [[t.x0, 1], [t.x1, -1]]) for (let k2 = 0; k2 < 3; k2++) N.poser(['touffe mousse', 'roche herbe 02', 'branche mousse 03'][k2], xe + c * (30 + k2 * 70), SOL + 18 + k2 * 6, 70 + 20 * k2, { sombre: 0.15, miroir: c < 0 });
          N.poser('racines mortes', t.x0 + 80, SOL + 300, 340, { sombre: 0.45 }); N.poser('racines mortes', t.x1 - 80, SOL + 280, 300, { sombre: 0.45, miroir: true });
        } else if (t.fond === 'ravin' || t.fond === 'puits') {
          // la paroi d'en face : de la roche qui descend dans la brume (elle défile un peu moins vite)
          Z.dessinerMassif(Z.massif('fond ' + t.x0, [[t.x0 - 60, SOL - 40], [t.x0 + 60, SOL - 46], [(t.x0 + t.x1) / 2, SOL - 34], [t.x1 - 50, SOL - 44], [t.x1 + 60, SOL - 40], [t.x1 + 60, SOL + 1500], [t.x0 - 60, SOL + 1500]], { graine: Math.round(t.x0) + 7, taille: 300, lum: 0.6, mousse: 0.45, ombre: 0.8 }));   // 21 déc. : vraie roche au lieu du gravier
          let g = ctx.createLinearGradient(0, yh, 0, yb); g.addColorStop(0, F ? 'rgba(62,72,48,0.7)' : 'rgba(12,14,16,0.8)'); g.addColorStop(0.18, 'rgba(40,52,40,0.55)'); g.addColorStop(0.6, 'rgba(14,20,16,0.7)'); g.addColorStop(1, t.fond === 'gouffre' ? 'rgba(30,44,40,0.75)' : 'rgba(5,8,6,0.95)');
          ctx.fillStyle = g; ctx.fillRect(x0 - 2, yh, x1 - x0 + 4, yb - yh);
          // strates et fissures
          ctx.strokeStyle = 'rgba(10,14,10,0.35)'; ctx.lineWidth = 3;
          for (let y = yh + 70; y < yb; y += 95) { ctx.beginPath(); for (let x = x0; x <= x1; x += 60) { const yy = y + 14 * Math.sin((x + cam.x * 0.86) * 0.004 + y); if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); } ctx.stroke(); }
          // la végétation au bord d'en face
          if (t.fond !== 'puits' && t.x1 - t.x0 > 520) for (let x = t.x0 + 120; x < t.x1 - 80; x += 340) N.poser(['fougere touffe 01', 'buisson 05', 'fougere 02', 'buisson 06'][Math.floor(x / 340) % 4], x + 60 * Math.sin(x), SOL - 30, 90 + 30 * Math.abs(Math.sin(x * 0.37)), { sombre: 0.2, teinte: (o.brume || '#bfc9a3') });
          if (t.fond === 'gouffre') {   // une cascade qui tombe le long de la paroi
            const xc = cam.sx(t.x0 + (t.x1 - t.x0) * 0.68), ycb = cam.sy(SOL + 640);
            ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = Z.motif('eau relief', 'rgba(230,245,250,0.35)', 0.25); const mt = ctx.fillStyle; mt.setTransform(new DOMMatrix([1, 0, 0, 1, xc, (N.temps * 420) % 256]));
            ctx.beginPath(); ctx.moveTo(xc - 30, yh + 10); ctx.lineTo(xc + 34, yh + 10); ctx.lineTo(xc + 70, ycb); ctx.lineTo(xc - 60, ycb); ctx.closePath(); ctx.fill();
            ctx.globalCompositeOperation = 'lighter'; const gc = ctx.createLinearGradient(xc - 70, 0, xc + 70, 0); gc.addColorStop(0, 'rgba(200,230,240,0)'); gc.addColorStop(0.5, 'rgba(200,230,240,0.28)'); gc.addColorStop(1, 'rgba(200,230,240,0)'); ctx.fillStyle = gc; ctx.fillRect(xc - 70, yh, 140, ycb - yh);
            ctx.restore(); Z.brumeTache(xc, ycb - 20, 520, 220, 0.5);
            if (Math.random() < 0.4) part.emettre('poussiere', t.x0 + (t.x1 - t.x0) * 0.68 + (Math.random() - 0.5) * 120, SOL + 630, 1, { vitesse: 120, vie: 1.2, taille: 14, couleur: 'rgba(230,240,245,0.6)', gravite: -40 });
          }
          if (t.fond === 'gouffre') {
            // tout au fond : la rivière, des rochers, de la brume ; les deux parois s'écartent
            const yr = SOL + 640;
            for (let i = 0; i < 7; i++) { const xx = t.x0 + (i + 0.5) / 7 * (t.x1 - t.x0) + Math.sin(i * 7.3) * 160; N.poser(ROCHERS[i % ROCHERS.length], xx, yr + 30, 260 + 140 * Math.abs(Math.sin(i * 3.1)), { sombre: 0.55 }); }
            N.EAU.surface(x0 + 80, x1 - 80, cam.sy(yr), 900, N.temps, { couleur: ['#46606a', '#0b1418'], ciel: '#9fb6b0', courant: -110, vagues: 3, transparence: 0, eclats: 0.6, fond: 0.6 });
            for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, xx = x0 + u * (x1 - x0) + Math.sin(N.temps * 0.1 + i) * 120; Z.brumeTache(xx, cam.sy(yr - 120 - 80 * Math.sin(i * 2.1)), 900, 300, 0.32, null); }
            paroiMassif(t, 1, 260); paroiMassif(t, -1, 260);
          } else { paroiMassif(t, 1, 110); paroiMassif(t, -1, 110); }
          // racines qui pendent sous les bords ; 20 déc. : bords lisibles, mottes d'herbe qui débordent et ombre franche
          if (t.fond !== 'puits') { N.poser('racines mortes', t.x0 + 60, SOL + 260, 300, { sombre: 0.4 }); N.poser('racines mortes', t.x1 - 60, SOL + 240, 260, { sombre: 0.4, miroir: true });
            const gb = ctx.createLinearGradient(0, cam.sy(SOL - 10), 0, cam.sy(SOL + 160)); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(0.2, 'rgba(0,0,0,0.55)'); gb.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = gb; ctx.fillRect(x0, cam.sy(SOL - 10), x1 - x0, yb - cam.sy(SOL - 10)); }
        } else if (t.fond === 'marais') {   // 20 déc. : une forêt inondée. L'eau s'étend jusqu'au fond, les arbres lointains y plongent ;
          // au milieu, des troncs couchés et des racines à demi noyés ; au fond, une lisière de fougères et de buissons ; berges en photos
          const yw = cam.sy(Z.niveauEau(t)), yz = cam.sy(SOL - 70), L = t.x1 - t.x0;
          let g = ctx.createLinearGradient(0, yz, 0, yw);
          g.addColorStop(0, o.eauLoin || '#aab59a'); g.addColorStop(0.18, '#7c8a66'); g.addColorStop(0.6, '#4a5838'); g.addColorStop(1, '#36432a');
          ctx.fillStyle = g; ctx.fillRect(x0, yz - 2, x1 - x0, yw - yz + 6);
          // reflets des troncs du fond : bandes verticales sombres qui ondulent
          ctx.save(); ctx.globalAlpha = 0.22;
          for (let i = 0; i < L / 230; i++) { const xx = cam.sx(t.x0 + i * 230 + 90 * Math.sin(i * 2.7)) - cam.x * 0.0, w2 = 26 + 30 * Math.abs(Math.sin(i * 1.9)), o2 = Math.sin(N.temps * 0.9 + i) * 4;
            const gg = ctx.createLinearGradient(0, yz, 0, yw); gg.addColorStop(0, 'rgba(30,36,24,0.9)'); gg.addColorStop(1, 'rgba(30,36,24,0)'); ctx.fillStyle = gg; ctx.fillRect(xx + o2, yz, w2, (yw - yz) * 0.8); }
          ctx.restore();
          // reflets de lumière qui glissent sur l'eau dormante (plus serrés vers l'horizon)
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 70; i++) { const u = (i * 0.618) % 1, d = Math.pow((i * 0.377) % 1, 1.7), yy = yz + 8 + (yw - yz - 12) * d, ww = (40 + 160 * d) * (0.6 + u), xx = x0 + ((u * (x1 - x0) + N.temps * (6 + 14 * d)) % Math.max(1, x1 - x0));
            ctx.fillStyle = `rgba(235,240,205,${0.05 + 0.06 * (1 - d)})`; ctx.fillRect(xx, yy, ww, 1.5 + 2 * d); }
          ctx.restore();
          // la lisière d'en face, posée sur l'eau, voilée par la brume
          const LIS = ['fougere touffe 01', 'buisson 05', 'roche herbe 01', 'fougere 03', 'buisson 06', 'souche mousse', 'fougere 02', 'touffe mousse'];
          for (let x = t.x0 + 60, i = 0; x < t.x1 - 40; x += 190, i++) N.poser(LIS[i % LIS.length], x + 50 * Math.sin(i * 2.3), SOL - 52 + 6 * Math.sin(i), 70 + 50 * Math.abs(Math.sin(i * 1.7)), { sombre: 0.42, miroir: i % 2 === 1 });
          for (let i = 0; i < L / 900; i++) Z.brumeTache(cam.sx(t.x0 + (i + 0.5) * 900 + Math.sin(N.temps * 0.07 + i) * 140), yz + 18, 1100, 120, 0.55);
          // au milieu de l'eau : troncs couchés, souches et racines à demi noyés (plus petits et plus voilés au loin)
          const MIL = ['tronc mousse 02', 'racines mortes', 'souche couchee mousse', 'roche mousse 03', 'tronc mousse 02', 'souche mousse', 'racines mortes', 'roche mousse 01'];
          for (let i = 0; i < L / 640; i++) { const d = 0.25 + 0.5 * Math.abs(Math.sin(i * 2.1)), yy = (SOL - 70) + (Z.niveauEau(t) - (SOL - 70)) * d, hh = 70 + 190 * d, nom = MIL[i % MIL.length];
            N.poser(nom, t.x0 + 320 + i * 640 + 160 * Math.sin(i * 3.7), yy + hh * 0.22, hh, { sombre: 0.5 - 0.35 * d, miroir: i % 2 === 0 }); }
          for (let i = 0; i < L / 1100; i++) Z.brumeTache(cam.sx(t.x0 + (i + 0.3) * 1100 + Math.sin(N.temps * 0.1 + i * 2) * 200), cam.sy(SOL + 140), 1300, 160, 0.3);
          // les berges, de chaque côté : la terre descend dans l'eau, racines, souches, fougères et pierres moussues
          for (const [xe, c, X] of [[x0, 1, t.x0], [x1, -1, t.x1]]) {
            ctx.beginPath(); ctx.moveTo(xe - c * 40, yh + 120); ctx.lineTo(xe + c * 10, yh + 128); ctx.bezierCurveTo(xe + c * 90, yh + 220, xe + c * 150, yw - 60, xe + c * 250, yw + 20); ctx.lineTo(xe - c * 40, yw + 60); ctx.closePath();
            ctx.fillStyle = Z.motif('tex litiere', 0.4); ctx.fill(); g = ctx.createLinearGradient(0, yh + 120, 0, yw + 40); g.addColorStop(0, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(10,14,6,0.75)'); ctx.fillStyle = g; ctx.fill();
            N.poser('racines mortes', X + c * 70, Z.niveauEau(t) + 30, 300, { sombre: 0.3, miroir: c < 0 });
            N.poser('souche mousse', X + c * 140, Z.niveauEau(t) - 30, 190, { sombre: 0.22, miroir: c < 0 });
            N.poser('roche herbe 01', X + c * 30, SOL + 40, 150, { sombre: 0.15, miroir: c < 0 });
            N.poser('fougere touffe 01', X - c * 10, SOL + 18, 120, { sombre: 0.1, miroir: c > 0 });
            N.poser('roche mousse 02', X + c * 230, Z.niveauEau(t) + 26, 110, { sombre: 0.35 });
          }
        } else if (t.fond === 'mare') {   // une mare : berges de boue en pente, l'eau un peu plus bas que le chemin
          const yw = cam.sy(Z.niveauEau(t)), yt = cam.sy(SOL - 40);
          ctx.save(); ctx.beginPath(); ctx.moveTo(x0, yw + 60); for (let x = t.x0; x <= t.x1 + 1; x += 40) ctx.lineTo(cam.sx(x), cam.sy(SOL - 34 + 7 * Math.sin(x * 0.03) + 4 * Math.sin(x * 0.11))); ctx.lineTo(x1, yw + 60); ctx.closePath(); ctx.clip();
          ctx.fillStyle = Z.motif('tex boue', 0.2, 0.5, 0.92); ctx.fillRect(x0, yt - 20, x1 - x0, yw - yt + 80);
          let g = ctx.createLinearGradient(0, yt, 0, yw); g.addColorStop(0, 'rgba(50,56,36,0.45)'); g.addColorStop(1, 'rgba(12,18,10,0.9)'); ctx.fillStyle = g; ctx.fillRect(x0, yt - 20, x1 - x0, yw - yt + 80); ctx.restore();   // 21 déc. : berge d'en face en boue sombre (plus de bande pâle)
          for (let x = t.x0 + 90; x < t.x1 - 60; x += 170) N.poser(['fougere touffe 01', 'roche herbe 02', 'touffe mousse', 'fougere 02'][Math.floor(x / 170) % 4], x + 40 * Math.sin(x), SOL - 30, 70 + 40 * Math.abs(Math.sin(x * 0.3)), { sombre: 0.35 });
          for (const [xe, c] of [[x0, 1], [x1, -1]]) { ctx.beginPath(); ctx.moveTo(xe - c * 20, yt - 6); ctx.quadraticCurveTo(xe + c * 60, yt + 10, xe + c * 120, yw + 30); ctx.lineTo(xe - c * 20, yw + 40); ctx.closePath(); ctx.fillStyle = Z.motif('tex boue', 0.35); ctx.fill(); }
          for (const [xe, c] of [[t.x0, 1], [t.x1, -1]]) { const yn = Z.niveauEau(t); N.poser('roche mousse 03', xe + c * 190, yn + 46, 104, { sombre: 0.35, miroir: c < 0 }); N.poser('racines mortes', xe + c * 250, yn + 26, 130, { sombre: 0.45, miroir: c < 0 }); }   // 22 déc. : posées avant l'eau, qui cache leur pied
          // 21 déc. : plus de roseaux en traits (ils faisaient une règle graduée)
        }
      }
    };
    // 22 déc. : les bords d'un ravin, dessinés APRÈS le sol, à cheval sur la coupe : de vraies roches qui sortent de la terre, racines, mousse.
    // Peints une fois par bord, puis recopiés (avant, la bande de sol s'arrêtait net et le ravin avait l'air d'un rectangle noir).
    const BORDS = {};
    function bordRavin(t, cote) {
      const cle = t.x0 + ' ' + cote; if (BORDS[cle]) return BORDS[cle];
      const R = 0.8, LB = 460, HB = 1100, X0 = 230, Y0 = 90, c = toile(Math.round(LB * R), Math.round(HB * R)), g = c.getContext('2d'); g.scale(R, R); g.imageSmoothingQuality = 'high';
      let sg = (Math.round(t.x0) * 7 + (cote > 0 ? 11 : 29)) >>> 0; const rs = () => { sg = (sg + 0x6D2B79F5) >>> 0; let q = Math.imul(sg ^ (sg >>> 15), 1 | sg); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
      const img = (n, x, y, hh, o2 = {}) => { const im = N.IMG[n]; if (!im) return; const ww = hh * im.width / im.height; g.save(); g.translate(x, y); if (o2.r) g.rotate(o2.r); if (o2.m) g.scale(-1, 1); g.filter = o2.f || 'none'; g.drawImage(im, -ww / 2, -hh * (o2.p === undefined ? 1 : o2.p), ww, hh); g.restore(); };
      const ROC = ['roche cave 01', 'rocher cave 01', 'roche cave 02', 'roche cave 03', 'roche cave 05', 'roche cave 06', 'roche cave 11', 'roche cave 07'].filter(n => N.IMG[n]);
      const kr = Math.max(0.5, Math.min(1, (t.x1 - t.x0) / 620));   // un petit ravin a de petites roches : il reste ouvert
      // du bas vers le haut : la pile de roches ; plus on descend, plus c'est sombre
      for (let y = HB + 60; y > Y0 + 60; y -= (44 + rs() * 26) * kr) { const p = 1 - Math.min(1, (y - Y0) / 700), hh = (130 + rs() * 90) * kr, lum = 0.34 + 0.75 * p * p; img(ROC[Math.floor(rs() * ROC.length)], X0 - cote * (rs() * 46 - 12), y, hh, { r: (rs() - 0.5) * 0.5, m: rs() < 0.5, f: `brightness(${lum.toFixed(2)}) sepia(0.32) saturate(0.9)`, p: 0.6 }); }
      // en haut : pierres du sol et mottes moussues qui débordent au-dessus du vide
      if (t.fond !== 'puits') {
        img('touffe mousse', X0 - cote * 20, Y0 + 4, 64, { f: 'brightness(0.55) saturate(0.65)', m: cote > 0 }); img('roche mousse 03', X0 - cote * 12, Y0 + 52, 84, { f: 'brightness(0.7) saturate(0.85)', m: cote < 0 });
        img('roche mousse 01', X0 - cote * 46, Y0 + 92, 88, { f: 'brightness(0.66) saturate(0.8)', m: cote > 0 }); img('roche herbe 02', X0 - cote * 84, Y0 + 40, 50, { f: 'brightness(0.62) saturate(0.7)', m: cote < 0 });
      } else { img('roche cave 06', X0 - cote * 14, Y0 + 40, 90, { f: 'brightness(0.8) sepia(0.2)', m: cote < 0 }); img('roche cave 03', X0 - cote * 60, Y0 + 60, 80, { f: 'brightness(0.75) sepia(0.2)', m: cote > 0 }); }
      g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, Y0 + 60, 0, HB); gr.addColorStop(0, 'rgba(8,8,5,0)'); gr.addColorStop(0.55, 'rgba(8,8,5,0.6)'); gr.addColorStop(1, 'rgba(6,6,4,0.96)'); g.fillStyle = gr; g.fillRect(0, 0, LB, HB);
      // côté terre, les roches se fondent dans le sol
      g.globalCompositeOperation = 'destination-out'; const gx = g.createLinearGradient(X0 - cote * 190, 0, X0 - cote * 60, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gx; g.fillRect(cote > 0 ? 0 : X0, 0, cote > 0 ? X0 : LB - X0, HB);
      return (BORDS[cle] = { c, x: (cote > 0 ? t.x0 : t.x1) - X0, y: SOL - Y0, w: LB, h: HB });
    }
    Z.dessinerBordsTrous = function () {
      for (const t of Z.trous) { if (t.fond !== 'ravin' && t.fond !== 'gouffre' && t.fond !== 'puits') continue;
        for (const cote of [1, -1]) { const X = cote > 0 ? t.x0 : t.x1; if (!N.vis(X - 260, X + 260)) continue; const b = bordRavin(t, cote); ctx.drawImage(b.c, cam.sx(b.x), cam.sy(b.y), b.w, b.h); } }
    };
    /** l'eau des trous (après les décors qui y plongent) */
    Z.dessinerEauTrous = function (reflet) {
      for (const t of Z.trous) {
        if (!t.eau || !N.vis(t.x0 - 100, t.x1 + 100)) continue;
        const yw = cam.sy(Z.niveauEau(t)), x0 = cam.sx(t.x0), x1 = cam.sx(t.x1);
        if (t.fond === 'marais') N.EAU.surface(x0, x1, yw, 700, N.temps, { couleur: ['#36432a', '#0b1008'], ciel: '#4f5c40', courant: 6, vagues: 2, transparence: 0.04, eclats: 0.5, fond: 0.55, reflet, refletAlpha: 0.6, lisere: 'rgba(220,230,190,0.18)', lisere2: 'rgba(0,0,0,0)' });   // 20 déc. : eau dormante, sombre et miroir
        else { N.EAU.surface(x0 - 10, x1 + 10, yw, 400, N.temps, { couleur: ['#3f4c31', '#0e150c'], ciel: '#7a8462', courant: 6, vagues: 2, transparence: 0.12, eclats: 0.6, fond: 0.5, reflet, refletAlpha: 0.5 });
          // 22 déc. : les berges sont le VRAI sol qui descend dans l'eau en courbe (même matière, même alignement) : plus de coupe droite ni d'îlots flottants
          ctx.save(); ctx.beginPath();
          for (const [xe, c, k] of [[t.x0, 1, 0], [t.x1, -1, 1]]) { const X = (d) => cam.sx(xe + c * d), Y = (d) => cam.sy(SOL + d); ctx.moveTo(X(-12), Y(-170)); ctx.lineTo(X(-12), Y(900)); ctx.lineTo(X(300), Y(900)); ctx.bezierCurveTo(X(250), Y(420), X(190 + 30 * k), Y(170), X(120), Y(96)); ctx.bezierCurveTo(X(84 - 16 * k), Y(64), X(66), Y(20), X(40), Y(-6)); ctx.bezierCurveTo(X(26), Y(-24), X(14), Y(-40), X(10), Y(-170)); ctx.closePath(); }
          ctx.clip(); N.foretT(); F.solLibre(); N.monde();
          for (const [xe, c] of [[t.x0, 1], [t.x1, -1]]) { const gg = ctx.createLinearGradient(cam.sx(xe - c * 10), 0, cam.sx(xe + c * 170), 0); gg.addColorStop(0, 'rgba(14,16,8,0)'); gg.addColorStop(0.55, 'rgba(14,16,8,0.5)'); gg.addColorStop(1, 'rgba(8,12,8,0.9)'); ctx.fillStyle = gg; const a2 = cam.sx(c > 0 ? xe - 10 : xe - 320); ctx.fillRect(a2, cam.sy(SOL - 60), 330, 1000); }
          ctx.restore();
          for (const [xe, c] of [[t.x0, 1], [t.x1, -1]]) { N.poser('roche herbe 02', xe + c * 26, SOL + 46, 74, { sombre: 0.35, miroir: c < 0 }); N.poser('touffe mousse', xe + c * 74, SOL + 92, 62, { sombre: 0.42, miroir: c > 0 }); N.poser('fougere touffe 01', xe - c * 30, SOL + 6, 84, { sombre: 0.25, miroir: c < 0 }); } }
        for (let i = 0; i < Math.ceil((t.x1 - t.x0) / 700); i++) { const xx = x0 + ((i + 0.5) * 700 + Math.sin(N.temps * 0.2 + i) * 90) % Math.max(1, x1 - x0); Z.brumeTache(xx, yw - 30, 800, 170, 0.28); }
      }
    };
    /** sous le sol : quand la caméra recule, on voit la terre sous la bande de sol */
    Z.dessinerSousSol = function () {
      const bas = cam.y + N.H / cam.z + 40; if (bas < SOL + 220) return;
      ctx.fillStyle = Z.motif('tex litiere', 0.72); let x = cam.x - 50;
      const segs = []; let a = cam.x - 50; const fin = cam.x + N.W / cam.z + 50;
      for (const t of Z.trous.slice().sort((p, q) => p.x0 - q.x0)) { if (t.x1 < a || t.x0 > fin) continue; if (t.x0 > a) segs.push([a, t.x0]); a = Math.max(a, t.x1); }
      if (a < fin) segs.push([a, fin]); void x;
      for (const [s0, s1] of segs) { ctx.fillRect(cam.sx(s0), cam.sy(SOL + 200), s1 - s0, bas - SOL - 200); }
    };
    // ---------------------------------------------------------- objets interactifs : coffres
    Z.ajouterCoffre = (c) => { Z.coffres.push(Object.assign({ ouvert: false, t: 0 }, c)); };
    Z.dessinerCoffres = function () {
      for (const c of Z.coffres) {
        if (!N.vis(c.x - 300, c.x + 300)) continue; const y = c.y || SOL;
        N.ombre(cam.sx(c.x), cam.sy(y), 280, 0.8);
        N.poser(c.ouvert ? 'coffre ancien ouvert' : 'coffre ancien', c.x, y + 10, c.ouvert ? 205 : 182, {});
        if (!c.ouvert) {   // une lueur dorée par les fentes, de temps en temps
          const p = Math.max(0, Math.sin(N.temps * 1.7 + c.x)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = cam.sx(c.x), Y = cam.sy(y - 110), g = ctx.createRadialGradient(X, Y, 0, X, Y, 150);
          g.addColorStop(0, `rgba(255,214,130,${0.12 + 0.18 * p})`); g.addColorStop(1, 'rgba(255,214,130,0)'); ctx.fillStyle = g; ctx.fillRect(X - 150, Y - 150, 300, 300); ctx.restore();
          if (Z.sombre) N.LUM.ajouter(X * cam.z, Y * cam.z, 380 * cam.z, 0.35, 'rgba(255,200,110,0.3)');
        }
      }
    };
    Z.coffreProche = () => Z.coffres.find(c => !c.ouvert && Math.abs(N.h.x - c.x) < 170 && Math.abs(N.h.y - (c.y || SOL)) < 80);
    /** ouvre un coffre : elle se penche, le couvercle s'ouvre dans un éclat de lumière, l'objet vole jusqu'à elle */
    Z.ouvrirCoffre = (c, fini) => {
      const h = N.h; N.cine(); h.regard = Math.sign(c.x - h.x) || 1; N.tourner(h.regard); N.clip('fouille', {}, 0.1);
      N.plusTard(0.5, () => { c.ouvert = true; N.bruit('coffre', 0.8); N.son.jouer('tresor'); part.emettre('etincelle', c.x, (c.y || SOL) - 120, 16, { vitesse: 360, vie: 0.6, couleur: '#ffe2a8', gravite: 200 }); });
      N.plusTard(1.1, () => { N.clip('joie', {}, 0.1); h.m.expression('joie'); if (fini) fini(); });
    };
    return Z;
  };
})();
