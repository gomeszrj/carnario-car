'use client';
import { Atalho } from './Garagem';
import { useEffect, useState } from 'react';
import { go, wa } from '@/lib/format';
import { Logo, Zap } from './ui';
const ITENS = [['/', 'Início'], ['/estoque', 'Estoque'], ['/aluguel', 'Aluguel'], ['/vender-meu-carro', 'Vender meu carro'], ['/sobre', 'A loja'], ['/contato', 'Contato']];
export function Topo({ whats }: { whats: string }) {
  const [on, setOn] = useState(false), [aqui, setAqui] = useState('');
  useEffect(() => { setAqui(location.pathname); const k = (e: KeyboardEvent) => e.key === 'Escape' && setOn(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  useEffect(() => { if (!on) return; const previo = document.body.style.overflow; document.body.style.overflow = 'hidden'; const mq = matchMedia('(min-width: 961px)'); const fechar = () => { if (mq.matches) setOn(false); }; mq.addEventListener('change', fechar); fechar(); return () => { document.body.style.overflow = previo; mq.removeEventListener('change', fechar); }; }, [on]);
  return <header className="topo fundo"><div><a className="lg" href={go('/')} aria-label="Canário Car, página inicial"><Logo /></a>
    <nav id="menu" className={on ? 'on' : ''} aria-label="Principal">{ITENS.map(([h, t]) => <a key={h} href={go(h)} aria-current={(aqui === h || (h === '/estoque' && /^\/(veiculo|categoria)\//.test(aqui))) ? 'page' : undefined} onClick={() => setOn(false)}>{t}</a>)}</nav><Atalho/>
    <a className="bt" aria-label="WhatsApp" data-ima data-evento="whatsapp_topo" href={wa(whats, 'Olá, quero mais informações!')}><Zap />WhatsApp</a>
    <button className="mn" aria-expanded={on} aria-controls="menu" aria-label={on ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOn(!on)}><i /></button></div></header>;
}
