'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import sharp from 'sharp';
import { z } from 'zod';
import { audit, checkPassword, endSession, hashPassword, ipKey, requireUser, sha, startSession } from './auth';
import { allow, db, hasDb } from './db';
import { CATEGORIES } from './format';
export type Estado = { ok?: string; erro?: string } | null;
const publica = () => revalidatePath('/', 'layout');
const txt = (max: number) => z.string().trim().max(max), opc = (max: number) => txt(max).transform(s => s || null), num = z.string().trim().transform(s => s.replace(/[^\d]/g, '')).transform(s => s ? +s : null).pipe(z.number().int().min(0).max(99999999).nullable());
const uuid = (f: FormData) => z.uuid().parse(f.get('id'));
const erro = (e: z.ZodError): Estado => ({ erro: 'Confira o campo ' + (e.issues[0]?.path.join(', ') || 'informado') + '.' });

let falsa: Promise<string> | null = null;
export async function entrar(_: Estado, f: FormData): Promise<Estado> {
  if (!hasDb) return { erro: 'O banco de dados ainda não foi configurado.' };
  const email = String(f.get('email') || '').trim().toLowerCase().slice(0, 200), senha = String(f.get('senha') || '').slice(0, 200), ruim = { erro: 'E-mail ou senha incorretos.' };
  if (!await allow('login-ip:' + await ipKey(), 20, 900) || !await allow('login:' + email, 8, 900)) return { erro: 'Muitas tentativas. Espere 15 minutos.' };
  const [u] = await db()`select id, password_hash from users where email = ${email} and active and role = 'admin'`;
  // compara sempre, para o tempo de resposta não revelar se o e-mail existe
  const certo = await checkPassword(senha, u?.password_hash ?? await (falsa ??= hashPassword('senha-que-ninguem-usa'))); if (!u || !certo) return ruim;
  await startSession(u.id); redirect('/admin');
}
export async function aceitarConvite(_: Estado, f: FormData): Promise<Estado> {
  if (!hasDb) return { erro: 'O banco de dados ainda não foi configurado.' };
  if (!await allow('convite:' + await ipKey(), 15, 900)) return { erro: 'Muitas tentativas. Espere 15 minutos.' };
  const p = z.object({ convite: z.string().regex(/^[\w-]{43}$/), name: txt(80).min(2), email: z.email().transform(s => s.toLowerCase()), senha: z.string().max(200), repete: z.string() }).safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error);
  if (p.data.senha.length < 10) return { erro: 'A senha precisa de pelo menos 10 caracteres.' }; if (p.data.senha !== p.data.repete) return { erro: 'As duas senhas não são iguais.' };
  const hash = await hashPassword(p.data.senha);
  const r = await db().begin(async sql => {
    if ((await sql`select 1 from users where email = ${p.data.email}`).length) return 'email';
    const [c] = await sql`delete from invites where token_hash = ${sha(p.data.convite)} and expires_at > now() and role = 'admin' returning role`; if (!c) return 'convite';
    const [u] = await sql`insert into users (name, email, role, password_hash) values (${p.data.name}, ${p.data.email}, ${c.role}, ${hash}) returning id`; return { id: u.id as string };
  });
  if (r === 'email') return { erro: 'Já existe alguém com esse e-mail.' }; if (r === 'convite') return { erro: 'Este convite já foi usado ou venceu.' };
  await startSession(r.id); redirect('/admin');
}
export async function sair() { await endSession(); redirect('/admin/entrar'); }

const Veiculo = z.object({ brand: txt(40).min(1), name: txt(60).min(1), version: opc(60), year: num.pipe(z.number().min(1900).max(2100)), model_year: opc(12), price: num.pipe(z.number().min(1)), promo_price: num, fuel: opc(40), gear: opc(40), km: num, options: opc(200), note: opc(200), entry: num, category: z.enum(CATEGORIES.map(c => c[0]) as [string, ...string[]]), status: z.enum(['ativo', 'vendido', 'oculto']) });
const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
export async function salvarVeiculo(_: Estado, f: FormData): Promise<Estado> {
  const u = await requireUser(), p = Veiculo.safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error);
  const d = { ...p.data, featured: f.get('featured') === 'on' }, sql = db(), id = String(f.get('id') || '');
  if (d.promo_price && d.promo_price >= d.price) return { erro: 'O preço promocional precisa ser menor que o preço normal.' };
  if (id) { await sql`update vehicles set ${sql(d)}, updated_at = now() where id = ${z.uuid().parse(id)}`; await audit(u, 'editou', 'veículo', id); publica(); return { ok: 'Alterações salvas. O site já foi atualizado.' }; }
  const base = slugify(`${d.name} ${d.year}`); let slug = base, n = 1; while ((await sql`select 1 from vehicles where slug = ${slug}`).length) slug = `${base}-${++n}`;
  const [r] = await sql`insert into vehicles ${sql({ ...d, slug, position: sql`(select coalesce(min(position), 0) - 1 from vehicles)` as unknown as number })} returning id`; await audit(u, 'criou', 'veículo', r.id); publica(); redirect(`/admin/veiculos/${r.id}?novo=1`);
}
export async function situacaoVeiculo(f: FormData) { const u = await requireUser(), id = uuid(f), s = z.enum(['ativo', 'vendido', 'oculto']).parse(f.get('status')); await db()`update vehicles set status = ${s}, updated_at = now() where id = ${id}`; await audit(u, s, 'veículo', id); publica(); }
export async function excluirVeiculo(f: FormData) { const u = await requireUser(), id = uuid(f), sql = db(); const fotos = await sql`select url, small from photos where vehicle_id = ${id}`; await sql`delete from vehicles where id = ${id}`; await limparMidia(fotos.flatMap(p => [p.url, p.small])); await audit(u, 'excluiu', 'veículo', id); publica(); redirect('/admin/veiculos'); }
async function limparMidia(urls: string[]) { const ids = urls.map(x => /^\/media\/([0-9a-f-]{36})$/.exec(x)?.[1]).filter(Boolean) as string[]; if (ids.length) await db()`delete from media where id in ${db()(ids)}`; }

const TAB = { veiculos: 'vehicles', aluguel: 'rentals', perguntas: 'faqs', depoimentos: 'testimonials' } as const;
export async function mover(f: FormData) {
  await requireUser(); const t = TAB[z.enum(['veiculos', 'aluguel', 'perguntas', 'depoimentos']).parse(f.get('tabela'))], id = uuid(f), d = f.get('dir') === '-1' ? -1 : 1;
  await db().begin(async sql => { const l = await sql`select id from ${sql(t)} order by position, id for update`, i = l.findIndex(x => x.id === id), j = i + d; if (i < 0 || j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; for (let k = 0; k < l.length; k++) await sql`update ${sql(t)} set position = ${k} where id = ${l[k].id}`; }); publica();
}
export async function alternar(f: FormData) { const u = await requireUser(), t = z.enum(['aluguel', 'perguntas', 'depoimentos']).parse(f.get('tabela')), id = uuid(f), sql = db(); await sql`update ${sql(TAB[t])} set active = not active where id = ${id}`; await audit(u, 'alternou', t, id); publica(); }
export async function excluirItem(f: FormData) { const u = await requireUser(), t = z.enum(['aluguel', 'perguntas', 'depoimentos']).parse(f.get('tabela')), id = uuid(f), sql = db(); await sql`delete from ${sql(TAB[t])} where id = ${id}`; await audit(u, 'excluiu', t, id); publica(); }

export async function enviarFotos(_: Estado, f: FormData): Promise<Estado> {
  const u = await requireUser(), id = uuid(f), arq = f.getAll('fotos').filter((x): x is File => x instanceof File && x.size > 0); if (!arq.length) return { erro: 'Escolha pelo menos uma foto.' }; if (arq.length > 10) return { erro: 'Envie até 10 fotos por vez.' };
  const sql = db(); let n = 0;
  for (const a of arq) {
    if (a.size > 12e6) return { erro: `${a.name}: a foto passa de 12 MB.` };
    try {
      // converte de verdade: o arquivo original nunca é publicado, nem os dados de localização da foto
      const b = Buffer.from(await a.arrayBuffer()), im = sharp(b, { limitInputPixels: 6e7, failOn: 'error' }).rotate(); const mt = await sharp(b).metadata(); if (!['jpeg', 'png', 'webp', 'heif', 'avif'].includes(mt.format || '')) throw new Error('formato');
      const g = await im.clone().resize(1400, 1400, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true }), p = await im.clone().resize(480, 640, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
      const [m1] = await sql`insert into media (mime, bytes) values ('image/webp', ${g.data}) returning id`, [m2] = await sql`insert into media (mime, bytes) values ('image/webp', ${p}) returning id`;
      await sql`insert into photos (vehicle_id, url, small, width, height, position) values (${id}, ${'/media/' + m1.id}, ${'/media/' + m2.id}, ${g.info.width}, ${g.info.height}, (select coalesce(max(position), -1) + 1 from photos where vehicle_id = ${id}))`; n++;
    } catch { return { erro: `${a.name}: não é uma imagem válida (use JPG, PNG ou WebP).` }; }
  }
  await audit(u, 'enviou fotos', 'veículo', id); publica(); return { ok: n === 1 ? 'Foto enviada.' : `${n} fotos enviadas.` };
}
export async function excluirFoto(f: FormData) { const u = await requireUser(), id = uuid(f), sql = db(), [p] = await sql`delete from photos where id = ${id} returning url, small, vehicle_id`; if (p) { await limparMidia([p.url, p.small]); await audit(u, 'excluiu foto', 'veículo', p.vehicle_id); } publica(); }
export async function fotoPrincipal(f: FormData) { await requireUser(); const id = uuid(f), sql = db(); await sql`update photos set position = (select min(position) - 1 from photos p2 where p2.vehicle_id = photos.vehicle_id) where id = ${id}`; publica(); }

export async function salvarAluguel(_: Estado, f: FormData): Promise<Estado> {
  const u = await requireUser(), p = z.object({ name: txt(60).min(1), year: num.pipe(z.number().min(1980).max(2100)), info: txt(120) }).safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error);
  const depositos=f.getAll('deposit'), semanas=f.getAll('week');
  const valores=z.array(z.object({deposit:z.coerce.number().int().min(0).max(999999),week:z.coerce.number().int().min(1).max(999999)})).min(1).max(15).safeParse(depositos.map((deposit,i)=>({deposit,week:semanas[i]})));
  if(!valores.success||depositos.some(x=>x==='')||depositos.length!==semanas.length) return {erro:'Preencha todas as faixas com valores inteiros em reais.'};
  const tiers=valores.data.sort((a,b)=>a.deposit-b.deposit);
  if(new Set(tiers.map(t=>t.deposit)).size!==tiers.length)return {erro:'Cada caução precisa ter um único preço por semana.'};
  const sql = db(), d = { ...p.data, active:f.get('active')==='on', tiers: sql.json(tiers) }, id = String(f.get('id') || ''); if (id) await sql`update rentals set ${sql(d as never)} where id = ${z.uuid().parse(id)}`; else await sql`insert into rentals ${sql({ ...d, position: 999 } as never)}`; await audit(u, 'salvou', 'aluguel', id); publica(); return { ok: 'Salvo.' };
}
export async function salvarPergunta(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser(), p = z.object({ question: txt(200).min(3), answer: txt(1500).min(3) }).safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error); const sql = db(), id = String(f.get('id') || ''); if (id) await sql`update faqs set ${sql(p.data)} where id = ${z.uuid().parse(id)}`; else await sql`insert into faqs ${sql({ ...p.data, position: 999 })}`; await audit(u, 'salvou', 'pergunta', id); publica(); return { ok: 'Salvo.' }; }
export async function salvarDepoimento(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser(), p = z.object({ author: txt(80).min(2), text: txt(800).min(3), source: txt(80) }).safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error); if (!f.get('id') && f.get('real') !== 'on') return { erro: 'Confirme que o depoimento é real e autorizado.' }; const sql = db(), id = String(f.get('id') || ''); if (id) await sql`update testimonials set ${sql(p.data)} where id = ${z.uuid().parse(id)}`; else await sql`insert into testimonials ${sql({ ...p.data, active: true, position: 999 })}`; await audit(u, 'salvou', 'depoimento', id); publica(); return { ok: 'Salvo.' }; }

const hora = z.string().trim().regex(/^(\d\d:\d\d-\d\d:\d\d)?$/), link = z.string().trim().max(300).regex(/^(\/|https:\/\/|$)/);
const Conf = {
  home: z.object({ chamada:txt(32), destaque:txt(32), frase:txt(110), abertura:txt(65), campanha:txt(90).regex(/^($|\/campanha\.png|\/media\/[a-f0-9-]{36})$/), tituloEstoque:txt(60), tituloAluguel:txt(60), textoAluguel:txt(200), title: txt(80).min(3), subtitle: txt(200), banner: txt(140), bannerLink: link }), about: z.object({ title: txt(80).min(3), text: txt(3000).min(3) }),
  contact: z.object({ whatsapp: z.string().trim().regex(/^55\d{10,11}$/), phone: txt(20).min(8), email: z.email(), instagram: z.string().trim().regex(/^[\w.]{1,30}$/), street: txt(120).min(3), district: txt(60), city: txt(60).min(2), state: z.string().trim().length(2), week: hora, saturday: hora, sunday: hora }),
  seo: z.object({ title: txt(70).min(5), description: txt(170).min(20) }), analytics: z.object({ ga4: z.string().trim().regex(/^(G-[A-Z0-9]{4,14})?$/), gtm: z.string().trim().regex(/^(GTM-[A-Z0-9]{4,12})?$/), pixel: z.string().trim().regex(/^\d{0,20}$/) }) };
export async function salvarConteudo(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser('admin'), k = z.enum(['home', 'about', 'contact', 'seo', 'analytics']).parse(f.get('grupo')), p = Conf[k].safeParse(Object.fromEntries(f)); if (!p.success) return erro(p.error); const sql = db();
  if(k==='home'){
    const foto=f.get('fotoCapa');
    if(foto instanceof File && foto.size>0){
      if(foto.size>3500000)return {erro:'A imagem precisa ter até 3,5 MB.'};
      let bytes:Buffer;
      try{bytes=await sharp(Buffer.from(await foto.arrayBuffer()),{limitInputPixels:36000000}).rotate().resize(2080,756,{fit:'cover'}).webp({quality:86}).toBuffer()}catch{return {erro:'Selecione uma foto válida.'}}
      const [m]=await sql`insert into media (mime,bytes) values ('image/webp',${bytes}) returning id`;
      Object.assign(p.data,{campanha:'/media/'+m.id});
    }else if(f.get('original')==='on')Object.assign(p.data,{campanha:'/campanha.png'});
  }
  const v = sql.json(p.data); await sql`insert into settings (key, value) values (${k}, ${v}) on conflict (key) do update set value = excluded.value, updated_at = now()`; await audit(u, 'editou', 'conteúdo', k); publica(); return { ok: 'Salvo. O site já foi atualizado.' }; }

export async function situacaoPedido(f: FormData) { await requireUser(); await db()`update leads set status = ${z.enum(['novo', 'em contato', 'concluído']).parse(f.get('status'))} where id = ${uuid(f)}`; revalidatePath('/admin', 'layout'); }
export async function excluirPedido(f: FormData) { const u = await requireUser(), id = uuid(f); await db()`delete from leads where id = ${id}`; await audit(u, 'excluiu', 'pedido', id); revalidatePath('/admin', 'layout'); }

export async function salvarPessoa(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser('admin'), p = z.object({ name: txt(80).min(2), email: z.email().transform(s => s.toLowerCase()), senha: z.string().min(10).max(200), role: z.literal('admin') }).safeParse(Object.fromEntries(f)); if (!p.success) return p.error.issues[0].path[0] === 'senha' ? { erro: 'A senha precisa de pelo menos 10 caracteres.' } : erro(p.error); const sql = db(); if ((await sql`select 1 from users where email = ${p.data.email}`).length) return { erro: 'Já existe alguém com esse e-mail.' }; const [r] = await sql`insert into users (name, email, role, password_hash) values (${p.data.name}, ${p.data.email}, ${p.data.role}, ${await hashPassword(p.data.senha)}) returning id`; await audit(u, 'criou', 'pessoa', r.id); revalidatePath('/admin/equipe'); return { ok: 'Acesso criado.' }; }
export async function alternarPessoa(f: FormData) { const u = await requireUser('admin'), id = uuid(f); if (id === u.id) return; const sql = db(); await sql`update users set active = not active where id = ${id}`; await sql`delete from sessions where user_id = ${id}`; await audit(u, 'alternou', 'pessoa', id); revalidatePath('/admin/equipe'); }
export async function trocarSenha(_: Estado, f: FormData): Promise<Estado> { const u = await requireUser(), a = String(f.get('atual') || ''), n = String(f.get('nova') || ''), sql = db(), [r] = await sql`select password_hash from users where id = ${u.id}`; if (!await allow('senha:' + u.id, 8, 900)) return { erro: 'Muitas tentativas. Espere 15 minutos.' }; if (!await checkPassword(a, r.password_hash)) return { erro: 'A senha atual está incorreta.' }; if (n.length < 10) return { erro: 'A nova senha precisa de pelo menos 10 caracteres.' }; await sql`update users set password_hash = ${await hashPassword(n)} where id = ${u.id}`; await sql`delete from sessions where user_id = ${u.id}`; await startSession(u.id); return { ok: 'Senha trocada. Os outros aparelhos foram desconectados.' }; }
