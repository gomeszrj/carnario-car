// Endereço do banco. Aceita DATABASE_URL ou POSTGRES_URL (criada pela integração Supabase da Vercel).
export const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
/** A integração acrescenta parâmetros que o Postgres não conhece, então eles saem e só a exigência de SSL fica. */
export function conexao(bruta = DB_URL) {
  const u = new URL(bruta), modo = u.searchParams.get('sslmode'); u.search = '';
  const remoto = /\.supabase\.(co|com)$/.test(u.hostname) || (modo && modo !== 'disable');
  return { url: u.toString(), ssl: remoto ? 'require' : false };
}
