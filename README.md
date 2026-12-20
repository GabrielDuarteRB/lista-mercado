# Lista Mercado

Lista Mercado: listas de compras de mercado em grupos, produto web responsivo (uso principal no celular, dentro do mercado). Monorepo com API NestJS (`apps/api`) e frontend Vue 3 + PrimeVue (`apps/web`).

Stack: NestJS (TypeScript), Sequelize, PostgreSQL, Docker, Jest e GitHub Actions. Fuso de negócio: `America/Sao_Paulo` (decisão D-13).

## Estrutura

```
apps/
  api/                  # API NestJS (TypeScript) + Sequelize + PostgreSQL
  api/database/         # migrations e seeders (sequelize-cli)
  web/                  # frontend Vue 3 + PrimeVue v4 (equipe de frontend)
.github/workflows/ci.yml # CI (GitHub Actions)
docker-compose.yml      # ambiente local
.env.example            # placeholders de configuração
```

## Subir o ambiente local

Pré-requisitos: Docker (com o plugin compose). Para desenvolver sem Docker, Node.js 22+.

```bash
cp .env.example .env
docker compose up --build
```

- Web (frontend) em `http://localhost:5173`; o nginx do container também encaminha `/api` para a API.
- API em `http://localhost:3000`; health check em `http://localhost:3000/health` (responde 200 quando o banco está acessível).
- PostgreSQL em `localhost:5432` (usuário, senha e banco do `.env`).
- As migrations rodam automaticamente quando a API inicia (`npx sequelize-cli db:migrate` no comando do container); o serviço web sobe depois que a API fica saudável.
- Parar: `docker compose down`. Apagar também os dados do banco (volume `dados-postgres`): `docker compose down -v`.

## Desenvolvimento da API sem Docker

```bash
cd apps/api
npm install
npm run start:dev   # http://localhost:3000
```

Migrations (precisam de um PostgreSQL ativo, por exemplo `docker compose up -d postgres`):

```bash
npm run db:migrate          # ambiente development (banco DB_NAME)
npm run db:migrate:undo     # desfaz a última migration
npm run db:migrate:test     # ambiente test (banco DB_NAME_TEST, isolado)
npm run db:create:test      # cria o banco de teste, se não existir
```

## Lint e testes

```bash
cd apps/api
npm run lint       # ESLint + Prettier
npm run lint:fix   # corrige o que for automático
npm test           # testes unitários (não precisam de banco)
npm run test:e2e   # testes e2e (supertest); precisam de PostgreSQL
npm run build      # build de produção
```

Para o e2e local, use o banco de teste isolado (`lista_mercado_test` por padrão). Os testes e2e rodam com `NODE_ENV=test`; nesse ambiente a API conecta automaticamente no banco `DB_NAME_TEST`, separado do banco de desenvolvimento (`DB_NAME`), sem precisar apontar variável nenhuma:

```bash
docker compose up -d postgres   # cria lista_mercado e lista_mercado_test na primeira subida
cd apps/api
npm run db:migrate:test          # migrations no banco de teste (DB_NAME_TEST)
npm run test:e2e                 # NODE_ENV=test forçado; conecta no banco de teste
```

**Criação do banco de teste**: na primeira subida do Postgres (volume novo), o script `docker/postgres-init/01-criar-banco-teste.sh` cria `lista_mercado_test` automaticamente. Se o volume já existia de antes (o script de init não roda de novo), crie manualmente:

```bash
cd apps/api && npm run db:create:test
# ou, direto no container: docker compose exec postgres createdb -U mercado lista_mercado_test
```

Erros de "already exists" nesses comandos significam que o banco já está criado e podem ser ignorados. O nome do banco de teste pode ser trocado por `DB_NAME_TEST` no `.env`; compose, migrations de teste, criação manual e testes e2e usam todos o mesmo banco configurado — não é preciso apontar `DB_NAME` para o e2e.

## Fluxo de branches

- `feature/**` e `bugfix/**` abrem PR para `develop`.
- `develop` abre PR para `main`.
- Nunca comite direto em `develop` ou `main`.

## Segredos e configuração

Copie `.env.example` para `.env` na raiz e ajuste. O `.env` nunca é versionado (coberto pelo `.gitignore`).

| Variável | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- |
| `NODE_ENV` | não | `development` | `development`, `test` ou `production` |
| `PORT` | não | `3000` | porta da API |
| `FUSO_HORARIO_NEGOCIO` | não | `America/Sao_Paulo` | fuso das regras de negócio com data |
| `CORS_ORIGINS` | não | `http://localhost:5173` | origens permitidas, separadas por vírgula |
| `COOKIE_SAMESITE` | não | `lax` | `lax`, `strict` ou `none` |
| `COOKIE_SECURE` | não | `false` | `true` em produção |
| `AUTH_TOKEN_SEGREDO` | sim | — | segredo para assinar o access token (JWT); forte e exclusivo por ambiente |
| `LIMITE_TENTATIVAS_LOGIN` | não | `5` | tentativas de login por janela (429 ao exceder) |
| `JANELA_TENTATIVAS_LOGIN_MS` | não | `60000` | janela do throttling de login, em milissegundos |
| `DB_HOST` | sim | — | host do PostgreSQL |
| `DB_PORT` | não | `5432` | porta do PostgreSQL |
| `DB_NAME` | sim | — | nome do banco |
| `DB_NAME_TEST` | não | `lista_mercado_test` | banco isolado usado pela API e migrations quando `NODE_ENV=test` |
| `DB_USER` | sim | — | usuário do banco |
| `DB_PASSWORD` | sim | — | senha do banco |
| `CONVITE_TOKEN_KEYS` | não | — | chaves de cifragem de convites por versão (T-02) |
| `CONVITE_TOKEN_KEY_ATUAL` | não | — | versão da chave usada para cifrar novos convites |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` | não | — | envio de convites por e-mail |

### Cookies e CORS por ambiente

- Mesmo site ou subdomínios do mesmo domínio: `COOKIE_SAMESITE=lax`.
- Domínios diferentes: `COOKIE_SAMESITE=none` + `COOKIE_SECURE=true` + allowlist exata em `CORS_ORIGINS` + credenciais habilitadas.

### Runbook: rotação da chave de convites

Rotação manual (sem automação no CI):

1. Adicione a nova versão da chave em `CONVITE_TOKEN_KEYS` e aponte `CONVITE_TOKEN_KEY_ATUAL` para ela.
2. Rode `npm run convites:recifrar` em `apps/api` até terminar sem erros (script entregue na T-02).
3. Só então remova a chave antiga do ambiente.

## CI

`.github/workflows/ci.yml` roda em PRs para `develop`/`main`/`master` e em pushes para `feature/**`, `bugfix/**`, `develop`, `main` e `master`:

- job `api`: instalação, lint, testes unitários, migrations no banco de teste (container de serviço PostgreSQL + `sequelize-cli db:migrate`), testes e2e e build de `apps/api`.
- job `web`: liga automaticamente quando `apps/web` existir (instalação, lint, testes e build).

## Padrões de código

- Erros em formato único `{ statusCode, code, message }` (com `campos` por campo em erros de validação), mensagens em PT-BR centralizadas em `MENSAGENS_ERRO`; erros de domínio via `ExcecaoNegocio`.
- Portas/interfaces para repositórios e integrações com tokens de DI tipados (`criarTokenDI`); controllers finos; regras em services.
- Datas gravadas como `timestamptz`; regras de negócio com data usam `FUSO_HORARIO_NEGOCIO`.
- Sem `any`; prefira `unknown` com type guard. Rotas, códigos e constantes centralizados, sem magic strings.

## Padrões de dados

- **IDs**: UUID v4 gerados pelo banco (`gen_random_uuid()`); datas em `timestamptz`; colunas e tabelas em português, `underscored`.
- **Soft delete**: nenhum endpoint faz DELETE físico. Entidades com exclusão usam `paranoid: true` com `deletedAt: 'excluido_em'`. Estados que continuam visíveis no histórico (`arquivado_em`, `saiu_em`, `cancelado_em`, `revogado_em`) usam escopo explícito em vez de `paranoid`: a consulta padrão esconde os registros marcados (ex.: `SessaoModel.findAll()` não traz sessões com `revogado_em` preenchido), `scope('revogadas')` filtra só os marcados e `unscoped()` traz o histórico completo. Motivo: com `paranoid`, os `include` do Sequelize escondem registros marcados, e registros arquivados precisam aparecer no histórico (US-17).
- **usuario**: e-mail `citext`, único no sistema sem diferenciar maiúsculas; `senha_hash` nunca em texto puro.
- **sessao**: índice em `usuario_id`; `refresh_token_hash` único (SHA-256); `expira_em` guarda a validade absoluta de 7 dias contada a partir do login, e a rotação do refresh token não estende essa data.
