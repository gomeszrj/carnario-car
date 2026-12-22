'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from './auth';
import { db } from './db';
import type { Estado } from './acoes';
import type { Rental } from './types';

const entrada = z.object({
 rental_id:z.uuid(), unit:z.string().trim().toUpperCase().transform(s=>s.replace(/[ -]/g,'')).pipe(z.string().regex(/^[A-Z0-9]{2,18}$/)),
 customer:z.string().trim().min(2).max(90), phone:z.string().transform(s=>s.replace(/[^0-9]/g,'')).pipe(z.string().regex(/^\d{10,13}$/)),
 starts_on:z.iso.date(), ends_on:z.iso.date(), tier:z.string().regex(/^\d+:\d+$/)
});
function falha(e:unknown){
 const code=(e as {code?:string})?.code;
 if(code==='23P01'||code==='23505')return {erro:'Essa unidade já está reservada no período ou ainda não foi devolvida. Confira a agenda.'};
 throw e
}
export async function reservar(_:Estado,f:FormData):Promise<Estado>{
 const u=await requireUser('admin'),p=entrada.safeParse(Object.fromEntries(f));
 if(!p.success)return {erro:'Confira o veículo, a identificação da unidade, o telefone com DDD e as datas.'};
 const {tier,...d}=p.data;
 if(d.ends_on<=d.starts_on)return {erro:'A devolução deve ser posterior à retirada.'};
 try{
 const ok=await db().begin(async sql=>{
  const [r]=await sql<Rental[]>`select * from rentals where id=${d.rental_id} and active for share`;
  const valor=r?.tiers.find(v=>v.deposit+':'+v.week===tier);
  if(!valor)return false;
  const [b]=await sql`insert into rental_bookings ${sql({...d,offer:r.name+' '+r.year,deposit:valor.deposit,week:valor.week})} returning id`;
  await sql`insert into audit_log(user_id,action,entity,entity_id) values (${u.id},'reservou','veículo para locação',${b.id})`;
  return true
 });
 if(!ok)return {erro:'A oferta mudou. Atualize a página e selecione uma tarifa vigente.'};
 revalidatePath('/admin','layout'); return {ok:'Reserva registrada na agenda.'}
 }catch(e){return falha(e)}
}
export async function movimentar(_:Estado,f:FormData):Promise<Estado>{
 const u=await requireUser('admin'), id=z.uuid().parse(f.get('id'));
 const alvo=z.enum(['retirada','devolvida','cancelada']).parse(f.get('alvo'));
 const anterior=alvo==='devolvida'?'retirada':'reservada';
 try{
 const feito=await db().begin(async sql=>{
  const [r]=await sql`update rental_bookings set state=${alvo},updated_at=now() where id=${id} and state=${anterior}
   and (${alvo} <> 'retirada' or (now() at time zone 'America/Sao_Paulo')::date >= starts_on and (now() at time zone 'America/Sao_Paulo')::date < ends_on) returning id`;
  if(!r)return false;
  await sql`insert into audit_log(user_id,action,entity,entity_id) values (${u.id},'registrou',${'locação '+alvo},${id})`;
  return true
 });
 if(!feito)return {erro:'Confira a situação. A retirada só pode ser feita dentro do período reservado.'};
 revalidatePath('/admin','layout');return {ok:'Agenda atualizada.'}
 }catch(e){return falha(e)}
}
