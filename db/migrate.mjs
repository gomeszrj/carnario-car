// Aplica as migrações que faltam e, se o banco estiver vazio, carrega o conteúdo inicial. Uso: npm run db:migrate [-- --voltar]
import { readdir, readFile } from 'node:fs/promises';
import { sql } from './connect.mjs';
const dir = new URL('./migrations/', import.meta.url), le = f => readFile(new URL(f, dir), 'utf8');
await sql`create table if not exists schema_migrations (name text primary key, at timestamptz not null default now())`; await sql`alter table schema_migrations enable row level security`;
const feitas = new Set((await sql`select name from schema_migrations`).map(r => r.name)), todas = (await readdir(dir)).filter(f => /^\d+_.*\.sql$/.test(f) && !f.endsWith('.down.sql')).sort();
if (process.argv.includes('--voltar')) {
  const ult = todas.filter(f => feitas.has(f)).at(-1); if (!ult || ult.startsWith('001')) { console.log('Nada para voltar.'); process.exit(0); }
  const texto = await le(ult.replace('.sql', '.down.sql')); await sql.begin(async tx => { await tx.unsafe(texto); }); console.log('Voltou:', ult); await sql.end(); process.exit(0);
}
// cada migração roda inteira ou não roda
for (const f of todas) if (!feitas.has(f)) { const texto = await le(f); await sql.begin(async tx => { await tx.unsafe(texto); await tx`insert into schema_migrations (name) values (${f})`; }); console.log('Migração aplicada:', f); }
const [{ n }] = await sql`select (select count(*) from vehicles) + (select count(*) from settings) as n`;
if (!+n) {
  const seed = JSON.parse(await readFile(new URL('./seed.json', import.meta.url), 'utf8'));
  await sql.begin(async tx => {
    for (const { photos, payments, ...v } of seed.vehicles) {
      const [row] = await tx`insert into vehicles ${tx({ ...v, published_at: new Date() })} returning id`;
      await tx`insert into photos ${tx(photos.map((p, i) => ({ ...p, vehicle_id: row.id, position: i })))}`;
      if (payments.length) await tx`insert into payment_options ${tx(payments.map(p => ({ ...p, vehicle_id: row.id })))}`;
    }
    for (const r of seed.rentals) await tx`insert into rentals ${tx({ ...r, tiers: tx.json(r.tiers) })}`;
    await tx`insert into faqs ${tx(seed.faqs)}`;
    for (const [key, value] of Object.entries(seed.settings)) await tx`insert into settings ${tx({ key, value: tx.json(value) })}`;
  });
  console.log(`Banco criado com ${seed.vehicles.length} veículos.`);
} else console.log('Banco atualizado. O conteúdo existente foi mantido.');
await sql.end();
