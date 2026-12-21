// Salva todo o conteúdo em backups/AAAA-MM-DD-HHMM.json. Inclui dados de clientes: guarde em lugar seguro. Senhas e sessões ficam de fora.
import { mkdir, writeFile } from 'node:fs/promises';
import { sql } from './connect.mjs';
export const TABELAS = ['vehicles', 'payment_options', 'slug_redirects', 'photos', 'rentals', 'faqs', 'testimonials', 'settings', 'settings_history', 'leads', 'lead_events', 'lead_files', 'daily_stats'];
const out = { versao: 2, em: new Date().toISOString() }, menos = { settings_history: 'user_id', leads: 'assignee', lead_events: 'user_id' };
for (const t of TABELAS) out[t] = (await sql`select row_to_json(x) j from ${sql(t)} x`).map(r => { const j = r.j; if (menos[t]) j[menos[t]] = null; return j; });
out.media = (await sql`select id, mime, private, encode(bytes, 'base64') bytes, created_at from media`);
await mkdir('backups', { recursive: true }); const f = `backups/${new Date().toISOString().slice(0, 16).replace('T', '-').replace(':', '')}.json`;
await writeFile(f, JSON.stringify(out), { mode: 0o600 }); console.log(`Backup salvo em ${f}: ${out.vehicles.length} veículos, ${out.media.length} imagens, ${out.leads.length} pedidos.`); await sql.end();
