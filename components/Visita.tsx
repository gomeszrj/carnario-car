'use client';
import { useRef, useState } from 'react';
import { agora, expediente, hours } from '@/lib/format';
import type { Settings } from '@/lib/types';
import { Campo, Envio, Lista } from './Envio';
import { Icone } from './icones';
export function Visita({ slug, nome, c }: { slug?: string; nome?: string; c: Settings['contact'] }) {
  const d = useRef<HTMLDialogElement>(null), [data, setData] = useState(''), h = data ? expediente(c, data) : null, br = (x: string) => x.split('-').reverse().join('/');
  return <><button type="button" className="bt v" onClick={() => d.current?.showModal()}><Icone n="data" />Agendar visita</button>
    <dialog ref={d} className="modal" aria-labelledby="t-vis" onClick={e => e.target === d.current && d.current.close()}><div><button className="fx" onClick={() => d.current?.close()}><Icone n="x" t={26} /><span className="sr">Fechar</span></button><h2 id="t-vis">Agendar visita</h2><p>{nome ? `Para ver o ${nome} no pátio.` : 'Para conhecer a loja.'} A visita só vale depois que a loja confirmar.</p>
      <Envio kind="visita" whats={c.whatsapp} botao="Pedir visita" depois="A loja vai confirmar o dia e a hora pelo telefone informado. Espere essa confirmação antes de ir." dados={f => ({ slug, data: f.get('data'), periodo: f.get('periodo') })} mensagem={f => `Olá! Sou ${f.get('name')} e quero visitar a loja${nome ? ` para ver o ${nome}` : ''}.\nDia: ${br(String(f.get('data')))}, de ${f.get('periodo')}.`} valida={(f): Record<string, string> => { const x = String(f.get('data')); return !x ? {} : x < agora().dia ? { data: 'Escolha um dia a partir de hoje.' } : !expediente(c, x) ? { data: 'A loja não abre nesse dia.' } : {}; }}>
        <Campo n="data" r="Dia" type="date" min={agora().dia} value={data} onChange={e => setData(e.target.value)} dica={h ? `Loja aberta das ${hours(h)}` : 'Segunda a sábado'} /><Lista n="periodo" r="Período" itens={[['manhã', 'Manhã'], ['tarde', 'Tarde']]} /></Envio></div></dialog></>;
}
