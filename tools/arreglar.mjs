// En Windows, Next exporta "__next.ruta/__PAGE__.txt" pero el navegador pide "__next.ruta.__PAGE__.txt". Crea esas copias.
import fs from 'node:fs'; import path from 'node:path'; let n=0;
const hojas=(d,pre)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?hojas(path.join(d,e.name),`${pre}.${e.name}`):[[path.join(d,e.name),`${pre}.${e.name}`]]);
const andar=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if(!e.isDirectory())continue;const x=path.join(d,e.name);
 if(e.name.startsWith('__next.')) for(const [de,a] of hojas(x,e.name)){fs.copyFileSync(de,path.join(d,a));n++} else if(e.name!=='_next') andar(x)}};
andar('out'); console.log(`Archivos de navegación listos: ${n}`);
