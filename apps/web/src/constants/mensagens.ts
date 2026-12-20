import type { ErroApi } from '@/types/api'

/** Regra de senha da US-01 (decisão D-02). */
export const SENHA_MINIMA_CARACTERES = 6

/** Mensagens exibidas ao usuário, em PT-BR, iguais aos critérios de aceite. */
export const MENSAGENS = {
  campos: {
    nomeObrigatorio: 'Informe o nome',
    emailObrigatorio: 'Informe o e-mail',
    emailInvalido: 'Informe um e-mail válido',
    senhaObrigatoria: 'Informe a senha',
    senhaMinima: `A senha deve ter no mínimo ${SENHA_MINIMA_CARACTERES} caracteres`,
  },
  auth: {
    credenciaisInvalidas: 'E-mail ou senha inválidos',
    emailEmUso: 'Este e-mail já está em uso',
    sair: 'Sair',
  },
  geral: {
    erroInesperado: 'Não foi possível concluir agora. Tente novamente.',
  },
  permissoes: {
    semPermissao: 'Você não tem permissão para esta ação.',
  },
  sessao: {
    expirada: 'Sua sessão expirou. Entre novamente.',
  },
  telas: {
    inicioVazio: 'Você ainda não participa de grupos. Entre por um convite ou crie o seu.',
  },
} as const

/** Códigos de erro do contrato v1 da API (congelado com o Backend Mercado, PR #25). */
export const CODIGOS_ERRO = {
  validacao: 'ERRO_VALIDACAO',
  emailEmUso: 'EMAIL_EM_USO',
  credenciaisInvalidas: 'CREDENCIAIS_INVALIDAS',
  naoAutenticado: 'NAO_AUTENTICADO',
  sessaoExpirada: 'SESSAO_EXPIRADA',
  semPermissao: 'SEM_PERMISSAO',
  limiteTentativas: 'LIMITE_TENTATIVAS',
} as const

/** Verifica se um valor desconhecido é um erro no formato único da API. */
export function ehErroApi(valor: unknown): valor is ErroApi {
  if (typeof valor !== 'object' || valor === null) {
    return false
  }
  const candidato = valor as Record<string, unknown>
  return (
    typeof candidato.statusCode === 'number' &&
    typeof candidato.code === 'string' &&
    typeof candidato.message === 'string'
  )
}
