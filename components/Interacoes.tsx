'use client';
import { useEffect } from 'react';
/** Interações leves: conteúdo disponível sem JavaScript, navegação fixa e eventos. */
export function Interacoes() {
  useEffect(() => {
    const ac = new AbortController(), o = { signal: ac.signal, passive: true };
    const zap = document.querySelector('.zap');
    const rola = () => zap?.classList.toggle('on', scrollY > innerHeight * .8);
    addEventListener('scroll', rola, o); rola();
    addEventListener('click', e => { const a = (e.target as Element).closest?.<HTMLElement>('[data-evento]'); if (a) registrar(a.dataset.evento!, { origem: location.pathname }); }, o);
    return () => ac.abort();
  }, []);
  return null;
}
type W = Window & { dataLayer?: object[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
export function registrar(evento: string, dados: object = {}) { const w = window as W; w.dataLayer?.push({ event: evento, ...dados }); w.gtag?.('event', evento, dados); if (evento.startsWith('whatsapp')) w.fbq?.('track', 'Contact'); if (evento.startsWith('pedido')) w.fbq?.('track', 'Lead'); }
