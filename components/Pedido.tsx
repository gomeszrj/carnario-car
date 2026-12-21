'use client';
import { useRef, useState } from 'react';
import { go, HOMOLOG, wa } from '@/lib/format';
import { registrar } from './Interacoes';
import { Zap } from './ui';
type Kind = 'compra' | 'aluguel' | 'venda' | 'contato';
/** Envia o pedido para o painel da loja e oferece a continuação no WhatsApp com a mensagem pronta. */
export function Pedido({ kind, whats, detalhes, mensagem, botao, children, className = 'fo', valida }: { kind: Kind; whats: string; detalhes: (f: FormData) => Record<string, string>; mensagem: (f: FormData) => string; botao: string; children?: React.ReactNode; className?: string; valida?: string[] }) {
  const [st, setSt] = useState<'' | 'envia' | 'ok' | 'falha'>(''), [er, setEr] = useState(''), [link, setLink] = useState(''), t0 = useRef(0);
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form), falta = [...form.querySelectorAll<HTMLInputElement>('[required]')].filter(i => i.type === 'checkbox' ? !i.checked : !i.value.trim());
    form.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid')); const tel = String(f.get('phone') || '').replace(/\D/g, '');
    if (falta.length) { falta.forEach(i => i.setAttribute('aria-invalid', 'true')); setEr('Preencha os campos marcados para enviar.'); falta[0].focus(); return; }
    if (tel.length < 10 || tel.length > 13) { const i = form.querySelector<HTMLInputElement>('[name=phone]')!; i.setAttribute('aria-invalid', 'true'); setEr('Confira o telefone com DDD, por exemplo (21) 99999-0000.'); i.focus(); return; }
    setEr(''); setSt('envia'); setLink(wa(whats, mensagem(f)));
    let ok = false; if (!HOMOLOG) try { const r = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, name: f.get('name'), phone: tel, consent: f.get('consent') === 'on', site: f.get('site') || '', t: Date.now() - t0.current, details: detalhes(f) }) }); ok = r.ok; if (r.status === 429) setEr('Muitos envios seguidos. Continue pelo WhatsApp.'); } catch {}
    setSt(ok ? 'ok' : 'falha'); if (ok) registrar('pedido_' + kind);
  }
  if (st === 'ok' || st === 'falha') return <div className="ok" role="status"><b>{st === 'ok' ? 'Pedido registrado.' : HOMOLOG ? 'Falta só mandar a mensagem.' : 'Não deu para registrar pelo site.'}</b><p>{st === 'ok' ? 'A loja já recebeu seus dados. Para agilizar, continue no WhatsApp com a mensagem pronta.' : 'A mensagem está pronta. Envie pelo WhatsApp para falar com a loja.'}</p><a className="bt p" href={link} data-evento="whatsapp_pedido"><Zap />Continuar no WhatsApp</a></div>;
  return <form className={className} onSubmit={enviar} noValidate onFocus={() => { t0.current ||= Date.now(); }}>{children}
    <label>Seu nome<input className="cp" name="name" required autoComplete="name" maxLength={80} /></label><label>Telefone com DDD<input className="cp" name="phone" type="tel" required autoComplete="tel" maxLength={20} /></label>
    <label className="mel" aria-hidden="true">Site<input name="site" tabIndex={-1} autoComplete="off" /></label>
    <label className="ck w"><input type="checkbox" name="consent" required /><span>Autorizo a Canário Car a usar meu nome e telefone para responder este pedido. <a href={go('/privacidade')}>Política de privacidade</a></span></label>
    {er && <p className="er w" role="alert">{er}</p>}<button className="bt p w" disabled={st === 'envia'} data-ima>{st === 'envia' ? 'Enviando…' : botao}</button></form>;
}
