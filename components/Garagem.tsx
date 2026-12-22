'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { asset, brl, full, go, km, price, shot } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { Icone } from './Icone';

type Lista='favoritos'|'comparar';
const chave='canario:v2:garagem';
const vazio={favoritos:[] as string[],comparar:[] as string[]};
let atual=vazio;
const avisos=new Set<()=>void>();
function ler(){
 try{
  const estado=JSON.parse(localStorage.getItem(chave)||'{}');
  const lerLista=(nome:Lista):string[]=>Array.isArray(estado?.[nome])?Array.from(new Set<string>(estado[nome].filter((x:unknown)=>typeof x==='string'))):[];
  atual={favoritos:lerLista('favoritos'),comparar:lerLista('comparar').slice(0,3)};
 }catch{ /* O estado em memória funciona quando o navegador bloqueia o armazenamento. */ }
 avisos.forEach(fn=>fn());
}
function ouvir(fn:()=>void){
 if(!avisos.size){ler();window.addEventListener('storage',ler)}
 avisos.add(fn);
 return ()=>{avisos.delete(fn);if(!avisos.size)window.removeEventListener('storage',ler)}
}
function usarGaragem(){return useSyncExternalStore(ouvir,()=>atual,()=>vazio)}
function salvar(nome:Lista,lista:string[]){
 atual={...atual,[nome]:lista};
 try{localStorage.setItem(chave,JSON.stringify(atual))}catch{}
 avisos.forEach(fn=>fn());
}
function alternar(nome:Lista,slug:string){
 const l=atual[nome];
 if(nome==='comparar'&&l.length>=3&&!l.includes(slug))return;
 salvar(nome,l.includes(slug)?l.filter(s=>s!==slug):[...l,slug])
}
export function Atalho(){
 const {favoritos,comparar}=usarGaragem();
 const [local,setLocal]=useState('');
 useEffect(()=>setLocal(location.pathname),[]);
 return <><a className="cc-salvos" href={go('/garagem')} aria-label={'Minha garagem, '+favoritos.length+' favoritos'}><Icone nome="heart"/>{favoritos.length>0&&<b>{favoritos.length}</b>}</a>
 {comparar.length>0&&local&&local!=='/garagem'&&<div className="cc-tray"><a href={go('/garagem')+'#comparar'}>Comparar ({comparar.length}/3)</a><button aria-label="Limpar comparação" onClick={()=>salvar('comparar',[])}>×</button></div>}</>
}
export function Escolha({slug,nome}:{slug:string,nome:string}){
 const {favoritos,comparar}=usarGaragem(),fav=favoritos.includes(slug),cmp=comparar.includes(slug);
 return <div className="cc-escolha">
 <button aria-label={'Favoritar '+nome} aria-pressed={fav} onClick={()=>alternar('favoritos',slug)}><Icone nome="heart"/><span>{fav?'Salvo':'Salvar'}</span></button>
 <button disabled={!cmp&&comparar.length>=3} aria-pressed={cmp} onClick={()=>alternar('comparar',slug)}><Icone nome="compare"/>{cmp?'Selecionado':comparar.length>=3?'Limite de 3':'Comparar'}</button>
 </div>
}
export function Garagem({carros}:{carros:Vehicle[]}){
 const {favoritos,comparar}=usarGaragem();
 const filtrar=(ids:string[])=>ids.map(s=>carros.find(v=>v.slug===s)).filter((v):v is Vehicle=>!!v);
 const a=filtrar(favoritos),b=filtrar(comparar);
 const foto=(v:Vehicle)=>{const f=shot(v);return <a href={go('/veiculo/'+v.slug)}>{f&&<img src={asset(f.small)} width={f.width} height={f.height} alt=""/>}{full(v)}</a>};
 const dados:[string,(v:Vehicle)=>string|null][]=[['Preço',v=>brl(price(v))],['Ano',v=>v.model_year||String(v.year)],['Versão',v=>v.version],['Câmbio',v=>v.gear],['Combustível',v=>v.fuel],['Km',v=>km(v.km)],['Entrada',v=>v.entry?brl(v.entry):null]];
 return <section className="c cc-garagem">
 <div id="comparar"><h2>Comparação</h2><p>Escolha até três veículos. <a href={go('/estoque')}>Ver estoque</a></p>
 {!!comparar.length&&<button className="cc-link" onClick={()=>salvar('comparar',[])}>Limpar comparação</button>}
 {b.length<comparar.length&&<p>Há veículos indisponíveis na seleção. Limpe a comparação para escolher outros.</p>}
 {!!b.length&&<div className="scrolltable" tabIndex={0}><table aria-label="Compare os veículos"><thead><tr><th>Veículos</th>{b.map(v=><th scope="col" key={v.slug}>{foto(v)}<button className="cc-link" aria-label={'Remover '+v.name} onClick={()=>alternar('comparar',v.slug)}>Remover</button></th>)}</tr></thead>
 <tbody>{dados.map(([campo,valor])=><tr key={campo}><th scope="row">{campo}</th>{b.map(v=><td key={v.slug}>{valor(v)||'A confirmar'}</td>)}</tr>)}</tbody></table></div>}</div>
 <h2>Meus favoritos</h2>
 {!a.length&&<p>Use o coração para salvar os carros que você quer rever.</p>}
 {favoritos.length>a.length&&<button className="cc-link" onClick={()=>salvar('favoritos',a.map(v=>v.slug))}>Remover indisponíveis</button>}
 <ul className="gr">{a.map(v=><li key={v.slug}>{foto(v)}<p>{brl(price(v))}</p><Escolha slug={v.slug} nome={full(v)}/></li>)}</ul>
 </section>
}
