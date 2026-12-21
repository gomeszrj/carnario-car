import Link from 'next/link';
import { Abertura } from '@/components/Abertura';
import { Consentimento } from '@/components/Consentimento';
import { Icone } from '@/components/icones';
import { Medir } from '@/components/Medir';
import { Topo } from '@/components/Topo';
import { Logo, Zap } from '@/components/ui';
import { getSettings, getVehicles } from '@/lib/data';
import { CATEGORIES, hours, wa } from '@/lib/format';
export const revalidate = 300;
export default async function Site({ children }: { children: React.ReactNode }) {
  const [s, v] = await Promise.all([getSettings(), getVehicles()]), c = s.contact;
  return <><Abertura frase={s.home.loading} /><a className="pula" href="#conteudo">Pular para o conteúdo</a>{s.home.banner && <p className="aviso">{s.home.bannerLink ? <a href={s.home.bannerLink}>{s.home.banner}</a> : s.home.banner}</p>}
    <Topo whats={c.whatsapp} /><main id="conteudo" tabIndex={-1}>{children}</main>
    <footer className="pe-site"><div className="c"><div className="pq"><div><Link className="lg" href="/" aria-label="Canário Car, página inicial"><Logo /></Link><p className="lema">Realizando sonhos sobre 4 rodas</p><p>Seminovos na Trindade, em São Gonçalo, desde 2007.</p></div>
      <nav aria-label="Estoque"><h2>Comprar</h2><ul><li><Link href="/estoque">Todo o estoque</Link></li>{CATEGORIES.filter(([k]) => v.some(x => x.category === k)).map(([k, n]) => <li key={k}><Link href={'/categoria/' + k}>{n}</Link></li>)}</ul></nav>
      <nav aria-label="Serviços"><h2>Serviços</h2><ul><li><Link href="/aluguel">Aluguel por semana</Link></li><li><Link href="/vender-meu-carro">Vender meu carro</Link></li><li><Link href="/sobre">A loja</Link></li><li><Link href="/perguntas-frequentes">Perguntas frequentes</Link></li><li><Link href="/privacidade">Privacidade</Link></li></ul></nav>
      <div><h2>Contato</h2><ul><li><a href={wa(c.whatsapp, 'Olá, quero mais informações!')} data-ev="whatsapp" target="_blank" rel="noopener"><Zap />{c.phone}</a></li><li><a href={'mailto:' + c.email}><Icone n="email" />{c.email}</a></li><li><a href={`https://www.instagram.com/${c.instagram}`} target="_blank" rel="noopener"><Icone n="insta" />@{c.instagram}</a></li><li>{c.street}, {c.district}, {c.city} {c.state}</li><li>Segunda a sexta, {hours(c.week)}. Sábado, {hours(c.saturday)}.</li></ul></div></div>
      <p className="legal">Preços, condições e disponibilidade são confirmados com a loja antes da compra ou do aluguel.</p></div></footer>
    <Medir /><Consentimento ids={s.analytics} /></>;
}
