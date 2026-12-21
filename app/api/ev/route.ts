import { z } from 'zod';
import { ipKey } from '@/lib/auth';
import { allow, db, hasDb } from '@/lib/db';
import { agora } from '@/lib/format';
/** Contagem diária, sem nenhum dado de quem visitou: só o dia, o que aconteceu e em qual anúncio. */
const E = z.object({ e: z.enum(['ver', 'whatsapp', 'ligar', 'rota']), r: z.string().regex(/^[a-z0-9-]{0,80}$/) });
export async function POST(req: Request) {
  const p = E.safeParse(await req.json().catch(() => null)), o = req.headers.get('origin'); if (!p.success || !hasDb || (o && !o.endsWith('//' + req.headers.get('host')))) return new Response(null, { status: 204 });
  try { if (await allow('ev:' + await ipKey(), 120, 600)) await db()`insert into daily_stats (day, event, ref) values (${agora().dia}, ${p.data.e}, ${p.data.r}) on conflict (day, event, ref) do update set n = daily_stats.n + 1`; } catch {}
  return new Response(null, { status: 204 });
}
