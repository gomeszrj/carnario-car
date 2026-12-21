'use client';
import { useEffect, useRef, useState } from 'react';
import { podeWebGL } from '@/lib/gpu';
import type { CarroPalco, Palco } from '@/three/palco';

/** Liga o palco 3D à rolagem. Sem WebGL ou com movimento reduzido, a página fica na versão simples. */
export function CenaPatio({ carros, total }: { carros: CarroPalco[]; total: number }) {
  const ref = useRef<HTMLCanvasElement>(null), [n, setN] = useState(total);
  useEffect(() => {
    const canvas = ref.current!, sec = canvas.closest<HTMLElement>('.palco')!, forcar = new URLSearchParams(location.search).has('3d'); let palco: Palco | null = null, st: { kill(): void } | null = null, morto = false;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, economia = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if ((calmo || economia) && !forcar) return;
    const ligar = async () => {
      if (!podeWebGL(forcar)) return;
      const [{ criarPalco }, { gsap }, { ScrollTrigger }] = await Promise.all([import('@/three/palco'), import('gsap'), import('gsap/ScrollTrigger')]);
      if (morto) return;
      gsap.registerPlugin(ScrollTrigger); const forte = matchMedia('(min-width: 900px)').matches && (navigator.hardwareConcurrency || 4) >= 6;
      palco = criarPalco(canvas, { carros, modo: 'patio', forte, aoLento: forcar ? undefined : () => { st?.kill(); sec.classList.remove('vivo'); delete sec.dataset.ato; palco?.destruir(); palco = null; }, aoPronto: () => { sec.classList.add('vivo'); ScrollTrigger.refresh(); } });
      if (forcar) (window as { __palco?: Palco }).__palco = palco;
      const fila = [...sec.querySelectorAll<HTMLElement>('.fila li')], k = palco.percurso; let contou = false;
      const mover = (p: number) => { palco?.progresso(p); const q = (p - .10) / .70 * (k - 1), a = p < .055 || p > .82 ? -1 : Math.round(Math.min(k - 1, Math.max(0, q))); fila.forEach((l, i) => l.classList.toggle('on', i === a)); sec.dataset.ato = p < .055 ? 'abertura' : p > .86 ? 'fim' : 'percurso'; sec.style.setProperty('--p', String(p));
        if (p > .86 && !contou) { contou = true; const o = { v: 0 }; gsap.to(o, { v: total, duration: 1.1, ease: 'power3.out', onUpdate: () => setN(Math.round(o.v)) }); } };
      st = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => mover(s.progress), onRefresh: s => mover(s.progress) });
    };
    // o 3D só começa depois que a página já está pronta para uso
    let id = 0; const agenda = () => { id = window.setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(() => void ligar(), { timeout: 1500 }) : void ligar()), forcar ? 0 : 350); };
    if (document.readyState === 'complete') agenda(); else addEventListener('load', agenda, { once: true });
    return () => { morto = true; clearTimeout(id); removeEventListener('load', agenda); st?.kill(); palco?.destruir(); sec.classList.remove('vivo'); };
  }, [carros, total]);
  return <><canvas ref={ref} aria-hidden="true" /><span hidden data-n={n} /><b className="conta" aria-hidden="true">{n}</b></>;
}
