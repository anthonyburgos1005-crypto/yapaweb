import { chromium } from 'playwright-core'; import sharp from 'sharp';
const b=await chromium.launch({channel:'msedge'});const R=['/servicios/','/proyectos/','/proyectos/hoteles-sagitario/','/nosotros/','/contacto/','/cotizador/'];
for(const [n,w,h,tw] of [['pc',1440,900,480],['cel',390,844,240]]){const t=await Promise.all(R.map(async r=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:n==='cel',hasTouch:n==='cel',reducedMotion:'reduce'});const p=await c.newPage();await p.goto('http://localhost:4321'+r);
 await p.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});const s=await p.screenshot({fullPage:true});const m=await sharp(s).resize({width:tw}).toBuffer({resolveWithObject:true});return sharp(m.data).extract({left:0,top:0,width:tw,height:Math.min(m.info.height,1500)}).toBuffer()}));
 const f=n==='pc'?3:6;for(let k=0;k<R.length;k+=f)await sharp({create:{width:f*(tw+8),height:1500,channels:3,background:'#f0f'}}).composite(t.slice(k,k+f).map((input,i)=>({input,left:i*(tw+8),top:0}))).jpeg({quality:85}).toFile(`capturas/yo/pag-${n}-${k}.jpg`)}
await b.close();
