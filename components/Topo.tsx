'use client';
import { useEffect, useState } from 'react';
import { go, wa } from '@/lib/format';
import { Logo, Zap } from './ui';
const ITENS = [['/estoque', 'Estoque'], ['/aluguel', 'Aluguel'], ['/vender-meu-carro', 'Vender meu carro'], ['/sobre', 'A loja'], ['/contato', 'Contato']];
export function Topo({ whats }: { whats: string }) {
  const [on, setOn] = useState(false), [aqui, setAqui] = useState('');
  useEffect(() => { setAqui(location.pathname); const k = (e: KeyboardEvent) => e.key === 'Escape' && setOn(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  useEffect(() => { document.body.style.overflow = on ? 'hidden' : ''; }, [on]);
  return <header className="topo"><div><a className="lg" href={go('/')} aria-label="Canário Car, página inicial"><Logo /></a>
    <nav id="menu" className={on ? 'on' : ''} aria-label="Principal">{ITENS.map(([h, t]) => <a key={h} href={go(h)} aria-current={aqui === h ? 'page' : undefined} onClick={() => setOn(false)}>{t}</a>)}</nav>
    <a className="bt" data-ima data-evento="whatsapp_topo" href={wa(whats, 'Olá, quero mais informações!')}><Zap />WhatsApp</a>
    <button className="mn" aria-expanded={on} aria-controls="menu" aria-label={on ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOn(!on)}><i /></button></div></header>;
}
