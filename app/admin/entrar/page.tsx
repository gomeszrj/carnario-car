import { redirect } from 'next/navigation';
import '../admin.css';
import { Form } from '@/components/adm';
import { Logo } from '@/components/ui';
import { entrar } from '@/lib/acoes';
import { currentUser } from '@/lib/auth';
export const metadata = { title: 'Entrar no painel', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function P() { if (await currentUser()) redirect('/admin'); return <main className="ent"><Logo /><h1>Painel da loja</h1><Form acao={entrar} botao="Entrar" className="fm1"><label>E-mail<input className="cp" name="email" type="email" autoComplete="username" required /></label><label>Senha<input className="cp" name="senha" type="password" autoComplete="current-password" required /></label></Form><p className="sub">Esqueceu a senha? Peça um link novo a quem administra a equipe.</p></main>; }
