import { createPinia, setActivePinia } from 'pinia'
import { useSessaoStore } from '@/stores/sessao'
import type { Usuario } from '@/types/api'

const usuario: Usuario = { id: '1', nome: 'Ana', email: 'ana@exemplo.com' }

beforeEach(() => {
  setActivePinia(createPinia())
})

describe('store de sessão', () => {
  it('começa sem usuário autenticado', () => {
    const sessao = useSessaoStore()

    expect(sessao.autenticado).toBe(false)
    expect(sessao.usuario).toBeNull()
  })

  it('define o usuário e fica autenticado', () => {
    const sessao = useSessaoStore()

    sessao.definirUsuario(usuario)

    expect(sessao.autenticado).toBe(true)
    expect(sessao.usuario?.email).toBe('ana@exemplo.com')
  })

  it('limpa a sessão', () => {
    const sessao = useSessaoStore()
    sessao.definirUsuario(usuario)

    sessao.limpar()

    expect(sessao.autenticado).toBe(false)
    expect(sessao.usuario).toBeNull()
  })
})
