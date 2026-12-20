import { createPinia, setActivePinia } from 'pinia'
import {
  cadastrar as cadastrarApi,
  encerrarSessao as encerrarSessaoApi,
  entrar as entrarApi,
  obterSessao as obterSessaoApi,
} from '@/api/auth'
import { useSessaoStore } from '@/stores/sessao'
import type { Usuario } from '@/types/api'

jest.mock('@/api/auth')

const obterSessaoMock = jest.mocked(obterSessaoApi)
const entrarMock = jest.mocked(entrarApi)
const cadastrarMock = jest.mocked(cadastrarApi)
const encerrarSessaoMock = jest.mocked(encerrarSessaoApi)

const usuario: Usuario = { id: '1', nome: 'Ana', email: 'ana@exemplo.com' }

beforeEach(() => {
  setActivePinia(createPinia())
  obterSessaoMock.mockReset()
  entrarMock.mockReset()
  cadastrarMock.mockReset()
  encerrarSessaoMock.mockReset()
})

describe('store de sessão', () => {
  it('começa sem usuário autenticado', () => {
    const sessao = useSessaoStore()

    expect(sessao.autenticado).toBe(false)
    expect(sessao.usuario).toBeNull()
  })

  it('carrega a sessão via GET /auth/me uma única vez', async () => {
    obterSessaoMock.mockResolvedValue(usuario)
    const sessao = useSessaoStore()

    await sessao.garantirSessaoCarregada()
    await sessao.garantirSessaoCarregada()

    expect(sessao.autenticado).toBe(true)
    expect(obterSessaoMock).toHaveBeenCalledTimes(1)
  })

  it('mantém deslogado quando /auth/me falha', async () => {
    obterSessaoMock.mockRejectedValue(new Error('sem sessão'))
    const sessao = useSessaoStore()

    await sessao.garantirSessaoCarregada()

    expect(sessao.autenticado).toBe(false)
    expect(sessao.usuario).toBeNull()
  })

  it('entrar define o usuário', async () => {
    entrarMock.mockResolvedValue(usuario)
    const sessao = useSessaoStore()

    await sessao.entrar({ email: 'ana@exemplo.com', senha: '123456' })

    expect(sessao.usuario?.email).toBe('ana@exemplo.com')
  })

  it('entrar propaga o erro e não define usuário', async () => {
    entrarMock.mockRejectedValue(new Error('credenciais inválidas'))
    const sessao = useSessaoStore()

    await expect(sessao.entrar({ email: 'ana@exemplo.com', senha: 'errada' })).rejects.toThrow(
      'credenciais inválidas',
    )

    expect(sessao.autenticado).toBe(false)
  })

  it('cadastrar define o usuário (cadastro já autentica, US-01 CA1)', async () => {
    cadastrarMock.mockResolvedValue(usuario)
    const sessao = useSessaoStore()

    await sessao.cadastrar({ nome: 'Ana', email: 'ana@exemplo.com', senha: '123456' })

    expect(sessao.autenticado).toBe(true)
  })

  it('sair chama o logout e limpa a sessão', async () => {
    encerrarSessaoMock.mockResolvedValue(undefined)
    const sessao = useSessaoStore()
    sessao.definirUsuario(usuario)

    await sessao.sair()

    expect(encerrarSessaoMock).toHaveBeenCalledTimes(1)
    expect(sessao.autenticado).toBe(false)
  })

  it('sair limpa a sessão mesmo se o logout remoto falhar', async () => {
    encerrarSessaoMock.mockRejectedValue(new Error('rede fora'))
    const sessao = useSessaoStore()
    sessao.definirUsuario(usuario)

    await sessao.sair()

    expect(sessao.autenticado).toBe(false)
  })
})
