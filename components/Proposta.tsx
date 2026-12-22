'use client';
import { useState } from 'react';
import { brl, full, price } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { Pedido } from './Pedido';
const t = (n: number) => brl(n).replace('\u00a0', ' ');
export function Proposta({ v, whats }: { v: Vehicle; whats: string }) {
  const p = Math.max(0, price(v)), condicao = v.entry !== null && v.entry > 0 && v.entry <= p ? v.entry : null;
  const [modo, setModo] = useState<'anunciada' | 'livre'>(condicao !== null ? 'anunciada' : 'livre');
  const [entrada, setEntrada] = useState(condicao ?? Math.round(p * .3));
  const [tr, setTr] = useState(false);
  const e = modo === 'anunciada' && condicao !== null ? condicao : Math.min(p, Math.max(0, entrada));
  const modalidade = modo === 'anunciada' && condicao !== null ? 'Condição anunciada' : 'Proposta livre';
  return <div className="cx cc-proposta"><h2>Monte sua proposta</h2>
    <p>Informe a entrada que deseja oferecer. A loja confirma as condições e a viabilidade; não é aprovação de crédito.</p>
    {condicao !== null && <fieldset className="cc-modalidade"><legend>Como deseja negociar?</legend>
      <label><input type="radio" name="modalidade" checked={modo === 'anunciada'} onChange={() => setModo('anunciada')} /> Entrada anunciada · {brl(condicao)}</label>
      <label><input type="radio" name="modalidade" checked={modo === 'livre'} onChange={() => setModo('livre')} /> Proposta livre</label>
    </fieldset>}
    {modo === 'livre' && <label>Entrada desejada (R$)<input className="cp" type="number" min={0} max={p} step={1} value={e} inputMode="numeric" onChange={x => { const n = x.currentTarget.valueAsNumber; setEntrada(Number.isFinite(n) ? Math.min(p, Math.max(0, Math.round(n))) : 0); }} /></label>}
    {modo === 'livre' && p > 0 && <input aria-label="Ajustar entrada desejada" type="range" min={0} max={p} step={1} value={e} onChange={x => setEntrada(+x.target.value)} />}
    <div className="cc-proposta-valores"><div className="res2"><span>Valor anunciado</span><b>{brl(p)}</b></div><div className="res2"><span>Entrada</span><b>{brl(e)}</b></div><div className="res2"><span>Restante a combinar</span><b>{brl(p - e)}</b></div></div>
    <Pedido kind="compra" whats={whats} botao="Enviar proposta" className="par" detalhes={f => ({ veiculo: full(v), slug: v.slug, preco: t(p), modalidade, entrada: t(e), restante: t(p - e), ...(tr ? { troca: String(f.get('troca') || 'sim') } : {}) })}
      mensagem={f => `Olá! Sou ${f.get('name')} e tenho interesse no ${full(v)}, anunciado por ${t(p)}.\nModalidade: ${modalidade}\nEntrada: ${t(e)}\nRestante a combinar: ${t(p - e)}${tr ? `\nTenho um usado para troca: ${f.get('troca') || 'a combinar'}` : ''}\nPodem confirmar as condições?`}>
      <label className="ck w"><input type="checkbox" checked={tr} onChange={x => setTr(x.target.checked)} /><span>Tenho um usado para dar na troca</span></label>{tr && <label className="w">Qual carro?<input className="cp" name="troca" placeholder="Ex.: Gol 2012, completo" maxLength={120} /></label>}
    </Pedido></div>;
}
export function Compartilhar({ titulo }: { titulo: string }) {
  const [status, setStatus] = useState('');
  return <div className="cc-compartilhar"><button type="button" className="cc-link" onClick={async () => {
    try {
      if (navigator.share) await navigator.share({ title: titulo, url: location.href });
      else { await navigator.clipboard.writeText(location.href); setStatus('Link copiado.'); }
    } catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) setStatus('Copie o endereço da página na barra do navegador.'); }
  }}>Compartilhar veículo</button><span role="status">{status}</span></div>;
}
