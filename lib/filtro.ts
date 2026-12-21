import { CATEGORIES, full, price, promissoria } from './format';
import type { Vehicle } from './types';
/** Busca do estoque: tudo vive no endereço da página, então dá para compartilhar, voltar e atualizar sem perder nada. */
export const COMBUSTIVEL = [['flex', 'Flex'], ['gasolina', 'Gasolina'], ['diesel', 'Diesel'], ['gnv', 'Com GNV']] as const, CAMBIO = [['manual', 'Manual'], ['automatico', 'Automático']] as const;
export const ORDENS = [['relevancia', 'Destaques'], ['menor-preco', 'Menor preço'], ['maior-preco', 'Maior preço'], ['ano', 'Mais novos'], ['recentes', 'Cadastrados por último']] as const;
export const POR_PAGINA = 12;
export type Filtro = { q: string; marca: string[]; modelo: string[]; categoria: string[]; cambio: string[]; combustivel: string[]; condicao: string[]; preco_min: number | null; preco_max: number | null; ano_min: number | null; ano_max: number | null; km_max: number | null; reservados: boolean; ordem: string; pagina: number };
type Entrada = Record<string, string | string[] | undefined>;
export const plano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim();
export const chave = (s: string) => plano(s).replace(/[ .]+/g, '-');
const LISTAS = ['marca', 'modelo', 'categoria', 'cambio', 'combustivel', 'condicao'] as const, NUMS = ['preco_min', 'preco_max', 'ano_min', 'ano_max', 'km_max'] as const;
export const vazio = (): Filtro => ({ q: '', marca: [], modelo: [], categoria: [], cambio: [], combustivel: [], condicao: [], preco_min: null, preco_max: null, ano_min: null, ano_max: null, km_max: null, reservados: false, ordem: 'relevancia', pagina: 1 });
export const combs = (v: Vehicle) => { const t = plano(v.fuel ?? ''); return COMBUSTIVEL.map(c => c[0]).filter(c => t.includes(c)); };
export const camb = (v: Vehicle) => { const t = plano(v.gear ?? ''); return t.includes('auto') ? 'automatico' : t.includes('manual') ? 'manual' : ''; };
/** Lê o endereço. Valor que não existe é descartado, nunca causa erro. */
export function ler(e: Entrada, carros: Vehicle[]): Filtro {
  const f = vazio(), um = (k: string) => { const x = e[k]; return (Array.isArray(x) ? x.join(',') : x ?? '').slice(0, 300); };
  const vale: Record<(typeof LISTAS)[number], Set<string>> = { marca: new Set(carros.map(v => chave(v.brand))), modelo: new Set(carros.map(v => chave(v.name))), categoria: new Set(carros.map(v => v.category)), cambio: new Set(CAMBIO.map(c => c[0])), combustivel: new Set(COMBUSTIVEL.map(c => c[0])), condicao: new Set(['promissoria']) };
  f.q = um('q').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 60); for (const k of LISTAS) f[k] = [...new Set(um(k).split(',').filter(x => vale[k].has(x)))].sort();
  for (const k of NUMS) { const n = um(k).replace(/\D/g, ''); f[k] = n && +n > 0 && +n < 1e8 ? +n : null; }
  if (f.preco_min && f.preco_max && f.preco_min > f.preco_max) [f.preco_min, f.preco_max] = [f.preco_max, f.preco_min]; if (f.ano_min && f.ano_max && f.ano_min > f.ano_max) [f.ano_min, f.ano_max] = [f.ano_max, f.ano_min];
  f.reservados = um('reservados') === '1'; const o = um('ordem'); if (ORDENS.some(x => x[0] === o)) f.ordem = o; const p = +um('pagina'); f.pagina = Number.isInteger(p) && p > 1 && p < 200 ? p : 1; return f;
}
export function endereco(f: Filtro, base = '/estoque') {
  const p: [string, string][] = []; if (f.q) p.push(['q', f.q]); for (const k of LISTAS) if (f[k].length) p.push([k, f[k].join(',')]); for (const k of NUMS) if (f[k]) p.push([k, String(f[k])]);
  if (f.reservados) p.push(['reservados', '1']); if (f.ordem !== 'relevancia') p.push(['ordem', f.ordem]); if (f.pagina > 1) p.push(['pagina', String(f.pagina)]);
  return base + (p.length ? '?' + p.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/g, ',').replace(/%20/g, '+')}`).join('&') : '');
}
/** Dentro de um grupo vale qualquer opção marcada; entre grupos, todas precisam valer. */
export function combina(v: Vehicle, f: Filtro, menos = '') {
  const texto = ` ${plano([full(v), v.model_year, v.fuel, v.gear, v.color].filter(Boolean).join(' '))} `, junto = texto.replace(/[ .]/g, ''), p = price(v) / 100, no = (k: string) => k === menos;
  return (f.reservados || v.status === 'disponivel') && plano(f.q).split(' ').filter(Boolean).every(w => texto.includes(w) || junto.includes(w.replace(/\./g, '')))
    && (no('marca') || !f.marca.length || f.marca.includes(chave(v.brand))) && (no('modelo') || no('marca') || !f.modelo.length || f.modelo.includes(chave(v.name))) && (no('categoria') || !f.categoria.length || f.categoria.includes(v.category))
    && (no('cambio') || !f.cambio.length || f.cambio.includes(camb(v))) && (no('combustivel') || !f.combustivel.length || combs(v).some(c => f.combustivel.includes(c))) && (no('condicao') || !f.condicao.includes('promissoria') || !!promissoria(v))
    && (!f.preco_min || p >= f.preco_min) && (!f.preco_max || p <= f.preco_max) && (!f.ano_min || v.year >= f.ano_min) && (!f.ano_max || v.year <= f.ano_max) && (!f.km_max || (!!v.km && v.km <= f.km_max));
}
export function ordena(l: Vehicle[], ordem: string) {
  const d = (v: Vehicle) => +new Date(v.published_at ?? 0), c: Record<string, (a: Vehicle, b: Vehicle) => number> = { 'relevancia': (a, b) => +b.featured - +a.featured || a.position - b.position, 'menor-preco': (a, b) => price(a) - price(b), 'maior-preco': (a, b) => price(b) - price(a), 'ano': (a, b) => b.year - a.year || a.position - b.position, 'recentes': (a, b) => d(b) - d(a) || a.position - b.position };
  return [...l].sort((a, b) => +(a.status === 'reservado') - +(b.status === 'reservado') || c[ordem](a, b));
}
export type Opcao = { v: string; n: string; q: number };
/** Opções com a contagem do que cada uma traria, respeitando os outros filtros. */
export function facetas(carros: Vehicle[], f: Filtro) {
  const conta = (menos: string, de: (v: Vehicle) => string[], nomes: Map<string, string>): Opcao[] => { const l = carros.filter(v => combina(v, f, menos)); return [...nomes].map(([v, n]) => ({ v, n, q: l.filter(c => de(c).includes(v)).length })); };
  const pares = (k: (v: Vehicle) => [string, string], l = carros) => new Map(l.map(k).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))), base = carros.filter(v => !f.marca.length || f.marca.includes(chave(v.brand)));
  const semCambio = f.cambio.length ? carros.filter(v => !camb(v) && combina(v, f, 'cambio')).length : 0, semComb = f.combustivel.length ? carros.filter(v => !combs(v).length && combina(v, f, 'combustivel')).length : 0, semKm = f.km_max ? carros.filter(v => !v.km && combina(v, { ...f, km_max: null })).length : 0;
  return { marca: conta('marca', v => [chave(v.brand)], pares(v => [chave(v.brand), v.brand])), modelo: f.marca.length ? conta('modelo', v => [chave(v.name)], pares(v => [chave(v.name), v.name], base)) : [], categoria: conta('categoria', v => [v.category], new Map(CATEGORIES.filter(c => carros.some(v => v.category === c[0])))), cambio: conta('cambio', v => [camb(v)], new Map(CAMBIO)), combustivel: conta('combustivel', combs, new Map(COMBUSTIVEL)), condicao: conta('condicao', v => promissoria(v) ? ['promissoria'] : [], new Map([['promissoria', 'Na promissória']])), semCambio, semComb, semKm };
}
