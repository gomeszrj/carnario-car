import { Form } from '@/components/adm';
import { C, S, T } from '@/components/adm-base';
import { criarAtendimento } from '@/lib/acoes';
import { requireUser } from '@/lib/auth';
import { todosVeiculos } from '@/lib/data';
import { full } from '@/lib/format';
import { CANAL, TIPO } from '@/lib/pedidos';
export default async function P() { await requireUser('pedidos'); const v = (await todosVeiculos()).filter(x => ['disponivel', 'reservado'].includes(x.status)); return <><h1>Novo atendimento</h1><p className="sub" style={{ marginBottom: 20 }}>Para quem chegou pelo WhatsApp, por telefone ou na loja.</p><Form acao={criarAtendimento} botao="Cadastrar"><C n="name" r="Nome" required /><C n="phone" r="Telefone com DDD" type="tel" required /><S n="source" r="Por onde chegou" itens={Object.entries(CANAL).filter(([k]) => k !== 'site')} /><S n="kind" r="O que a pessoa quer" itens={Object.entries(TIPO)} /><S n="vehicle_id" r="Veículo" className="m" itens={[['', 'Nenhum em especial'], ...v.map(x => [x.id, full(x)] as const)]} /><T n="texto" r="Observação" rows={3} /></Form></>; }
