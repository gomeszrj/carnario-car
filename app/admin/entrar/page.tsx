import { redirect } from 'next/navigation';
import '../admin.css';
import { Form } from '@/components/adm';
import { Logo } from '@/components/ui';
import { entrar } from '@/lib/acoes';
import { currentUser } from '@/lib/auth';
export const metadata = { title: 'Entrar no painel', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function P() { if (await currentUser()) redirect('/admin'); return <main className="ent"><Logo /><h1>Área administrativa</h1><p>Acesso exclusivo para administradores</p><Form acao={entrar} botao="Entrar" className=""><label>E-mail<input className="cp" name="email" type="email" autoComplete="username" required /></label><label>Senha<input className="cp" name="senha" type="password" autoComplete="current-password" required /></label></Form><a href="/">← Voltar para a loja</a></main>; }
