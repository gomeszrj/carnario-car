import { z } from 'zod';
import { ipKey } from '@/lib/auth';
import { allow, db, hasDb } from '@/lib/db';
import { guardaFoto } from '@/lib/foto';
/** Fotos do usado. Só quem acabou de enviar o pedido (e tem a chave dele) consegue anexar, por 30 minutos e até 8 fotos. Elas ficam privadas. */
export async function POST(req: Request) {
  const nao = (s: number, erro: string) => Response.json({ ok: false, erro }, { status: s }), o = req.headers.get('origin'); if (!hasDb) return nao(503, 'Fora do ar.'); if (!o || new URL(o).host !== req.headers.get('host')) return nao(403, 'Pedido de outro site.');
  if (Number(req.headers.get('content-length') || 0) > 13e6) return nao(413, 'Foto grande demais.');
  const f = await req.formData().catch(() => null), chave = z.uuid().safeParse(f?.get('key')), a = f?.get('foto'); if (!chave.success || !(a instanceof File)) return nao(400, 'Foto inválida.');
  try {
    if (!await allow('foto:' + await ipKey(), 24, 600)) return nao(429, 'Muitos envios seguidos.'); const sql = db();
    const [l] = await sql`select id, (select count(*)::int from lead_files where lead_id = leads.id) n from leads where idempotency_key = ${chave.data} and kind = 'venda' and created_at > now() - interval '30 minutes'`; if (!l) return nao(404, 'Pedido não encontrado.'); if (l.n >= 8) return nao(422, 'Limite de 8 fotos.');
    const m = await guardaFoto(a, true); await sql`insert into lead_files (lead_id, media_id) values (${l.id}, ${m.id})`; return Response.json({ ok: true });
  } catch { return nao(422, 'Não é uma imagem válida (use JPG, PNG ou WebP).'); }
}
