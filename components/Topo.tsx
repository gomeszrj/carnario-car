'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { wa } from '@/lib/format';
import { Icone } from './icones';
import { Logo, Zap } from './ui';
const ITENS = [['/', 'Início'], ['/estoque', 'Comprar'], ['/aluguel', 'Alugar'], ['/vender-meu-carro', 'Vender'], ['/sobre', 'A loja'], ['/contato', 'Contato']] as const;
export function Topo({ whats }: { whats: string }) {
  const aqui = usePathname(), d = useRef<HTMLDialogElement>(null), ativo = (h: string) => h === '/' ? aqui === '/' : aqui.startsWith(h) || (h === '/estoque' && /^\/(categoria|veiculo)/.test(aqui));
  useEffect(() => { d.current?.close(); }, [aqui]);
  const zap = <a className="bt" data-ev="whatsapp" href={wa(whats, 'Olá, quero mais informações!')} target="_blank" rel="noopener"><Zap />WhatsApp</a>, lista = ITENS.map(([h, t]) => <li key={h}><Link href={h} aria-current={ativo(h) ? 'page' : undefined} onClick={() => d.current?.close()}>{t}</Link></li>);
  return <header className="topo"><div className="c"><Link className="lg" href="/" aria-label="Canário Car, página inicial"><Logo /></Link><nav aria-label="Principal"><ul>{lista}</ul></nav>{zap}
    <button className="mn" aria-haspopup="dialog" onClick={() => d.current?.showModal()}><Icone n="menu" t={28} /><span className="sr">Abrir menu</span></button></div>
    <dialog ref={d} className="gaveta menu" aria-label="Menu" onClick={e => e.target === d.current && d.current.close()}><div><button className="fx" onClick={() => d.current?.close()}><Icone n="x" t={28} /><span className="sr">Fechar menu</span></button><nav aria-label="Menu"><ul>{lista}</ul></nav>{zap}</div></dialog></header>;
}
