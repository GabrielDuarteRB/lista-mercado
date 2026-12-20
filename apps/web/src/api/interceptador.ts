import type { Router } from 'vue-router'
import { API_ENDPOINTS } from './endpoints'
import { http, registrarInterceptadorAuth } from './http'
import { useSessaoStore } from '@/stores/sessao'
import { notificar } from '@/services/notificacao'

/**
 * Registra o interceptador de sessão com o comportamento real do app
 * (usado pelo main.ts e pelos testes integrados).
 *
 * - Em tela pública (entrar/cadastro): uma sessão ausente não redireciona,
 *   preservando a rota e a query `retorno` (ex.: convite).
 * - Em rota protegida: vai ao login guardando a URL atual como `retorno`
 *   e limpa a sessão local.
 */
export function configurarInterceptadorSessao(roteador: Router): void {
  registrarInterceptadorAuth(http, {
    renovarSessao: () =>
      http
        .post(API_ENDPOINTS.auth.refresh)
        .then(() => true)
        .catch(() => false),
    irParaLogin: () => {
      const rotaAtual = roteador.currentRoute.value
      if (!rotaAtual.meta.exigeAutenticacao) {
        return
      }
      useSessaoStore().limpar()
      void roteador.push({ name: 'entrar', query: { retorno: rotaAtual.fullPath } })
    },
    notificarSemPermissao: (mensagem) => {
      notificar({ severidade: 'warn', titulo: mensagem })
    },
  })
}
