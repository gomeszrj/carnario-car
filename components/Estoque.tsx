'use client';
import { useMemo, useState } from 'react';
import { brl, CATEGORIES, full, price } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { CardCarro } from './ui';
const plano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function Estoque({ carros, categoria }: { carros: Vehicle[]; categoria?: string }) {
  const [q, setQ] = useState(''), [ord, setOrd] = useState('d'), teto0 = Math.ceil(Math.max(...carros.map(price), 1000) / 1000) * 1000, [teto, setTeto] = useState(teto0), [cat, setCat] = useState(categoria ?? ''), [f, setF] = useState({ gnv: false, auto: false, prom: false });
  const lista = useMemo(() => { const w = plano(q).split(/\s+/).filter(Boolean); return carros.filter(v => { const t = plano([full(v), v.fuel, v.gear].join(' ')); return w.every(x => t.includes(x)) && price(v) <= teto && (!cat || v.category === cat) && (!f.gnv || /gnv/i.test(v.fuel ?? '')) && (!f.auto || /auto/i.test(v.gear ?? '')) && (!f.prom || !!v.entry); }).sort((a, b) => ord === 'p' ? price(a) - price(b) : ord === 'P' ? price(b) - price(a) : ord === 'a' ? b.year - a.year : 0); }, [carros, q, ord, teto, cat, f]);
  const limpa = () => { setQ(''); setTeto(teto0); setCat(categoria ?? ''); setF({ gnv: false, auto: false, prom: false }); };
  return <><div className="fil"><label>Buscar<input className="cp" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Marca, modelo ou ano" /></label>
    <label>Ordenar<select className="cp" value={ord} onChange={e => setOrd(e.target.value)}><option value="d">Destaques</option><option value="p">Menor preço</option><option value="P">Maior preço</option><option value="a">Mais novos</option></select></label>
    <label>Até <output>{teto >= teto0 ? 'qualquer preço' : brl(teto)}</output><input type="range" min={5000} max={teto0} step={1000} value={teto} onChange={e => setTeto(+e.target.value)} /></label></div>
    <div className="chs">{!categoria && <><button className="ch" aria-pressed={!cat} onClick={() => setCat('')}>Todos</button>{CATEGORIES.filter(c => carros.some(v => v.category === c[0])).map(([k, n]) => <button className="ch" key={k} aria-pressed={cat === k} onClick={() => setCat(k)}>{n}</button>)}</>}
      {([['gnv', 'Com GNV'], ['auto', 'Automático'], ['prom', 'Na promissória']] as const).map(([k, n]) => <button className="ch" key={k} aria-pressed={f[k]} onClick={() => setF({ ...f, [k]: !f[k] })}>{n}</button>)}</div>
    <h2 className="sr">Veículos encontrados</h2><p className="res" aria-live="polite">{lista.length === 1 ? '1 veículo' : `${lista.length} veículos`}</p>
    {lista.length ? <ul className="gr">{lista.map((v, i) => <CardCarro key={v.id} v={v} eager={i < 3} />)}</ul> : <p>Nenhum veículo com esses filtros. <button className="bt v" onClick={limpa}>Limpar filtros</button></p>}</>;
}
