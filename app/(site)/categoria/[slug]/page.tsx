import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, Migalhas } from '@/components/ui';
import { getVehicles } from '@/lib/data';
import { ordena } from '@/lib/filtro';
import { brl, CATEGORIES, catName, price } from '@/lib/format';
import { JsonLd, migalhas } from '@/lib/jsonld';
export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => CATEGORIES.map(([slug]) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, n = catName(slug); return { title: `${n} seminovo em São Gonçalo`, description: `${n} à venda na Canário Car, na Trindade, em São Gonçalo. Fotos reais, preço e proposta direto com a loja.`, alternates: { canonical: '/categoria/' + slug } }; }
export default async function P({ params }: P) {
  const { slug } = await params; if (!CATEGORIES.some(c => c[0] === slug)) notFound(); const todos = await getVehicles(), v = ordena(todos.filter(c => c.category === slug), 'relevancia'), n = catName(slug), menor = v.length ? Math.min(...v.map(price)) : 0;
  return <div className="c pag"><JsonLd d={migalhas(['Início', '/'], ['Estoque', '/estoque'], [n, '/categoria/' + slug])} /><Migalhas l={[['Início', '/'], ['Estoque', '/estoque'], [n]]} /><div className="tit"><h1>{n}</h1>{v.length > 0 && <Link className="lk" href={'/estoque?categoria=' + slug}>Filtrar por preço, ano e câmbio</Link>}</div>
    <p className="cont">{v.length ? `${v.length === 1 ? '1 veículo' : `${v.length} veículos`}, a partir de ${brl(menor)}` : 'Nenhum veículo desse tipo no momento.'}</p>{v.length ? <ul className="grade">{v.map((x, i) => <Card key={x.id} v={x} eager={i < 4} nivel="h2" />)}</ul> : <p><Link className="bt" href="/estoque">Ver todo o estoque</Link></p>}
    <nav className="outras" aria-label="Outros tipos"><h2>Outros tipos</h2><ul className="chips">{CATEGORIES.filter(([k]) => k !== slug && todos.some(x => x.category === k)).map(([k, t]) => <li key={k}><Link href={'/categoria/' + k}>{t}</Link></li>)}</ul></nav></div>;
}
