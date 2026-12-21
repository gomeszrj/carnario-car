import type { Metadata } from 'next';
import Link from 'next/link';
import { Loja } from '@/components/Loja';
import { Migalhas } from '@/components/ui';
import { Visita } from '@/components/Visita';
import { getSettings, getVehicles } from '@/lib/data';
import { JsonLd, loja } from '@/lib/jsonld';
export const revalidate = 300;
export const metadata: Metadata = { title: 'A loja: seminovos na Trindade desde 2007', description: 'Conheça a Canário Car, concessionária de seminovos fundada em 2007 na Trindade, em São Gonçalo.', alternates: { canonical: '/sobre' } };
export default async function P() { const [s, v] = await Promise.all([getSettings(), getVehicles()]), n = v.filter(x => x.status === 'disponivel').length; return <><JsonLd d={loja(s)} /><div className="c pag"><Migalhas l={[['Início', '/'], ['A loja']]} /><div className="hist gde"><div><h1>{s.about.title}</h1>{s.about.text.split('\n\n').map((p, i) => <p className="sob" key={i}>{p}</p>)}<div className="bts"><Link className="bt" href="/estoque">Ver os {n} veículos</Link><Visita c={s.contact} /></div></div><img src="/mascote.webp" alt="Mascote da Canário Car, de boné e camiseta da loja" width={546} height={703} /></div><h2>Visite a loja</h2><Loja c={s.contact} /></div></>; }
