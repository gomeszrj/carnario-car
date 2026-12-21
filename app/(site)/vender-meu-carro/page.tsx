import type { Metadata } from 'next';
import { Avaliacao } from '@/components/Avaliacao';
import { Migalhas } from '@/components/ui';
import { getSettings } from '@/lib/data';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Vender meu carro em São Gonçalo', description: 'Venda ou troque seu carro na Canário Car. Mande os dados e as fotos e receba uma avaliação da loja.', alternates: { canonical: '/vender-meu-carro' } };
export default async function P() { const s = await getSettings(); return <div className="c pag"><Migalhas l={[['Início', '/'], ['Vender meu carro']]} /><div className="ladoalado"><div><h1>Vender meu carro</h1><p className="sob">Conte como ele está. A loja avalia para comprar ou para entrar na troca por outro carro do estoque.</p>
  <h2>Como funciona</h2><ol className="etapas"><li><b>Você envia os dados</b>Quanto mais detalhe e foto, melhor a avaliação.</li><li><b>A loja analisa</b>Alguém da equipe entra em contato pelo telefone informado.</li><li><b>O carro é visto de perto</b>O valor só é fechado depois da vistoria e da conferência do documento.</li></ol></div><section className="caixa" aria-label="Pedido de avaliação"><Avaliacao whats={s.contact.whatsapp} /></section></div></div>; }
