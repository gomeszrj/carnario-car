'use client';
import { useEffect } from 'react';
/** Revelação na rolagem, botões magnéticos, inclinação dos cartões, topo e eventos de conversão. */
export function Interacoes() {
  useEffect(() => {
    const doc = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, fino = matchMedia('(hover: hover) and (pointer: fine)').matches, ac = new AbortController(), o = { signal: ac.signal, passive: true };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.rev,.txt').forEach(e => { [...e.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(Math.min(i, 8)))); io.observe(e); }); doc.classList.add('js');
    const topo = document.querySelector('.topo'), zap = document.querySelector('.zap'); let y0 = scrollY;
    const rola = () => { const y = scrollY; topo?.classList.toggle('fundo', y > 60 && !document.querySelector('.palco.vivo:not([data-ato=fora])')?.contains(document.elementFromPoint(innerWidth / 2, 90))); topo?.classList.toggle('some', y > y0 + 4 && y > innerHeight && !document.querySelector('.topo nav.on')); zap?.classList.toggle('on', y > innerHeight * .8); if (Math.abs(y - y0) > 4) y0 = y; }; addEventListener('scroll', rola, o); rola();
    if (fino && !calmo) {
      addEventListener('pointermove', e => { const t = (e.target as Element).closest?.<HTMLElement>('[data-ima]'); document.querySelectorAll<HTMLElement>('[data-ima].puxa').forEach(b => { if (b !== t) { b.classList.remove('puxa'); b.animate({ transform: 'none' }, { duration: 500, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' }); } });
        if (t) { const b = t.getBoundingClientRect(); t.classList.add('puxa'); t.animate({ transform: `translate(${(e.clientX - b.left - b.width / 2) * .16}px,${(e.clientY - b.top - b.height / 2) * .26}px)` }, { duration: 260, easing: 'ease-out', fill: 'forwards' }); }
        const c = (e.target as Element).closest?.<HTMLElement>('[data-inclina]'); if (c) { const f = c.querySelector<HTMLElement>('.fig')!, b = f.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; f.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 7}deg)`; const i = f.querySelector<HTMLElement>('img'); if (i?.classList.contains('rec')) i.style.transform = `translate(${x * 16}px,${y * 9}px) scale(1.05)`; } }, o);
      addEventListener('pointerout', e => { const c = (e.target as Element).closest?.<HTMLElement>('[data-inclina]'); if (c && !c.contains(e.relatedTarget as Node)) { c.querySelector<HTMLElement>('.fig')!.style.transform = ''; const i = c.querySelector<HTMLElement>('.fig img'); if (i) i.style.transform = ''; } }, o);
    }
    addEventListener('click', e => { const a = (e.target as Element).closest?.<HTMLElement>('[data-evento]'); if (a) registrar(a.dataset.evento!, { origem: location.pathname }); }, o);
    return () => { ac.abort(); io.disconnect(); };
  }, []);
  return null;
}
type W = Window & { dataLayer?: object[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
export function registrar(evento: string, dados: object = {}) { const w = window as W; w.dataLayer?.push({ event: evento, ...dados }); w.gtag?.('event', evento, dados); if (evento.startsWith('whatsapp')) w.fbq?.('track', 'Contact'); if (evento.startsWith('pedido')) w.fbq?.('track', 'Lead'); }
