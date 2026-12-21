import type { Metadata } from 'next';
import { getSettings } from '@/lib/data';
export const revalidate = 300;
export const metadata: Metadata = { title: 'Política de privacidade', description: 'Como a Canário Car trata os dados enviados pelo site.', alternates: { canonical: '/privacidade' } };
export default async function P() { const { contact: c, analytics: a } = await getSettings(), mede = a.ga4 || a.gtm || a.pixel; return <><header className="cab c"><h1>Privacidade</h1></header><section className="est c"><div className="pro">
  <p>Esta página explica quais dados o site da Canário Car recebe, para que servem e como pedir a exclusão, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
  <h2>O que recebemos</h2><p>Quando você envia um formulário, recebemos seu nome, seu telefone e o que você escreveu sobre o carro, a proposta ou a mensagem. Nenhum outro dado pessoal é pedido.</p>
  <h2>Para que usamos</h2><p>Só para responder ao seu pedido. Não vendemos nem cedemos esses dados. A base legal é o seu consentimento, dado ao marcar a caixa do formulário.</p>
  <h2>Onde ficam e por quanto tempo</h2><p>Os pedidos ficam em banco de dados com acesso restrito à equipe da loja, pelo tempo necessário ao atendimento ou até você pedir a exclusão. Para impedir abuso, o endereço de internet é transformado em um código que não identifica você.</p>
  <h2>WhatsApp e outros serviços</h2><p>Os botões de WhatsApp, Instagram e Google Maps abrem serviços de outras empresas, que têm as próprias políticas.</p>
  <h2>Cookies</h2><p>{mede ? 'Cookies de medição só são usados se você aceitar no aviso exibido na primeira visita. Você pode mudar de ideia limpando os dados do site no navegador.' : 'O site não usa cookies de medição nem de publicidade.'}</p>
  <h2>Seus direitos</h2><p>Você pode pedir acesso, correção ou exclusão dos seus dados pelo e-mail <a href={'mailto:' + c.email}>{c.email}</a> ou pelo telefone {c.phone}.</p></div></section></>; }
