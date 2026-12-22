import { Tarifas } from '@/components/Locadora';
import { brl } from '@/lib/format';
import { Form } from '@/components/adm';
import { C, Controles } from '@/components/adm-base';
import { salvarAluguel } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { getRentals } from '@/lib/data';
import type { Rental } from '@/lib/types';
const F = ({ r }: { r?: Rental }) => <Form acao={salvarAluguel} botao={r ? 'Salvar' : 'Adicionar'}>{r && <input type="hidden" name="id" value={r.id} />}<C n="name" r="Carro" v={r?.name} required /><C n="year" r="Ano" v={r?.year} required inputMode="numeric" /><C n="info" r="Descrição" v={r?.info} /><Tarifas oferta={r} /></Form>;
export default async function P() { await requireUser(); const l = await getRentals(true); return <><div className="topa"><h1>Ofertas e tarifas</h1><a className="bt" href="/admin/locacoes">Agenda de locações</a></div><details className="bloco"><summary>+ Nova oferta de aluguel</summary><F /></details>{l.map(r => <section className="bloco" key={r.id}><h2>{r.name} ({r.year}){!r.active && ', desativado'}</h2><p>{r.info}</p><div className="acs">{r.tiers.map(t=><span key={t.deposit} className="selo">{brl(t.week)}/sem · caução {brl(t.deposit)}</span>)}</div><Controles tabela="aluguel" id={r.id} ativo={r.active} /><details style={{ marginTop: 12 }}><summary className="mi">Editar</summary><div style={{ marginTop: 14 }}><F r={r} /></div></details></section>)}</>; }
