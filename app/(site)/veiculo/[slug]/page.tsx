import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Ficha } from '@/components/Ficha';
import { getSettings, getVehicle, getVehicles } from '@/lib/data';
import { catName, full, price, shot } from '@/lib/format';
import { carro, JsonLd, migalhas, resumo } from '@/lib/jsonld';
export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getVehicles()).map(v => ({ slug: v.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const v = await getVehicle((await params).slug); if (!v) return { title: 'Veículo não encontrado' }; const f = shot(v); return { title: `${full(v)} à venda`, description: resumo(v), alternates: { canonical: '/veiculo/' + v.slug }, openGraph: { title: full(v), description: resumo(v), images: f ? [{ url: f.url, width: f.width, height: f.height, alt: full(v) }] : undefined } }; }
export default async function P({ params }: P) { const v = await getVehicle((await params).slug); if (!v) notFound(); const [t, s] = await Promise.all([getVehicles(), getSettings()]);
  const outros = t.filter(o => o.id !== v.id).sort((a, b) => +(b.category === v.category) - +(a.category === v.category) || Math.abs(price(a) - price(v)) - Math.abs(price(b) - price(v))).slice(0, 3);
  return <><JsonLd d={[carro(v), migalhas(['Início', '/'], ['Estoque', '/estoque'], [catName(v.category), '/categoria/' + v.category], [full(v), '/veiculo/' + v.slug])]} /><Ficha v={v} outros={outros} whats={s.contact.whatsapp} /></>; }
