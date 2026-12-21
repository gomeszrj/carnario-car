import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Estoque } from '@/components/Estoque';
import { getVehicles } from '@/lib/data';
import { CATEGORIES, catName, go } from '@/lib/format';
import { JsonLd, migalhas } from '@/lib/jsonld';
export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => CATEGORIES.map(([slug]) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, n = catName(slug); return { title: `${n} seminovo em São Gonçalo`, description: `${n} à venda na Canário Car, na Trindade, em São Gonçalo. Fotos reais, preço e proposta pelo WhatsApp.`, alternates: { canonical: '/categoria/' + slug } }; }
export default async function P({ params }: P) { const { slug } = await params; if (!CATEGORIES.some(c => c[0] === slug)) notFound(); const v = (await getVehicles()).filter(c => c.category === slug), n = catName(slug);
  return <><JsonLd d={migalhas(['Início', '/'], ['Estoque', '/estoque'], [n, '/categoria/' + slug])} /><header className="cab c"><nav className="mig" aria-label="Você está em"><a href={go('/')}>Início</a> / <a href={go('/estoque')}>Estoque</a> / <span>{n}</span></nav><h1>{n}</h1></header><section className="est c">{v.length ? <Estoque carros={v} categoria={slug} /> : <p>Nenhum veículo desse tipo no momento. <a href={go('/estoque')}>Ver todo o estoque</a></p>}</section></>; }
