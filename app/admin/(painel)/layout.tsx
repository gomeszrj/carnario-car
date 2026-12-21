import '../admin.css';
import { Logo } from '@/components/ui';
import { sair } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
export const metadata = { title: 'Painel', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await requireUser(), [{ n }] = await db()`select count(*)::int n from leads where status = 'novo'`;
  return <div className="adm"><aside><a href="/admin" aria-label="Início do painel" style={{ padding: 0 }}><Logo /></a><a href="/admin/pedidos">Pedidos {n > 0 && <b>{n}</b>}</a><a href="/admin/veiculos">Veículos</a><a href="/admin/aluguel">Aluguel</a><a href="/admin/perguntas">Perguntas</a><a href="/admin/depoimentos">Depoimentos</a>{u.role === 'admin' && <a href="/admin/conteudo">Textos e contatos</a>}<a href="/admin/equipe">{u.role === 'admin' ? 'Equipe e senha' : 'Minha senha'}</a><a href="/">Ver o site</a><form action={sair}><button className="mi">Sair</button></form></aside><main>{children}</main></div>;
}
