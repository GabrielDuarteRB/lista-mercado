# lista-mercado-web

Frontend do Lista Mercado (parte do escopo Frontend da issue #1 / T-01).

Stack: Vue 3 + TypeScript + Vite, PrimeVue v4 (tema com `definePreset`), Pinia, Vue Router,
Axios (cliente HTTP tipado com `withCredentials`) e Jest + @vue/test-utils.

## Pré-requisitos

- Node.js 22 LTS (`^22.18.0`)

## Comandos

```sh
npm install        # instala dependências
npm run dev        # servidor de desenvolvimento (http://localhost:5173)
npm run test       # testes unitários (Jest)
npm run lint       # lint (oxlint + ESLint) com correção automática
npm run build      # verificação de tipos + build de produção
npm run preview    # serve o build de produção localmente
```

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste se precisar:

- `VITE_API_BASE_URL`: base das chamadas à API (padrão `/api/v1`).

Em desenvolvimento, o Vite faz proxy de `/api` para `http://localhost:3000`
(configurável pela variável `VITE_API_PROXY_TARGET` ao rodar `npm run dev`).

## Estrutura

```
src/
  api/         # cliente HTTP tipado (withCredentials + interceptores) e endpoints
  components/  # componentes de apoio (ponte de notificações)
  config/      # ambiente e locale pt-BR do PrimeVue
  constants/   # mensagens PT-BR e constantes centralizadas
  layouts/     # layout público (login/cadastro) e layout autenticado
  services/    # notificações globais (toasts)
  stores/      # store de sessão (Pinia)
  themes/      # preset do tema PrimeVue (definePreset)
  types/       # contratos de dados da API
  utils/       # formatação pt-BR (R$, vírgula, fuso America/Sao_Paulo) e validações
  views/       # telas (entrar, cadastro, início, não encontrada)
tests/
  apoio/       # utilitários de montagem para testes
  stubs/       # stubs de ambiente e CSS para o Jest
  unit/        # testes unitários (Jest)
```

## Observações

- Telas de US-01/US-02 (cadastro/login) estão preparadas, mas **sem integração com a API**:
  o contrato de autenticação está em alinhamento com o Backend. Os endpoints ficam
  centralizados em `src/api/endpoints.ts` para ajuste rápido quando congelar.
- O Dockerfile serve o build estático com nginx e repassa `/api` ao serviço `api`
  (ajuste o nome/porta quando o docker-compose do repositório existir).
