'use client';
import { useEffect } from 'react';
import { iniciar } from './animacao';
import { asset } from '@/lib/format';
export function Abertura({frase}:{frase?:string}){
  useEffect(()=>iniciar(),[]);
  return (<dialog id="ignition" aria-label="Abertura da Canário Car">
 <canvas aria-hidden="true"></canvas>
 <button className="skipfilm" type="button">Pular abertura <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14l11-7zM19 5v14"/></svg></button>
 <div className="dream">
  <div className="signature">
   <svg className="logo-car" role="img" aria-label="Canário Car" viewBox="60 60 2720 830">
    <defs><linearGradient id="metal" x2="0" y2="1"><stop stopColor="#fff4ae"/><stop offset=".24" stopColor="#ffdb31"/><stop offset=".55" stopColor="#ffbf00"/><stop offset=".74" stopColor="#ffdd37"/><stop offset="1" stopColor="#f3a901"/></linearGradient></defs>
    <use className="wire" href={asset('/logo.svg')+'#l'}/><use className="gold" href={asset('/logo.svg')+'#l'}/>
   </svg>
   <div className="glint"></div><div className="mirror"></div>
  </div>
  <div className="copy"><p>{!frase||frase==='Carregando o seu sonho...'?<>Carregando o seu <strong>sonho...</strong></>:frase}</p><div className="meter" aria-hidden="true"><span><i></i></span><b>0%</b></div></div>
 </div>
 <div className="heritage">São Gonçalo • Desde 2007</div>
</dialog>)
}
