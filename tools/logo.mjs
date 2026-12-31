// Genera el logotipo en trazos (no depende de ninguna fuente instalada). Uso: npm run logo
import * as fontkit from 'fontkit'; import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
const dir='node_modules/geist/dist/fonts/geist-sans'; const file=fs.readdirSync(dir).find(f=>/^Geist-Bold\.woff2$/.test(f));
const font=fontkit.openSync(path.join(dir,file)); const S=1000/font.unitsPerEm, TR=-30;
const trazo=(t,x0=0)=>{const r=font.layout(t);let x=x0,d='';r.glyphs.forEach((g,i)=>{d+=g.path.scale(S,-S).translate(x,0).toSVG();x+=r.positions[i].xAdvance*S+TR});return{d,x}};
const n=t=>t.replace(/-?\d+\.\d+/g,v=>(+v).toFixed(1));
const a=trazo('yapa'), b=trazo('web',a.x), R=92, cx=b.x+R+34, W=Math.ceil(cx+R+4), Y=-560, H=790;
const y=trazo('y'), box=font.layout('y').glyphs[0].bbox;
const logo=(c1,c2,c3)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${Y} ${W} ${H}" role="img" aria-label="yapaweb."><path fill="${c1}" d="${n(a.d)}"/><path fill="${c2}" d="${n(b.d)}"/><circle fill="${c3}" cx="${cx.toFixed(1)}" cy="${-R}" r="${R}"/></svg>`;
const yw=(box.maxX-box.minX)*S, esc=1.0, tx=(1000-(yw*esc+40+184))/2-box.minX*S, ty=668;
const iso=(f,c1,c2,r=0)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${f?`<rect width="1000" height="1000" rx="${r}" fill="${f}"/>`:''}<g transform="translate(${tx.toFixed(1)} ${ty})"><path fill="${c1}" d="${n(y.d)}"/><circle fill="${c2}" cx="${(box.maxX*S+40+92).toFixed(1)}" cy="-92" r="92"/></g></svg>`;
const L='#FFCB2E',N='#0A1A4A',B='#FFFFFF',A='#0A48D0', o={
 'logo-fondo-oscuro':logo(B,L,L),'logo-fondo-claro':logo(N,A,A),'logo-blanco':logo(B,B,B),'logo-negro':logo(N,N,N),
 'isotipo':iso(A,B,L,220),'isotipo-amarillo':iso(L,N,N,220),'isotipo-sin-fondo':iso('',N,N)};
fs.mkdirSync('public/marca',{recursive:true}); for(const k in o) fs.writeFileSync(`public/marca/${k}.svg`,o[k]);
fs.writeFileSync('app/icon.svg',o.isotipo); await sharp(Buffer.from(iso(A,B,L,0))).resize(180).png().toFile('app/apple-icon.png');
fs.writeFileSync('lib/logo.ts',`// Generado por tools/logo.mjs\nexport const LOGO = { caja: '0 ${Y} ${W} ${H}', yapa: '${n(a.d)}', web: '${n(b.d)}', cx: ${cx.toFixed(1)}, r: ${R} };\n`);
await sharp({create:{width:1400,height:700,channels:3,background:A}}).composite([{input:await sharp(Buffer.from(o['logo-fondo-oscuro'])).resize({width:900}).toBuffer(),left:60,top:60},{input:await sharp(Buffer.from(o.isotipo)).resize(300).toBuffer(),left:1040,top:60},{input:await sharp(Buffer.from(o['isotipo-amarillo'])).resize(200).toBuffer(),left:1040,top:420}]).png().toFile('capturas/logo.png');
