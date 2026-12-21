import { z } from 'zod';
import { ipKey } from '@/lib/auth';
import { allow, db, hasDb } from '@/lib/db';
const Pedido = z.object({ kind: z.enum(['compra', 'aluguel', 'venda', 'contato']), name: z.string().trim().min(2).max(80), phone: z.string().regex(/^\d{10,13}$/), consent: z.literal(true), site: z.string().max(200), t: z.number(), details: z.record(z.string().max(30), z.string().max(1000)).refine(d => Object.keys(d).length <= 12) });
const limpo = (s: string) => s.replace(/[\u0000-\u0008\u000b-\u001f<>]/g, '').trim();
export async function POST(req: Request) {
  const origem = req.headers.get('origin'); if (origem && new URL(origem).host !== req.headers.get('host')) return Response.json({ ok: false }, { status: 403 });
  if (Number(req.headers.get('content-length') || 0) > 16000) return Response.json({ ok: false }, { status: 413 });
  const p = Pedido.safeParse(await req.json().catch(() => null)); if (!p.success) return Response.json({ ok: false, erro: 'Dados inválidos' }, { status: 400 });
  // robôs preenchem o campo escondido ou enviam rápido demais: responde igual, mas não grava
  if (p.data.site || p.data.t < 1500) return Response.json({ ok: true });
  if (!hasDb) return Response.json({ ok: false }, { status: 503 });
  try {
    if (!await allow('pedido:' + await ipKey(), 6, 600)) return Response.json({ ok: false }, { status: 429 });
    const { kind, name, phone, details } = p.data, sql = db(), d = Object.fromEntries(Object.entries(details).map(([k, v]) => [limpo(k), limpo(v)]));
    await sql`insert into leads (kind, name, phone, details, consent_at) values (${kind}, ${limpo(name)}, ${phone}, ${sql.json(d)}, now())`;
    return Response.json({ ok: true });
  } catch (e) { console.error('pedido', e instanceof Error ? e.message : e); return Response.json({ ok: false }, { status: 500 }); }
}
