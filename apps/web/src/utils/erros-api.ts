import axios from 'axios'
import { CODIGOS_ERRO, ehErroApi, MENSAGENS } from '@/constants/mensagens'

/** Extrai o corpo de erro da API de dentro de um erro do axios, se houver. */
export function desempacotarErroApi(erro: unknown): unknown {
  if (axios.isAxiosError(erro)) {
    return erro.response?.data ?? erro
  }
  return erro
}

/** Mensagem PT-BR de um erro qualquer, mapeando os códigos conhecidos do contrato. */
export function mensagemDeErroApi(erro: unknown): string {
  const erroApi = desempacotarErroApi(erro)
  if (ehErroApi(erroApi)) {
    if (erroApi.code === CODIGOS_ERRO.credenciaisInvalidas) {
      return MENSAGENS.auth.credenciaisInvalidas
    }
    if (erroApi.code === CODIGOS_ERRO.emailEmUso) {
      return MENSAGENS.auth.emailEmUso
    }
    return erroApi.message
  }
  return MENSAGENS.geral.erroInesperado
}

/** Primeira mensagem de erro da API para um campo específico, ou null. */
export function mensagemDeCampoApi(erro: unknown, campo: string): string | null {
  const erroApi = desempacotarErroApi(erro)
  if (!ehErroApi(erroApi)) {
    return null
  }
  const mensagensDoCampo = erroApi.campos?.[campo]
  if (mensagensDoCampo === undefined || mensagensDoCampo.length === 0) {
    return null
  }
  return mensagensDoCampo[0] ?? null
}

/** Código de erro da API, ou null quando o erro não vem do contrato. */
export function codigoErroApi(erro: unknown): string | null {
  const erroApi = desempacotarErroApi(erro)
  return ehErroApi(erroApi) ? erroApi.code : null
}
