// Compila la web con datos inventados en "out-demo", para probar el panel. Uso: npm run demo
import { execSync } from 'node:child_process'; import fs from 'node:fs';
const env = { ...process.env, NEXT_PUBLIC_DEMO: '1' };
fs.rmSync('out-demo', { recursive: true, force: true });
execSync('npx next build', { env, stdio: 'inherit' }); execSync('node tools/arreglar.mjs', { stdio: 'inherit' }); fs.renameSync('out', 'out-demo');
