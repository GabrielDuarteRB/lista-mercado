import { assinarNotificacoes, notificar, type Notificacao } from '@/services/notificacao'

describe('serviço de notificações', () => {
  it('entrega notificações aos assinantes', () => {
    const recebidas: Notificacao[] = []
    assinarNotificacoes((notificacao) => recebidas.push(notificacao))

    notificar({ severidade: 'warn', titulo: 'Você não tem permissão para esta ação.' })

    expect(recebidas).toHaveLength(1)
    expect(recebidas[0]?.titulo).toBe('Você não tem permissão para esta ação.')
  })

  it('deixa de entregar após cancelar a assinatura', () => {
    const recebidas: Notificacao[] = []
    const cancelar = assinarNotificacoes((notificacao) => recebidas.push(notificacao))

    cancelar()
    notificar({ severidade: 'info', titulo: 'Outra notificação' })

    expect(recebidas).toHaveLength(0)
  })
})
