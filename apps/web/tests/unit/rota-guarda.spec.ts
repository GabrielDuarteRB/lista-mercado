import { createPinia, setActivePinia } from 'pinia'
import { obterSessao } from '@/api/auth'
import router from '@/router'

jest.mock('@/api/auth')

const obterSessaoMock = jest.mocked(obterSessao)
const usuario = { id: '1', nome: 'Ana', email: 'ana@exemplo.com' }

beforeEach(() => {
  setActivePinia(createPinia())
  obterSessaoMock.mockReset()
  obterSessaoMock.mockRejectedValue(new Error('sem sessão'))
})

describe('guarda de rotas', () => {
  it('redireciona a raiz para a tela de entrar', async () => {
    await router.push('/')

    expect(router.currentRoute.value.name).toBe('entrar')
  })

  it('leva ao login guardando a URL de retorno quando não há sessão', async () => {
    await router.push('/app')

    expect(router.currentRoute.value.name).toBe('entrar')
    expect(router.currentRoute.value.query.retorno).toBe('/app')
  })

  it('mantém a rota interna quando /auth/me devolve a sessão', async () => {
    obterSessaoMock.mockResolvedValue(usuario)

    await router.push('/app')

    expect(router.currentRoute.value.name).toBe('inicio')
  })

  it('leva usuário autenticado de /entrar para o início', async () => {
    obterSessaoMock.mockResolvedValue(usuario)

    await router.push('/entrar')

    expect(router.currentRoute.value.name).toBe('inicio')
  })

  it('consulta /auth/me ao avaliar a rota', async () => {
    obterSessaoMock.mockResolvedValue(usuario)

    await router.push('/entrar')

    expect(obterSessaoMock).toHaveBeenCalledTimes(1)
  })
})
