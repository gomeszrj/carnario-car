// Devolve um backup para um banco que já passou por db:migrate. Uso: npm run restore -- backups/ARQUIVO.json --substituir
import { readFile } from 'node:fs/promises';
import { sql } from './connect.mjs';
const [arq, ok] = process.argv.slice(2); if (!arq || ok !== '--substituir') { console.error('Isto troca todo o conteúdo do banco pelo do backup. Uso: npm run restore -- ARQUIVO.json --substituir'); process.exit(1); }
const b = JSON.parse(await readFile(arq, 'utf8')); if (b.versao !== 2) { console.error('Backup de outra versão.'); process.exit(1); }
const T = ['vehicles', 'payment_options', 'slug_redirects', 'photos', 'rentals', 'faqs', 'testimonials', 'settings', 'settings_history', 'leads', 'lead_events', 'daily_stats'];
await sql.begin(async tx => {
  await tx`truncate ${tx(['vehicles', 'media', 'rentals', 'faqs', 'testimonials', 'settings', 'settings_history', 'leads', 'daily_stats'])} cascade`;
  for (const m of b.media) await tx`insert into media (id, mime, private, bytes, created_at) values (${m.id}, ${m.mime}, ${m.private}, decode(${m.bytes}, 'base64'), ${m.created_at})`;
  for (const t of [...T, 'lead_files']) if (b[t].length) await tx`insert into ${tx(t)} select * from json_populate_recordset(null::${tx.unsafe(t)}, ${JSON.stringify(b[t])}::text::json)`;
  for (const t of ['settings_history', 'lead_events']) await tx`select setval(pg_get_serial_sequence(${t}, 'id'), (select coalesce(max(id), 0) + 1 from ${tx(t)}), false)`;
});
console.log(`Restaurado: ${b.vehicles.length} veículos, ${b.media.length} imagens, ${b.leads.length} pedidos.`); await sql.end();
