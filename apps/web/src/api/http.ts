import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from 'axios'
import { API_ENDPOINTS } from './endpoints'
import { ambiente } from '@/config/env'
import { MENSAGENS } from '@/constants/mensagens'
import type { ErroApi } from '@/types/api'

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Marca interna: requisição já repetida após a renovação da sessão. */
    _renovadaAposRefresh?: boolean
  }
}

const TIMEOUT_PADRAO_MS = 15000

/** Cliente HTTP do app: sessão em cookie httpOnly, por isso withCredentials. */
export const http: AxiosInstance = axios.create({
  baseURL: ambiente.apiBaseUrl,
  withCredentials: true,
  timeout: TIMEOUT_PADRAO_MS,
})

export interface DependenciasInterceptadorAuth {
  /** Tenta renovar a sessão; resolve true quando renovar. */
  renovarSessao: () => Promise<boolean>
  /** Leva o usuário para a tela de login. */
  irParaLogin: () => void
  /** Mostra aviso de falta de permissão (403). */
  notificarSemPermissao: (mensagem: string) => void
}

/**
 * Rotas que não disparam renovação de sessão em caso de 401:
 * login/cadastro devolvem 401 de credenciais e refresh/logout encerram a sessão.
 * O GET /auth/me, ao contrário, tenta renovação — a sessão pode só ter expirado.
 */
const CAMINHOS_SEM_RENOVACAO: readonly string[] = [
  API_ENDPOINTS.auth.cadastro,
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.refresh,
  API_ENDPOINTS.auth.logout,
]

function ehRotaSemRenovacao(url: string | undefined): boolean {
  if (url === undefined) {
    return false
  }
  return CAMINHOS_SEM_RENOVACAO.some((caminho) => url.includes(caminho))
}

/**
 * Registra o interceptador de autenticação (T-01):
 * - 401: tenta renovar a sessão uma vez e repete a requisição; se não der, leva ao login.
 *   Vale também para GET /auth/me (sessão pode só ter expirado).
 * - 403: mostra aviso de permissão.
 * Login/cadastro/refresh/logout não disparam renovação.
 */
export function registrarInterceptadorAuth(
  instancia: AxiosInstance,
  dependencias: DependenciasInterceptadorAuth,
): void {
  instancia.interceptors.response.use(
    undefined,
    async (erro: AxiosError<ErroApi>): Promise<AxiosResponse> => {
      const status = erro.response?.status
      const config = erro.config

      if (status === 403) {
        dependencias.notificarSemPermissao(MENSAGENS.permissoes.semPermissao)
        return Promise.reject(erro)
      }

      if (status === 401 && config !== undefined && !ehRotaSemRenovacao(config.url)) {
        if (config._renovadaAposRefresh === true) {
          dependencias.irParaLogin()
          return Promise.reject(erro)
        }
        config._renovadaAposRefresh = true
        const renovou = await dependencias.renovarSessao()
        if (renovou) {
          return instancia.request(config)
        }
        dependencias.irParaLogin()
      }

      return Promise.reject(erro)
    },
  )
}
