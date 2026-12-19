/**
 * Endpoints da API, centralizados para evitar strings mágicas.
 * Contrato de autenticação v1 congelado com o Backend Mercado
 * (ver comentário no PR #25). Senha mínima de 6 caracteres (D-02, issue #3).
 */
export const API_BASE_URL_PADRAO = '/api/v1'

export const API_ENDPOINTS = {
  auth: {
    cadastro: '/auth/cadastro',
    login: '/auth/login',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me',
  },
} as const
