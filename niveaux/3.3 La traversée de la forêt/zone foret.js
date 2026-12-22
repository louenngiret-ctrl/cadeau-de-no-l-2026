/* =====================================================================
   NIVEAU 3.3 · ZONE 1 · LA GRANDE FORÊT
   Ruines à escalader, plateformes naturelles et chemins en hauteur, le
   coffre de la torche, renards, blaireaux, loups, lapins, hérissons,
   oiseaux ; le pont suspendu au-dessus du gouffre (la caméra recule) ;
   les champignons géants et les lianes au-dessus du marais ; l'éboulement
   qui ferme le chemin, et l'entrée de la caverne.
   ===================================================================== */
'use strict';
window.ZONES_33 = window.ZONES_33 || {};
window.ZONES_33.foret = function (N) {
  const { cam, ctx, cl, SOL, part, son } = N, D = N.C.zones.foret, F = N.F1;
  const RUINES = [[4400, 9400], [25800, 32100]];
  const Z = window.ZONES_33.foretBase(N, 'foret', F, { brume: '#bfc9a3', matiere: (x) => (RUINES.some(([a, b]) => x > a && x < b) ? 'pierre' : 'terre'), cielEau: '#d6dcb0' });
  const ob = (t) => D.objets.filter(o => o.t === t);

  // ------------------------------------------------------------ le pont suspendu
  const P0 = ob('pont')[0];
  const pont = { x0: P0.x0, x1: P0.x1, creux: P0.creux, dip: 0, v: 0, hx: (P0.x0 + P0.x1) / 2, grince: 0 };
  pont.y = (x) => {
    const u = cl((x - pont.x0) / (pont.x1 - pont.x0), 0, 1), s = Math.sin(Math.PI * u);
    return SOL - 6 + pont.creux * s + pont.dip * Math.exp(-(((x - pont.hx) / 380) ** 2)) * s + Math.sin(N.temps * 1.3 + u * 3) * 6 * s;
  };
  pont.plate = { x0: pont.x0 - 10, x1: pont.x1 + 10, yA: pont.y, tolerance: 48, matiere: 'bois', pont: true };
  Z.plates.push(pont.plate);
  // ------------------------------------------------------------ les champignons géants (le chapeau est une plateforme qui fait rebondir)
  const CHAP = { 'champignon geant 01': { cx: 0.603, top: 0.03, capW: 0.316 }, 'champignon geant 02': { cx: 0.616, top: 0.02, capW: 0.4 }, 'champignon geant 03': { cx: 0.358, top: 0.015, capW: 0.58 }, 'champignon geant 04': { cx: 0.677, top: 0.02, capW: 0.294 } };
  const champis = ob('champignon').map((c, i) => {
    const im = N.IMG[c.nom], k = CHAP[c.nom], asp = im.width / im.height, Hmin = c.haut + 380;
    let Wm = c.w / k.capW; if (Wm / asp < Hmin) Wm = Hmin * asp; const Hm = Wm / asp, w = k.capW * Wm;
    const p = { x0: c.x - w / 2 - 60, x1: c.x + w / 2 + 60, y: SOL - c.haut, champignon: true, matiere: 'bois', cx: c.x, reprise: !!c.reprise, spores: i % 2 ? '#f0d8c0' : '#e8e0b0', ecrase: 0 };
    Z.plates.push(p);
    return Object.assign({ p, Wm, Hm, k, im, ph: Math.random() * 6 }, c);
  });
  // ------------------------------------------------------------ les lianes (pendule) et la grosse branche qui les porte
  for (const l of ob('liane')) Z.lianes.push({ x: l.x, y0: SOL - l.haut, L: l.longueur, ang: 0, om: 0, r: l.longueur, prise: false, ph: Math.random() * 6 });
  const BR = { x0: 40250, x1: 48450, y: SOL - 1130 };
  // ------------------------------------------------------------ le coffre de la torche, l'éboulement, la caverne
  for (const c of ob('coffre')) Z.ajouterCoffre(c);
  const EB = ob('eboulement')[0], SC = ob('scene')[0], CAV = 55700;
  const ebou = { etat: 'avant', t: 0, roches: [], torche: null };
  const pile = { x0: EB.x0, x1: EB.x1, y: SOL - 560, solide: true, inactif: true, cache: true, bas: SOL };
  Z.plates.push(pile);
  // ------------------------------------------------------------ où le décor automatique ne pose rien
  const LIBRES = [];
  for (const t of Z.trous) LIBRES.push([t.x0 - 300, t.x1 + 300]);
  for (const p of Z.plates) if (p.bloc || (p.style && !p.champignon)) LIBRES.push([p.x0 - 160, p.x1 + 160]);
  for (const c of Z.coffres) LIBRES.push([c.x - 300, c.x + 300]);
  LIBRES.push([55000, 57500]);
  F.libre = (cx, d) => !LIBRES.some(([a, b]) => cx + d * 0.4 > a && cx - d * 0.4 < b) && !(Math.floor(cx / 211) % 3 === 0 && RUINES.some(([a, b]) => cx > a && cx < b));
  F.reliefs = D.reliefs || [];

  // ------------------------------------------------------------ entrée dans la zone
  Z.entrer = () => { N.musique('journey', 0.3); N.ambiance('foret', 0.5); };
  Z.essai = () => {};

  // ------------------------------------------------------------ mise à jour
  Z.maj = (dt, gel) => {
    if (gel) return;
    Z.majBase(dt);
    const h = N.h;
    // pont : il s'enfonce sous ses pas et grince
    const surPont = h.sur === pont.plate;
    const cible = surPont ? 46 : 0; pont.v += ((cible - pont.dip) * 60 - pont.v * 9) * dt; pont.dip += pont.v * dt;
    if (surPont) { pont.hx += (h.x - pont.hx) * Math.min(1, dt * 10); pont.grince -= dt; if (pont.grince <= 0 && Math.abs(h.vx) > 50) { pont.grince = 1.2 + Math.random() * 2; son.jouer('grince', 0.25); } }
    // le grondement de la rivière au fond du gouffre
    const dg = Math.min(Math.abs(h.x - pont.x0), Math.abs(h.x - pont.x1)), dans = h.x > pont.x0 && h.x < pont.x1;
    N.boucle('riviere', dans ? 0.3 : Math.max(0, 0.3 - dg / 4000));
    // 20 déc. : de petits ronds dans l'eau au pied des champignons
    if (N.EAU && Math.random() < dt * 2.2) { const c = champis[Math.floor(Math.random() * champis.length)]; if (c && N.vis(c.x - 300, c.x + 300)) N.EAU.rond(c.x + (Math.random() - 0.5) * 60, SOL + 300, 0.35); }
    // lianes libres : elles se balancent doucement (et finissent leur élan quand elle les lâche)
    for (const l of Z.lianes) if (!l.prise) { l.om += (-(2400 / l.L) * Math.sin(l.ang) + Math.sin(N.temps * 0.8 + l.ph) * 0.05) * dt; l.om *= Math.max(0, 1 - dt * 0.45); l.ang = cl(l.ang + l.om * dt, -1.2, 1.2); }
    // le coffre : un rappel si elle passe sans l'ouvrir
    for (const c of Z.coffres) if (!c.ouvert && !c.rappel && h.x > c.x + 1100 && h.auSol && h.etat === 'libre') { c.rappel = true; N.pense.dire(N.PE.coffre, { expression: 'doute' }); }
    // l'éboulement
    majEboulement(dt);
  };
  // 22 déc. (2) : la scène est mise en scène. Un sanglier énorme arrive AU PAS sur la corniche herbeuse, au-dessus d'elle (il suit le vrai relief, ses sabots
  // sont dans l'herbe) ; elle recule, effrayée ; il s'arrête, souffle, gratte la terre ; il charge les rochers du bord, qui dévalent sur le chemin ; puis il s'en va.
  const COR0 = EB.x1 - 190, COR1 = EB.x1 + 2000;   // la corniche : de l'aplomb du chemin jusque dans les arbres
  const crete = (x) => SOL - 430 + 13 * Math.sin((x - COR0) * 0.0041) + 6 * Math.sin((x - COR0) * 0.0127) - 60 * Math.pow(Math.max(0, (x - COR0 - 700) / 1400), 2);
  const TAILLE_SANG = 455;
  // l'éboulis final, composé à la main : un vrai tas, large au pied, chaque pierre portée par les autres (décalage depuis EB.x0, hauteur du pied, taille, image)
  const TAS = [[400, 330, 250, 'roche mousse 01'], [225, 190, 270, 'roche mousse 03'], [575, 205, 285, 'roche mousse 04'], [80, 62, 260, 'roche cave 05'], [335, 74, 290, 'roche mousse 02'], [655, 64, 280, 'roche cave 03'],
    [-30, -14, 200, 'roche mousse 03'], [160, -20, 240, 'roche cave 08'], [385, -24, 250, 'roche mousse 01'], [610, -20, 235, 'roche mousse 02'], [820, -18, 215, 'roche cave 11'], [270, -42, 105, 'roche cave 02'], [505, -46, 95, 'roche mousse 04'], [715, -42, 115, 'rocher mousse']];
  { const places = TAS.map(([dx, dh, hh, nom]) => ({ x: EB.x0 + dx * (EB.x1 - EB.x0) / 800, y: SOL - dh, hh, nom }));
    // en attente, les rochers sont empilés au bord de la corniche, posés les uns sur les autres
    // [décalage depuis le bord, étage, taille] dans l'ordre du tas : les larges dessous, les petites dessus
    const pile0 = [[190, 2, 118], [95, 1, 150], [270, 1, 140], [-40, 0, 150], [120, 0, 185], [290, 0, 165], [25, 0, 160], [205, 0, 150], [180, 1, 160], [370, 0, 120], [-90, 0, 110], [60, 0, 80], [230, 0, 72], [330, 0, 84]];
    ebou.roches = places.map((pl, i) => { const [dx, et, h0] = pile0[i], x0 = COR0 + 60 + dx; return { nom: pl.nom, x0, x: x0, y: crete(x0) + 30 + (h0 < 90 ? 14 : 0) - et * 96, cy: pl.y, cx: pl.x, hh: pl.hh, h0, vy: 0, vx: 0, t: 0, etat: 'haut', rang: et, retard: 0, rot: (Math.random() - 0.5) * 0.16, vr: 0, miroir: Math.random() < 0.5 }; }); }
  const tronc = { x: COR0 + 470, y: crete(COR0 + 470) + 14, ang: -Math.PI / 2 + 0.1, va: 0, etat: 'debout', cx: (EB.x0 + EB.x1) / 2 + 210 };
  let sang = null;
  const E2 = { phase: 0, recul: 0, trem: 0 };
  function eclats(x, y, n, f) { part.emettre('poussiere', x, y, n, { vitesse: 300 * (f || 1), vie: 1.3, taille: 18, couleur: '#8a836f', gravite: -20 }); }
  function pasLourd(k) { son.jouer('lourd', 0.55 * k); N.bruit('pas feuilles ' + (1 + Math.floor(Math.random() * 2)), 0.5 * k, 0.6); cam.secouer(0.2 * k); eclats(sang.x - 90 + Math.random() * 200, crete(sang.x) - 6, 3, 0.35); }
  function etape(e) { ebou.etat = e; ebou.t = 0; }
  const scene = () => ['gronde', 'approche', 'face', 'charge', 'chute', 'regard', 'depart'].includes(ebou.etat);
  function majEboulement(dt0) {
    const h = N.h; let dt = dt0;
    if (ebou.etat === 'avant' && h.x > SC.x && h.etat === 'libre' && h.auSol) {
      etape('gronde'); N.cine(); N.bandes(true); N.tourner(1); N.clip('garde', {}, 0.2); h.m.expression('surprise'); N.musique(null, 0, 1.6); N.bruit('ours gronde long 1', 0.5, 0.8);
    }
    if (!scene()) return;
    ebou.t += dt; const t = ebou.t;
    if (ebou.lent > 0) { ebou.lent -= dt; dt *= 0.22; }   // l'instant du choc, au ralenti
    // ------------ elle : elle recule à petits pas sans le quitter des yeux
    if (E2.recul > 0) { const v = 105 * Math.min(1, E2.recul * 3); E2.recul -= dt; h.x = Math.max(SC.x - 330, h.x - v * dt); E2.phase -= v * dt / 62; h.m.parametres({ phase: E2.phase, marche: 1, tremble: 1 }); if (Math.floor(E2.phase / Math.PI) !== E2.pp) { E2.pp = Math.floor(E2.phase / Math.PI); N.pas('terre'); } if (E2.recul <= 0) h.m.parametres({ phase: E2.phase, marche: 0, tremble: 1.6 }); }
    // ------------ lui
    if (sang) {
      const s = sang, m = s.m; if (s.va) { s.x += s.va * dt; }
      s.y = crete(s.x) + 5; s.pente = Math.atan2(crete(s.x + 120) - crete(s.x - 120), 240);
      m.maj(dt); if (s.va && Math.abs(s.va) < 400) { const q = Math.floor(m.phase / Math.PI); if (q !== s.q) { s.q = q; pasLourd(s.x < COR0 + 1150 ? 1 : 0.6); } }
      else if (s.va) { const q = Math.floor(m.phase / Math.PI / 2); if (q !== s.q) { s.q = q; pasLourd(0.9); } if (Math.random() < dt * 30) eclats(s.x + 120, s.y - 10, 2, 0.5); }
    }
    if (ebou.etat === 'gronde') {
      if (Math.random() < dt * 5) { eclats(COR0 + 60 + Math.random() * 300, crete(COR0 + 100) + 60 + Math.random() * 200, 1, 0.2); if (Math.random() < 0.4) N.bruit('roches', 0.16, 1.5); } cam.trauma = Math.max(cam.trauma, 0.12 + 0.05 * Math.sin(t * 9));
      if (t > 1.5) {
        const M = N.MOD.Sanglier; const m = M.creer({ vue: 'profil', regard: -1 }); m.tourner('profil', -1); m.flip.t = 1; m.jouer('bete pas', { cadence: 1.02, cou: -5 }, 0);
        sang = { m, ech: TAILLE_SANG / m.m.hauteur, x: COR0 + 1500, y: 0, alpha: 1, ombre: false, flash: 0, va: -205 }; etape('approche'); son.jouer('buisson'); N.bruit('ours souffle 1', 0.7, 0.85);
      }
    } else if (ebou.etat === 'approche') {
      if (t > 1.1 && !E2.a) { E2.a = true; h.m.expression('peur'); E2.phase = 0; N.clip('recule peur', { phase: 0, marche: 1 }, 0.2); E2.recul = 1.5; }
      if (sang.x < COR0 + 820) { sang.va = 0; sang.m.jouer('bete repos', { alerte: 0.7 }, 0.35); etape('face'); N.bruit('ours souffle 2', 0.9, 0.8); }
    } else if (ebou.etat === 'face') {
      // il la voit : il souffle, baisse la tête, gratte le sol du sabot, puis hurle
      const m = sang.m, gr = t > 1.0 && t < 2.2 ? 1 : 0; m.parametres({ alerte: t < 0.9 ? 0.7 : 0, broute: gr * 0.34, agite: gr, cri: t > 2.2 ? 1 : 0, regarde: t > 2.2 ? 9 : 0 });
      if (gr) { const q = Math.floor(t * 3.2); if (q !== E2.g) { E2.g = q; eclats(sang.x - 150, sang.y - 8, 6, 0.6); N.bruit('pas gravier', 0.8, 0.7); N.bruit('ours souffle 1', 0.45, 0.95); } }
      if (t > 2.2 && !E2.c) { E2.c = true; N.bruit('ours grogne 1', 1, 0.78); son.jouer('sanglier', 1); cam.secouer(0.45); E2.recul = 0.9; }
      if (t > 3.15) { etape('charge'); sang.va = -60; sang.m.jouer('bete galop', { cadence: 2.05, cri: 1, cou: -8 }, 0.12); sang.m.phase = 4.6; N.musique('combat', 0.4, 0.3); }
    } else if (ebou.etat === 'charge') {
      sang.va = Math.max(-1250, sang.va - 3400 * dt);
      if (sang.x < COR0 + 520) {   // le choc : tout part
        etape('chute'); ebou.lent = 0.3; sang.va = -330; cam.secouer(1); N.bruit('eboulement', 1); N.bruit('roches', 1, 0.8); son.jouer('impact'); son.jouer('pierre'); eclats(COR0 + 330, crete(COR0) - 120, 40, 1.4);
        N.clip('protege', {}, 0.12);
        ebou.roches.slice().sort((a, b) => b.x0 - a.x0 + (b.rang - a.rang) * 60).forEach((r, i) => { r.retard = 0.02 + i * 0.05; });
      }
    } else if (ebou.etat === 'chute') {
      if (sang) { sang.va = Math.min(0, sang.va + 520 * dt); if (sang.va > -30 && !E2.stop) { E2.stop = true; sang.va = 0; sang.m.jouer('bete repos', { alerte: 0.5, agite: 0.3 }, 0.25); } if (sang.x < COR0 + 330) sang.x = COR0 + 330; }
      if (tronc.etat === 'debout' && t > 0.75) { tronc.etat = 'tombe'; N.bruit('eboulement', 0.9); son.jouer('pierre'); cam.secouer(0.5); }
      if (Math.random() < dt * 7) N.bruit('roches', 0.5, 0.8 + Math.random() * 0.4);
      if (t > 3.3) { etape('regard'); }
    } else if (ebou.etat === 'regard') {   // la poussière retombe : il domine l'éboulis, il la regarde encore une fois
      if (t > 0.5 && !E2.r) { E2.r = true; sang.m.parametres({ alerte: 0, cri: 1, regarde: 12 }); N.bruit('ours grogne 2', 1, 0.75); son.jouer('sanglier', 0.8); cam.secouer(0.35); }
      if (t > 1.5 && !E2.n) { E2.n = true; sang.m.parametres({ cri: 0, regarde: -4 }); N.bruit('ours souffle 2', 0.7, 0.85); }
      if (t > 2.2) { etape('depart'); sang.m.tourner('profil', 1); sang.m.jouer('bete pas', { cadence: 1.15, cou: -3 }, 0.3); sang.va = 230; }
    } else if (ebou.etat === 'depart') {
      if (t > 0.9 && !E2.l) { E2.l = true; N.clip('recule peur', { phase: E2.phase, marche: 0, tremble: 0.8 }, 0.35); }
      if (t > 2.4) {
        etape('fini'); pile.inactif = false; N.bandes(false); N.clip('repos', {}, 0.45); h.m.expression('inquietude');
        N.pense.dire(N.PE.eboulement, { expression: 'inquietude', apres: () => {
          N.tourner(-1); h.m.expression('doute');
          N.pense.dire(N.PE.grotte, { expression: 'doute', apres: () => { N.libre(); N.musique('recherche', 0.22); } });
        } });
      }
    }
    // ------------ les pierres et le tronc
    if (['chute', 'regard', 'depart'].includes(ebou.etat)) {
      for (const r of ebou.roches) {
        if (r.etat === 'haut') { r.retard -= dt; if (r.retard <= 0) { r.etat = 'tombe'; r.vx = -(160 + Math.random() * 300); r.vy = -260 - Math.random() * 260; r.vr = (Math.random() - 0.7) * 7; } }
        if (r.etat === 'tombe') {
          r.t += dt; r.vy += 2500 * dt; r.x += r.vx * dt + (r.cx - r.x) * Math.min(1, dt * 2.6); r.y += r.vy * dt; r.rot += r.vr * dt; if (Math.random() < dt * 14) eclats(r.x, r.y - 40, 1, 0.3);
          if (r.y >= r.cy && r.vy > 0) { r.y = r.cy; r.x = r.cx; r.etat = 'pose'; r.rot *= 0.12; r.rot = Math.max(-0.35, Math.min(0.35, r.rot)); cam.secouer(0.28); son.jouer('lourd', 0.7); eclats(r.x, r.y - 30, 12); }
        }
      }
      if (tronc.etat === 'tombe') { tronc.va += 5.2 * dt; tronc.ang = Math.min(0.08, tronc.ang + tronc.va * dt); tronc.x += (tronc.cx - tronc.x) * dt * 1.6; tronc.y += (SOL - 520 - tronc.y) * dt * 1.8; if (tronc.ang >= 0.08) { tronc.etat = 'pose'; cam.secouer(0.75); N.bruit('roches', 0.9); eclats(tronc.x, SOL - 300, 34, 1.3); } }
      else if (tronc.etat === 'pose') { tronc.x += (tronc.cx - tronc.x) * Math.min(1, dt * 6); tronc.y += (SOL - 520 - tronc.y) * Math.min(1, dt * 6); }
    }
  }
  // la corniche : la terre et l'herbe du chemin, peintes une fois sur le vrai relief ; derrière lui, puis devant ses sabots
  let CORB = null;
  function corniche() {
    if (CORB) return CORB; const S = F.terre(), w = Math.ceil(COR1 - COR0 + 260), c = document.createElement('canvas'); c.width = w; c.height = 560; const g = c.getContext('2d'), x0 = COR0 - 130;
    for (let x = 0; x < w; x += 6) { const y = crete(x0 + x) - (SOL - 430) + 240 - 150; g.drawImage(S, (((x0 + x) % S.width) + S.width) % S.width, 0, 6, Math.min(S.height, 330), x, y, 6.6, Math.min(S.height, 330)); }
    g.globalCompositeOperation = 'destination-in'; let gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.05, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, 560);
    gr = g.createLinearGradient(0, 260, 0, 380); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, 560);
    return (CORB = { c, x: x0, y: SOL - 430 - 240 });
  }
  const HERBES = []; { let s = 77; const rs = () => (s = (s * 16807) % 2147483647) / 2147483647; const NH = ['touffe mousse', 'fougere touffe 01', 'roche herbe 01', 'fougere 02', 'touffe mousse', 'fougere 03', 'buisson 05'];
    for (let x = COR0 - 40; x < COR1; x += 46 + rs() * 50) { const dev = rs() < 0.5, n = NH[Math.floor(rs() * NH.length)]; HERBES.push({ x, n, dev, hh: (dev ? 46 : 78) + rs() * (dev ? 34 : 70) + (n === 'buisson 05' ? 30 : 0), m: rs() < 0.5, dy: dev ? 22 + rs() * 16 : 10 }); } }
  function dessinerCorniche() {
    const C2 = corniche(); ctx.drawImage(C2.c, cam.sx(C2.x), cam.sy(C2.y));
    for (const q of HERBES) if (!q.dev) N.poser(q.n, q.x, crete(q.x) + q.dy, q.hh, { sombre: 0.18, miroir: q.m });
    for (const [dx, n, hh, m] of [[1050, 'arbre mort 02', 900, 0], [1720, 'arbre noueux', 1100, 1]]) N.poser(n, COR0 + dx, crete(COR0 + dx) + 30, hh, { sombre: 0.3, miroir: !!m });
    if (tronc.etat === 'debout') N.poser('tronc debout 01', tronc.x, tronc.y, 620, { sombre: 0.2, rot: ebou.etat === 'chute' ? -0.05 : 0 });
    const haut = ebou.roches.filter(r => r.etat === 'haut'); for (const r of haut.sort((a, b) => b.rang - a.rang || b.h0 - a.h0)) N.poser(r.nom, r.x, r.y, r.h0, { rot: r.rot, miroir: r.miroir, sombre: 0.14 });
    if (sang && N.vis(sang.x - 600, sang.x + 600)) {
      const X = cam.sx(sang.x), Y = cam.sy(sang.y); N.ombre(X, Y, TAILLE_SANG * 1.5, 0.95);
      const b = N.base(), co = Math.cos(sang.pente), si = Math.sin(sang.pente), z = b[0];
      sang.m.dessiner(ctx, 0, 0, sang.ech, { base: [z * co, z * si, -z * si, z * co, X * z, Y * z] });
      // la lumière du sous-bois sur son échine, la poussière autour de ses pattes
      Z.brumeTache(X + 40, Y - 26, 760, 130, 0.22);
    }
    for (const q of HERBES) if (q.dev) N.poser(q.n, q.x, crete(q.x) + q.dy, q.hh, { sombre: 0.08, miroir: q.m });
  }
  // la falaise : une masse de roche moussue qui porte la corniche et où s'ouvre l'entrée de la caverne
  function dessinerFalaise() {
    const xa = CAV - 1300, xb = EB.x1 + 2200; if (!N.vis(xa - 200, xb + 200)) return;
    const pts = []; for (let x = xa; x <= xb; x += 80) { const u = (x - xa) / (xb - xa); const lis = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };   // 21 déc. : plus de marche verticale ni de pente droite
      const haut = 1250 - 300 * Math.cos((x - CAV) / 900), hc = 430 + (haut - 430) * (1 - lis(CAV + 450, CAV + 1150, x));
      const bord = Math.min(lis(xa, xa + 620, x), lis(xb, xb - 420, x)), ressaut = 60 * Math.abs(Math.sin(x * 0.0061)) * (1 - Math.abs(2 * bord - 1));
      const y0 = SOL - hc * bord + ressaut - 30 * Math.sin(x * 0.011) - 18 * Math.sin(x * 0.037), kc = lis(COR0 - 120, COR0 + 40, x) * lis(COR1 + 60, COR1 - 200, x);   // sous la corniche, la roche suit exactement le sol où marche le sanglier
      pts.push([x, y0 + (crete(x) + 70 - y0) * kc]); }
    // 21 déc. : la falaise est un massif de vraies roches (peint une fois), au profil cassé en ressauts, pas un aplat de gravier
    const ptsF = [[xa - 60, SOL + 60], ...pts.map(([x, y], i) => [x, y + (i % 3 === 1 ? 26 : 0) + 34 * Math.sin(x * 0.0023) * Math.sin(x * 0.019)]), [xb + 60, SOL + 60]];
    Z.dessinerMassif(Z.massif('falaise', ptsF, { graine: 4242, taille: 420, lum: 0.85, mousse: 0.6, ombre: 0.55, bord: SOL - 60 }));
    // le haut de la falaise : des blocs qui dépassent la ligne de crête, puis la mousse posée dessus (seulement là où c'est presque plat)
    for (let i = 2; i < pts.length - 2; i += 3) { const [x, y] = pts[i]; if (x > COR0 - 160 && x < COR1) continue; const pente = Math.abs(pts[i + 1][1] - pts[i - 1][1]) / 160; if (pente > 0.9) continue;
      N.poser(['roche cave 04', 'roche cave 10', 'roche cave 12', 'roche cave 07'][i % 4], x, y + 70, 150 + 70 * Math.abs(Math.sin(i * 1.7)), { sombre: 0.25, miroir: i % 2 === 0 });
      if (pente < 0.45) N.poser(['touffe mousse', 'roche herbe 01', 'fougere touffe 01'][i % 3], x + 50, y + 22, 80 + 30 * Math.abs(Math.sin(x)), { sombre: 0.2 }); }
    // l'entrée de la caverne, creusée dans la roche (bords fondus dans la falaise)
    const im = N.IMG['caverne entree']; if (im) { const hh = 900, ww = hh * im.width / im.height; ctx.save(); ctx.globalAlpha = 1; ctx.drawImage(im, cam.sx(CAV) - ww / 2, cam.sy(SOL + 40) - hh, ww, hh); ctx.restore();
      const gx = ctx.createRadialGradient(cam.sx(CAV), cam.sy(SOL - 260), 120, cam.sx(CAV), cam.sy(SOL - 260), ww * 0.62); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.6, 'rgba(0,0,0,0)'); gx.addColorStop(0.82, 'rgba(18,22,14,0.32)'); gx.addColorStop(1, 'rgba(18,22,14,0)'); /* 21 déc. : fondu jusqu'à 0, plus de rectangle sombre */ ctx.fillStyle = gx; ctx.fillRect(cam.sx(CAV) - ww, cam.sy(SOL - 1100), ww * 2, 1200); }
    for (const [dx, n, hh] of [[-380, 'fougere 03', 260], [360, 'fougere touffe 01', 220], [-520, 'buisson 05', 200], [560, 'fougere 02', 240]]) N.poser(n, CAV + dx, SOL + 18, hh, { sombre: 0.25 });
    dessinerCorniche();
  }
  const procheCaverne = () => ebou.etat === 'fini' && Math.abs(N.h.x - CAV) < 300;
  const procheTorche = () => ebou.torche && !ebou.torche.prise && Math.abs(N.h.x - ebou.torche.x) < 160;
  Z.invite = () => {
    const c = Z.coffreProche(); if (c) return { x: c.x, y: SOL - 300, cle: 'coffre' };
    if (procheTorche()) return { x: ebou.torche.x, y: SOL - 220, cle: 'torche' };
    if (procheCaverne()) return { x: CAV, y: SOL - 640, cle: 'caverne' };
    return null;
  };
  Z.agir = () => {
    const c = Z.coffreProche();
    if (c) { Z.ouvrirCoffre(c, () => { if (c.contenu === 'torche') donnerTorche(c.x, SOL - 160); }); return; }
    if (procheTorche()) { ebou.torche.prise = true; N.cine(); N.clip('ramasse', {}, 0.1); N.plusTard(0.6, () => donnerTorche(ebou.torche.x, SOL - 60)); return; }
    if (procheCaverne()) {
      if (!N.etat.torche) {   // il fait trop noir : une vieille torche, coincée entre les rochers
        N.cine(); N.pense.dire(N.PE.pasDeTorche, { expression: 'inquietude', apres: () => { ebou.torche = { x: EB.x0 - 90, prise: false }; N.libre(); } });
        return;
      }
      entrerCaverne();
    }
  };
  function donnerTorche(x, y) {
    const h = N.h; Z.volant = { x, y, t: 0 };
    N.plusTard(0.9, () => {
      Z.volant = null; N.etat.torche = true; son.jouer('tresor'); N.bruit('torche allume', 0.5);
      try { const o = JSON.parse(localStorage.getItem('cadeau-noel-objets') || '{}'); o.torche = true; localStorage.setItem('cadeau-noel-objets', JSON.stringify(o)); } catch (e) { /* rien */ }
      N.bandeau.montrer(N.MS.torche[0], N.MS.torche[1]);
      N.pense.dire(N.PE.torche, { expression: 'joie', une: 'torche', apres: () => { N.libre(); h.m.expression('neutre'); } });
    });
  }
  function entrerCaverne() {
    const h = N.h; N.cine();
    N.marcherVers(CAV, () => {
      h.m.tourner('dos'); h.dos = true; N.clip('marche', {}, 0.2); Z.entree = { t: 0 }; N.bruit('torche allume', 0.6);
    });
  }
  // elle s'enfonce dans le noir de la caverne (de dos, elle rapetisse), puis le noir
  const majEntree = (dt) => {
    if (!Z.entree) return; const h = N.h; Z.entree.t += dt; h.prof = Math.min(0.85, Z.entree.t / 1.6); h.m.parametres({ vitesse: 120 / h.ech }); h.m.maj(0);
    if (Z.entree.t > 1.1 && !Z.entree.parti) { Z.entree.parti = true; h.dos = false; N.allerZone('caverne', N.C.zones.caverne.depart, { vitesse: 1.2 }); }
  };
  const majBase = Z.maj; Z.maj = (dt, gel) => { majBase(dt, gel); if (!gel) majEntree(dt); };

  // ------------------------------------------------------------ caméra
  Z.camera = () => {
    const v = Z.zoomVise();
    // 22 déc. (2) : les plans de la scène : elle, puis le large, puis lui de près, le choc au large, elle à terre, lui sur l'éboulis, le large
    const e = ebou.etat, t = ebou.t, hx = N.h.x;
    if (e === 'gronde') return { z: 1.12, bas: SOL + 170, cx: hx + 330, duree: 0.6, dureeZ: 0.9 };
    if (e === 'approche') return { z: 0.86, bas: SOL + 190, cx: hx + 760, duree: 0.7, dureeZ: 0.8 };
    if (e === 'face') return t < 2.25 ? { z: 1.42, bas: SOL - 290, cx: sang.x - 190, duree: 0.45, dureeZ: 0.5 } : { z: 1.62 + (t - 2.25) * 0.1, bas: SOL - 350, cx: sang.x - 240, duree: 0.3, dureeZ: 0.35 };
    if (e === 'charge') return { z: 0.84, bas: SOL + 190, cx: EB.x1 - 420, duree: 0.2, dureeZ: 0.24 };
    if (e === 'chute') return t < 2.2 ? { z: 0.84, bas: SOL + 190, cx: EB.x1 - 480, duree: 0.3, dureeZ: 0.4 } : { z: 1.3, bas: SOL + 110, cx: hx + 260, duree: 0.6, dureeZ: 0.7 };
    if (e === 'regard') return { z: 1.12, bas: SOL - 120, cx: COR0 + 260, duree: 0.6, dureeZ: 0.7 };
    if (e === 'depart') return { z: 0.86, bas: SOL + 190, cx: hx + 700, duree: 0.7, dureeZ: 0.9 };
    return { z: v.z, bas: v.bas };
  };

  // ------------------------------------------------------------ dessin
  // plaques de sol pierreux (ruines), fondues dans le sol de la forêt
  const PL = Z.toile(1, 1);
  function plaquesRuines() {
    const S = N.IMG['sol ruines'], L = S.width, x0v = cam.x, x1v = cam.x + N.W / cam.z;
    for (const [a, b] of RUINES) {
      const v0 = Math.max(a, x0v - 10), v1 = Math.min(b, x1v + 10); if (v1 <= v0) continue;
      const w = Math.ceil(v1 - v0); if (PL.width < w) PL.width = w; if (PL.height !== S.height) PL.height = S.height;
      const g = PL.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, PL.width, PL.height);
      for (let x = -(((v0 % L) + L) % L); x < w; x += L) g.drawImage(S, x, 0);
      g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(a - v0, 0, b - v0, 0), f = 360 / (b - a);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(f, 'rgba(0,0,0,1)'); gr.addColorStop(1 - f, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, PL.height);
      // le haut de la bande garde la lèvre d'herbe de la forêt
      const gh = g.createLinearGradient(0, 0, 0, 150); gh.addColorStop(0, 'rgba(0,0,0,0)'); gh.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = gh; g.fillRect(0, 0, w, 150);
      ctx.drawImage(PL, 0, 0, w, PL.height, cam.sx(v0), cam.sy(SOL - 150), w, PL.height);
    }
  }
  function dessinerPont() {
    if (!N.vis(pont.x0 - 400, pont.x1 + 400)) return;
    const im = N.IMG['pont suspendu'], span = pont.x1 - pont.x0 + 160, a0 = pont.x0 - 80, k = span / im.width, hh = im.height * k, deck = 200 * k, n = 150;
    // poteaux et cordes d'amarrage aux deux bords
    for (const [x, c] of [[pont.x0 - 40, 1], [pont.x1 + 40, -1]]) {
      N.poser('poutre 02', x, SOL + 60, 360, { sombre: 0.2 }); N.poser('poutre 03', x + c * 70, SOL + 50, 300, { sombre: 0.3 });
      ctx.strokeStyle = 'rgba(70,52,30,0.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cam.sx(x), cam.sy(SOL - 290)); ctx.quadraticCurveTo(cam.sx(x + c * 260), cam.sy(pont.y(x + c * 300) - 160), cam.sx(x + c * 520), cam.sy(pont.y(x + c * 520) - 105)); ctx.stroke();
    }
    for (let i = 0; i < n; i++) {
      const xa = a0 + i * span / n, xb = xa + span / n + 1, ya = pont.y(xa), yb = pont.y(xb), sa = cam.sx(xa), sb = cam.sx(xb);
      if (sb < -50 || sa > N.W / cam.z + 50) continue;
      const pente = (yb - ya) / (xb - xa);
      ctx.save(); ctx.transform(1, pente, 0, 1, 0, -pente * sa);
      ctx.drawImage(im, i * im.width / n, 0, im.width / n + 1, im.height, sa, cam.sy(ya) - deck, sb - sa + 0.6, hh);
      ctx.restore();
    }
  }
  function dessinerChampignons() {
    const tm = Z.trous.find(t => t.fond === 'marais');   // 20 déc. : rien ne dépasse sous la terre des berges
    ctx.save(); if (tm) { ctx.beginPath(); ctx.rect(cam.sx(tm.x0 + 20), -1e4, cam.sx(tm.x1 - 20) - cam.sx(tm.x0 + 20), 3e4); ctx.clip(); }
    for (const c of champis) {
      if (!N.vis(c.x - c.Wm, c.x + c.Wm)) continue;
      const e = c.p.ecrase, sy = 1 - 0.05 * e * Math.sin(Math.min(1, (1 - e) * 3) * Math.PI + 0.5), x = cam.sx(c.x - c.k.cx * c.Wm), top = cam.sy(SOL - c.haut) - c.k.top * c.Hm, bas = top + c.Hm;
      ctx.save(); ctx.translate(0, bas); ctx.scale(1, sy); ctx.translate(0, -bas);
      ctx.drawImage(c.im, x, top, c.Wm, c.Hm);
      ctx.restore();
      // petites lueurs de spores autour du chapeau
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const a = N.temps * 0.5 + c.ph + i * 1.6, px = cam.sx(c.x + Math.cos(a) * c.Wm * 0.18), py = cam.sy(SOL - c.haut - 60 - 50 * Math.sin(a * 1.3)); ctx.globalAlpha = 0.25 + 0.25 * Math.sin(a * 3); ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function dessinerBranche() {
    if (!N.vis(BR.x0, BR.x1)) return;
    // la grosse branche moussue, de l'arbre de gauche à celui de droite (les lianes y sont accrochées)
    N.poser('arbre mort 02', BR.x0 - 120, SOL + 40, 1700, { sombre: 0.35 }); N.poser('arbre mort 03', BR.x1 + 390, SOL + 150, 1800, { sombre: 0.35, miroir: true });   // 20 déc. : sa motte de mousse repose sur la terre, plus au-dessus de l'eau
    const im = F.IMG['tronc couche 07'] || F.IMG['tronc couche 05'], seg = 900;
    for (let x = BR.x0; x < BR.x1; x += seg - 40) {
      if (!N.vis(x - seg, x + seg)) continue; const ya = cam.sy(BR.y + Math.sin(x * 0.001) * 30);
      ctx.drawImage(im, cam.sx(x), ya - 60, seg, 140);
    }
    for (let x = BR.x0 + 300; x < BR.x1; x += 760) N.poser('liane 02', x + 120 * Math.sin(x), BR.y + 420, 460, { sombre: 0.3, ay: 1 });
  }
  function dessinerLianes() {
    const im = N.IMG['liane tarzan 03'];
    for (const l of Z.lianes) {
      if (!N.vis(l.x - 900, l.x + 900)) continue;
      const len = l.L + 70, w = im.width * len / im.height * 0.62;
      let ang = l.ang; const ax = cam.sx(l.x), ay = cam.sy(l.y0), mn = N.h.mainEcran;
      if (l.prise && mn && mn[1] > ay + 80) ang = Math.atan2(mn[0] - ax, mn[1] - ay);   // 20 déc. : tenue, la liane passe exactement dans sa main
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(-ang); ctx.drawImage(im, -w / 2, -30, w, len); ctx.restore();
      N.poser('buisson 04', l.x, l.y0 + 50, 150, { sombre: 0.25 });
    }
  }
  function dessinerEboulement() {
    for (const r of ebou.roches) if (r.etat !== 'haut') N.poser(r.nom, r.x, r.y, r.hh, { rot: r.rot, miroir: r.miroir, sombre: 0.1 });
    if (tronc.etat !== 'debout') { const im0 = N.IMG['tronc mousse 01'], im = im0 && Z.filtre ? Z.filtre(im0, 'brightness(0.72) saturate(0.78)') : im0; if (im) { const L = 1040, e = L * im.height / im.width; ctx.save(); ctx.translate(cam.sx(tronc.x), cam.sy(tronc.y)); ctx.rotate(tronc.ang); ctx.drawImage(im, -L / 2, -e / 2, L, e); ctx.restore(); } }
    { const kp = ebou.etat === 'chute' ? Math.min(1, ebou.t * 0.9) : ebou.etat === 'regard' ? 1 - ebou.t * 0.25 : ebou.etat === 'depart' ? Math.max(0, 0.45 - ebou.t * 0.2) : 0;   // le nuage de poussière monte, puis retombe
      if (kp > 0) for (let i = 0; i < 5; i++) Z.brumeTache(cam.sx(EB.x0 - 120 + (i + 0.5) * (EB.x1 - EB.x0 + 240) / 5) + 30 * Math.sin(N.temps + i), cam.sy(SOL - 180 - (i % 2) * 190), 1000, 560, 0.34 * kp); }
    if (ebou.torche && !ebou.torche.prise) {   // la vieille torche coincée entre les rochers, qui accroche la lumière
      N.poser('torche', ebou.torche.x, SOL + 4, 150, { rot: -0.9 });
      const p = 0.5 + 0.5 * Math.sin(N.temps * 3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = cam.sx(ebou.torche.x - 40), Y = cam.sy(SOL - 90), g = ctx.createRadialGradient(X, Y, 0, X, Y, 90); g.addColorStop(0, `rgba(255,220,150,${0.3 + 0.3 * p})`); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(X - 90, Y - 90, 180, 180); ctx.restore();
    }
  }
  function dessinerVolant() {
    const v = Z.volant; if (!v) return; v.t += 1 / 60;
    const h = N.h, u = N.doux(v.t / 0.9), x = v.x + ((h.x + 40) - v.x) * u, y = v.y + ((h.y - 240) - v.y) * u - Math.sin(u * Math.PI) * 160;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = cam.sx(x), Y = cam.sy(y), g = ctx.createRadialGradient(X, Y, 0, X, Y, 140); g.addColorStop(0, 'rgba(255,214,120,0.6)'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(X - 140, Y - 140, 280, 280); ctx.restore();
    N.poser('torche', x, y + 80, 170, { rot: v.t * 6 });
  }
  /** 20 déc. : le bord du marais, devant la bande de sol : souche moussue, racines qui plongent, pierres et fougères (plus de coupe nette) */
  function bergesMarais() {
    for (const t of Z.trous) {
      if (t.fond !== 'marais' || !N.vis(t.x0 - 600, t.x1 + 600)) continue;
      const yw = cam.sy(SOL + 300), bas = cam.sy(cam.y + N.H / cam.z + 40);
      for (const [X, c] of [[t.x0, 1], [t.x1, -1]]) {
        // la terre de la berge qui descend sous l'eau (par-dessus le bord de l'eau : plus de coupe verticale)
        // la berge : une pente de terre et de pierres moussues qui descend dans l'eau (photos), le bord de la terre adouci
        const xe = cam.sx(X), yb2 = cam.sy(SOL + 200);
        { const g = ctx.createLinearGradient(xe - c * 220, 0, xe + c * 40, 0); g.addColorStop(0, 'rgba(20,24,14,0)'); g.addColorStop(1, 'rgba(20,24,14,0.55)'); ctx.fillStyle = g; ctx.fillRect(Math.min(xe - c * 220, xe + c * 40), yb2, 260, bas - yb2); }
        for (const [dx, yy, hh, nom] of [[40, SOL + 480, 230, 'roche mousse 02'], [170, SOL + 470, 170, 'rocher mousse'], [60, SOL + 150, 150, 'roche mousse 01'], [150, SOL + 230, 130, 'roche mousse 03'], [225, SOL + 315, 120, 'rocher mousse'], [300, SOL + 345, 90, 'roche mousse 04'], [20, SOL + 300, 170, 'roche herbe 02']])
          N.poser(nom, X + c * dx, yy, hh, { sombre: 0.2 + (yy - SOL) / 1400, miroir: c < 0 });
        N.poser('tronc mousse 02', X + c * 120, SOL + 150, 230, { sombre: 0.18, rot: c * 0.32, miroir: c < 0 });
        N.poser('racines mortes', X + c * 40, SOL + 190, 280, { sombre: 0.28, miroir: c < 0 });
        N.poser('roche mousse 02', X + c * 110, SOL + 150, 130, { sombre: 0.25, miroir: c < 0 });
        N.poser('souche mousse', X - c * 30, SOL + 36, 210, { sombre: 0.12, miroir: c < 0 });
        N.poser('fougere touffe 01', X - c * 150, SOL + 22, 140, { sombre: 0.08, miroir: c > 0 });
        N.poser('touffe mousse', X + c * 60, SOL + 40, 90, { sombre: 0.1 });
      }
    }
  }
  /** reflet dans l'eau du marais : les champignons et la branche */
  function refletMarais(g, kr) {
    for (const c of champis) { if (!N.vis(c.x - c.Wm, c.x + c.Wm)) continue; const top = (SOL - c.haut - cam.y) - c.k.top * c.Hm; g.drawImage(c.im, c.x - c.k.cx * c.Wm - cam.x, top, c.Wm, c.Hm); }
    void kr;
  }
  Z.dessiner = function () {
    const z = cam.z; F.vue = N.W / z;
    F.fondT = z < 0.99 ? (() => { const k = 1 - (1 - z) * 0.45, ys = z * (SOL - cam.y); return [k, ys - 880 * k]; })() : null;
    F.fond();
    N.foretT(); Z.dessinerFond();
    N.monde(); Z.dessinerTrous();
    dessinerChampignons(); Z.dessinerEauTrous(refletMarais);
    N.foretT(); F.sol(); N.monde(); plaquesRuines();
    N.foretT(); F.decorArriere(); N.monde();
    for (const b of Z.betes) if (b.dessinerFond) b.dessinerFond();
    dessinerFalaise(); Z.dessinerArriere(); dessinerBranche(); Z.dessinerLanternes();
    N.foretT(); F.levre(); F.taches(); N.monde();
    bergesMarais();
    Z.dessinerBordsTrous(); Z.dessinerSolHumide();
    // 21 déc. : les marches les plus hautes d'abord, les plus basses devant (un escalier de rochers se lit de face)
    if (!Z.platesTri) Z.platesTri = Z.plates.slice().sort((a, b) => (a.bloc ? 1 : 0) - (b.bloc ? 1 : 0) || a.y - b.y);
    for (const p of Z.platesTri) { if (p.bloc) Z.dessinerBloc(p); else if (p.style) Z.dessinerPlate(p); }
    Z.dessinerCoffres(); dessinerPont(); dessinerEboulement(); dessinerLianes();
    for (const b of Z.betes) b.dessiner();
    N.acteurs();
    dessinerVolant();
    Z.dessinerDevant();
    N.foretT(); if (cam.z > 0.95) F.decorAvant(); F.rayonsDevant(); F.poussieres();
    N.ecran(); if (cam.z > 0.9) F.avantPlan(); F.voile();   // 20 déc. : pas de buissons flous au premier plan quand la caméra recule (pont, champignons)
  };
  Z.etatTest = () => ({ eboulement: ebou.etat, pontDip: Math.round(pont.dip), lianes: Z.lianes.map(l => +l.ang.toFixed(2)), reprise: N.etat.reprise.x });
  Z.pont = pont; Z.champis = champis; Z.ebou = ebou;
  return Z;
};
