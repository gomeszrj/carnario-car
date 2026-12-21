import Link from 'next/link';
import { brl, catName, foco, full, km, link, model, price, promissoria, shot, wa } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { Icone } from './icones';
export const Logo = () => <svg viewBox="60 60 2720 830" role="img" aria-label="Canário"><use href="/logo.svg#l" /></svg>;
export const Zap = () => <svg className="zp" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200c-1.500 0-3-.4-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.1-1.500-.7-2.500-1.300-3.400-3-.3-.4.3-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.9.900-.9 2.200-.2 3.500 1.200 2.200 3 3.900 5.500 4.900 1.700.7 2.400.700 3.200.500.5-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.2-.3-.2-.5-.3Z" /></svg>;
export const BotaoZap = ({ n, texto, children, className = '', refe = '' }: { n: string; texto: string; children: React.ReactNode; className?: string; refe?: string }) => <a className={'bt ' + className} data-ev="whatsapp" data-ref={refe} href={wa(n, texto)} target="_blank" rel="noopener"><Zap />{children}</a>;
export const Migalhas = ({ l }: { l: [string, string?][] }) => <nav className="mig" aria-label="Você está em"><ol>{l.map(([t, h], i) => <li key={i}>{h ? <Link href={h}>{t}</Link> : <span aria-current="page">{t}</span>}</li>)}</ol></nav>;
export const Selo = ({ v }: { v: Vehicle }) => v.status === 'reservado' ? <span className="selo res">Reservado</span> : v.status === 'vendido' ? <span className="selo ven">Vendido</span> : v.promo_cents ? <span className="selo">Oferta</span> : null;
/** Cartão único usado em todas as listas. Mostra só o que está cadastrado. */
export function Card({ v, eager, nivel: N = 'h3' }: { v: Vehicle; eager?: boolean; nivel?: 'h2' | 'h3' }) {
  const f = shot(v), p = promissoria(v), dados = ([['data', String(v.model_year || v.year)], ['km', km(v.km)], ['cambio', v.gear], ['comb', v.fuel]] as const).filter(x => x[1]);
  return <li className="card"><Link href={link(v)}><div className="fig">{f ? <img src={f.small} srcSet={`${f.small} 420w, ${f.url} ${f.width}w`} sizes="(max-width:640px) 94vw, (max-width:1100px) 46vw, 380px" alt={full(v)} width={f.width} height={f.height} style={foco(f)} loading={eager ? 'eager' : 'lazy'} decoding="async" /> : <span className="semfoto"><Icone n="foto" t={34} />Foto em breve</span>}<Selo v={v} /></div>
    <div className="cd"><p className="marca">{v.brand}</p><N>{model(v)}</N><ul className="dds">{dados.map(([i, t]) => <li key={i}><Icone n={i} t={18} />{t}</li>)}</ul>
      <div className="pe"><p className="pr">{brl(price(v))}{v.promo_cents && <s>{brl(v.price_cents)}</s>}</p>{p && <p className="cond">Promissória{p.entry_cents ? `, entrada anunciada de ${brl(p.entry_cents)}` : ''}</p>}<span className="ver">Ver detalhes</span></div></div></Link></li>;
}
export const CatLink = ({ c }: { c: string }) => <Link href={'/categoria/' + c}>{catName(c)}</Link>;
