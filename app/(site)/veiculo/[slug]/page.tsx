import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { Anuncio, parecidos } from '@/components/Anuncio';
import { getSettings, getVehicle, getVehicles, novoEndereco } from '@/lib/data';
import { catName, full, shot } from '@/lib/format';
import { carro, JsonLd, migalhas, resumo } from '@/lib/jsonld';
export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getVehicles()).map(v => ({ slug: v.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const v = await getVehicle((await params).slug); if (!v) return { title: 'Veículo não encontrado', robots: { index: false } }; const f = shot(v); return { title: `${full(v)} à venda`, description: resumo(v), alternates: { canonical: '/veiculo/' + v.slug }, ...(v.status === 'vendido' && { robots: { index: false } }), openGraph: { title: full(v), description: resumo(v), url: '/veiculo/' + v.slug, images: f ? [{ url: f.url, width: f.width, height: f.height, alt: full(v) }] : undefined } }; }
export default async function P({ params }: P) {
  const { slug } = await params, v = await getVehicle(slug); if (!v) { const n = await novoEndereco(slug); if (n) permanentRedirect('/veiculo/' + n); notFound(); } const [t, s] = await Promise.all([getVehicles(), getSettings()]);
  return <><JsonLd d={[carro(v), migalhas(['Início', '/'], ['Estoque', '/estoque'], [catName(v.category), '/categoria/' + v.category], [full(v), '/veiculo/' + v.slug])]} /><Anuncio v={v} outros={parecidos(v, t)} s={s} /></>;
}
