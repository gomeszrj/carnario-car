import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { getRentals } from '@/lib/data';
import { Agenda, type Reserva } from '@/components/Locadora';
export default async function Locacoes(){
 await requireUser('admin');
 const [ofertas,lista]=await Promise.all([getRentals(),db()<Reserva[]>`select id,unit,offer,customer,phone,state,starts_on::text as ini,ends_on::text as fim,deposit,week from rental_bookings order by (state='retirada') desc, (state='reservada') desc, starts_on desc`]);
 return <><div className="topa"><div><h1>Locações</h1><p className="sub">Agenda de retiradas e devoluções</p></div><a className="mi" href="/admin/aluguel">Ofertas e tarifas →</a></div>
 <Agenda lista={lista} ofertas={ofertas} hoje={new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})}/></>
}
