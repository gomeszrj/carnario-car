import { Form, Muda } from '@/components/adm';
import { Botao, S } from '@/components/adm-base';
import { alternarPessoa, convidar, linkSenha, mudarPapel } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { PAPEIS, RESUMO } from '@/lib/papeis';
import type { Papel } from '@/lib/types';
export default async function P() {
  const u = await requireUser('equipe'), l = await db()`select id, name, email, role, active from users order by active desc, created_at`, papeis = Object.entries(PAPEIS) as [Papel, string][];
  return <><h1>Equipe</h1><p className="sub">Cada pessoa cria a própria senha pelo convite.</p><ul className="gente">{l.map(p => <li key={p.id}><div><b>{p.name}</b><p className="sub">{p.email}{!p.active && ', bloqueado'}</p></div>{p.id === u.id ? <p>{PAPEIS[p.role as Papel]} (você)</p> : <><Muda acao={mudarPapel} campos={{ id: p.id }} nome="role" valor={p.role} itens={papeis} rotulo={`Perfil de ${p.name}`} /><Botao acao={alternarPessoa} campos={{ id: p.id }} rotulo={`${p.active ? 'Bloquear' : 'Liberar'} ${p.name}`}>{p.active ? 'Bloquear' : 'Liberar'}</Botao>{p.active && <Form acao={linkSenha} botao="Link para nova senha" className="fml"><input type="hidden" name="id" value={p.id} /></Form>}</>}</li>)}</ul>
    <h2>Convidar alguém</h2><Form acao={convidar} botao="Criar convite"><S n="role" r="Perfil" itens={papeis} v="vendedor" /></Form><h2>O que cada perfil faz</h2><dl className="papeis">{papeis.map(([k, n]) => <div key={k}><dt>{n}</dt><dd>{RESUMO[k]}</dd></div>)}</dl></>;
}
