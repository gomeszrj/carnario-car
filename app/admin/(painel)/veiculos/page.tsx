import Link from 'next/link';
import { Muda } from '@/components/adm';
import { Ordem } from '@/components/adm-base';
import { situacaoVeiculo } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { todosVeiculos } from '@/lib/data';
import { plano } from '@/lib/filtro';
import { brl, faltando, full, model, price, shot, SITUACAO } from '@/lib/format';
import { pode } from '@/lib/papeis';
export default async function P({ searchParams }: { searchParams: Promise<{ q?: string; situacao?: string; incompletos?: string }> }) {
  const u = await requireUser('estoque', 'situacao'), sp = await searchParams, ed = pode(u.role, 'estoque'), todos = await todosVeiculos(), sit = sp.situacao && sp.situacao in SITUACAO ? sp.situacao : '', q = plano(sp.q ?? ''), v = todos.filter(x => (sit ? x.status === sit : x.status !== 'arquivado') && plano(full(x)).includes(q) && (!sp.incompletos || (['disponivel', 'reservado'].includes(x.status) && faltando(x).length))), ordem = ed && !sit && !q && !sp.incompletos;
  const itens = Object.entries(SITUACAO).filter(([k]) => ed || ['disponivel', 'reservado', 'vendido'].includes(k)) as [string, string][];
  return <><div className="topa"><div><h1>Veículos</h1><p className="sub">A ordem desta lista é a ordem do site, depois dos destaques.</p></div>{ed && <Link className="bt" href="/admin/veiculos/novo">Cadastrar veículo</Link>}</div>
    <form className="busca"><input className="cp" type="search" name="q" defaultValue={sp.q} placeholder="Buscar veículo" aria-label="Buscar veículo" /><select className="cp" name="situacao" defaultValue={sit} aria-label="Situação"><option value="">Todos, menos arquivados</option>{Object.entries(SITUACAO).map(([k, n]) => <option key={k} value={k}>{n} ({todos.filter(x => x.status === k).length})</option>)}</select><button className="mi">Filtrar</button></form>
    {!v.length && <p className="av">Nenhum veículo aqui.</p>}<ul className="vls">{v.map(x => { const f = faltando(x); return <li key={x.id}>{shot(x) ? <img src={shot(x)!.small} alt="" loading="lazy" width={96} height={72} /> : <span className="sf">Sem foto</span>}<div><Link href={ed ? '/admin/veiculos/' + x.id : '/admin/veiculos/' + x.id + '/previa'}><b>{x.brand} {model(x)}</b></Link><p className="sub">{x.year}, {brl(price(x))}{x.featured && ', em destaque'}</p>{f.length > 0 && x.status !== 'vendido' && <p className="sub at">Falta {f.join(', ')}</p>}</div><Muda acao={situacaoVeiculo} campos={{ id: x.id }} nome="status" valor={x.status} itens={itens.some(i => i[0] === x.status) ? itens : [[x.status, SITUACAO[x.status]], ...itens]} rotulo={`Situação do ${full(x)}`} /><div className="acs">{ordem && <Ordem tabela="veiculos" id={x.id} />}{ed && <Link className="mi" href={'/admin/veiculos/' + x.id}>Editar</Link>}</div></li>; })}</ul></>;
}
