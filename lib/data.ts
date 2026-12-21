import 'server-only';
import { cache } from 'react';
import { db, hasDb } from './db';
import seed from '@/db/seed.json';
import type { Faq, Rental, Settings, Testimonial, Vehicle } from './types';

const base = seed as unknown as { vehicles: Omit<Vehicle, 'id'>[]; rentals: Omit<Rental, 'id' | 'active'>[]; faqs: Omit<Faq, 'id' | 'active'>[]; settings: Settings };
const photosJson = `coalesce((select json_agg(json_build_object('id',p.id,'kind',p.kind,'url',p.url,'small',p.small,'depth',p.depth,'width',p.width,'height',p.height) order by p.position) from photos p where p.vehicle_id = v.id), '[]') as photos`;

/** Sem banco configurado, o site mostra o conteúdo inicial. */
export const getVehicles = cache(async (all = false): Promise<Vehicle[]> => {
  if (!hasDb) return base.vehicles.map(v => ({ ...v, id: v.slug }));
  const sql = db();
  return await sql<Vehicle[]>`select v.*, ${sql.unsafe(photosJson)} from vehicles v ${all ? sql`` : sql`where v.status = 'ativo'`} order by v.position, v.created_at desc`;
});
export const getVehicle = cache(async (slug: string): Promise<Vehicle | null> => {
  if (!hasDb) return (await getVehicles()).find(v => v.slug === slug) ?? null;
  const sql = db();
  return (await sql<Vehicle[]>`select v.*, ${sql.unsafe(photosJson)} from vehicles v where v.slug = ${slug} and v.status <> 'oculto'`)[0] ?? null;
});
export const getRentals = cache(async (all = false): Promise<Rental[]> => hasDb
  ? await db()<Rental[]>`select * from rentals where active or ${all} order by position` : base.rentals.map((r, i) => ({ ...r, id: String(i), active: true })));
export const getFaqs = cache(async (all = false): Promise<Faq[]> => hasDb
  ? await db()<Faq[]>`select * from faqs where active or ${all} order by position` : base.faqs.map((r, i) => ({ ...r, id: String(i), active: true })));
export const getTestimonials = cache(async (all = false): Promise<Testimonial[]> => hasDb
  ? await db()<Testimonial[]>`select * from testimonials where active or ${all} order by position` : []);
export const getSettings = cache(async (): Promise<Settings> => {
  if (!hasDb) return base.settings;
  const rows = await db()<{ key: keyof Settings; value: object }[]>`select key, value from settings`, out = structuredClone(base.settings) as Settings;
  for (const r of rows) if (out[r.key]) Object.assign(out[r.key], r.value);
  return out;
});
