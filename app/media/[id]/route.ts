import { currentUser } from '@/lib/auth';
import { db, hasDb } from '@/lib/db';
import { pode } from '@/lib/papeis';
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, nada = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } }); if (!hasDb || !/^[0-9a-f-]{36}$/.test(id)) return nada();
  const [m] = await db()`select m.mime, m.bytes, m.private, (select l.assignee from lead_files f join leads l on l.id = f.lead_id where f.media_id = m.id limit 1) as dono from media m where m.id = ${id}`; if (!m) return nada();
  // foto enviada por cliente só abre para quem pode ver aquele pedido
  if (m.private) { const u = await currentUser(); if (!u || !pode(u.role, 'pedidos') || (!pode(u.role, 'pedidos_todos') && m.dono && m.dono !== u.id)) return nada(); }
  return new Response(new Uint8Array(m.bytes), { headers: { 'Content-Type': m.mime, 'Cache-Control': m.private ? 'private, no-store' : 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
}
