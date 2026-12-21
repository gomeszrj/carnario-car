'use client';
import Link from 'next/link';
import { useState } from 'react';
import { brl, foco, full, km, link, model, price, shot } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { Icone } from './icones';
/** Vitrine da abertura. Só troca quando a pessoa pede; nada roda sozinho. */
export function Destaques({ l }: { l: Vehicle[] }) {
  const [i, setI] = useState(0), v = l[i], f = v && shot(v); if (!v || !f) return null; const vai = (d: number) => setI((i + d + l.length) % l.length);
  return <section className="vit" aria-label="Veículo em destaque" aria-roledescription="carrossel"><div className="fig" key={v.id}><Link href={link(v)} tabIndex={-1} aria-hidden="true"><img src={f.url} srcSet={`${f.small} 420w, ${f.url} ${f.width}w`} sizes="(max-width:960px) 94vw, 600px" alt="" width={f.width} height={f.height} style={foco(f, 3 / 2)} fetchPriority="high" /></Link></div>
    <div className="inf" aria-live="polite"><div><p>{v.brand}, {v.model_year || v.year}{km(v.km) && `, ${km(v.km)}`}</p><h2><Link href={link(v)}>{model(v)}<span className="sr">, {full(v)}</span></Link></h2></div><strong>{brl(price(v))}</strong></div>
    {l.length > 1 && <div className="ctl"><button onClick={() => vai(-1)}><Icone n="esq" /><span className="sr">Destaque anterior</span></button><span>{i + 1}/{l.length}</span><button onClick={() => vai(1)}><Icone n="dir" /><span className="sr">Próximo destaque</span></button></div>}</section>;
}
