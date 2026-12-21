import '../../admin.css';
import { Form } from '@/components/adm';
import { Logo } from '@/components/ui';
import { aceitarConvite } from '@/lib/acoes';
import { sha } from '@/lib/auth';
import { db, hasDb } from '@/lib/db';
export const metadata = { title: 'Criar acesso ao painel', robots: { index: false }, referrer: 'no-referrer' as const };
export const dynamic = 'force-dynamic';
export default async function P({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, [c] = hasDb && /^[\w-]{43}$/.test(token) ? await db()`select i.user_id, u.name from invites i left join users u on u.id = i.user_id where i.token_hash = ${sha(token)} and i.expires_at > now()` : [], troca = !!c?.user_id;
  return <main className="ent"><Logo /><h1>{troca ? 'Criar nova senha' : 'Criar meu acesso'}</h1>{c ? <Form acao={aceitarConvite} botao={troca ? 'Salvar nova senha' : 'Criar meu acesso'} className="fm1"><input type="hidden" name="convite" value={token} /><input type="hidden" name="modo" value={troca ? 'senha' : 'novo'} />{troca ? <p>Olá, {c.name}.</p> : <><label>Seu nome<input className="cp" name="name" autoComplete="name" required /></label><label>E-mail<input className="cp" name="email" type="email" autoComplete="username" required /></label></>}<label>Senha (mínimo 10 caracteres)<input className="cp" name="senha" type="password" autoComplete="new-password" minLength={10} required /></label><label>Repita a senha<input className="cp" name="repete" type="password" autoComplete="new-password" minLength={10} required /></label></Form>
    : <p className="av mau" role="alert">Este convite já foi usado ou venceu. Se você já tem acesso, <a href="/admin/entrar">entre no painel</a>.</p>}</main>;
}
