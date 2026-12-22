// Prépare les modèles 3D du niveau 2.5 : géométrie allégée et réunie dans un seul fichier « modeles.js »
import { NodeIO, Document } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptSimplifier as MS } from 'meshoptimizer'; import fs from 'fs';
await MS.ready; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS); const T='/home/claude/travail/tex/', D="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Le miroir de la Lune/Décor et accessoires/";
const lu={}; async function lire(f){ if(!lu[f]){ let j; if(f.endsWith('.gltf')){ const dir=f.slice(0,f.lastIndexOf('/')+1); j=JSON.parse(fs.readFileSync(f)); const res={}; for(const b of j.buffers) res[b.uri]=fs.readFileSync(dir+b.uri); j.images=undefined; j.textures=undefined; for(const m of j.materials||[]){ for(const k of Object.keys(m)) if(k!=='name') delete m[k]; } delete j.images; delete j.textures; lu[f]=await io.readJSON({json:j,resources:res}); } else lu[f]=await io.read(f);} return lu[f]; }
const appM=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const appN=(m,n)=>{const v=[m[0]*n[0]+m[4]*n[1]+m[8]*n[2],m[1]*n[0]+m[5]*n[1]+m[9]*n[2],m[2]*n[0]+m[6]*n[1]+m[10]*n[2]];const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
async function objet(nom,f,choix,cible,o={}){ const doc=await lire(f); const P=[],N=[],U=[],I=[];
 for(const n of doc.getRoot().listNodes()){ if(!n.getMesh()||!choix(n))continue; const M=n.getWorldMatrix(), M2=o.local?n.getMatrix():M;
  for(const p of n.getMesh().listPrimitives()){ const a=p.getAttribute('POSITION'),b=p.getAttribute('NORMAL'),c=p.getAttribute('TEXCOORD_0'),ix=p.getIndices(),base=P.length/3,e=[0,0,0],w=[0,0]; for(let i=0;i<a.getCount();i++){ P.push(...appM(M2,a.getElement(i,e))); N.push(...appN(M2,b.getElement(i,e))); if(c&&!(o.uvFixe&&o.uvFixe(n))) U.push(...c.getElement(i,w)); else U.push(...(o.uv||[.5,.5])); } const nb=ix?ix.getCount():a.getCount(); for(let i=0;i<nb;i++) I.push(base+(ix?ix.getScalar(i):i)); }}
 // soudure des sommets identiques, puis allègement
 const cle=new Map(),re=[],p2=[],n2=[],u2=[]; for(let i=0;i<P.length/3;i++){ const k=[P[3*i],P[3*i+1],P[3*i+2]].map(v=>v.toFixed(5)).join()+'|'+[N[3*i],N[3*i+1],N[3*i+2]].map(v=>v.toFixed(1)).join()+'|'+[U[2*i],U[2*i+1]].map(v=>v.toFixed(4)).join(); let j=cle.get(k); if(j===undefined){ j=p2.length/3; cle.set(k,j); p2.push(P[3*i],P[3*i+1],P[3*i+2]); n2.push(N[3*i],N[3*i+1],N[3*i+2]); u2.push(U[2*i],U[2*i+1]); } re.push(j); }
 let idx=new Uint32Array(I.map(i=>re[i])), pos=new Float32Array(p2), at=new Float32Array(p2.length/3*5); for(let i=0;i<p2.length/3;i++){ at[5*i]=n2[3*i];at[5*i+1]=n2[3*i+1];at[5*i+2]=n2[3*i+2];at[5*i+3]=u2[2*i];at[5*i+4]=u2[2*i+1]; }
 const av=idx.length/3; if(cible<av){ const [r,err]=MS.simplifyWithAttributes(idx,pos,3,at,5,[.35,.35,.35,.8,.8],null,cible*3,o.err||0.03,[]); idx=r; if(idx.length/3>cible*1.4){ const [r2]=MS.simplifySloppy?MS.simplify(idx,pos,3,cible*3,o.err2||0.05,[]):[r]; idx=r2; } }
 const ut=new Map(),q=[],qi=[]; for(const i of idx){ let j=ut.get(i); if(j===undefined){ j=q.length; ut.set(i,j); q.push(i);} qi.push(j); }
 const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9]; for(const i of q) for(let k=0;k<3;k++){ mn[k]=Math.min(mn[k],pos[3*i+k]); mx[k]=Math.max(mx[k],pos[3*i+k]); }
 const n=q.length, bp=new Uint16Array(n*3), bn=new Int8Array(n*4), bu=new Float32Array(n*2); q.forEach((i,j)=>{ for(let k=0;k<3;k++){ bp[3*j+k]=Math.round((pos[3*i+k]-mn[k])/((mx[k]-mn[k])||1)*65535); bn[4*j+k]=Math.round(at[5*i+k]*127);} bu[2*j]=at[5*i+3]; bu[2*j+1]=at[5*i+4]; });
 console.log(nom,av,'->',qi.length/3,'tri',n,'som',mn.map(v=>+v.toFixed(3)),mx.map(v=>+v.toFixed(3))); return {nom,n,ni:qi.length,mn,mx,bp,bn,bu,bi:n<65536?new Uint16Array(qi):new Uint32Array(qi)}; }
const N=(...r)=>(n)=>r.some(x=>x instanceof RegExp?x.test(n.getName()):n.getName()===x);
const G=(k)=>T+k+'/'+k+'_4k.gltf', E=D+'Jeu echecs en marbre.glb', L=[];
L.push(await objet('coffre',G('treasure_chest'),N(/bottom|handle|lock/),5200),await objet('coffre couvercle',G('treasure_chest'),N(/lid/),3600));
L.push(await objet('tonneau',G('wine_barrel_01'),()=>true,2600),await objet('caisse',G('wooden_military_crate'),()=>true,4200),await objet('statue',G('gothic_statue'),()=>true,9000));
L.push(await objet('porte cadre',G('large_castle_door'),N(/frame/),3000),await objet('porte G',G('large_castle_door'),N(/left/),2600),await objet('porte D',G('large_castle_door'),N(/right/),2600));
L.push(await objet('lanterne',D+'Poteau et lanterne.glb',()=>true,3600));
L.push(await objet('taureau',G('bull_head'),()=>true,4000));
for(const [n,q] of [['roi','King_W'],['dame','Queen_W'],['tour','Castle_W1'],['fou','Bishop_W1'],['cavalier','Knight_W1']]) L.push(await objet(n,E,N(q),n==='cavalier'?4200:3400,{err:.02}));
{ const d=await lire(E); const top=d.getRoot().listNodes().find(n=>n.getName()==='Pawn_Top_W1'), par=top.getParentNode(); const fr=par&&par.listChildren?par.listChildren():[]; const corps=fr.filter(n=>n.getMesh()); L.push(await objet('pion',E,(n)=>corps.includes(n),2600,{uvFixe:(n)=>n===top,uv:[.5,.25],err:.02})); }
const tete={}, morceaux=[]; let o=0; const met=(t)=>{ const b=Buffer.from(t.buffer,t.byteOffset,t.byteLength); while(o%4){ morceaux.push(Buffer.from([0])); o++; } const d=o; morceaux.push(b); o+=b.length; return d; };
for(const m of L) tete[m.nom]={n:m.n,ni:m.ni,mn:m.mn,mx:m.mx,p:met(m.bp),nn:met(m.bn),u:met(m.bu),i:met(m.bi),i32:m.bi instanceof Uint32Array};
const S=process.argv[2]; fs.writeFileSync(S,'/* Modèles 3D du niveau 2.5 (géométrie allégée, sources dans « Sources et licences.txt »). Fabriqué par outils/niveau 2.5/modeles.mjs */\nwindow.MODELES25={tete:'+JSON.stringify(tete)+',donnees:"'+Buffer.concat(morceaux).toString('base64')+'"};\n'); console.log((fs.statSync(S).size/1e6).toFixed(2)+' Mo');
