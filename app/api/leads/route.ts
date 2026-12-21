import { randomInt } from 'node:crypto';
import { z } from 'zod';
import { ipKey } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { allow, db, hasDb } from '@/lib/db';
import { agora, brl, expediente, feriados, full } from '@/lib/format';
import { AVISO } from '@/lib/pedidos';
const limpo = (s: string) => s.replace(/[\u0000-\u0008\u000b-\u001f<>]/g, '').trim(), txt = (n: number) => z.string().max(n).transform(limpo), opc = (n: number) => txt(n).optional().default(''), cent = z.number().int().min(0).max(2e9);
const Troca = z.object({ marca: txt(40).pipe(z.string().min(1)), modelo: txt(60).pipe(z.string().min(1)), ano: txt(9).pipe(z.string().min(2)), km: opc(12), obs: opc(300) });
const comum = { name: txt(80).pipe(z.string().min(2)), phone: z.string().regex(/^\d{10,11}$/), consent: z.literal(true), site: z.string().max(200), t: z.number(), key: z.uuid(), page: opc(200) };
const Pedido = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('compra'), ...comum, slug: txt(80), modalidade: z.enum(['avista', 'promissoria', 'financiamento', 'livre']), entrada: cent.nullable(), visto: cent, troca: Troca.nullable().optional(), obs: opc(600) }),
  z.object({ kind: z.literal('visita'), ...comum, slug: txt(80).optional(), data: z.string().regex(/^\d{4}-\d\d-\d\d$/), periodo: z.enum(['manhã', 'tarde']), obs: opc(300) }),
  z.object({ kind: z.literal('aluguel'), ...comum, carro: z.string().max(40), caucao: cent, semana: cent, semanas: z.number().int().min(1).max(52), obs: opc(300) }),
  z.object({ kind: z.literal('venda'), ...comum, marca: txt(40).pipe(z.string().min(1)), modelo: txt(60).pipe(z.string().min(1)), versao: opc(60), ano: txt(9).pipe(z.string().min(2)), km: opc(12), cambio: opc(30), combustivel: opc(30), conservacao: opc(300), documentos: opc(200), opcionais: opc(300), pretensao: cent.nullable() }),
  z.object({ kind: z.literal('contato'), ...comum, assunto: opc(60), mensagem: txt(1000).pipe(z.string().min(3)) })]);
const nao = (status: number, codigo: string, erro: string, mais = {}) => Response.json({ ok: false, codigo, erro, ...mais }, { status, headers: { 'Cache-Control': 'no-store' } });
const LETRAS = '23456789ABCDEFGHJKMNPQRSTVWXYZ', sorteia = () => Array.from({ length: 6 }, () => LETRAS[randomInt(LETRAS.length)]).join('');
class Recusa extends Error { constructor(public r: Response) { super('recusa'); } }

export async function POST(req: Request) {
  const origem = req.headers.get('origin'); if (origem) { try { if (new URL(origem).host !== req.headers.get('host')) return nao(403, 'origem', 'Pedido de outro site.'); } catch { return nao(403, 'origem', 'Pedido de outro site.'); } }
  if (Number(req.headers.get('content-length') || 0) > 16000) return nao(413, 'grande', 'Pedido grande demais.');
  const p = Pedido.safeParse(await req.json().catch(() => null)); if (!p.success) return nao(400, 'dados', 'Confira os dados do formulário.', { campo: String(p.error.issues[0]?.path[0] ?? '') });
  const d = p.data;
  // robôs preenchem o campo escondido ou enviam rápido demais: recebem uma resposta comum, sem protocolo, e nada é gravado
  if (d.site || d.t < 1500) return Response.json({ ok: true });
  if (!hasDb) return nao(503, 'sem-banco', 'O registro pelo site está fora do ar no momento.');
  try {
    const sql = db(), [ja] = await sql`select protocol from leads where idempotency_key = ${d.key}`; if (ja) return Response.json({ ok: true, protocolo: ja.protocol });
    if (!await allow('pedido:' + await ipKey(), 8, 600)) return nao(429, 'limite', 'Muitos envios seguidos. Espere alguns minutos ou fale pelo WhatsApp.');
    const s = await getSettings();
    // tudo é conferido de novo aqui, com os dados do banco, e não com o que veio do navegador
    const linha = { vehicle_id: null as string | null, rental_id: null as string | null, modality: null as string | null, price_cents: null as number | null, entry_cents: null as number | null, details: {} as Record<string, string> };
    const veiculo = async (slug: string) => { const [v] = await sql`select id, slug, brand, name, version, year, status, coalesce(promo_cents, price_cents) as preco from vehicles where slug = ${slug}`; if (!v || !['disponivel', 'reservado'].includes(v.status)) throw new Recusa(nao(409, 'indisponivel', 'Este veículo não está mais disponível.')); return v; };
    if (d.kind === 'compra') {
      const v = await veiculo(d.slug); if (v.status !== 'disponivel') return nao(409, 'indisponivel', 'Este veículo está reservado no momento.');
      if (v.preco !== d.visto) return nao(409, 'preco', `O preço mudou para ${brl(v.preco)}. Confira a proposta antes de enviar.`, { preco: v.preco });
      let e: number | null = null;
      if (d.modalidade === 'livre') { if (!s.sales.freeOffer) return nao(422, 'modalidade', 'A loja não recebe proposta livre por aqui.'); e = d.entrada ?? 0; }
      else if (d.modalidade !== 'avista') {
        const [o] = await sql`select entry_cents, entry_rule from payment_options where vehicle_id = ${v.id} and kind = ${d.modalidade} and active`; if (!o) return nao(422, 'modalidade', 'Esta forma de pagamento não vale para este veículo.');
        e = d.entrada ?? o.entry_cents ?? 0; const ref = o.entry_cents ?? 0;
        if (o.entry_rule === 'fixa' && e !== ref) return nao(422, 'entrada', `A entrada deste veículo é de ${brl(ref)}.`);
        if ((o.entry_rule === 'minimo' || o.entry_rule === 'a_confirmar') && e! < ref) return nao(422, 'entrada', o.entry_rule === 'minimo' ? `A entrada mínima é de ${brl(ref)}.` : `A entrada anunciada é de ${brl(ref)}. Para oferecer menos, escolha proposta livre.`);
      }
      if (e !== null && e > v.preco) return nao(422, 'entrada', 'A entrada não pode ser maior que o preço.');
      Object.assign(linha, { vehicle_id: v.id, modality: d.modalidade, price_cents: v.preco, entry_cents: e }); linha.details = { Veículo: full(v as never), ...(d.troca && { 'Usado na troca': `${d.troca.marca} ${d.troca.modelo} ${d.troca.ano}${d.troca.km ? `, ${d.troca.km} km` : ''}`, ...(d.troca.obs && { 'Sobre o usado': d.troca.obs }) }), ...(d.obs && { Observação: d.obs }) };
    } else if (d.kind === 'visita') {
      const hoje = agora().dia; if (d.data < hoje || d.data > new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10)) return nao(422, 'data', 'Escolha uma data nos próximos 60 dias.');
      const h = expediente(s.contact, d.data); if (!h) return nao(422, 'data', feriados(s.contact.holidays).get(d.data) ? 'A loja não abre nesse feriado.' : 'A loja não abre nesse dia.'); if (d.periodo === 'tarde' && h.split('-')[1] <= '12:00') return nao(422, 'data', 'Nesse dia a loja só abre de manhã.');
      const v = d.slug ? await veiculo(d.slug) : null; Object.assign(linha, { vehicle_id: v?.id ?? null, price_cents: v?.preco ?? null }); linha.details = { ...(v && { Veículo: full(v as never) }), 'Dia pedido': d.data.split('-').reverse().join('/'), Período: d.periodo, ...(d.obs && { Observação: d.obs }) };
    } else if (d.kind === 'aluguel') {
      if (!z.uuid().safeParse(d.carro).success) return nao(400, 'dados', 'Escolha um carro.'); const [r] = await sql`select id, name, year, status, tiers from rentals where id = ${d.carro}`; if (!r || r.status !== 'disponivel') return nao(409, 'indisponivel', 'Este carro não está disponível para aluguel agora.');
      const t = (r.tiers as { deposit: number; week: number }[]).find(x => x.deposit === d.caucao); if (!t || t.week !== d.semana) return nao(409, 'preco', 'A tabela deste carro mudou. Atualize a página e confira os valores.');
      Object.assign(linha, { rental_id: r.id, price_cents: t.week }); linha.details = { Carro: `${r.name} (${r.year})`, Caução: brl(t.deposit), 'Valor por semana': brl(t.week), Semanas: String(d.semanas), ...(d.obs && { Observação: d.obs }) };
    } else if (d.kind === 'venda') { linha.price_cents = d.pretensao; linha.details = Object.fromEntries(Object.entries({ Marca: d.marca, Modelo: d.modelo, Versão: d.versao, Ano: d.ano, Quilometragem: d.km, Câmbio: d.cambio, Combustível: d.combustivel, Conservação: d.conservacao, Documentação: d.documentos, Opcionais: d.opcionais, Pretensão: d.pretensao === null ? 'Quer avaliação da loja' : brl(d.pretensao) }).filter(x => x[1])); }
    else linha.details = { ...(d.assunto && { Assunto: d.assunto }), Mensagem: d.mensagem };
    const ano = agora().dia.slice(2, 4); let protocolo = '';
    for (let i = 0; i < 4 && !protocolo; i++) {
      const [r] = await sql`insert into leads (kind, name, phone, details, consent_at, privacy_version, protocol, idempotency_key, source, vehicle_id, rental_id, modality, price_cents, entry_cents) values (${d.kind}, ${d.name}, ${d.phone}, ${sql.json({ ...linha.details, ...(d.page && { Página: d.page }) })}, now(), ${AVISO}, ${`CC${ano}-${sorteia()}`}, ${d.key}, 'site', ${linha.vehicle_id}, ${linha.rental_id}, ${linha.modality}, ${linha.price_cents}, ${linha.entry_cents}) on conflict do nothing returning id, protocol`;
      if (r) { protocolo = r.protocol; await sql`insert into lead_events (lead_id, kind, text) values (${r.id}, 'sistema', 'Pedido recebido pelo site')`; } else protocolo = (await sql`select protocol from leads where idempotency_key = ${d.key}`)[0]?.protocol ?? '';
    }
    if (!protocolo) throw new Error('protocolo'); return Response.json({ ok: true, protocolo }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { if (e instanceof Recusa) return e.r; console.error('pedido', e instanceof Error ? e.message : 'erro'); return nao(500, 'falha', 'Não foi possível registrar agora.'); }
}
