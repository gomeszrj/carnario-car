import Link from 'next/link';
import '../admin.css';
import { Logo } from '@/components/ui';
import { sair } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { PAPEIS, pode, type Poder } from '@/lib/papeis';
export const metadata = { title: 'Painel', robots: { index: false } };
export const dynamic = 'force-dynamic';
const M: [string, string, Poder[]][] = [['/admin/atendimento', 'Atendimento', ['pedidos']], ['/admin/veiculos', 'Veículos', ['estoque', 'situacao']], ['/admin/aluguel', 'Aluguel', ['aluguel']], ['/admin/conteudo', 'Textos do site', ['conteudo']], ['/admin/perguntas', 'Perguntas', ['conteudo']], ['/admin/depoimentos', 'Depoimentos', ['conteudo']], ['/admin/relatorios', 'Relatórios', ['relatorios']], ['/admin/equipe', 'Equipe', ['equipe']]];
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await requireUser(), ve = pode(u.role, 'pedidos'), [{ n }] = ve ? await db()`select count(*)::int n from leads where status = 'novo' and (${pode(u.role, 'pedidos_todos')} or assignee is null or assignee = ${u.id})` : [{ n: 0 }];
  return <div className="adm"><aside><Link className="lgo" href="/admin" aria-label="Início do painel"><Logo /></Link><nav aria-label="Painel"><Link href="/admin">Resumo</Link>{M.filter(m => m[2].some(p => pode(u.role, p))).map(([h, t]) => <Link key={h} href={h}>{t}{h.endsWith('atendimento') && n > 0 && <b>{n}<span className="sr"> novos</span></b>}</Link>)}<Link href="/admin/senha">Minha senha</Link><a href="/" target="_blank">Ver o site</a></nav><div className="eu"><p>{u.name}<small>{PAPEIS[u.role]}</small></p><form action={sair}><button className="mi">Sair</button></form></div></aside><main>{children}</main></div>;
}
