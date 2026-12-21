import postgres from 'postgres';
if (!process.env.DATABASE_URL) { console.error('Falta DATABASE_URL (veja .env.example).'); process.exit(1); }
export const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, onnotice: () => {} });
