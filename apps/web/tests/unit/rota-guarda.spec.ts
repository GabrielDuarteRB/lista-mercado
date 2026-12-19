import { createPinia, setActivePinia } from 'pinia'
import router from '@/router'
import { useSessaoStore } from '@/stores/sessao'

beforeEach(() => {
  setActivePinia(createPinia())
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

  it('mantém a rota interna quando há sessão', async () => {
    useSessaoStore().definirUsuario({ id: '1', nome: 'Ana', email: 'ana@exemplo.com' })

    await router.push('/app')

    expect(router.currentRoute.value.name).toBe('inicio')
  })

  it('leva usuário autenticado de /entrar para o início', async () => {
    useSessaoStore().definirUsuario({ id: '1', nome: 'Ana', email: 'ana@exemplo.com' })

    await router.push('/entrar')

    expect(router.currentRoute.value.name).toBe('inicio')
  })
})
