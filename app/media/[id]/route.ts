import { db, hasDb } from '@/lib/db';
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!hasDb || !/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const [m] = await db()`select mime, bytes from media where id = ${id}`; if (!m) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(m.bytes), { headers: { 'Content-Type': m.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
}
