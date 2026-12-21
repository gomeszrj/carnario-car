import type { Metadata } from 'next';
import { Estoque } from '@/components/Estoque';
import { getVehicles } from '@/lib/data';
import { JsonLd, migalhas } from '@/lib/jsonld';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Estoque de seminovos em São Gonçalo', description: 'Todos os carros à venda na Canário Car, com fotos e preços. Filtre por tipo, preço, GNV, câmbio automático e promissória.', alternates: { canonical: '/estoque' } };
export default async function P() { const v = await getVehicles(); return <><JsonLd d={migalhas(['Início', '/'], ['Estoque', '/estoque'])} /><header className="cab c"><h1>Estoque</h1><p>Fotos reais, tiradas na loja. Preço e disponibilidade se confirmam no atendimento.</p></header><section className="est c"><Estoque carros={v} /></section></>; }
