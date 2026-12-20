import type { RouteLocationNormalizedLoaded } from 'vue-router'

/** Mantém a URL de retorno (ex.: convite) ao alternar entre Entrar e Cadastro (US-02 CA7). */
export function queryRetorno(rota: RouteLocationNormalizedLoaded): { retorno: string } | undefined {
  const retorno = rota.query.retorno
  return typeof retorno === 'string' && retorno.length > 0 ? { retorno } : undefined
}

/**
 * Destino após entrar/cadastrar: a URL de retorno quando for um caminho interno,
 * ou o início. Caminhos externos (começando com //) são ignorados por segurança.
 */
export function destinoAposAutenticar(
  rota: RouteLocationNormalizedLoaded,
): string | { name: 'inicio' } {
  const retorno = rota.query.retorno
  if (typeof retorno === 'string' && retorno.startsWith('/') && !retorno.startsWith('//')) {
    return retorno
  }
  return { name: 'inicio' }
}
