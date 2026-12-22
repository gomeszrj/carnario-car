import './vitrine.css';
import './abertura.css';
import { Consentimento } from '@/components/Consentimento';
import { Interacoes } from '@/components/Interacoes';
import { Topo } from '@/components/Topo';
import { Logo, Zap } from '@/components/ui';
import { getSettings } from '@/lib/data';
import { go, wa } from '@/lib/format';
export const revalidate = 300;
export default async function Site({ children }: { children: React.ReactNode }) {
  const s = await getSettings(), c = s.contact;
  return <><a className="pula" href="#conteudo">Pular para o conteúdo</a>
    {s.home.banner && <p className="aviso">{s.home.bannerLink ? <a href={s.home.bannerLink}>{s.home.banner}</a> : s.home.banner}</p>}
    <Topo whats={c.whatsapp} /><main id="conteudo">{children}</main>
    <footer><div className="c"><a className="lg" href={go('/')} aria-label="Canário Car, página inicial"><Logo /></a>
      <div><ul><li><a href={go('/estoque')}>Estoque</a></li><li><a href={go('/aluguel')}>Aluguel</a></li><li><a href={go('/vender-meu-carro')}>Vender meu carro</a></li><li><a href={go('/perguntas-frequentes')}>Perguntas frequentes</a></li><li><a href={go('/privacidade')}>Privacidade</a></li></ul><p>{c.street}, {c.district}, {c.city} {c.state}. Preço e disponibilidade se confirmam na loja.</p></div>
      <p><a href={`https://www.instagram.com/${c.instagram}`}>Instagram @{c.instagram}</a></p></div></footer>
    <a className="zap" href={wa(c.whatsapp, 'Olá, quero mais informações!')} data-evento="whatsapp_flutuante" aria-label="Falar no WhatsApp"><Zap /></a>
    <Interacoes /><Consentimento ids={s.analytics} /></>;
}
