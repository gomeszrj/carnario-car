'use client';
import {useState,useEffect} from 'react';
import type {Settings} from '@/lib/types';
export function EditorCapa({home:h}:{home:Settings['home']}){
 const [linha,set]=useState(h.chamada||'Seu próximo'),[destaque,marcar]=useState(h.destaque||'carro está aqui.'),[frase,mudar]=useState(h.frase??'Compre, venda ou alugue com a Canário Car.');
 const [foto,imagem]=useState(''),[original,padrao]=useState(false);
 useEffect(()=>()=>{if(foto)URL.revokeObjectURL(foto)},[foto]);
 return <><div className="miniatura w" style={{backgroundImage:'linear-gradient(90deg,#000d,transparent),url("'+(foto||(!original&&h.campanha)||'/campanha.png')+'")'}}><b>{linha}<br/><em>{destaque}</em></b><p>{frase}</p></div>
 <label>Primeira linha<input className="cp" name="chamada" required value={linha} onChange={e=>set(e.target.value)} maxLength={32}/></label>
 <label>Trecho em amarelo<input className="cp" name="destaque" required value={destaque} onChange={e=>marcar(e.target.value)} maxLength={32}/></label>
 <label>Frase de apoio<input className="cp" name="frase" value={frase} onChange={e=>mudar(e.target.value)} maxLength={110}/></label>
 <input type="hidden" name="campanha" value={h.campanha||'/campanha.png'}/>
 <label className="m">Foto panorâmica · até 3,5 MB<input type="file" name="fotoCapa" className="cp" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];imagem(f?URL.createObjectURL(f):'')}}/></label>
 <label><input type="checkbox" disabled={!!foto} name="original" checked={original&&!foto} onChange={e=>padrao(e.target.checked)}/> Restaurar foto original</label>
 <label className="m">Abertura animada · deixe vazio para desativar<input className="cp" name="abertura" defaultValue={h.abertura??'Carregando o seu sonho...'} maxLength={65}/></label>
 <label>Título dos destaques<input className="cp" name="tituloEstoque" defaultValue={h.tituloEstoque||'Em destaque'} maxLength={60}/></label>
 <label>Página de aluguel<input className="cp" name="tituloAluguel" defaultValue={h.tituloAluguel||'Aluguel'} maxLength={60}/></label>
 <label className="m">Texto de aluguel<input className="cp" name="textoAluguel" defaultValue={h.textoAluguel||'Você escolhe quanto vai pagar por semana de acordo com a sua caução.'} maxLength={200}/></label></>
}
