// Genera el logotipo de la etiqueta: letra propia en trazos, sin depender de ninguna fuente. Uso: npm run logo
import fs from 'node:fs'; import sharp from 'sharp';
const NOCHE='#240A13', VINO='#4B1024', CHAMPAN='#DFC697', BLANCO='#FFFFFF', GIRO=4;
// G es el grosor. Las letras miden 500 de alto y se apoyan en y = 0.
const letras=G=>{const m=G/2, r=250-m, t=m-500, ojo=`M${250-r} -250a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;return{
 y:[336+G,`M${m} ${t}V${-168-m}a168 168 0 0 0 336 0V${t}M${m+336} ${t}V22a168 168 0 0 1-168 168h-70`],
 a:[500,`${ojo}M${500-m} ${t}V${-m}`], p:[500,`${ojo}M${m} ${t}V190`], b:[500,`${ojo}M${m} -652V${-m}`],
 e:[492,`M${m} -250H${500-m}A${r} ${r} 0 1 0 ${(250+r*.5).toFixed(1)} ${(-250+r*.866).toFixed(1)}`],
 w:[504+G,`M${m} ${t}V${-126-m}a126 126 0 0 0 252 0V${t}M${m+252} ${-126-m}a126 126 0 0 0 252 0V${t}`]}};
const sep={ya:44,ap:66,pa:44,we:46,eb:56};
const palabra=(t,G)=>{const L=letras(G),r=[];let x=0;[...t].forEach((c,i)=>{r.push([x,L[c][1]]);x+=L[c][0]+(sep[c+t[i+1]]??0)});return{r,x}};
const G=84, A=palabra('yapa',G), B=palabra('web',G), X=A.x+112, W=B.x+315;
const caja=`-10 -950 ${X+W+30} 1220`;
const etiqueta=`M170 -790H${W-60}a60 60 0 0 1 60 60V80a60 60 0 0 1-60 60H170L0 -110V-540ZM112 -325a46 46 0 1 0 92 0a46 46 0 1 0-92 0Z`;
const trazos=(r,c)=>`<g fill="none" stroke="${c}" stroke-width="${G}" stroke-linecap="round" stroke-linejoin="round">${r.map(([x,d])=>`<path transform="translate(${x} 0)" d="${d}"/>`).join('')}</g>`;
const abre=v=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v}"`;
const logo=(c,f,l)=>`${abre(caja)} role="img" aria-label="yapaweb">${trazos(A.r,c)}<g transform="translate(${X} 60) rotate(-${GIRO})"><path fill="${f}" fill-rule="evenodd" d="${etiqueta}"/><g transform="translate(245 0)">${trazos(B.r,l)}</g></g></svg>`;
// A una tinta: las letras de la etiqueta quedan caladas
const unaTinta=c=>`${abre(caja)} role="img" aria-label="yapaweb"><mask id="m" maskUnits="userSpaceOnUse" x="-100" y="-900" width="${W+200}" height="1200"><path fill="#fff" fill-rule="evenodd" d="${etiqueta}"/><g transform="translate(245 0)">${trazos(B.r,'#000')}</g></mask>${trazos(A.r,c)}<g transform="translate(${X} 60) rotate(-${GIRO})"><path mask="url(#m)" fill="${c}" d="M-50 -850H${W+50}V200H-50Z"/></g></svg>`;
const y=letras(116).y[1];   // el ícono usa un trazo más grueso para leerse en pequeño
const icono=(fondo,f,l,rx=220)=>`${abre('0 0 1000 1000')}>${fondo?`<rect width="1000" height="1000" rx="${rx}" fill="${fondo}"/>`:''}<g transform="rotate(-10 500 500)"><path fill="${f}" fill-rule="evenodd" d="M370 170H780a60 60 0 0 1 60 60V770a60 60 0 0 1-60 60H370L150 640V360ZM232 500a42 42 0 1 0 84 0a42 42 0 1 0-84 0Z"/><path transform="translate(400 590) scale(.74)" fill="none" stroke="${l}" stroke-width="116" stroke-linecap="round" stroke-linejoin="round" d="${y}"/></g></svg>`;
const o={'logo-fondo-oscuro':logo(BLANCO,CHAMPAN,NOCHE),'logo-fondo-claro':logo(NOCHE,CHAMPAN,NOCHE),'logo-blanco':unaTinta(BLANCO),'logo-negro':unaTinta(NOCHE),
 'isotipo':icono(VINO,CHAMPAN,NOCHE),'isotipo-champan':icono(CHAMPAN,VINO,BLANCO),'isotipo-sin-fondo':icono('',VINO,BLANCO)};
fs.mkdirSync('public/marca',{recursive:true}); for(const k in o) fs.writeFileSync(`public/marca/${k}.svg`,o[k]);
fs.writeFileSync('app/icon.svg',o.isotipo); await sharp(Buffer.from(icono(VINO,CHAMPAN,NOCHE,0))).resize(180).png().toFile('app/apple-icon.png');
fs.writeFileSync('lib/logo.ts',`// Generado por tools/logo.mjs\nexport const LOGO = ${JSON.stringify({caja,grosor:G,yapa:A.r,web:B.r,etiqueta,lugar:`translate(${X} 60) rotate(-${GIRO})`,champan:CHAMPAN,noche:NOCHE})} as { caja: string; grosor: number; yapa: [number, string][]; web: [number, string][]; etiqueta: string; lugar: string; champan: string; noche: string };\n`);
// Foto de perfil lista para WhatsApp y redes
fs.mkdirSync('capturas',{recursive:true}); await sharp(Buffer.from(icono(VINO,CHAMPAN,NOCHE,0))).resize(1080).png().toFile('public/marca/perfil-redes.png');
const im=(k,w)=>sharp(Buffer.from(o[k]),{density:150}).resize({width:w}).png().toBuffer(), c=[];
for(const [k,x,yy,w] of [['logo-fondo-oscuro',60,40,620],['logo-blanco',60,280,400],['logo-fondo-claro',800,40,620],['logo-negro',800,280,400],['logo-fondo-claro',1230,300,164],['isotipo',1480,40,200],['isotipo-champan',1480,270,120],['isotipo-sin-fondo',1630,270,120],['isotipo',1480,420,48],['isotipo',1550,420,32],['isotipo',1600,420,16]]) c.push({input:await im(k,w),left:x,top:yy});
await sharp({create:{width:1780,height:490,channels:3,background:'#fff'}}).composite([{input:{create:{width:740,height:490,channels:3,background:VINO}},left:0,top:0},...c]).png().toFile('capturas/logo.png');
