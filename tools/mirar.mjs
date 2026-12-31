// Fotografía la portada por tramos en computadora y celular. Uso: node tools/mirar.mjs [ruta]
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs';
const ruta=process.argv[2]??'/', nom=ruta.replace(/\W+/g,'_')||'_'; fs.mkdirSync('capturas/yo',{recursive:true});
const b=await chromium.launch({channel:'msedge'}).catch(()=>chromium.launch({channel:'chrome'}));
await Promise.all([['pc',1440,900,480,3],['cel',390,844,300,6]].map(async([n,w,h,tw,cols])=>{
  const c=await b.newContext({viewport:{width:w,height:h},isMobile:n==='cel',hasTouch:n==='cel'}); const p=await c.newPage();
  p.on('console',m=>['error','warning'].includes(m.type())&&console.log(n,m.text().slice(0,250))); p.on('pageerror',e=>console.log(n,'ERROR',e.message.slice(0,250)));
  await p.goto(''+(process.argv[3]??"http://localhost:4321")+''+ruta,{waitUntil:'load'}); await p.waitForTimeout(1800);
  const H=await p.evaluate(()=>document.documentElement.scrollHeight), sh=[]; 
  for(let y=0;y<H;y+=h*.92){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(1000);sh.push(await sharp(await p.screenshot()).resize({width:tw}).toBuffer())}
  console.log(n,'alto',H,'desborde',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
  const th=Math.round(h*tw/w), por=cols*(n==='pc'?4:2);
  for(let k=0;k*por<sh.length;k++){const g=sh.slice(k*por,(k+1)*por);
   await sharp({create:{width:cols*(tw+8),height:Math.ceil(g.length/cols)*(th+8),channels:3,background:'#f0f'}}).composite(g.map((input,i)=>({input,left:(i%cols)*(tw+8),top:Math.floor(i/cols)*(th+8)}))).jpeg({quality:85}).toFile(`capturas/yo/${nom}-${n}-${k}.jpg`)}
}));
await b.close();
