import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import { encerrarSessao as encerrarSessaoApi } from '@/api/auth'
import AppLayout from '@/layouts/AppLayout.vue'
import { useSessaoStore } from '@/stores/sessao'
import { flushPromises } from '@vue/test-utils'
import { montar } from '../apoio/montar'

jest.mock('@/api/auth')

const encerrarSessaoMock = jest.mocked(encerrarSessaoApi)

function criarRoteadorTeste(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: '/app' },
      { path: '/entrar', name: 'entrar', component: { template: '<div>entrar</div>' } },
      { path: '/app', name: 'inicio', component: { template: '<div>inicio</div>' } },
    ],
  })
}

beforeEach(() => {
  encerrarSessaoMock.mockReset()
  encerrarSessaoMock.mockResolvedValue(undefined)
})

describe('layout autenticado', () => {
  it('mostra a marca e o botão de sair', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const wrapper = montar(AppLayout, [pinia, criarRoteadorTeste()])

    expect(wrapper.text()).toContain('Lista Mercado')
    expect(wrapper.findAll('button').some((botao) => botao.text() === 'Sair')).toBe(true)
  })

  it('sai da conta (POST /auth/logout) e volta para o login', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const roteador = criarRoteadorTeste()
    const pushSpy = jest.spyOn(roteador, 'push')
    const sessao = useSessaoStore()
    sessao.definirUsuario({ id: '1', nome: 'Ana', email: 'ana@exemplo.com' })

    const wrapper = montar(AppLayout, [pinia, roteador])
    const botaoSair = wrapper.findAll('button').find((botao) => botao.text() === 'Sair')

    expect(botaoSair).toBeDefined()
    await botaoSair?.trigger('click')
    await flushPromises()

    expect(encerrarSessaoMock).toHaveBeenCalledTimes(1)
    expect(sessao.autenticado).toBe(false)
    expect(pushSpy).toHaveBeenCalledWith({ name: 'entrar' })
  })

  it('sai da conta mesmo quando o logout remoto falha', async () => {
    encerrarSessaoMock.mockRejectedValue(new Error('rede fora'))
    const pinia = createPinia()
    setActivePinia(pinia)
    const roteador = criarRoteadorTeste()
    const sessao = useSessaoStore()
    sessao.definirUsuario({ id: '1', nome: 'Ana', email: 'ana@exemplo.com' })

    const wrapper = montar(AppLayout, [pinia, roteador])
    const botaoSair = wrapper.findAll('button').find((botao) => botao.text() === 'Sair')

    await botaoSair?.trigger('click')
    await flushPromises()

    expect(sessao.autenticado).toBe(false)
    expect(roteador.currentRoute.value.name).toBe('entrar')
  })
})
