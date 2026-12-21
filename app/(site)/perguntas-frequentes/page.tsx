import type { Metadata } from 'next';
import { BotaoZap, Migalhas } from '@/components/ui';
import { getFaqs, getSettings } from '@/lib/data';
import { JsonLd, perguntas } from '@/lib/jsonld';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Perguntas frequentes', description: 'Garantia, promissória, troca, simulação e aluguel: respostas diretas da Canário Car, em São Gonçalo.', alternates: { canonical: '/perguntas-frequentes' } };
const G = [['compra', 'Compra'], ['promissoria', 'Promissória'], ['troca', 'Troca'], ['aluguel', 'Aluguel'], ['atendimento', 'Atendimento']] as const;
export default async function P() { const [f, s] = await Promise.all([getFaqs(), getSettings()]); return <div className="c pag estr">{f.length > 0 && <JsonLd d={perguntas(f)} />}<Migalhas l={[['Início', '/'], ['Perguntas frequentes']]} /><h1>Perguntas frequentes</h1>{G.map(([k, n]) => { const l = f.filter(q => q.category === k); return l.length > 0 && <section key={k} className="per"><h2>{n}</h2>{l.map(q => <details key={q.id}><summary>{q.question}</summary><p>{q.answer}</p></details>)}</section>; })}<section className="per"><h2>Ficou outra dúvida?</h2><BotaoZap n={s.contact.whatsapp} texto="Olá, tenho uma dúvida.">Perguntar no WhatsApp</BotaoZap></section></div>; }
