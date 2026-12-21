import { Form } from '@/components/adm';
import { C, Controles } from '@/components/adm-base';
import { salvarDepoimento } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { getTestimonials } from '@/lib/data';
import type { Testimonial } from '@/lib/types';
const F = ({ d }: { d?: Testimonial }) => <Form acao={salvarDepoimento} botao={d ? 'Salvar' : 'Adicionar'}>{d && <input type="hidden" name="id" value={d.id} />}<C n="author" r="Cliente" v={d?.author} required /><C n="source" r="De onde veio (Google, Instagram)" v={d?.source} className="m" /><label className="w">Depoimento<textarea className="cp" name="text" defaultValue={d?.text} required /></label>{!d && <label className="ck w"><input type="checkbox" name="real" /><span>É um depoimento real e o cliente autorizou publicar</span></label>}</Form>;
export default async function P() { await requireUser(); const l = await getTestimonials(true); return <><h1>Depoimentos</h1><p className="sub">A seção só aparece no site quando houver depoimentos ativos.</p>{l.map(d => <section key={d.id}><h2>{d.author}{!d.active && ' (desativado)'}</h2><p style={{ marginBottom: 12 }}>{d.text}</p><Controles tabela="depoimentos" id={d.id} ativo={d.active} /><details style={{ marginTop: 12 }}><summary className="mi">Editar</summary><div style={{ marginTop: 14 }}><F d={d} /></div></details></section>)}<h2>Novo depoimento</h2><F /></>; }
