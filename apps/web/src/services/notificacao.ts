export type SeveridadeNotificacao = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast'

export interface Notificacao {
  severidade: SeveridadeNotificacao
  titulo: string
  detalhe?: string
}

type OuvinteNotificacao = (notificacao: Notificacao) => void

const ouvintes = new Set<OuvinteNotificacao>()

/** Assina notificações globais; retorna função para cancelar a assinatura. */
export function assinarNotificacoes(ouvinte: OuvinteNotificacao): () => void {
  ouvintes.add(ouvinte)
  return () => {
    ouvintes.delete(ouvinte)
  }
}

/** Emite uma notificação global (usada, por exemplo, pelo interceptador 403 do cliente HTTP). */
export function notificar(notificacao: Notificacao): void {
  for (const ouvinte of ouvintes) {
    ouvinte(notificacao)
  }
}
