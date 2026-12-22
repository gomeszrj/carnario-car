import '../../admin.css';
import { Form } from '@/components/adm';
import { Logo } from '@/components/ui';
import { aceitarConvite } from '@/lib/acoes';
import { sha } from '@/lib/auth';
import { db, hasDb } from '@/lib/db';
export const metadata = { title: 'Criar acesso ao painel', robots: { index: false }, referrer: 'no-referrer' as const };
export const dynamic = 'force-dynamic';
export default async function P({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, vale = hasDb && /^[\w-]{43}$/.test(token) && (await db()`select 1 from invites where token_hash = ${sha(token)} and expires_at > now() and role='admin'`).length > 0;
  return <main className="ent"><Logo /><h1 className="sr">Criar acesso ao painel</h1>{vale
    ? <Form acao={aceitarConvite} botao="Criar meu acesso" className=""><input type="hidden" name="convite" value={token} /><label>Seu nome<input className="cp" name="name" autoComplete="name" required /></label><label>E-mail<input className="cp" name="email" type="email" autoComplete="username" required /></label><label>Senha (mínimo 10 caracteres)<input className="cp" name="senha" type="password" autoComplete="new-password" minLength={10} required /></label><label>Repita a senha<input className="cp" name="repete" type="password" autoComplete="new-password" minLength={10} required /></label></Form>
    : <p className="av mau" role="alert">Este convite já foi usado ou venceu. Se você já tem acesso, <a href="/admin/entrar">entre no painel</a>.</p>}</main>;
}
