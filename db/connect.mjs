import postgres from 'postgres';
import { conexao, DB_URL } from '../lib/db-url.mjs';
if (!DB_URL) { console.error('Falta DATABASE_URL (veja .env.example).'); process.exit(1); }
const { url, ssl } = conexao();
export const sql = postgres(url, { ssl, max: 1, prepare: false, onnotice: () => {} });
