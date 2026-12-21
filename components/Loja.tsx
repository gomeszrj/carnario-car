import { hours, maps, wa } from '@/lib/format';
import type { Settings } from '@/lib/types';
import { Aberto } from './Aberto';
export function Loja({ c }: { c: Settings['contact'] }) {
  return <div className="con rev"><div><h3>Endereço</h3><p>{c.street}, {c.district}, {c.city} {c.state}</p><a className="bt" data-ima data-evento="rota" href={maps(c)}>Traçar rota no Google Maps</a></div>
    <div><h3>Horário</h3><p>Segunda a sexta, {hours(c.week)}<br />Sábado, {hours(c.saturday)}{c.sunday && <><br />Domingo, {hours(c.sunday)}</>}</p><Aberto c={c} /></div>
    <div><h3>Fale com a gente</h3><p><a data-evento="whatsapp_loja" href={wa(c.whatsapp, 'Olá, quero mais informações!')}>WhatsApp {c.phone}</a><br /><a data-evento="ligacao" href={'tel:+' + c.whatsapp}>Ligar</a><br /><a href={`https://www.instagram.com/${c.instagram}`}>@{c.instagram}</a><br /><a href={'mailto:' + c.email}>{c.email}</a></p></div></div>;
}
