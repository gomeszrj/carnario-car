import type { Metadata } from 'next';
import { BotaoZap } from '@/components/ui';
import { getFaqs, getSettings } from '@/lib/data';
import { JsonLd, perguntas } from '@/lib/jsonld';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Perguntas frequentes', description: 'Garantia, promissória, troca, simulação e aluguel: respostas diretas da Canário Car, em São Gonçalo.', alternates: { canonical: '/perguntas-frequentes' } };
export default async function P() { const [f, s] = await Promise.all([getFaqs(), getSettings()]); return <><JsonLd d={perguntas(f)} /><header className="cab c"><h1>Perguntas</h1></header><section className="est c per">{f.map(q => <details key={q.id}><summary>{q.question}</summary><p>{q.answer}</p></details>)}<p style={{ margin: '44px 0 18px', fontSize: 20 }}>Ficou outra dúvida?</p><BotaoZap n={s.contact.whatsapp} texto="Olá, tenho uma dúvida." evento="whatsapp_duvida">Perguntar no WhatsApp</BotaoZap></section></>; }
