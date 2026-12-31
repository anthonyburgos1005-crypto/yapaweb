// Imagen que aparece al compartir el enlace en WhatsApp y redes.
import sharp from 'sharp'; import fs from 'node:fs';
const t=await Promise.all(['hoteles-sagitario','silvia-salas','suplementos-mqg','la-gran-alameda'].map(p=>sharp(`public/proyectos/${p}-mini.webp`).extract({left:0,top:0,width:640,height:620}).resize({width:276}).png().toBuffer()));
await sharp({create:{width:1200,height:630,channels:3,background:'#0A48D0'}}).composite([{input:await sharp(fs.readFileSync('public/marca/logo-fondo-oscuro.svg')).resize({width:860}).png().toBuffer(),left:56,top:80},...t.map((input,i)=>({input,left:24+i*292,top:380}))].map(x=>x)).png({compressionLevel:9}).toFile('public/og.png');
