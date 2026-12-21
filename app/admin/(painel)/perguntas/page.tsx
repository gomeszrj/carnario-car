import { Form } from '@/components/adm';
import { C, Controles } from '@/components/adm-base';
import { salvarPergunta } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { getFaqs } from '@/lib/data';
import type { Faq } from '@/lib/types';
const F = ({ q }: { q?: Faq }) => <Form acao={salvarPergunta} botao={q ? 'Salvar' : 'Adicionar'}>{q && <input type="hidden" name="id" value={q.id} />}<C n="question" r="Pergunta" v={q?.question} required className="w" /><label className="w">Resposta<textarea className="cp" name="answer" defaultValue={q?.answer} required /></label></Form>;
export default async function P() { await requireUser(); const l = await getFaqs(true); return <><h1>Perguntas frequentes</h1>{l.map(q => <section key={q.id}><h2>{q.question}{!q.active && ' (desativada)'}</h2><Controles tabela="perguntas" id={q.id} ativo={q.active} /><details style={{ marginTop: 12 }}><summary className="mi">Editar</summary><div style={{ marginTop: 14 }}><F q={q} /></div></details></section>)}<h2>Nova pergunta</h2><F /></>; }
