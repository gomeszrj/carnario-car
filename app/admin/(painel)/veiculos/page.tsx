import { Botao, Ordem } from '@/components/adm-base';
import { situacaoVeiculo } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { getVehicles } from '@/lib/data';
import { brl, model, price, shot } from '@/lib/format';
export default async function P() { await requireUser(); const v = await getVehicles(true); return <><div className="topa"><div><h1>Veículos</h1><p className="sub">A ordem desta lista é a ordem do site.</p></div><a className="bt" href="/admin/veiculos/novo">Cadastrar veículo</a></div>
  <div className="rola"><table className="tb"><thead><tr><th>Foto</th><th>Veículo</th><th>Preço</th><th>Situação</th><th>Ações</th></tr></thead><tbody>{v.map(x => <tr key={x.id}><td>{shot(x) ? <img src={shot(x)!.small} alt="" loading="lazy" width={84} height={62} /> : 'Sem foto'}</td><td><a href={'/admin/veiculos/' + x.id}><b>{model(x)}</b></a><br /><span className="sub">{x.brand}, {x.year}{x.featured && ', em destaque'}</span></td><td>{brl(price(x))}</td><td>{x.status === 'ativo' ? 'No site' : x.status === 'vendido' ? 'Vendido' : 'Oculto'}</td>
    <td><div className="acs"><Ordem tabela="veiculos" id={x.id} /><a className="mi" href={'/admin/veiculos/' + x.id}>Editar</a>{x.status !== 'ativo' ? <Botao acao={situacaoVeiculo} campos={{ id: x.id, status: 'ativo' }}>Publicar</Botao> : <><Botao acao={situacaoVeiculo} campos={{ id: x.id, status: 'vendido' }}>Vendido</Botao><Botao acao={situacaoVeiculo} campos={{ id: x.id, status: 'oculto' }}>Ocultar</Botao></>}</div></td></tr>)}</tbody></table></div></>; }
