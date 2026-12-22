import { Escolha } from './Garagem';
import { brl, catName, full, go, km, price, waCar } from '@/lib/format';
import type { Vehicle } from '@/lib/types';
import { GaleriaVeiculo } from './GaleriaVeiculo';
import { Compartilhar, Proposta } from './Proposta';
import { BotaoZap, CardCarro } from './ui';

export function Ficha({ v, outros, whats }: { v: Vehicle; outros: Vehicle[]; whats: string }) {
  const fotos = v.photos.filter(p => p.kind === 'foto');
  const ativo = v.status === 'ativo';
  const anunciado = price(v);
  const dados = [
    ['Marca', v.brand], ['Ano', v.model_year || v.year], ['Combustível', v.fuel],
    ['Câmbio', v.gear], ['Quilometragem', v.km === 0 ? '0 km' : km(v.km)],
  ];
  return <>
    <section className="cc-ficha">
      <div className="c">
        <nav className="mig" aria-label="Você está em"><a href={go('/')}>Início</a> / <a href={go('/estoque')}>Estoque</a> / <a href={go('/categoria/' + v.category)}>{catName(v.category)}</a> / <span>{v.name}</span></nav>
        <div className="cc-ficha-principal">
          <div className="cc-resumo">
            <p className="cc-etiqueta">{catName(v.category)} · {v.model_year || v.year}</p>
            <h1>{v.brand} {v.name}</h1>
            {v.version && <p className="cc-versao">{v.version}</p>}
            {ativo ? <>
              <p className="cc-rotulo">Preço anunciado</p>
              <p className="pr cc-preco">{brl(anunciado)}{v.promo_price !== null && v.promo_price < v.price && <s>{brl(v.price)}</s>}</p>
              {!!v.entry && v.entry <= anunciado && <p className="cc-condicao">Na promissória: entrada anunciada de <strong>{brl(v.entry)}</strong></p>}
              <p className="cc-nota">Preço, disponibilidade e condições sujeitos à confirmação da loja.</p>
              <div className="cc-acoes">
                <BotaoZap n={whats} texto={waCar(v)} evento="whatsapp_veiculo">Consultar disponibilidade</BotaoZap>
                <a className="bt v" href="#proposta">Montar minha proposta</a>
              </div>
            </> : <><p className="cc-preco">{v.status === 'vendido' ? 'Vendido' : 'Indisponível'}</p><a className="bt" href={go('/estoque')}>Ver veículos disponíveis</a></>}
            <Compartilhar titulo={full(v)} />
            {ativo&&<Escolha slug={v.slug} nome={full(v)}/>}
          </div>
          <GaleriaVeiculo fotos={fotos} nome={full(v)} />
        </div>
        <div className="cc-ficha-inferior">
          <section className="cc-painel" aria-labelledby="dados-carro">
            <h2 id="dados-carro">Ficha técnica</h2>
            <dl className="cc-dados">{dados.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b ?? 'Não informado'}</dd></div>)}</dl>
            {v.options && <div className="cc-detalhe"><h3>Opcionais</h3><p>{v.options}</p></div>}
            {v.note && <div className="cc-detalhe"><h3>Sobre o veículo</h3><p>{v.note}</p></div>}
          </section>
          {ativo && <section id="proposta" aria-label="Proposta de compra"><Proposta v={v} whats={whats} /></section>}
        </div>
      </div>
    </section>
    {outros.length > 0 && <section className="cc-relacionados graf"><div className="c"><div className="cc-secao-titulo"><h2>Veja também</h2><a href={go('/estoque')}>Ver todo o estoque</a></div><ul className="gr">{outros.map(o => <CardCarro key={o.id} v={o} />)}</ul></div></section>}
  </>;
}
