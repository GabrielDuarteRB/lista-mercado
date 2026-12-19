import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import { useSessaoStore } from '@/stores/sessao'
import { montar } from '../apoio/montar'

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

describe('layout autenticado', () => {
  it('mostra a marca e o botão de sair', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const wrapper = montar(AppLayout, [pinia, criarRoteadorTeste()])

    expect(wrapper.text()).toContain('Lista Mercado')
    expect(wrapper.findAll('button').some((botao) => botao.text() === 'Sair')).toBe(true)
  })

  it('sai da conta e volta para o login', async () => {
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

    expect(sessao.autenticado).toBe(false)
    expect(pushSpy).toHaveBeenCalledWith({ name: 'entrar' })
  })
})
