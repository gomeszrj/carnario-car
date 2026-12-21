import { asset, brl, catName, cut, full, go, km, price, shot, waCar } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { CenaCarro } from './CenaCarro';
import { Compartilhar, Proposta } from './Proposta';
import { BotaoZap, CardCarro, Linhas } from './ui';
export function Ficha({ v, outros, whats }: { v: Vehicle; outros: Vehicle[]; whats: string }) {
  const r = cut(v), f = shot(v), fotos = v.photos.filter(p => p.kind === 'foto');
  const dados = ([['Marca', v.brand], ['Ano', v.model_year || v.year], ['Combustível', v.fuel], ['Câmbio', v.gear], ['Rodados', km(v.km)], ['Opcionais', v.options], ['Promissória', v.entry && `entrada de ${brl(v.entry)}`], ['Destaque', v.note]] as [string, string | number | null][]).filter(x => x[1]);
  return <><section className="vei"><div className="cartaz">{r && <img src={asset(r.url)} alt={full(v)} width={r.width} height={r.height} fetchPriority="high" />}</div>
      {r ? <CenaCarro carro={{ slug: v.slug, url: asset(r.url), depth: r.depth ? asset(r.depth) : null, width: r.width, height: r.height, category: v.category }} /> : f && !r && <img className="fot" src={asset(f.url)} alt={full(v)} width={f.width} height={f.height} fetchPriority="high" />}
      {r && <p className="dica" aria-hidden="true">Arraste para mover</p>}
      <div className="tit"><h1><small>{v.brand}</small>{v.name}<small>{v.version}</small></h1><span className="mk">{v.year}</span></div></section>
    <section className="faixa" style={{ paddingTop: 'clamp(36px,5vw,72px)' }}><div className="c fic"><div>
      <nav className="mig" aria-label="Você está em"><a href={go('/estoque')}>Estoque</a> / <a href={go('/categoria/' + v.category)}>{catName(v.category)}</a> / <span>{v.name}</span></nav>
      <p className="pr">{v.status === 'vendido' ? 'Vendido' : brl(price(v))}{v.promo_price && v.status !== 'vendido' && <s>{brl(v.price)}</s>}</p>
      <dl>{dados.map(([a, b]) => <div key={a} style={{ display: 'contents' }}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      <div className="bts"><BotaoZap n={whats} texto={waCar(v)} evento="whatsapp_veiculo">Quero este carro</BotaoZap><Compartilhar titulo={full(v)} /></div>
      <div className="gal">{fotos.map((p, i) => <img key={p.url} src={asset(p.url)} alt={`${full(v)}, foto ${i + 1}`} width={p.width} height={p.height} loading="lazy" />)}</div></div>
      {v.status === 'ativo' && <Proposta v={v} whats={whats} />}</div></section>
    {outros.length > 0 && <section className="faixa graf"><div className="c"><Linhas linhas={['Veja também']} /><ul className="gr" style={{ marginTop: 40 }}>{outros.map(o => <CardCarro key={o.id} v={o} />)}</ul></div></section>}</>;
}
