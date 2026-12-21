import Link from 'next/link';
import { brl, catName, dia, fotos, full, km, model, price, promissoria, textoCarro, wa } from '@/lib/format';
import type { Settings, Vehicle } from '@/lib/types';
import { Compartilhar } from './Compartilhar';
import { Galeria } from './Galeria';
import { Icone } from './icones';
import { Proposta } from './Proposta';
import { BotaoZap, Card, Migalhas, Selo, Zap } from './ui';
import { Visita } from './Visita';
const REGRA = { minimo: 'entrada mínima de', sugestao: 'entrada sugerida de', fixa: 'entrada de', a_confirmar: 'entrada anunciada de' };
export function Anuncio({ v, outros, s, previa }: { v: Vehicle; outros: Vehicle[]; s: Settings; previa?: boolean }) {
  const nome = full(v), livre = v.status === 'disponivel', p = promissoria(v), w = s.contact.whatsapp, garantia = v.warranty || s.sales.warranty;
  const ficha: [string, string | number | null | undefined][] = [['Marca', v.brand], ['Modelo', v.name], ['Versão', v.version], ['Ano', v.model_year || v.year], ['Quilometragem', km(v.km)], ['Câmbio', v.gear], ['Combustível', v.fuel], ['Motor', v.engine], ['Cor', v.color], ['Categoria', catName(v.category)]], sabe = ficha.filter(x => x[1]), falta = ficha.filter(x => !x[1] && x[0] !== 'Versão').map(x => x[0].toLowerCase());
  const rapidos = ([['data', v.model_year || String(v.year), 'Ano'], ['km', km(v.km), 'Quilometragem'], ['cambio', v.gear, 'Câmbio'], ['comb', v.fuel, 'Combustível']] as const);
  const opc = v.options?.split(/[,;\n]/).map(x => x.trim()).filter(Boolean) ?? [];
  return <article className="anun c">{!previa && <Migalhas l={[['Início', '/'], ['Estoque', '/estoque'], [catName(v.category), '/categoria/' + v.category], [`${v.name} ${v.year}`]]} />}
    <div className="a-topo"><div className="a-gal"><Galeria fotos={fotos(v)} giro={v.photos.filter(x => x.kind === 'giro')} nome={nome} /></div>
      <div className="a-pre"><div className="painel"><Selo v={v} /><p className="marca">{v.brand}</p><h1>{model(v)} <span>{v.year}</span></h1>
        <p className="valor">{v.status === 'vendido' ? 'Vendido' : brl(price(v))}{v.promo_cents && v.status !== 'vendido' && <s>{brl(v.price_cents)}</s>}</p>{p && livre && <p className="cond">Na promissória, {p.entry_cents ? `${REGRA[p.entry_rule]} ${brl(p.entry_cents)}` : 'com entrada a combinar'}</p>}
        <ul className="rap">{rapidos.map(([i, t, r]) => <li key={r} className={t ? '' : 'ac'}><Icone n={i} /><span><small>{r}</small>{t || 'A confirmar'}</span></li>)}</ul>
        {livre ? <div className="acoes"><BotaoZap n={w} texto={textoCarro(v)} refe={v.slug}>Tenho interesse</BotaoZap><a className="bt v" href="#proposta">Montar proposta</a><Visita slug={v.slug} nome={`${v.name} ${v.year}`} c={s.contact} /></div>
          : <div className="acoes"><p className="av">{v.status === 'reservado' ? 'Este carro está reservado. Se a reserva cair, ele volta para o estoque.' : v.status === 'vendido' ? 'Este carro já foi vendido.' : 'Este anúncio ainda não foi publicado.'}</p><Link className="bt" href={'/categoria/' + v.category}>Ver parecidos</Link>{v.status === 'reservado' && <BotaoZap className="v" n={w} texto={`Olá! Vi que o ${nome} está reservado. Podem me avisar se ele voltar para a venda?`} refe={v.slug}>Quero saber se voltar</BotaoZap>}</div>}
        <Compartilhar titulo={nome} /></div></div></div>
    <div className="a-corpo"><div><section><h2>Ficha técnica</h2><dl className="ficha">{sabe.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>{falta.length > 0 && v.status !== 'vendido' && <p className="falta"><Icone n="alerta" /><span>A confirmar com a loja: {falta.join(', ')}. <a href={wa(w, `Olá! Sobre o ${nome}: podem me informar ${falta.join(', ')}?`)} data-ev="whatsapp" data-ref={v.slug} target="_blank" rel="noopener">Perguntar no WhatsApp</a></span></p>}</section>
      {(v.description || v.note || opc.length > 0) && <section><h2>Sobre este carro</h2>{v.note && <p className="dest">{v.note}</p>}{v.description?.split('\n').filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}{opc.length > 0 && <><h3>Opcionais</h3><ul className="opcs">{opc.map(o => <li key={o}><Icone n="ok" t={18} />{o}</li>)}</ul></>}</section>}
      <section><h2>Condições</h2><ul className="conds"><li><Icone n="escudo" /><div><h3>Garantia</h3><p>{garantia || 'A confirmar com a loja.'}</p></div></li>{v.condition && <li><Icone n="carro" /><div><h3>Conservação</h3><p>{v.condition}</p></div></li>}<li><Icone n="papel" /><div><h3>Documentação</h3><p>{v.documents || 'Peça a situação do documento antes de fechar.'}</p></div></li><li><Icone n="troca" /><div><h3>Usado na troca</h3><p>A loja aceita o seu usado na negociação, depois de avaliar.</p></div></li></ul>{v.reviewed_at && <p className="nota">Dados conferidos pela loja em {dia(v.reviewed_at)}.</p>}</section></div>
      {livre && <section id="proposta" className="caixa"><h2>Montar proposta</h2>{previa ? <p>O formulário aparece aqui no site.</p> : <Proposta key={v.id} v={v} whats={w} livre={s.sales.freeOffer} />}</section>}</div>
    {outros.length > 0 && <section className="rel"><h2>Veja também</h2><p>Do mesmo tipo ou com preço parecido.</p><ul className="grade">{outros.map(o => <Card key={o.id} v={o} />)}</ul></section>}
    {livre && !previa && <div className="fixa"><span><small>{v.name} {v.year}</small><b>{brl(price(v))}</b></span><a className="bt" href={wa(w, textoCarro(v))} data-ev="whatsapp" data-ref={v.slug} target="_blank" rel="noopener"><Zap />Tenho interesse</a></div>}</article>;
}
/** Parecidos: primeiro o mesmo tipo, depois a proximidade de preço. */
export const parecidos = (v: Vehicle, l: Vehicle[], n = 4) => { const nota = (o: Vehicle) => (o.category === v.category ? 0 : .5) + Math.abs(price(o) - price(v)) / Math.max(price(v), 1); return l.filter(o => o.id !== v.id && o.status === 'disponivel').sort((a, b) => nota(a) - nota(b)).slice(0, n); };
