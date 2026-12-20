import {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'

export interface RespostaSimulada {
  status: number
  dados?: unknown
}

/** Adaptador do axios com fila de respostas: usado nos testes do cliente HTTP e da sessão. */
export function criarAdaptadorSimulado(fila: RespostaSimulada[]): AxiosAdapter {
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
