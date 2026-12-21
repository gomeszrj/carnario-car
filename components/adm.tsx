'use client';
import { startTransition, useActionState, useState } from 'react';
import type { Estado } from '@/lib/acoes';
type A = (s: Estado, f: FormData) => Promise<Estado>;
export function Form({ acao, children, botao = 'Salvar', className = 'fm' }: { acao: A; children?: React.ReactNode; botao?: string; className?: string }) {
  const [st, go, wait] = useActionState(acao, null);
  // depois de um erro o que foi digitado continua no lugar
  return <form onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => go(f)); }} className={className}>{st?.erro && <p className="av mau w" role="alert">{st.erro}</p>}{st?.ok && <p className="av bom w" role="status">{st.ok}</p>}{st?.link && <Copia url={st.link} />}{children}<p className="w"><button className="bt" disabled={wait}>{wait ? 'Salvando…' : botao}</button></p></form>;
}
function Copia({ url }: { url: string }) { const [ok, setOk] = useState(false); return <div className="copia w"><input className="cp" readOnly value={url} aria-label="Link criado" onFocus={e => e.target.select()} /><button type="button" className="mi" onClick={async () => { await navigator.clipboard.writeText(url); setOk(true); }}>{ok ? 'Copiado' : 'Copiar'}</button></div>; }
/** Pede um segundo toque antes de apagar. */
export function Apagar({ acao, campos, rotulo = 'Excluir', aviso }: { acao: (f: FormData) => Promise<void>; campos: Record<string, string>; rotulo?: string; aviso?: string }) {
  const [c, setC] = useState(false);
  return <form action={acao}>{Object.entries(campos).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}{c ? <span className="acs">{aviso && <span className="sub">{aviso}</span>}<button className="mi x">Confirmar</button><button type="button" className="mi" onClick={() => setC(false)}>Cancelar</button></span> : <button type="button" className="mi" onClick={() => setC(true)}>{rotulo}</button>}</form>;
}
/** Lista que salva assim que muda, com a resposta ao lado. */
export function Muda({ acao, campos, nome, valor, itens, rotulo }: { acao: A; campos: Record<string, string>; nome: string; valor: string; itens: [string, string][]; rotulo: string }) {
  const [st, go, wait] = useActionState(acao, null);
  return <form className="muda">{Object.entries(campos).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}<select key={valor + (st?.erro ?? '')} className="cp" name={nome} aria-label={rotulo} defaultValue={valor} disabled={wait} onChange={e => { const f = new FormData(); for (const [k, v] of Object.entries(campos)) f.set(k, v); f.set(nome, e.target.value); startTransition(() => go(f)); }}>{itens.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>{st?.erro && <small className="er" role="alert">{st.erro}</small>}{st?.ok && <small role="status">{st.ok}</small>}</form>;
}
