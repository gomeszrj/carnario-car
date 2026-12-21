// Cria as tabelas e, se o banco estiver vazio, carrega o conteúdo inicial.
import { readFile } from 'node:fs/promises';
import { sql } from './connect.mjs';
const here = p => new URL(p, import.meta.url);
await sql.unsafe(await readFile(here('./schema.sql'), 'utf8'));
const [{ n }] = await sql`select count(*)::int n from vehicles`;
const [{ s }] = await sql`select count(*)::int s from settings`;
if (!n && !s) {
  const seed = JSON.parse(await readFile(here('./seed.json'), 'utf8'));
  await sql.begin(async tx => {
    for (const { photos, ...v } of seed.vehicles) {
      const [row] = await tx`insert into vehicles ${tx(v)} returning id`;
      await tx`insert into photos ${tx(photos.map((p, i) => ({ depth: null, ...p, vehicle_id: row.id, position: i })))}`;
    }
    for (const r of seed.rentals) await tx`insert into rentals ${tx({ ...r, tiers: tx.json(r.tiers) })}`;
    await tx`insert into faqs ${tx(seed.faqs)}`;
    for (const [key, value] of Object.entries(seed.settings)) await tx`insert into settings ${tx({ key, value: tx.json(value) })}`;
  });
  console.log(`Banco criado com ${seed.vehicles.length} veículos.`);
} else console.log('Banco atualizado. O conteúdo existente foi mantido.');
await sql.end();
