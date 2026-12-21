import 'server-only';
import { createHash, randomBytes, scrypt as _s, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db, hasDb } from './db';
import { pode, type Poder } from './papeis';
import type { Papel } from './types';
import { DB_URL } from './db-url.mjs';
const scrypt = promisify(_s) as (p: string, s: string, n: number) => Promise<Buffer>;
const NAME = process.env.NODE_ENV === 'production' && !process.env.INSECURE_COOKIES ? '__Host-canario' : 'canario', DAYS = 7;
export type User = { id: string; email: string; name: string; role: Papel };
export async function hashPassword(p: string) { const s = randomBytes(16).toString('hex'); return `scrypt$${s}$${(await scrypt(p, s, 64)).toString('hex')}`; }
export async function checkPassword(p: string, stored: string) {
  const [, s, h] = stored.split('$'), a = await scrypt(p, s, 64), b = Buffer.from(h, 'hex'); return a.length === b.length && timingSafeEqual(a, b);
}
export const sha = (t: string) => createHash('sha256').update(t).digest('hex');
export async function startSession(id: string) {
  const token = randomBytes(32).toString('base64url'), exp = new Date(Date.now() + DAYS * 864e5), sql = db();
  await sql`delete from sessions where expires_at < now()`; await sql`insert into sessions (token_hash, user_id, expires_at) values (${sha(token)}, ${id}, ${exp})`;
  (await cookies()).set(NAME, token, { httpOnly: true, secure: NAME.startsWith('__'), sameSite: 'lax', path: '/', expires: exp });
}
export async function endSession() { const c = await cookies(), t = c.get(NAME)?.value; if (t) await db()`delete from sessions where token_hash = ${sha(t)}`; c.delete(NAME); }
export const currentUser = cache(async (): Promise<User | null> => {
  const t = (await cookies()).get(NAME)?.value; if (!t || !hasDb) return null;
  return (await db()<User[]>`select u.id, u.email, u.name, u.role from sessions s join users u on u.id = s.user_id where s.token_hash = ${sha(t)} and s.expires_at > now() and u.active`)[0] ?? null;
});
export async function requireUser(...poderes: Poder[]) {
  const u = await currentUser(); if (!u) redirect('/admin/entrar'); if (poderes.length && !poderes.some(p => pode(u.role, p))) redirect('/admin?negado=1'); return u;
}
/** IP só vira um código irreversível, usado para limitar abuso. */
export async function ipKey() { const h = await headers(), ip = h.get('x-forwarded-for')?.split(',')[0].trim() || 'local'; return createHmac('sha256', process.env.APP_SECRET || sha('canario:' + DB_URL)).update(ip).digest('hex').slice(0, 24); }
export async function audit(user: User, action: string, entity: string, id?: string, mudou?: object) { await db()`insert into audit_log (user_id, action, entity, entity_id, changes) values (${user.id}, ${action}, ${entity}, ${id ?? null}, ${mudou ? db().json(mudou as never) : null})`; }
