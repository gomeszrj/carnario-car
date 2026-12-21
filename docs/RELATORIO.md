# Relatório do projeto

Data: 21/12/2026

## 1. Auditoria do site original

- **Negócio:** concessionária de seminovos na Trindade, em São Gonçalo, desde 2007. Também aluga carros por semana e compra usados.
- **Marca:** logo com contorno de carro, amarelo #E3C31E e preto, vermelho da camiseta do mascote (#C83200).
- **Conversão:** tudo termina no WhatsApp (21) 98991-6176. Não há carrinho nem pagamento, então o site novo também não tem.
- **Pontos fortes:** fotos reais, preços abertos, promissória com entrada definida, mascote conhecido.
- **Problemas:** Aluguel, Vender e Sobre escondidos em "Mais"; erros de escrita ("Verder", "Cruize", "PT Cruz", "calção"); fichas vazias (Lancer, March, PT Cruiser, Fusca); faixa de propaganda do Wix; sem busca por tipo ou combustível.
- **Divergência:** o banner diz "há 18 anos" e a página Sobre diz 2007. O site novo usa só 2007.

## 2. O que mudou

- Pátio 3D com 25 carros reais: recorte da própria foto e relevo calculado dela. O cenário usa o muro amarelo da loja. Nenhum carro foi desenhado.
- Fusca, Lancer, F4000 e Fazer aparecem com a foto inteira, porque a foto corta o veículo ou tem outros grudados.
- Página própria para cada veículo, com proposta, troca e compartilhamento.
- Busca, filtros, categorias, aluguel por caução, venda do usado, perguntas e privacidade.
- Painel com estoque, fotos, promoções, pedidos, textos, contatos, SEO, medição e equipe.
- Tecnologias: Next.js, React, TypeScript, Three.js, GSAP ScrollTrigger, PostgreSQL. Tailwind, Motion, React Three Fiber, Drei e Lenis ficaram de fora: repetiriam o que já existe e deixariam o site mais pesado.

## 3. Desempenho medido

Lighthouse 13, produção local, celular simulado com rede e processador lentos:

```
inicio-celular     desempenho 90 acessibilidade 100 boas práticas 100 SEO 100 | LCP 1.5 s CLS 0 TBT 400 ms peso 427KB
estoque-celular    desempenho 93 acessibilidade 100 boas práticas 100 SEO 100 | LCP 1.2 s CLS 0 TBT 310 ms peso 376KB
veiculo-celular    desempenho 91 acessibilidade 100 boas práticas 100 SEO 100 | LCP 1.7 s CLS 0 TBT 360 ms peso 448KB
aluguel-celular    desempenho 93 acessibilidade 100 boas práticas 100 SEO 100 | LCP 0.7 s CLS 0 TBT 300 ms peso 251KB
inicio-desktop     desempenho 100 acessibilidade 100 boas práticas 100 SEO 100 | LCP 0.4 s CLS 0 TBT 20 ms peso 426KB
estoque-desktop    desempenho 100 acessibilidade 100 boas práticas 100 SEO 100 | LCP 0.3 s CLS 0 TBT 20 ms peso 625KB
```

**Limite desta medição:** a máquina de teste não tem placa de vídeo. Nesse caso o site escolhe a versão leve, sem 3D, e foi ela que recebeu as notas. O 3D foi testado em funcionamento e em imagem, mas a fluidez (60 quadros) e o INP precisam ser conferidos em celular e computador reais. Forçando o 3D sem placa de vídeo, a nota da página inicial caiu para 61, e por isso existe a proteção automática.

## 4. Testes

20 testes automáticos, todos aprovados (`tests/`), no Chromium: 12 páginas em celular, tablet, desktop e ultrawide; links; redirecionamentos; filtros; proposta gravada no banco; passeio 3D; login; cadastro, foto, promoção, venda e exclusão de veículo; permissões; limites contra abuso. Acessibilidade WCAG 2.1 AA verificada com axe nas 12 páginas.

Não testado: Safari e Firefox, aparelhos físicos, envio real de mensagem no WhatsApp, Google Analytics, Tag Manager e Pixel (faltam os códigos da loja).

## 5. SEO

Título, descrição, endereço canônico e imagem de compartilhamento por página; dados estruturados de concessionária, veículo, oferta, perguntas e trilha; sitemap com 44 endereços; robots; redirecionamentos dos endereços antigos; textos alternativos; um título principal por página.

## 6. Segurança

- Senhas com scrypt; sessão em cookie protegido, guardada no banco só como código.
- Todas as ações do painel conferem login e permissão no servidor.
- Entradas validadas no servidor; consultas parametrizadas; imagens reconvertidas, sem dados de localização.
- Limite de tentativas de login e de envios; campo-armadilha contra robôs; origem conferida.
- Cabeçalhos: CSP, HSTS, proteção contra moldura e tipo de arquivo. A CSP permite scripts embutidos, exigência das páginas estáticas do Next.js.
- Acesso direto às tabelas bloqueado no Supabase (RLS sem políticas).
- LGPD: consentimento nos formulários, política de privacidade, medição só após aceite, exclusão de pedidos no painel.
- `npm audit`: nenhuma vulnerabilidade conhecida.

## 7. Pendências

| Item | Depende de |
|---|---|
| Repositório no GitHub | conta conectada |
| Banco em produção | conta no Supabase |
| Homologação e produção com painel | conta na Vercel |
| Domínio e SSL | domínio escolhido pela loja |
| Demais fotos de cada carro | envio pelo painel (veio só a primeira de cada anúncio) |
| Foto inteira de Fusca, Lancer, F4000 e Fazer | nova foto, para entrarem no pátio 3D |
| Fotos do aluguel | loja (o site antigo bloqueou quatro das cinco) |
| Depoimentos, parceiros, antes e depois | não existe material no site original; nada foi inventado |
| Texto de privacidade | revisão de um advogado |
