import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import { MENSAGENS } from '@/constants/mensagens'
import { montar } from '../apoio/montar'

function criarRoteadorTeste(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/entrar', name: 'entrar', component: { template: '<div />' } },
      { path: '/cadastro', name: 'cadastro', component: { template: '<div />' } },
    ],
  })
}

function montarLogin(roteador: Router = criarRoteadorTeste()) {
  return montar(LoginView, [roteador])
}

describe('tela de login (base da US-02)', () => {
  it('mostra os campos e o botão de entrar', () => {
    const wrapper = montarLogin()

    expect(wrapper.find('input#email').exists()).toBe(true)
    expect(wrapper.find('input#senha').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('mostra mensagem por campo quando o formulário vai vazio', async () => {
    const wrapper = montarLogin()

    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.campos.emailObrigatorio)
    expect(wrapper.text()).toContain(MENSAGENS.campos.senhaObrigatoria)
  })

  it('mostra aviso de integração pendente quando o formulário é válido', async () => {
    const wrapper = montarLogin()

    await wrapper.find('input#email').setValue('ana@exemplo.com')
    await wrapper.find('input#senha').setValue('123456')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.telas.integracaoPendente)
  })

  it('associa a mensagem de erro de senha ao input real de senha', async () => {
    const wrapper = montarLogin()

    await wrapper.find('form').trigger('submit')

    const inputSenha = wrapper.find('input#senha')
    expect(inputSenha.attributes('aria-describedby')).toBe('erro-senha')
    expect(inputSenha.attributes('aria-invalid')).toBe('true')
  })

  it('sem erro de senha, o input real não aponta para mensagem', async () => {
    const wrapper = montarLogin()

    await wrapper.find('input#email').setValue('ana@exemplo.com')
    await wrapper.find('input#senha').setValue('123456')
    await wrapper.find('form').trigger('submit')

    const inputSenha = wrapper.find('input#senha')
    expect(inputSenha.attributes('aria-describedby')).toBeUndefined()
    expect(inputSenha.attributes('aria-invalid')).toBeUndefined()
  })

  it('preserva o retorno ao alternar para a tela de cadastro', async () => {
    const roteador = criarRoteadorTeste()
    await roteador.push({ name: 'entrar', query: { retorno: '/convite/abc' } })
    const wrapper = montarLogin(roteador)

    const linkCadastro = wrapper.findAll('a').find((link) => link.text() === 'Cadastre-se')

    expect(linkCadastro).toBeDefined()
    expect(linkCadastro?.attributes('href')).toContain('retorno=')
  })
})
