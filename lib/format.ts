import type { Payment, Photo, Rental, Settings, StatusVeiculo, Vehicle } from './types';
import { reais } from './dinheiro';
export { brl, centavos, reais } from './dinheiro';
export const CATEGORIES = [['hatch', 'Hatch'], ['sedan', 'Sedan'], ['4x4', '4x4'], ['minivan', 'Minivan'], ['picape-e-carga', 'Picape e carga'], ['classico', 'Clássico'], ['moto', 'Moto']] as const;
export const catName = (s: string) => CATEGORIES.find(c => c[0] === s)?.[1] ?? s;
export const SITUACAO: Record<StatusVeiculo, string> = { rascunho: 'Rascunho', disponivel: 'Disponível', reservado: 'Reservado', vendido: 'Vendido', arquivado: 'Arquivado' };
export const SIT_ALUGUEL: Record<Rental['status'], string> = { disponivel: 'Disponível', reservado: 'Reservado', manutencao: 'Em manutenção', indisponivel: 'Indisponível', oculto: 'Oculto' };
export const km = (n: number | null | undefined) => n ? n.toLocaleString('pt-BR') + '\u00a0km' : null;
export const model = (v: Vehicle) => [v.name, v.version].filter(Boolean).join(' ');
export const full = (v: Vehicle) => `${v.brand} ${model(v)} ${v.year}`;
export const price = (v: Vehicle) => v.promo_cents ?? v.price_cents;
export const promissoria = (v: Vehicle): Payment | undefined => v.payments.find(p => p.kind === 'promissoria');
export const fotos = (v: Vehicle) => v.photos.filter(p => p.kind === 'foto');
export const shot = (v: Vehicle) => v.photos.find(p => p.kind === 'foto');
/** Enquadra o veículo quando a foto aparece num quadro de proporção `quadro` (largura / altura). A imagem em si nunca é alterada. */
export const foco = (p: Photo, quadro = 4 / 3) => { const f = p.width / p.height / quadro; return { objectPosition: f >= 1 ? '50% 50%' : `50% ${Math.round(Math.min(1, Math.max(0, ((p.focus ?? .56) - f / 2) / (1 - f))) * 100)}%` }; };
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const link = (v: Vehicle) => '/veiculo/' + v.slug;
export const wa = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
export const textoCarro = (v: Vehicle) => `Olá! Tenho interesse no ${full(v)}, anunciado por ${reais(price(v))}. Ainda está disponível?\n${SITE}${link(v)}`;
export const hours = (r: string) => r.replace(/0?(\d+):00/g, '$1h').replace(/0?(\d+):(\d\d)/g, '$1h$2').replace('-', ' às ');
export const maps = (c: Settings['contact']) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`Canário Car, ${c.street}, ${c.district}, ${c.city} ${c.state}`);
export const dia = (d: string | Date) => new Date(d).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
export const quando = (d: string | Date) => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
/** Feriados cadastrados no painel: uma linha por dia, "AAAA-MM-DD Nome". */
export const feriados = (t: string) => new Map((t || '').split('\n').map(l => /^(\d{4}-\d\d-\d\d)\s*(.*)$/.exec(l.trim())).filter(x => !!x).map(x => [x[1], x[2] || 'Feriado'] as const));
/** Data e hora no fuso da loja, seja qual for o aparelho. */
export function agora(d = new Date()) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return { dia: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` }; }
export function expediente(c: Settings['contact'], data: string): string { if (feriados(c.holidays).has(data)) return ''; const s = new Date(data + 'T12:00:00Z').getUTCDay(); return (s === 0 ? c.sunday : s === 6 ? c.saturday : c.week) || ''; }
/** Informações importantes que ainda faltam no cadastro. */
export const faltando = (v: Vehicle) => ([['km', 'quilometragem'], ['gear', 'câmbio'], ['fuel', 'combustível'], ['color', 'cor'], ['description', 'descrição']] as const).filter(([k]) => !v[k]).map(x => x[1] as string).concat(fotos(v).length < 4 ? ['mais fotos'] : []);
