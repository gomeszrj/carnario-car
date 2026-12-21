'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
type W = Window & { dataLayer?: object[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
const manda = (e: string, r = '') => { try { navigator.sendBeacon('/api/ev', new Blob([JSON.stringify({ e, r })], { type: 'application/json' })); } catch {} };
/** Aviso de conversão para as ferramentas de medição, só quando a pessoa aceitou. Nunca leva nome nem telefone. */
export function registrar(evento: string, dados: object = {}) { const w = window as W; w.dataLayer?.push({ event: evento, ...dados }); w.gtag?.('event', evento, dados); if (evento === 'whatsapp') w.fbq?.('track', 'Contact'); if (evento === 'pedido') w.fbq?.('track', 'Lead'); }
export function Medir() {
  const p = usePathname();
  useEffect(() => { const m = /^\/veiculo\/([a-z0-9-]+)$/.exec(p); if (!m) return; const t = setTimeout(() => manda('ver', m[1]), 1500); return () => clearTimeout(t); }, [p]);
  useEffect(() => { const c = (e: MouseEvent) => { const a = (e.target as Element).closest?.<HTMLElement>('[data-ev]'); if (a) { manda(a.dataset.ev!, a.dataset.ref || ''); registrar(a.dataset.ev!); } }; addEventListener('click', c); return () => removeEventListener('click', c); }, []);
  return null;
}
