import 'server-only';
import sharp from 'sharp';
import { db } from './db';
/** Converte de verdade: o arquivo original nunca é guardado, nem os dados de localização da foto. */
export async function guardaFoto(a: File, privada = false) {
  if (a.size > 12e6) throw new Error('grande'); const b = Buffer.from(await a.arrayBuffer()), im = sharp(b, { limitInputPixels: 6e7, failOn: 'error' }).rotate(), mt = await sharp(b).metadata(); if (!['jpeg', 'png', 'webp', 'heif', 'avif'].includes(mt.format || '')) throw new Error('formato');
  const g = await im.clone().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true }), p = await im.clone().resize(480, 640, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 74 }).toBuffer(), sql = db();
  const [m1] = await sql`insert into media (mime, bytes, private) values ('image/webp', ${g.data}, ${privada}) returning id`, [m2] = privada ? [m1] : await sql`insert into media (mime, bytes) values ('image/webp', ${p}) returning id`;
  return { id: m1.id as string, url: '/media/' + m1.id, small: '/media/' + m2.id, width: g.info.width, height: g.info.height };
}
