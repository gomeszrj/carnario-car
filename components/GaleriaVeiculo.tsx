'use client';

import { useRef, useState } from 'react';
import { asset } from '@/lib/format';
import type { Photo } from '@/lib/types';

export function GaleriaVeiculo({ fotos, nome }: { fotos: Photo[]; nome: string }) {
  const [index, setIndex] = useState(0);
  const [falhas, setFalhas] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const abrir = useRef<HTMLButtonElement>(null);
  const total = fotos.length;
  const pos = total ? Math.min(index, total - 1) : 0;
  const atual = fotos[pos];
  const trocar = (delta: number) => setIndex(i => (i + delta + total) % total);
  const imagem = (foto: Photo, mini = false) => {
    const url = mini ? foto.small : foto.url;
    return <img src={asset(url)} alt={mini ? '' : `${nome} — foto ${pos + 1} de ${total}`}
      width={foto.width} height={foto.height} loading={mini ? 'lazy' : 'eager'}
      onError={() => setFalhas(antes => antes.includes(url) ? antes : [...antes, url])} />;
  };
  const controles = () => total > 1 && <div className="cc-galeria-controles">
    <button type="button" className="cc-icone" onClick={() => trocar(-1)} aria-label="Foto anterior">‹</button>
    <span aria-live="polite">{pos + 1} / {total}</span>
    <button type="button" className="cc-icone" onClick={() => trocar(1)} aria-label="Próxima foto">›</button>
  </div>;
  if (!atual) return <div className="cc-foto-vazia">Este veículo ainda não tem fotos cadastradas.</div>;
  return <section className="cc-galeria" aria-label="Fotos do veículo">
    <div className="cc-foto">
      {falhas.includes(atual.url) ? <p>Não foi possível carregar esta foto.</p> :
        <button type="button" className="cc-foto-abrir" ref={abrir} aria-label="Ampliar foto" onClick={() => dialog.current?.showModal()}>
          {imagem(atual)}
          <span className="cc-ampliar">Ampliar foto ↗</span>
        </button>}
      {total === 1 && <span className="cc-foto-contador">1 / 1</span>}
    </div>
    {controles()}
    {total > 1 && <div className="cc-miniaturas" aria-label="Selecionar foto">
      {fotos.map((foto, i) => <button key={foto.id ?? foto.url + i} type="button" aria-label={`Selecionar foto ${i + 1}`} aria-pressed={pos === i} onClick={() => setIndex(i)}>
        {falhas.includes(foto.small) ? <span>{i + 1}</span> : imagem(foto, true)}
      </button>)}
    </div>}
    <dialog ref={dialog} className="cc-foto-modal" aria-label="Foto ampliada" onClose={() => abrir.current?.focus()}
      onKeyDown={e => { if (total > 1 && e.key === 'ArrowLeft') { e.preventDefault(); trocar(-1); } else if (total > 1 && e.key === 'ArrowRight') { e.preventDefault(); trocar(1); } }}>
      <div className="cc-modal-cab"><span>{nome}</span><button className="cc-icone" type="button" onClick={() => dialog.current?.close()} aria-label="Fechar foto ampliada" autoFocus>×</button></div>
      {falhas.includes(atual.url) ? <p>Não foi possível carregar esta foto.</p> : imagem(atual)}
      {controles()}
    </dialog>
  </section>;
}
