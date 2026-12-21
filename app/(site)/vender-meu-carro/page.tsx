import type { Metadata } from 'next';
import { Linhas } from '@/components/ui';
import { Vender } from '@/components/Vender';
import { getSettings } from '@/lib/data';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Vender meu carro em São Gonçalo', description: 'Venda seu carro para a Canário Car. Mande os dados, receba uma avaliação e feche com pagamento 100% seguro.', alternates: { canonical: '/vender-meu-carro' } };
export default async function P() { const s = await getSettings(); return <section className="faixa verm" style={{ paddingTop: 'calc(var(--topo) + clamp(40px,6vw,88px))' }}><div className="c dois"><div><Linhas as="h1" linhas={['Venda seu', 'carro para', 'a gente']} className="gde" /><p className="tx">Uma solução completa para vender o carro ganhando mais. A avaliação começa aqui e o pagamento é 100% seguro.</p></div><Vender whats={s.contact.whatsapp} /></div></section>; }
