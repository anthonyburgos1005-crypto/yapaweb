// Compila la web para la dirección gratuita de GitHub (…github.io/yapaweb) en "out-github".
import { execSync } from 'node:child_process'; import fs from 'node:fs';
fs.rmSync('out-github', { recursive: true, force: true });
execSync('npx next build', { env: { ...process.env, NEXT_PUBLIC_BASE: '/yapaweb', NEXT_PUBLIC_URL: 'https://anthonyburgos1005-crypto.github.io/yapaweb' }, stdio: 'inherit' }); execSync('node tools/arreglar.mjs', { stdio: 'inherit' }); fs.renameSync('out', 'out-github');
