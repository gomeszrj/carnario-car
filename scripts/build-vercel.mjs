// Build na Vercel: prepara o banco (se já estiver ligado) e gera o site.
import { spawnSync } from 'node:child_process';
import { DB_URL } from '../lib/db-url.mjs';
const roda = (c, a) => { const r = spawnSync(c, a, { stdio: 'inherit' }); if (r.status) process.exit(r.status ?? 1); };
if (!DB_URL) console.log('Banco ainda não ligado: o site público usa o conteúdo inicial e o painel fica desativado.');
else if (process.env.VERCEL_ENV === 'production') roda('node', ['db/migrate.mjs']);
roda('npx', ['next', 'build']);
