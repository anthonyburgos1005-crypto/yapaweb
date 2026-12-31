// Compila la web apuntando a una base de prueba local, en "out-nube". La usa pruebas/panel.mjs.
import { execSync } from 'node:child_process'; import fs from 'node:fs';
fs.rmSync('out-nube', { recursive: true, force: true });
execSync('npx next build', { env: { ...process.env, NEXT_PUBLIC_DEMO: '', NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321', NEXT_PUBLIC_SUPABASE_KEY: 'clave-publica-de-prueba' }, stdio: 'inherit' }); execSync('node tools/arreglar.mjs', { stdio: 'inherit' }); fs.renameSync('out', 'out-nube');
