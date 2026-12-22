import { Vitrine } from '@/components/Vitrine';
import type { Metadata } from 'next';
import { CenaPatio } from '@/components/CenaPatio';
import { HomeExperiencia } from '@/components/HomeExperiencia';
import { Loja } from '@/components/Loja';
import { BotaoZap, CardCarro, Linhas, quebra } from '@/components/ui';
import { getRentals, getSettings, getTestimonials, getVehicles } from '@/lib/data';
import { asset, brl, CATEGORIES, facts, foco, go, model, price, shot, wa } from '@/lib/format';
import { JsonLd, loja } from '@/lib/jsonld';
export const revalidate = 300;
export const metadata: Metadata = { alternates: { canonical: '/' } };
export default async function Inicio() {
  const [todos, s, rentals, deps] = await Promise.all([getVehicles(), getSettings(), getRentals(), getTestimonials()]), carros = todos.filter(v => v.status === 'ativo'), w = s.contact.whatsapp;
  const rec = [...carros.filter(v => shot(v))].sort((a, b) => +b.featured - +a.featured || a.position - b.position), capa = rec[0], fila = rec.slice(0, 9);
  const menor = rentals.length ? Math.min(...rentals.flatMap(r => r.tiers.map(t => t.week))) : 0;
  const cats = CATEGORIES.map(([k, n]) => ({ k, n, q: carros.filter(v => v.category === k) })).filter(c => c.q.length);
  return <><JsonLd d={loja(s)} />
    <HomeExperiencia inicio={<>
      <Vitrine home={s.home} carros={carros} cidade={s.contact.city} estado={s.contact.state} />
      {fila.length > 0 && <section className="cc-destaques"><div className="c"><div className="cc-secao-titulo"><h2>{s.home.tituloEstoque||'Em destaque'}</h2><a href={go('/estoque')}>Ver todo o estoque</a></div><ul className="gr">{fila.slice(0, 6).map((v, i) => <CardCarro key={v.id} v={v} eager={i < 2} />)}</ul></div></section>}
    </>} patio={<section className="palco" data-ato="abertura" aria-label="Pátio da Canário Car"><div className="tela">
      <div className="cartaz">{capa && <img src={asset(shot(capa)!.url)} alt="" width={shot(capa)!.width} height={shot(capa)!.height} fetchPriority="high" />}</div>
      <CenaPatio total={carros.length} carros={rec.map(v => { const c = shot(v)!; return { slug: v.slug, url: asset(c.url), small: asset(c.small), width: c.width, height: c.height }; })} />
      <div className="abre"><Linhas as="h1" linhas={quebra(s.home.title, 12)} /><p>{s.home.subtitle}</p><div className="bts"><a className="bt" data-ima href={go('/estoque')}>Ver o estoque</a><BotaoZap n={w} texto="Olá, quero mais informações!" className="v" evento="whatsapp_capa">Falar agora</BotaoZap></div></div>
      <p className="role" aria-hidden="true"><i />Role para andar pelo pátio</p>
      <div className="fim"><Linhas linhas={[`${carros.length} veículos`, 'no pátio agora']} /><a className="bt p" data-ima href={go('/estoque')}>Ver todos com preço</a></div>
      <div className="barra" aria-hidden="true"><i /></div>
    </div>
      <ol className="fila">{fila.map(v => <li key={v.id}><a href={go('/veiculo/' + v.slug)}><img src={asset(shot(v)!.small)} alt="" width={shot(v)!.width} height={shot(v)!.height} style={foco(shot(v)!)} loading="lazy" /><span className="mk">{v.year}</span><b>{v.name}</b><strong>{brl(price(v))}</strong><small>{facts(v) || model(v)}</small><em>Ver este carro</em></a></li>)}</ol>
    </section>} />
    <section className="faixa gar" aria-label="Por que comprar aqui"><div className="c"><ul className="rev">
      <li><h2>Garantia de motor e caixa</h2><p>Está nos anúncios da loja. As condições de cada carro são confirmadas no atendimento.</p></li>
      <li><h2>Na promissória</h2><p>{carros.filter(v => v.entry).length} carros do estoque têm entrada definida para fechar direto com a loja.</p></li>
      <li><h2>Seu usado na troca</h2><p>Diga marca, modelo, ano e quilometragem e receba uma avaliação.</p></li>
      <li><h2>Simulação gratuita</h2><p>Escolha o carro, ajuste a entrada e mande a proposta pronta.</p></li></ul></div></section>
    <section className="faixa cats"><div className="c"><Linhas linhas={['O que você', 'procura?']} /><ul className="rev">{cats.map(({ k, n, q }) => { const f = q.map(shot).find(Boolean); return <li key={k}><a href={go('/categoria/' + k)}><b>{n}</b>{f && <img src={asset(f.small)} alt="" width={f.width} height={f.height} style={foco(f)} loading="lazy" />}<span aria-label={q.length === 1 ? '1 veículo' : `${q.length} veículos`}>{q.length}</span></a></li>; })}</ul></div></section>
    {menor > 0 && <section className="faixa graf"><div className="c dois"><div><Linhas linhas={['Alugue', 'por semana']} /><p className="tx">Hatch e sedan completos, com opções de GNV. Quanto maior a caução, menor o valor da semana.</p><a className="bt" data-ima href={go('/aluguel')}>Escolher carro e caução</a></div><div className="rev"><p className="sem"><small>R$</small>{menor}</p><p className="por">por semana, no menor valor da tabela</p></div></div></section>}
    <section className="faixa verm"><div className="c dois"><Linhas linhas={['Quer vender', 'o seu carro?']} /><div className="rev"><p className="tx" style={{ marginTop: 6 }}>Conte o que você tem. A avaliação começa pelo WhatsApp e as condições são combinadas com a loja.</p><a className="bt p" data-ima href={go('/vender-meu-carro')}>Avaliar meu carro</a></div></div></section>
    {deps.length > 0 && <section className="faixa dep"><div className="c"><Linhas linhas={['Quem já comprou']} /><div className="rev">{deps.map(d => <blockquote key={d.id}>{d.text}<cite>{d.author}{d.source && `, ${d.source}`}</cite></blockquote>)}</div></div></section>}
    <section className="faixa amar loja"><div className="c dois"><div><Linhas linhas={quebra(s.about.title, 13)} /><p className="tx">{s.about.text.split('\n\n')[0]}</p><a className="bt p" data-ima href={go('/sobre')}>Conhecer a loja</a></div><img src={asset('/mascote.webp')} alt="Mascote da Canário Car, de boné e camiseta da loja, ao lado de um carro e de uma moto" width={546} height={703} loading="lazy" /></div></section>
    <section className="faixa"><div className="c"><Linhas linhas={['Vem ver', 'de perto']} /><Loja c={s.contact} /></div></section></>;
}
