// Salva todo o conteúdo em backups/AAAA-MM-DD-HHMM.json (sem senhas nem sessões).
import { mkdir, writeFile } from 'node:fs/promises';
import { sql } from './connect.mjs';
const out = {};
for (const t of ['vehicles', 'photos', 'rentals', 'rental_bookings', 'faqs', 'testimonials', 'settings', 'leads']) out[t] = await sql`select * from ${sql(t)}`;
out.media = (await sql`select id, mime, encode(bytes, 'base64') bytes, created_at from media`);
await mkdir('backups', { recursive: true });
const f = `backups/${new Date().toISOString().slice(0, 16).replace('T', '-').replace(':', '')}.json`;
await writeFile(f, JSON.stringify(out)); console.log(`Backup salvo em ${f}: ${out.vehicles.length} veículos, ${out.leads.length} pedidos.`); await sql.end();
