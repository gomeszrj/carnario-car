import type { Metadata } from 'next';
import { Contato } from '@/components/Avaliacao';
import { Loja } from '@/components/Loja';
import { Migalhas } from '@/components/ui';
import { getSettings } from '@/lib/data';
import { JsonLd, loja } from '@/lib/jsonld';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Contato e localização em São Gonçalo', description: 'Endereço, horário, telefone e WhatsApp da Canário Car, na Trindade, em São Gonçalo.', alternates: { canonical: '/contato' } };
export default async function P() { const s = await getSettings(); return <><JsonLd d={loja(s)} /><div className="c pag"><Migalhas l={[['Início', '/'], ['Contato']]} /><h1>Contato</h1><p className="sob">O WhatsApp é o caminho mais rápido. Se preferir, deixe uma mensagem.</p><Loja c={s.contact} /><section className="caixa meio"><h2>Mandar mensagem</h2><Contato whats={s.contact.whatsapp} /></section></div></>; }
