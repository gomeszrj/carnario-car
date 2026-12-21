# Canário Car 2.0: relatório da reformulação

Base: Documento Mestre de 21/12/2026. Ambiente dos testes: produção local (`next build` + `next start`), PostgreSQL 16, Chromium, dados fictícios. Branch `v2`. Versão anterior guardada na tag `v1.0`.

## O que mudou, por fase

| Fase | Entrega | Situação |
|---|---|---|
| 00 | Inventário, tag `v1.0`, branch `v2`, migração reversível | Feito |
| 01 | Tokens, componentes, topo fixo, menu do celular, rodapé | Feito |
| 02 | Anúncio com galeria, painel de preço, ficha honesta, proposta por modalidade, visita | Feito |
| 03 | Início, busca rápida, estoque com filtros no endereço, categorias | Feito |
| 04 | Aluguel, avaliação do usado com fotos privadas, contato, FAQ por assunto, privacidade | Feito |
| 05 | Atendimento (CRM), quatro perfis, histórico de textos, relatórios, planilha | Feito |
| 06 | Desempenho, SEO, acessibilidade, segurança, backup e restauração | Feito em laboratório |
| 07 | Link de homologação | Feito. Produção espera aprovação |

## Falhas do documento e o que foi feito

- **Conteúdo invisível na rolagem (P0).** Nenhum texto ou cartão depende de animação. Testado com rolagem rápida, sem JavaScript e com movimento reduzido.
- **Páginas sobrepostas na troca (P0).** As páginas trocam sem camada dupla e a volta restaura a posição.
- **Preço e contato abaixo da primeira tela (P0).** Foto, nome, preço e botão de interesse aparecem sem rolar, no computador e no celular.
- **Entrada da promissória do Clio (P0).** Cada forma de pagamento tem regra própria: mínimo, sugestão, valor fixo ou a confirmar. Todas as sete promissórias entraram como **a confirmar**: o site mostra “entrada anunciada” e quem quer oferecer menos usa “Proposta livre”. O servidor confere tudo de novo.

## Decisões

- **Pátio 3D com rolagem longa removido.** O documento pede para evitar animação longa que prende a rolagem e aceita 3D onde houver benefício claro; retirar por completo foi decisão desta versão. No lugar há um giro 360° que só aparece com 12 ou mais fotos reais do carro.
- **Tela de abertura**, pedida pela loja: o logo se preenche com a frase “Carregando seu sonho”. Aparece só na primeira entrada pela página inicial em cada visita, por 1,4 s (limite de 2,6 s se a foto demorar), e sai antes se a pessoa tocar, rolar ou usar o teclado. Anúncios abertos por link vão direto ao carro. Com ela, o desempenho da página inicial no celular simulado ficou entre 90 e 95 em três medições.
- **Motion não foi instalado.** As transições são curtas e feitas em CSS, com menos código para o celular baixar.
- **Tecnologia mantida:** Next.js, React, TypeScript e PostgreSQL. Three.js e GSAP saíram.
- **Amarelo #E3C31E**, o do arquivo da logo, em vez do #F2CD15 sugerido.
- **Dinheiro em centavos** em todo o sistema.
- **Fotos no banco**, com limite de tamanho. As fotos de clientes só abrem para quem atende aquele pedido.

## Testes de aceite

45 testes automáticos em `tests/`, todos aprovados.

| Caso | Resultado | O que foi conferido |
|---|---|---|
| T01 Início | PASSOU | Primeira tela em 1366, 1024 e 390 px; rolagem rápida; sem JavaScript; troca de rotas; menu com teclado |
| T02 Anúncio | PASSOU | Fusca com três dados a confirmar; Clio completo; mensagem com nome, preço e endereço |
| T03 Galeria | PASSOU | Teclado, setas, miniaturas, tela cheia, Escape, foco devolvido, foto quebrada. Gesto de arrastar: NÃO EXECUTADO em aparelho real |
| T04 Estoque | PASSOU | Automáticos: 4 de 29. Combinação, acento, ordem, endereço compartilhado, voltar, recarregar, sem repetição |
| T05 Proposta | PASSOU | Zero, mínimo, máximo, centavos, troca, preço alterado, veículo vendido, quatro envios iguais ao mesmo tempo |
| T06 Aluguel | PASSOU | Cinco planos, troca de carro, carro em manutenção recusado. Calendário não existe: a loja confirma a data |
| T07 Formulários | PASSOU | Dados inválidos, sem internet, conexão cortada depois de gravar, reenvio sem duplicar, consentimento, robô, limite |
| T08 Painel | PASSOU | Rascunho, prévia, publicar, reservar, vender, arquivar, quatro perfis, ação direta sem sessão recusada |
| T09 Telas | PASSOU | 320 a 2560 px, zoom de 200%, regras automáticas WCAG 2.2 AA. Leitor de tela: NÃO EXECUTADO |
| T10 Desempenho | PASSOU em laboratório | Ver `docs/lighthouse/resumo.txt`. Dados de visitas reais: NÃO EXECUTADO |
| T11 SEO | PASSOU | Títulos únicos, canônico, dados estruturados, mapa, redirecionamentos do Wix e de endereço alterado |
| T12 Publicação | PARCIAL | Build, migração ida e volta e restauração de backup com dados idênticos. Banco de produção: NÃO EXECUTADO, ainda não está ligado |

Safari, Firefox e aparelhos físicos: NÃO EXECUTADO.

## Pendências

| Prioridade | O que falta | Quem resolve |
|---|---|---|
| P0 | Ligar o banco Supabase ao projeto na Vercel | Dono da conta |
| P0 | Regra das sete promissórias: Clio, Pajero 2006, Saveiro, Fiesta, A3, Meriva e Palio | Loja |
| P1 | Mais fotos por carro (hoje há uma) e os dados “a confirmar” | Loja |
| P1 | Regras do aluguel: documentos, prazo, quilometragem, devolução, cancelamento, manutenção e seguro | Loja |
| P1 | Revisão jurídica da política de privacidade | Advogado |
| P2 | Fotos da fachada, da equipe e dos carros de aluguel; feriados; depoimentos autorizados | Loja |
| P2 | Aviso de pedido novo por e-mail ou WhatsApp: hoje aparece só no painel | Precisa contratar um serviço de envio |
| P3 | Segundo fator no login, favoritos, comparação de anúncios, agenda de aluguel | Próxima etapa |

## Voltar atrás

Site: na Vercel, Deployments > versão anterior > Instant Rollback, ou publicar a tag `v1.0`. Banco: `npm run db:migrate -- --voltar` devolve o formato anterior e apaga o que só existe na 2.0. Faça `npm run backup` antes.
