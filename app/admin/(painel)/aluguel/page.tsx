import { Form } from '@/components/adm';
import { C, Controles } from '@/components/adm-base';
import { salvarAluguel } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { getRentals } from '@/lib/data';
import type { Rental } from '@/lib/types';
const F = ({ r }: { r?: Rental }) => <Form acao={salvarAluguel} botao={r ? 'Salvar' : 'Adicionar'}>{r && <input type="hidden" name="id" value={r.id} />}<C n="name" r="Carro" v={r?.name} required /><C n="year" r="Ano" v={r?.year} required inputMode="numeric" /><C n="info" r="Descrição" v={r?.info} /><label className="w">Tabela: caução = valor da semana, uma linha para cada<textarea className="cp" name="tabela_precos" rows={5} defaultValue={r?.tiers.map(t => `${t.deposit} = ${t.week}`).join('\n')} required /></label></Form>;
export default async function P() { await requireUser(); const l = await getRentals(true); return <><h1>Aluguel</h1>{l.map(r => <section key={r.id}><h2>{r.name} ({r.year}){!r.active && ', desativado'}</h2><Controles tabela="aluguel" id={r.id} ativo={r.active} /><details style={{ marginTop: 12 }}><summary className="mi">Editar</summary><div style={{ marginTop: 14 }}><F r={r} /></div></details></section>)}<h2>Novo carro para alugar</h2><F /></>; }
