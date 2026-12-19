import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import CadastroView from '@/views/CadastroView.vue'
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

function montarCadastro(roteador: Router = criarRoteadorTeste()) {
  return montar(CadastroView, [roteador])
}

describe('tela de cadastro (base da US-01)', () => {
  it('mostra os campos e o botão de criar conta', () => {
    const wrapper = montarCadastro()

    expect(wrapper.find('input#nome').exists()).toBe(true)
    expect(wrapper.find('input#email-cadastro').exists()).toBe(true)
    expect(wrapper.find('input#senha-cadastro').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('mostra qual campo falta preencher quando o formulário vai vazio', async () => {
    const wrapper = montarCadastro()

    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.campos.nomeObrigatorio)
    expect(wrapper.text()).toContain(MENSAGENS.campos.emailObrigatorio)
    expect(wrapper.text()).toContain(MENSAGENS.campos.senhaObrigatoria)
  })

  it('mostra mensagem de e-mail inválido', async () => {
    const wrapper = montarCadastro()

    await wrapper.find('input#nome').setValue('Ana')
    await wrapper.find('input#email-cadastro').setValue('ana-exemplo.com')
    await wrapper.find('input#senha-cadastro').setValue('123456')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.campos.emailInvalido)
  })

  it('mostra a regra de senha mínima', async () => {
    const wrapper = montarCadastro()

    await wrapper.find('input#nome').setValue('Ana')
    await wrapper.find('input#email-cadastro').setValue('ana@exemplo.com')
    await wrapper.find('input#senha-cadastro').setValue('123')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.campos.senhaMinima)
  })

  it('mostra aviso de integração pendente quando o formulário é válido', async () => {
    const wrapper = montarCadastro()

    await wrapper.find('input#nome').setValue('Ana')
    await wrapper.find('input#email-cadastro').setValue('ana@exemplo.com')
    await wrapper.find('input#senha-cadastro').setValue('123456')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain(MENSAGENS.telas.integracaoPendente)
  })

  it('associa a mensagem de erro de senha ao input real de senha', async () => {
    const wrapper = montarCadastro()

    await wrapper.find('form').trigger('submit')

    const inputSenha = wrapper.find('input#senha-cadastro')
    expect(inputSenha.attributes('aria-describedby')).toBe('erro-senha-cadastro')
    expect(inputSenha.attributes('aria-invalid')).toBe('true')
  })

  it('preserva o retorno ao alternar para a tela de entrar', async () => {
    const roteador = criarRoteadorTeste()
    await roteador.push({ name: 'cadastro', query: { retorno: '/convite/abc' } })
    const wrapper = montarCadastro(roteador)

    const linkEntrar = wrapper.findAll('a').find((link) => link.text() === 'Entre')

    expect(linkEntrar).toBeDefined()
    expect(linkEntrar?.attributes('href')).toContain('retorno=')
  })
})
