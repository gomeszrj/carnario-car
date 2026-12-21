import type { Metadata } from 'next';
import { Migalhas } from '@/components/ui';
import { getSettings } from '@/lib/data';
import { AVISO } from '@/lib/pedidos';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Política de privacidade', description: 'Como a Canário Car trata os dados enviados pelo site.', alternates: { canonical: '/privacidade' } };
export default async function P() { const { contact: c, analytics: a } = await getSettings(), mede = a.ga4 || a.gtm || a.pixel; return <div className="c pag estr"><Migalhas l={[['Início', '/'], ['Privacidade']]} /><h1>Política de privacidade</h1><p className="sob">Quais dados este site recebe, para que servem e como pedir a exclusão. Versão de {AVISO.split('-').reverse().join('/')}.</p><div className="pro">
  <h2>O que recebemos</h2><p>Quando você envia um formulário, recebemos seu nome, seu telefone e o que você escreveu: a proposta, o dia da visita, o carro que quer alugar, os dados e as fotos do seu usado ou a mensagem.</p>
  <h2>Para que usamos</h2><p>Só para responder ao pedido que você fez. Marcar a autorização não inscreve você em propaganda. Guardamos junto a data, a hora e a versão deste aviso que você aceitou.</p>
  <h2>Quem vê</h2><p>Só as pessoas da loja que atendem pedidos, cada uma com o próprio acesso. As fotos do seu carro não ficam públicas. Não vendemos esses dados.</p>
  <h2>Onde ficam e por quanto tempo</h2><p>Os dados ficam no banco de dados do site, hospedado pela Supabase, e o site é hospedado pela Vercel. Eles são mantidos enquanto durar o atendimento ou até você pedir a exclusão.</p>
  <h2>Contagem de visitas e proteção contra abuso</h2><p>Contamos quantas vezes cada anúncio foi aberto por dia, sem registrar quem abriu. Para limitar envios repetidos, o endereço de internet é transformado em um código que não identifica você.</p>
  <h2>Outros serviços</h2><p>Os botões de WhatsApp, Instagram e Google Maps abrem serviços de outras empresas, que têm as próprias políticas.</p>
  <h2>Cookies e dados no aparelho</h2><p>{mede ? 'Cookies de medição só são usados se você aceitar no aviso exibido na primeira visita. Para mudar de ideia, limpe os dados do site no navegador. ' : 'O site não usa cookies de medição nem de publicidade. '}O que você preenche na avaliação do usado, menos nome e telefone, fica guardado só no seu navegador até fechar a aba, para você não perder o trabalho.</p>
  <h2>Seus direitos</h2><p>Você pode pedir acesso, correção ou exclusão dos seus dados pelo e-mail <a href={'mailto:' + c.email}>{c.email}</a> ou pelo telefone {c.phone}, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p></div></div>; }
