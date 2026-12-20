import {
  PREFIXO_API,
  ROTAS_API,
} from '../compartilhado/constantes/constantes-api';

export const NOMES_COOKIES_SESSAO = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
} as const;

export const VALIDADE_ACCESS_TOKEN_MS = 4 * 60 * 60 * 1000;
export const VALIDADE_REFRESH_TOKEN_MS = 7 * 24 * 60 * 60 * 1000;

export const CAMINHO_COOKIE_REFRESH = `/${PREFIXO_API}/${ROTAS_API.AUTENTICACAO}`;

export const CUSTO_BCRYPT = 10;
