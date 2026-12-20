import { AxiosError, AxiosHeaders } from 'axios'
import { MENSAGENS } from '@/constants/mensagens'
import type { ErroApi } from '@/types/api'
import {
  codigoErroApi,
  desempacotarErroApi,
  mensagemDeCampoApi,
  mensagemDeErroApi,
} from '@/utils/erros-api'

function criarErroAxios(erroApi: ErroApi): AxiosError<ErroApi> {
  return new AxiosError('falha', undefined, undefined, undefined, {
    data: erroApi,
    status: erroApi.statusCode,
    statusText: 'Erro',
    headers: {},
    config: { headers: new AxiosHeaders() },
  })
}

describe('utilitários de erro da API', () => {
  it('desempacota o corpo de erro de dentro de um erro do axios', () => {
    const erroApi: ErroApi = {
      statusCode: 409,
      code: 'EMAIL_EM_USO',
      message: 'Este e-mail já está em uso.',
    }

    expect(desempacotarErroApi(criarErroAxios(erroApi))).toEqual(erroApi)
    expect(desempacotarErroApi(erroApi)).toEqual(erroApi)
  })

  it('mapeia credenciais inválidas para a mensagem do critério', () => {
    const erroApi: ErroApi = {
      statusCode: 401,
      code: 'CREDENCIAIS_INVALIDAS',
      message: 'E-mail ou senha inválidos.',
    }

    expect(mensagemDeErroApi(criarErroAxios(erroApi))).toBe(MENSAGENS.auth.credenciaisInvalidas)
  })

  it('mapeia e-mail em uso para a mensagem do critério', () => {
    const erroApi: ErroApi = {
      statusCode: 409,
      code: 'EMAIL_EM_USO',
      message: 'Este e-mail já está em uso.',
    }

    expect(mensagemDeErroApi(criarErroAxios(erroApi))).toBe(MENSAGENS.auth.emailEmUso)
  })

  it('usa a mensagem da API quando o código não é mapeado', () => {
    const erroApi: ErroApi = { statusCode: 500, code: 'ERRO_INTERNO', message: 'Falha inesperada.' }

    expect(mensagemDeErroApi(erroApi)).toBe('Falha inesperada.')
  })

  it('usa mensagem genérica para erros fora do contrato', () => {
    expect(mensagemDeErroApi(new Error('qualquer'))).toBe(MENSAGENS.geral.erroInesperado)
    expect(mensagemDeErroApi('texto')).toBe(MENSAGENS.geral.erroInesperado)
  })

  it('extrai a primeira mensagem de um campo', () => {
    const erroApi: ErroApi = {
      statusCode: 400,
      code: 'ERRO_VALIDACAO',
      message: 'Dados inválidos.',
      campos: { senha: ['A senha deve ter no mínimo 6 caracteres'] },
    }

    expect(mensagemDeCampoApi(criarErroAxios(erroApi), 'senha')).toBe(
      'A senha deve ter no mínimo 6 caracteres',
    )
    expect(mensagemDeCampoApi(criarErroAxios(erroApi), 'nome')).toBeNull()
  })

  it('retorna null quando não há erros por campo', () => {
    const erroApi: ErroApi = {
      statusCode: 400,
      code: 'ERRO_VALIDACAO',
      message: 'Dados inválidos.',
    }

    expect(mensagemDeCampoApi(erroApi, 'email')).toBeNull()
  })

  it('extrai o código de erro do contrato', () => {
    const erroApi: ErroApi = {
      statusCode: 429,
      code: 'LIMITE_TENTATIVAS',
      message: 'Muitas tentativas.',
    }

    expect(codigoErroApi(criarErroAxios(erroApi))).toBe('LIMITE_TENTATIVAS')
    expect(codigoErroApi(new Error('x'))).toBeNull()
  })
})
