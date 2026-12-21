'use client';
import { useEffect, useState } from 'react';
type Ids = { ga4: string; gtm: string; pixel: string };
/** Medição só carrega depois do aceite, e só se algum código estiver configurado no painel. */
export function Consentimento({ ids }: { ids: Ids }) {
  const tem = !!(ids.ga4 || ids.gtm || ids.pixel), [perg, setPerg] = useState(false);
  const ligar = () => { const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void; fbq?: unknown; _fbq?: unknown }; w.dataLayer ??= []; const js = (src: string) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
    if (ids.gtm) { w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); js('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(ids.gtm)); }
    if (ids.ga4) { w.gtag = function () { w.dataLayer.push(arguments); }; w.gtag('js', new Date()); w.gtag('config', ids.ga4); js('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ids.ga4)); }
    if (ids.pixel) { const f = Object.assign(function (...a: unknown[]) { (f.callMethod ? f.callMethod(...a) : f.queue.push(a)); }, { queue: [] as unknown[], loaded: true, version: '2.0', push: null as unknown, callMethod: undefined as undefined | ((...a: unknown[]) => void) }); f.push = f; w.fbq = w._fbq = f; f('init', ids.pixel); f('track', 'PageView'); js('https://connect.facebook.net/en_US/fbevents.js'); } };
  useEffect(() => { if (!tem) return; let v: string | null = null; try { v = localStorage.getItem('canario.medicao'); } catch {} if (v === 'sim') ligar(); else if (!v) setPerg(true); }, []); // eslint-disable-line
  const resp = (s: 'sim' | 'nao') => { try { localStorage.setItem('canario.medicao', s); } catch {} setPerg(false); if (s === 'sim') ligar(); };
  if (!perg) return null;
  return <div className="ckb" role="dialog" aria-label="Cookies de medição"><p>Podemos usar cookies para medir as visitas e melhorar o site? Os detalhes estão na <a href="/privacidade">política de privacidade</a>.</p><div className="bts"><button className="bt p" onClick={() => resp('sim')}>Aceitar</button><button className="bt v" onClick={() => resp('nao')}>Recusar</button></div></div>;
}
