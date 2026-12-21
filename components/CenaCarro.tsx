'use client';
import { useEffect, useRef } from 'react';
import { podeWebGL } from '@/lib/gpu';
import type { CarroPalco, Palco } from '@/three/palco';
export function CenaCarro({ carro }: { carro: CarroPalco }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, caixa = c.parentElement!, forcar = new URLSearchParams(location.search).has('3d'); let p: Palco | null = null, morto = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches && !forcar) return;
    const id = setTimeout(async () => { if (!podeWebGL(forcar)) return; const m = await import('@/three/palco'); if (morto) return; p = m.criarPalco(c, { carros: [carro], modo: 'carro', forte: matchMedia('(min-width: 900px)').matches, aoPronto: () => caixa.classList.add('vivo'), aoLento: forcar ? undefined : () => { caixa.classList.remove('vivo'); p?.destruir(); p = null; } }); if (forcar) (window as { __palco?: Palco }).__palco = p; }, 300);
    return () => { morto = true; clearTimeout(id); p?.destruir(); };
  }, [carro]);
  return <canvas ref={ref} aria-hidden="true" />;
}
