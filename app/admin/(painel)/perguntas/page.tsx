import { Form } from '@/components/adm';
import { C, Controles, S, T } from '@/components/adm-base';
import { salvarPergunta } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import type { Faq } from '@/lib/types';
const G = [['compra', 'Compra'], ['promissoria', 'Promissória'], ['troca', 'Troca'], ['aluguel', 'Aluguel'], ['atendimento', 'Atendimento']] as const;
const F = ({ q }: { q?: Faq }) => <Form acao={salvarPergunta} botao={q ? 'Salvar' : 'Adicionar'}>{q && <input type="hidden" name="id" value={q.id} />}<C n="question" r="Pergunta" v={q?.question} required className="m" /><S n="category" r="Assunto" v={q?.category} itens={G} /><T n="answer" r="Resposta" v={q?.answer} required rows={3} /></Form>;
export default async function P() { await requireUser('conteudo'); const l = await db()<Faq[]>`select * from faqs order by position`; return <><h1>Perguntas frequentes</h1>{l.map(q => <section key={q.id} className="bl"><div className="topa"><div><h2>{q.question}</h2><p className="sub">{G.find(g => g[0] === q.category)?.[1]}{!q.active && ', desativada'}</p></div><Controles tabela="perguntas" id={q.id} ativo={q.active} /></div><details><summary>Editar</summary><F q={q} /></details></section>)}<h2>Nova pergunta</h2><F /></>; }
