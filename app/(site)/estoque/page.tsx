import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Catalogo } from '@/components/Catalogo';
import { Card, Migalhas } from '@/components/ui';
import { getVehicles } from '@/lib/data';
import { combina, endereco, facetas, ler, ordena, POR_PAGINA, vazio } from '@/lib/filtro';
import { price } from '@/lib/format';
import { JsonLd, migalhas } from '@/lib/jsonld';
export const metadata: Metadata = { title: 'Estoque de seminovos em São Gonçalo', description: 'Todos os carros à venda na Canário Car, com fotos e preços. Filtre por marca, preço, ano, câmbio, combustível e promissória.', alternates: { canonical: '/estoque' } };
const CONHECE = new Set(['q', 'marca', 'modelo', 'categoria', 'cambio', 'combustivel', 'condicao', 'preco_min', 'preco_max', 'ano_min', 'ano_max', 'km_max', 'reservados', 'ordem', 'pagina']);
export default async function P({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [sp, carros] = await Promise.all([searchParams, getVehicles()]), f = ler(sp, carros), certo = new URL(endereco(f), 'http://x').searchParams;
  // endereço com valor inválido ou vazio é corrigido; parâmetros de campanha (utm) ficam como estão
  if (Object.entries(sp).some(([k, v]) => CONHECE.has(k) && certo.get(k) !== (Array.isArray(v) ? v.join(',') : v))) redirect(endereco(f));
  const lista = ordena(carros.filter(v => combina(v, f)), f.ordem), fac = facetas(carros, f), ps = carros.map(v => price(v) / 100), an = carros.map(v => v.year), mostra = lista.slice(0, f.pagina * POR_PAGINA), nomes = Object.fromEntries([fac.marca, fac.modelo, fac.categoria, fac.cambio, fac.combustivel, fac.condicao].flat().map(o => [o.v, o.n]));
  return <div className="c pag"><JsonLd d={migalhas(['Início', '/'], ['Estoque', '/estoque'])} /><Migalhas l={[['Início', '/'], ['Estoque']]} /><h1>Estoque de veículos</h1>
    <Catalogo filtro={f} fac={fac} lim={{ preco: [Math.min(...ps, 0) || Math.min(...ps), Math.max(...ps, 0)], ano: [Math.min(...an), Math.max(...an)] }} total={lista.length} nomes={nomes}>
      {lista.length ? <><h2 className="sr">Resultados</h2><ul className="grade tres">{mostra.map((v, i) => <Card key={v.id} v={v} eager={i < 3} />)}</ul>{mostra.length < lista.length && <p className="mais"><span>Mostrando {mostra.length} de {lista.length}</span><Link className="bt esc" href={endereco({ ...f, pagina: f.pagina + 1 })} scroll={false} replace>Carregar mais</Link></p>}</>
        : <div className="nada"><h2>Nenhum veículo com esses filtros</h2><p>Tente tirar um filtro ou aumentar a faixa de preço.</p><div className="bts"><Link className="bt" href={endereco(vazio())}>Limpar filtros</Link></div></div>}</Catalogo></div>;
}
