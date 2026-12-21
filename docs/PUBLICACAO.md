# Publicar

Você precisa de três contas: GitHub, Supabase (banco) e Vercel (hospedagem).

1. **GitHub.** Crie um repositório privado e envie este projeto: `git remote add origin ENDERECO` e `git push -u origin main`.
2. **Vercel.** Importe o repositório. Não precisa preencher nada: `vercel.json` já define São Paulo e o comando de build. Sem banco, o site público abre com o conteúdo inicial e o painel fica desativado.
3. **Banco.** Na Vercel, em Storage, conecte o banco Supabase ao projeto. A variável `POSTGRES_URL` é criada sozinha. Também funciona cadastrar `DATABASE_URL` à mão. Publique de novo: o build cria as tabelas e carrega o estoque inicial, sem apagar o que já existir.
4. **Primeiro acesso.** O dono recebe um link de convite (`/admin/convite/...`), que vale uma vez, e cria a própria senha. Alternativa no computador: `npm run admin:create`.
5. **Conferir.** Abra o site, envie uma proposta de teste, veja se ela chega em `/admin/pedidos` e apague.
6. **Domínio.** Em Settings > Domains, adicione o domínio e siga os registros indicados. O certificado SSL é automático. Atualize `NEXT_PUBLIC_SITE_URL` e publique de novo.
7. **Google.** No Search Console, adicione o domínio e envie `/sitemap.xml`. Atualize o link no Perfil da Empresa no Google e na bio do Instagram.

## Site antigo

- Não apague o Wix antes de o novo estar no ar e conferido. A pasta `backup-site-original` guarda o conteúdo e a primeira foto de cada veículo.
- O endereço `canariocar6.wixsite.com` pertence ao Wix, e o plano gratuito não redireciona para fora. Deixe nele um aviso com o endereço novo.
- Se um domínio próprio já apontava para o Wix, os endereços antigos (`/product-page/...`, `/services-4`) já redirecionam no site novo.

## Voltar atrás

- **Site:** na Vercel, Deployments > versão anterior > Instant Rollback.
- **Conteúdo:** rode `npm run backup` toda semana e antes de mudanças grandes. Para devolver: `npm run restore -- backups/ARQUIVO.json --substituir`. O arquivo tem dados de clientes: guarde em lugar seguro.
- **Banco:** `npm run db:migrate -- --voltar` desfaz a última migração.
- **Domínio:** guarde os registros antigos antes de trocar. Voltar é só recolocá-los.

## Homologação

Cada branch enviada ao GitHub ganha um link próprio na Vercel, sem tocar no site no ar. Sem banco ligado ao ambiente de Preview, o link mostra o conteúdo inicial e os formulários oferecem o WhatsApp. Não use o banco de produção no Preview.
