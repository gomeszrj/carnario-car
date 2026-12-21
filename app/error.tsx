'use client';
export default function E({ reset }: { reset: () => void }) { return <main className="c erro"><h1>Algo falhou aqui</h1><p className="sob">Tente abrir de novo. Se continuar, fale pelo WhatsApp (21) 98991-6176.</p><button className="bt" onClick={reset}>Tentar de novo</button></main>; }
