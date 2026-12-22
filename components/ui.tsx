import { Escolha } from './Garagem';
import { asset, brl, facts, go, model, price, shot, full, wa, waCar } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
export const Logo = () => <svg viewBox="60 60 2720 830" role="img" aria-label="Canário"><use href={asset('/logo.svg') + '#l'} /></svg>;
export const Zap = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200c-1.500 0-3-.4-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.1-1.500-.7-2.500-1.300-3.400-3-.3-.4.3-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.9.900-.9 2.200-.2 3.500 1.200 2.200 3 3.900 5.500 4.900 1.700.7 2.400.700 3.200.500.5-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.2-.3-.2-.5-.3Z" /></svg>;
/** Título revelado linha a linha. */
export function Linhas({ linhas, as: T = 'h2', className = '' }: { linhas: string[]; as?: 'h1' | 'h2'; className?: string }) {
  return <T className={'txt ' + className}>{linhas.map((l, i) => <span className="lin" key={i} style={{ '--i': i } as React.CSSProperties}><span>{l}{i < linhas.length - 1 ? ' ' : ''}</span></span>)}</T>;
}
export function quebra(t: string, max = 14) { const o: string[] = []; for (const w of t.split(' ')) { if (o.length && (o[o.length - 1] + ' ' + w).length <= max) o[o.length - 1] += ' ' + w; else o.push(w); } return o; }
export function CardCarro({ v, eager }: { v: Vehicle; eager?: boolean }) {
  const f = shot(v);
  return <li className="car cc-card"><a href={go('/veiculo/' + v.slug)}>
    <div className="fig">{f ? <img src={asset(f.small)} alt={full(v)} width={f.width} height={f.height} loading={eager ? 'eager' : 'lazy'} decoding="async" /> : <span className="cc-sem-foto">Foto não cadastrada</span>}<span className="mk">{v.year}</span>{v.status === 'vendido' && <span className="ven">Vendido</span>}</div>
    <div className="cc-card-corpo"><p className="cc-etiqueta">{v.brand} · {v.year}</p><h3>{v.name}{v.version && <small>{v.version}</small>}</h3><p className="pr">{v.status === 'vendido' ? 'Vendido' : brl(price(v))}{v.status === 'ativo' && v.promo_price !== null && v.promo_price < v.price && <s>{brl(v.price)}</s>}</p><p className="fa">{facts(v) || 'Consulte a ficha técnica'}{v.status === 'ativo' && !!v.entry && <span className="cc-card-entrada">Entrada anunciada: {brl(v.entry)}</span>}</p><span className="cc-card-link">Ver detalhes <span aria-hidden="true">→</span></span></div>
    </a>{v.status==="ativo"&&<Escolha slug={v.slug} nome={full(v)}/>}</li>;
}
export const BotaoZap = ({ n, texto, children, className = '', evento = 'whatsapp' }: { n: string; texto: string; children: React.ReactNode; className?: string; evento?: string }) => <a className={'bt ' + className} data-ima data-evento={evento} href={wa(n, texto)}><Zap />{children}</a>;
export const zapCarro = (n: string, v: Vehicle) => wa(n, waCar(v));
export const nomeCarro = model;
