/** Valores andam sempre em centavos inteiros. */
export const brl = (c: number) => 'R$\u00a0' + (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
/** O mesmo valor com espaço comum, para mensagens de texto. */
export const reais = (c: number) => brl(c).replace('\u00a0', ' ');
/** Lê o que a pessoa digitou ("12.500", "12500,50", "R$ 12.500,5") e devolve centavos, ou null se não for um valor. */
export function centavos(s: string | null | undefined): number | null {
  let t = String(s ?? '').replace(/[R$\s\u00a0]/g, ''); if (!t || !/^\d[\d.,]*$/.test(t)) return null;
  const v = t.lastIndexOf(','), p = t.lastIndexOf('.'); let dec = '';
  if (v >= 0) { dec = t.slice(v + 1); t = t.slice(0, v); if (/[.,]/.test(dec)) return null; } else if (p >= 0 && t.indexOf('.') === p && t.length - p - 1 !== 3) { dec = t.slice(p + 1); t = t.slice(0, p); }
  if (dec.length > 2) return null; const n = +t.replace(/[.,]/g, '') * 100 + +dec.padEnd(2, '0').slice(0, 2); return Number.isSafeInteger(n) && n <= 2e9 ? n : null;
}
