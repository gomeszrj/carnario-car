'use client';
import { useState } from 'react';
import { brl, full, price } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { Pedido } from './Pedido';
const t = (n: number) => brl(n).replace('\u00a0', ' ');
export function Proposta({ v, whats }: { v: Vehicle; whats: string }) {
  const p = price(v), [e, setE] = useState(v.entry ?? Math.round(p * .3 / 500) * 500), [tr, setTr] = useState(false);
  return <div className="cx"><h2>Monte sua proposta</h2><label>Entrada: <output>{brl(Math.min(e, p))}</output><input type="range" min={0} max={p} step={500} value={e} onChange={x => setE(+x.target.value)} /></label>
    <div className="res2"><span>Restante a combinar</span><b>{brl(Math.max(0, p - e))}</b></div>
    <Pedido kind="compra" whats={whats} botao="Enviar proposta" className="par" detalhes={f => ({ veiculo: full(v), slug: v.slug, preco: t(p), entrada: t(e), restante: t(p - e), ...(tr ? { troca: String(f.get('troca') || 'sim') } : {}) })}
      mensagem={f => `Olá! Sou ${f.get('name')} e tenho interesse no ${full(v)}, anunciado por ${t(p)}.\nEntrada: ${t(e)}\nRestante a combinar: ${t(p - e)}${tr ? `\nTenho um usado para troca: ${f.get('troca') || 'a combinar'}` : ''}\nPodem fazer uma simulação?`}>
      <label className="ck w"><input type="checkbox" checked={tr} onChange={x => setTr(x.target.checked)} /><span>Tenho um usado para dar na troca</span></label>{tr && <label className="w">Qual carro?<input className="cp" name="troca" placeholder="Ex.: Gol 2012, completo" maxLength={120} /></label>}
    </Pedido></div>;
}
export function Compartilhar({ titulo }: { titulo: string }) {
  const [ok, setOk] = useState(false);
  return <button className="bt v" onClick={async () => { try { if (navigator.share) await navigator.share({ title: titulo, url: location.href }); else { await navigator.clipboard.writeText(location.href); setOk(true); setTimeout(() => setOk(false), 2200); } } catch {} }}>{ok ? 'Link copiado' : 'Compartilhar'}</button>;
}
