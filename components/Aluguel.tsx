'use client';
import { useState } from 'react';
import { brl } from '@/lib/format';
import type { Rental } from '@/lib/types';
import { Pedido } from './Pedido';
const t = (n: number) => brl(n).replace('\u00a0', ' ');
export function Aluguel({ rentals, whats, formulario = true }: { rentals: Rental[]; whats: string; formulario?: boolean }) {
  const [i, setI] = useState(0), [k, setK] = useState(2), r = rentals[i]; if (!r) return <p>No momento não há carros para alugar. Pergunte no WhatsApp.</p>;
  const x = r.tiers[Math.min(k, r.tiers.length - 1)], mx = Math.max(...rentals.flatMap(q => q.tiers.map(z => z.week)));
  return <div className="dois"><div className="op" role="radiogroup" aria-label="Carro para alugar">{rentals.map((q, j) => <label key={q.id}><input type="radio" name="carro" checked={i === j} onChange={() => setI(j)} /><span><b>{q.name} ({q.year})</b><small>{q.info}</small></span></label>)}</div>
    <div><p className="sem" aria-live="polite"><small>R$</small>{x.week}</p><p className="por">por semana, com caução de {brl(x.deposit)}</p><p id="cau">Escolha o valor da caução</p><div className="bars" role="group" aria-labelledby="cau">{r.tiers.map((q, j) => <button key={q.deposit} aria-pressed={q === x} onClick={() => setK(j)}><span><span className="sr">Caução de </span>{brl(q.deposit)}<span className="sr">, </span></span><i style={{ width: q.week / mx * 100 + '%' }}>{brl(q.week)}<span className="sr"> por semana</span></i></button>)}</div>
      {formulario && <div className="cx"><h2>Quero alugar</h2><Pedido key={r.id} kind="aluguel" whats={whats} botao="Pedir este carro" className="par" detalhes={() => ({ carro: `${r.name} (${r.year})`, caucao: t(x.deposit), semana: t(x.week) })} mensagem={f => `Olá! Sou ${f.get('name')} e quero alugar o ${r.name} (${r.year}).\nCaução: ${t(x.deposit)}\nSemana: ${t(x.week)}\nEstá disponível?`} /></div>}</div></div>;
}
