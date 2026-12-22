import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const f of process.argv.slice(2)){ const d=await io.read(f); const r=d.getRoot(); console.log(f);
 for(const n of r.listNodes()){ const m=n.getMesh(); if(!m)continue; let t=0; for(const p of m.listPrimitives())t+=(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3; console.log(' ',n.getName(),'mesh',m.getName(),'tri',t,'mat',m.listPrimitives().map(p=>p.getMaterial().getName()).join(),n.getTranslation().map(v=>+v.toFixed(3)),n.getScale().map(v=>+v.toFixed(3)));}
 for(const m of r.listMaterials()) console.log('  MAT',m.getName(),m.getBaseColorTexture()?.getName(),m.getBaseColorTexture()?.getSize(),m.getNormalTexture()?.getName(),m.getMetallicRoughnessTexture()?.getName(),m.listExtensions().map(e=>e.extensionName).join());}
