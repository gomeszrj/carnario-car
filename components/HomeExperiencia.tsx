'use client';
import { useEffect, useState } from 'react';
import { HOMOLOG } from '@/lib/format';
export function HomeExperiencia({ inicio, patio }: { inicio: React.ReactNode; patio: React.ReactNode }) {
  const [modo, setModo] = useState(false);
  useEffect(() => { setModo(new URLSearchParams(location.search).get('3d') === '1'); }, []);
  const mudar = (ativo: boolean) => {
    setModo(ativo);
    const u = new URL(location.href);
    if (ativo) u.searchParams.set('3d', '1'); else u.searchParams.delete('3d');
    if (!HOMOLOG) history.replaceState(history.state, '', u);
    scrollTo({ top: 0, behavior: 'auto' });
  };
  return modo ? <>{patio}<div className="cc-patio-voltar"><button className="bt v" onClick={() => mudar(false)}>Voltar ao site</button></div></> : <>{inicio}<div className="cc-patio-opcao c"><button className="cc-link" onClick={() => mudar(true)}>Explorar o pátio em 3D</button></div></>;
}
