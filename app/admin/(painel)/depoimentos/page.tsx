import { Form } from '@/components/adm';
import { C, Controles, T } from '@/components/adm-base';
import { salvarDepoimento } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import type { Testimonial } from '@/lib/types';
const F = ({ d }: { d?: Testimonial }) => <Form acao={salvarDepoimento} botao={d ? 'Salvar' : 'Adicionar'}>{d && <input type="hidden" name="id" value={d.id} />}<C n="author" r="Cliente" v={d?.author} required /><C n="source" r="De onde veio (Google, Instagram)" v={d?.source} className="m" /><T n="text" r="Depoimento" v={d?.text} required rows={3} />{!d && <label className="ck w"><input type="checkbox" name="real" /><span>É um depoimento real e o cliente autorizou publicar</span></label>}</Form>;
export default async function P() { await requireUser('conteudo'); const l = await db()<Testimonial[]>`select * from testimonials order by position`; return <><h1>Depoimentos</h1><p className="sub">A seção só aparece no site quando houver depoimentos ativos.</p>{l.map(d => <section key={d.id} className="bl"><div className="topa"><div><h2>{d.author}{!d.active && ' (desativado)'}</h2><p>{d.text}</p></div><Controles tabela="depoimentos" id={d.id} ativo={d.active} /></div><details><summary>Editar</summary><F d={d} /></details></section>)}<h2>Novo depoimento</h2><F /></>; }
