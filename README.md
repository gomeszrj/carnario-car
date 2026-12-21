# Canário Car

Site da loja com pátio 3D feito das fotos reais dos carros, banco de dados e painel administrativo.

## Rodar no computador

Precisa de Node 20.9 ou mais novo.

```
npm install
npm run dev
```

Sem banco configurado, o site abre com o conteúdo inicial (`db/seed.json`). O painel e a gravação de pedidos precisam do banco:

```
cp .env.example .env.local     # preencha DATABASE_URL e APP_SECRET
npm run db:migrate             # cria as tabelas e carrega os 29 veículos
npm run admin:create           # cria o primeiro acesso; a senha é digitada na hora
```

Painel: `/admin`

## Onde fica cada coisa

| Pasta | Conteúdo |
|---|---|
| `app/(site)` | páginas públicas |
| `app/admin` | painel |
| `three/palco.ts` | cena 3D: muro, piso, luz, câmera e carros |
| `components/CenaPatio.tsx` | liga a cena à rolagem (GSAP ScrollTrigger) |
| `lib/acoes.ts` | tudo que o painel grava, com validação e permissão |
| `lib/data.ts` | leitura do banco |
| `db/` | esquema, carga inicial, backup |
| `tests/` | testes automáticos |

## Comandos

- `npm run build` e `npm start`: produção
- `npm test`: testes (com o site rodando; o painel pede `TESTE_EMAIL` e `TESTE_SENHA`)
- `npm run backup`: salva o conteúdo do banco em `backups/`
- `sh scripts/lighthouse.sh`: mede o desempenho
- `npm run homolog`: gera a prévia estática em `homolog/`

Mais em `docs/`: publicação, manual do painel e relatório.
