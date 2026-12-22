'use client';
import {usePathname} from 'next/navigation';
import {useState} from 'react';
const itens=[['','Visão geral'],['pedidos','Pedidos'],['veiculos','Estoque'],['locacoes','Locações'],['aluguel','Ofertas e tarifas'],['conteudo','Editar site'],['perguntas','Perguntas'],['depoimentos','Depoimentos'],['equipe','Administradores']];
export function MenuAdmin({novos}:{novos:number}){
 const url=usePathname(), [q,set]=useState(''),[on,abrir]=useState(false);
 const filtro=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const menu=itens.filter(([,nome])=>filtro(nome).includes(filtro(q)));
 return <><button className="mi abrir" aria-expanded={on} aria-controls="menuadm" onClick={()=>abrir(!on)}>{on?'Fechar':'☰ Menu'}</button><nav id="menuadm" className={on?'visivel':''} aria-label="Administração"><input className="cp" type="search" placeholder="Buscar no painel" aria-label="Buscar no painel" value={q} onChange={e=>set(e.target.value)}/>
 {menu.map(([key,nome])=>{const h='/admin'+(key?'/'+key:'');return <a key={h} href={h} aria-current={url===h||key&&url.startsWith(h+'/')?'page':undefined}>{nome}{key==='pedidos'&&novos>0&&<b>{novos}</b>}</a>})}
 {!menu.length&&<small>Não encontrei essa seção.</small>}<a href="/" target="_blank" rel="noopener">Ver site ↗</a></nav></>
}
