import 'server-only';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { db, hasDb } from './db';
import seed from '@/db/seed.json';
import type { Faq, Rental, Settings, Testimonial, Vehicle } from './types';
export const MARCA = 'site';
const base = seed as unknown as { vehicles: Omit<Vehicle, 'id'>[]; rentals: Omit<Rental, 'id'>[]; faqs: Omit<Faq, 'id' | 'active'>[]; settings: Settings };
const CAMPOS = `v.*, coalesce((select json_agg(json_build_object('id',p.id,'kind',p.kind,'url',p.url,'small',p.small,'focus',p.focus,'alt',p.alt,'width',p.width,'height',p.height) order by p.position) from photos p where p.vehicle_id = v.id), '[]') as photos, coalesce((select json_agg(json_build_object('kind',o.kind,'entry_cents',o.entry_cents,'entry_rule',o.entry_rule,'note',o.note)) from payment_options o where o.vehicle_id = v.id and o.active), '[]') as payments`;
/** Leitura guardada por 5 minutos e refeita na hora em que o painel salva algo. */
const guarda = <T,>(nome: string, f: () => Promise<T>) => cache(unstable_cache(f, [nome], { tags: [MARCA], revalidate: 300 }));
const sementes = () => base.vehicles.map(v => ({ ...v, id: v.slug }) as Vehicle);
const limpo = <T,>(x: T) => JSON.parse(JSON.stringify(x)) as T;

/** Veículos que o público pode ver na lista: disponíveis e reservados. Sem banco, o site mostra o conteúdo inicial. */
export const getVehicles = guarda('veiculos', async (): Promise<Vehicle[]> => hasDb ? limpo([...await db()<Vehicle[]>`select ${db().unsafe(CAMPOS)} from vehicles v where v.status in ('disponivel','reservado') order by v.position, v.created_at desc`]) : sementes());
export const getVehicle = async (slug: string): Promise<Vehicle | null> => {
  const v = (await getVehicles()).find(x => x.slug === slug); if (v || !hasDb) return v ?? null;
  return (await db()<Vehicle[]>`select ${db().unsafe(CAMPOS)} from vehicles v where v.slug = ${slug} and v.status = 'vendido'`)[0] ?? null;
};
export const novoEndereco = async (antigo: string): Promise<string | null> => hasDb ? (await db()`select v.slug from slug_redirects r join vehicles v on v.id = r.vehicle_id where r.old_slug = ${antigo} and v.status in ('disponivel','reservado','vendido')`)[0]?.slug ?? null : null;
/** Só para o painel: inclui rascunhos e arquivados. */
export const todosVeiculos = async (): Promise<Vehicle[]> => await db()<Vehicle[]>`select ${db().unsafe(CAMPOS)} from vehicles v order by v.position, v.created_at desc`;
export const umVeiculo = async (id: string): Promise<Vehicle | null> => /^[0-9a-f-]{36}$/.test(id) ? (await db()<Vehicle[]>`select ${db().unsafe(CAMPOS)} from vehicles v where v.id = ${id}`)[0] ?? null : null;
export const getRentals = guarda('aluguel', async (): Promise<Rental[]> => hasDb ? limpo([...await db()<Rental[]>`select * from rentals where status <> 'oculto' order by position`]) : base.rentals.map((r, i) => ({ ...r, id: String(i) })));
export const todosAlugueis = async (): Promise<Rental[]> => await db()<Rental[]>`select * from rentals order by position`;
export const getFaqs = guarda('faq', async (): Promise<Faq[]> => hasDb ? limpo([...await db()<Faq[]>`select * from faqs where active order by position`]) : base.faqs.map((r, i) => ({ ...r, id: String(i), active: true })));
export const getTestimonials = guarda('depoimentos', async (): Promise<Testimonial[]> => hasDb ? limpo([...await db()<Testimonial[]>`select * from testimonials where active order by position`]) : []);
export const getSettings = guarda('ajustes', async (): Promise<Settings> => {
  const out = structuredClone(base.settings) as Settings; if (!hasDb) return out;
  for (const r of await db()<{ key: keyof Settings; value: object }[]>`select key, value from settings`) if (out[r.key]) Object.assign(out[r.key], r.value); return out;
});
