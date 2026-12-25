// Allège les modèles photo pour le jeu : un .glb par objet, textures WebP, sans décodeur à ajouter.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, textureCompress, prune, dedup, unweld, flatten } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
await MeshoptSimplifier.ready; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
// dossier source : [nom dans le jeu, triangles visés, taille des textures]
const C={ GothicCabinet_01:['armoire gothique',5000,1024], gallinera_table:['bureau sculpte',4000,1024], Chandelier_01:['lustre a abat jour',9000,1024], brass_candleholders:['bougeoirs de laiton',9000,512], Lantern_01:['lanterne de laiton',6000,512], Shelf_01:['etagere simple',400,1024],
 magnifying_glass_01:['loupe',7240,2048], wooden_ladder:['escabeau',8492,2048], wooden_bookshelf_worn:['bibliotheque usee',3000,1024], book_encyclopedia_set_01:['encyclopedie',14000,2048], dead_tree_trunk_02:['grosse racine',9000,2048],
 vintage_grandfather_clock_01:['horloge comtoise',7000,1024], WoodenChair_01:['chaise du conservateur',7000,1024], ArmChair_01:['fauteuil',4000,1024], GothicCommode_01:['commode gothique',3900,1024], gothic_coffee_table:['table gothique',7000,1024],
 large_iron_gate:['grille des archives',9000,1024], vintage_cabinet_01:['vaisselier',9000,1024], lantern_chandelier_01:['lustre lanterne',5971,1024], Sofa_01:['meridienne',5000,1024],
 mantel_clock_01:['pendule',6000,512], seadogs_compass:['boussole',5000,512], wooden_lantern_01:['lanterne de bois',4000,512], wooden_candlestick:['bougeoir de bois',1500,512], vintage_microscope:['microscope',6000,512], vintage_oil_lamp:['lampe a huile',3500,512],
 dining_chair_02:['chaise de lecture',4500,512], painted_wooden_bench:['banc',2500,512], brass_diya_lantern:['lanterne suspendue',4500,512], fern_02:['fougere',6232,1024] };
const src=process.argv[2], out=process.argv[3], bilan=[]; const tri=(d)=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((s,p)=>s+(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3,0);
for(const k of fs.readdirSync(src)){ if(!C[k]) continue; const [nom,but,tx]=C[k], f=fs.readdirSync(path.join(src,k)).find(x=>x.endsWith('.gltf')); if(!f) continue;
 const d=await io.read(path.join(src,k,f)), t0=tri(d); await d.transform(dedup(),weld());
 if(but<t0*.97) for(const [r,e] of [[but/t0,.004],[but/t0,.02]]){ const t=tri(d); if(t>but*1.12) await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:Math.min(1,but/t),error:e,lockBorder:false})); }
 await d.transform(prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[tx,tx],quality:84}));
 const s=path.join(out,nom+'.glb'); await io.write(s,d); let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9]; for(const n of d.getRoot().listNodes()){ if(!n.getMesh())continue; const M=n.getWorldMatrix(); for(const p of n.getMesh().listPrimitives()){ const a=p.getAttribute('POSITION'),e=[0,0,0]; for(let i=0;i<a.getCount();i++){ a.getElement(i,e); for(let c=0;c<3;c++){ const v=M[c]*e[0]+M[4+c]*e[1]+M[8+c]*e[2]+M[12+c]; mn[c]=Math.min(mn[c],v); mx[c]=Math.max(mx[c],v);} } } }
 const b={nom,source:k,tri0:Math.round(t0),tri:Math.round(tri(d)),taille:mx.map((v,i)=>+(v-mn[i]).toFixed(2)),ko:Math.round(fs.statSync(s).size/1024),pieces:d.getRoot().listNodes().filter(n=>n.getMesh()).map(n=>n.getName())}; bilan.push(b); console.log(JSON.stringify(b)); }
fs.writeFileSync(path.join(out,'bilan '+path.basename(src)+'.json'),JSON.stringify(bilan,null,1));
