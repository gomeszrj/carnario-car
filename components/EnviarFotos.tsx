'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Estado } from '@/lib/acoes';
/** Reduz a foto no aparelho, porque a hospedagem recusa envios acima de 4,5 MB. */
export async function reduz(a: File): Promise<File> {
  const bmp = await createImageBitmap(a, { imageOrientation: 'from-image' }), k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
  const b = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', .9)); if (!b) throw new Error('foto'); return new File([b], a.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}
export function EnviarFotos({ acao, id }: { acao: (s: Estado, f: FormData) => Promise<Estado>; id: string }) {
  const [st, setSt] = useState<Estado>(null), [vez, setVez] = useState(''), rota = useRouter();
  async function envia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, d = new FormData(form), kind = String(d.get('kind')), fotos = d.getAll('fotos').filter((x): x is File => x instanceof File && x.size > 0).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { numeric: true })); let n = 0; setSt(null); if (!fotos.length) return setSt({ erro: 'Escolha pelo menos uma foto.' });
    if (fotos.length > (kind === 'giro' ? 48 : 20)) return setSt({ erro: kind === 'giro' ? 'O giro aceita até 48 fotos.' : 'Envie até 20 fotos por vez.' }); if (kind === 'giro' && fotos.length < 12) return setSt({ erro: 'O giro precisa de pelo menos 12 fotos, tiradas em volta do carro.' });
    for (const a of fotos) {
      setVez(`Enviando ${n + 1} de ${fotos.length}…`); let r: Estado;
      try { let p: File; try { p = await reduz(a); } catch { p = a; } if (p.size > 4e6) r = { erro: `${a.name}: não consegui reduzir esta foto. Use JPG, PNG ou WebP.` }; else { const f = new FormData(); f.set('id', id); f.set('kind', kind); f.set('foto', p, p.name); r = await acao(null, f); } } catch { r = { erro: `${a.name}: o envio falhou. Confira a internet e tente de novo.` }; }
      if (r?.erro) { setVez(''); rota.refresh(); return setSt({ erro: r.erro + (n ? ` As ${n} anteriores foram enviadas.` : '') }); } n++;
    }
    setVez(''); form.reset(); rota.refresh(); setSt({ ok: n === 1 ? 'Foto enviada.' : `${n} fotos enviadas.` });
  }
  return <form onSubmit={envia} className="fm">{st?.erro && <p className="av mau w" role="alert">{st.erro}</p>}{st?.ok && <p className="av bom w" role="status">{st.ok}</p>}
    <label className="m">Fotos (JPG, PNG ou WebP)<input className="cp" type="file" name="fotos" accept="image/jpeg,image/png,image/webp" multiple /></label><label>Tipo<select className="cp" name="kind"><option value="foto">Fotos do anúncio</option><option value="giro">Giro 360° (12 a 48 fotos em volta do carro)</option></select></label><p className="w"><button className="bt" disabled={!!vez}>{vez || 'Enviar'}</button></p></form>;
}
