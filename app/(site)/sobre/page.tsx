import type { Metadata } from 'next';
import { Loja } from '@/components/Loja';
import { Linhas, quebra } from '@/components/ui';
import { getSettings } from '@/lib/data';
import { asset, go } from '@/lib/format';
export const revalidate = 300;
export const metadata: Metadata = { title: 'A loja: seminovos na Trindade desde 2007', description: 'Conheça a Canário Car, concessionária de seminovos fundada em 2007 na Trindade, em São Gonçalo.', alternates: { canonical: '/sobre' } };
export default async function P() { const s = await getSettings(); return <><section className="faixa amar loja" style={{ paddingTop: 'calc(var(--topo) + 40px)' }}><div className="c dois"><div><Linhas as="h1" className="gde" linhas={quebra(s.about.title, 11)} />{s.about.text.split('\n\n').map((p, i) => <p className="tx" key={i} style={i ? { marginTop: -10 } : undefined}>{p}</p>)}<a className="bt p" data-ima href={go('/estoque')}>Ver o estoque</a></div><img src={asset('/mascote.webp')} alt="Mascote da Canário Car, de boné e camiseta da loja" width={546} height={703} /></div></section><section className="faixa"><div className="c"><Linhas linhas={['Vem ver', 'de perto']} /><Loja c={s.contact} /></div></section></>; }
