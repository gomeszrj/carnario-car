import { Apagar } from '@/components/adm';
import { Botao } from '@/components/adm-base';
import { excluirPedido, situacaoPedido } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { wa } from '@/lib/format';
const N: Record<string, string> = { compra: 'Quer comprar', aluguel: 'Quer alugar', venda: 'Quer vender', contato: 'Mensagem' };
export default async function P() { await requireUser(); const l = await db()`select * from leads order by (status = 'concluído'), created_at desc limit 300`; return <><h1>Pedidos</h1><p className="sub" style={{ marginBottom: 20 }}>Tudo que chega pelos formulários do site.</p>{!l.length && <p className="av">Nenhum pedido ainda. Eles aparecem aqui assim que alguém enviar um formulário.</p>}
  {l.map(p => <article className="ped" key={p.id}><div><b>{N[p.kind]}: {p.name}</b> <time>{new Date(p.created_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' })}</time><p>{Object.entries(p.details as Record<string, string>).filter(([k]) => k !== 'slug').map(([k, v]) => `${k}: ${v}`).join('\n')}</p><p className="sub">Situação: {p.status}</p></div>
    <div className="acs" style={{ alignContent: 'start' }}><a className="mi" href={wa(p.phone.length > 11 ? p.phone : '55' + p.phone, `Olá, ${p.name}! Aqui é da Canário Car.`)}>WhatsApp {p.phone}</a>{p.status !== 'em contato' && <Botao acao={situacaoPedido} campos={{ id: p.id, status: 'em contato' }}>Em contato</Botao>}{p.status !== 'concluído' && <Botao acao={situacaoPedido} campos={{ id: p.id, status: 'concluído' }}>Concluir</Botao>}<Apagar acao={excluirPedido} campos={{ id: p.id }} /></div></article>)}</>; }
