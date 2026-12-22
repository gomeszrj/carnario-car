import type { Photo, Settings, Vehicle } from './types';
export const CATEGORIES = [['hatch', 'Hatch'], ['sedan', 'Sedan'], ['4x4', '4x4'], ['minivan', 'Minivan'], ['picape-e-carga', 'Picape e carga'], ['classico', 'Clássico'], ['moto', 'Moto']] as const;
export const catName = (s: string) => CATEGORIES.find(c => c[0] === s)?.[1] ?? s;
export const brl = (n: number) => 'R$\u00a0' + n.toLocaleString('pt-BR');
export const km = (n: number | null) => n !== null ? n.toLocaleString('pt-BR') + ' km' : null;
export const model = (v: Vehicle) => [v.name, v.version].filter(Boolean).join(' ');
export const full = (v: Vehicle) => `${v.brand} ${model(v)} ${v.year}`;
export const price = (v: Vehicle) => v.promo_price ?? v.price;
export const facts = (v: Vehicle) => [v.fuel, v.gear, km(v.km)].filter(Boolean).join(', ');
export const shot = (v: Vehicle) => v.photos.find(p => p.kind === 'foto');
/** Enquadra o veículo quando a foto aparece num quadro de proporção `quadro` (largura / altura). */
export const foco = (p: Photo, quadro = 1.2) => { const f = p.width / p.height / quadro; return { objectPosition: f >= 1 ? '50% 50%' : `50% ${Math.round(Math.min(1, Math.max(0, ((p.focus ?? .56) - f / 2) / (1 - f))) * 100)}%` }; };
export const wa = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
export const waCar = (v: Vehicle) => `Olá! Tenho interesse no ${full(v)}, anunciado por ${brl(price(v)).replace('\u00a0', ' ')}. Ainda está disponível?`;
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const hours = (r: string) => r.replace(/0?(\d+):00/g, '$1h').replace(/0?(\d+):(\d\d)/g, '$1h$2').replace('-', ' às ');
export const maps = (c: Settings['contact']) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${c.street}, ${c.district}, ${c.city} ${c.state}`);
export const HOMOLOG = process.env.NEXT_PUBLIC_HOMOLOG === '1';
/** Endereço de arquivo e de página. Na prévia de homologação os caminhos são relativos. */
export const asset = (p: string) => HOMOLOG ? '.' + p : p;
export const go = (p: string) => HOMOLOG ? '#' + (p.replace(/^\//, '').replace(/\//g, '--').replace(/#.*/, '') || 'inicio') : p;
const plano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function corresponde(v:Vehicle, q:string, cat:string, teto:number){
  const t=plano([full(v),v.fuel,v.gear].join(' '));
  return plano(q).split(/\s+/).every(x=>t.includes(x)) && price(v)<=teto && (!cat||v.category===cat);
}
