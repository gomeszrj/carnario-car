import type { Metadata } from 'next';
import { Aluguel } from '@/components/Aluguel';
import { getRentals, getSettings } from '@/lib/data';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Aluguel de carros por semana em São Gonçalo', description: 'Alugue Sandero, Logan, Fiesta ou HB20 por semana na Canário Car. Você escolhe a caução e vê na hora quanto fica.', alternates: { canonical: '/aluguel' } };
export default async function P() { const [r, s] = await Promise.all([getRentals(), getSettings()]); return <><header className="cab c"><h1>{s.home.tituloAluguel||'Aluguel'}</h1><p>{s.home.textoAluguel||'Você escolhe quanto vai pagar por semana de acordo com a sua caução.'}</p></header><section className="est c"><Aluguel rentals={r} whats={s.contact.whatsapp} /></section></>; }
