import type { Metadata } from 'next';
import { Aluguel } from '@/components/Aluguel';
import { Icone } from '@/components/icones';
import { Migalhas } from '@/components/ui';
import { getRentals, getSettings } from '@/lib/data';
import { wa } from '@/lib/format';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Aluguel de carros por semana em São Gonçalo', description: 'Alugue por semana na Canário Car. Escolha o carro e a caução, veja o valor na hora e peça a disponibilidade.', alternates: { canonical: '/aluguel' } };
const R = [['documentos', 'Documentos'], ['prazo', 'Prazo mínimo'], ['quilometragem', 'Quilometragem'], ['devolucao', 'Retirada, devolução e caução'], ['cancelamento', 'Cancelamento'], ['manutencao', 'Manutenção'], ['seguro', 'Seguro e proteção']] as const;
export default async function P() {
  const [r, s] = await Promise.all([getRentals(), getSettings()]), tem = R.filter(([k]) => s.rental[k]), falta = R.filter(([k]) => !s.rental[k]).map(x => x[1].toLowerCase());
  return <div className="c pag"><Migalhas l={[['Início', '/'], ['Aluguel']]} /><h1>Aluguel por semana</h1><p className="sob">Escolha o carro e a caução. O valor da semana aparece na hora.</p><Aluguel l={r} whats={s.contact.whatsapp} />
    <section className="regras"><h2>Regras do aluguel</h2>{tem.length > 0 && <dl>{tem.map(([k, n]) => <div key={k}><dt>{n}</dt><dd>{s.rental[k]}</dd></div>)}</dl>}{falta.length > 0 && <p className="falta"><Icone n="alerta" /><span>Confirme com a loja antes de fechar: {falta.join('; ')}. <a href={wa(s.contact.whatsapp, `Olá! Quero alugar um carro. Podem me explicar as regras de ${falta.join(', ')}?`)} data-ev="whatsapp" target="_blank" rel="noopener">Perguntar no WhatsApp</a></span></p>}</section></div>;
}
