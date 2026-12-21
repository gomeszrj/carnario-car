# Publicar

Você precisa de três contas: GitHub, Supabase (banco) e Vercel (hospedagem).

1. **GitHub.** Crie um repositório privado e envie este projeto: `git remote add origin ENDERECO` e `git push -u origin main`.
2. **Supabase.** Crie um projeto na região São Paulo. Em Connect, copie a conexão Transaction pooler.
3. **Tabelas e acesso.** No computador, preencha `.env.local` com a conexão e rode `npm run db:migrate` e `npm run admin:create`.
4. **Vercel.** Importe o repositório e cadastre as variáveis de `.env.example`: `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `APP_SECRET`. Publique. O endereço gerado serve de homologação.
5. **Conferir.** Abra o site, envie uma proposta de teste, veja se ela chega em `/admin/pedidos` e apague.
6. **Domínio.** Em Settings > Domains, adicione o domínio e siga os registros indicados. O certificado SSL é automático. Atualize `NEXT_PUBLIC_SITE_URL` e publique de novo.
7. **Google.** No Search Console, adicione o domínio e envie `/sitemap.xml`. Atualize o link no Perfil da Empresa no Google e na bio do Instagram.

## Site antigo

- Não apague o Wix antes de o novo estar no ar e conferido. A pasta `backup-site-original` guarda o conteúdo e a primeira foto de cada veículo.
- O endereço `canariocar6.wixsite.com` pertence ao Wix, e o plano gratuito não redireciona para fora. Deixe nele um aviso com o endereço novo.
- Se um domínio próprio já apontava para o Wix, os endereços antigos (`/product-page/...`, `/services-4`) já redirecionam no site novo.

## Voltar atrás

- **Site:** na Vercel, Deployments > versão anterior > Instant Rollback.
- **Conteúdo:** rode `npm run backup` toda semana e antes de mudanças grandes.
- **Domínio:** guarde os registros antigos antes de trocar. Voltar é só recolocá-los.
