import type { Metadata } from 'next';
import { Loja } from '@/components/Loja';
import { Linhas } from '@/components/ui';
import { Contato } from '@/components/Vender';
import { getSettings } from '@/lib/data';
import { JsonLd, loja } from '@/lib/jsonld';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Contato e localização em São Gonçalo', description: 'Endereço, horário, telefone e WhatsApp da Canário Car, na Trindade, em São Gonçalo.', alternates: { canonical: '/contato' } };
export default async function P() { const s = await getSettings(); return <><JsonLd d={loja(s)} /><header className="cab c"><h1>Contato</h1></header><section className="est c"><Loja c={s.contact} /></section><section className="faixa amar"><div className="c dois"><Linhas linhas={['Mande sua', 'mensagem']} /><Contato whats={s.contact.whatsapp} /></div></section></>; }
