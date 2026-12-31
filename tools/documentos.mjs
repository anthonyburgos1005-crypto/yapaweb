// Crea la cotización, el contrato y la guía del panel en PDF. Edita documentos/*.html y ejecuta: node tools/documentos.mjs
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const uri=(f,t)=>`data:${t};base64,${fs.readFileSync(f).toString('base64')}`, svg='image/svg+xml';
const css=`@font-face{font-family:G;src:url(${uri('node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2','font/woff2')});font-weight:100 900}`+fs.readFileSync('documentos/estilo.css','utf8');
const b=await chromium.launch({channel:'msedge'}).catch(()=>chromium.launch({channel:'chrome'}));fs.mkdirSync('capturas',{recursive:true});
await Promise.all([['cotizacion','Cotizacion_Yapaweb'],['contrato','Contrato_Yapaweb'],['guia-panel','Guia_panel_Yapaweb']].map(async([n,pdf])=>{const p=await b.newPage({viewport:{width:794,height:1122},deviceScaleFactor:1.5});
 await p.setContent(`<!doctype html><html lang="es"><meta charset="utf-8"><title>${pdf.replace('_',' ')}</title><style>${css}</style>`+fs.readFileSync(`documentos/${n}.html`,'utf8').replaceAll('%CLARO%',uri('public/marca/logo-fondo-oscuro.svg',svg)).replaceAll('%OSCURO%',uri('public/marca/logo-fondo-claro.svg',svg)));
 await p.evaluate(()=>document.fonts.ready);await p.pdf({path:`documentos/${pdf}.pdf`,preferCSSPageSize:true,printBackground:true});
 const hs=await p.$$('.p');for(let i=0;i<hs.length;i++)await hs[i].screenshot({path:`capturas/${n}-${i+1}.png`});
 console.log(pdf,'páginas',hs.length,'libre sobre el pie (px)',await p.evaluate(()=>[...document.querySelectorAll('.p')].map(e=>{const f=e.querySelector('.f').getBoundingClientRect().top;return Math.round(f-Math.max(...[...e.children].filter(c=>!c.matches('.f')).map(c=>c.getBoundingClientRect().bottom)))})))}));
await b.close();
