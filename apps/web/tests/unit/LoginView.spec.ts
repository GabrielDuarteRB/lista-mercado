import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import { AxiosError, AxiosHeaders } from 'axios'
import { entrar as entrarApi } from '@/api/auth'
import LoginView from '@/views/LoginView.vue'
import { MENSAGENS } from '@/constants/mensagens'
import { flushPromises } from '@vue/test-utils'
import { montar } from '../apoio/montar'

jest.mock('@/api/auth')

const entrarMock = jest.mocked(entrarApi)
const usuario = { id: '1', nome: 'Ana', email: 'ana@exemplo.com' }

function criarRoteadorTeste(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/entrar', name: 'entrar', component: { template: '<div />' } },
      { path: '/cadastro', name: 'cadastro', component: { template: '<div />' } },
      { path: '/app', name: 'inicio', component: { template: '<div />' } },
      { path: '/convite/:token', component: { template: '<div />' } },
      { path: '/:pathMatch(.*)*', component: { template: '<div />' } },
    ],
  })
}

function montarLogin(roteador: Router = criarRoteadorTeste()) {
  const pinia = createPinia()
  setActivePinia(pinia)
  return montar(LoginView, [pinia, roteador])
}

async function preencherFormulario(
  wrapper: Awaited<ReturnType<typeof montarLogin>>,
): Promise<void> {
  await wrapper.find('input#email').setValue('ana@exemplo.com')
  await wrapper.find('input#senha').setValue('123456')
}

beforeEach(() => {
  entrarMock.mockReset()
})

describe('tela de login (US-02)', () => {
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
    expect(entrarMock).not.toHaveBeenCalled()
  })

  it('associa a mensagem de erro de senha ao input real de senha', async () => {
    const wrapper = montarLogin()

    await wrapper.find('form').trigger('submit')

    const inputSenha = wrapper.find('input#senha')
    expect(inputSenha.attributes('aria-describedby')).toBe('erro-senha')
    expect(inputSenha.attributes('aria-invalid')).toBe('true')
  })

  it('entra e navega para a URL de retorno', async () => {
    entrarMock.mockResolvedValue(usuario)
    const roteador = criarRoteadorTeste()
    await roteador.push({ name: 'entrar', query: { retorno: '/convite/abc' } })
    const wrapper = montarLogin(roteador)

    await preencherFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(entrarMock).toHaveBeenCalledWith({ email: 'ana@exemplo.com', senha: '123456' })
    expect(roteador.currentRoute.value.path).toBe('/convite/abc')
  })

  it('entra e vai para o início quando não há URL de retorno', async () => {
    entrarMock.mockResolvedValue(usuario)
    const roteador = criarRoteadorTeste()
    await roteador.push({ name: 'entrar' })
    const wrapper = montarLogin(roteador)

    await preencherFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(roteador.currentRoute.value.name).toBe('inicio')
  })

  it('mostra a mensagem do critério quando as credenciais são inválidas', async () => {
    entrarMock.mockRejectedValue(
      new AxiosError('falha', undefined, undefined, undefined, {
        data: {
          statusCode: 401,
          code: 'CREDENCIAIS_INVALIDAS',
          message: 'E-mail ou senha inválidos.',
        },
        status: 401,
        statusText: 'Erro',
        headers: {},
        config: { headers: new AxiosHeaders() },
      }),
    )
    const wrapper = montarLogin()

    await preencherFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain(MENSAGENS.auth.credenciaisInvalidas)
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
