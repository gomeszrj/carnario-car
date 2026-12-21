import { audit, currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { quando } from '@/lib/format';
import { pode } from '@/lib/papeis';
import { CANAL, etapa, MODALIDADE, TIPO } from '@/lib/pedidos';
export const dynamic = 'force-dynamic';
export async function GET() {
  const u = await currentUser(); if (!u || !pode(u.role, 'exportar')) return new Response('Sem permissão', { status: 403 });
  const l = await db()`select l.*, u.name as dono, v.brand || ' ' || v.name || ' ' || v.year as carro from leads l left join users u on u.id = l.assignee left join vehicles v on v.id = l.vehicle_id order by l.created_at desc limit 20000`, val = (c: number | null) => c === null ? '' : (c / 100).toFixed(2).replace('.', ',');
  // aspas simples na frente de = + - @ impedem que a planilha execute o texto como fórmula
  const cel = (x: unknown) => { let s = String(x ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }, linhas = [['Protocolo', 'Data', 'Tipo', 'Etapa', 'Nome', 'Telefone', 'Veículo', 'Preço', 'Entrada', 'Pagamento', 'Canal', 'Responsável', 'Motivo'], ...l.map(p => [p.protocol, quando(p.created_at), TIPO[p.kind], etapa(p.status), p.name, p.phone, p.carro, p.kind === 'compra' ? val(p.price_cents) : '', val(p.entry_cents), p.modality ? MODALIDADE[p.modality] : '', CANAL[p.source], p.dono, p.closed_reason])];
  await audit(u, 'baixou a planilha de', 'pedidos', undefined, { linhas: l.length }); return new Response('\ufeff' + linhas.map(r => r.map(cel).join(';')).join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="atendimentos-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' } });
}
