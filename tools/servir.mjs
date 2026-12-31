// Sirve la carpeta "out" en http://localhost:4321 para revisarla. Uso: npm run ver
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const raiz=path.resolve(process.argv[2]??'out'), puerto=Number(process.argv[3]??4321), tipos={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.pdf':'application/pdf'};
http.createServer((q,r)=>{let f=path.join(raiz,decodeURIComponent(new URL(q.url,'http://x').pathname)); if(!f.startsWith(raiz)){r.writeHead(403).end();return}
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,'index.html'); const ok=fs.existsSync(f); if(!ok) f=path.join(raiz,'404.html');
 r.writeHead(ok?200:404,{'content-type':tipos[path.extname(f)]??'application/octet-stream'}); fs.createReadStream(f).pipe(r)}).listen(puerto,'127.0.0.1',()=>console.log(`http://localhost:${puerto}`));
