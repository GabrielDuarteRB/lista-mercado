import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import { AxiosError, AxiosHeaders } from 'axios'
import { cadastrar as cadastrarApi } from '@/api/auth'
import CadastroView from '@/views/CadastroView.vue'
import { MENSAGENS } from '@/constants/mensagens'
import { flushPromises } from '@vue/test-utils'
import { montar } from '../apoio/montar'

jest.mock('@/api/auth')

const cadastrarMock = jest.mocked(cadastrarApi)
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

function montarCadastro(roteador: Router = criarRoteadorTeste()) {
  const pinia = createPinia()
  setActivePinia(pinia)
  return montar(CadastroView, [pinia, roteador])
}

function criarErroAxios(dados: {
  statusCode: number
  code: string
  message: string
  campos?: Record<string, string[]>
}): AxiosError {
  return new AxiosError('falha', undefined, undefined, undefined, {
    data: dados,
    status: dados.statusCode,
    statusText: 'Erro',
    headers: {},
    config: { headers: new AxiosHeaders() },
  })
}

async function preencherFormulario(
  wrapper: Awaited<ReturnType<typeof montarCadastro>>,
  senha = '123456',
): Promise<void> {
  await wrapper.find('input#nome').setValue('Ana')
  await wrapper.find('input#email-cadastro').setValue('ana@exemplo.com')
  await wrapper.find('input#senha-cadastro').setValue(senha)
}

beforeEach(() => {
  cadastrarMock.mockReset()
})

describe('tela de cadastro (US-01)', () => {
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
    expect(cadastrarMock).not.toHaveBeenCalled()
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

  it('associa a mensagem de erro de senha ao input real de senha', async () => {
    const wrapper = montarCadastro()

    await wrapper.find('form').trigger('submit')

    const inputSenha = wrapper.find('input#senha-cadastro')
    expect(inputSenha.attributes('aria-describedby')).toBe('erro-senha-cadastro')
    expect(inputSenha.attributes('aria-invalid')).toBe('true')
  })

  it('cria a conta, entra e navega para a URL de retorno', async () => {
    cadastrarMock.mockResolvedValue(usuario)
    const roteador = criarRoteadorTeste()
    await roteador.push({ name: 'cadastro', query: { retorno: '/convite/abc' } })
    const wrapper = montarCadastro(roteador)

    await preencherFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(cadastrarMock).toHaveBeenCalledWith({
      nome: 'Ana',
      email: 'ana@exemplo.com',
      senha: '123456',
    })
    expect(roteador.currentRoute.value.path).toBe('/convite/abc')
  })

  it('mostra "Este e-mail já está em uso" quando a API responde 409', async () => {
    cadastrarMock.mockRejectedValue(
      criarErroAxios({
        statusCode: 409,
        code: 'EMAIL_EM_USO',
        message: 'Este e-mail já está em uso.',
      }),
    )
    const wrapper = montarCadastro()

    await preencherFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain(MENSAGENS.auth.emailEmUso)
  })

  it('mostra os erros por campo devolvidos pela API (400)', async () => {
    cadastrarMock.mockRejectedValue(
      criarErroAxios({
        statusCode: 400,
        code: 'ERRO_VALIDACAO',
        message: 'Dados inválidos.',
        campos: { email: ['Informe um e-mail corporativo'] },
      }),
    )
    const wrapper = montarCadastro()

    await preencherFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('Informe um e-mail corporativo')
    expect(wrapper.text()).not.toContain('Dados inválidos.')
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
