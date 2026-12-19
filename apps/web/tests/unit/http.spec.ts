import axios, {
  AxiosError,
  type AxiosAdapter,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { http, registrarInterceptadorAuth } from '@/api/http'
import { API_ENDPOINTS } from '@/api/endpoints'
import { MENSAGENS } from '@/constants/mensagens'

/** Rotas que não disparam renovação de sessão em 401 (fonte única: endpoints do app). */
const CAMINHOS_SEM_RENOVACAO: string[] = [
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.cadastro,
  API_ENDPOINTS.auth.refresh,
  API_ENDPOINTS.auth.logout,
]

interface RespostaSimulada {
  status: number
  dados?: unknown
}

function criarAdaptadorSimulado(fila: RespostaSimulada[]): AxiosAdapter {
  return async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
    const resposta = fila.shift()
    if (resposta === undefined) {
      throw new Error('Fila de respostas vazia no adaptador simulado')
    }
    if (resposta.status >= 400) {
      const respostaErro: AxiosResponse = {
        data: resposta.dados,
        status: resposta.status,
        statusText: 'Erro simulado',
        headers: {},
        config,
      }
      throw new AxiosError('Erro simulado', undefined, config, undefined, respostaErro)
    }
    return {
      data: resposta.dados ?? {},
      status: resposta.status,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
}

function criarDependencias(renovarComSucesso: boolean) {
  return {
    renovarSessao: jest.fn(() => Promise.resolve(renovarComSucesso)),
    irParaLogin: jest.fn(),
    notificarSemPermissao: jest.fn(),
  }
}

function criarInstancia(
  fila: RespostaSimulada[],
  dependencias: ReturnType<typeof criarDependencias>,
): AxiosInstance {
  const instancia: AxiosInstance = axios.create({ adapter: criarAdaptadorSimulado(fila) })
  registrarInterceptadorAuth(instancia, dependencias)
  return instancia
}

describe('cliente HTTP', () => {
  it('envia cookies (withCredentials) e usa a base da API', () => {
    expect(http.defaults.withCredentials).toBe(true)
    expect(http.defaults.baseURL).toBe('/api/v1')
  })

  it('usa timeout padrão', () => {
    expect(http.defaults.timeout).toBe(15000)
  })
})

describe('interceptador de autenticação', () => {
  it('renova a sessão uma vez e repete a requisição quando recebe 401', async () => {
    const fila: RespostaSimulada[] = [{ status: 401 }, { status: 200, dados: { ok: true } }]
    const dependencias = criarDependencias(true)
    const instancia = criarInstancia(fila, dependencias)

    const resposta = await instancia.get('/grupos')

    expect(resposta.status).toBe(200)
    expect(dependencias.renovarSessao).toHaveBeenCalledTimes(1)
    expect(dependencias.irParaLogin).not.toHaveBeenCalled()
  })

  it('tenta renovar a sessão e repete a requisição quando /auth/me recebe 401', async () => {
    const fila: RespostaSimulada[] = [
      { status: 401 },
      { status: 200, dados: { usuario: { id: '1' } } },
    ]
    const dependencias = criarDependencias(true)
    const instancia = criarInstancia(fila, dependencias)

    const resposta = await instancia.get('/auth/me')

    expect(resposta.status).toBe(200)
    expect(dependencias.renovarSessao).toHaveBeenCalledTimes(1)
    expect(dependencias.irParaLogin).not.toHaveBeenCalled()
  })

  it('leva ao login quando a renovação falha', async () => {
    const fila: RespostaSimulada[] = [{ status: 401 }]
    const dependencias = criarDependencias(false)
    const instancia = criarInstancia(fila, dependencias)

    await expect(instancia.get('/grupos')).rejects.toThrow('Erro simulado')
    expect(dependencias.irParaLogin).toHaveBeenCalledTimes(1)
  })

  it('leva ao login quando a segunda tentativa volta com 401', async () => {
    const fila: RespostaSimulada[] = [{ status: 401 }, { status: 401 }]
    const dependencias = criarDependencias(true)
    const instancia = criarInstancia(fila, dependencias)

    await expect(instancia.get('/grupos')).rejects.toThrow('Erro simulado')
    expect(dependencias.renovarSessao).toHaveBeenCalledTimes(1)
    expect(dependencias.irParaLogin).toHaveBeenCalledTimes(1)
  })

  it.each(CAMINHOS_SEM_RENOVACAO)(
    'não tenta renovar a sessão nem leva ao login em 401 na rota %s',
    async (caminho: string) => {
      const fila: RespostaSimulada[] = [{ status: 401 }]
      const dependencias = criarDependencias(true)
      const instancia = criarInstancia(fila, dependencias)

      await expect(instancia.post(caminho)).rejects.toThrow('Erro simulado')
      expect(dependencias.renovarSessao).not.toHaveBeenCalled()
      expect(dependencias.irParaLogin).not.toHaveBeenCalled()
    },
  )

  it('avisa falta de permissão quando recebe 403', async () => {
    const fila: RespostaSimulada[] = [{ status: 403 }]
    const dependencias = criarDependencias(true)
    const instancia = criarInstancia(fila, dependencias)

    await expect(instancia.get('/grupos')).rejects.toThrow('Erro simulado')
    expect(dependencias.notificarSemPermissao).toHaveBeenCalledWith(
      MENSAGENS.permissoes.semPermissao,
    )
  })
})
