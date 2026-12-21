'use client';
import { useEffect, useState } from 'react';
import type { Settings } from '@/lib/types';
export function Aberto({ c }: { c: Settings['contact'] }) {
  const [t, setT] = useState<[boolean, string] | null>(null);
  useEffect(() => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])), h = `${p.hour}:${p.minute}`, r = p.weekday === 'Sun' ? c.sunday : p.weekday === 'Sat' ? c.saturday : c.week, [a, f] = (r || '').split('-'), ok = !!a && h >= a && h < f; setT([ok, ok ? `Aberto agora, até ${+f.slice(0, 2)}h` : 'Fechado agora']); }, [c]);
  return t && <span className={'ab' + (t[0] ? '' : ' nao')}>{t[1]}</span>;
}
