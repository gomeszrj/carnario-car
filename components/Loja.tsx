import { dia, feriados, agora, hours, maps, wa } from '@/lib/format';
import type { Settings } from '@/lib/types';
import { Aberto } from './Aberto';
import { Icone } from './icones';
import { Zap } from './ui';
export function Loja({ c }: { c: Settings['contact'] }) {
  const fer = [...feriados(c.holidays)].filter(([d]) => d >= agora().dia).sort().slice(0, 4);
  return <div className="loja3"><div><Icone n="pino" t={26} /><h3>Endereço</h3><p>{c.street}<br />{c.district}, {c.city} {c.state}</p><a className="bt v" data-ev="rota" href={maps(c)} target="_blank" rel="noopener">Traçar rota</a></div>
    <div><Icone n="hora" t={26} /><h3>Horário</h3><p>Segunda a sexta, {hours(c.week)}<br />Sábado, {hours(c.saturday)}<br />Domingo, {c.sunday ? hours(c.sunday) : 'fechado'}</p>{fer.length > 0 && <p className="nota">Fechado em {fer.map(([d, n]) => `${dia(d).slice(0, 5)} (${n})`).join(', ')}</p>}<Aberto c={c} /></div>
    <div><Icone n="fone" t={26} /><h3>Atendimento</h3><ul><li><a data-ev="whatsapp" href={wa(c.whatsapp, 'Olá, quero mais informações!')} target="_blank" rel="noopener"><Zap />WhatsApp {c.phone}</a></li><li><a data-ev="ligar" href={'tel:+' + c.whatsapp}><Icone n="fone" />Ligar para a loja</a></li><li><a href={'mailto:' + c.email}><Icone n="email" />{c.email}</a></li><li><a href={`https://www.instagram.com/${c.instagram}`} target="_blank" rel="noopener"><Icone n="insta" />@{c.instagram}</a></li></ul></div></div>;
}
