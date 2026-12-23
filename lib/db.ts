import 'server-only';
import postgres from 'postgres';
import { conexao, DB_URL } from './db-url.mjs';
const g = globalThis as unknown as { __sql?: postgres.Sql };
export const hasDb = !!DB_URL;
export function db() {
  if (!hasDb) throw new Error('DATABASE_URL não configurada');
  if (g.__sql) return g.__sql;
  const { url, ssl } = conexao();
  // O pooler de transações do Supabase exige uma consulta por vez em cada conexão.
  return (g.__sql = postgres(url, { ssl, max: 5, max_pipeline: 1, prepare: false, idle_timeout: 20, connect_timeout: 8, onnotice: () => {} }));
}
/** Limita tentativas por chave em janelas fixas. Devolve false quando passou do limite. */
export async function allow(key: string, max: number, seconds: number) {
  const slot = Math.floor(Date.now() / 1000 / seconds), sql = db();
  const [r] = await sql`insert into rate_limits (key, slot) values (${key}, ${slot}) on conflict (key, slot) do update set hits = rate_limits.hits + 1 returning hits`;
  if (r.hits === 1) await sql`delete from rate_limits where key = ${key} and slot < ${slot}`;
  return r.hits <= max;
}
