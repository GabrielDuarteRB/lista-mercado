import { createPinia, setActivePinia } from 'pinia'
import { flushPromises } from '@vue/test-utils'
import { http } from '@/api/http'
import { configurarInterceptadorSessao } from '@/api/interceptador'
import router from '@/router'
import { criarAdaptadorSimulado, type RespostaSimulada } from '../apoio/adaptador-simulado'

const usuario = { id: '1', nome: 'Ana', email: 'ana@exemplo.com' }

/** GET /auth/me e POST /auth/refresh sem sessão (401 + 401). */
function respostasSemSessao(): RespostaSimulada[] {
  return [{ status: 401 }, { status: 401 }]
}

beforeAll(() => {
  configurarInterceptadorSessao(router)
})

beforeEach(() => {
  setActivePinia(createPinia())
  http.defaults.adapter = criarAdaptadorSimulado(respostasSemSessao())
})

describe('regressão: sessão + rotas + interceptador integrados', () => {
  it('mantém a tela de cadastro e o retorno quando não há sessão', async () => {
    await router.push('/cadastro?retorno=/convite/abc')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('cadastro')
    expect(router.currentRoute.value.query.retorno).toBe('/convite/abc')
  })

  it('mantém a tela de cadastro sem query quando não há sessão', async () => {
    await router.push('/cadastro')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('cadastro')
    expect(router.currentRoute.value.query.retorno).toBeUndefined()
  })

  it('mantém a tela de login com o retorno quando não há sessão', async () => {
    await router.push('/entrar?retorno=/app')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('entrar')
    expect(router.currentRoute.value.query.retorno).toBe('/app')
  })

  it('leva ao login com a URL original em rota protegida sem sessão', async () => {
    await router.push('/app')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('entrar')
    expect(router.currentRoute.value.query.retorno).toBe('/app')
  })

  it('mantém a rota protegida quando /auth/me devolve sessão', async () => {
    http.defaults.adapter = criarAdaptadorSimulado([{ status: 200, dados: { usuario } }])

    await router.push('/app')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('inicio')
  })

  it('vai ao login com a URL atual quando a sessão expira em rota protegida', async () => {
    http.defaults.adapter = criarAdaptadorSimulado([{ status: 200, dados: { usuario } }])
    await router.push('/entrar')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('inicio')

    http.defaults.adapter = criarAdaptadorSimulado([
      { status: 401 }, // chamada protegida
      { status: 401 }, // POST /auth/refresh
    ])
    await expect(http.get('/grupos')).rejects.toThrow('Erro simulado')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('entrar')
    expect(router.currentRoute.value.query.retorno).toBe('/app')
  })
})
