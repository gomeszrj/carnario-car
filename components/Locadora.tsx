'use client';
import { useState } from 'react';
import type { Rental } from '@/lib/types';
import { brl } from '@/lib/format';
import { Form } from './adm';
import { reservar, movimentar } from '@/lib/locacoes';

export function Tarifas({oferta}:{oferta?:Rental}){
 const [faixas,set]=useState(oferta?.tiers.map(t=>({deposit:String(t.deposit),week:String(t.week)}))||[{deposit:'',week:''}]);
 return <div className="w"><div className="acs"><strong>Valores em reais</strong><button type="button" className="mi" disabled={faixas.length>=15} onClick={()=>set([...faixas,{deposit:'',week:''}])}>+ Faixa de preço</button></div>
 {faixas.map((t,i)=><div className="faixa-valor" key={i}>{(['deposit','week'] as const).map(k=><label key={k}>{k==='week'?'Por semana':'Caução'}<input className="cp" name={k} type="number" min={k==='week'?1:0} max={999999} required value={t[k]} onChange={e=>set(faixas.map((f,j)=>j===i?{...f,[k]:e.target.value}:f))}/></label>)}<button type="button" className="mi" aria-label={'Remover faixa '+(i+1)} disabled={faixas.length===1} onClick={()=>set(faixas.filter((_,j)=>j!==i))}>×</button></div>)}
 <label><input type="checkbox" name="active" defaultChecked={oferta?.active??true}/> Exibir na página de aluguel</label></div>
}
export type Reserva={id:string,unit:string,offer:string,customer:string,phone:string,state:string,ini:string,fim:string,deposit:number,week:number};
const data=(v:string)=>v.split('-').reverse().join('/');
function Movimento({id,alvo,titulo}:{id:string,alvo:string,titulo:string}){
 const [confirma,set]=useState(false);
 return confirma?<div><Form acao={movimentar} botao={'Confirmar '+titulo.toLowerCase()} className="curto"><input type="hidden" name="id" value={id}/><input type="hidden" name="alvo" value={alvo}/></Form><button className="mi" onClick={()=>set(false)}>Voltar</button></div>:<button className="mi" onClick={()=>set(true)}>{titulo}</button>
}
export function Agenda({ofertas,lista,hoje}:{ofertas:Rental[],lista:Reserva[],hoje:string}){
 const [busca,setBusca]=useState(''),[estado,setEstado]=useState('abertas'),[dia,setDia]=useState(''),[id,setId]=useState(ofertas[0]?.id);
 const veiculo=ofertas.find(r=>r.id===id)||ofertas[0];
 const visiveis=lista.filter(r=>(!dia||(r.ini<=dia&&dia<r.fim))&&(!estado||(estado==='abertas'?['reservada','retirada'].includes(r.state):r.state===estado))&&[r.customer,r.unit,r.offer,r.phone].join(' ').toLowerCase().includes(busca.toLowerCase().trim()));
 return <><details className="bloco" id="nova"><summary>+ Nova reserva</summary>{veiculo?<Form acao={reservar} botao="Registrar reserva">
 <label>Veículo<select name="rental_id" className="cp" value={veiculo.id} onChange={e=>setId(e.target.value)}>{ofertas.map(v=><option value={v.id} key={v.id}>{v.name} · {v.year}</option>)}</select></label>
 <label className="m">Tarifa<select name="tier" key={veiculo.id} className="cp">{veiculo.tiers.map(t=><option key={t.deposit} value={t.deposit+':'+t.week}>{brl(t.week)} por semana · caução de {brl(t.deposit)}</option>)}</select></label>
 <label>Placa ou código da unidade<input className="cp" name="unit" required minLength={2} maxLength={18} placeholder="Ex. ABC1D23"/></label>
 <label>Nome do cliente<input name="customer" className="cp" required minLength={2} maxLength={90}/></label>
 <label>Telefone com DDD<input name="phone" className="cp" type="tel" required/></label>
 <label>Retirada<input className="cp" name="starts_on" type="date" defaultValue={hoje} required/></label>
 <label>Devolução<input className="cp" name="ends_on" type="date" required/></label>
 <small className="w">Use sempre o mesmo código para o mesmo carro. Outra reserva pode começar na data de devolução.</small></Form>:<p>Ative uma oferta na tabela de preços.</p>}</details>
 <div className="fm filtro"><label>Buscar<input className="cp" type="search" placeholder="Cliente, placa ou carro" value={busca} onChange={e=>setBusca(e.target.value)}/></label>
 <label>Situação<select className="cp" value={estado} onChange={e=>setEstado(e.target.value)}><option value="abertas">Em aberto</option><option value="">Todas</option>{['reservada','retirada','devolvida','cancelada'].map(x=><option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select></label>
 <label>Ocupação no dia<input type="date" className="cp" value={dia} onChange={e=>setDia(e.target.value)}/></label></div>
 <div className="acs"><p aria-live="polite">{visiveis.length} registro(s)</p><button className="mi" onClick={()=>{setBusca('');setDia('');setEstado('')}}>Ver tudo</button></div>
 {!visiveis.length&&<p className="bloco sub">Nenhuma reserva nesta seleção.</p>}
 {visiveis.map(r=><article className="bloco" key={r.id}><div className="acs"><strong>{r.offer} · {r.unit}</strong><span className="selo">{r.state}</span>{r.fim<=hoje&&r.state==='retirada'&&<b>Devolução pendente</b>}</div>
 <p>{data(r.ini)} → {data(r.fim)} · {brl(r.week)}/semana · caução de {brl(r.deposit)}</p>
 <p>{r.customer} · <a href={'tel:+'+(r.phone.length<=11?'55':'')+r.phone}>{r.phone}</a></p>
 <div className="acs">{r.state==='reservada'?<><Movimento id={r.id} alvo="retirada" titulo="Retirada"/><Movimento id={r.id} alvo="cancelada" titulo="Cancelamento"/></>:r.state==='retirada'?<Movimento key="devolucao" id={r.id} alvo="devolvida" titulo="Devolução"/>:null}</div></article>)}</>
}
