'use client';
import { useState, useRef, useEffect } from 'react';
import { asset, brl, CATEGORIES, full, go, price, shot, corresponde } from '@/lib/format';
import type { Vehicle, Settings } from '@/lib/types';
import { Abertura } from './Abertura';
import { Icone } from './Icone';

const etapas=[
  ['Quanto você quer gastar?', 'Até R$ 20 mil','Até R$ 30 mil','Até R$ 40 mil','Sem limite'],
  ['Qual é sua preferência de câmbio?', 'Manual','Automático','Tanto faz'],
  ['O que pesa mais na escolha?', 'Pagar menos','Modelo mais novo','Ter GNV','Negociar na promissória']
];
export function Vitrine({carros,cidade,estado,home}:{home:Settings["home"],carros:Vehicle[],cidade:string,estado:string}){
 const [q,buscar]=useState(''),[cat,categoria]=useState(''),[max,preco]=useState('');
 const [respostas,setRespostas]=useState<number[]>([]);
 const janela=useRef<HTMLDialogElement>(null),titulo=useRef<HTMLHeadingElement>(null);
 const passo=respostas.length;
 useEffect(()=>{if(janela.current?.open)titulo.current?.focus()},[respostas]);
 const total=carros.filter(v=>corresponde(v,q,cat,Number(max)||Infinity)).length;
 const [orc,cambio,prioridade]=respostas;
 const lista=passo!==3?[]:carros.filter(v=>price(v)<=[20000,30000,40000,Infinity][orc] &&
   (cambio===2||(cambio===0?/manual/i:/autom.tic|cvt/i).test(v.gear||'')) &&
   (prioridade!==2||/gnv/i.test(v.fuel||''))&&(prioridade!==3||!!v.entry)
 ).sort((a,b)=>prioridade===1?b.year-a.year:price(a)-price(b));
 return <>{home.abertura!==''&&<Abertura frase={home.abertura}/>}
<section className="showroom cc-home"><div className="stage"><div className="scene"><img fetchPriority="high" src={asset(home.campanha||"/campanha.png")} width="2079" height="756" alt="Imagem ilustrativa da campanha Canário Car"/></div>
 <div className="container stageinner"><div className="intro"><p className="eyebrow"><Icone nome="pin"/> {cidade}, {estado} <i/> Desde 2007</p><h1>{home.chamada||'Seu próximo'} <br/><em>{home.destaque||'carro está aqui.'}</em></h1>
 <p className="tagline">{home.frase??'Compre, venda ou alugue com a Canário Car.'}</p>
 <div className="actions"><a className="btn" href={go("/estoque")} aria-label={"Ver "+carros.length+" veículos no estoque"}>Ver estoque</a><button className="btn outline" onClick={()=>{setRespostas([]); janela.current?.showModal()}}><Icone nome="spark"/> Meu carro ideal</button></div></div>
 {home.abertura!==''&&<button className="replay" data-replay="" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M10 8v8l6-4z"/></svg>Rever abertura</button>}<small className="illustrative">Imagem ilustrativa</small></div></div>
   <form className="container finder" action={go('/estoque')}>
   <label><Icone nome="car"/><span>Marca ou modelo<input name="q" type="search" placeholder="Qual carro você procura?" maxLength={120} list="modelos" value={q} onChange={e=>buscar(e.target.value)}/></span></label>
   <datalist id="modelos">{[...new Set(carros.map(v=>v.brand+' '+v.name))].sort().map(m=><option key={m} value={m}/>)}</datalist>
   <label><Icone nome="compare"/><span>Categoria<select name="cat" value={cat} onChange={e=>categoria(e.target.value)}><option value="">Todas</option>{CATEGORIES.filter(([k])=>carros.some(v=>v.category===k)).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></span><Icone nome="down"/></label>
   <label><Icone nome="price"/><span>Preço máximo<select value={max} name={max?'teto':undefined} onChange={e=>preco(e.target.value)}><option value="">Qualquer valor</option>{[20000,30000,40000,50000,60000,80000,100000].map(p=><option key={p} value={p}>Até {brl(p)}</option>)}</select></span><Icone nome="down"/></label>
   <button className="btn" aria-live="polite"><Icone nome="search"/>Buscar {total} {total===1?'veículo':'veículos'}</button>
  </form>
 </section>
 <dialog id="quiz" ref={janela} aria-label="Meu carro ideal"><div className="quizinner">
  <div className="modalhead"><span><Icone nome="spark"/> Meu carro ideal</span><button type="button" aria-label="Fechar" onClick={()=>janela.current?.close()}>×</button></div>
  <div className="progress"><i style={{width:(passo+1)*25+'%'}}/></div>
  {passo<3&&<p>Pergunta {passo+1} de 3</p>}
  <h2 tabIndex={-1} ref={titulo}>{passo<3?etapas[passo][0]:lista.length?lista.length+(lista.length===1?' opção para você':' opções para você'):'Nenhuma combinação encontrada'}</h2>
  {passo<3?<div className="choices">{etapas[passo].slice(1).map((t,i)=><button type="button" key={t} onClick={()=>setRespostas([...respostas,i])}>{t}</button>)}</div>:
   lista.length?<div className="matches">{lista.map(v=>{const foto=shot(v);return <a key={v.slug} href={go('/veiculo/'+v.slug)}>{foto&&<img alt="" src={asset(foto.small)} loading="lazy"/>}<span>{full(v)}<b>{brl(price(v))}</b></span></a>})}</div>:<p>Experimente outro limite de preço ou uma preferência de câmbio diferente.</p>}
  <div className="quizfoot">{passo>0&&<button className="cc-link" onClick={()=>setRespostas(respostas.slice(0,-1))}>Voltar</button>}{passo===3&&<button className="cc-link" onClick={()=>setRespostas([])}>Refazer busca</button>}</div>
 </div></dialog></>
}
