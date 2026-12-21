'use client';
import { useState } from 'react';
import { Icone } from './icones';
export function Compartilhar({ titulo }: { titulo: string }) {
  const [ok, setOk] = useState(false), url = () => location.origin + location.pathname;
  return <button type="button" className="lk comp" onClick={async () => { try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: titulo, url: url() }); else { await navigator.clipboard.writeText(url()); setOk(true); setTimeout(() => setOk(false), 2500); } } catch {} }}><Icone n="envia" t={20} /><span aria-live="polite">{ok ? 'Link copiado' : 'Compartilhar anúncio'}</span></button>;
}
