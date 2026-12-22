'use client';
import { useEffect, useMemo, useState } from 'react';
import { brl, CATEGORIES, corresponde, HOMOLOG, price } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { CardCarro } from './ui';
export function Estoque({ carros, categoria }: { carros: Vehicle[]; categoria?: string }) {
  const [q, setQ] = useState(''), [ord, setOrd] = useState('d'), teto0 = Math.ceil(Math.max(...carros.map(price), 1000) / 1000) * 1000, [teto, setTeto] = useState(teto0), [cat, setCat] = useState(categoria ?? ''), [f, setF] = useState({ gnv: false, auto: false, prom: false });
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    setQ(p.get('q')?.slice(0, 120) ?? '');
    const o = p.get('ord'); if (o && ['d', 'p', 'P', 'a'].includes(o)) setOrd(o);
    const c = p.get('cat'); if (!categoria && c && CATEGORIES.some(x => x[0] === c)) setCat(c);
    const t = p.get('teto'); if (t !== null && Number.isFinite(Number(t))) setTeto(Math.min(teto0, Math.max(0, Number(t))));
    setF({ gnv: p.get('gnv') === '1', auto: p.get('auto') === '1', prom: p.get('prom') === '1' });
    setPronto(true);
  }, [categoria, teto0]);
  useEffect(() => {
    if (!pronto || HOMOLOG) return;
    const u = new URL(location.href), p = u.searchParams;
    const campos: [string, string | null][] = [['q', q.trim() || null], ['ord', ord === 'd' ? null : ord], ['teto', teto === teto0 ? null : String(teto)], ['cat', !categoria && cat ? cat : null], ['gnv', f.gnv ? '1' : null], ['auto', f.auto ? '1' : null], ['prom', f.prom ? '1' : null]];
    campos.forEach(([k, v]) => v === null ? p.delete(k) : p.set(k, v));
    if (u.href !== location.href) history.replaceState(history.state, '', u);
  }, [pronto, q, ord, teto, teto0, cat, f, categoria]);
  const lista = useMemo(() => { return carros.filter(v => { return corresponde(v,q,cat,teto) && (!f.gnv || /gnv/i.test(v.fuel ?? '')) && (!f.auto || /auto/i.test(v.gear ?? '')) && (!f.prom || !!v.entry); }).sort((a, b) => ord === 'p' ? price(a) - price(b) : ord === 'P' ? price(b) - price(a) : ord === 'a' ? b.year - a.year : 0); }, [carros, q, ord, teto, cat, f]);
  const limpa = () => { setQ(''); setOrd('d'); setTeto(teto0); setCat(categoria ?? ''); setF({ gnv: false, auto: false, prom: false }); };
  return <><div className="cc-filtros"><div className="fil"><label>Buscar<input className="cp" type="search" maxLength={120} value={q} onChange={e => setQ(e.target.value)} placeholder="Marca, modelo ou ano" /></label>
    <label>Ordenar<select className="cp" value={ord} onChange={e => setOrd(e.target.value)}><option value="d">Destaques</option><option value="p">Menor preço</option><option value="P">Maior preço</option><option value="a">Mais novos</option></select></label>
    <label>Até <output>{teto >= teto0 ? 'qualquer preço' : brl(teto)}</output><input type="range" min={0} max={teto0} step={1000} value={teto} onChange={e => setTeto(+e.target.value)} /></label></div>
    <div className="chs">{!categoria && <><button className="ch" aria-pressed={!cat} onClick={() => setCat('')}>Todos</button>{CATEGORIES.filter(c => carros.some(v => v.category === c[0])).map(([k, n]) => <button className="ch" key={k} aria-pressed={cat === k} onClick={() => setCat(k)}>{n}</button>)}</>}
      {([['gnv', 'Com GNV'], ['auto', 'Automático'], ['prom', 'Na promissória']] as const).map(([k, n]) => <button className="ch" key={k} aria-pressed={f[k]} onClick={() => setF({ ...f, [k]: !f[k] })}>{n}</button>)}</div></div>
    <h2 className="sr">Veículos encontrados</h2><div className="cc-resultados"><p className="res" aria-live="polite">{lista.length === 1 ? '1 veículo' : `${lista.length} veículos`}</p>{(q || ord !== 'd' || teto !== teto0 || (!categoria && cat) || f.gnv || f.auto || f.prom) && lista.length > 0 && <button className="cc-link" onClick={limpa}>Limpar filtros</button>}</div>
    {lista.length ? <ul className="gr">{lista.map((v, i) => <CardCarro key={v.id} v={v} eager={i < 3} />)}</ul> : <p>Nenhum veículo com esses filtros. <button className="bt v" onClick={limpa}>Limpar filtros</button></p>}</>;
}
