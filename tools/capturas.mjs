// Toma capturas reales de los proyectos del portafolio. Uso: npm run capturas
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import fs from 'node:fs';
const sites = {
  'hoteles-sagitario': ['https://hotelessagitario.com', async p => { await p.getByText('Soy huésped').first().click({timeout:9000}).catch(()=>{}); await p.waitForTimeout(3500); }],
  'silvia-salas': ['https://joyeriasilviasalas.pe/', async()=>{}],
  'suplementos-mqg': ['https://suplementosmqg.com', async p => { await p.getByText(/^moquegua$/i).filter({visible:true}).last().click({timeout:9000}).catch(()=>p.keyboard.press('Escape')); await p.waitForTimeout(1500); }],
  'la-gran-alameda': ['https://lagranalameda.com/', async()=>{}],
};
const only = process.argv[2];
const b = await chromium.launch({channel:'msedge'}).catch(()=>chromium.launch({channel:'chrome'}));
fs.mkdirSync('public/proyectos',{recursive:true}); fs.mkdirSync('capturas',{recursive:true});
for (const [k,[u,prep]] of Object.entries(sites)) { if (only && k!==only) continue;
  for (const [n,w,h,out,max] of [['escritorio',1440,900,1200,4600],['tablet',768,1024,768,3000],['movil',390,844,585,3400]]) {
    const m = n==='movil';
    const c = await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:m?1.5:1,isMobile:m,hasTouch:m,locale:'es-PE'});
    const p = await c.newPage();
    for (let i=0;i<3;i++) { try {
      await p.goto(u,{waitUntil:'load',timeout:60000}); await p.waitForTimeout(4000); await prep(p);
      const H = Math.min(max, await p.evaluate(()=>document.documentElement.scrollHeight));
      for (let y=0;y<H+800;y+=350){ await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y); await p.waitForTimeout(220); }
      await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'})); await p.waitForTimeout(1200);
      const f=`capturas/${k}-${n}.png`;
      await p.screenshot({path:f}); 
      const full = await p.screenshot({fullPage:true,clip:{x:0,y:0,width:w,height:H}});
      await sharp(full).resize({width:out}).webp({quality:74}).toFile(`public/proyectos/${k}-${n}-larga.webp`);
      await sharp(f).resize({width:out}).webp({quality:80}).toFile(`public/proyectos/${k}-${n}.webp`);
      if(n==='escritorio') await sharp(full).resize({width:640}).webp({quality:68}).toFile(`public/proyectos/${k}-mini.webp`);
      console.log('ok',k,n,H); break;
    } catch(e){ console.log('reintento',k,n,e.message.slice(0,90)); await p.waitForTimeout(4000);} }
    await c.close();
  }}
await b.close();
