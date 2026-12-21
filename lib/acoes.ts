'use server';
import { randomBytes, randomInt } from 'node:crypto';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { audit, checkPassword, endSession, hashPassword, ipKey, requireUser, sha, startSession, type User } from './auth';
import { MARCA, umVeiculo } from './data';
import { allow, db, hasDb } from './db';
import { centavos, CATEGORIES, fotos, SITE } from './format';
import { guardaFoto } from './foto';
import { pode } from './papeis';
import { CANAL, etapa, ETAPAS } from './pedidos';
export type Estado = { ok?: string; erro?: string; link?: string } | null;
/** O site público é refeito na hora depois de cada mudança. */
const publica = () => { updateTag(MARCA); revalidatePath('/', 'layout'); };
const txt = (max: number) => z.string().trim().max(max), opc = (max: number) => txt(max).transform(s => s || null), num = z.string().trim().transform(s => s.replace(/[^\d]/g, '')).transform(s => s ? +s : null).pipe(z.number().int().min(0).max(9999999).nullable());
const din = z.string().transform((s, c) => { if (!s.trim()) return null; const n = centavos(s); if (n === null) { c.addIssue({ code: 'custom', message: 'valor' }); return z.NEVER; } return n; });
const uuid = (f: FormData, k = 'id') => z.uuid().parse(f.get(k)), PAPEL = z.enum(['admin', 'gestor', 'vendedor', 'editor']);
const NOMES: Record<string, string> = { brand: 'Marca', name: 'Nome ou modelo', year: 'Ano', price_cents: 'Preço', promo_cents: 'Preço promocional', email: 'E-mail', senha: 'Senha', whatsapp: 'WhatsApp', week: 'Segunda a sexta', saturday: 'Sábado', sunday: 'Domingo', entrada: 'Entrada', phone: 'Telefone', question: 'Pergunta', answer: 'Resposta', slug: 'Endereço no site', reviewed_at: 'Data da conferência', holidays: 'Feriados' };
const erro = (e: z.ZodError): Estado => { const k = String(e.issues[0]?.path[0] ?? ''); return { erro: `Confira o campo ${NOMES[k] || k || 'informado'}.` }; };

let falsa: Promise<string> | null = null;
export async function entrar(_: Estado, f: FormData): Promise<Estado> {
  if (!hasDb) return { erro: 'O banco de dados ainda não foi ligado ao site.' };
  const email = String(f.get('email') || '').trim().toLowerCase().slice(0, 200), senha = String(f.get('senha') || '').slice(0, 200), ruim = { erro: 'E-mail ou senha incorretos.' };
  if (!await allow('login-ip:' + await ipKey(), 20, 900) || !await allow('login:' + email, 8, 900)) return { erro: 'Muitas tentativas. Espere 15 minutos.' };
  const [u] = await db()`select id, password_hash from users where email = ${email} and active`;
  // compara sempre, para o tempo de resposta não revelar se o e-mail existe
  const certo = await checkPassword(senha, u?.password_hash ?? await (falsa ??= hashPassword('senha-que-ninguem-usa'))); if (!u || !certo) return ruim;
  await startSession(u.id); redirect('/admin');
}
export async function aceitarConvite(_: Estado, f: FormData): Promise<Estado> {
  if (!hasDb) return { erro: 'O banco de dados ainda não foi ligado ao site.' }; if (!await allow('convite:' + await ipKey(), 15, 900)) return { erro: 'Muitas tentativas. Espere 15 minutos.' };
  const senha = String(f.get('senha') || '').slice(0, 200), t = String(f.get('convite') || ''); if (!/^[\w-]{43}$/.test(t)) return { erro: 'Convite inválido.' }; if (senha.length < 10) return { erro: 'A senha precisa de pelo menos 10 caracteres.' }; if (senha !== f.get('repete')) return { erro: 'As duas senhas não são iguais.' };
  const troca = f.get('modo') === 'senha', p = z.object({ name: txt(80).min(2), email: z.email().transform(s => s.toLowerCase()) }).safeParse({ name: f.get('name'), email: f.get('email') }); if (!troca && !p.success) return erro(p.error);
  const hash = await hashPassword(senha), r = await db().begin(async sql => {
    if (!troca && p.success && (await sql`select 1 from users where email = ${p.data.email}`).length) return 'email';
    const [c] = await sql`delete from invites where token_hash = ${sha(t)} and expires_at > now() and (user_id is not null) = ${troca} returning role, user_id`; if (!c) return 'convite';
    if (c.user_id) { await sql`update users set password_hash = ${hash} where id = ${c.user_id}`; await sql`delete from sessions where user_id = ${c.user_id}`; return { id: c.user_id as string }; }
    const [u] = await sql`insert into users (name, email, role, password_hash) values (${p.data!.name}, ${p.data!.email}, ${c.role}, ${hash}) returning id`; return { id: u.id as string };
  });
  if (r === 'email') return { erro: 'Já existe alguém com esse e-mail.' }; if (r === 'convite') return { erro: 'Este convite já foi usado ou venceu.' }; await startSession(r.id); redirect('/admin');
}
export async function sair() { await endSession(); redirect('/admin/entrar'); }

/* estoque */
const Veiculo = z.object({ brand: txt(40).min(1), name: txt(60).min(1), version: opc(60), year: num.pipe(z.number().min(1900).max(2100)), model_year: opc(12), price_cents: din.pipe(z.number().min(100)), promo_cents: din, fuel: opc(40), gear: opc(40), km: num, color: opc(30), engine: opc(40), options: opc(400), note: opc(200), description: opc(3000), condition: opc(600), documents: opc(300), warranty: opc(300), category: z.enum(CATEGORIES.map(c => c[0]) as [string, ...string[]]), reviewed_at: z.string().regex(/^(\d{4}-\d\d-\d\d)?$/).transform(s => s || null) });
const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
export async function salvarVeiculo(_: Estado, f: FormData): Promise<Estado> {
  const u = await requireUser('estoque'), p = Veiculo.safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error);
  const d = { ...p.data, featured: f.get('featured') === 'on' }, sql = db(), id = String(f.get('id') || ''); if (d.promo_cents && d.promo_cents >= d.price_cents) return { erro: 'O preço promocional precisa ser menor que o preço normal.' };
  const pag = (['promissoria', 'financiamento'] as const).map(k => { const on = f.get(k) === 'on', e = centavos(String(f.get(k + '_entrada') || '')), regra = z.enum(['minimo', 'sugestao', 'fixa', 'a_confirmar']).catch('a_confirmar').parse(f.get(k + '_regra')); return { kind: k, on, entry_cents: e, entry_rule: regra, note: String(f.get(k + '_obs') || '').trim().slice(0, 200) || null }; });
  for (const x of pag) if (x.on) { if (x.entry_cents === null && x.entry_rule !== 'a_confirmar') return { erro: 'Informe o valor da entrada para usar essa regra.' }; if ((x.entry_cents ?? 0) > (d.promo_cents ?? d.price_cents)) return { erro: 'A entrada não pode ser maior que o preço.' }; }
  const formas = async (vid: string) => { for (const x of pag) if (x.on) await sql`insert into payment_options ${sql({ vehicle_id: vid, kind: x.kind, entry_cents: x.entry_cents, entry_rule: x.entry_rule, note: x.note, active: true })} on conflict (vehicle_id, kind) do update set entry_cents = excluded.entry_cents, entry_rule = excluded.entry_rule, note = excluded.note, active = true`; else await sql`update payment_options set active = false where vehicle_id = ${vid} and kind = ${x.kind}`; };
  if (id) {
    const antes = await umVeiculo(id); if (!antes) return { erro: 'Este veículo não existe mais.' }; const slug = slugify(String(f.get('slug') || antes.slug)); if (slug.length < 2) return { erro: 'Confira o endereço no site.' };
    if (slug !== antes.slug) { if ((await sql`select 1 from vehicles where slug = ${slug} and id <> ${id}`).length) return { erro: 'Já existe um veículo com esse endereço.' }; await sql`delete from slug_redirects where old_slug = ${slug}`; await sql`insert into slug_redirects (old_slug, vehicle_id) values (${antes.slug}, ${id}) on conflict (old_slug) do update set vehicle_id = excluded.vehicle_id`; }
    await sql`update vehicles set ${sql({ ...d, slug })}, updated_at = now() where id = ${id}`; await formas(id);
    const mudou = Object.fromEntries(Object.entries(d).filter(([k, v]) => String((antes as never)[k] ?? '') !== String(v ?? '') && k !== 'reviewed_at').map(([k, v]) => [k, { de: (antes as never)[k] ?? null, para: v }])); await audit(u, 'editou', 'veículo', id, mudou); publica(); return { ok: 'Alterações salvas. O site já foi atualizado.' };
  }
  const base = slugify(`${d.name} ${d.year}`); let slug = base, n = 1; while ((await sql`select 1 from vehicles where slug = ${slug}`).length) slug = `${base}-${++n}`;
  const [r] = await sql`insert into vehicles ${sql({ ...d, slug, position: sql`(select coalesce(min(position), 0) - 1 from vehicles)` as unknown as number })} returning id`; await formas(r.id); await audit(u, 'criou', 'veículo', r.id); redirect(`/admin/veiculos/${r.id}?novo=1`);
}
const Situacao = z.enum(['rascunho', 'disponivel', 'reservado', 'vendido', 'arquivado']);
export async function situacaoVeiculo(_: Estado, f: FormData): Promise<Estado> {
  const u = await requireUser('situacao', 'estoque'), id = uuid(f), s = Situacao.parse(f.get('status')), v = await umVeiculo(id); if (!v) return { erro: 'Este veículo não existe mais.' };
  if (!pode(u.role, 'estoque') && (['rascunho', 'arquivado'].includes(s) || ['rascunho', 'arquivado'].includes(v.status))) return { erro: 'Seu perfil só muda entre disponível, reservado e vendido.' };
  if (s === 'disponivel' && !fotos(v).length) return { erro: 'Envie pelo menos uma foto antes de publicar.' };
  await db()`update vehicles set status = ${s}, updated_at = now(), published_at = ${s === 'disponivel' && !v.published_at ? new Date() : v.published_at ?? null} where id = ${id}`; await audit(u, 'mudou a situação de', 'veículo', id, { status: { de: v.status, para: s } }); publica(); return { ok: 'Situação atualizada no site.' };
}
export async function excluirVeiculo(f: FormData) {
  const u = await requireUser('apagar'), id = uuid(f), sql = db(), ps = await sql`select p.url, p.small from photos p join vehicles v on v.id = p.vehicle_id where v.id = ${id} and v.status = 'arquivado'`, [v] = await sql`delete from vehicles where id = ${id} and status = 'arquivado' returning name, year`; if (v) { await limparMidia(ps.flatMap(p => [p.url, p.small])); await audit(u, 'excluiu', 'veículo', id, { nome: `${v.name} ${v.year}` }); } publica(); redirect('/admin/veiculos');
}
async function limparMidia(urls: string[]) { const ids = urls.map(x => /^\/media\/([0-9a-f-]{36})$/.exec(x)?.[1]).filter(Boolean) as string[]; if (ids.length) await db()`delete from media where id in ${db()(ids)}`; }
export async function enviarFotos(_: Estado, f: FormData): Promise<Estado> {
  const u = await requireUser('estoque'), id = uuid(f), kind = f.get('kind') === 'giro' ? 'giro' : 'foto', a = f.get('foto'); if (!(a instanceof File) || !a.size) return { erro: 'Escolha pelo menos uma foto.' }; const sql = db();
  const [{ n }] = await sql`select count(*)::int n from photos where vehicle_id = ${id} and kind = ${kind}`; if (n >= (kind === 'giro' ? 48 : 20)) return { erro: kind === 'giro' ? 'Limite de 48 fotos no giro.' : 'Limite de 20 fotos por veículo.' };
  try { const m = await guardaFoto(a); await sql`insert into photos (vehicle_id, kind, url, small, width, height, position) values (${id}, ${kind}, ${m.url}, ${m.small}, ${m.width}, ${m.height}, (select coalesce(max(position), -1) + 1 from photos where vehicle_id = ${id}))`; } catch { return { erro: `${a.name}: não é uma imagem válida (use JPG, PNG ou WebP).` }; }
  await audit(u, 'enviou foto', 'veículo', id); publica(); return { ok: 'Foto enviada.' };
}
export async function excluirFoto(f: FormData) { const u = await requireUser('estoque'), id = uuid(f), [p] = await db()`delete from photos where id = ${id} returning url, small, vehicle_id`; if (p) { await limparMidia([p.url, p.small]); await audit(u, 'excluiu foto', 'veículo', p.vehicle_id); } publica(); }
export async function excluirGiro(f: FormData) { const u = await requireUser('estoque'), id = uuid(f), l = await db()`delete from photos where vehicle_id = ${id} and kind = 'giro' returning url, small`; await limparMidia(l.flatMap(p => [p.url, p.small])); await audit(u, 'excluiu o giro de', 'veículo', id); publica(); }
export async function moverFoto(f: FormData) {
  await requireUser('estoque'); const id = uuid(f), d = String(f.get('dir')); await db().begin(async sql => { const [p] = await sql`select vehicle_id from photos where id = ${id}`; if (!p) return; const l = await sql`select id from photos where vehicle_id = ${p.vehicle_id} and kind = 'foto' order by position, id for update`, i = l.findIndex(x => x.id === id), x = l.splice(i, 1)[0]; l.splice(d === 'capa' ? 0 : Math.max(0, Math.min(l.length, i + (d === '-1' ? -1 : 1))), 0, x); for (let k = 0; k < l.length; k++) await sql`update photos set position = ${k} where id = ${l[k].id}`; }); publica();
}
export async function salvarFoto(_: Estado, f: FormData): Promise<Estado> { await requireUser('estoque'); const id = uuid(f), alt = String(f.get('alt') || '').trim().slice(0, 160) || null, fo = Math.min(100, Math.max(0, +String(f.get('focus') || 56) || 56)) / 100; await db()`update photos set alt = ${alt}, focus = ${fo} where id = ${id}`; publica(); return { ok: 'Salvo.' }; }

/* listas com ordem */
const TAB = { veiculos: ['vehicles', 'estoque'], aluguel: ['rentals', 'aluguel'], perguntas: ['faqs', 'conteudo'], depoimentos: ['testimonials', 'conteudo'] } as const, tabela = (f: FormData) => TAB[z.enum(['veiculos', 'aluguel', 'perguntas', 'depoimentos']).parse(f.get('tabela'))];
export async function mover(f: FormData) {
  const [t, poder] = tabela(f); await requireUser(poder); const id = uuid(f), d = f.get('dir') === '-1' ? -1 : 1;
  await db().begin(async sql => { const l = await sql`select id from ${sql(t)} order by position, id for update`, i = l.findIndex(x => x.id === id), j = i + d; if (i < 0 || j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; for (let k = 0; k < l.length; k++) await sql`update ${sql(t)} set position = ${k} where id = ${l[k].id}`; }); publica();
}
export async function alternar(f: FormData) { const [t] = tabela(f), u = await requireUser('conteudo'), id = uuid(f), sql = db(); if (t !== 'faqs' && t !== 'testimonials') return; await sql`update ${sql(t)} set active = not active where id = ${id}`; await audit(u, 'alternou', t === 'faqs' ? 'pergunta' : 'depoimento', id); publica(); }
export async function excluirItem(f: FormData) { const [t, poder] = tabela(f), u = await requireUser(poder), id = uuid(f), sql = db(); if (t === 'vehicles') return; await sql`delete from ${sql(t)} where id = ${id}`; await audit(u, 'excluiu', t === 'faqs' ? 'pergunta' : t === 'rentals' ? 'carro de aluguel' : 'depoimento', id); publica(); }

/* aluguel, perguntas, depoimentos */
const SitAluguel = z.enum(['disponivel', 'reservado', 'manutencao', 'indisponivel', 'oculto']);
export async function salvarAluguel(_: Estado, f: FormData): Promise<Estado> {
  const u = await requireUser('aluguel'), p = z.object({ name: txt(60).min(1), year: num.pipe(z.number().min(1980).max(2100)), info: txt(120), status: SitAluguel }).safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error);
  const tiers = String(f.get('tabela_precos') || '').split('\n').filter(l => l.trim()).map(l => l.split('=').map(centavos)); if (!tiers.length || tiers.some(l => l.length !== 2 || !l[0] || !l[1])) return { erro: 'Escreva a tabela com uma linha por caução, assim: 1000 = 700' };
  const t = tiers.map(([deposit, week]) => ({ deposit: deposit!, week: week! })).sort((a, b) => a.deposit - b.deposit); if (new Set(t.map(x => x.deposit)).size !== t.length) return { erro: 'Há duas linhas com a mesma caução.' };
  const sql = db(), id = String(f.get('id') || ''), a = f.get('foto'); let photo: string | undefined; if (a instanceof File && a.size) try { photo = (await guardaFoto(a)).url; } catch { return { erro: 'A foto não é uma imagem válida.' }; }
  const d = { ...p.data, tiers: sql.json(t), prices_reviewed_at: new Date().toISOString().slice(0, 10), ...(photo && { photo }) }; if (id) await sql`update rentals set ${sql(d as never)} where id = ${z.uuid().parse(id)}`; else await sql`insert into rentals ${sql({ ...d, position: 999 } as never)}`; await audit(u, 'salvou', 'carro de aluguel', id, { tabela: t }); publica(); return { ok: 'Salvo. O site já foi atualizado.' };
}
export async function salvarPergunta(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser('conteudo'), p = z.object({ question: txt(200).min(3), answer: txt(1500).min(3), category: z.enum(['compra', 'promissoria', 'troca', 'aluguel', 'atendimento']) }).safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error); const sql = db(), id = String(f.get('id') || ''); if (id) await sql`update faqs set ${sql(p.data)} where id = ${z.uuid().parse(id)}`; else await sql`insert into faqs ${sql({ ...p.data, position: 999 })}`; await audit(u, 'salvou', 'pergunta', id); publica(); return { ok: 'Salvo.' }; }
export async function salvarDepoimento(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser('conteudo'), p = z.object({ author: txt(80).min(2), text: txt(800).min(3), source: txt(80) }).safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error); if (!f.get('id') && f.get('real') !== 'on') return { erro: 'Confirme que o depoimento é real e autorizado.' }; const sql = db(), id = String(f.get('id') || ''); if (id) await sql`update testimonials set ${sql(p.data)} where id = ${z.uuid().parse(id)}`; else await sql`insert into testimonials ${sql({ ...p.data, active: true, position: 999 })}`; await audit(u, 'salvou', 'depoimento', id); publica(); return { ok: 'Salvo.' }; }

/* conteúdo com histórico */
const hora = z.string().trim().regex(/^(\d\d:\d\d-\d\d:\d\d)?$/), url = z.string().trim().max(300).regex(/^(\/|https:\/\/|$)/), regra = txt(600);
const Conf = {
  home: z.object({ title: txt(80).min(3), subtitle: txt(200), banner: txt(140), bannerLink: url, loading: txt(40) }), about: z.object({ title: txt(80).min(3), text: txt(3000).min(3) }), sales: z.object({ freeOffer: z.literal('on').optional().transform(x => x === 'on'), warranty: txt(300) }),
  rental: z.object({ documentos: regra, prazo: regra, quilometragem: regra, devolucao: regra, cancelamento: regra, manutencao: regra, seguro: regra }),
  contact: z.object({ whatsapp: z.string().trim().regex(/^55\d{10,11}$/), phone: txt(20).min(8), email: z.email(), instagram: z.string().trim().regex(/^[\w.]{1,30}$/), street: txt(120).min(3), district: txt(60), city: txt(60).min(2), state: z.string().trim().length(2), week: hora, saturday: hora, sunday: hora, holidays: z.string().max(2000).transform(s => s.replace(/\r/g, '').trim()).refine(s => !s || s.split('\n').every(l => /^\d{4}-\d\d-\d\d(\s.*)?$/.test(l.trim()))) }),
  seo: z.object({ title: txt(70).min(5), description: txt(170).min(20) }), analytics: z.object({ ga4: z.string().trim().regex(/^(G-[A-Z0-9]{4,14})?$/), gtm: z.string().trim().regex(/^(GTM-[A-Z0-9]{4,12})?$/), pixel: z.string().trim().regex(/^\d{0,20}$/) }) };
const donos = { home: 'conteudo', about: 'conteudo', rental: 'conteudo', seo: 'conteudo', sections: 'conteudo', sales: 'ajustes', contact: 'ajustes', analytics: 'ajustes' } as const;
async function gravaAjuste(u: User, k: string, v: object) { const sql = db(); await sql`insert into settings_history (key, value, user_id) select key, value, ${u.id} from settings where key = ${k}`; await sql`insert into settings (key, value) values (${k}, ${sql.json(v as never)}) on conflict (key) do update set value = excluded.value, updated_at = now()`; await audit(u, 'editou', 'conteúdo', k); publica(); }
export async function salvarConteudo(_: Estado, f: FormData): Promise<Estado> { const k = z.enum(['home', 'about', 'sales', 'rental', 'contact', 'seo', 'analytics']).parse(f.get('grupo')), u = await requireUser(donos[k]), p = Conf[k].safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error); await gravaAjuste(u, k, p.data); return { ok: 'Salvo. O site já foi atualizado.' }; }
export async function restaurarConteudo(f: FormData) { const [h] = await db()`select key, value from settings_history where id = ${z.coerce.number().int().parse(f.get('id'))}`; if (!h) return; const u = await requireUser(donos[h.key as keyof typeof donos]); await gravaAjuste(u, h.key, h.value); }
export async function moverSecao(f: FormData) { const u = await requireUser('conteudo'), k = String(f.get('secao')), [r] = await db()`select value from settings where key = 'sections'`, l: string[] = r?.value?.order ?? [], i = l.indexOf(k), j = i + (f.get('dir') === '-1' ? -1 : 1); if (i < 0 || j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; await gravaAjuste(u, 'sections', { order: l }); }

/* atendimento */
const Etapa = z.enum(ETAPAS.map(e => e[0]) as [string, ...string[]]);
async function meuPedido(id: string) { const u = await requireUser('pedidos'), [l] = await db()`select id, status, assignee, name from leads where id = ${id}`; if (!l || (!pode(u.role, 'pedidos_todos') && l.assignee && l.assignee !== u.id)) redirect('/admin/atendimento?negado=1'); return { u, l }; }
const anota = (id: string, u: User, kind: string, text: string) => db()`insert into lead_events (lead_id, user_id, kind, text) values (${id}, ${u.id}, ${kind}, ${text})`;
const relê = () => revalidatePath('/admin', 'layout');
export async function mudarEtapa(_: Estado, f: FormData): Promise<Estado> {
  const id = uuid(f), { u, l } = await meuPedido(id), s = Etapa.parse(f.get('status')), motivo = String(f.get('motivo') || '').trim().slice(0, 300); if (s === 'perdido' && !motivo) return { erro: 'Conte o motivo para encerrar sem venda.' }; if (s === l.status) return { ok: 'O pedido já está nessa etapa.' };
  await db()`update leads set status = ${s}, closed_reason = ${s === 'ganho' || s === 'perdido' ? motivo || null : null}, assignee = coalesce(assignee, ${u.id}), updated_at = now() where id = ${id}`; await anota(id, u, 'situacao', `${etapa(l.status)} → ${etapa(s)}${motivo ? `. ${motivo}` : ''}`); relê(); return { ok: 'Etapa atualizada.' };
}
export async function atribuir(_: Estado, f: FormData): Promise<Estado> {
  const id = uuid(f), { u } = await meuPedido(id), para = f.get('assignee') ? z.uuid().parse(f.get('assignee')) : null; if (!pode(u.role, 'pedidos_todos') && para !== u.id) return { erro: 'Seu perfil só pode assumir o pedido para você.' };
  const [p] = para ? await db()`select name, role from users where id = ${para} and active` : []; if (para && (!p || !pode(p.role, 'pedidos'))) return { erro: 'Essa pessoa não atende pedidos.' }; await db()`update leads set assignee = ${para}, updated_at = now() where id = ${id}`; await anota(id, u, 'responsavel', p ? `Responsável: ${p.name}` : 'Sem responsável'); relê(); return { ok: 'Responsável atualizado.' };
}
export async function anotar(_: Estado, f: FormData): Promise<Estado> { const id = uuid(f), { u } = await meuPedido(id), t = String(f.get('texto') || '').trim().slice(0, 2000); if (!t) return { erro: 'Escreva a anotação.' }; await anota(id, u, 'nota', t); await db()`update leads set updated_at = now() where id = ${id}`; relê(); return { ok: 'Anotado.' }; }
export async function marcarRetorno(_: Estado, f: FormData): Promise<Estado> { const id = uuid(f), { u } = await meuPedido(id), t = String(f.get('acao') || '').trim().slice(0, 200), q = String(f.get('quando') || ''); if (q && !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(q)) return { erro: 'Confira a data do retorno.' }; await db()`update leads set next_action = ${t || null}, next_action_at = ${q ? new Date(q + ':00-03:00') : null}, updated_at = now() where id = ${id}`; await anota(id, u, 'retorno', q ? `Próximo passo: ${t || 'retornar'} em ${q.slice(8, 10)}/${q.slice(5, 7)} às ${q.slice(11)}` : 'Próximo passo removido'); relê(); return { ok: 'Próximo passo salvo.' }; }
export async function criarAtendimento(_: Estado, f: FormData): Promise<Estado> {
  const u = await requireUser('pedidos'), p = z.object({ name: txt(80).min(2), phone: z.string().transform(s => s.replace(/\D/g, '')).pipe(z.string().regex(/^\d{10,11}$/)), kind: z.enum(['compra', 'visita', 'aluguel', 'venda', 'contato']), source: z.enum(Object.keys(CANAL) as [string, ...string[]]), vehicle_id: z.union([z.uuid(), z.literal('').transform(() => null)]), texto: txt(1000) }).safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error);
  const { texto, ...d } = p.data, L = '23456789ABCDEFGHJKMNPQRSTVWXYZ', [r] = await db()`insert into leads ${db()({ ...d, details: db().json(texto ? { Observação: texto } : {}), assignee: u.id, protocol: 'CC' + new Date().getFullYear() % 100 + '-' + Array.from({ length: 6 }, () => L[randomInt(L.length)]).join('') } as never)} returning id`; await anota(r.id, u, 'sistema', `Cadastrado por ${u.name}`); relê(); redirect('/admin/atendimento/' + r.id);
}
/** Exclusão definitiva, para atender a um pedido do titular dos dados. Leva junto as anotações e as fotos. */
export async function excluirPedido(f: FormData) { const u = await requireUser('apagar'), id = uuid(f), sql = db(); await sql`delete from media where id in (select media_id from lead_files where lead_id = ${id})`; await sql`delete from leads where id = ${id}`; await audit(u, 'excluiu os dados de', 'pedido', id); relê(); redirect('/admin/atendimento'); }

/* equipe */
async function convite(u: User, role: string, alvo: string | null) { const t = randomBytes(32).toString('base64url'), sql = db(); if (alvo) await sql`delete from invites where user_id = ${alvo}`; await sql`insert into invites (token_hash, role, user_id, expires_at) values (${sha(t)}, ${role}, ${alvo}, now() + ${alvo ? '2 days' : '7 days'}::interval)`; await audit(u, alvo ? 'criou link de senha para' : 'convidou', 'pessoa', alvo ?? undefined, { perfil: role }); return `${SITE}/admin/convite/${t}`; }
export async function convidar(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser('equipe'), r = PAPEL.parse(f.get('role')); return { ok: 'Convite criado. Ele vale 7 dias e só pode ser usado uma vez. Copie agora, porque não aparece de novo.', link: await convite(u, r, null) }; }
export async function linkSenha(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser('equipe'), id = uuid(f), [p] = await db()`select role from users where id = ${id} and active`; if (!p) return { erro: 'Essa pessoa está sem acesso.' }; return { ok: 'Link criado. Ele vale 2 dias e só pode ser usado uma vez.', link: await convite(u, p.role, id) }; }
export async function mudarPapel(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser('equipe'), id = uuid(f), r = PAPEL.parse(f.get('role')); if (id === u.id) return { erro: 'Você não pode mudar o próprio perfil.' }; const [a] = await db()`select role from users where id = ${id}`; await db()`update users set role = ${r} where id = ${id}`; await audit(u, 'mudou o perfil de', 'pessoa', id, { perfil: { de: a?.role, para: r } }); revalidatePath('/admin/equipe'); return { ok: 'Perfil atualizado.' }; }
export async function alternarPessoa(f: FormData) { const u = await requireUser('equipe'), id = uuid(f); if (id === u.id) return; const sql = db(); await sql`update users set active = not active where id = ${id}`; await sql`delete from sessions where user_id = ${id}`; await audit(u, 'alternou o acesso de', 'pessoa', id); revalidatePath('/admin/equipe'); }
export async function trocarSenha(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser(), a = String(f.get('atual') || ''), n = String(f.get('nova') || ''), sql = db(), [r] = await sql`select password_hash from users where id = ${u.id}`; if (!await allow('senha:' + u.id, 8, 900)) return { erro: 'Muitas tentativas. Espere 15 minutos.' }; if (!await checkPassword(a, r.password_hash)) return { erro: 'A senha atual está incorreta.' }; if (n.length < 10) return { erro: 'A nova senha precisa de pelo menos 10 caracteres.' }; await sql`update users set password_hash = ${await hashPassword(n)} where id = ${u.id}`; await sql`delete from sessions where user_id = ${u.id}`; await startSession(u.id); return { ok: 'Senha trocada. Os outros aparelhos foram desconectados.' }; }
