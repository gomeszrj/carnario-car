import type { MetadataRoute } from 'next';
import { getVehicles } from '@/lib/data';
import { CATEGORIES, SITE } from '@/lib/format';
export const revalidate = 300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const v = await getVehicles(); return [
  ...['', '/estoque', '/aluguel', '/vender-meu-carro', '/sobre', '/contato', '/perguntas-frequentes', '/privacidade'].map(p => ({ url: SITE + p, priority: p === '' ? 1 : p === '/estoque' ? .9 : .6 })),
  ...CATEGORIES.filter(c => v.some(x => x.category === c[0])).map(([s]) => ({ url: `${SITE}/categoria/${s}`, priority: .7 })),
  ...v.map(x => ({ url: `${SITE}/veiculo/${x.slug}`, priority: .8, ...(x.updated_at && { lastModified: x.updated_at }) }))]; }
