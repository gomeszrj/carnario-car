'use client';
import { useActionState, useState } from 'react';
import type { Estado } from '@/lib/acoes';
export function Form({ acao, children, botao = 'Salvar', className = 'fm' }: { acao: (s: Estado, f: FormData) => Promise<Estado>; children: React.ReactNode; botao?: string; className?: string }) {
  const [st, go, wait] = useActionState(acao, null);
  return <form action={f => { go(f); }} className={className}>{st?.erro && <p className="av mau w" role="alert" style={{ margin: 0 }}>{st.erro}</p>}{st?.ok && <p className="av bom w" role="status" style={{ margin: 0 }}>{st.ok}</p>}{children}<p className="w"><button className="bt" disabled={wait}>{wait ? 'Salvando…' : botao}</button></p></form>;
}
/** Pede um segundo toque antes de apagar. */
export function Apagar({ acao, campos, rotulo = 'Excluir' }: { acao: (f: FormData) => Promise<void>; campos: Record<string, string>; rotulo?: string }) {
  const [c, setC] = useState(false);
  return <form action={acao}>{Object.entries(campos).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}{c ? <span className="acs"><button className="mi x">Confirmar exclusão</button><button type="button" className="mi" onClick={() => setC(false)}>Cancelar</button></span> : <button type="button" className="mi" onClick={() => setC(true)}>{rotulo}</button>}</form>;
}
