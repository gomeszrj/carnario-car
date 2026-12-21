'use client';
import { useEffect, useState } from 'react';
import { agora, expediente, feriados } from '@/lib/format';
import type { Settings } from '@/lib/types';
export function Aberto({ c }: { c: Settings['contact'] }) {
  const [t, setT] = useState<[boolean, string] | null>(null);
  useEffect(() => { const f = () => { const { dia, hora } = agora(), fer = feriados(c.holidays).get(dia), [a, z] = expediente(c, dia).split('-'), ok = !!a && hora >= a && hora < z; setT([ok, ok ? `Aberto agora, até ${+z.slice(0, 2)}h${z.slice(3) === '00' ? '' : z.slice(3)}` : fer ? `Fechado hoje: ${fer}` : a && hora < a ? `Fechado agora, abre às ${+a.slice(0, 2)}h` : 'Fechado agora']); }; f(); const i = setInterval(f, 60000); return () => clearInterval(i); }, [c]);
  return <span className={'ab' + (t && !t[0] ? ' nao' : '')}>{t?.[1] ?? '\u00a0'}</span>;
}
