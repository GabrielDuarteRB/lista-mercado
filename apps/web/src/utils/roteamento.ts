import type { RouteLocationNormalizedLoaded } from 'vue-router'

/** Mantém a URL de retorno (ex.: convite) ao alternar entre Entrar e Cadastro (US-02 CA7). */
export function queryRetorno(rota: RouteLocationNormalizedLoaded): { retorno: string } | undefined {
  const retorno = rota.query.retorno
  return typeof retorno === 'string' && retorno.length > 0 ? { retorno } : undefined
}
